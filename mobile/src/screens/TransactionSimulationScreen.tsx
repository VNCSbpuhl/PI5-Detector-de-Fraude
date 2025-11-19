import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert, StatusBar } from 'react-native';
import { useTransaction } from '../context/TransactionContext';
import { transactionsList } from '../data/mockData'; 
import { Ionicons } from '@expo/vector-icons';

export const TransactionSimulationScreen = ({ navigation }: any) => {
  const { isLoading, simulateTransaction, getStatistics, transactions, deleteTransaction } = useTransaction();
  const stats = getStatistics();

  const handleSimulateAction = async (type: 'legit' | 'fraud') => {
    let sourceList = transactionsList;
    
    if (type === 'fraud') {
        const filtered = transactionsList.filter(t => t.apiData.Amount === 529.0);
        if (filtered.length > 0) sourceList = filtered;
    } else {
        const filtered = transactionsList.filter(t => t.apiData.Amount !== 529.0);
        if (filtered.length > 0) sourceList = filtered;
    }
    
    const randomProfile = sourceList[Math.floor(Math.random() * sourceList.length)];

    if (!randomProfile) return Alert.alert("Erro", "Perfil não encontrado");

    let displayAmount = randomProfile.displayAmount;
    if (type === 'legit') displayAmount = Math.floor(Math.random() * 500) + 10;

    try {
        await simulateTransaction(randomProfile.apiData, displayAmount, randomProfile);
        navigation.navigate('Result');
    } catch (e) {
        Alert.alert("Erro de Conexão", "Verifique a API.");
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <View>
            <Text style={styles.headerTitle}>Painel de Risco</Text>
            <Text style={styles.headerSubtitle}>Monitoramento em tempo real</Text>
        </View>
        <TouchableOpacity 
          style={styles.avatar} 
          onPress={() => navigation.navigate('Profile' as any)}
        >
          <Ionicons name="person" size={24} color="#0056b3" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.actionsContainer}>
            <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#10b981' }]} onPress={() => handleSimulateAction('legit')} disabled={isLoading}>
                {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.actionButtonText}>Processar</Text>}
            </TouchableOpacity>

            <TouchableOpacity style={[styles.actionButton, { backgroundColor: '#ef4444' }]} onPress={() => handleSimulateAction('fraud')} disabled={isLoading}>
                 {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.actionButtonText}>Simular Ataque</Text>}
            </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
             <View style={[styles.statCard, {borderColor: '#3b82f6'}]}>
                <Text style={styles.statLabel}>Total</Text>
                <Text style={styles.statValue}>{stats.total}</Text>
             </View>
             <View style={[styles.statCard, {borderColor: '#ef4444'}]}>
                <Text style={styles.statLabel}>Fraudes</Text>
                <Text style={[styles.statValue, {color:'#ef4444'}]}>{stats.fraud}</Text>
             </View>
        </View>

        <View style={styles.listHeader}>
            <Text style={styles.sectionTitle}>Transações Recentes</Text>
        </View>

        {transactions.map((item) => {
            const isFraud = item.data.prediction_label === 'Fraude';
            
            const handleDelete = () => {
                Alert.alert(
                    'Cancelar Transação',
                    `Tem certeza que deseja apagar esta transação de ${item.clientName}?`,
                    [
                        {
                            text: 'Cancelar',
                            style: 'cancel',
                        },
                        {
                            text: 'Apagar',
                            style: 'destructive',
                            onPress: async () => {
                                try {
                                    await deleteTransaction(item.id);
                                } catch (error) {
                                    Alert.alert('Erro', 'Não foi possível apagar a transação. Tente novamente.');
                                }
                            },
                        },
                    ]
                );
            };

            return (
                <View key={item.id} style={styles.transactionCard}>
                    <TouchableOpacity 
                        style={styles.cardTouchable}
                        onPress={() => navigation.navigate('Result', { transactionId: item.id })}
                    >
                        <View style={[styles.statusIndicator, { backgroundColor: isFraud ? '#ef4444' : '#10b981' }]} />
                        <View style={styles.cardContent}>
                            <Text style={styles.clientName}>{item.clientName}</Text>
                            <Text style={styles.cardStatus}>{isFraud ? 'Bloqueado' : 'Aprovado'}</Text>
                            <Text style={styles.cardAmount}>R$ {item.displayAmount.toFixed(2)}</Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={styles.deleteButton}
                        onPress={handleDelete}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons name="trash-outline" size={20} color="#ef4444" />
                    </TouchableOpacity>
                </View>
            );
        })}
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  header: { backgroundColor: '#2563eb', paddingTop: 60, paddingBottom: 25, paddingHorizontal: 20, borderBottomLeftRadius: 25, borderBottomRightRadius: 25, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  headerSubtitle: { fontSize: 14, color: '#bfdbfe', marginTop: 4 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  scrollContent: { paddingBottom: 20 },
  actionsContainer: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, marginTop: 20, marginBottom: 20 },
  actionButton: { flex: 0.48, paddingVertical: 15, borderRadius: 12, alignItems: 'center', justifyContent: 'center', elevation: 2 },
  actionButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  statsContainer: { flexDirection:'row', paddingHorizontal: 20, justifyContent:'space-between', marginBottom: 20 },
  statCard: { backgroundColor:'#fff', width:'48%', padding:15, borderRadius:12, borderWidth:1, alignItems:'center', elevation:1 },
  statLabel: { fontSize:12, color:'#666' },
  statValue: { fontSize:24, fontWeight:'bold', color:'#333' },
  listHeader: { paddingHorizontal: 20, marginTop: 10, marginBottom: 10 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  transactionCard: { backgroundColor: '#fff', marginHorizontal: 20, marginBottom: 12, borderRadius: 12, flexDirection: 'row', overflow: 'hidden', elevation: 1 },
  cardTouchable: { flex: 1, flexDirection: 'row' },
  statusIndicator: { width: 6, height: '100%' },
  cardContent: { flex: 1, padding: 15 },
  clientName: { fontSize: 16, fontWeight: 'bold', color: '#1f2937' },
  cardStatus: { fontSize: 12, color: '#6b7280', marginVertical: 4 },
  cardAmount: { fontSize: 18, fontWeight: 'bold', color:'#111827'},
  deleteButton: { padding: 15, justifyContent: 'center', alignItems: 'center' }
});