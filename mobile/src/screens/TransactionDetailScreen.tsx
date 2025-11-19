import React from 'react';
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
import { RiskBadge } from '../components/RiskBadge';
import { formatCurrency, formatDateTime } from '../utils/helpers';

type RouteProps = RouteProp<RootStackParamList, 'TransactionDetail'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const TransactionDetailScreen: React.FC = () => {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavigationProp>();
  const { transactionId } = route.params;
  const { getTransactionById, getClientById } = useTransaction();

  const transaction = getTransactionById(transactionId);

  if (!transaction) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Transação não encontrada</Text>
      </View>
    );
  }

  const isFraud = transaction.data.prediction_label === 'Fraude';

  const handleClientPress = () => {
    navigation.navigate('ClientProfile', { clientId: transaction.client.id });
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header com Status */}
      <View style={[styles.header, isFraud ? styles.fraudHeader : styles.legitHeader]}>
        <Text style={styles.headerTitle}>Detalhes da Transação</Text>
        <Text style={styles.transactionId}>{transaction.id}</Text>
      </View>

      {/* Status Card */}
      <View style={styles.statusCard}>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Status:</Text>
          <Text style={[styles.statusValue, isFraud ? styles.fraudStatus : styles.legitStatus]}>
            {transaction.data.prediction_label}
          </Text>
        </View>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Valor:</Text>
          <Text style={[styles.amount, isFraud && styles.fraudAmount]}>
            {formatCurrency(transaction.displayAmount)}
          </Text>
        </View>
        <View style={styles.riskRow}>
          <Text style={styles.statusLabel}>Nível de Risco:</Text>
          <RiskBadge riskScore={transaction.riskScore} size="large" />
        </View>
        <Text style={styles.probability}>
          Probabilidade de Fraude: {(transaction.data.probability_fraud * 100).toFixed(2)}%
        </Text>
      </View>

      {/* Informações do Cliente */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cliente</Text>
        <TouchableOpacity style={styles.clientCard} onPress={handleClientPress}>
          <View style={styles.clientHeader}>
            <View style={styles.clientAvatar}>
              <Text style={styles.clientAvatarText}>
                {transaction.client.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.clientInfo}>
              <Text style={styles.clientName}>{transaction.client.name}</Text>
              <Text style={styles.clientEmail}>{transaction.client.email}</Text>
            </View>
            <Text style={styles.arrow}>→</Text>
          </View>
          <View style={styles.clientDetails}>
            <View style={styles.clientDetailRow}>
              <Text style={styles.clientDetailLabel}>Telefone:</Text>
              <Text style={styles.clientDetailValue}>{transaction.client.phone}</Text>
            </View>
            <View style={styles.clientDetailRow}>
              <Text style={styles.clientDetailLabel}>Documento:</Text>
              <Text style={styles.clientDetailValue}>{transaction.client.document}</Text>
            </View>
            <View style={styles.clientDetailRow}>
              <Text style={styles.clientDetailLabel}>Tipo de Conta:</Text>
              <Text style={styles.clientDetailValue}>
                {transaction.client.accountType === 'individual' ? 'Pessoa Física' : 'Pessoa Jurídica'}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* Localização */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Localização</Text>
        <View style={styles.card}>
          <View style={styles.locationRow}>
            <Text style={styles.locationIcon}>📍</Text>
            <View style={styles.locationInfo}>
              <Text style={styles.locationText}>
                {transaction.location.address || 'Endereço não disponível'}
              </Text>
              <Text style={styles.locationCity}>
                {transaction.location.city}, {transaction.location.state} - {transaction.location.country}
              </Text>
              <Text style={styles.locationCoords}>
                {transaction.location.latitude.toFixed(4)}, {transaction.location.longitude.toFixed(4)}
              </Text>
              {transaction.location.ipAddress && (
                <Text style={styles.locationIp}>IP: {transaction.location.ipAddress}</Text>
              )}
            </View>
          </View>
        </View>
      </View>

      {/* Informações da Transação */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informações da Transação</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Data e Hora:</Text>
            <Text style={styles.infoValue}>{formatDateTime(transaction.timestamp)}</Text>
          </View>
          {transaction.metadata.merchant && (
            <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Estabelecimento:</Text>
                <Text style={styles.infoValue}>{transaction.metadata.merchant.name}</Text>
              </View>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Categoria:</Text>
                <Text style={styles.infoValue}>{transaction.metadata.merchant.category}</Text>
              </View>
            </>
          )}
          {transaction.metadata.deviceInfo && (
            <>
              <View style={styles.divider} />
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Dispositivo:</Text>
                <Text style={styles.infoValue}>
                  {transaction.metadata.deviceInfo.type} - {transaction.metadata.deviceInfo.os}
                </Text>
              </View>
            </>
          )}
        </View>
      </View>

      {/* Fatores de Risco */}
      {transaction.riskScore.factors.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Fatores de Risco</Text>
          <View style={styles.card}>
            {transaction.riskScore.factors.map((factor, index) => (
              <View key={index} style={styles.factorItem}>
                <Text style={styles.factorBullet}>•</Text>
                <Text style={styles.factorText}>{factor}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Erro (se houver) */}
      {transaction.data.error && (
        <View style={styles.section}>
          <View style={[styles.card, styles.errorCard]}>
            <Text style={styles.errorTitle}>⚠️ Erro na Análise</Text>
            <Text style={styles.errorText}>{transaction.data.error}</Text>
          </View>
        </View>
      )}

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
    padding: 24,
    paddingTop: 48,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  legitHeader: {
    backgroundColor: colors.success,
  },
  fraudHeader: {
    backgroundColor: colors.danger,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 8,
  },
  transactionId: {
    fontSize: 12,
    color: '#ffffff',
    opacity: 0.9,
  },
  statusCard: {
    backgroundColor: colors.card,
    margin: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  statusValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  legitStatus: {
    color: colors.success,
  },
  fraudStatus: {
    color: colors.danger,
  },
  amount: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textDark,
  },
  fraudAmount: {
    color: colors.danger,
  },
  riskRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  probability: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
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
  clientCard: {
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
  clientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  clientAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  clientAvatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  clientInfo: {
    flex: 1,
  },
  clientName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textDark,
    marginBottom: 4,
  },
  clientEmail: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  arrow: {
    fontSize: 20,
    color: colors.textSecondary,
  },
  clientDetails: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  clientDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  clientDetailLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  clientDetailValue: {
    fontSize: 13,
    color: colors.textDark,
    fontWeight: '500',
  },
  locationRow: {
    flexDirection: 'row',
  },
  locationIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  locationInfo: {
    flex: 1,
  },
  locationText: {
    fontSize: 14,
    color: colors.textDark,
    fontWeight: '500',
    marginBottom: 4,
  },
  locationCity: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  locationCoords: {
    fontSize: 12,
    color: colors.textLight,
    marginBottom: 4,
  },
  locationIp: {
    fontSize: 12,
    color: colors.textLight,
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
  factorItem: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  factorBullet: {
    fontSize: 16,
    color: colors.danger,
    marginRight: 8,
  },
  factorText: {
    fontSize: 14,
    color: colors.textDark,
    flex: 1,
  },
  errorCard: {
    backgroundColor: colors.dangerLight,
    borderLeftWidth: 4,
    borderLeftColor: colors.danger,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.danger,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: colors.textDark,
  },
  footer: {
    height: 32,
  },
});

export default TransactionDetailScreen;

