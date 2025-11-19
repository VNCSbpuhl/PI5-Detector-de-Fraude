import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, StatusBar } from 'react-native';
import { useTransaction } from '../context/TransactionContext';
import { Ionicons } from '@expo/vector-icons';

export const TransactionResultScreen = ({ navigation, route }: any) => {
  const { transactions } = useTransaction();
  
  // Pega o ID da rota. Se não tiver, tenta o primeiro.
  const { transactionId } = route.params || {};
  const currentTransaction = transactionId 
    ? transactions.find(t => t.id === transactionId) 
    : transactions[0];

  if (!currentTransaction) {
      return (
          <View style={styles.container}>
              <ActivityIndicator size="large" color="#2563eb" />
          </View>
      );
  }

  const isFraud = currentTransaction.data.prediction_label === 'Fraude';
  const statusColor = isFraud ? '#ef4444' : '#10b981';
  const statusIcon = isFraud ? 'alert-circle' : 'checkmark-circle';
  const statusText = isFraud ? 'ALERTA DE RISCO' : 'APROVADA';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={[styles.header, { backgroundColor: statusColor }]}>
        <Ionicons name={statusIcon} size={80} color="#fff" />
        <Text style={styles.resultTitle}>{statusText}</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.detailCard}>
            <Text style={styles.detailLabel}>Valor</Text>
            <Text style={styles.amount}>R$ {currentTransaction.displayAmount.toFixed(2)}</Text>
            
            <View style={styles.divider} />
            
            <View style={styles.row}>
                <View><Text style={styles.detailLabel}>Cliente</Text><Text style={styles.detailValue}>{currentTransaction.clientName}</Text></View>
                <View><Text style={styles.detailLabel}>Local</Text><Text style={styles.detailValue}>{currentTransaction.location}</Text></View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.detailLabel}>Probabilidade de Fraude</Text>
            <Text style={[styles.probValue, { color: statusColor }]}>
                {(currentTransaction.data.probability_fraud * 100).toFixed(2)}%
            </Text>
        </View>

        <TouchableOpacity style={[styles.button, { backgroundColor: statusColor }]} onPress={() => navigation.goBack()}>
            <Text style={styles.buttonText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  header: { flex: 0.45, justifyContent: 'center', alignItems: 'center', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, paddingBottom: 30 },
  resultTitle: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginTop: 10 },
  content: { flex: 0.55, padding: 20, alignItems: 'center', marginTop: -40 },
  detailCard: { backgroundColor: '#fff', width: '100%', borderRadius: 20, padding: 25, elevation: 4, marginBottom: 30 },
  detailLabel: { fontSize: 12, color: '#6b7280', textTransform: 'uppercase', fontWeight: 'bold', marginBottom: 4 },
  amount: { fontSize: 36, fontWeight: 'bold', color: '#1f2937', marginBottom: 10 },
  detailValue: { fontSize: 16, fontWeight: '600', color: '#111827' },
  divider: { height: 1, backgroundColor: '#e5e7eb', marginVertical: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  probValue: { fontSize: 24, fontWeight: 'bold' },
  button: { width: '100%', paddingVertical: 15, borderRadius: 12, alignItems: 'center', elevation: 2 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight:'bold'}
});