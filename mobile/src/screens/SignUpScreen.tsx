import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  StatusBar, KeyboardAvoidingView, Platform, Alert, ActivityIndicator 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../config/firebase'; 

export const SignUpScreen = ({ navigation }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSignUp = async () => {
    if (!email || !password) return Alert.alert("Erro", "Preencha tudo.");
    if (password !== confirm) return Alert.alert("Erro", "Senhas não batem.");

    setIsLoading(true);
    try {
        await createUserWithEmailAndPassword(auth, email, password);
        Alert.alert("Sucesso", "Conta criada!", [
            { text: "OK", onPress: () => navigation.replace('Simulate') }
        ]);
    } catch (error: any) {
        Alert.alert("Erro", error.message);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color="#000" />
      </TouchableOpacity>
      
      <View style={styles.header}>
        <Text style={styles.title}>Criar Conta</Text>
        <Text style={styles.subtitle}>Junte-se ao SafeGuard</Text>
      </View>

      <View style={styles.form}>
        <TextInput 
            placeholder="Email" 
            style={styles.input} 
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
        />
        <TextInput 
            placeholder="Senha" 
            style={styles.input} 
            value={password}
            onChangeText={setPassword}
            secureTextEntry
        />
        <TextInput 
            placeholder="Confirmar Senha" 
            style={styles.input} 
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
        />
        
        <TouchableOpacity style={styles.button} onPress={handleSignUp} disabled={isLoading}>
            {isLoading ? <ActivityIndicator color="#fff"/> : <Text style={styles.btnText}>Cadastrar</Text>}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 24, justifyContent: 'center' },
  back: { position: 'absolute', top: 50, left: 20 },
  header: { marginBottom: 30 },
  title: { fontSize: 32, fontWeight: 'bold' },
  subtitle: { color: '#666' },
  form: { gap: 15 },
  input: { backgroundColor: '#f4f4f4', borderRadius: 8, padding: 15, fontSize: 16 },
  button: { backgroundColor: '#2563eb', padding: 15, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});