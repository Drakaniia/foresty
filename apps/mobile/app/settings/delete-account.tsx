// Mandatory App Store / Google Play compliant in-app permanent account deletion (matching Dashboard Screen.png).
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotanicalHorizon } from '../../src/components/BrandArt';
import { InfoModal, PillButton, ScreenHeader } from '../../src/components/Primitives';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, getPalette } from '../../src/theme/tokens';

export default function DeleteAccountScreen() {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const deleteAccountPermanently = useForestyStore((s) => s.deleteAccountPermanently);
  const palette = getPalette(theme);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <ScreenHeader title="Delete Account" onBack={() => router.back()} palette={palette} />

      <View style={styles.content}>
        <Text style={[styles.title, { color: palette.textPrimary }]}>We’re sorry to see you go!</Text>
        <Text style={[styles.body, { color: palette.textSecondary }]}>
          If you’re looking to uninstall the app but keep your account, simply remove Foresty from your device’s home screen.
        </Text>
        <Text style={styles.warning}>
          Account deletion is final. Your profile, points, and streak cannot be restored. Funded reforestation trees remain anonymized in our public NGO batch ledger.
        </Text>

        <View style={styles.actions}>
          <PillButton label="KEEP MY ACCOUNT" onPress={() => router.back()} palette={palette} />
          <PillButton
            label="DELETE MY ACCOUNT"
            variant="danger"
            onPress={() => setConfirmOpen(true)}
            palette={palette}
          />
        </View>
      </View>

      <BotanicalHorizon dark={theme === 'dark'} />

      <InfoModal
        visible={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Permanently delete your account?"
        body="There will be no way to restore your account, points, or streak."
        icon="warning"
        iconBg={BRAND.danger}
        primaryLabel="YES, PERMANENTLY DELETE"
        onPrimary={() => {
          setConfirmOpen(false);
          deleteAccountPermanently();
          router.replace('/');
        }}
        secondaryLabel="NO, KEEP MY ACCOUNT"
        onSecondary={() => setConfirmOpen(false)}
        palette={palette}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 24, gap: 14 },
  title: { fontFamily: FONTS.bold, fontSize: 22, textAlign: 'center' },
  body: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 21, textAlign: 'center' },
  warning: { color: BRAND.amber, fontFamily: FONTS.semibold, fontSize: 13, lineHeight: 20, textAlign: 'center' },
  actions: { gap: 12, marginTop: 12 },
});
