export type AuthStackParamList = {
  Login: undefined;
  Otp: { email: string };
  Session: { email: string };
};

export type OtpValidationResult =
  | { success: true }
  | { success: false; reason: 'expired' | 'invalid' | 'attempts_exceeded' };
