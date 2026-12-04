// Direct Tree Gifting & Site Allocator (₱50/tree, Monthly | One-off, presets 5/10/25/50/100, Recommended + All PH sites).
// Matching GIFT SECTION.png right-hand screen.
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InfoModal, PillButton, ScreenHeader, SegmentedToggle, SiteArtworkBanner, triggerHaptic } from '../../src/components/Primitives';
import { PLANTING_SITES } from '../../src/data/seedData';
import { PRICE_PER_TREE_PHP, validateGiftAllocations } from '../../src/lib/gameRules';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, MIN_TOUCH, RADII, getPalette } from '../../src/theme/tokens';

const PRESETS = [5, 10, 25, 50, 100];

export default function GiftAllocateScreen() {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const allocateGiftTrees = useForestyStore((s) => s.allocateGiftTrees);
  const allocations = useForestyStore((s) => s.allocations);
  const palette = getPalette(theme);

  const [frequency, setFrequency] = useState<'monthly' | 'oneoff'>('oneoff');
  const [targetTreesText, setTargetTreesText] = useState('5');
  const [splits, setSplits] = useState<Record<string, number>>({
    [PLANTING_SITES[2].id]: 2, // Leyte (Recommended)
    [PLANTING_SITES[0].id]: 3, // Sierra Madre (Recommended)
  });
  const [successReceipt, setSuccessReceipt] = useState<{ trees: number; amount: number } | null>(null);

  const targetTotal = Math.max(0, Number.parseInt(targetTreesText || '0', 10) || 0);
  const validation = useMemo(() => validateGiftAllocations(targetTotal, splits), [targetTotal, splits]);

  const existingBySite = useMemo(() => {
    const map: Record<string, number> = {};
    for (const a of allocations) map[a.siteId] = (map[a.siteId] ?? 0) + a.treeCount;
    return map;
  }, [allocations]);

  const recommended = PLANTING_SITES.filter((s) => s.isRecommended);
  const others = PLANTING_SITES.filter((s) => !s.isRecommended);

  const applyPreset = (num: number) => {
    triggerHaptic('light');
    setTargetTreesText(String(num));
    const half = Math.floor(num / 2);
    setSplits({
      [recommended[0].id]: half,
      [recommended[1].id]: num - half,
    });
  };

  const stepSite = (siteId: string, delta: number) => {
    triggerHaptic('light');
    setSplits((prev) => {
      const next = Math.max(0, (prev[siteId] ?? 0) + delta);
      return { ...prev, [siteId]: next };
    });
  };

  const handleCheckout = () => {
    const res = allocateGiftTrees(frequency, targetTotal, splits);
    if (!res.ok) return;
    triggerHaptic('success');
    setSuccessReceipt({ trees: targetTotal, amount: res.amountPhp ?? targetTotal * PRICE_PER_TREE_PHP });
  };

  const handleShareGiftLink = async () => {
    try {
      await Share.share({
        message: `I just funded ${successReceipt?.trees ?? targetTotal} verified native trees across the Philippines with Foresty!`,
      });
    } catch {
      // Dismissed
    }
  };

  const renderSiteRow = (site: (typeof PLANTING_SITES)[number]) => {
    const count = splits[site.id] ?? 0;
    const owned = existingBySite[site.id] ?? 0;
    return (
      <View
        key={site.id}
        style={[styles.siteRow, { backgroundColor: palette.bgElevated, borderColor: palette.borderSubtle }]}
      >
        <View style={{ flex: 1 }}>
          <Text style={[styles.siteName, { color: palette.textPrimary }]}>{site.name}</Text>
          <Text style={[styles.siteRegion, { color: palette.textSecondary }]}>
            {site.region} • {owned} yours
          </Text>
        </View>
        <View style={styles.stepper}>
          <Pressable
            onPress={() => stepSite(site.id, -1)}
            disabled={count <= 0}
            accessibilityRole="button"
            accessibilityLabel={`Decrease trees for ${site.name}`}
            style={[styles.stepBtn, { borderColor: palette.borderSubtle, opacity: count <= 0 ? 0.35 : 1 }]}
          >
            <Ionicons name="remove" size={18} color={palette.textPrimary} />
          </Pressable>
          <Text style={[styles.stepVal, { color: palette.textPrimary }]}>{count}</Text>
          <Pressable
            onPress={() => stepSite(site.id, 1)}
            accessibilityRole="button"
            accessibilityLabel={`Increase trees for ${site.name}`}
            style={[styles.stepBtn, { borderColor: BRAND.primary, backgroundColor: palette.mintTint }]}
          >
            <Ionicons name="add" size={18} color={BRAND.primary} />
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <ScreenHeader title="Plant More Trees" onBack={() => router.back()} palette={palette} />
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.heroBanner}>
          <SiteArtworkBanner slug="sierra-madre" width="100%" height={116} />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroTitle}>Plant more trees</Text>
            <Text style={styles.heroSub}>₱{PRICE_PER_TREE_PHP} per verified native tree • GCash, Maya & Card</Text>
          </View>
        </View>

        <Text style={[styles.question, { color: palette.textPrimary }]}>How often?</Text>
        <SegmentedToggle
          value={frequency}
          onChange={setFrequency}
          palette={palette}
          options={[
            { value: 'monthly', label: 'Monthly' },
            { value: 'oneoff', label: 'One-off' },
          ]}
        />

        <Text style={[styles.question, { color: palette.textPrimary }]}>How many trees would you like to plant?</Text>
        <TextInput
          value={targetTreesText}
          onChangeText={(t) => setTargetTreesText(t.replace(/\D/g, '').slice(0, 5))}
          keyboardType="number-pad"
          style={[
            styles.countInput,
            { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle, color: palette.textPrimary },
          ]}
        />
        <View style={styles.presetRow}>
          {PRESETS.map((num) => {
            const active = targetTotal === num;
            return (
              <Pressable
                key={num}
                onPress={() => applyPreset(num)}
                accessibilityRole="button"
                style={[
                  styles.presetChip,
                  {
                    backgroundColor: active ? BRAND.primary : palette.bgSurface,
                    borderColor: active ? BRAND.primary : palette.borderSubtle,
                  },
                ]}
              >
                <Text style={[styles.presetText, { color: active ? '#FFFFFF' : palette.textPrimary }]}>{num}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.allocHeader}>
          <Text style={[styles.question, { color: palette.textPrimary, marginTop: 4 }]}>
            Where do you want to plant?
          </Text>
          <Text style={[styles.placedHint, { color: validation.valid ? BRAND.primary : BRAND.amber }]}>
            {validation.valid
              ? `You have placed ${validation.totalTrees} of ${targetTotal} trees • Total ₱${validation.amountPhp.toLocaleString()}`
              : validation.error}
          </Text>
        </View>

        <View style={[styles.recSection, { borderColor: BRAND.primary, backgroundColor: palette.mintTint }]}>
          <View style={styles.recHeader}>
            <Text style={styles.recBadge}>RECOMMENDED</Text>
            <Text style={[styles.recNote, { color: palette.textSecondary }]}>Highest typhoon-shield impact</Text>
          </View>
          <View style={styles.rowsCol}>{recommended.map(renderSiteRow)}</View>
        </View>

        <View style={styles.rowsCol}>{others.map(renderSiteRow)}</View>

        <PillButton
          label={
            validation.valid
              ? `FUND ${validation.totalTrees} TREE${validation.totalTrees > 1 ? 'S' : ''} • ₱${validation.amountPhp.toLocaleString()}`
              : 'MATCH TREE COUNT TO CONTINUE'
          }
          disabled={!validation.valid}
          onPress={handleCheckout}
          palette={palette}
          style={{ marginTop: 8 }}
        />
        <Text style={[styles.cancelNote, { color: palette.textSecondary }]}>
          Direct reforestation contributions are processed outside digital IAP. Cancel monthly gifts anytime.
        </Text>
      </ScrollView>

      <InfoModal
        visible={Boolean(successReceipt)}
        onClose={() => {
          setSuccessReceipt(null);
          router.replace('/(tabs)/impact');
        }}
        title="Trees Allocated!"
        body={`Thank you! ${successReceipt?.trees ?? 0} verified native trees (₱${(successReceipt?.amount ?? 0).toLocaleString()}) have been assigned to open NGO planting batches in your Impact ledger.`}
        icon="leaf"
        primaryLabel="VIEW MY IMPACT"
        onPrimary={() => {
          setSuccessReceipt(null);
          router.replace('/(tabs)/impact');
        }}
        secondaryLabel="SHARE GIFT LINK"
        onSecondary={handleShareGiftLink}
        palette={palette}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 18, paddingBottom: 32, gap: 14 },
  heroBanner: { position: 'relative', borderRadius: RADII.hero, overflow: 'hidden' },
  heroOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(10, 61, 28, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  heroTitle: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 22 },
  heroSub: { color: '#E8F7E6', fontFamily: FONTS.semibold, fontSize: 12, marginTop: 4 },
  question: { fontFamily: FONTS.bold, fontSize: 15, textAlign: 'center' },
  countInput: {
    minHeight: 48,
    borderRadius: RADII.input,
    borderWidth: 1,
    textAlign: 'center',
    fontFamily: FONTS.bold,
    fontSize: 20,
    fontVariant: ['tabular-nums'],
  },
  presetRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  presetChip: {
    flex: 1,
    minHeight: 38,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetText: { fontFamily: FONTS.bold, fontSize: 13, fontVariant: ['tabular-nums'] },
  allocHeader: { alignItems: 'center', gap: 4 },
  placedHint: { fontFamily: FONTS.bold, fontSize: 12, textAlign: 'center', fontVariant: ['tabular-nums'] },
  recSection: { borderRadius: RADII.card, borderWidth: 1.5, padding: 12, gap: 10 },
  recHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  recBadge: {
    backgroundColor: BRAND.primary,
    color: '#FFFFFF',
    fontFamily: FONTS.bold,
    fontSize: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    overflow: 'hidden',
  },
  recNote: { fontFamily: FONTS.medium, fontSize: 11 },
  rowsCol: { gap: 8 },
  siteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  siteName: { fontFamily: FONTS.bold, fontSize: 14 },
  siteRegion: { fontFamily: FONTS.regular, fontSize: 11, marginTop: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepVal: { fontFamily: FONTS.bold, fontSize: 16, minWidth: 24, textAlign: 'center', fontVariant: ['tabular-nums'] },
  cancelNote: { fontFamily: FONTS.regular, fontSize: 11, textAlign: 'center' },
});
