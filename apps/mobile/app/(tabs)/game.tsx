// Game Tab — Foresty Quiz Hub ("LET'S PLANT! Explore, Learn, and Grow!" — matching GAMING PHASE.png).
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryIllustration, ForestyLogo } from '../../src/components/BrandArt';
import { Card, triggerHaptic } from '../../src/components/Primitives';
import { QUIZ_CATEGORIES } from '../../src/data/seedData';
import { DAILY_TREE_POINTS_CAP, POINTS_PER_TREE } from '../../src/lib/gameRules';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, RADII, getPalette } from '../../src/theme/tokens';

export default function GameHubScreen() {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const stats = useForestyStore((s) => s.stats);
  const palette = getPalette(theme);

  const today = new Date().toISOString().slice(0, 10);
  const dailyUsed = stats.dailyPointsDate === today ? stats.dailyPointsEarned : 0;
  const dailyPct = Math.min(100, Math.round((dailyUsed / DAILY_TREE_POINTS_CAP) * 100));
  const treePct = Math.min(100, Math.round((stats.pointsBalance / POINTS_PER_TREE) * 100));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.heroHeader}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.kicker, { color: BRAND.primary }]}>LET’S PLANT!</Text>
            <Text style={[styles.title, { color: palette.textPrimary }]}>Explore, Learn, and Grow!</Text>
            <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
              Answer 10 quick eco-questions per round. Every 1,000 pts plants 1 verified PH tree.
            </Text>
          </View>
          <ForestyLogo size={46} showWordmark={false} dark={theme === 'dark'} />
        </View>

        {/* Tree Pool Progress & Anti-Farming Daily Cap Meter */}
        <Card palette={palette} style={styles.meterCard}>
          <View style={styles.meterRow}>
            <View>
              <Text style={[styles.meterLabel, { color: palette.textSecondary }]}>Next Real Tree Progress</Text>
              <Text style={[styles.meterBig, { color: BRAND.primary }]}>
                {stats.pointsBalance.toLocaleString()} / {POINTS_PER_TREE.toLocaleString()} pts
              </Text>
            </View>
            <View style={[styles.tierBadge, { backgroundColor: palette.mintTint }]}>
              <Text style={[styles.tierBadgeText, { color: BRAND.primary }]}>
                {stats.subscriptionTier === 'seedling' ? 'AD-FUNDED POOL' : 'AD-FREE PERK'}
              </Text>
            </View>
          </View>
          <View style={[styles.barTrack, { backgroundColor: palette.bgSurface }]}>
            <View style={[styles.barFill, { width: `${treePct}%`, backgroundColor: BRAND.primary }]} />
          </View>

          <View style={styles.dailyRow}>
            <Text style={[styles.dailyText, { color: palette.textSecondary }]}>
              Daily tree-pool cap: <Text style={{ color: palette.textPrimary, fontFamily: FONTS.bold }}>{dailyUsed}/{DAILY_TREE_POINTS_CAP} pts</Text>
            </Text>
            <Text style={[styles.dailyText, { color: dailyPct >= 100 ? BRAND.amber : BRAND.primary }]}>
              {dailyPct >= 100 ? 'Cap reached (XP still active)' : `${DAILY_TREE_POINTS_CAP - dailyUsed} pts left today`}
            </Text>
          </View>
        </Card>

        {/* 4 Core Quiz Categories matching GAMING PHASE.png */}
        <View style={styles.categoriesCol}>
          {QUIZ_CATEGORIES.map((cat) => (
            <Pressable
              key={cat.id}
              onPress={() => {
                triggerHaptic('light');
                router.push(`/quiz/${cat.id}`);
              }}
              accessibilityRole="button"
              accessibilityLabel={`Play ${cat.title} quiz`}
              style={({ pressed }) => [
                styles.catCard,
                {
                  backgroundColor: BRAND.primary,
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.985 : 1 }],
                },
              ]}
            >
              <View style={styles.catLeft}>
                <View style={styles.playPill}>
                  <Ionicons name="play" size={14} color={BRAND.primary} />
                  <Text style={styles.playPillText}>PLAY</Text>
                </View>
                <Text style={styles.catTitle}>{cat.title}</Text>
                <Text style={styles.catSub}>{cat.subtitle}</Text>
                {cat.sponsorBadge && (
                  <View style={styles.sponsorChip}>
                    <Ionicons name="sparkles" size={11} color="#FEF08A" />
                    <Text style={styles.sponsorText}>Sponsored: {cat.sponsorBadge}</Text>
                  </View>
                )}
              </View>
              <View style={styles.catArtBubble}>
                <CategoryIllustration iconKey={cat.iconKey} size={58} />
              </View>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 28, gap: 16 },
  heroHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  kicker: { fontFamily: FONTS.bold, fontSize: 12, letterSpacing: 0.8 },
  title: { fontFamily: FONTS.bold, fontSize: 22, lineHeight: 28, marginTop: 2 },
  subtitle: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 19, marginTop: 4 },
  meterCard: { gap: 10 },
  meterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meterLabel: { fontFamily: FONTS.medium, fontSize: 12 },
  meterBig: { fontFamily: FONTS.bold, fontSize: 18, fontVariant: ['tabular-nums'], marginTop: 2 },
  tierBadge: { borderRadius: RADII.pill, paddingHorizontal: 10, paddingVertical: 5 },
  tierBadgeText: { fontFamily: FONTS.bold, fontSize: 10, letterSpacing: 0.4 },
  barTrack: { height: 9, borderRadius: 5, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 5 },
  dailyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 4 },
  dailyText: { fontFamily: FONTS.medium, fontSize: 11, fontVariant: ['tabular-nums'] },
  categoriesCol: { gap: 14 },
  catCard: {
    borderRadius: RADII.hero,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    shadowColor: '#0A3D1C',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  catLeft: { flex: 1, gap: 4 },
  playPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  playPillText: { color: BRAND.primary, fontFamily: FONTS.bold, fontSize: 11, letterSpacing: 0.6 },
  catTitle: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 18 },
  catSub: { color: '#E8F7E6', fontFamily: FONTS.regular, fontSize: 12 },
  sponsorChip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(10, 61, 28, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    marginTop: 4,
  },
  sponsorText: { color: '#FEF08A', fontFamily: FONTS.semibold, fontSize: 10 },
  catArtBubble: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
