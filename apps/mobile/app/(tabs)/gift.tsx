// Gift & Subscriptions Tab ("Plant more trees — ₱50 per tree" + Sapling/Forest plans — matching GIFT SECTION.png).
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InfoModal, PillButton, triggerHaptic } from '../../src/components/Primitives';
import { SUBSCRIPTION_PLANS } from '../../src/data/seedData';
import type { SubscriptionTier } from '../../src/lib/gameRules';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, RADII, getPalette } from '../../src/theme/tokens';

export default function GiftScreen() {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const currentTier = useForestyStore((s) => s.stats.subscriptionTier);
  const selectSubscription = useForestyStore((s) => s.selectSubscription);
  const palette = getPalette(theme);

  const [confirmedPlan, setConfirmedPlan] = useState<string | null>(null);

  const handleChoosePlan = (tier: SubscriptionTier, name: string) => {
    triggerHaptic('success');
    selectSubscription(tier);
    setConfirmedPlan(
      tier === 'seedling'
        ? 'You are on the Seedling (Free) plan. Daily ad-funded eco-quizzes remain active.'
        : `${name} activated! Your 14-day free trial and ad-free perks are now live.${tier === 'forest' ? ' +5 monthly PH trees added to your Impact ledger!' : ''}`,
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.titleBlock}>
          <Text style={[styles.mainTitle, { color: palette.textPrimary }]}>
            <Text style={{ color: BRAND.primary }}>Plant more</Text> trees
          </Text>
          <View style={[styles.pricePill, { backgroundColor: palette.mintTint }]}>
            <Text style={[styles.priceTag, { color: theme === 'dark' ? BRAND.green300 : BRAND.green900 }]}>
              ₱50 per verified tree
            </Text>
          </View>
        </View>

        {/* Direct Tree Gifting Card ("for yourself" — matching GIFT SECTION.png) */}
        <Pressable
          onPress={() => {
            triggerHaptic('light');
            router.push('/gift/allocate');
          }}
          accessibilityRole="button"
          accessibilityLabel="Plant trees directly at 50 pesos per tree"
          style={({ pressed }) => [
            styles.directCard,
            { backgroundColor: palette.mintTint, borderColor: BRAND.primary, opacity: pressed ? 0.92 : 1 },
          ]}
        >
          <View style={styles.directHeader}>
            <Text style={[styles.directTitle, { color: palette.textPrimary }]}>
              <Text style={{ color: BRAND.primary }}>for</Text> yourself or as a gift
            </Text>
            <View style={styles.directIconCircle}>
              <Ionicons name="leaf" size={22} color="#FFFFFF" />
            </View>
          </View>
          {[
            'Increase your verified tree count instantly',
            'Choose exact Philippine reforestation sites',
            'Pay cleanly via GCash, Maya, or Card (₱50/tree)',
          ].map((bullet) => (
            <View key={bullet} style={styles.bulletRow}>
              <Ionicons name="checkmark" size={16} color={BRAND.primary} />
              <Text style={[styles.bulletText, { color: palette.textPrimary }]}>{bullet}</Text>
            </View>
          ))}
          <View style={styles.directCtaRow}>
            <Text style={styles.directCtaText}>CHOOSE TREES & SITES</Text>
            <Ionicons name="arrow-forward" size={16} color={BRAND.primary} />
          </View>
        </Pressable>

        <Text style={[styles.orText, { color: palette.textSecondary }]}>or</Text>

        <View style={styles.titleBlock}>
          <Text style={[styles.planSectionTitle, { color: palette.textPrimary }]}>
            Choose your <Text style={{ color: BRAND.primary }}>plan</Text>
          </Text>
          <Text style={[styles.trialNote, { color: palette.textSecondary }]}>
            Start with 14 days free trial • Managed via App Store / Google Play • Cancel anytime
          </Text>
        </View>

        {/* Subscription Tier Cards: Seedling / Sapling / Forest */}
        <View style={styles.plansCol}>
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent = currentTier === plan.tier;
            return (
              <View
                key={plan.tier}
                style={[
                  styles.planCard,
                  {
                    backgroundColor: palette.bgElevated,
                    borderColor: isCurrent ? BRAND.primary : palette.borderSubtle,
                    borderWidth: isCurrent || plan.badge === 'MOST POPULAR' ? 2 : 1,
                  },
                ]}
              >
                <View style={[styles.planBanner, { backgroundColor: plan.accent }]}>
                  {plan.badge && <Text style={styles.planBadge}>{plan.badge}</Text>}
                  <View style={styles.planIconWrap}>
                    <Ionicons
                      name={plan.tier === 'forest' ? 'earth' : plan.tier === 'sapling' ? 'leaf' : 'sparkles'}
                      size={22}
                      color={plan.accent}
                    />
                  </View>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planPrice}>{plan.priceLabel}</Text>
                </View>

                <View style={styles.planBody}>
                  <Text style={[styles.planTagline, { color: palette.textSecondary }]}>{plan.tagline}</Text>
                  {plan.features.map((feat) => (
                    <View key={feat} style={styles.featureRow}>
                      <Ionicons name="checkmark-circle" size={18} color={BRAND.primary} />
                      <Text style={[styles.featureText, { color: palette.textPrimary }]}>{feat}</Text>
                    </View>
                  ))}

                  <PillButton
                    label={isCurrent ? 'CURRENT PLAN' : plan.tier === 'seedling' ? 'SWITCH TO FREE' : 'START 14-DAY FREE TRIAL'}
                    variant={isCurrent ? 'secondary' : 'primary'}
                    disabled={isCurrent}
                    onPress={() => handleChoosePlan(plan.tier, plan.name)}
                    palette={palette}
                    style={{ marginTop: 10 }}
                  />
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <InfoModal
        visible={Boolean(confirmedPlan)}
        onClose={() => setConfirmedPlan(null)}
        title="Plan Updated"
        body={confirmedPlan ?? ''}
        icon="checkmark-circle"
        palette={palette}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingTop: 14, paddingBottom: 32, gap: 16 },
  titleBlock: { alignItems: 'center', gap: 4 },
  mainTitle: { fontFamily: FONTS.bold, fontSize: 25 },
  pricePill: { borderRadius: RADII.pill, paddingHorizontal: 12, paddingVertical: 4, marginTop: 2 },
  priceTag: { fontFamily: FONTS.bold, fontSize: 12 },
  directCard: { borderRadius: RADII.hero, borderWidth: 1.5, padding: 18, gap: 10 },
  directHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  directTitle: { fontFamily: FONTS.bold, fontSize: 18 },
  directIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BRAND.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulletRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bulletText: { fontFamily: FONTS.medium, fontSize: 13, flex: 1 },
  directCtaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  directCtaText: { color: BRAND.primary, fontFamily: FONTS.bold, fontSize: 13, letterSpacing: 0.4 },
  orText: { fontFamily: FONTS.bold, fontSize: 14, textAlign: 'center' },
  planSectionTitle: { fontFamily: FONTS.bold, fontSize: 21 },
  trialNote: { fontFamily: FONTS.regular, fontSize: 12, textAlign: 'center', paddingHorizontal: 12 },
  plansCol: { gap: 16 },
  planCard: { borderRadius: RADII.hero, overflow: 'hidden' },
  planBanner: { paddingVertical: 16, paddingHorizontal: 18, alignItems: 'center', gap: 6 },
  planBadge: {
    color: '#FFFFFF',
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 1,
    backgroundColor: 'rgba(0,0,0,0.22)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  planIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  planName: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 18 },
  planPrice: { color: '#E8F7E6', fontFamily: FONTS.semibold, fontSize: 14, fontVariant: ['tabular-nums'] },
  planBody: { padding: 18, gap: 10 },
  planTagline: { fontFamily: FONTS.medium, fontSize: 12, textAlign: 'center', marginBottom: 4 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  featureText: { fontFamily: FONTS.medium, fontSize: 13, flex: 1, lineHeight: 19 },
});
