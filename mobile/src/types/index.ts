// Tipos expandidos para o sistema de detecção de fraude

export interface ClientData {
  id: string;
  name: string;
  email: string;
  phone: string;
  document: string; // CPF/CNPJ
  accountType: 'individual' | 'business';
  registrationDate: Date;
  riskLevel: 'low' | 'medium' | 'high';
  totalTransactions: number;
  fraudCount: number;
}

export interface LocationData {
  latitude: number;
  longitude: number;
  city: string;
  state: string;
  country: string;
  address?: string;
  ipAddress?: string;
}

export interface TransactionMetadata {
  timestamp: Date;
  location: LocationData;
  deviceInfo?: {
    type: 'mobile' | 'desktop' | 'tablet';
    os: string;
    browser?: string;
  };
  merchant?: {
    name: string;
    category: string;
  };
}

export interface RiskScore {
  value: number; // 0-100
  level: 'low' | 'medium' | 'high' | 'critical';
  factors: string[]; // Razões do risco
}

