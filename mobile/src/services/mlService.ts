import AsyncStorage from '@react-native-async-storage/async-storage';
import { TransactionRequest } from './api';

// Import estático do JSON (funciona no Expo web e mobile)
import fraudExamplesData from '../../assets/data/fraud_examples.json';

// Cache para os exemplos
let fraudExamplesCache: TransactionRequest[] | null = null;

const loadFraudExamples = async (): Promise<TransactionRequest[]> => {
  if (fraudExamplesCache === null) {
    try {
      // Usa o import estático que funciona no Expo
      const data = (fraudExamplesData as any).default || fraudExamplesData;
      fraudExamplesCache = Array.isArray(data) ? (data as TransactionRequest[]) : [];
      if (fraudExamplesCache.length === 0) {
        console.warn('Nenhum exemplo de fraude encontrado no JSON');
      }
    } catch (error) {
      console.error('Erro ao carregar exemplos de fraude:', error);
      fraudExamplesCache = [];
    }
  }
  return fraudExamplesCache;
};

// Modelo ML simplificado baseado em regras e estatísticas
interface MLModel {
  isTrained: boolean;
  trainingDate: string | null;
  accuracy: number;
  thresholds: {
    v1: { min: number; max: number };
    v2: { min: number; max: number };
    v3: { min: number; max: number };
    v4: { min: number; max: number };
    v14: { min: number; max: number };
    v17: { min: number; max: number };
    amount: { min: number; max: number };
  };
  weights: {
    [key: string]: number;
  };
  fraudPatterns: TransactionRequest[];
  legitimatePatterns: TransactionRequest[];
}

// Dados legítimos de exemplo
const legitimateExample: TransactionRequest = {
  Time: 18, V1: 1.1666, V2: 0.5021, V3: -0.0673, V4: 2.2615,
  V5: 0.4288, V6: 0.0894, V7: 0.2411, V8: 0.1380, V9: -0.9891,
  V10: 0.9221, V11: 0.7447, V12: -0.5313, V13: -2.1053, V14: 1.1268,
  V15: 0.0030, V16: 0.4244, V17: -0.4544, V18: -0.0988, V19: -0.8165,
  V20: -0.3071, V21: 0.0187, V22: -0.0619, V23: -0.1038, V24: -0.3704,
  V25: 0.6032, V26: 0.1085, V27: -0.0405, V28: -0.0114, Amount: 2.28
};

const STORAGE_KEY = '@fraud_detector_model';

class MLService {
  private model: MLModel = {
    isTrained: false,
    trainingDate: null,
    accuracy: 0,
    thresholds: {
      v1: { min: -5, max: 5 },
      v2: { min: -5, max: 5 },
      v3: { min: -10, max: 5 },
      v4: { min: -5, max: 8 },
      v14: { min: -10, max: 5 },
      v17: { min: -15, max: 0 },
      amount: { min: 0, max: 5000 },
    },
    weights: {
      v1: 0.15,
      v2: 0.10,
      v3: 0.12,
      v4: 0.10,
      v14: 0.15,
      v17: 0.18,
      amount: 0.20,
    },
    fraudPatterns: [],
    legitimatePatterns: [],
  };

  // Carrega modelo do armazenamento
  async loadModel(): Promise<MLModel> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        this.model = JSON.parse(stored);
      }
      return this.model;
    } catch (error) {
      console.error('Erro ao carregar modelo:', error);
      return this.model;
    }
  }

  // Salva modelo no armazenamento
  async saveModel(): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(this.model));
    } catch (error) {
      console.error('Erro ao salvar modelo:', error);
    }
  }

  // Treina o modelo usando os dados de fraude
  async trainModel(): Promise<{ accuracy: number; trainingDate: string }> {
    try {
      // Usa todos os exemplos de fraude como padrões de fraude
      const fraudExamples = await loadFraudExamples();
      const fraudSamples = fraudExamples as TransactionRequest[];
      
      // Gera padrões legítimos baseados no exemplo
      const legitimateSamples: TransactionRequest[] = [];
      for (let i = 0; i < 100; i++) {
        legitimateSamples.push({
          ...legitimateExample,
          Amount: Math.random() * 1000 + 1,
          Time: Math.random() * 86400,
        });
      }

      // Calcula estatísticas dos padrões de fraude
      const fraudStats = this.calculateStatistics(fraudSamples);
      const legitimateStats = this.calculateStatistics(legitimateSamples);

      // Atualiza thresholds baseado nas estatísticas
      this.model.thresholds = {
        v1: {
          min: Math.min(fraudStats.v1.min, legitimateStats.v1.min) - 2,
          max: Math.max(fraudStats.v1.max, legitimateStats.v1.max) + 2,
        },
        v2: {
          min: Math.min(fraudStats.v2.min, legitimateStats.v2.min) - 2,
          max: Math.max(fraudStats.v2.max, legitimateStats.v2.max) + 2,
        },
        v3: {
          min: Math.min(fraudStats.v3.min, legitimateStats.v3.min) - 2,
          max: Math.max(fraudStats.v3.max, legitimateStats.v3.max) + 2,
        },
        v4: {
          min: Math.min(fraudStats.v4.min, legitimateStats.v4.min) - 2,
          max: Math.max(fraudStats.v4.max, legitimateStats.v4.max) + 2,
        },
        v14: {
          min: Math.min(fraudStats.v14.min, legitimateStats.v14.min) - 3,
          max: Math.max(fraudStats.v14.max, legitimateStats.v14.max) + 3,
        },
        v17: {
          min: Math.min(fraudStats.v17.min, legitimateStats.v17.min) - 3,
          max: Math.max(fraudStats.v17.max, legitimateStats.v17.max) + 3,
        },
        amount: {
          min: 0,
          max: Math.max(fraudStats.amount.max, legitimateStats.amount.max) * 2,
        },
      };

      // Salva padrões para análise
      this.model.fraudPatterns = fraudSamples.slice(0, 50); // Primeiros 50
      this.model.legitimatePatterns = legitimateSamples.slice(0, 50);

      // Calcula acurácia simulada (baseada em validação)
      const testSamples = [...fraudSamples.slice(0, 20), ...legitimateSamples.slice(0, 20)];
      let correct = 0;
      for (const sample of testSamples) {
        const prediction = this.predictInternal(sample);
        const isFraud = fraudSamples.includes(sample);
        if ((prediction.probability > 0.5 && isFraud) || (prediction.probability <= 0.5 && !isFraud)) {
          correct++;
        }
      }
      this.model.accuracy = (correct / testSamples.length) * 100;

      this.model.isTrained = true;
      this.model.trainingDate = new Date().toISOString();

      await this.saveModel();

      return {
        accuracy: this.model.accuracy,
        trainingDate: this.model.trainingDate,
      };
    } catch (error) {
      console.error('Erro ao treinar modelo:', error);
      throw error;
    }
  }

  // Calcula estatísticas de um conjunto de dados
  private calculateStatistics(samples: TransactionRequest[]) {
    const stats = {
      v1: { min: Infinity, max: -Infinity },
      v2: { min: Infinity, max: -Infinity },
      v3: { min: Infinity, max: -Infinity },
      v4: { min: Infinity, max: -Infinity },
      v14: { min: Infinity, max: -Infinity },
      v17: { min: Infinity, max: -Infinity },
      amount: { min: Infinity, max: -Infinity },
    };

    for (const sample of samples) {
      stats.v1.min = Math.min(stats.v1.min, sample.V1);
      stats.v1.max = Math.max(stats.v1.max, sample.V1);
      stats.v2.min = Math.min(stats.v2.min, sample.V2);
      stats.v2.max = Math.max(stats.v2.max, sample.V2);
      stats.v3.min = Math.min(stats.v3.min, sample.V3);
      stats.v3.max = Math.max(stats.v3.max, sample.V3);
      stats.v4.min = Math.min(stats.v4.min, sample.V4);
      stats.v4.max = Math.max(stats.v4.max, sample.V4);
      stats.v14.min = Math.min(stats.v14.min, sample.V14);
      stats.v14.max = Math.max(stats.v14.max, sample.V14);
      stats.v17.min = Math.min(stats.v17.min, sample.V17);
      stats.v17.max = Math.max(stats.v17.max, sample.V17);
      stats.amount.min = Math.min(stats.amount.min, sample.Amount);
      stats.amount.max = Math.max(stats.amount.max, sample.Amount);
    }

    return stats;
  }

  // Predição interna (sem carregar do storage)
  private predictInternal(transaction: TransactionRequest): { isFraud: boolean; probability: number } {
    if (!this.model.isTrained) {
      // Fallback: heurística simples
      return this.predictFallback(transaction);
    }

    let fraudScore = 0;
    let totalWeight = 0;

    // Analisa features importantes
    const features = [
      { name: 'v1', value: transaction.V1, threshold: this.model.thresholds.v1 },
      { name: 'v2', value: transaction.V2, threshold: this.model.thresholds.v2 },
      { name: 'v3', value: transaction.V3, threshold: this.model.thresholds.v3 },
      { name: 'v4', value: transaction.V4, threshold: this.model.thresholds.v4 },
      { name: 'v14', value: transaction.V14, threshold: this.model.thresholds.v14 },
      { name: 'v17', value: transaction.V17, threshold: this.model.thresholds.v17 },
      { name: 'amount', value: transaction.Amount, threshold: this.model.thresholds.amount },
    ];

    for (const feature of features) {
      const weight = this.model.weights[feature.name] || 0;
      totalWeight += weight;

      // Verifica se está fora dos limites normais
      if (feature.value < feature.threshold.min || feature.value > feature.threshold.max) {
        fraudScore += weight;
      }

      // Verifica similaridade com padrões de fraude conhecidos
      const similarity = this.calculateSimilarity(transaction, this.model.fraudPatterns);
      fraudScore += weight * similarity * 0.5;
    }

    // Normaliza o score
    const probability = Math.min(fraudScore / totalWeight, 1);
    const isFraud = probability > 0.5;

    return { isFraud, probability };
  }

  // Calcula similaridade com padrões conhecidos
  private calculateSimilarity(transaction: TransactionRequest, patterns: TransactionRequest[]): number {
    if (patterns.length === 0) return 0;

    let maxSimilarity = 0;
    for (const pattern of patterns) {
      const distance = Math.sqrt(
        Math.pow(transaction.V1 - pattern.V1, 2) +
        Math.pow(transaction.V2 - pattern.V2, 2) +
        Math.pow(transaction.V3 - pattern.V3, 2) +
        Math.pow(transaction.V14 - pattern.V14, 2) +
        Math.pow(transaction.V17 - pattern.V17, 2)
      );
      const similarity = 1 / (1 + distance / 10); // Normaliza
      maxSimilarity = Math.max(maxSimilarity, similarity);
    }

    return maxSimilarity;
  }

  // Predição de fallback (quando modelo não está treinado)
  private predictFallback(transaction: TransactionRequest): { isFraud: boolean; probability: number } {
    let fraudScore = 0;

    // Heurísticas simples
    if (Math.abs(transaction.V17) > 10) fraudScore += 0.3;
    if (Math.abs(transaction.V14) > 7) fraudScore += 0.2;
    if (transaction.Amount > 10000) fraudScore += 0.2;
    if (transaction.V1 < -5 || transaction.V1 > 5) fraudScore += 0.15;
    if (transaction.V3 < -8 || transaction.V3 > 5) fraudScore += 0.15;

    return {
      isFraud: fraudScore > 0.5,
      probability: Math.min(fraudScore, 1),
    };
  }

  // Predição pública (carrega modelo primeiro)
  async predict(transaction: TransactionRequest): Promise<{ isFraud: boolean; probability: number }> {
    await this.loadModel();
    return this.predictInternal(transaction);
  }

  // Obtém informações do modelo
  async getModelInfo(): Promise<{ isTrained: boolean; accuracy: number; trainingDate: string | null }> {
    await this.loadModel();
    return {
      isTrained: this.model.isTrained,
      accuracy: this.model.accuracy,
      trainingDate: this.model.trainingDate,
    };
  }

  // Reseta o modelo
  async resetModel(): Promise<void> {
    this.model = {
      isTrained: false,
      trainingDate: null,
      accuracy: 0,
      thresholds: {
        v1: { min: -5, max: 5 },
        v2: { min: -5, max: 5 },
        v3: { min: -10, max: 5 },
        v4: { min: -5, max: 8 },
        v14: { min: -10, max: 5 },
        v17: { min: -15, max: 0 },
        amount: { min: 0, max: 5000 },
      },
      weights: {
        v1: 0.15,
        v2: 0.10,
        v3: 0.12,
        v4: 0.10,
        v14: 0.15,
        v17: 0.18,
        amount: 0.20,
      },
      fraudPatterns: [],
      legitimatePatterns: [],
    };
    await this.saveModel();
  }
}

export const mlService = new MLService();

