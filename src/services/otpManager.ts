import type { OtpValidationResult } from '../types/auth';
import { logEvent } from './analytics';

const OTP_LENGTH = 6;
const OTP_EXPIRY_MS = 60 * 1000;
const MAX_ATTEMPTS = 3;

interface OtpRecord {
  otp: string;
  expiresAt: number;
  attempts: number;
}

const otpStore = new Map<string, OtpRecord>();

function generateRandomOtp(): string {
  let otp = '';
  for (let i = 0; i < OTP_LENGTH; i++) {
    otp += Math.floor(Math.random() * 10).toString();
  }
  return otp;
}

export function generateOtp(email: string): string {
  const otp = generateRandomOtp();
  otpStore.set(email.toLowerCase().trim(), {
    otp,
    expiresAt: Date.now() + OTP_EXPIRY_MS,
    attempts: 0,
  });
  logEvent('OTP_GENERATED', { email });
  return otp;
}

export function validateOtp(email: string, userOtp: string): OtpValidationResult {
  const key = email.toLowerCase().trim();
  const record = otpStore.get(key);

  if (!record) {
    logEvent('OTP_VALIDATION_FAILURE', { email, reason: 'no_record' });
    return { success: false, reason: 'invalid' };
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(key);
    logEvent('OTP_VALIDATION_FAILURE', { email, reason: 'expired' });
    return { success: false, reason: 'expired' };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    otpStore.delete(key);
    logEvent('OTP_VALIDATION_FAILURE', { email, reason: 'attempts_exceeded' });
    return { success: false, reason: 'attempts_exceeded' };
  }

  record.attempts += 1;

  if (record.otp !== userOtp) {
    if (record.attempts >= MAX_ATTEMPTS) {
      otpStore.delete(key);
    }
    logEvent('OTP_VALIDATION_FAILURE', { email, reason: 'invalid' });
    return { success: false, reason: 'invalid' };
  }

  otpStore.delete(key);
  logEvent('OTP_VALIDATION_SUCCESS', { email });
  return { success: true };
}

export function getAttemptsRemaining(email: string): number {
  const record = otpStore.get(email.toLowerCase().trim());
  if (!record || Date.now() > record.expiresAt) return MAX_ATTEMPTS;
  return Math.max(0, MAX_ATTEMPTS - record.attempts);
}

export function isOtpExpired(email: string): boolean {
  const record = otpStore.get(email.toLowerCase().trim());
  return !record || Date.now() > record.expiresAt;
}
