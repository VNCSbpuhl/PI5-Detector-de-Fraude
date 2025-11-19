import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Switch,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useApp } from '../context/AppContext';

export const SettingsScreen: React.FC = () => {
  const { mlModel, clearHistory, resetMLModel } = useApp();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [autoPredictEnabled, setAutoPredictEnabled] = React.useState(true);

  const handleClearHistory = () => {
    Alert.alert(
      'Limpar Histórico',
      'Tem certeza que deseja limpar todo o histórico de transações? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar',
          style: 'destructive',
          onPress: async () => {
            await clearHistory();
            Alert.alert('Sucesso', 'Histórico limpo com sucesso!');
          },
        },
      ]
    );
  };

  const handleResetModel = () => {
    Alert.alert(
      'Resetar Modelo ML',
      'Tem certeza que deseja resetar o modelo? Todos os dados de treinamento serão perdidos e será necessário treinar novamente.',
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

  const SettingItem = ({ label, value, onToggle, type }: any) => (
    <View style={styles.settingItem}>
      <Text style={styles.settingLabel}>{label}</Text>
      {type === 'switch' ? (
        <Switch value={value} onValueChange={onToggle} />
      ) : (
        <Text style={styles.settingValue}>{value}</Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Configurações</Text>

        {/* Preferências */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferências</Text>
          <View style={styles.sectionCard}>
            <SettingItem
              label="Notificações"
              value={notificationsEnabled}
              onToggle={setNotificationsEnabled}
              type="switch"
            />
            <SettingItem
              label="Predição Automática"
              value={autoPredictEnabled}
              onToggle={setAutoPredictEnabled}
              type="switch"
            />
          </View>
        </View>

        {/* Informações do Modelo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Modelo ML</Text>
          <View style={styles.sectionCard}>
            <SettingItem
              label="Status"
              value={mlModel.isTrained ? 'Treinado' : 'Não Treinado'}
            />
            {mlModel.isTrained && (
              <>
                <SettingItem label="Acurácia" value={`${mlModel.accuracy.toFixed(1)}%`} />
                {mlModel.trainingDate && (
                  <SettingItem
                    label="Último Treinamento"
                    value={new Date(mlModel.trainingDate).toLocaleDateString('pt-BR')}
                  />
                )}
              </>
            )}
          </View>
        </View>

        {/* Ações */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ações</Text>
          <View style={styles.sectionCard}>
            <TouchableOpacity style={styles.actionButton} onPress={handleClearHistory}>
              <Text style={styles.actionButtonText}>Limpar Histórico</Text>
            </TouchableOpacity>
            {mlModel.isTrained && (
              <TouchableOpacity
                style={[styles.actionButton, styles.dangerButton]}
                onPress={handleResetModel}
              >
                <Text style={[styles.actionButtonText, styles.dangerButtonText]}>
                  Resetar Modelo ML
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Informações do App */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sobre</Text>
          <View style={styles.sectionCard}>
            <Text style={styles.aboutText}>
              Detector de Fraude v1.0.0{'\n'}
              Sistema de detecção de fraudes em transações financeiras usando Machine Learning.
            </Text>
          </View>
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
    marginBottom: 30,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  settingValue: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  actionButton: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  actionButtonText: {
    fontSize: 16,
    color: '#007bff',
    fontWeight: '600',
  },
  dangerButton: {
    borderBottomWidth: 0,
  },
  dangerButtonText: {
    color: '#dc3545',
  },
  aboutText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    padding: 20,
  },
});

