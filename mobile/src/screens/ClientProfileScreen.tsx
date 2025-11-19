import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTransaction } from '../context/TransactionContext';
import { RootStackParamList } from '../../App';
import { colors } from '../theme/colors';
import { StatCard } from '../components/StatCard';
import { TransactionCard } from '../components/TransactionCard';
import { formatCurrency, formatDateTime } from '../utils/helpers';

type RouteProps = RouteProp<RootStackParamList, 'ClientProfile'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const ClientProfileScreen: React.FC = () => {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavigationProp>();
  const { clientId } = route.params;
  const { transactions, getClientById } = useTransaction();

  const client = getClientById(clientId);
  const clientTransactions = useMemo(
    () => transactions.filter((t) => t.client.id === clientId),
    [transactions, clientId]
  );

  if (!client) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Cliente não encontrado</Text>
      </View>
    );
  }

  const stats = useMemo(() => {
    const total = clientTransactions.length;
    const legit = clientTransactions.filter((t) => t.data.prediction_label === 'Legítimo').length;
    const fraud = clientTransactions.filter((t) => t.data.prediction_label === 'Fraude').length;
    const totalAmount = clientTransactions.reduce((sum, t) => sum + t.displayAmount, 0);
    const avgRisk =
      total > 0
        ? Math.round(
            clientTransactions.reduce((sum, t) => sum + t.riskScore.value, 0) / total
          )
        : 0;

    return { total, legit, fraud, totalAmount, avgRisk };
  }, [clientTransactions]);

  const handleTransactionPress = (transactionId: string) => {
    navigation.navigate('TransactionDetail', { transactionId });
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low':
        return colors.success;
      case 'medium':
        return colors.warning;
      case 'high':
        return colors.danger;
      default:
        return colors.textSecondary;
    }
  };

  const getRiskLabel = (level: string) => {
    switch (level) {
      case 'low':
        return 'Baixo';
      case 'medium':
        return 'Médio';
      case 'high':
        return 'Alto';
      default:
        return 'Desconhecido';
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{client.name.charAt(0).toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.clientName}>{client.name}</Text>
        <Text style={styles.clientEmail}>{client.email}</Text>
      </View>

      {/* Informações do Cliente */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informações do Cliente</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Telefone:</Text>
            <Text style={styles.infoValue}>{client.phone}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Documento:</Text>
            <Text style={styles.infoValue}>{client.document}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Tipo de Conta:</Text>
            <Text style={styles.infoValue}>
              {client.accountType === 'individual' ? 'Pessoa Física' : 'Pessoa Jurídica'}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Data de Cadastro:</Text>
            <Text style={styles.infoValue}>{formatDateTime(client.registrationDate)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Nível de Risco:</Text>
            <View
              style={[
                styles.riskBadge,
                { backgroundColor: getRiskColor(client.riskLevel) + '20' },
              ]}
            >
              <Text
                style={[styles.riskBadgeText, { color: getRiskColor(client.riskLevel) }]}
              >
                {getRiskLabel(client.riskLevel)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Estatísticas */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Estatísticas</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCardWrapper}>
            <StatCard
              title="Total de Transações"
              value={stats.total}
              color={colors.primary}
            />
          </View>
          <View style={styles.statCardWrapper}>
            <StatCard
              title="Aprovadas"
              value={stats.legit}
              color={colors.success}
            />
          </View>
          <View style={styles.statCardWrapper}>
            <StatCard
              title="Fraudes"
              value={stats.fraud}
              color={colors.danger}
            />
          </View>
          <View style={styles.statCardWrapper}>
            <StatCard
              title="Valor Total"
              value={formatCurrency(stats.totalAmount)}
              color={colors.info}
            />
          </View>
          <View style={styles.statCardWrapper}>
            <StatCard
              title="Risco Médio"
              value={`${stats.avgRisk}%`}
              color={colors.warning}
            />
          </View>
          <View style={styles.statCardWrapper}>
            <StatCard
              title="Taxa de Fraude"
              value={
                stats.total > 0
                  ? `${((stats.fraud / stats.total) * 100).toFixed(1)}%`
                  : '0%'
              }
              color={stats.fraud > 0 ? colors.danger : colors.success}
            />
          </View>
        </View>
      </View>

      {/* Histórico de Transações */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Histórico de Transações</Text>
        {clientTransactions.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhuma transação encontrada</Text>
          </View>
        ) : (
          clientTransactions.map((transaction) => (
            <TransactionCard
              key={transaction.id}
              transaction={transaction}
              onPress={() => handleTransactionPress(transaction.id)}
            />
          ))
        )}
      </View>

      <View style={styles.footer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    backgroundColor: colors.primary,
    padding: 24,
    paddingTop: 48,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: 'center',
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3.84,
    elevation: 5,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.primary,
  },
  clientName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  clientEmail: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
  },
  section: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textDark,
    marginBottom: 12,
    marginHorizontal: 16,
  },
  card: {
    backgroundColor: colors.card,
    marginHorizontal: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  infoValue: {
    fontSize: 14,
    color: colors.textDark,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 8,
  },
  riskBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  riskBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  statCardWrapper: {
    width: '48%',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  errorText: {
    fontSize: 16,
    color: colors.danger,
    textAlign: 'center',
    marginTop: 32,
  },
  footer: {
    height: 32,
  },
});

export default ClientProfileScreen;

