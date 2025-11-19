# Solução de Problemas

## Problema: Expo Go não consegue conectar

### Erro: "Could not connect to the server. exp://127.0.0.1"

### Soluções:

#### 1. **Verificar se o servidor está rodando**
```bash
npm start
```
Certifique-se de que o Metro bundler está rodando.

#### 2. **Verificar conexão na mesma rede**
- Seu dispositivo e computador devem estar na mesma rede Wi-Fi
- Verifique o IP do computador e use esse IP ao invés de localhost

#### 3. **Usar Tunnel ao invés de LAN**
No terminal do Expo, pressione:
- `s` para abrir o menu de configurações
- Escolha `Connection type`
- Selecione `Tunnel` ao invés de `LAN`

Ou inicie diretamente com tunnel:
```bash
npx expo start --tunnel
```

#### 4. **Limpar cache do Expo**
```bash
npx expo start --clear
```

#### 5. **Verificar firewall/antivírus**
- Certifique-se de que o firewall não está bloqueando a porta 19000 ou 8081
- Adicione exceções para Node.js e Expo

#### 6. **Usar QR Code diretamente**
- No terminal do Expo, deve aparecer um QR code
- Abra o Expo Go no celular
- Escaneie o QR code (não tente digitar manualmente)

#### 7. **Usar IP manualmente**
Se o QR code não funcionar:
1. Descubra o IP do seu computador:
   - Windows: `ipconfig` (procure por IPv4)
   - Mac/Linux: `ifconfig` ou `ip addr`
2. No Expo Go, digite: `exp://SEU_IP:8081`

#### 8. **Reinstalar Expo Go**
Se nada funcionar:
- Desinstale e reinstale o Expo Go no dispositivo
- Limpe o cache: `npx expo start --clear`

## Problema: Web não funciona

### Erro: "It looks like you're trying to use web support but don't have the required dependencies"

### Solução:
```bash
cd mobile
npx expo install react-native-web@~0.19.6 react-dom@18.2.0 @expo/webpack-config@^19.0.0
```

Depois, tente novamente:
```bash
npm run web
```

## Problema: Dependências não instaladas

### Solução:
```bash
cd mobile
npm install
```

## Problema: Erro de TypeScript

### Solução:
```bash
cd mobile
npm install --save-dev @types/react @types/react-native
```

## Alternativa: Usar Web Browser

Se o Expo Go continuar dando problema, você pode usar o navegador web:

```bash
cd mobile
npm start
# Depois pressione 'w' para abrir no navegador web
```

Ou diretamente:
```bash
npm run web
```

O app funcionará no navegador (algumas funcionalidades nativas podem não estar disponíveis).

## Verificar Status do Metro Bundler

O Metro bundler deve estar rodando e mostrar algo como:
```
› Metro waiting on exp://192.168.x.x:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)
```

Se não aparecer, pode haver um problema com as portas ou configuração de rede.

