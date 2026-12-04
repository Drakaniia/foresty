// Phone OTP Entry (+63 default + searchable Country Picker) + Apple & Google Sign-In.
// Matching Login/Sign Up.png & OVERLAYS.png.
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotanicalHorizon } from '../../src/components/BrandArt';
import { InfoModal, PillButton, ScreenHeader } from '../../src/components/Primitives';
import { COUNTRY_CODES, type CountryDialCode } from '../../src/data/seedData';
import { normalizePhoneToE164 } from '../../src/lib/gameRules';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, MIN_TOUCH, RADII, getPalette } from '../../src/theme/tokens';

export default function AuthPhoneScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ from?: string }>();
  const theme = useForestyStore((s) => s.theme);
  const signInSocial = useForestyStore((s) => s.signInSocial);
  const completeOnboarding = useForestyStore((s) => s.completeOnboarding);
  const profile = useForestyStore((s) => s.profile);
  const palette = getPalette(theme);

  const [country, setCountry] = useState<CountryDialCode>(COUNTRY_CODES[0]); // Philippines +63
  const [phone, setPhone] = useState('');
  const [countryModalOpen, setCountryModalOpen] = useState(false);
  const [searchCountry, setSearchCountry] = useState('');
  const [whyModalOpen, setWhyModalOpen] = useState(false);

  const normalized = normalizePhoneToE164(country.dial, phone);

  const filteredCountries = useMemo(() => {
    const q = searchCountry.trim().toLowerCase();
    if (!q) return COUNTRY_CODES;
    return COUNTRY_CODES.filter((c) => c.name.toLowerCase().includes(q) || c.dial.includes(q));
  }, [searchCountry]);

  const handleSocial = (provider: 'apple' | 'google') => {
    // shortcut: uses local session upgrade when Supabase OAuth provider credentials are not yet configured
    signInSocial(provider);
    completeOnboarding(profile.preferredSiteId, profile.monthlyTreeGoal);
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <ScreenHeader
        onBack={() => router.back()}
        palette={palette}
        rightAction={
          <Pressable
            onPress={() => setWhyModalOpen(true)}
            accessibilityRole="button"
            accessibilityLabel="Why do we ask for your phone number?"
            style={styles.infoIconBtn}
          >
            <Ionicons name="information-circle-outline" size={24} color={palette.textSecondary} />
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={[styles.title, { color: palette.textPrimary }]}>Enter phone number</Text>
        <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
          We’ll send you a 6-digit code to verify your number and sync your planted trees.
        </Text>

        <View style={styles.phoneRow}>
          <Pressable
            onPress={() => setCountryModalOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Selected country ${country.name} ${country.dial}`}
            style={[styles.dialBox, { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle }]}
          >
            <Text style={[styles.dialText, { color: palette.textPrimary }]}>{country.dial}</Text>
            <Ionicons name="chevron-down" size={14} color={palette.textSecondary} />
          </Pressable>

          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="9XX XXX XXXX"
            placeholderTextColor={palette.textInactive}
            keyboardType="phone-pad"
            style={[
              styles.phoneInput,
              { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle, color: palette.textPrimary },
            ]}
          />
        </View>

        <PillButton
          label="SEND"
          disabled={!normalized}
          onPress={() =>
            router.push({
              pathname: '/auth/verify',
              params: { dial: country.dial, phone: phone.trim(), from: params.from ?? '' },
            })
          }
          palette={palette}
          style={{ marginTop: 18 }}
        />

        <Pressable
          onPress={() => router.push('/auth/recover')}
          accessibilityRole="button"
          style={styles.recoverLink}
        >
          <Text style={styles.recoverLinkText}>Lost access to old phone number?</Text>
        </Pressable>

        <View style={styles.dividerRow}>
          <View style={[styles.dividerLine, { backgroundColor: palette.borderSubtle }]} />
          <Text style={[styles.dividerText, { color: palette.textInactive }]}>or continue with</Text>
          <View style={[styles.dividerLine, { backgroundColor: palette.borderSubtle }]} />
        </View>

        <View style={styles.socialCol}>
          <PillButton
            label="Continue with Apple"
            variant="secondary"
            icon="logo-apple"
            onPress={() => handleSocial('apple')}
            palette={palette}
          />
          <PillButton
            label="Continue with Google"
            variant="secondary"
            icon="logo-google"
            onPress={() => handleSocial('google')}
            palette={palette}
          />
        </View>
      </ScrollView>

      <BotanicalHorizon dark={theme === 'dark'} />

      {/* Searchable Country Picker Modal matching OVERLAYS.png */}
      <Modal visible={countryModalOpen} transparent animationType="slide" onRequestClose={() => setCountryModalOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.countrySheet, { backgroundColor: palette.bgElevated }]}>
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: palette.textPrimary }]}>Select Country</Text>
              <Pressable onPress={() => setCountryModalOpen(false)} style={styles.infoIconBtn}>
                <Ionicons name="close" size={22} color={palette.textPrimary} />
              </Pressable>
            </View>
            <TextInput
              value={searchCountry}
              onChangeText={setSearchCountry}
              placeholder="Type your country name"
              placeholderTextColor={palette.textInactive}
              style={[
                styles.searchInput,
                { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle, color: palette.textPrimary },
              ]}
            />
            <FlatList
              data={filteredCountries}
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    setCountry(item);
                    setCountryModalOpen(false);
                  }}
                  style={[styles.countryRow, { borderBottomColor: palette.borderSubtle }]}
                >
                  <Text style={[styles.countryName, { color: palette.textPrimary }]}>
                    {item.name} ({item.code})
                  </Text>
                  <Text style={[styles.countryDial, { color: palette.textSecondary }]}>{item.dial}</Text>
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>

      <InfoModal
        visible={whyModalOpen}
        onClose={() => setWhyModalOpen(false)}
        title="Why do we ask for your phone number?"
        body="To protect your forest ledger and prevent quiz farming, phone authentication secures your Foresty account. Your number is hashed for safety and never sold."
        icon="lock-closed"
        palette={palette}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  infoIconBtn: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 16 },
  title: { fontFamily: FONTS.bold, fontSize: 22, textAlign: 'center' },
  subtitle: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20, textAlign: 'center', marginTop: 8, marginBottom: 24 },
  phoneRow: { flexDirection: 'row', gap: 10 },
  dialBox: {
    width: 86,
    minHeight: 50,
    borderRadius: RADII.input,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dialText: { fontFamily: FONTS.semibold, fontSize: 15, fontVariant: ['tabular-nums'] },
  phoneInput: {
    flex: 1,
    minHeight: 50,
    borderRadius: RADII.input,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontFamily: FONTS.medium,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  recoverLink: { alignItems: 'center', paddingVertical: 14 },
  recoverLinkText: { color: BRAND.amber, fontFamily: FONTS.semibold, fontSize: 13 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 14 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontFamily: FONTS.medium, fontSize: 12 },
  socialCol: { gap: 10 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(10, 24, 15, 0.5)', justifyContent: 'flex-end' },
  countrySheet: { maxHeight: '72%', borderTopLeftRadius: RADII.hero, borderTopRightRadius: RADII.hero, padding: 20 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sheetTitle: { fontFamily: FONTS.bold, fontSize: 17 },
  searchInput: {
    minHeight: 44,
    borderRadius: RADII.input,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontFamily: FONTS.regular,
    marginBottom: 10,
  },
  countryRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  countryName: { fontFamily: FONTS.medium, fontSize: 15 },
  countryDial: { fontFamily: FONTS.semibold, fontSize: 14, fontVariant: ['tabular-nums'] },
});
