// Account Recovery flow ("Lost access to old phone number?" — matching Dashboard Screen.png).
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotanicalHorizon } from '../../src/components/BrandArt';
import { InfoModal, PillButton, ScreenHeader } from '../../src/components/Primitives';
import { useForestyStore } from '../../src/store/useForestyStore';
import { FONTS, RADII, getPalette } from '../../src/theme/tokens';

export default function RecoverAccountScreen() {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const palette = getPalette(theme);

  const [oldPhone, setOldPhone] = useState('');
  const [backupEmail, setBackupEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const canSubmit = oldPhone.replace(/\D/g, '').length >= 9 && backupEmail.includes('@');

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <ScreenHeader title="Restore Account" onBack={() => router.back()} palette={palette} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: palette.textPrimary }]}>
          Enter the phone number associated with the account you want to restore
        </Text>
        <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
          We’ll send a verification link to your backup email to transfer your planted trees and subscription safely.
        </Text>

        <View style={styles.phoneRow}>
          <View style={[styles.dialBox, { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle }]}>
            <Text style={[styles.dialText, { color: palette.textPrimary }]}>+63</Text>
          </View>
          <TextInput
            value={oldPhone}
            onChangeText={setOldPhone}
            placeholder="Old mobile number"
            placeholderTextColor={palette.textInactive}
            keyboardType="phone-pad"
            style={[
              styles.input,
              { flex: 1, backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle, color: palette.textPrimary },
            ]}
          />
        </View>

        <TextInput
          value={backupEmail}
          onChangeText={setBackupEmail}
          placeholder="Verified backup email"
          placeholderTextColor={palette.textInactive}
          keyboardType="email-address"
          autoCapitalize="none"
          style={[
            styles.input,
            { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle, color: palette.textPrimary, marginTop: 12 },
          ]}
        />

        <PillButton
          label="NEXT"
          disabled={!canSubmit}
          onPress={() => setSubmitted(true)}
          palette={palette}
          style={{ marginTop: 22 }}
        />
      </ScrollView>
      <BotanicalHorizon dark={theme === 'dark'} />

      <InfoModal
        visible={submitted}
        onClose={() => {
          setSubmitted(false);
          router.back();
        }}
        title="Recovery Link Sent"
        body={`Check ${backupEmail} for instructions to verify ownership and transfer your trees from +63 ${oldPhone}.`}
        icon="mail-open"
        palette={palette}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 24 },
  title: { fontFamily: FONTS.bold, fontSize: 19, lineHeight: 26, textAlign: 'center' },
  subtitle: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 10, marginBottom: 24 },
  phoneRow: { flexDirection: 'row', gap: 10 },
  dialBox: {
    width: 72,
    minHeight: 50,
    borderRadius: RADII.input,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialText: { fontFamily: FONTS.semibold, fontSize: 15, fontVariant: ['tabular-nums'] },
  input: {
    minHeight: 50,
    borderRadius: RADII.input,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontFamily: FONTS.regular,
    fontSize: 15,
  },
});
