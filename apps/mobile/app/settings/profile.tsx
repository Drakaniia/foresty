// Profile Editor with live COPPA / PH RA 10173 minor protection guardrails (matching Dashboard Screen.png).
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PillButton, ScreenHeader, SegmentedToggle, triggerHaptic } from '../../src/components/Primitives';
import { isMinorFromDob } from '../../src/lib/gameRules';
import { useForestyStore, type GenderIdentity } from '../../src/store/useForestyStore';
import { BRAND, FONTS, RADII, getPalette } from '../../src/theme/tokens';

export default function ProfileSettingsScreen() {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const profile = useForestyStore((s) => s.profile);
  const updateProfile = useForestyStore((s) => s.updateProfile);
  const palette = getPalette(theme);

  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [email, setEmail] = useState(profile.email);
  const [dob, setDob] = useState(profile.dob);
  const [gender, setGender] = useState<GenderIdentity>(profile.gender);
  const [visibility, setVisibility] = useState(profile.profileVisibility);
  const [syncContacts, setSyncContacts] = useState(profile.syncContactsEnabled);
  const [savedNotice, setSavedNotice] = useState(false);

  const computedMinor = dob.trim() ? isMinorFromDob(dob) : profile.isMinor;

  const handleSave = () => {
    triggerHaptic('success');
    updateProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      dob: dob.trim(),
      isMinor: computedMinor,
      gender,
      profileVisibility: computedMinor ? 'hidden' : visibility,
      syncContactsEnabled: computedMinor ? false : syncContacts,
    });
    setSavedNotice(true);
    setTimeout(() => router.back(), 450);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <ScreenHeader title="Profile" onBack={() => router.back()} palette={palette} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={[styles.label, { color: palette.textSecondary }]}>First Name</Text>
        <TextInput
          value={firstName}
          onChangeText={setFirstName}
          placeholder="First Name"
          placeholderTextColor={palette.textInactive}
          style={[styles.input, { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle, color: palette.textPrimary }]}
        />

        <Text style={[styles.label, { color: palette.textSecondary }]}>Last Name</Text>
        <TextInput
          value={lastName}
          onChangeText={setLastName}
          placeholder="Last Name"
          placeholderTextColor={palette.textInactive}
          style={[styles.input, { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle, color: palette.textPrimary }]}
        />

        <Text style={[styles.label, { color: palette.textSecondary }]}>Backup Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          placeholderTextColor={palette.textInactive}
          keyboardType="email-address"
          autoCapitalize="none"
          style={[styles.input, { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle, color: palette.textPrimary }]}
        />

        <Text style={[styles.label, { color: palette.textSecondary }]}>Date of Birth (YYYY-MM-DD, Optional)</Text>
        <TextInput
          value={dob}
          onChangeText={setDob}
          placeholder="2006-04-23"
          placeholderTextColor={palette.textInactive}
          style={[styles.input, { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle, color: palette.textPrimary }]}
        />

        {computedMinor && (
          <View style={[styles.minorShield, { backgroundColor: palette.mintTint, borderColor: BRAND.primary }]}>
            <Ionicons name="shield-checkmark" size={18} color={BRAND.primary} />
            <Text style={[styles.minorShieldText, { color: palette.textPrimary }]}>
              Youth Safe Mode locked on (under 13): leaderboard visibility is Hidden, Contact Sync is Off, and ads are non-personalized.
            </Text>
          </View>
        )}

        <Text style={[styles.label, { color: palette.textSecondary, marginTop: 8 }]}>Gender Identity</Text>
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
                onPress={() => setGender(active ? null : g.id)}
                style={[
                  styles.genderCircle,
                  {
                    backgroundColor: active ? BRAND.primary : palette.bgSurface,
                    borderColor: active ? BRAND.primary : palette.borderSubtle,
                  },
                ]}
              >
                <Text style={[styles.genderText, { color: active ? '#FFFFFF' : palette.textSecondary }]}>{g.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.label, { color: palette.textSecondary }]}>Profile Visibility</Text>
        <View style={{ opacity: computedMinor ? 0.5 : 1 }} pointerEvents={computedMinor ? 'none' : 'auto'}>
          <SegmentedToggle
            value={computedMinor ? 'hidden' : visibility}
            onChange={setVisibility}
            palette={palette}
            options={[
              { value: 'visible', label: 'VISIBLE', icon: 'eye' },
              { value: 'hidden', label: 'HIDDEN', icon: 'eye-off' },
            ]}
          />
        </View>

        <Text style={[styles.label, { color: palette.textSecondary }]}>Sync Contacts</Text>
        <View style={{ opacity: computedMinor ? 0.5 : 1 }} pointerEvents={computedMinor ? 'none' : 'auto'}>
          <SegmentedToggle
            value={computedMinor ? 'off' : syncContacts ? 'on' : 'off'}
            onChange={(v) => setSyncContacts(v === 'on')}
            palette={palette}
            options={[
              { value: 'on', label: 'ON' },
              { value: 'off', label: 'OFF' },
            ]}
          />
        </View>

        <PillButton
          label={savedNotice ? 'SAVED!' : 'SAVE'}
          onPress={handleSave}
          palette={palette}
          style={{ marginTop: 18 }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 32, gap: 10 },
  label: { fontFamily: FONTS.semibold, fontSize: 12, marginTop: 4 },
  input: {
    minHeight: 48,
    borderRadius: RADII.input,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontFamily: FONTS.regular,
    fontSize: 15,
  },
  minorShield: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 12, borderWidth: 1, marginTop: 4 },
  minorShieldText: { flex: 1, fontFamily: FONTS.medium, fontSize: 12, lineHeight: 18 },
  genderRow: { flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 6 },
  genderCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  genderText: { fontFamily: FONTS.bold, fontSize: 11, textAlign: 'center' },
});
