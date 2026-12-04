// Brand reveal splash gate -> redirects to Onboarding or Home tabs once hydrated.
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BotanicalHorizon, ForestyLogo } from '../src/components/BrandArt';
import { PillButton } from '../src/components/Primitives';
import { useForestyStore } from '../src/store/useForestyStore';
import { FONTS, getPalette } from '../src/theme/tokens';

export default function IndexGate() {
  const router = useRouter();
  const hydrated = useForestyStore((s) => s.hydrated);
  const hasCompletedOnboarding = useForestyStore((s) => s.hasCompletedOnboarding);
  const accountDeleted = useForestyStore((s) => s.accountDeleted);
  const resetAfterDeletion = useForestyStore((s) => s.resetAfterDeletion);
  const theme = useForestyStore((s) => s.theme);
  const palette = getPalette(theme);
  const reduced = useReducedMotion();
  const scale = useSharedValue(reduced ? 1 : 0.85);

  useEffect(() => {
    if (!reduced) scale.value = withSpring(1, { damping: 12, stiffness: 130 });
  }, [reduced, scale]);

  useEffect(() => {
    if (!hydrated || accountDeleted) return;
    const t = setTimeout(() => {
      router.replace(hasCompletedOnboarding ? '/(tabs)' : '/onboarding');
    }, 650);
    return () => clearTimeout(t);
  }, [hydrated, hasCompletedOnboarding, accountDeleted, router]);

  const logoAnim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  if (accountDeleted) {
    return (
      <SafeAreaView style={[styles.deletedContainer, { backgroundColor: palette.bgCanvas }]}>
        <View style={styles.deletedInner}>
          <ForestyLogo size={64} dark={theme === 'dark'} />
          <Text style={[styles.deletedTitle, { color: palette.textPrimary }]}>
            We’re tree-ly sorry to see you go!
          </Text>
          <Text style={[styles.deletedSub, { color: palette.textSecondary }]}>
            Your personal account data has been permanently removed. If you’d like a fresh start, plant a new seed below.
          </Text>
          <PillButton
            label="SIGN UP OR LOG IN"
            onPress={() => {
              resetAfterDeletion();
              router.replace('/onboarding');
            }}
            palette={palette}
            style={{ width: '100%', marginTop: 20 }}
          />
        </View>
        <BotanicalHorizon dark={theme === 'dark'} />
      </SafeAreaView>
    );
  }

  return (
    <View style={[styles.splash, { backgroundColor: palette.bgCanvas }]}>
      <Animated.View style={logoAnim}>
        <ForestyLogo size={78} dark={theme === 'dark'} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  deletedContainer: { flex: 1, justifyContent: 'space-between' },
  deletedInner: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  deletedTitle: { fontFamily: FONTS.bold, fontSize: 22, textAlign: 'center', marginTop: 22 },
  deletedSub: { fontFamily: FONTS.regular, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 10 },
});
