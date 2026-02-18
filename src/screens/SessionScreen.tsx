import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../types/auth';
import { useSessionTimer } from '../hooks/useSessionTimer';
import { logEvent } from '../services/analytics';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<AuthStackParamList, 'Session'>;

function formatTime(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function SessionScreen({ route, navigation }: Props) {
  const { email } = route.params;
  const { startTime, formattedDuration } = useSessionTimer();

  const handleLogout = () => {
    logEvent('LOGOUT', { email });
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>✓</Text>
        </View>
        <Text style={styles.title}>You're signed in</Text>
        <Text style={styles.email}>{email}</Text>
        <View style={styles.stats}>
          <View style={styles.statRow}>
            <Text style={styles.label}>Started at</Text>
            <Text style={styles.value}>{formatTime(startTime)}</Text>
          </View>
          <View style={styles.durationContainer}>
            <Text style={styles.durationLabel}>Session duration</Text>
            <Text style={styles.duration}>{formattedDuration}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.button}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.success + '25',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  icon: {
    fontSize: 28,
    color: colors.success,
    fontWeight: '700',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  email: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: 28,
  },
  stats: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 20,
    marginBottom: 28,
  },
  statRow: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 4,
  },
  value: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.text,
  },
  durationContainer: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  durationLabel: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 8,
  },
  duration: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.primary,
    fontVariant: ['tabular-nums'],
  },
  button: {
    backgroundColor: colors.error,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
