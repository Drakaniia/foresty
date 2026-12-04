// Hook Screen — "Plant trees for free" (matching SPLASH SCREEN.png).
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotanicalHorizon, ForestyLogo, SproutingEarth } from '../../src/components/BrandArt';
import { PillButton } from '../../src/components/Primitives';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, getPalette } from '../../src/theme/tokens';

export default function OnboardingHookScreen() {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const palette = getPalette(theme);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <View style={styles.content}>
        <View style={styles.brandTop}>
          <ForestyLogo size={54} dark={theme === 'dark'} />
        </View>

        <View style={styles.heroCenter}>
          <SproutingEarth size={210} />
          <Text style={[styles.headline, { color: palette.textPrimary }]}>
            Plant trees{'\n'}
            <Text style={{ color: BRAND.primary }}>for free</Text>
          </Text>
          <Text style={[styles.subhead, { color: palette.textSecondary }]}>
            Support your first real Philippine tree in just 1 minute!
          </Text>
        </View>

        <View style={styles.ctaStack}>
          <PillButton
            label="I'M NEW TO FORESTY"
            onPress={() => router.push('/onboarding/story')}
            palette={palette}
          />
          <PillButton
            label="I ALREADY HAVE AN ACCOUNT"
            variant="secondary"
            onPress={() => router.push('/auth/phone')}
            palette={palette}
          />
        </View>
      </View>
      <BotanicalHorizon dark={theme === 'dark'} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
    paddingTop: 12,
    paddingBottom: 6,
  },
  brandTop: { alignItems: 'center' },
  heroCenter: { alignItems: 'center', gap: 14 },
  headline: {
    fontFamily: FONTS.bold,
    fontSize: 32,
    lineHeight: 38,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  subhead: {
    fontFamily: FONTS.medium,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 280,
  },
  ctaStack: { gap: 12, width: '100%' },
});
