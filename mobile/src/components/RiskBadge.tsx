import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import { RiskScore } from '../types';

interface RiskBadgeProps {
  riskScore: RiskScore;
  size?: 'small' | 'medium' | 'large';
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ riskScore, size = 'medium' }) => {
  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low':
        return colors.riskLow;
      case 'medium':
        return colors.riskMedium;
      case 'high':
        return colors.riskHigh;
      case 'critical':
        return colors.riskCritical;
      default:
        return colors.textSecondary;
    }
  };

  const getRiskLabel = (level: string) => {
    switch (level) {
      case 'low':
        return 'Baixo';
      case 'medium':
        return 'Médio';
      case 'high':
        return 'Alto';
      case 'critical':
        return 'Crítico';
      default:
        return 'Desconhecido';
    }
  };

  const fontSize = size === 'small' ? 10 : size === 'large' ? 14 : 12;
  const padding = size === 'small' ? 4 : size === 'large' ? 10 : 6;

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: getRiskColor(riskScore.level) + '20',
          borderColor: getRiskColor(riskScore.level),
          paddingHorizontal: padding,
          paddingVertical: padding,
        },
      ]}
    >
      <Text style={[styles.text, { color: getRiskColor(riskScore.level), fontSize }]}>
        {getRiskLabel(riskScore.level)} ({riskScore.value}%)
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 12,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontWeight: '600',
  },
});

