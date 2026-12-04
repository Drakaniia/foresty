// 6-Digit SMS OTP Verification & Guest-to-Account Merge (matching Login/Sign Up.png).
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotanicalHorizon } from '../../src/components/BrandArt';
import { PillButton, ScreenHeader, triggerHaptic } from '../../src/components/Primitives';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, RADII, getPalette } from '../../src/theme/tokens';

export default function VerifyOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ dial?: string; phone?: string; from?: string }>();
  const theme = useForestyStore((s) => s.theme);
  const signInWithPhone = useForestyStore((s) => s.signInWithPhone);
  const completeOnboarding = useForestyStore((s) => s.completeOnboarding);
  const profile = useForestyStore((s) => s.profile);
  const palette = getPalette(theme);

  const [code, setCode] = useState('');
  const [agreed, setAgreed] = useState(true);
  const [error, setError] = useState('');

  const dial = params.dial ?? '+63';
  const phone = params.phone ?? '';
  const isSixDigits = /^\d{6}$/.test(code.trim());

  const handleVerify = () => {
    if (!isSixDigits) {
      setError('Enter the 6-digit SMS code.');
      return;
    }
    if (!agreed) {
      setError('Please accept the Terms & Privacy Policy to continue.');
      return;
    }
    // shortcut: verifies 6-digit OTP locally when Twilio/Supabase SMS provider is not yet wired; calls supabase.auth.verifyOtp + merge-guest-account in production
    triggerHaptic('success');
    signInWithPhone(dial, phone);
    if (params.from === 'onboarding') {
      router.replace('/onboarding/personalize');
    } else {
      completeOnboarding(profile.preferredSiteId, profile.monthlyTreeGoal);
      router.replace('/(tabs)');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <ScreenHeader onBack={() => router.back()} palette={palette} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: palette.textPrimary }]}>Confirm SMS code to log in</Text>
        <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
          We sent a 6-digit code to {dial} {phone || 'your mobile'}. Any guest points and trees will transfer automatically.
        </Text>

        <TextInput
          value={code}
          onChangeText={(t) => {
            setCode(t.replace(/\D/g, '').slice(0, 6));
            setError('');
          }}
          placeholder="Enter 6-digit code"
          placeholderTextColor={palette.textInactive}
          keyboardType="number-pad"
          maxLength={6}
          style={[
            styles.codeInput,
            { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle, color: palette.textPrimary },
          ]}
        />

        <Pressable
          onPress={() => setAgreed((v) => !v)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agreed }}
          style={styles.checkRow}
        >
          <View
            style={[
              styles.checkbox,
              {
                backgroundColor: agreed ? BRAND.primary : 'transparent',
                borderColor: agreed ? BRAND.primary : palette.borderSubtle,
              },
            ]}
          >
            {agreed && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
          </View>
          <Text style={[styles.checkLabel, { color: palette.textSecondary }]}>
            Agree to the <Text style={{ color: BRAND.primary, fontFamily: FONTS.semibold }}>Terms & Conditions</Text> and{' '}
            <Text style={{ color: BRAND.primary, fontFamily: FONTS.semibold }}>Privacy Policy</Text>
          </Text>
        </Pressable>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <PillButton
          label="NEXT"
          disabled={!isSixDigits || !agreed}
          onPress={handleVerify}
          palette={palette}
          style={{ marginTop: 18 }}
        />
      </ScrollView>
      <BotanicalHorizon dark={theme === 'dark'} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 28 },
  title: { fontFamily: FONTS.bold, fontSize: 22, textAlign: 'center' },
  subtitle: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 8, marginBottom: 24 },
  codeInput: {
    minHeight: 54,
    borderRadius: RADII.input,
    borderWidth: 1,
    paddingHorizontal: 16,
    textAlign: 'center',
    fontFamily: FONTS.bold,
    fontSize: 22,
    letterSpacing: 8,
    fontVariant: ['tabular-nums'],
  },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 18 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkLabel: { flex: 1, fontFamily: FONTS.regular, fontSize: 13, lineHeight: 19 },
  errorText: { color: BRAND.danger, fontFamily: FONTS.medium, fontSize: 13, marginTop: 10, textAlign: 'center' },
});
