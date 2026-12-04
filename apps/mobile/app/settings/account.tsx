// Account Settings Hub (matching Dashboard Screen.png & OVERLAYS.png).
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, InfoModal, PillButton, ScreenHeader } from '../../src/components/Primitives';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, RADII, getPalette } from '../../src/theme/tokens';

export default function AccountSettingsScreen() {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const profile = useForestyStore((s) => s.profile);
  const tier = useForestyStore((s) => s.stats.subscriptionTier);
  const logout = useForestyStore((s) => s.logout);
  const redeemPromoCode = useForestyStore((s) => s.redeemPromoCode);
  const palette = getPalette(theme);

  const [logoutModal, setLogoutModal] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleRedeem = () => {
    const res = redeemPromoCode(promoCode);
    setPromoFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setPromoCode('');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <ScreenHeader title="Account" onBack={() => router.back()} palette={palette} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.menuList}>
          {[
            { label: 'Profile', icon: 'person-outline' as const, onPress: () => router.push('/settings/profile') },
            {
              label: `Plan & Billing (${tier.toUpperCase()})`,
              icon: 'card-outline' as const,
              onPress: () => router.push('/(tabs)/gift'),
            },
            {
              label: 'Restore Another Foresty Account',
              icon: 'refresh-outline' as const,
              onPress: () => router.push('/auth/recover'),
            },
            {
              label: 'Delete Account',
              icon: 'trash-outline' as const,
              danger: true,
              onPress: () => router.push('/settings/delete-account'),
            },
            ...(!profile.isGuest
              ? [
                  {
                    label: 'Logout',
                    icon: 'log-out-outline' as const,
                    onPress: () => setLogoutModal(true),
                  },
                ]
              : [
                  {
                    label: 'Sign Up / Log In',
                    icon: 'log-in-outline' as const,
                    onPress: () => router.push('/auth/phone'),
                  },
                ]),
          ].map((item) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              accessibilityRole="button"
              style={[styles.row, { borderBottomColor: palette.borderSubtle }]}
            >
              <View style={styles.rowLeft}>
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={item.danger ? BRAND.danger : palette.textSecondary}
                />
                <Text style={[styles.rowText, { color: item.danger ? BRAND.danger : palette.textPrimary }]}>
                  {item.label}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={palette.textInactive} />
            </Pressable>
          ))}
        </View>

        {/* Corporate / School Sponsor Promo Code Box */}
        <Card palette={palette} style={styles.promoCard}>
          <Text style={[styles.promoTitle, { color: palette.textPrimary }]}>Sponsor or School Code</Text>
          <Text style={[styles.promoSub, { color: palette.textSecondary }]}>
            Have a classroom or partner tree code? Redeem it to plant sponsored trees (try FORESTYPH).
          </Text>
          <View style={styles.promoRow}>
            <TextInput
              value={promoCode}
              onChangeText={(t) => {
                setPromoCode(t);
                setPromoFeedback(null);
              }}
              placeholder="Enter code"
              placeholderTextColor={palette.textInactive}
              autoCapitalize="characters"
              style={[
                styles.promoInput,
                { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle, color: palette.textPrimary },
              ]}
            />
            <PillButton
              label="APPLY"
              disabled={!promoCode.trim()}
              onPress={handleRedeem}
              palette={palette}
              style={{ minHeight: 46, paddingHorizontal: 18 }}
            />
          </View>
          {promoFeedback && (
            <Text style={[styles.promoMsg, { color: promoFeedback.ok ? BRAND.primary : BRAND.danger }]}>
              {promoFeedback.text}
            </Text>
          )}
        </Card>
      </ScrollView>

      <InfoModal
        visible={logoutModal}
        onClose={() => setLogoutModal(false)}
        title="Log Out?"
        body="You’ll be missed! You can log back in anytime with your mobile number to restore your forest."
        icon="log-out-outline"
        primaryLabel="YES, LOG OUT"
        onPrimary={() => {
          logout();
          setLogoutModal(false);
          router.replace('/(tabs)');
        }}
        secondaryLabel="STAY LOGGED IN"
        onSecondary={() => setLogoutModal(false)}
        palette={palette}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingTop: 10, paddingBottom: 32, gap: 22 },
  menuList: { gap: 2 },
  row: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { fontFamily: FONTS.medium, fontSize: 15 },
  promoCard: { gap: 10 },
  promoTitle: { fontFamily: FONTS.bold, fontSize: 16 },
  promoSub: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 19 },
  promoRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  promoInput: {
    flex: 1,
    minHeight: 46,
    borderRadius: RADII.input,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontFamily: FONTS.semibold,
    fontSize: 14,
  },
  promoMsg: { fontFamily: FONTS.semibold, fontSize: 12, lineHeight: 18 },
});
