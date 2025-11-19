import { RiskScore } from '../types';

// Gera dados simulados de cliente
export const generateClientData = (index: number = 0) => {
  const names = [
    'João Silva',
    'Maria Santos',
    'Pedro Oliveira',
    'Ana Costa',
    'Carlos Ferreira',
    'Juliana Almeida',
    'Roberto Lima',
    'Fernanda Souza',
  ];
  
  const emails = [
    'joao.silva@email.com',
    'maria.santos@email.com',
    'pedro.oliveira@email.com',
    'ana.costa@email.com',
    'carlos.ferreira@email.com',
    'juliana.almeida@email.com',
    'roberto.lima@email.com',
    'fernanda.souza@email.com',
  ];

  const i = index % names.length;
  
  return {
    id: `CLI-${1000 + i}`,
    name: names[i],
    email: emails[i],
    phone: `(11) 9${Math.floor(Math.random() * 9000) + 1000}-${Math.floor(Math.random() * 9000) + 1000}`,
    document: `${Math.floor(Math.random() * 900000000) + 100000000}${Math.floor(Math.random() * 100)}`,
    accountType: Math.random() > 0.7 ? 'business' : 'individual' as 'individual' | 'business',
    registrationDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
    riskLevel: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high',
    totalTransactions: Math.floor(Math.random() * 500) + 10,
    fraudCount: Math.floor(Math.random() * 5),
  };
};

// Gera dados simulados de localização
export const generateLocationData = () => {
  const cities = [
    { city: 'São Paulo', state: 'SP', country: 'Brasil', lat: -23.5505, lng: -46.6333 },
    { city: 'Rio de Janeiro', state: 'RJ', country: 'Brasil', lat: -22.9068, lng: -43.1729 },
    { city: 'Belo Horizonte', state: 'MG', country: 'Brasil', lat: -19.9167, lng: -43.9345 },
    { city: 'Curitiba', state: 'PR', country: 'Brasil', lat: -25.4284, lng: -49.2733 },
    { city: 'Porto Alegre', state: 'RS', country: 'Brasil', lat: -30.0346, lng: -51.2177 },
  ];

  const location = cities[Math.floor(Math.random() * cities.length)];
  
  return {
    latitude: location.lat + (Math.random() - 0.5) * 0.1,
    longitude: location.lng + (Math.random() - 0.5) * 0.1,
    city: location.city,
    state: location.state,
    country: location.country,
    address: `Rua ${Math.floor(Math.random() * 1000)}, ${location.city}`,
    ipAddress: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
  };
};

// Calcula o score de risco baseado na probabilidade de fraude
export const calculateRiskScore = (probabilityFraud: number): RiskScore => {
  const value = Math.round(probabilityFraud * 100);
  
  let level: 'low' | 'medium' | 'high' | 'critical';
  let factors: string[] = [];

  if (value < 20) {
    level = 'low';
    factors = ['Transação dentro dos padrões normais'];
  } else if (value < 50) {
    level = 'medium';
    factors = ['Valor acima da média', 'Horário incomum'];
  } else if (value < 80) {
    level = 'high';
    factors = ['Padrão suspeito detectado', 'Localização atípica', 'Valor elevado'];
  } else {
    level = 'critical';
    factors = ['Múltiplos indicadores de fraude', 'Comportamento anômalo', 'Risco crítico'];
  }

  return {
    value,
    level,
    factors,
  };
};

// Formata data/hora
export const formatDateTime = (date: Date): string => {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

// Formata valor monetário
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

