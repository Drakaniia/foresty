// 3-Beat Visual Storytelling Onboarding — reaches "Aha!" Welcome Seed planted in < 60 seconds.
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DeforestationPitch, SaplingSprout } from '../../src/components/BrandArt';
import { PillButton, ScreenHeader, triggerHaptic } from '../../src/components/Primitives';
import { ONBOARDING_MICRO_QUIZ, PLANTING_SITES } from '../../src/data/seedData';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, RADII, getPalette } from '../../src/theme/tokens';

const FEATURED_SITE_SLUGS = ['sierra-madre', 'bukidnon', 'palawan', 'leyte'];
const GOAL_OPTIONS = [
  { trees: 1, label: '1 tree / mo', tag: 'Casual' },
  { trees: 3, label: '3 trees / mo', tag: 'Popular' },
  { trees: 5, label: '5 trees / mo', tag: 'Eco Hero' },
];

export default function OnboardingStoryScreen() {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const claimWelcomeSeed = useForestyStore((s) => s.claimWelcomeSeed);
  const updateProfile = useForestyStore((s) => s.updateProfile);
  const palette = getPalette(theme);

  const [beat, setBeat] = useState<1 | 2 | 3>(1);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [seedPlanted, setSeedPlanted] = useState(false);
  const [chosenSiteId, setChosenSiteId] = useState(PLANTING_SITES[0].id);
  const [monthlyGoal, setMonthlyGoal] = useState(3);

  const featuredSites = PLANTING_SITES.filter((s) => FEATURED_SITE_SLUGS.includes(s.slug));

  const handleSelectQuizAnswer = (idx: number) => {
    setSelectedAnswer(idx);
    if (idx === ONBOARDING_MICRO_QUIZ.correctIndex) {
      triggerHaptic('success');
      if (!seedPlanted) {
        claimWelcomeSeed(chosenSiteId);
        setSeedPlanted(true);
      }
    } else {
      triggerHaptic('error');
    }
  };

  const handleBack = () => {
    if (beat === 1) router.back();
    else setBeat((b) => (b === 3 ? 2 : 1));
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <ScreenHeader
        onBack={handleBack}
        palette={palette}
        rightAction={
          <Text style={[styles.stepBadge, { color: palette.textSecondary }]}>{beat} / 3</Text>
        }
      />

      {/* Thin progress bar */}
      <View style={[styles.progressTrack, { backgroundColor: palette.borderSubtle }]}>
        <View style={[styles.progressFill, { width: `${(beat / 3) * 100}%`, backgroundColor: beat === 1 ? BRAND.amber : BRAND.primary }]} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {beat === 1 && (
          <View style={styles.beatWrap}>
            <View style={styles.centerTextBlock}>
              <Text style={styles.amberStat}>100,000 km²</Text>
              <Text style={[styles.beatHeading, { color: palette.textPrimary }]}>
                of trees were cut down in 2024
              </Text>
            </View>

            <DeforestationPitch />

            <View style={styles.centerTextBlock}>
              <Text style={[styles.subLead, { color: palette.textPrimary }]}>That’s…</Text>
              <Text style={styles.amberCallout}>
                A football pitch of forest{'\n'}LOST EVERY SECOND!
              </Text>
            </View>
          </View>
        )}

        {beat === 2 && (
          <View style={styles.beatWrap}>
            <Text style={[styles.beatHeading, { color: palette.textPrimary, textAlign: 'center' }]}>
              Every day you play a <Text style={{ color: BRAND.primary }}>game</Text>…{'\n'}
              to bring forest <Text style={{ color: BRAND.primary }}>back to life.</Text>
            </Text>

            {!seedPlanted ? (
              <View style={[styles.microQuizCard, { backgroundColor: palette.quizSurface }]}>
                <Text style={styles.microQuizTag}>TRY 1 QUESTION • PLANT YOUR FIRST SEED</Text>
                <Text style={styles.microQuizPrompt}>{ONBOARDING_MICRO_QUIZ.prompt}</Text>
                <View style={styles.optionsCol}>
                  {ONBOARDING_MICRO_QUIZ.options.map((opt, idx) => {
                    const letter = ['A', 'B', 'C', 'D'][idx];
                    const isPicked = selectedAnswer === idx;
                    const isWrong = isPicked && idx !== ONBOARDING_MICRO_QUIZ.correctIndex;
                    return (
                      <Pressable
                        key={opt}
                        onPress={() => handleSelectQuizAnswer(idx)}
                        accessibilityRole="button"
                        style={[
                          styles.optionPill,
                          {
                            backgroundColor: isWrong ? BRAND.danger : palette.quizOption,
                          },
                        ]}
                      >
                        <Text style={styles.optionText}>
                          {letter}) {opt}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                {selectedAnswer !== null && selectedAnswer !== ONBOARDING_MICRO_QUIZ.correctIndex && (
                  <Text style={styles.tryAgainHint}>Hint: It’s Luzon’s 540 km eastern mountain shield. Try again!</Text>
                )}
              </View>
            ) : (
              <View style={[styles.ahaCard, { backgroundColor: palette.mintTint, borderColor: BRAND.primary }]}>
                <SaplingSprout active size={126} />
                <View style={styles.pointsBadge}>
                  <Text style={styles.pointsBadgeText}>+100 STARTER POINTS • 1ST WELCOME SEED</Text>
                </View>
                <Text style={[styles.ahaTitle, { color: palette.textPrimary }]}>
                  You just planted your first seed!
                </Text>
                <Text style={[styles.ahaFact, { color: palette.textSecondary }]}>
                  {ONBOARDING_MICRO_QUIZ.ecoFact}
                </Text>
              </View>
            )}
          </View>
        )}

        {beat === 3 && (
          <View style={styles.beatWrap}>
            <Text style={[styles.beatHeading, { color: palette.textPrimary, textAlign: 'center' }]}>
              Where should your{'\n'}
              <Text style={{ color: BRAND.primary }}>first forest</Text> grow?
            </Text>
            <Text style={[styles.goalCaption, { color: palette.textSecondary }]}>
              Pick a verified Philippine reforestation site and a gentle monthly pace.
            </Text>

            <View style={styles.siteGrid}>
              {featuredSites.map((site) => {
                const selected = site.id === chosenSiteId;
                return (
                  <Pressable
                    key={site.id}
                    onPress={() => {
                      triggerHaptic('light');
                      setChosenSiteId(site.id);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={[
                      styles.siteChip,
                      {
                        backgroundColor: selected ? palette.mintTint : palette.bgSurface,
                        borderColor: selected ? BRAND.primary : palette.borderSubtle,
                      },
                    ]}
                  >
                    <View style={styles.siteChipTop}>
                      <Ionicons
                        name="leaf"
                        size={18}
                        color={selected ? BRAND.primary : palette.textSecondary}
                      />
                      {site.isRecommended && (
                        <Text style={styles.recPill}>URGENT</Text>
                      )}
                    </View>
                    <Text style={[styles.siteChipName, { color: palette.textPrimary }]}>{site.name}</Text>
                    <Text style={[styles.siteChipRegion, { color: palette.textSecondary }]}>{site.region}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.goalHeader, { color: palette.textPrimary }]}>Monthly tree goal</Text>
            <View style={styles.goalRow}>
              {GOAL_OPTIONS.map((g) => {
                const active = monthlyGoal === g.trees;
                return (
                  <Pressable
                    key={g.trees}
                    onPress={() => {
                      triggerHaptic('light');
                      setMonthlyGoal(g.trees);
                    }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.goalPill,
                      {
                        backgroundColor: active ? BRAND.primary : palette.bgSurface,
                        borderColor: active ? BRAND.primary : palette.borderSubtle,
                      },
                    ]}
                  >
                    <Text style={[styles.goalPillTitle, { color: active ? '#FFFFFF' : palette.textPrimary }]}>
                      {g.label}
                    </Text>
                    <Text style={[styles.goalPillTag, { color: active ? '#E8F7E6' : palette.textSecondary }]}>
                      {g.tag}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: palette.borderSubtle }]}>
        {beat === 1 && (
          <PillButton label="NEXT" onPress={() => setBeat(2)} palette={palette} />
        )}
        {beat === 2 && (
          <PillButton
            label={seedPlanted ? 'CHOOSE MY FOREST' : 'ANSWER ABOVE TO PLANT'}
            disabled={!seedPlanted}
            onPress={() => setBeat(3)}
            palette={palette}
          />
        )}
        {beat === 3 && (
          <PillButton
            label="START PLANTING"
            onPress={() => {
              updateProfile({ preferredSiteId: chosenSiteId, monthlyTreeGoal: monthlyGoal });
              router.push('/onboarding/personalize');
            }}
            palette={palette}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  stepBadge: { fontFamily: FONTS.bold, fontSize: 13, fontVariant: ['tabular-nums'], paddingRight: 8 },
  progressTrack: { height: 4, marginHorizontal: 24, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 20, justifyContent: 'center' },
  beatWrap: { gap: 20 },
  centerTextBlock: { alignItems: 'center', gap: 6 },
  amberStat: {
    fontFamily: FONTS.bold,
    fontSize: 34,
    lineHeight: 40,
    color: BRAND.amber,
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  beatHeading: { fontFamily: FONTS.bold, fontSize: 22, lineHeight: 30, textAlign: 'center' },
  subLead: { fontFamily: FONTS.semibold, fontSize: 17 },
  amberCallout: {
    fontFamily: FONTS.bold,
    fontSize: 19,
    lineHeight: 26,
    color: BRAND.amber,
    textAlign: 'center',
  },
  microQuizCard: {
    borderRadius: RADII.hero,
    borderWidth: 2,
    borderColor: BRAND.green300,
    padding: 20,
    gap: 14,
  },
  microQuizTag: {
    alignSelf: 'center',
    backgroundColor: BRAND.green900,
    color: '#E8F7E6',
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 0.6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    overflow: 'hidden',
    textAlign: 'center',
  },
  microQuizPrompt: {
    color: '#FFFFFF',
    fontFamily: FONTS.bold,
    fontSize: 18,
    lineHeight: 25,
    textAlign: 'center',
  },
  optionsCol: { gap: 10 },
  optionPill: {
    minHeight: 46,
    borderRadius: RADII.pill,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  optionText: { color: '#FFFFFF', fontFamily: FONTS.semibold, fontSize: 14 },
  tryAgainHint: {
    color: '#FFFFFF',
    fontFamily: FONTS.medium,
    fontSize: 13,
    textAlign: 'center',
  },
  ahaCard: {
    borderRadius: RADII.hero,
    borderWidth: 1.5,
    padding: 22,
    alignItems: 'center',
    gap: 12,
  },
  pointsBadge: {
    backgroundColor: BRAND.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  pointsBadgeText: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 11, letterSpacing: 0.5 },
  ahaTitle: { fontFamily: FONTS.bold, fontSize: 20, textAlign: 'center' },
  ahaFact: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 21, textAlign: 'center' },
  goalCaption: { fontFamily: FONTS.regular, fontSize: 14, textAlign: 'center', marginTop: -8 },
  siteGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  siteChip: {
    flexBasis: '47%',
    flexGrow: 1,
    borderRadius: RADII.card,
    borderWidth: 1.5,
    padding: 14,
    gap: 4,
  },
  siteChipTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  recPill: {
    backgroundColor: BRAND.amber,
    color: '#FFFFFF',
    fontFamily: FONTS.bold,
    fontSize: 9,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    overflow: 'hidden',
  },
  siteChipName: { fontFamily: FONTS.bold, fontSize: 15 },
  siteChipRegion: { fontFamily: FONTS.regular, fontSize: 12 },
  goalHeader: { fontFamily: FONTS.bold, fontSize: 15, marginTop: 4 },
  goalRow: { flexDirection: 'row', gap: 10 },
  goalPill: {
    flex: 1,
    borderRadius: RADII.card,
    borderWidth: 1.5,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 2,
  },
  goalPillTitle: { fontFamily: FONTS.bold, fontSize: 13 },
  goalPillTag: { fontFamily: FONTS.medium, fontSize: 11 },
  footer: { paddingHorizontal: 24, paddingVertical: 14, borderTopWidth: 1 },
});
