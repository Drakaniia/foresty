// Home slide-over Settings Drawer matching ONBOARDING.png & OVERLAYS.png.
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForestyStore } from '../store/useForestyStore';
import { BRAND, FONTS, MIN_TOUCH, RADII, getPalette } from '../theme/tokens';
import { PillButton, SegmentedToggle } from './Primitives';

export function SettingsDrawer({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const setTheme = useForestyStore((s) => s.setTheme);
  const homeView = useForestyStore((s) => s.homeView);
  const setHomeView = useForestyStore((s) => s.setHomeView);
  const showStreakBanner = useForestyStore((s) => s.showStreakBanner);
  const setShowStreakBanner = useForestyStore((s) => s.setShowStreakBanner);
  const profile = useForestyStore((s) => s.profile);
  const palette = getPalette(theme);

  const navigate = (path: string) => {
    onClose();
    router.push(path as never);
  };

  const greeting = profile.firstName.trim()
    ? `Hello, ${profile.firstName.trim()}!`
    : 'Hello, guest!';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close menu" />
        <SafeAreaView
          style={[styles.drawer, { backgroundColor: palette.bgCanvas, borderLeftColor: palette.borderSubtle }]}
          edges={['top', 'bottom']}
        >
          <View style={styles.topRow}>
            <View style={styles.userRow}>
              <View style={[styles.avatar, { backgroundColor: palette.mintTint }]}>
                <Ionicons name="person" size={20} color={BRAND.primary} />
              </View>
              <Text style={[styles.greeting, { color: palette.textPrimary }]} numberOfLines={1}>
                {greeting}
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close settings drawer"
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={24} color={palette.textPrimary} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {profile.isGuest && (
              <PillButton
                label="SIGN UP / LOG IN"
                icon="arrow-forward"
                onPress={() => navigate('/auth/phone')}
                palette={palette}
                style={{ marginBottom: 20 }}
              />
            )}

            <Text style={[styles.sectionLabel, { color: palette.textSecondary }]}>Theme</Text>
            <SegmentedToggle
              value={theme}
              onChange={setTheme}
              palette={palette}
              options={[
                { value: 'light', label: 'Light', icon: 'sunny' },
                { value: 'dark', label: 'Dark', icon: 'moon' },
              ]}
            />

            <Text style={[styles.sectionLabel, { color: palette.textSecondary }]}>View</Text>
            <SegmentedToggle
              value={homeView}
              onChange={setHomeView}
              palette={palette}
              options={[
                { value: 'map', label: 'Map', icon: 'location' },
                { value: 'feed', label: 'Feed', icon: 'newspaper' },
              ]}
            />

            <Text style={[styles.sectionLabel, { color: palette.textSecondary }]}>Streak</Text>
            <SegmentedToggle
              value={showStreakBanner ? 'show' : 'hide'}
              onChange={(v) => setShowStreakBanner(v === 'show')}
              palette={palette}
              options={[
                { value: 'show', label: 'Show', icon: 'eye' },
                { value: 'hide', label: 'Hide', icon: 'eye-off' },
              ]}
            />

            <Text style={[styles.groupTitle, { color: palette.textSecondary }]}>General</Text>
            {[
              { label: 'Account', icon: 'person-circle-outline' as const, path: '/settings/account' },
              { label: 'Notification', icon: 'notifications-outline' as const, path: '/settings/notifications' },
              { label: 'Legal', icon: 'shield-checkmark-outline' as const, path: '/settings/legal?tab=legal' },
              { label: 'FAQ', icon: 'help-circle-outline' as const, path: '/settings/legal?tab=faq' },
              { label: 'Contact', icon: 'mail-outline' as const, path: '/settings/legal?tab=contact' },
            ].map((item) => (
              <Pressable
                key={item.label}
                onPress={() => navigate(item.path)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.menuRow,
                  { borderBottomColor: palette.borderSubtle, opacity: pressed ? 0.65 : 1 },
                ]}
              >
                <View style={styles.menuRowLeft}>
                  <Ionicons name={item.icon} size={20} color={palette.textSecondary} />
                  <Text style={[styles.menuRowText, { color: palette.textPrimary }]}>{item.label}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={palette.textInactive} />
              </Pressable>
            ))}

            <View style={styles.socialRow}>
              <Ionicons name="logo-twitter" size={20} color={palette.textSecondary} />
              <Ionicons name="logo-instagram" size={20} color={palette.textSecondary} />
              <Ionicons name="logo-facebook" size={20} color={palette.textSecondary} />
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(10, 24, 15, 0.45)',
  },
  scrim: { flex: 1 },
  drawer: {
    width: '82%',
    maxWidth: 330,
    borderLeftWidth: 1,
    paddingHorizontal: 20,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greeting: { fontFamily: FONTS.bold, fontSize: 17, flex: 1 },
  closeBtn: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: { paddingBottom: 28 },
  sectionLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    marginTop: 14,
    marginBottom: 6,
  },
  groupTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    marginTop: 24,
    marginBottom: 6,
  },
  menuRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
  },
  menuRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuRowText: { fontFamily: FONTS.medium, fontSize: 15 },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 24,
    marginTop: 26,
  },
});
