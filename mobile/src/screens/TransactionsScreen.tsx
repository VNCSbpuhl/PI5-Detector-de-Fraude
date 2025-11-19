import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTransaction, TransactionItem } from '../context/TransactionContext';
import { RootStackParamList } from '../../App';
import { TransactionCard } from '../components/TransactionCard';
import { colors } from '../theme/colors';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type FilterType = 'all' | 'legit' | 'fraud';

const TransactionsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { transactions } = useTransaction();
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTransactions = useMemo(() => {
    let filtered = transactions;

    // Aplica filtro de tipo
    if (filter === 'legit') {
      filtered = filtered.filter((t) => t.data.prediction_label === 'Legítimo');
    } else if (filter === 'fraud') {
      filtered = filtered.filter((t) => t.data.prediction_label === 'Fraude');
    }

    // Aplica busca
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.client.name.toLowerCase().includes(query) ||
          t.client.email.toLowerCase().includes(query) ||
          t.location.city.toLowerCase().includes(query) ||
          t.id.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [transactions, filter, searchQuery]);

  const handleTransactionPress = (transactionId: string) => {
    navigation.navigate('TransactionDetail', { transactionId });
  };

  const renderTransaction = ({ item }: { item: TransactionItem }) => (
    <TransactionCard
      transaction={item}
      onPress={() => handleTransactionPress(item.id)}
    />
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transações</Text>
        <Text style={styles.headerSubtitle}>
          {filteredTransactions.length} {filteredTransactions.length === 1 ? 'transação' : 'transações'}
        </Text>
      </View>

      {/* Busca */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por cliente, email, cidade..."
          placeholderTextColor={colors.textLight}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Filtros */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === 'all' && styles.filterButtonTextActive,
            ]}
          >
            Todas
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'legit' && styles.filterButtonActive]}
          onPress={() => setFilter('legit')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === 'legit' && styles.filterButtonTextActive,
            ]}
          >
            Legítimas
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'fraud' && styles.filterButtonActive]}
          onPress={() => setFilter('fraud')}
        >
          <Text
            style={[
              styles.filterButtonText,
              filter === 'fraud' && styles.filterButtonTextActive,
            ]}
          >
            Fraudes
          </Text>
        </TouchableOpacity>
      </View>

      {/* Lista */}
      {filteredTransactions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyText}>
            {searchQuery || filter !== 'all'
              ? 'Nenhuma transação encontrada'
              : 'Nenhuma transação ainda'}
          </Text>
          <Text style={styles.emptySubtext}>
            {searchQuery || filter !== 'all'
              ? 'Tente ajustar os filtros ou busca'
              : 'Use o dashboard para simular transações'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredTransactions}
          renderItem={renderTransaction}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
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
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
  },
  searchContainer: {
    padding: 16,
  },
  searchInput: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: colors.textDark,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 8,
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filterButtonTextActive: {
    color: '#ffffff',
  },
  listContent: {
    paddingBottom: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textDark,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

export default TransactionsScreen;

