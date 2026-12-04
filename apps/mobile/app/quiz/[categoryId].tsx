// Full-screen Active Quiz Session (tab bar hidden — matching GAMING PHASE.png & OVERLAYS.png).
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryIllustration, SaplingSprout } from '../../src/components/BrandArt';
import { PillButton, ScreenHeader, triggerHaptic } from '../../src/components/Primitives';
import { QUIZ_CATEGORIES, QUIZ_QUESTIONS, type QuizCategoryId } from '../../src/data/seedData';
import { selectUnseenQuestions } from '../../src/lib/gameRules';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, RADII, getPalette } from '../../src/theme/tokens';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

export default function QuizSessionScreen() {
  const router = useRouter();
  const { categoryId } = useLocalSearchParams<{ categoryId: string }>();
  const theme = useForestyStore((s) => s.theme);
  const seenQuestionIds = useForestyStore((s) => s.seenQuestionIds);
  const subscriptionTier = useForestyStore((s) => s.stats.subscriptionTier);
  const recordQuizCompletion = useForestyStore((s) => s.recordQuizCompletion);
  const palette = getPalette(theme);

  const category = QUIZ_CATEGORIES.find((c) => c.id === categoryId) ?? QUIZ_CATEGORIES[0];

  const questions = useMemo(() => {
    const pool = QUIZ_QUESTIONS.filter((q) => q.categoryId === (category.id as QuizCategoryId));
    return selectUnseenQuestions(pool, seenQuestionIds, 10);
    // Freeze question set for the entire session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category.id]);

  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [rewardedClaimed, setRewardedClaimed] = useState(false);
  const [outcome, setOutcome] = useState<ReturnType<typeof recordQuizCompletion> | null>(null);

  const current = questions[index];

  const handleChooseOption = (optIdx: number) => {
    if (selectedIdx !== null || !current) return;
    setSelectedIdx(optIdx);
    const isCorrect = optIdx === current.correctIndex;
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      triggerHaptic('success');
    } else {
      triggerHaptic('error');
    }
  };

  const handleContinue = () => {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedIdx(null);
      return;
    }
    const result = recordQuizCompletion({
      categoryId: category.id,
      questionIds: questions.map((q) => q.id),
      correctCount,
      totalQuestions: questions.length,
      rewardedAdWatched: false,
    });
    setOutcome(result);
    setFinished(true);
  };

  const handleRewardedDouble = () => {
    // shortcut: simulates rewarded video bonus until AdMob unit IDs & native mediation are configured
    if (rewardedClaimed) return;
    triggerHaptic('success');
    setRewardedClaimed(true);
    const bonus = recordQuizCompletion({
      categoryId: category.id,
      questionIds: [],
      correctCount,
      totalQuestions: questions.length,
      rewardedAdWatched: false,
    });
    setOutcome((prev) =>
      prev
        ? {
            ...bonus,
            treePointsAwarded: prev.treePointsAwarded + bonus.treePointsAwarded,
            xpOverflow: prev.xpOverflow + bonus.xpOverflow,
            treesUnlocked: prev.treesUnlocked + bonus.treesUnlocked,
          }
        : bonus,
    );
  };

  if (finished && outcome) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
        <ScrollView contentContainerStyle={styles.summaryScroll}>
          <SaplingSprout active size={136} />
          <Text style={[styles.summaryKicker, { color: palette.textSecondary }]}>Your Score</Text>
          <Text style={[styles.summaryScore, { color: BRAND.primary }]}>
            {correctCount} / {questions.length}
          </Text>

          <View style={[styles.summaryCard, { backgroundColor: palette.mintTint, borderColor: BRAND.primary }]}>
            <Text style={[styles.summaryHeadline, { color: palette.textPrimary }]}>
              {outcome.treesUnlocked > 0
                ? `You unlocked +${outcome.treesUnlocked} real tree${outcome.treesUnlocked > 1 ? 's' : ''}!`
                : `+${outcome.treePointsAwarded} tree-pool pts earned!`}
            </Text>
            <Text style={[styles.summarySub, { color: palette.textSecondary }]}>
              Tree pool balance: {outcome.newPointsBalance} / 1,000 pts • Green Streak: {outcome.newStreakDays} day
              {outcome.newStreakDays === 1 ? '' : 's'}
            </Text>
            {outcome.streakFreezeUsed && (
              <Text style={styles.freezeNotice}>Streak Freeze protected your streak today!</Text>
            )}
            {outcome.xpOverflow > 0 && (
              <Text style={[styles.overflowNote, { color: BRAND.amber }]}>
                Daily tree cap reached — +{outcome.xpOverflow} bonus XP awarded!
              </Text>
            )}
          </View>

          {subscriptionTier === 'seedling' && !rewardedClaimed && outcome.dailyPointsRemaining > 0 && (
            <PillButton
              label="WATCH SHORT VIDEO FOR 2X POINTS"
              variant="amber"
              icon="play-circle"
              onPress={handleRewardedDouble}
              palette={palette}
              style={{ width: '100%' }}
            />
          )}

          {subscriptionTier !== 'seedling' && (
            <View style={[styles.adFreePill, { backgroundColor: palette.bgSurface }]}>
              <Ionicons name="sparkles" size={16} color={BRAND.primary} />
              <Text style={[styles.adFreeText, { color: palette.textPrimary }]}>
                Ad-free {subscriptionTier.toUpperCase()} tier — zero interruptions!
              </Text>
            </View>
          )}

          <View style={styles.summaryBtnRow}>
            <PillButton
              label="CLOSE"
              variant="secondary"
              onPress={() => router.back()}
              palette={palette}
              style={{ flex: 1 }}
            />
            <PillButton
              label="VIEW IMPACT"
              onPress={() => router.replace('/(tabs)/impact')}
              palette={palette}
              style={{ flex: 1 }}
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <ScreenHeader
        title={category.title}
        onBack={() => router.back()}
        palette={palette}
        rightAction={
          <Text style={[styles.counterTop, { color: BRAND.primary }]}>
            {index + 1}/{questions.length}
          </Text>
        }
      />

      <ScrollView contentContainerStyle={styles.quizScroll} showsVerticalScrollIndicator={false}>
        {current && (
          <View style={[styles.greenCard, { backgroundColor: palette.quizSurface }]}>
            <Text style={styles.catLabel}>{category.title}</Text>
            <CategoryIllustration iconKey={category.iconKey} size={58} />
            <Text style={styles.qCounter}>
              Question {index + 1}/{questions.length}
            </Text>
            <Text style={styles.qPrompt}>{current.prompt}</Text>

            <View style={styles.optionsWrap}>
              {current.options.map((opt, optIdx) => {
                const answered = selectedIdx !== null;
                const isPicked = selectedIdx === optIdx;
                const isCorrectOpt = optIdx === current.correctIndex;
                let bg: string = palette.quizOption;
                if (answered) {
                  if (isCorrectOpt) bg = BRAND.success;
                  else if (isPicked) bg = BRAND.danger;
                }
                return (
                  <Pressable
                    key={opt}
                    onPress={() => handleChooseOption(optIdx)}
                    disabled={answered}
                    accessibilityRole="button"
                    accessibilityLabel={`Option ${LETTERS[optIdx]}: ${opt}`}
                    style={[
                      styles.optPill,
                      {
                        backgroundColor: bg,
                        borderColor: answered && isCorrectOpt ? '#FFFFFF' : 'transparent',
                        borderWidth: answered && isCorrectOpt ? 2 : 0,
                      },
                    ]}
                  >
                    <Text style={styles.optText}>
                      {LETTERS[optIdx]}) {opt}
                    </Text>
                    {answered && isCorrectOpt && <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />}
                    {answered && isPicked && !isCorrectOpt && <Ionicons name="close-circle" size={18} color="#FFFFFF" />}
                  </Pressable>
                );
              })}
            </View>

            {selectedIdx !== null && (
              <View style={styles.ecoFactBox}>
                <Text style={styles.ecoFactLabel}>ECO-FACT</Text>
                <Text style={styles.ecoFactText}>{current.ecoFact}</Text>
              </View>
            )}

            <Pressable
              onPress={handleContinue}
              disabled={selectedIdx === null}
              accessibilityRole="button"
              style={[
                styles.continueBtn,
                selectedIdx !== null
                  ? { backgroundColor: '#FFFFFF' }
                  : { backgroundColor: 'rgba(255, 255, 255, 0.2)' },
              ]}
            >
              <Text
                style={[
                  styles.continueText,
                  { color: selectedIdx !== null ? BRAND.green900 : 'rgba(255, 255, 255, 0.75)' },
                ]}
              >
                {index + 1 === questions.length ? 'FINISH ROUND' : 'CONTINUE'}
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  counterTop: { fontFamily: FONTS.bold, fontSize: 14, fontVariant: ['tabular-nums'], paddingRight: 8 },
  quizScroll: { flexGrow: 1, paddingHorizontal: 18, paddingTop: 6, paddingBottom: 24 },
  greenCard: {
    flex: 1,
    borderRadius: RADII.hero,
    borderWidth: 2,
    borderColor: BRAND.green300,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  catLabel: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 16 },
  qCounter: {
    backgroundColor: BRAND.green900,
    color: '#E8F7E6',
    fontFamily: FONTS.bold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  qPrompt: {
    color: '#FFFFFF',
    fontFamily: FONTS.bold,
    fontSize: 19,
    lineHeight: 26,
    textAlign: 'center',
    marginVertical: 4,
  },
  optionsWrap: { width: '100%', gap: 10, marginTop: 4 },
  optPill: {
    minHeight: 48,
    borderRadius: RADII.pill,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  optText: { color: '#FFFFFF', fontFamily: FONTS.semibold, fontSize: 14, flex: 1 },
  ecoFactBox: {
    width: '100%',
    backgroundColor: 'rgba(10, 61, 28, 0.34)',
    borderRadius: 14,
    padding: 12,
    gap: 4,
    marginTop: 4,
  },
  ecoFactLabel: { color: '#B6F08A', fontFamily: FONTS.bold, fontSize: 10, letterSpacing: 0.8 },
  ecoFactText: { color: '#FFFFFF', fontFamily: FONTS.regular, fontSize: 13, lineHeight: 19 },
  continueBtn: {
    marginTop: 10,
    minHeight: 46,
    paddingHorizontal: 32,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueText: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 14, letterSpacing: 0.8 },
  summaryScroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 },
  summaryKicker: { fontFamily: FONTS.semibold, fontSize: 14 },
  summaryScore: { fontFamily: FONTS.bold, fontSize: 42, fontVariant: ['tabular-nums'] },
  summaryCard: { width: '100%', borderRadius: RADII.hero, borderWidth: 1.5, padding: 18, gap: 6, alignItems: 'center' },
  summaryHeadline: { fontFamily: FONTS.bold, fontSize: 18, textAlign: 'center' },
  summarySub: { fontFamily: FONTS.medium, fontSize: 13, textAlign: 'center', fontVariant: ['tabular-nums'] },
  freezeNotice: { color: BRAND.amber, fontFamily: FONTS.bold, fontSize: 12, marginTop: 4 },
  overflowNote: { fontFamily: FONTS.semibold, fontSize: 12, textAlign: 'center', marginTop: 4 },
  adFreePill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  adFreeText: { fontFamily: FONTS.semibold, fontSize: 12 },
  summaryBtnRow: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 6 },
});
