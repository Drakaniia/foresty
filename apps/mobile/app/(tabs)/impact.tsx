// Impact & Batch Verification Tab (matching GIFT SECTION-1.png / Impact Section & OVERLAYS.png).
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { ForestyLogo } from '../../src/components/BrandArt';
import { Card, InfoModal, PillButton, SegmentedToggle, SiteArtworkBanner } from '../../src/components/Primitives';
import { PLANTING_SITES, type PlantingSite } from '../../src/data/seedData';
import { calculateImpactMetrics } from '../../src/lib/gameRules';
import { useForestyStore, type TreeAllocationRecord } from '../../src/store/useForestyStore';
import { BRAND, FONTS, MIN_TOUCH, RADII, getPalette } from '../../src/theme/tokens';

const WEEK_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function ImpactScreen() {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const profile = useForestyStore((s) => s.profile);
  const stats = useForestyStore((s) => s.stats);
  const allocations = useForestyStore((s) => s.allocations);
  const friendCount = useForestyStore((s) => s.friendCount);
  const palette = getPalette(theme);

  const [carbonScope, setCarbonScope] = useState<'month' | 'year'>('month');
  const [historyRange, setHistoryRange] = useState<'week' | 'month' | 'year'>('week');
  const [streakInfoOpen, setStreakInfoOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [selectedAlloc, setSelectedAlloc] = useState<{ alloc: TreeAllocationRecord; site: PlantingSite } | null>(null);

  const goalDenominator = carbonScope === 'year' ? profile.monthlyTreeGoal * 12 : profile.monthlyTreeGoal;
  const metrics = useMemo(
    () => calculateImpactMetrics(stats.totalTreesPlanted, goalDenominator),
    [stats.totalTreesPlanted, goalDenominator],
  );

  const filledMeterIcons = Math.min(10, Math.round(metrics.carbonAbsorbedPct / 10));
  const displayName = profile.firstName ? `${profile.firstName}’s Impact` : 'Your Impact';

  const handleNativeShare = async () => {
    try {
      await Share.share({
        message: `I've supported ${stats.totalTreesPlanted} verified native Philippine trees with Foresty — absorbing ~${metrics.co2KgPerYear} kg CO₂/yr and restoring ${metrics.landRestoredSqm} m² of forest habitat!`,
      });
    } catch {
      // Dismissed
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.bgCanvas }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Deep Canopy Curved Hero Header matching GIFT SECTION-1.png */}
        <View style={styles.heroCanopy}>
          <SafeAreaView edges={['top']} style={styles.heroSafe}>
            <Text style={styles.heroTitle}>{displayName}</Text>
            <View style={styles.heroAvatar}>
              <Ionicons name="person" size={34} color={BRAND.green900} />
            </View>
            <View style={styles.treeTotalRow}>
              <Ionicons name="leaf" size={28} color="#B6F08A" />
              <Text style={styles.treeTotalNum}>{stats.totalTreesPlanted}</Text>
            </View>
            <View style={styles.heroMetaRow}>
              <Text style={styles.heroMetaText}>{profile.joinedLabel}</Text>
              <Text style={styles.heroMetaSep}>|</Text>
              <Ionicons name="leaf-outline" size={14} color="#E8F7E6" />
              <Text style={styles.heroMetaText}>{stats.pointsBalance} pts</Text>
              <Text style={styles.heroMetaSep}>|</Text>
              <Ionicons name="people-outline" size={14} color="#E8F7E6" />
              <Text style={styles.heroMetaText}>{friendCount}</Text>
            </View>
          </SafeAreaView>
          <Svg width="100%" height={28} viewBox="0 0 375 28" preserveAspectRatio="none">
            <Path d="M 0 0 Q 187.5 34, 375 0 L 375 28 L 0 28 Z" fill={palette.bgCanvas} />
          </Svg>
        </View>

        <View style={styles.body}>
          {/* Carbon Emissions Absorbed Meter */}
          <View style={styles.centeredSection}>
            <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Carbon Emissions Absorbed</Text>
            <View style={{ width: 210 }}>
              <SegmentedToggle
                compact
                value={carbonScope}
                onChange={setCarbonScope}
                palette={palette}
                options={[
                  { value: 'month', label: 'Month' },
                  { value: 'year', label: 'Year' },
                ]}
              />
            </View>
            <Text style={[styles.bigPct, { color: palette.textPrimary }]}>{metrics.carbonAbsorbedPct}%</Text>
            <View style={[styles.treeMeterPill, { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle }]}>
              {Array.from({ length: 10 }).map((_, idx) => {
                const active = idx < filledMeterIcons;
                return (
                  <View
                    key={idx}
                    style={[
                      styles.meterSlot,
                      active && { backgroundColor: BRAND.primary },
                    ]}
                  >
                    <Ionicons name="leaf" size={13} color={active ? '#FFFFFF' : palette.textInactive} />
                  </View>
                );
              })}
            </View>
            <Text style={[styles.caption, { color: palette.textSecondary }]}>
              {metrics.carbonAbsorbedPct >= 100
                ? 'Goal achieved! Keep growing your canopy.'
                : 'Play more games or plant trees to reach 100%'}
            </Text>
          </View>

          {/* Your Green Streak + Freeze Indicator */}
          <Card palette={palette} style={styles.streakCard}>
            <View style={styles.streakHeader}>
              <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Your Green Streak</Text>
              <Pressable
                onPress={() => setStreakInfoOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="Learn about Green Streaks and Streak Freeze"
                style={styles.smallInfoBtn}
              >
                <Ionicons name="information-circle-outline" size={20} color={BRAND.primary} />
              </Pressable>
            </View>
            <Text style={[styles.streakBig, { color: palette.textPrimary }]}>
              {stats.currentStreakDays} day{stats.currentStreakDays === 1 ? '' : 's'}
            </Text>
            <View style={styles.freezeChip}>
              <Ionicons name="snow" size={14} color="#FFFFFF" />
              <Text style={styles.freezeChipText}>
                {stats.streakFreezesAvailable} Streak Freeze{stats.streakFreezesAvailable === 1 ? '' : 's'} ready this week
              </Text>
            </View>
          </Card>

          {/* Total Impact + Share Card */}
          <Card palette={palette} style={styles.impactSummaryCard}>
            <View style={styles.impactTopRow}>
              <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Total Impact</Text>
              <View style={styles.impactMetricsCol}>
                <Text style={[styles.impactVal, { color: BRAND.primary }]}>
                  {metrics.co2KgPerYear} kg CO₂/yr
                </Text>
                <Text style={[styles.caption, { color: palette.textSecondary }]}>
                  {metrics.habitatSqm} m² habitat • {metrics.landRestoredSqm} m² woodland
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() => setShareModalOpen(true)}
              accessibilityRole="button"
              style={[styles.shareFooter, { borderTopColor: palette.borderSubtle }]}
            >
              <Ionicons name="share-outline" size={16} color={BRAND.primary} />
              <Text style={[styles.shareFooterText, { color: BRAND.primary }]}>Share Impact Card</Text>
            </Pressable>
          </Card>

          {/* Verified Partner Batch Ledger (Tap any planted tree for GPS polygon & NGO verification) */}
          <Card palette={palette} style={{ gap: 12 }}>
            <View style={styles.batchHeaderRow}>
              <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Verified Tree Batches</Text>
              <Ionicons name="shield-checkmark" size={18} color={BRAND.primary} />
            </View>
            {allocations.length === 0 ? (
              <View style={{ gap: 10, alignItems: 'center', paddingVertical: 8 }}>
                <Text style={[styles.caption, { color: palette.textSecondary, textAlign: 'center' }]}>
                  Your planted trees will appear here with NGO partner batch verification and GPS polygons.
                </Text>
                <PillButton label="PLAY FIRST QUIZ" onPress={() => router.push('/(tabs)/game')} palette={palette} />
              </View>
            ) : (
              allocations.map((alloc) => {
                const site = PLANTING_SITES.find((s) => s.id === alloc.siteId) ?? PLANTING_SITES[0];
                return (
                  <Pressable
                    key={alloc.id}
                    onPress={() => setSelectedAlloc({ alloc, site })}
                    accessibilityRole="button"
                    style={[styles.allocRow, { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle }]}
                  >
                    <View style={[styles.allocIcon, { backgroundColor: palette.mintTint }]}>
                      <Ionicons name="leaf" size={18} color={BRAND.primary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.allocTitle, { color: palette.textPrimary }]}>
                        +{alloc.treeCount} tree{alloc.treeCount > 1 ? 's' : ''} in {site.name}
                      </Text>
                      <Text style={[styles.allocSub, { color: palette.textSecondary }]} numberOfLines={1}>
                        {alloc.partnerName} • {alloc.batchCode}
                      </Text>
                      {alloc.sponsorName && (
                        <Text style={[styles.sponsorCredit, { color: BRAND.primary }]}>
                          Sponsored by {alloc.sponsorName}
                        </Text>
                      )}
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={palette.textInactive} />
                  </Pressable>
                );
              })
            )}
          </Card>

          {/* Planting History Interactive Chart */}
          <Card palette={palette} style={{ gap: 12 }}>
            <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>Planting History</Text>
            <SegmentedToggle
              compact
              value={historyRange}
              onChange={setHistoryRange}
              palette={palette}
              options={[
                { value: 'week', label: 'Week' },
                { value: 'month', label: 'Month' },
                { value: 'year', label: 'Year' },
              ]}
            />
            {historyRange === 'week' && (
              <View style={styles.historyGrid}>
                {WEEK_DAYS.map((d, i) => {
                  const active = i < Math.min(7, Math.max(stats.currentStreakDays, stats.activityDates.length));
                  return (
                    <View
                      key={i}
                      style={[
                        styles.historyTile,
                        {
                          backgroundColor: active ? BRAND.primary : palette.bgSurface,
                          borderColor: active ? BRAND.primary : palette.borderSubtle,
                        },
                      ]}
                    >
                      <Text style={[styles.historyDay, { color: active ? '#E8F7E6' : palette.textSecondary }]}>{d}</Text>
                      <Ionicons name="leaf" size={15} color={active ? '#FFFFFF' : palette.textInactive} />
                    </View>
                  );
                })}
              </View>
            )}
            {historyRange === 'month' && (
              <View style={styles.monthsWrap}>
                {MONTHS.map((m, idx) => {
                  const active = idx === 10 && stats.totalTreesPlanted > 0; // Nov
                  return (
                    <View
                      key={m}
                      style={[
                        styles.monthChip,
                        {
                          backgroundColor: active ? BRAND.primary : palette.bgSurface,
                          borderColor: active ? BRAND.primary : palette.borderSubtle,
                        },
                      ]}
                    >
                      <Text style={[styles.monthText, { color: active ? '#FFFFFF' : palette.textSecondary }]}>{m}</Text>
                      <Text style={[styles.monthCount, { color: active ? '#E8F7E6' : palette.textInactive }]}>
                        {active ? stats.totalTreesPlanted : 0}
                      </Text>
                    </View>
                  );
                })}
              </View>
            )}
            {historyRange === 'year' && (
              <View style={[styles.yearRow, { backgroundColor: palette.mintTint }]}>
                <Text style={[styles.yearLabel, { color: palette.textPrimary }]}>2026</Text>
                <View style={styles.yearCountRow}>
                  <Ionicons name="leaf" size={18} color={BRAND.primary} />
                  <Text style={[styles.yearCount, { color: BRAND.primary }]}>{stats.totalTreesPlanted} trees</Text>
                </View>
              </View>
            )}
          </Card>

          {/* CTA Banner: Want To Make An Even Greater Impact? */}
          <Pressable onPress={() => router.push('/gift/allocate')} style={styles.ctaBanner}>
            <SiteArtworkBanner slug="bukidnon" width="100%" height={116} />
            <View style={styles.ctaOverlay}>
              <Text style={styles.ctaBannerTitle}>Want To Make An Even Greater Impact?</Text>
              <View style={styles.ctaMiniPill}>
                <Text style={styles.ctaMiniPillText}>PLANT MORE TREES</Text>
              </View>
            </View>
          </Pressable>
        </View>
      </ScrollView>

      {/* Partner Batch Verification Drawer */}
      <Modal
        visible={Boolean(selectedAlloc)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedAlloc(null)}
      >
        {selectedAlloc && (
          <View style={styles.modalOverlay}>
            <View style={[styles.batchSheet, { backgroundColor: palette.bgElevated }]}>
              <View style={styles.batchSheetHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.batchSheetTitle, { color: palette.textPrimary }]}>
                    Batch Verification Proof
                  </Text>
                  <Text style={[styles.caption, { color: BRAND.primary }]}>
                    {selectedAlloc.site.partner.name} • Verified NGO Partner
                  </Text>
                </View>
                <Pressable onPress={() => setSelectedAlloc(null)} style={styles.closeBtn}>
                  <Ionicons name="close" size={22} color={palette.textPrimary} />
                </Pressable>
              </View>

              <SiteArtworkBanner slug={selectedAlloc.site.slug} width="100%" height={118} />

              <View style={[styles.batchGrid, { backgroundColor: palette.bgSurface }]}>
                <View style={styles.batchField}>
                  <Text style={[styles.batchFieldLbl, { color: palette.textSecondary }]}>Batch Code</Text>
                  <Text style={[styles.batchFieldVal, { color: palette.textPrimary }]}>
                    {selectedAlloc.alloc.batchCode}
                  </Text>
                </View>
                <View style={styles.batchField}>
                  <Text style={[styles.batchFieldLbl, { color: palette.textSecondary }]}>Status</Text>
                  <Text style={[styles.batchFieldVal, { color: BRAND.primary }]}>
                    {selectedAlloc.site.batch.status.toUpperCase()}
                  </Text>
                </View>
                <View style={styles.batchField}>
                  <Text style={[styles.batchFieldLbl, { color: palette.textSecondary }]}>GPS Polygon Center</Text>
                  <Text style={[styles.batchFieldVal, { color: palette.textPrimary }]}>
                    {selectedAlloc.site.batch.gpsLabel}
                  </Text>
                </View>
                <View style={styles.batchField}>
                  <Text style={[styles.batchFieldLbl, { color: palette.textSecondary }]}>Survival Rate</Text>
                  <Text style={[styles.batchFieldVal, { color: BRAND.primary }]}>
                    {selectedAlloc.site.batch.survivalRatePct}% ({selectedAlloc.site.batch.plantedDateLabel})
                  </Text>
                </View>
              </View>

              <Text style={[styles.caption, { color: palette.textSecondary }]}>
                Native Species: {selectedAlloc.site.species.join(', ')}
              </Text>
              <Text style={[styles.polygonCode, { color: palette.textInactive }]}>
                GeoJSON Vertices: {selectedAlloc.site.batch.polygonCoords.map((c) => `[${c[0]}, ${c[1]}]`).join(' → ')}
              </Text>

              <PillButton label="DONE" onPress={() => setSelectedAlloc(null)} palette={palette} />
            </View>
          </View>
        )}
      </Modal>

      {/* Branded Shareable Impact Card Modal matching OVERLAYS.png */}
      <Modal visible={shareModalOpen} transparent animationType="fade" onRequestClose={() => setShareModalOpen(false)}>
        <View style={styles.modalBackdropCenter}>
          <View style={[styles.shareCard, { backgroundColor: palette.bgElevated, borderColor: palette.borderSubtle }]}>
            <ForestyLogo size={42} dark={theme === 'dark'} />
            <Text style={[styles.shareCardTitle, { color: palette.textPrimary }]}>
              {profile.firstName || 'My'} impact from supporting{' '}
              <Text style={{ color: BRAND.primary }}>{stats.totalTreesPlanted} trees</Text>
            </Text>
            {[
              { icon: 'airplane-outline' as const, val: `${metrics.flightsAbsorbed}`, label: 'Short flights absorbed' },
              { icon: 'earth-outline' as const, val: `${metrics.landRestoredSqm} m²`, label: 'Woodland restored' },
              { icon: 'water-outline' as const, val: `${metrics.habitatSqm} m²`, label: 'Coastal habitat created' },
              { icon: 'cloud-done-outline' as const, val: `${metrics.co2KgPerYear} kg`, label: 'Estimated CO₂ / year' },
            ].map((row) => (
              <View key={row.label} style={[styles.shareMetricRow, { borderBottomColor: palette.borderSubtle }]}>
                <Ionicons name={row.icon} size={20} color={BRAND.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.shareMetricVal, { color: palette.textPrimary }]}>{row.val}</Text>
                  <Text style={[styles.caption, { color: palette.textSecondary }]}>{row.label}</Text>
                </View>
              </View>
            ))}
            <View style={{ flexDirection: 'row', gap: 10, width: '100%', marginTop: 12 }}>
              <PillButton label="SHARE" onPress={handleNativeShare} palette={palette} style={{ flex: 1 }} />
              <PillButton label="CLOSE" variant="secondary" onPress={() => setShareModalOpen(false)} palette={palette} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>

      <InfoModal
        visible={streakInfoOpen}
        onClose={() => setStreakInfoOpen(false)}
        title="Green Streaks & Freeze"
        body="Play a quiz or plant a tree every day to grow your streak! Seedling users receive 1 free Streak Freeze per week (2/week on Sapling & Forest) to protect against a missed day."
        icon="flame"
        iconBg={BRAND.amber}
        palette={palette}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  heroCanopy: { backgroundColor: BRAND.green700 },
  heroSafe: { alignItems: 'center', paddingTop: 12, paddingBottom: 16, gap: 8 },
  heroTitle: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 20 },
  heroAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#E8F7E6',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  treeTotalRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  treeTotalNum: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 42, fontVariant: ['tabular-nums'] },
  heroMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroMetaText: { color: '#E8F7E6', fontFamily: FONTS.semibold, fontSize: 12, fontVariant: ['tabular-nums'] },
  heroMetaSep: { color: 'rgba(255,255,255,0.45)' },
  body: { paddingHorizontal: 18, paddingTop: 8, gap: 16 },
  centeredSection: { alignItems: 'center', gap: 10 },
  sectionTitle: { fontFamily: FONTS.bold, fontSize: 16 },
  bigPct: { fontFamily: FONTS.bold, fontSize: 32, fontVariant: ['tabular-nums'] },
  treeMeterPill: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    borderRadius: RADII.pill,
    borderWidth: 1,
    padding: 4,
  },
  meterSlot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  caption: { fontFamily: FONTS.medium, fontSize: 12 },
  streakCard: { alignItems: 'center', gap: 8 },
  streakHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  smallInfoBtn: { padding: 4 },
  streakBig: { fontFamily: FONTS.bold, fontSize: 28, fontVariant: ['tabular-nums'] },
  freezeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: BRAND.amber,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  freezeChipText: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 11 },
  impactSummaryCard: { padding: 0, overflow: 'hidden' },
  impactTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, gap: 12 },
  impactMetricsCol: { alignItems: 'flex-end', flex: 1 },
  impactVal: { fontFamily: FONTS.bold, fontSize: 18, fontVariant: ['tabular-nums'] },
  shareFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderTopWidth: 1,
    paddingVertical: 12,
  },
  shareFooterText: { fontFamily: FONTS.bold, fontSize: 13 },
  batchHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  allocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  allocIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  allocTitle: { fontFamily: FONTS.bold, fontSize: 14 },
  allocSub: { fontFamily: FONTS.regular, fontSize: 12, marginTop: 2 },
  sponsorCredit: { fontFamily: FONTS.bold, fontSize: 11, marginTop: 2 },
  historyGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  historyTile: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 6,
  },
  historyDay: { fontFamily: FONTS.bold, fontSize: 11 },
  monthsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  monthChip: {
    width: '22.5%',
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 8,
    alignItems: 'center',
  },
  monthText: { fontFamily: FONTS.bold, fontSize: 11 },
  monthCount: { fontFamily: FONTS.semibold, fontSize: 12, fontVariant: ['tabular-nums'], marginTop: 2 },
  yearRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 12 },
  yearLabel: { fontFamily: FONTS.bold, fontSize: 16, fontVariant: ['tabular-nums'] },
  yearCountRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  yearCount: { fontFamily: FONTS.bold, fontSize: 16, fontVariant: ['tabular-nums'] },
  ctaBanner: { position: 'relative', borderRadius: RADII.hero, overflow: 'hidden' },
  ctaOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(10, 61, 28, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 14,
  },
  ctaBannerTitle: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 17, textAlign: 'center' },
  ctaMiniPill: { backgroundColor: BRAND.primary, paddingHorizontal: 18, paddingVertical: 8, borderRadius: RADII.pill },
  ctaMiniPillText: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 12, letterSpacing: 0.4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(10, 24, 15, 0.55)', justifyContent: 'flex-end' },
  batchSheet: { borderTopLeftRadius: RADII.hero, borderTopRightRadius: RADII.hero, padding: 20, gap: 12 },
  batchSheetHeader: { flexDirection: 'row', alignItems: 'center' },
  batchSheetTitle: { fontFamily: FONTS.bold, fontSize: 19 },
  closeBtn: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  batchGrid: { borderRadius: 14, padding: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  batchField: { width: '46%' },
  batchFieldLbl: { fontFamily: FONTS.medium, fontSize: 11 },
  batchFieldVal: { fontFamily: FONTS.bold, fontSize: 13, marginTop: 2, fontVariant: ['tabular-nums'] },
  polygonCode: { fontFamily: FONTS.regular, fontSize: 10, fontVariant: ['tabular-nums'] },
  modalBackdropCenter: {
    flex: 1,
    backgroundColor: 'rgba(10, 24, 15, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  shareCard: { width: '100%', maxWidth: 350, borderRadius: RADII.hero, borderWidth: 1, padding: 22, alignItems: 'center', gap: 10 },
  shareCardTitle: { fontFamily: FONTS.bold, fontSize: 16, textAlign: 'center', marginVertical: 4 },
  shareMetricRow: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1 },
  shareMetricVal: { fontFamily: FONTS.bold, fontSize: 15, fontVariant: ['tabular-nums'] },
});
