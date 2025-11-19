import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useApp } from '../context/AppContext';

export const HistoryScreen: React.FC = () => {
  const { transactionHistory, clearHistory } = useApp();

  const handleClear = () => {
    Alert.alert(
      'Limpar Histórico',
      'Tem certeza que deseja limpar todo o histórico?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar',
          style: 'destructive',
          onPress: async () => {
            await clearHistory();
            Alert.alert('Sucesso', 'Histórico limpo com sucesso!');
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR');
  };

  const renderTransaction = ({ item }: any) => {
    const isFraud = item.isFraud;
    return (
      <View style={[styles.transactionCard, isFraud && styles.transactionCardFraud]}>
        <View style={styles.transactionHeader}>
          <View style={styles.transactionStatus}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isFraud ? '#dc3545' : '#28a745' },
              ]}
            />
            <Text style={[styles.statusText, { color: isFraud ? '#dc3545' : '#28a745' }]}>
              {isFraud ? 'FRAUDE' : 'LEGÍTIMO'}
            </Text>
          </View>
          <Text style={styles.transactionDate}>{formatDate(item.timestamp)}</Text>
        </View>
        <View style={styles.transactionBody}>
          <Text style={styles.transactionAmount}>R$ {item.amount.toFixed(2)}</Text>
          {isFraud && (
            <Text style={styles.fraudProbability}>
              Probabilidade: {(item.prediction.probability_fraud * 100).toFixed(1)}%
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Histórico de Transações</Text>
        {transactionHistory.length > 0 && (
          <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
            <Text style={styles.clearButtonText}>Limpar</Text>
          </TouchableOpacity>
        )}
      </View>

      {transactionHistory.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Nenhuma transação registrada</Text>
          <Text style={styles.emptySubtext}>
            Comece simulando transações para ver o histórico aqui
          </Text>
        </View>
      ) : (
        <FlatList
          data={transactionHistory}
          renderItem={renderTransaction}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  clearButton: {
    padding: 8,
  },
  clearButtonText: {
    color: '#dc3545',
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: {
    padding: 15,
  },
  transactionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  transactionCardFraud: {
    borderLeftWidth: 4,
    borderLeftColor: '#dc3545',
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  transactionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  transactionDate: {
    fontSize: 12,
    color: '#999',
  },
  transactionBody: {
    marginTop: 5,
  },
  transactionAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  fraudProbability: {
    fontSize: 14,
    color: '#dc3545',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

