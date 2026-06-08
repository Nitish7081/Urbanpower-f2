import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, TextInput, Pressable, KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Briefcase, ArrowLeft, Phone, Lock } from 'lucide-react-native';
import { Typography } from '../../components/Typography';
import { Button } from '../../components/Button';
import { Colors, Spacing, BorderRadius, Shadows } from '../../constants/Theme';
import { useAuthStore } from '../../store/useAuthStore';

export default function TechnicianLoginScreen() {
  const navigation = useNavigation();
  const [partnerId, setPartnerId] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [localError, setLocalError] = useState<string | null>(null);

  const { sendOtp, verifyOtp, isLoading, error } = useAuthStore();

  const handleSendOtp = async () => {
    if (partnerId.length < 10) return;
    setLocalError(null);
    try {
      await sendOtp(partnerId);
      setStep('OTP');
    } catch (err: any) {
      setLocalError(err.message || 'Failed to send OTP');
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length < 4) return;
    setLocalError(null);
    try {
      await verifyOtp(partnerId, otp, 'Partner');
      // Navigation is now handled globally by App.tsx observing useAuthStore state
    } catch (err: any) {
      setLocalError(err.message || 'OTP verification failed');
    }
  };

  const displayError = localError || error;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <Pressable onPress={() => navigation.goBack()} style={styles.backBtn}>
            <ArrowLeft size={24} color={Colors.light.text} />
          </Pressable>

          <View style={styles.header}>
            <View style={styles.logoBox}>
              <Briefcase size={40} color={Colors.light.white} />
            </View>
            <Typography variant="h2" weight="900" style={{ marginTop: Spacing.xl }}>Partner Login</Typography>
            <Typography variant="body1" color={Colors.light.textSecondary} style={{ marginTop: Spacing.sm }}>
              Welcome back to UrbanPower Partner Hub
            </Typography>
          </View>

          <View style={styles.form}>
            {displayError ? (
              <Text style={styles.errorText}>{displayError}</Text>
            ) : null}

            {step === 'PHONE' ? (
              <View style={styles.inputWrapper}>
                <Typography variant="caption" weight="800" color={Colors.light.textMuted} style={styles.label}>PARTNER ID / PHONE</Typography>
                <View style={styles.inputRow}>
                  <Phone size={20} color={Colors.light.textMuted} />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter Phone Number"
                    value={partnerId}
                    onChangeText={(text) => {
                      setPartnerId(text);
                      setLocalError(null);
                    }}
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                </View>
              </View>
            ) : (
              <View style={styles.inputWrapper}>
                <Typography variant="caption" weight="800" color={Colors.light.textMuted} style={styles.label}>ENTER OTP</Typography>
                <View style={styles.inputRow}>
                  <Lock size={20} color={Colors.light.textMuted} />
                  <TextInput
                    style={styles.input}
                    placeholder="0 0 0 0"
                    value={otp}
                    onChangeText={(text) => {
                      setOtp(text);
                      setLocalError(null);
                    }}
                    keyboardType="number-pad"
                    maxLength={4}
                    autoFocus
                  />
                </View>
              </View>
            )}

            <Button 
                title={step === 'PHONE' ? "Send OTP" : "Verify & Login"} 
                onPress={step === 'PHONE' ? handleSendOtp : handleVerifyOtp} 
                size="lg" 
                style={{ marginTop: Spacing.xxl }} 
                loading={isLoading}
                disabled={step === 'PHONE' ? partnerId.length < 10 : otp.length < 4}
            />
            
            {step === 'OTP' && (
              <Pressable style={styles.forgotBtn} onPress={() => { setStep('PHONE'); setOtp(''); setLocalError(null); }}>
                 <Typography variant="body2" weight="700" color={Colors.light.primary}>Change Phone Number</Typography>
              </Pressable>
            )}
          </View>

          <View style={styles.footer}>
            <Typography variant="body2" color={Colors.light.textSecondary}>New to UrbanPower?</Typography>
            <Pressable>
              <Typography variant="body2" weight="800" color={Colors.light.primary} style={{ marginLeft: 4 }}>Register as Partner</Typography>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.light.white },
  container: { flexGrow: 1, padding: Spacing.xxl },
  backBtn: { width: 40, height: 40, justifyContent: 'center', marginBottom: Spacing.xl },
  header: { alignItems: 'center', marginBottom: Spacing.xxl },
  logoBox: {
    width: 80, height: 80,
    borderRadius: BorderRadius.xxl,
    backgroundColor: Colors.light.primary,
    justifyContent: 'center', alignItems: 'center',
    ...Shadows.light.md,
  },
  form: { marginTop: Spacing.xl },
  errorText: { color: 'red', textAlign: 'center', marginBottom: 16, fontSize: 14, fontWeight: '600' },
  inputWrapper: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    paddingBottom: Spacing.xs,
  },
  label: { marginBottom: Spacing.xs },
  inputRow: { flexDirection: 'row', alignItems: 'center' },
  input: {
    flex: 1, marginLeft: Spacing.md,
    fontSize: 16, fontWeight: '600',
    color: Colors.light.text,
    paddingVertical: Spacing.sm,
  },
  forgotBtn: { alignSelf: 'center', marginTop: Spacing.xl },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 'auto',
    paddingTop: Spacing.xxl,
  },
});
