import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { RootStackParamList } from '../../App';
import { MainTabParamList } from '../../App';
import { useApp } from '../context/AppContext';
import { useTransaction } from '../context/TransactionContext';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { statistics, mlModel } = useApp();
  const { isLoading } = useTransaction();

  useEffect(() => {
    // Atualiza dados quando a tela é focada
    const unsubscribe = navigation.addListener('focus', () => {
      // Atualiza estatísticas se necessário
    });
    return unsubscribe;
  }, [navigation]);

  const StatCard = ({ title, value, subtitle, color }: any) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.headerTitle}>Detector de Fraude</Text>
        <Text style={styles.headerSubtitle}>Painel de Controle</Text>

        {/* Status do Modelo ML */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Modelo ML</Text>
          <View style={styles.modelCard}>
            <View style={styles.modelStatus}>
              <View style={[styles.statusDot, { backgroundColor: mlModel.isTrained ? '#28a745' : '#ffc107' }]} />
              <Text style={styles.modelStatusText}>
                {mlModel.isTrained ? 'Treinado' : 'Não Treinado'}
              </Text>
            </View>
            {mlModel.isTrained && (
              <>
                <Text style={styles.modelAccuracy}>
                  Acurácia: {mlModel.accuracy.toFixed(1)}%
                </Text>
                {mlModel.trainingDate && (
                  <Text style={styles.modelDate}>
                    Treinado em: {new Date(mlModel.trainingDate).toLocaleDateString('pt-BR')}
                  </Text>
                )}
              </>
            )}
            <TouchableOpacity
              style={styles.modelButton}
              onPress={() => navigation.navigate('Training' as any)}
            >
              <Text style={styles.modelButtonText}>
                {mlModel.isTrained ? 'Retreinar Modelo' : 'Treinar Modelo'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Estatísticas Rápidas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estatísticas</Text>
          <StatCard
            title="Total de Transações"
            value={statistics.totalTransactions}
            subtitle="últimas análises"
            color="#007bff"
          />
          <StatCard
            title="Fraudes Detectadas"
            value={statistics.fraudDetected}
            subtitle={`${statistics.fraudRate.toFixed(1)}% do total`}
            color="#dc3545"
          />
          <StatCard
            title="Transações Legítimas"
            value={statistics.legitimateTransactions}
            subtitle="aprovadas"
            color="#28a745"
          />
          <StatCard
            title="Valor Médio"
            value={`R$ ${statistics.averageAmount.toFixed(2)}`}
            subtitle="por transação"
            color="#17a2b8"
          />
        </View>

        {/* Ações Rápidas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ações Rápidas</Text>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Simulate' as any)}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.actionButtonText}>Simular Transação</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonSecondary]}
            onPress={() => navigation.navigate('History' as any)}
          >
            <Text style={[styles.actionButtonText, styles.actionButtonTextSecondary]}>
              Ver Histórico
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonSecondary]}
            onPress={() => navigation.navigate('Statistics' as any)}
          >
            <Text style={[styles.actionButtonText, styles.actionButtonTextSecondary]}>
              Estatísticas Detalhadas
            </Text>
          </TouchableOpacity>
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
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  headerSubtitle: {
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
  modelCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  modelStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  modelStatusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  modelAccuracy: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007bff',
    marginTop: 10,
  },
  modelDate: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  modelButton: {
    backgroundColor: '#007bff',
    borderRadius: 8,
    padding: 12,
    marginTop: 15,
    alignItems: 'center',
  },
  modelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statSubtitle: {
    fontSize: 12,
    color: '#999',
  },
  actionButton: {
    backgroundColor: '#28a745',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginBottom: 10,
  },
  actionButtonSecondary: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  actionButtonTextSecondary: {
    color: '#333',
  },
});

