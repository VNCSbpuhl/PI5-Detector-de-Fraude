import axios, { AxiosInstance, AxiosError } from 'axios';

// 1. URL CORRETA DA SUA API (NÃO TEM API KEY)
const API_BASE_URL = 'https://pi-fraude-api-vncs.onrender.com';

// 2. INTERFACE CORRETA DE "REQUEST" (O que enviamos)
//    (Isto deve ser idêntico ao JSON de exemplo)
export interface TransactionRequest {
  Time: number;
  V1: number; V2: number; V3: number; V4: number; V5: number;
  V6: number; V7: number; V8: number; V9: number; V10: number;
  V11: number; V12: number; V13: number; V14: number; V15: number;
  V16: number; V17: number; V18: number; V19: number; V20: number;
  V21: number; V22: number; V23: number; V24: number; V25: number;
  V26: number; V27: number; V28: number;
  Amount: number;
}

// 3. INTERFACE CORRETA DE "RESPONSE" (O que recebemos)
export interface PredictionResponse {
  prediction: 0 | 1;
  prediction_label: 'Legítimo' | 'Fraude';
  probability_fraud: number;
  error?: string; // Para o caso de a API retornar um erro
}

class ApiService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
        // Sem 'X-API-Key'
      },
    });

    // Interceptor de erro simplificado
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response) {
          // A API do Render "dorme" e retorna 503
          if (error.response.status === 503) {
            throw new Error('Servidor da API estava dormindo. Tente novamente.');
          }
          throw new Error('Erro no servidor da API.');
        } else if (error.request) {
          throw new Error('Sem conexão com o servidor. Verifique sua internet.');
        }
        throw new Error('Erro ao processar requisição');
      }
    );
  }

  // 4. FUNÇÃO CORRETA
  //    Ela envia a transação completa para o endpoint /predict
  async getPrediction(
    data: TransactionRequest
  ): Promise<PredictionResponse> {
    console.log('Enviando para API:', data);
    try {
      const response = await this.client.post<PredictionResponse>(
        '/predict', // 5. ENDPOINT CORRETO
        data
      );
      return response.data;
    } catch (error: any) {
      console.error('Erro no getPrediction:', error.message);
      // Retorna um objeto de erro no formato esperado
      return {
        prediction: 1,
        prediction_label: 'Fraude',
        probability_fraud: 1.0,
        error: error.message || 'Erro ao classificar transação',
      };
    }
  }
}

export const apiService = new ApiService();