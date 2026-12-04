// Account Choice, COPPA / RA 10173 Age-Bracket Gate, Privacy/Ad Consent, and Optional Profile Polish.
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotanicalHorizon, ForestyLogo } from '../../src/components/BrandArt';
import { PillButton, ScreenHeader, triggerHaptic } from '../../src/components/Primitives';
import { useForestyStore, type GenderIdentity } from '../../src/store/useForestyStore';
import { BRAND, FONTS, RADII, getPalette } from '../../src/theme/tokens';

export default function PersonalizeScreen() {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const profile = useForestyStore((s) => s.profile);
  const updateProfile = useForestyStore((s) => s.updateProfile);
  const setAdConsent = useForestyStore((s) => s.setAdConsent);
  const completeOnboarding = useForestyStore((s) => s.completeOnboarding);
  const palette = getPalette(theme);

  const [stage, setStage] = useState<'age_account' | 'privacy' | 'profile'>('age_account');
  const [isUnder13, setIsUnder13] = useState<boolean>(profile.isMinor);
  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [gender, setGender] = useState<GenderIdentity>(profile.gender);

  const finishIntoApp = (saveDetails = true) => {
    if (saveDetails) {
      updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        gender,
        isMinor: isUnder13,
      });
    } else {
      updateProfile({ isMinor: isUnder13 });
    }
    completeOnboarding(profile.preferredSiteId, profile.monthlyTreeGoal);
    // One-way onboarding door: clear onboarding stack
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <ScreenHeader
        onBack={() => {
          if (stage === 'age_account') router.back();
          else if (stage === 'privacy') setStage('age_account');
          else setStage('privacy');
        }}
        palette={palette}
        rightAction={
          stage === 'profile' ? (
            <Pressable
              onPress={() => finishIntoApp(false)}
              accessibilityRole="button"
              style={styles.skipBtn}
            >
              <Text style={[styles.skipText, { color: BRAND.primary }]}>SKIP</Text>
            </Pressable>
          ) : null
        }
      />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {stage === 'age_account' && (
          <View style={styles.section}>
            <View style={{ alignItems: 'center', marginBottom: 4 }}>
              <ForestyLogo size={48} showWordmark={false} dark={theme === 'dark'} />
            </View>
            <Text style={[styles.title, { color: palette.textPrimary }]}>
              Save your forest & set your safety preferences
            </Text>
            <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
              Foresty protects young planters under COPPA & PH Data Privacy Act (RA 10173).
            </Text>

            <Text style={[styles.label, { color: palette.textPrimary }]}>Are you 13 or older?</Text>
            <View style={styles.ageRow}>
              {[
                { label: 'Yes, 13 or older', minor: false },
                { label: 'Under 13', minor: true },
              ].map((opt) => {
                const active = isUnder13 === opt.minor;
                return (
                  <Pressable
                    key={opt.label}
                    onPress={() => {
                      triggerHaptic('light');
                      setIsUnder13(opt.minor);
                      updateProfile({ isMinor: opt.minor });
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.ageBtn,
                      {
                        backgroundColor: active ? palette.mintTint : palette.bgSurface,
                        borderColor: active ? BRAND.primary : palette.borderSubtle,
                      },
                    ]}
                  >
                    <Ionicons
                      name={opt.minor ? 'shield-checkmark' : 'person-outline'}
                      size={18}
                      color={active ? BRAND.primary : palette.textSecondary}
                    />
                    <Text style={[styles.ageBtnText, { color: palette.textPrimary }]}>{opt.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            {isUnder13 && (
              <View style={[styles.minorNotice, { backgroundColor: palette.mintTint, borderColor: BRAND.primary }]}>
                <Ionicons name="shield-checkmark" size={18} color={BRAND.primary} />
                <Text style={[styles.minorNoticeText, { color: palette.textPrimary }]}>
                  Youth Safe Mode active: contextual ads only, hidden from public leaderboards, and Contact Sync stays off.
                </Text>
              </View>
            )}

            <View style={styles.ctaGap}>
              <PillButton
                label="CONTINUE AS GUEST"
                onPress={() => {
                  updateProfile({ isMinor: isUnder13 });
                  setStage('privacy');
                }}
                palette={palette}
              />
              <PillButton
                label="SIGN UP / LOG IN (+63, Apple, Google)"
                variant="secondary"
                onPress={() => {
                  updateProfile({ isMinor: isUnder13 });
                  router.push('/auth/phone?from=onboarding');
                }}
                palette={palette}
              />
            </View>
          </View>
        )}

        {stage === 'privacy' && (
          <View style={styles.section}>
            <View style={{ alignItems: 'center' }}>
              <ForestyLogo size={46} layout="horizontal" dark={theme === 'dark'} />
            </View>
            <Text style={[styles.title, { color: palette.textPrimary }]}>We Respect Your Privacy</Text>
            <Text style={[styles.body, { color: palette.textSecondary }]}>
              To keep Foresty free and fund real Philippine tree planting, we use light advertising and sponsor pools.
            </Text>

            {isUnder13 ? (
              <View style={[styles.privacyBox, { backgroundColor: palette.mintTint, borderColor: BRAND.primary }]}>
                <Text style={[styles.privacyHeading, { color: palette.textPrimary }]}>
                  Youth Privacy Shield (Under 13)
                </Text>
                <Text style={[styles.body, { color: palette.textSecondary }]}>
                  • Non-personalized contextual ads only (no behavioral tracking or ATT prompt).{'\n'}
                  • Profile stays private off public leaderboards.{'\n'}
                  • Contact Sync is permanently disabled.
                </Text>
                <PillButton
                  label="CONTINUE SAFELY"
                  onPress={() => {
                    setAdConsent('declined');
                    setStage('profile');
                  }}
                  palette={palette}
                  style={{ marginTop: 12 }}
                />
              </View>
            ) : (
              <>
                <View style={[styles.privacyBox, { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle }]}>
                  <Text style={[styles.privacyHeading, { color: palette.textPrimary }]}>Your Choices</Text>
                  <Text style={[styles.body, { color: palette.textSecondary }]}>
                    • <Text style={{ fontFamily: FONTS.bold }}>Accept Personalized Ads:</Text> Allows tailored eco-partner ads that generate higher funding per tree.{'\n'}
                    • <Text style={{ fontFamily: FONTS.bold }}>Decline:</Text> Ads still appear to fund free trees, but are contextual and not personalized.
                  </Text>
                </View>
                <View style={styles.ctaGap}>
                  <PillButton
                    label="ACCEPT PERSONALIZED ADS"
                    onPress={() => {
                      setAdConsent('accepted');
                      setStage('profile');
                    }}
                    palette={palette}
                  />
                  <PillButton
                    label="DECLINE"
                    variant="secondary"
                    onPress={() => {
                      setAdConsent('declined');
                      setStage('profile');
                    }}
                    palette={palette}
                  />
                </View>
              </>
            )}
          </View>
        )}

        {stage === 'profile' && (
          <View style={styles.section}>
            <Text style={[styles.title, { color: palette.textPrimary }]}>A bit about you…</Text>
            <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
              Optional — personalize your planter card or tap SKIP above.
            </Text>

            <TextInput
              value={firstName}
              onChangeText={setFirstName}
              placeholder="First Name"
              placeholderTextColor={palette.textInactive}
              style={[
                styles.input,
                { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle, color: palette.textPrimary },
              ]}
            />
            <TextInput
              value={lastName}
              onChangeText={setLastName}
              placeholder="Last Name"
              placeholderTextColor={palette.textInactive}
              style={[
                styles.input,
                { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle, color: palette.textPrimary },
              ]}
            />

            <Text style={[styles.label, { color: palette.textPrimary }]}>Your gender identity (Optional)</Text>
            <View style={styles.genderRow}>
              {(
                [
                  { id: 'female', label: 'FEMALE' },
                  { id: 'male', label: 'MALE' },
                  { id: 'non_binary', label: 'NON-\nBINARY' },
                ] as const
              ).map((g) => {
                const active = gender === g.id;
                return (
                  <Pressable
                    key={g.id}
                    onPress={() => {
                      triggerHaptic('light');
                      setGender(active ? null : g.id);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.genderCircle,
                      {
                        backgroundColor: active ? BRAND.primary : palette.bgSurface,
                        borderColor: active ? BRAND.primary : palette.borderSubtle,
                      },
                    ]}
                  >
                    <Text style={[styles.genderText, { color: active ? '#FFFFFF' : palette.textSecondary }]}>
                      {g.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <PillButton
              label="ENTER MY FOREST"
              onPress={() => finishIntoApp(true)}
              palette={palette}
              style={{ marginTop: 12 }}
            />
          </View>
        )}
      </ScrollView>

      <BotanicalHorizon dark={theme === 'dark'} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  skipBtn: { paddingHorizontal: 12, paddingVertical: 10 },
  skipText: { fontFamily: FONTS.bold, fontSize: 13 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 10 },
  section: { gap: 14 },
  title: { fontFamily: FONTS.bold, fontSize: 22, lineHeight: 29, textAlign: 'center' },
  subtitle: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20, textAlign: 'center' },
  body: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 21 },
  label: { fontFamily: FONTS.semibold, fontSize: 14, marginTop: 6 },
  ageRow: { flexDirection: 'row', gap: 12 },
  ageBtn: {
    flex: 1,
    minHeight: 54,
    borderRadius: RADII.card,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 10,
  },
  ageBtnText: { fontFamily: FONTS.semibold, fontSize: 13 },
  minorNotice: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderRadius: RADII.card,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  minorNoticeText: { flex: 1, fontFamily: FONTS.medium, fontSize: 12, lineHeight: 18 },
  privacyBox: { borderRadius: RADII.card, borderWidth: 1, padding: 16, gap: 8 },
  privacyHeading: { fontFamily: FONTS.bold, fontSize: 15 },
  ctaGap: { gap: 10, marginTop: 6 },
  input: {
    minHeight: 48,
    borderRadius: RADII.input,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontFamily: FONTS.regular,
    fontSize: 15,
  },
  genderRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 8 },
  genderCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  genderText: { fontFamily: FONTS.bold, fontSize: 11, textAlign: 'center' },
});
