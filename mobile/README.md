# Detector de Fraude Mobile App

App mobile React Native com sistema completo de detecção de fraudes usando Machine Learning.

## Funcionalidades

### 📱 Telas Implementadas

1. **Home/Dashboard** - Visão geral com métricas e ações rápidas
2. **Treinamento ML** - Treina modelo usando dados de fraude do dashboard
3. **Simulação** - Simula transações (legítimas e fraudulentas)
4. **Resultado** - Exibe resultado da análise de fraude
5. **Histórico** - Lista todas as transações analisadas
6. **Estatísticas** - Métricas detalhadas e análises
7. **Configurações** - Preferências e configurações do app

### 🤖 Machine Learning

- **Treinamento Local**: Modelo ML treinado localmente usando dados de fraude
- **Análise Estatística**: Calcula thresholds e padrões baseados nos dados
- **Predição em Tempo Real**: Classifica transações como fraude ou legítimo
- **Persistência**: Modelo salvo localmente usando AsyncStorage

### 📊 Recursos

- Histórico completo de transações
- Estatísticas em tempo real
- Taxa de fraude calculada automaticamente
- Análise financeira (valores médios, totais, etc.)
- Atividade recente (últimas 24h)

## Instalação

```bash
cd mobile
npm install
```

## Executar

### Opção 1: Web (Recomendado para testar rapidamente)
```bash
# Web (navegador)
npm run web

# Se der erro, limpe o cache primeiro
npm run web:clear
```

### Opção 2: Expo Go (Mobile)
```bash
# Iniciar servidor
npm start

# Se tiver problema de conexão, use tunnel:
npm run start:tunnel

# Ou limpe o cache:
npm run start:clear
```

**Para usar no celular:**
1. Instale o app "Expo Go" na Play Store (Android) ou App Store (iOS)
2. Certifique-se que celular e computador estão na mesma rede Wi-Fi
3. No terminal do Expo, aparecerá um QR code
4. Abra o Expo Go e escaneie o QR code
5. Se o QR code não funcionar, pressione `s` no terminal e escolha "Connection type" > "Tunnel"

### Opção 3: Emulador/Simulador
```bash
# Android (precisa do Android Studio)
npm run android

# iOS (apenas no Mac, precisa do Xcode)
npm run ios
```

### Problemas de Conexão?

Se o Expo Go der erro "could not connect to the server":
1. **Use Tunnel**: `npm run start:tunnel`
2. **Limpe cache**: `npm run start:clear`
3. **Verifique firewall**: Certifique-se que as portas 19000 e 8081 não estão bloqueadas
4. **Mesma rede**: Celular e computador devem estar na mesma rede Wi-Fi
5. **Veja TROUBLESHOOTING.md** para mais soluções

## Dependências Principais

- React Native / Expo
- React Navigation (Stack + Bottom Tabs)
- AsyncStorage (armazenamento local)
- Axios (chamadas API)
- TypeScript

## Estrutura do Projeto

```
mobile/
├── App.tsx                      # Navegação principal
├── src/
│   ├── context/
│   │   ├── AppContext.tsx      # Contexto global (histórico, ML, estatísticas)
│   │   └── TransactionContext.tsx # Contexto de transações
│   ├── services/
│   │   ├── api.ts              # Serviço de API
│   │   └── mlService.ts        # Serviço de ML (treinamento e predição)
│   └── screens/
│       ├── HomeScreen.tsx
│       ├── TrainingScreen.tsx
│       ├── HistoryScreen.tsx
│       ├── StatisticsScreen.tsx
│       ├── SettingsScreen.tsx
│       ├── TransactionSimulationScreen.tsx
│       └── TransactionResultScreen.tsx
└── assets/
    └── data/
        └── fraud_examples.json # Dados de fraude do dashboard
```

## Como Usar

1. **Treinar Modelo ML**:
   - Vá para a aba "Treinar"
   - Clique em "Treinar Modelo"
   - Aguarde o treinamento (usa dados de fraude do dashboard)

2. **Simular Transação**:
   - Vá para a tela "Simular Transação"
   - Escolha "Legítima" ou "Fraudulenta"
   - Veja o resultado na tela de Resultado

3. **Ver Histórico**:
   - Vá para a aba "Histórico"
   - Veja todas as transações analisadas

4. **Estatísticas**:
   - Vá para a aba "Estatísticas"
   - Veja métricas detalhadas e análises

## API

O app se conecta com a API de detecção de fraude:
- URL: `https://pi-fraude-api-vncs.onrender.com`
- Endpoint: `/predict`
- Método: POST

## Notas

- O modelo ML local usa análise estatística e padrões para detectar fraudes
- Todos os dados são salvos localmente no dispositivo
- O histórico é limitado a 100 transações mais recentes

