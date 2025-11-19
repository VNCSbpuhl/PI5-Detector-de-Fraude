# 🚀 Guia Rápido - Como Rodar o App

## ✅ Problemas Resolvidos

### 1. Dependências do Web ✅
As dependências do web foram instaladas:
- `react-native-web@~0.19.6`
- `react-dom@18.2.0`
- `@expo/webpack-config@^19.0.0`

### 2. Configuração do Expo ✅
O `app.json` foi atualizado com configurações corretas para evitar problemas de conexão.

## 🎯 Como Rodar Agora

### Opção A: Web (Mais Rápido e Fácil) ✅

```bash
cd mobile
npm run web
```

O app abrirá automaticamente no navegador. **Use esta opção se o Expo Go der problema!**

### Opção B: Expo Go (Mobile) 

**Se deu erro "could not connect to the server":**

1. **Use Tunnel (Recomendado):**
   ```bash
   cd mobile
   npm run start:tunnel
   ```
   O tunnel funciona mesmo se seu computador e celular estiverem em redes diferentes.

2. **Ou limpe o cache primeiro:**
   ```bash
   cd mobile
   npm run start:clear
   ```

3. **Depois de iniciar:**
   - Escaneie o QR code com o Expo Go
   - Se o QR code não aparecer, pressione `s` no terminal
   - Escolha "Connection type" > "Tunnel"

### Opção C: Emulador/Simulador

```bash
# Android
npm run android

# iOS (só no Mac)
npm run ios
```

## 🔧 Comandos Úteis

| Comando | O que faz |
|---------|-----------|
| `npm run web` | Roda no navegador web |
| `npm run web:clear` | Limpa cache e roda no web |
| `npm start` | Inicia servidor (para Expo Go) |
| `npm run start:tunnel` | Inicia com tunnel (resolve conexão) |
| `npm run start:clear` | Limpa cache e inicia |
| `npm run android` | Roda em emulador Android |
| `npm run ios` | Roda em simulador iOS |

## ⚠️ Dicas Importantes

1. **Web funciona melhor** para testar rapidamente (sem problemas de conexão)
2. **Tunnel é a melhor opção** para usar Expo Go se tiver problema de rede
3. **Mesma rede Wi-Fi** necessária para LAN (não para Tunnel)
4. **Firewall pode bloquear** - desative temporariamente se necessário

## 🐛 Ainda com Problemas?

Veja `TROUBLESHOOTING.md` para soluções detalhadas de todos os problemas possíveis.

