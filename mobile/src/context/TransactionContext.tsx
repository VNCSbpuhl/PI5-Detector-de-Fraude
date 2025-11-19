import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { PredictionResponse, TransactionRequest, apiService } from '../services/api';
import { TransactionProfile } from '../data/mockData';
import { db, auth } from '../config/firebase';
import { collection, addDoc, query, where, orderBy, onSnapshot, Timestamp, deleteDoc, doc } from 'firebase/firestore';

export interface TransactionItem {
  id: string;
  data: PredictionResponse;
  displayAmount: number;
  timestamp: Date;
  clientName: string;
  location: string;
}

interface TransactionContextData {
  isLoading: boolean;
  transactions: TransactionItem[];
  simulateTransaction: (apiData: TransactionRequest, displayAmount: number, profile: TransactionProfile) => Promise<void>;
  deleteTransaction: (transactionId: string) => Promise<void>;
  getStatistics: () => {
    total: number;
    legit: number;
    fraud: number;
    totalAmount: number;
    avgRiskScore: number;
  };
}

const TransactionContext = createContext<TransactionContextData>({} as TransactionContextData);

export const TransactionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);

  // Carregar transações do Firestore quando o usuário estiver logado
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      setTransactions([]);
      return;
    }

    const transactionsRef = collection(db, 'transactions');
    // Query para buscar transações do usuário
    // Nota: Se você usar orderBy junto com where, pode precisar criar um índice composto no Firebase Console
    // Por enquanto, vamos filtrar e ordenar em memória para evitar erros
    const q = query(
      transactionsRef,
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const loadedTransactions: TransactionItem[] = snapshot.docs
        .map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            data: data.data as PredictionResponse,
            displayAmount: data.displayAmount,
            timestamp: data.timestamp?.toDate() || new Date(data.createdAt?.toDate() || Date.now()),
            clientName: data.clientName,
            location: data.location,
          };
        })
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()); // Ordenar por timestamp descendente
      setTransactions(loadedTransactions);
    }, (error) => {
      console.error('Erro ao carregar transações:', error);
      // Se houver erro, continua com array vazio
      setTransactions([]);
    });

    return () => unsubscribe();
  }, []);

  const simulateTransaction = async (
    apiData: TransactionRequest, 
    displayAmount: number, 
    profile: TransactionProfile
  ) => {
    try {
      setIsLoading(true);
      
      // 1. Chama a API
      const response = await apiService.getPrediction(apiData);

      // 2. Sucesso
      const newTransaction: TransactionItem = {
        id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        data: response,
        displayAmount: displayAmount,
        timestamp: new Date(),
        clientName: profile?.name || 'Cliente Desconhecido', 
        location: profile?.location || 'Local Desconhecido',
      };

      // Salvar no Firestore se o usuário estiver logado
      const user = auth.currentUser;
      if (user) {
        try {
          await addDoc(collection(db, 'transactions'), {
            userId: user.uid,
            data: response,
            displayAmount: displayAmount,
            timestamp: Timestamp.fromDate(newTransaction.timestamp),
            clientName: newTransaction.clientName,
            location: newTransaction.location,
            createdAt: Timestamp.now(),
          });
        } catch (firestoreError) {
          console.error('Erro ao salvar no Firestore:', firestoreError);
          // Continua mesmo se falhar ao salvar no Firestore
        }
      }

      // Atualizar estado local também
      setTransactions((prev) => [newTransaction, ...prev]);

    } catch (error) {
      console.error("Erro capturado no Contexto:", error);
      
      // 3. Erro de Conexão
      const errorTransaction: TransactionItem = {
        id: `TXN-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        data: { 
            prediction: 1, 
            prediction_label: 'Fraude', 
            probability_fraud: 1.0, 
            error: (error as any)?.message || 'Erro de conexão' 
        },
        displayAmount: displayAmount || 0,
        timestamp: new Date(),
        clientName: profile?.name || 'Erro de Sistema',
        location: profile?.location || 'Verifique a conexão',
      };
      
      // Salvar erro no Firestore também
      const user = auth.currentUser;
      if (user) {
        try {
          await addDoc(collection(db, 'transactions'), {
            userId: user.uid,
            data: errorTransaction.data,
            displayAmount: errorTransaction.displayAmount,
            timestamp: Timestamp.fromDate(errorTransaction.timestamp),
            clientName: errorTransaction.clientName,
            location: errorTransaction.location,
            createdAt: Timestamp.now(),
          });
        } catch (firestoreError) {
          console.error('Erro ao salvar no Firestore:', firestoreError);
        }
      }
      
      setTransactions((prev) => [errorTransaction, ...prev]);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteTransaction = async (transactionId: string) => {
    try {
      // Remover do estado local imediatamente para feedback visual
      setTransactions((prev) => prev.filter((t) => t.id !== transactionId));

      // Se o ID não começa com "TXN-", é um ID do Firestore e precisa ser deletado lá
      // IDs do Firestore são strings alfanuméricas, não começam com "TXN-"
      if (!transactionId.startsWith('TXN-')) {
        const user = auth.currentUser;
        if (user) {
          try {
            const transactionRef = doc(db, 'transactions', transactionId);
            await deleteDoc(transactionRef);
            // O onSnapshot vai atualizar automaticamente o estado quando o documento for deletado
          } catch (firestoreError) {
            console.error('Erro ao deletar do Firestore:', firestoreError);
            // Se falhar, tenta restaurar o estado local
            // Mas na verdade, o onSnapshot pode já ter atualizado, então não vamos restaurar
          }
        }
      }
    } catch (error) {
      console.error('Erro ao deletar transação:', error);
      throw error;
    }
  };

  const getStatistics = () => {
    const total = transactions.length;
    const legit = transactions.filter((t) => t.data.prediction_label === 'Legítimo').length;
    const fraud = transactions.filter((t) => t.data.prediction_label === 'Fraude').length;
    const totalAmount = transactions.reduce((sum, t) => sum + (t.displayAmount || 0), 0);
    
    const avgProb = transactions.length > 0
        ? transactions.reduce((sum, t) => sum + (t.data.probability_fraud || 0), 0) / transactions.length
        : 0;

    return {
      total,
      legit,
      fraud,
      totalAmount,
      avgRiskScore: Math.round(avgProb * 100),
    };
  };

  return (
    <TransactionContext.Provider value={{ isLoading, transactions, simulateTransaction, deleteTransaction, getStatistics }}>
      {children}
    </TransactionContext.Provider>
  );
};

export function useTransaction(): TransactionContextData {
  const context = useContext(TransactionContext);
  if (!context) {
    throw new Error('useTransaction deve ser usado dentro de um TransactionProvider');
  }
  return context;
}