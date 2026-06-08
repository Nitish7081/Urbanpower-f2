import React, { useState } from 'react';
import { View, StyleSheet, TextInput, KeyboardAvoidingView, Platform, SafeAreaView, Pressable, ScrollView, Image, Text } from 'react-native';
import { useAuthStore, UserRole } from '../../store/useAuthStore';
import { Button } from '../../components/Button';
import { Typography } from '../../components/Typography';
import { Colors, Spacing, BorderRadius, Shadows } from '../../constants/Theme';

export default function LoginScreen() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [localError, setLocalError] = useState<string | null>(null);
  
  const { sendOtp, verifyOtp, isLoading, error } = useAuthStore();
      const handleSendOtp = async () => {
  if (phoneNumber.length < 10) return;
  setLocalError(null);

  try {
    await sendOtp(phoneNumber);
    setStep('OTP');
  } catch (err: any) {
    setLocalError(err.message || 'Failed to send OTP');
  }
};
  const handleVerifyOtp = async () => {
    if (otp.length < 4) return;
    setLocalError(null);
    try {
      await verifyOtp(phoneNumber, otp);
    } catch (err: any) {
      setLocalError(err.message || 'OTP verification failed');
    }
  };

  const displayError = localError || error;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
          <View style={styles.content}>
            <View style={styles.logoContainer}>
              <View style={styles.iconWrapper}>
                <Image 
                  source={require('../../../assets/app_logo.jpeg')} 
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
              <Typography variant="body2" color={Colors.light.textSecondary} weight="700" style={styles.tagline}>
                Professional • Trusted • On-Demand
              </Typography>
            </View>

            <View style={styles.formContainer}>
              <View style={styles.welcomeSection}>
                <Typography variant="h2" weight="900" style={styles.welcomeTitle}>
                  {step === 'PHONE' ? 'Welcome back' : 'Verify OTP'}
                </Typography>
                <Typography variant="body1" color={Colors.light.textSecondary} weight="600" style={styles.welcomeSubtitle}>
                  {step === 'PHONE' 
                    ? 'Enter your mobile number' 
                    : `Enter 4-digit code sent to +91 ${phoneNumber}`}
                </Typography>
              </View>

              {displayError ? (
                <Text style={styles.errorText}>{displayError}</Text>
              ) : null}

              {step === 'PHONE' ? (
                <View style={styles.inputContainer}>
                  <View style={styles.countryCode}>
                    <Typography variant="body1" weight="800" color={Colors.light.primary}>+91</Typography>
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Mobile Number"
                    keyboardType="phone-pad"
                    maxLength={10}
                    value={phoneNumber}
                    onChangeText={(text) => {
                      setPhoneNumber(text);
                      setLocalError(null);
                    }}
                    placeholderTextColor={Colors.light.textMuted}
                  />
                </View>
              ) : (
                <View style={[styles.inputContainer, styles.otpContainer]}>
                  <TextInput
                    style={[styles.input, styles.otpInput]}
                    placeholder="0 0 0 0"
                    keyboardType="number-pad"
                    maxLength={4}
                    value={otp}
                    onChangeText={(text) => {
                      setOtp(text);
                      setLocalError(null);
                    }}
                    placeholderTextColor={Colors.light.textMuted}
                    autoFocus
                  />
                </View>
              )}

              <Button
                title={step === 'PHONE' ? 'Get OTP' : 'Verify & Continue'}
                onPress={step === 'PHONE' ? handleSendOtp : handleVerifyOtp}
                loading={isLoading}
                disabled={step === 'PHONE' ? phoneNumber.length < 10 : otp.length < 4}
                size="lg"
                style={styles.button}
              />

              {step === 'OTP' && (
                <Pressable onPress={() => {
                  setStep('PHONE');
                  setOtp('');
                  setLocalError(null);
                }} style={styles.resendBtn}>
                   <Typography variant="body2" color={Colors.light.primary} weight="800">Change Phone Number</Typography>
                </Pressable>
              )}
            </View>

            <View style={styles.footer}>
               <Typography variant="caption" color={Colors.light.textMuted} align="center">
                  By continuing, you agree to our Terms of Service & Privacy Policy
               </Typography>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.light.white },
  container: { flex: 1 },
  content: { flex: 1, padding: Spacing.xl, justifyContent: 'space-between' },
  logoContainer: { alignItems: 'center', marginBottom: Spacing.xl, marginTop: 40 },
  iconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: Colors.light.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
    ...Shadows.light.sm,
  },
  logoImage: {
    width: 80,
    height: 80,
  },
  brandName: { letterSpacing: 2, marginBottom: Spacing.xxs, fontSize: 40 },
  tagline: { letterSpacing: 1, opacity: 0.8 },
  formContainer: { flex: 1, justifyContent: 'flex-start', marginTop: Spacing.xl },
  welcomeSection: { marginBottom: Spacing.xl, alignItems: 'center' },
  welcomeTitle: { marginBottom: Spacing.xxs, textAlign: 'center', fontSize: 28 },
  welcomeSubtitle: { textAlign: 'center', fontSize: 16 },
  errorText: { color: 'red', textAlign: 'center', marginBottom: 16, fontSize: 14, fontWeight: '600' },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.surface,
    borderRadius: BorderRadius.lg,
    height: 60,
    marginBottom: Spacing.lg,
    borderWidth: 1, 
    borderColor: Colors.light.border,
    ...Shadows.light.xs,
  },
  otpContainer: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.white,
  },
  countryCode: {
    paddingHorizontal: Spacing.lg,
    borderRightWidth: 1, borderRightColor: Colors.light.border,
    justifyContent: 'center', alignItems: 'center',
    height: '60%',
  },
  input: { flex: 1, paddingHorizontal: Spacing.lg, fontSize: 18, fontWeight: '600', color: Colors.light.text },
  otpInput: { textAlign: 'center', letterSpacing: 12, fontSize: 24, paddingHorizontal: 0 },
  button: { marginTop: Spacing.md, height: 56, borderRadius: BorderRadius.lg },
  resendBtn: { marginTop: Spacing.xl, alignSelf: 'center' },
  footer: { marginTop: 'auto', paddingVertical: Spacing.lg },
});
