import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TransactionRequest, PredictionResponse } from '../services/api';
import { mlService } from '../services/mlService';

interface TransactionHistory {
  id: string;
  timestamp: string;
  transaction: TransactionRequest;
  prediction: PredictionResponse;
  amount: number;
  isFraud: boolean;
}

interface Statistics {
  totalTransactions: number;
  fraudDetected: number;
  legitimateTransactions: number;
  averageAmount: number;
  fraudRate: number;
  lastUpdated: string;
}

interface MLModelInfo {
  isTrained: boolean;
  accuracy: number;
  trainingDate: string | null;
}

interface AppContextData {
  // Histórico
  transactionHistory: TransactionHistory[];
  statistics: Statistics;
  
  // ML Model
  mlModel: MLModelInfo;
  isTrainingML: boolean;
  
  // Funções
  addTransactionToHistory: (transaction: TransactionRequest, prediction: PredictionResponse, amount: number) => void;
  clearHistory: () => Promise<void>;
  trainMLModel: () => Promise<{ accuracy: number; trainingDate: string }>;
  resetMLModel: () => Promise<void>;
  loadData: () => Promise<void>;
}

const AppContext = createContext<AppContextData>({} as AppContextData);

const HISTORY_STORAGE_KEY = '@transaction_history';
const STATS_STORAGE_KEY = '@transaction_statistics';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [transactionHistory, setTransactionHistory] = useState<TransactionHistory[]>([]);
  const [statistics, setStatistics] = useState<Statistics>({
    totalTransactions: 0,
    fraudDetected: 0,
    legitimateTransactions: 0,
    averageAmount: 0,
    fraudRate: 0,
    lastUpdated: new Date().toISOString(),
  });
  const [mlModel, setMlModel] = useState<MLModelInfo>({
    isTrained: false,
    accuracy: 0,
    trainingDate: null,
  });
  const [isTrainingML, setIsTrainingML] = useState(false);

  // Carrega dados do armazenamento
  const loadData = async () => {
    try {
      // Carrega histórico
      try {
        const historyData = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
        if (historyData) {
          setTransactionHistory(JSON.parse(historyData));
        }
      } catch (e) {
        console.warn('Erro ao carregar histórico:', e);
      }

      // Carrega estatísticas
      try {
        const statsData = await AsyncStorage.getItem(STATS_STORAGE_KEY);
        if (statsData) {
          setStatistics(JSON.parse(statsData));
        }
      } catch (e) {
        console.warn('Erro ao carregar estatísticas:', e);
      }

      // Carrega informações do modelo ML
      try {
        const modelInfo = await mlService.getModelInfo();
        setMlModel(modelInfo);
      } catch (e) {
        console.warn('Erro ao carregar modelo ML:', e);
      }
    } catch (error) {
      console.error('Erro geral ao carregar dados:', error);
    }
  };

  // Adiciona transação ao histórico
  const addTransactionToHistory = (
    transaction: TransactionRequest,
    prediction: PredictionResponse,
    amount: number
  ) => {
    const newTransaction: TransactionHistory = {
      id: `${Date.now()}-${Math.random()}`,
      timestamp: new Date().toISOString(),
      transaction,
      prediction,
      amount,
      isFraud: prediction.prediction === 1 || prediction.prediction_label === 'Fraude',
    };

    const updatedHistory = [newTransaction, ...transactionHistory].slice(0, 100); // Limita a 100
    setTransactionHistory(updatedHistory);

    // Atualiza estatísticas
    const newStats = calculateStatistics(updatedHistory);
    setStatistics(newStats);

    // Salva no armazenamento
    AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));
    AsyncStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(newStats));
  };

  // Calcula estatísticas
  const calculateStatistics = (history: TransactionHistory[]): Statistics => {
    if (history.length === 0) {
      return {
        totalTransactions: 0,
        fraudDetected: 0,
        legitimateTransactions: 0,
        averageAmount: 0,
        fraudRate: 0,
        lastUpdated: new Date().toISOString(),
      };
    }

    const fraudCount = history.filter((t) => t.isFraud).length;
    const totalAmount = history.reduce((sum, t) => sum + t.amount, 0);

    return {
      totalTransactions: history.length,
      fraudDetected: fraudCount,
      legitimateTransactions: history.length - fraudCount,
      averageAmount: totalAmount / history.length,
      fraudRate: (fraudCount / history.length) * 100,
      lastUpdated: new Date().toISOString(),
    };
  };

  // Limpa histórico
  const clearHistory = async () => {
    setTransactionHistory([]);
    setStatistics({
      totalTransactions: 0,
      fraudDetected: 0,
      legitimateTransactions: 0,
      averageAmount: 0,
      fraudRate: 0,
      lastUpdated: new Date().toISOString(),
    });
    await AsyncStorage.removeItem(HISTORY_STORAGE_KEY);
    await AsyncStorage.removeItem(STATS_STORAGE_KEY);
  };

  // Treina modelo ML
  const trainMLModel = async () => {
    setIsTrainingML(true);
    try {
      const result = await mlService.trainModel();
      const modelInfo = await mlService.getModelInfo();
      setMlModel(modelInfo);
      return result;
    } finally {
      setIsTrainingML(false);
    }
  };

  // Reseta modelo ML
  const resetMLModel = async () => {
    await mlService.resetModel();
    const modelInfo = await mlService.getModelInfo();
    setMlModel(modelInfo);
  };

  // Carrega dados ao montar
  useEffect(() => {
    loadData();
  }, []);

  return (
    <AppContext.Provider
      value={{
        transactionHistory,
        statistics,
        mlModel,
        isTrainingML,
        addTransactionToHistory,
        clearHistory,
        trainMLModel,
        resetMLModel,
        loadData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextData {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp deve ser usado dentro de um AppProvider');
  }
  return context;
}

