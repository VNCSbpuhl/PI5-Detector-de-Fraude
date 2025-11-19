# Comandos PowerShell (Windows)

## Para usar no PowerShell do Windows:

### Remover node_modules:
```powershell
Remove-Item -Recurse -Force node_modules
```

### Limpar cache do Expo:
```powershell
npx expo start --clear
```

### Ou para web:
```powershell
npx expo start --web --clear
```

### Reinstalar tudo:
```powershell
Remove-Item -Recurse -Force node_modules
npm install
```

### Rodar o app:
```powershell
npm run web
```

