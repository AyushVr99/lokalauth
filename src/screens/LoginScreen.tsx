import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ScrollView,
  Pressable,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../types/auth';
import { generateOtp } from '../services/otpManager';
import { getEventLogs } from '../services/analytics';
import { colors } from '../theme/colors';

type Props = {
  navigation: NativeStackNavigationProp<AuthStackParamList, 'Login'>;
};

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [logsVisible, setLogsVisible] = useState(false);
  const [logs, setLogs] = useState<string>('');

  const handleViewLogs = async () => {
    const events = await getEventLogs();
    if (events.length === 0) {
      Alert.alert('Event Logs', 'No events logged yet.');
      return;
    }
    const formatted = events
      .map((e, i) => `${i + 1}. ${e.event}\n   ${e.timestamp}\n   ${JSON.stringify(e.data)}`)
      .join('\n\n');
    setLogs(formatted);
    setLogsVisible(true);
  };

  const handleSendOtp = () => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }
    if (!isValidEmail(trimmedEmail)) {
      Alert.alert('Error', 'Please enter a valid email');
      return;
    }
    const otp = generateOtp(trimmedEmail);
    Alert.alert(
      'OTP Sent',
      `Your OTP is ${otp}. Enter it on the next screen. Expires in 60 seconds.`,
      [{ text: 'OK', onPress: () => navigation.navigate('Otp', { email: trimmedEmail }) }]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.card}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>✉️</Text>
        </View>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>
          Enter your email to receive a one-time password
        </Text>
        <Text style={styles.inputLabel}>Email address</Text>
        <TextInput
          style={styles.input}
          placeholder="you@example.com"
          placeholderTextColor={colors.textMuted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity
          style={styles.button}
          onPress={handleSendOtp}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Send OTP</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.logsLink}
          onPress={handleViewLogs}
          activeOpacity={0.7}
        >
          <Text style={styles.logsLinkText}>View Event Logs</Text>
        </TouchableOpacity>
      </View>
      <Modal
        visible={logsVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setLogsVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setLogsVisible(false)}
        >
          <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>
            <Text style={styles.modalTitle}>Event Logs</Text>
            <ScrollView style={styles.logsScroll} contentContainerStyle={styles.logsContent}>
              <Text style={styles.logsText}>{logs}</Text>
            </ScrollView>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setLogsVisible(false)}
            >
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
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
    backgroundColor: colors.primary + '12',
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
    lineHeight: 22,
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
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
  logsLink: {
    alignItems: 'center',
    padding: 16,
    marginTop: 8,
  },
  logsLinkText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: colors.cardBg,
    borderRadius: 16,
    padding: 24,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
  },
  logsScroll: {
    maxHeight: 400,
  },
  logsContent: {
    paddingBottom: 16,
  },
  logsText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  modalClose: {
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 16,
  },
  modalCloseText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
