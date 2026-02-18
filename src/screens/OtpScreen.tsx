import React, { useState, useCallback } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../types/auth';
import {
  validateOtp,
  generateOtp,
  getAttemptsRemaining,
} from '../services/otpManager';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<AuthStackParamList, 'Otp'>;

export function OtpScreen({ route, navigation }: Props) {
  const { email } = route.params;
  const [otp, setOtp] = useState('');

  const handleValidate = useCallback(() => {
    if (otp.length !== 6) {
      Alert.alert('Error', 'Please enter 6-digit OTP');
      return;
    }
    const result = validateOtp(email, otp);
    if (result.success) {
      navigation.replace('Session', { email });
    } else {
      if (result.reason === 'expired') {
        Alert.alert('OTP Expired', 'Please request a new OTP');
      } else if (result.reason === 'attempts_exceeded') {
        Alert.alert(
          'Attempts Exceeded',
          'Too many failed attempts. Please request a new OTP'
        );
        navigation.goBack();
      } else {
        const remaining = getAttemptsRemaining(email);
        Alert.alert(
          'Invalid OTP',
          `Incorrect OTP. ${remaining} attempt(s) remaining.`
        );
      }
    }
  }, [email, otp, navigation]);

  const handleResend = useCallback(() => {
    const newOtp = generateOtp(email);
    setOtp('');
    Alert.alert(
      'New OTP',
      `Your new OTP is ${newOtp}. Expires in 60 seconds.`,
      [{ text: 'OK' }]
    );
  }, [email]);

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>🔐</Text>
        </View>
        <Text style={styles.title}>Enter verification code</Text>
        <Text style={styles.subtitle}>Sent to {email}</Text>
        <Text style={styles.hint}>6 digits • expires in 60 seconds</Text>
        <TextInput
          style={styles.input}
          placeholder="000000"
          placeholderTextColor={colors.textMuted}
          value={otp}
          onChangeText={setOtp}
          keyboardType="number-pad"
          maxLength={6}
        />
        <TouchableOpacity
          style={styles.button}
          onPress={handleValidate}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Verify</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.resendButton}
          onPress={handleResend}
          activeOpacity={0.7}
        >
          <Text style={styles.resendText}>Resend OTP</Text>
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
    backgroundColor: colors.accent + '25',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  icon: {
    fontSize: 28,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  hint: {
    fontSize: 14,
    color: colors.textMuted,
    marginBottom: 20,
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 20,
    fontSize: 28,
    letterSpacing: 12,
    textAlign: 'center',
    color: colors.text,
  },
  button: {
    backgroundColor: colors.primary,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  resendButton: {
    alignItems: 'center',
    padding: 16,
    marginTop: 8,
  },
  resendText: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
});
