import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useApp } from '../context/AppContext';

// Import estático do JSON
import fraudExamplesData from '../../assets/data/fraud_examples.json';

// Conta os exemplos de fraude
const getFraudExamplesCount = (): number => {
  try {
    const data = (fraudExamplesData as any).default || fraudExamplesData;
    return Array.isArray(data) ? data.length : 0;
  } catch (error) {
    console.error('Erro ao contar exemplos:', error);
    return 0;
  }
};

export const TrainingScreen: React.FC = () => {
  const { mlModel, isTrainingML, trainMLModel, resetMLModel } = useApp();
  const [trainingProgress, setTrainingProgress] = useState<string>('');
  const [fraudExamplesCount] = useState<number>(() => getFraudExamplesCount());

  const handleTrain = async () => {
    try {
      setTrainingProgress('Carregando dados de treinamento...');
      await new Promise((resolve) => setTimeout(resolve, 500));

      setTrainingProgress('Analisando padrões de fraude...');
      await new Promise((resolve) => setTimeout(resolve, 500));

      setTrainingProgress('Calculando estatísticas...');
      await new Promise((resolve) => setTimeout(resolve, 500);

      setTrainingProgress('Treinando modelo...');
      const result = await trainMLModel();

      setTrainingProgress('');
      Alert.alert(
        'Treinamento Concluído!',
        `Modelo treinado com sucesso!\n\nAcurácia: ${result.accuracy.toFixed(1)}%\nData: ${new Date(result.trainingDate).toLocaleString('pt-BR')}`,
        [{ text: 'OK' }]
      );
    } catch (error: any) {
      setTrainingProgress('');
      Alert.alert('Erro', `Falha ao treinar modelo: ${error.message}`);
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Resetar Modelo',
      'Tem certeza que deseja resetar o modelo? Todos os dados de treinamento serão perdidos.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Resetar',
          style: 'destructive',
          onPress: async () => {
            await resetMLModel();
            Alert.alert('Sucesso', 'Modelo resetado com sucesso!');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Treinamento do Modelo ML</Text>
        <Text style={styles.subtitle}>
          Treine o detector de fraude usando os dados do dashboard
        </Text>

        {/* Informações sobre o Dataset */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Dataset de Treinamento</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Exemplos de Fraude:</Text>
            <Text style={styles.infoValue}>{fraudExamplesCount || 'Carregando...'}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Exemplos Legítimos:</Text>
            <Text style={styles.infoValue}>100 (gerados)</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Features:</Text>
            <Text style={styles.infoValue}>Time, V1-V28, Amount</Text>
          </View>
        </View>

        {/* Status do Modelo */}
        <View style={styles.statusCard}>
          <Text style={styles.statusTitle}>Status Atual</Text>
          <View style={styles.statusRow}>
            <View
              style={[
                styles.statusIndicator,
                { backgroundColor: mlModel.isTrained ? '#28a745' : '#ffc107' },
              ]}
            />
            <Text style={styles.statusText}>
              {mlModel.isTrained ? 'Modelo Treinado' : 'Modelo Não Treinado'}
            </Text>
          </View>
          {mlModel.isTrained && (
            <>
              <View style={styles.statusRow}>
                <Text style={styles.statusLabel}>Acurácia:</Text>
                <Text style={styles.statusValue}>{mlModel.accuracy.toFixed(1)}%</Text>
              </View>
              {mlModel.trainingDate && (
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Último Treinamento:</Text>
                  <Text style={styles.statusValue}>
                    {new Date(mlModel.trainingDate).toLocaleString('pt-BR')}
                  </Text>
                </View>
              )}
            </>
          )}
        </View>

        {/* Progresso do Treinamento */}
        {isTrainingML && (
          <View style={styles.progressCard}>
            <ActivityIndicator size="large" color="#007bff" />
            <Text style={styles.progressText}>
              {trainingProgress || 'Treinando modelo...'}
            </Text>
          </View>
        )}

        {/* Botões de Ação */}
        <TouchableOpacity
          style={[styles.button, styles.trainButton]}
          onPress={handleTrain}
          disabled={isTrainingML}
        >
          {isTrainingML ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {mlModel.isTrained ? 'Retreinar Modelo' : 'Treinar Modelo'}
            </Text>
          )}
        </TouchableOpacity>

        {mlModel.isTrained && (
          <TouchableOpacity
            style={[styles.button, styles.resetButton]}
            onPress={handleReset}
            disabled={isTrainingML}
          >
            <Text style={[styles.buttonText, styles.resetButtonText]}>Resetar Modelo</Text>
          </TouchableOpacity>
        )}

        {/* Informações sobre o Algoritmo */}
        <View style={styles.algorithmCard}>
          <Text style={styles.algorithmTitle}>Como Funciona</Text>
          <Text style={styles.algorithmText}>
            O modelo utiliza análise estatística e padrões de similaridade para detectar fraudes:
          </Text>
          <Text style={styles.algorithmItem}>• Análise de features importantes (V1, V2, V3, V4, V14, V17)</Text>
          <Text style={styles.algorithmItem}>• Comparação com padrões de fraude conhecidos</Text>
          <Text style={styles.algorithmItem}>• Cálculo de thresholds baseados em estatísticas</Text>
          <Text style={styles.algorithmItem}>• Validação cruzada para medir acurácia</Text>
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
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  statusCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 10,
  },
  statusText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  statusLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007bff',
  },
  progressCard: {
    backgroundColor: '#e7f3ff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  progressText: {
    marginTop: 10,
    fontSize: 14,
    color: '#007bff',
    textAlign: 'center',
  },
  button: {
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginBottom: 15,
  },
  trainButton: {
    backgroundColor: '#007bff',
  },
  resetButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#dc3545',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resetButtonText: {
    color: '#dc3545',
  },
  algorithmCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  algorithmTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  algorithmText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    lineHeight: 20,
  },
  algorithmItem: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
    lineHeight: 20,
  },
});

