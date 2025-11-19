import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { useApp } from '../context/AppContext';

export const StatisticsScreen: React.FC = () => {
  const { statistics, transactionHistory } = useApp();

  const StatBox = ({ label, value, color }: any) => (
    <View style={[styles.statBox, { borderTopColor: color }]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );

  // Calcula estatísticas adicionais
  const fraudTransactions = transactionHistory.filter((t) => t.isFraud);
  const legitimateTransactions = transactionHistory.filter((t) => !t.isFraud);

  const totalFraudAmount = fraudTransactions.reduce((sum, t) => sum + t.amount, 0);
  const totalLegitimateAmount = legitimateTransactions.reduce((sum, t) => sum + t.amount, 0);
  const avgFraudAmount = fraudTransactions.length > 0 ? totalFraudAmount / fraudTransactions.length : 0;
  const avgLegitimateAmount =
    legitimateTransactions.length > 0 ? totalLegitimateAmount / legitimateTransactions.length : 0;

  // Últimas 24h
  const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentTransactions = transactionHistory.filter(
    (t) => new Date(t.timestamp) > last24h
  );
  const recentFrauds = recentTransactions.filter((t) => t.isFraud).length;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Estatísticas Detalhadas</Text>
        <Text style={styles.subtitle}>Análise completa do sistema de detecção</Text>

        {/* Resumo Geral */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resumo Geral</Text>
          <StatBox label="Total de Transações" value={statistics.totalTransactions} color="#007bff" />
          <StatBox label="Fraudes Detectadas" value={statistics.fraudDetected} color="#dc3545" />
          <StatBox label="Transações Legítimas" value={statistics.legitimateTransactions} color="#28a745" />
          <StatBox label="Taxa de Fraude" value={`${statistics.fraudRate.toFixed(2)}%`} color="#ffc107" />
        </View>

        {/* Análise Financeira */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Análise Financeira</Text>
          <StatBox label="Valor Médio Total" value={`R$ ${statistics.averageAmount.toFixed(2)}`} color="#17a2b8" />
          <StatBox
            label="Valor Médio Fraude"
            value={`R$ ${avgFraudAmount.toFixed(2)}`}
            color="#dc3545"
          />
          <StatBox
            label="Valor Médio Legítimo"
            value={`R$ ${avgLegitimateAmount.toFixed(2)}`}
            color="#28a745"
          />
          <StatBox label="Total em Fraudes" value={`R$ ${totalFraudAmount.toFixed(2)}`} color="#dc3545" />
        </View>

        {/* Atividade Recente */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Atividade Recente (24h)</Text>
          <StatBox label="Transações (24h)" value={recentTransactions.length} color="#007bff" />
          <StatBox label="Fraudes (24h)" value={recentFrauds} color="#dc3545" />
          <StatBox
            label="Taxa de Fraude (24h)"
            value={
              recentTransactions.length > 0
                ? `${((recentFrauds / recentTransactions.length) * 100).toFixed(2)}%`
                : '0%'
            }
            color="#ffc107"
          />
        </View>

        {/* Distribuição */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Distribuição</Text>
          {statistics.totalTransactions > 0 ? (
            <View style={styles.distributionCard}>
              <View style={styles.distributionBar}>
                <View
                  style={[
                    styles.distributionFill,
                    {
                      width: `${statistics.fraudRate}%`,
                      backgroundColor: '#dc3545',
                    },
                  ]}
                />
                <View
                  style={[
                    styles.distributionFill,
                    {
                      width: `${100 - statistics.fraudRate}%`,
                      backgroundColor: '#28a745',
                    },
                  ]}
                />
              </View>
              <View style={styles.distributionLabels}>
                <View style={styles.distributionLabel}>
                  <View style={[styles.legendDot, { backgroundColor: '#dc3545' }]} />
                  <Text style={styles.legendText}>Fraude ({statistics.fraudRate.toFixed(1)}%)</Text>
                </View>
                <View style={styles.distributionLabel}>
                  <View style={[styles.legendDot, { backgroundColor: '#28a745' }]} />
                  <Text style={styles.legendText}>
                    Legítimo ({(100 - statistics.fraudRate).toFixed(1)}%)
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            <Text style={styles.noDataText}>Sem dados suficientes</Text>
          )}
        </View>

        {/* Informações Adicionais */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações do Sistema</Text>
          <View style={styles.infoCard}>
            <Text style={styles.infoLabel}>Última Atualização:</Text>
            <Text style={styles.infoValue}>
              {statistics.lastUpdated
                ? new Date(statistics.lastUpdated).toLocaleString('pt-BR')
                : 'N/A'}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  statBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    borderTopWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  distributionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  distributionBar: {
    flexDirection: 'row',
    height: 40,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 15,
  },
  distributionFill: {
    height: '100%',
  },
  distributionLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  distributionLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  legendText: {
    fontSize: 14,
    color: '#333',
  },
  noDataText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    padding: 20,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
});

