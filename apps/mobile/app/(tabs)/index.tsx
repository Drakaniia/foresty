// Home Dashboard Tab — Philippines Vector Map & Active Sites Feed, 7-day Streak Banner, Floating Site Card, Settings Drawer.
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PhilippinesMap } from '../../src/components/PhilippinesMap';
import { Card, PillButton, SegmentedToggle, SiteArtworkBanner } from '../../src/components/Primitives';
import { SettingsDrawer } from '../../src/components/SettingsDrawer';
import { PLANTING_SITES, type PlantingSite } from '../../src/data/seedData';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, MIN_TOUCH, RADII, getPalette } from '../../src/theme/tokens';

const WEEK_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function HomeScreen() {
  const router = useRouter();
  const theme = useForestyStore((s) => s.theme);
  const homeView = useForestyStore((s) => s.homeView);
  const setHomeView = useForestyStore((s) => s.setHomeView);
  const showStreakBanner = useForestyStore((s) => s.showStreakBanner);
  const selectedSiteId = useForestyStore((s) => s.selectedSiteId);
  const setSelectedSiteId = useForestyStore((s) => s.setSelectedSiteId);
  const stats = useForestyStore((s) => s.stats);
  const allocations = useForestyStore((s) => s.allocations);
  const palette = getPalette(theme);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailSite, setDetailSite] = useState<PlantingSite | null>(null);

  const plantedBySite = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const a of allocations) {
      counts[a.siteId] = (counts[a.siteId] ?? 0) + a.treeCount;
    }
    return counts;
  }, [allocations]);

  const selectedSite = PLANTING_SITES.find((s) => s.id === selectedSiteId) ?? PLANTING_SITES[0];
  const daysCompleted = Math.min(7, stats.currentStreakDays);
  const daysLeft = Math.max(0, 7 - daysCompleted);

  const renderStreakBanner = () => {
    if (!showStreakBanner) return null;
    return (
      <View
        style={[
          styles.streakBanner,
          { backgroundColor: palette.bgElevated, borderColor: palette.borderSubtle, shadowColor: palette.shadow },
        ]}
      >
        <View style={styles.streakTopRow}>
          <Text style={[styles.streakHeadline, { color: palette.textPrimary }]} numberOfLines={1}>
            {daysLeft === 0
              ? '7-day streak reward unlocked!'
              : `Just ${daysLeft} more day${daysLeft === 1 ? '' : 's'} to unlock your streak reward!`}
          </Text>
          {stats.streakFreezesAvailable > 0 && (
            <View style={styles.freezePill}>
              <Ionicons name="snow" size={11} color="#FFFFFF" />
              <Text style={styles.freezePillText}>{stats.streakFreezesAvailable}</Text>
            </View>
          )}
        </View>
        <View style={styles.weekRow}>
          {WEEK_LETTERS.map((letter, idx) => {
            const done = idx < daysCompleted;
            const isNext = idx === daysCompleted;
            return (
              <View key={idx} style={styles.dayCol}>
                <View
                  style={[
                    styles.dayDot,
                    {
                      backgroundColor: done ? BRAND.primary : isNext ? '#FFF3E5' : palette.bgSurface,
                      borderColor: done ? BRAND.primary : isNext ? BRAND.amber : palette.borderSubtle,
                    },
                  ]}
                >
                  <Ionicons
                    name={done ? 'leaf' : 'leaf-outline'}
                    size={13}
                    color={done ? '#FFFFFF' : isNext ? BRAND.amber : palette.textInactive}
                  />
                </View>
                <Text style={[styles.dayLetter, { color: done ? BRAND.primary : palette.textSecondary }]}>
                  {letter}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.bgCanvas }]}>
      {homeView === 'map' ? (
        <View style={styles.mapShell}>
          <PhilippinesMap
            sites={PLANTING_SITES}
            selectedSiteId={selectedSite.id}
            onSelectSite={setSelectedSiteId}
            plantedBySite={plantedBySite}
            palette={palette}
          />

          {/* Floating top overlay: Streak banner + Hamburger menu + Map/Feed pill */}
          <SafeAreaView style={styles.topOverlay} edges={['top']} pointerEvents="box-none">
            <View style={styles.topBarRow} pointerEvents="box-none">
              <View style={{ flex: 1 }}>{renderStreakBanner()}</View>
              <Pressable
                onPress={() => setDrawerOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="Open settings menu"
                style={[styles.menuBtn, { backgroundColor: palette.bgElevated, shadowColor: palette.shadow }]}
              >
                <Ionicons name="menu" size={22} color={palette.textPrimary} />
              </Pressable>
            </View>
            <View style={styles.viewSwitchWrap} pointerEvents="box-none">
              <View style={{ width: 170 }}>
                <SegmentedToggle
                  compact
                  value={homeView}
                  onChange={setHomeView}
                  palette={palette}
                  options={[
                    { value: 'map', label: 'Map', icon: 'location' },
                    { value: 'feed', label: 'Feed', icon: 'list' },
                  ]}
                />
              </View>
            </View>
          </SafeAreaView>

          {/* Floating Bottom Selected Site Card (matching Dashboard Screen.png — no nested buttons) */}
          <View style={styles.floatingCardWrap} pointerEvents="box-none">
            <Card palette={palette} style={styles.floatingCard}>
              <Pressable
                onPress={() => setDetailSite(selectedSite)}
                accessibilityRole="button"
                accessibilityLabel={`Inspect ${selectedSite.name} reforestation details`}
                style={styles.floatingCardTopTap}
              >
                <SiteArtworkBanner slug={selectedSite.slug} width={96} height={96} />
                <View style={styles.floatingCardBody}>
                  <View style={styles.partnerTagRow}>
                    <Ionicons name="checkmark-circle" size={13} color={BRAND.primary} />
                    <Text style={[styles.partnerTag, { color: BRAND.primary }]} numberOfLines={1}>
                      {selectedSite.partner.name}
                    </Text>
                  </View>
                  <Text style={[styles.siteHeadline, { color: palette.textPrimary }]} numberOfLines={2}>
                    {selectedSite.headline}
                  </Text>
                  <Text style={[styles.siteMeta, { color: palette.textSecondary }]}>
                    {selectedSite.name} • {plantedBySite[selectedSite.id] ?? 0} of your trees
                  </Text>
                </View>
              </Pressable>
              <View style={styles.cardActionRow}>
                <Pressable
                  onPress={() => setDetailSite(selectedSite)}
                  accessibilityRole="button"
                  style={[styles.detailsMiniPill, { borderColor: palette.borderSubtle, backgroundColor: palette.bgSurface }]}
                >
                  <Text style={[styles.detailsMiniText, { color: palette.textPrimary }]}>SITE INFO</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/(tabs)/game')}
                  accessibilityRole="button"
                  style={[styles.startPlantingPill, { flex: 1, justifyContent: 'center' }]}
                >
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                  <Text style={styles.startPlantingText}>START PLANTING</Text>
                </Pressable>
              </View>
            </Card>
          </View>
        </View>
      ) : (
        <SafeAreaView style={{ flex: 1, backgroundColor: palette.bgCanvas }} edges={['top']}>
          <View style={styles.feedHeader}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.feedTitle, { color: palette.textPrimary }]}>Philippine Planting Sites</Text>
              <Text style={[styles.feedSub, { color: palette.textSecondary }]}>
                Verified NGO reforestation batches across the archipelago
              </Text>
            </View>
            <Pressable
              onPress={() => setDrawerOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Open settings menu"
              style={[styles.menuBtn, { backgroundColor: palette.bgSurface }]}
            >
              <Ionicons name="menu" size={22} color={palette.textPrimary} />
            </Pressable>
          </View>

          <View style={{ paddingHorizontal: 16, marginBottom: 10 }}>
            <SegmentedToggle
              compact
              value={homeView}
              onChange={setHomeView}
              palette={palette}
              options={[
                { value: 'map', label: 'Map', icon: 'location' },
                { value: 'feed', label: 'Feed', icon: 'list' },
              ]}
            />
          </View>

          <ScrollView contentContainerStyle={styles.feedScroll} showsVerticalScrollIndicator={false}>
            {renderStreakBanner()}
            {PLANTING_SITES.map((site) => {
              const pct = Math.min(100, Math.round((site.batch.plantedTrees / site.batch.targetTrees) * 100));
              return (
                <Card key={site.id} palette={palette} style={styles.feedCard}>
                  <Pressable
                    onPress={() => setDetailSite(site)}
                    accessibilityRole="button"
                    accessibilityLabel={`Inspect ${site.name} details`}
                    style={styles.feedCardTop}
                  >
                    <SiteArtworkBanner slug={site.slug} width={96} height={88} />
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={styles.partnerTagRow}>
                        <Ionicons name="checkmark-circle" size={14} color={BRAND.primary} />
                        <Text style={[styles.partnerTag, { color: BRAND.primary }]} numberOfLines={1}>
                          {site.partner.name}
                        </Text>
                      </View>
                      <Text style={[styles.siteHeadline, { color: palette.textPrimary }]}>{site.name}</Text>
                      <Text style={[styles.siteMeta, { color: palette.textSecondary }]}>
                        {site.region} • Survival {site.batch.survivalRatePct}%
                      </Text>
                      <Text style={[styles.speciesText, { color: palette.textSecondary }]} numberOfLines={1}>
                        Native: {site.species.join(', ')}
                      </Text>
                    </View>
                  </Pressable>

                  <View style={styles.progressMetaRow}>
                    <Text style={[styles.progressMetaText, { color: palette.textSecondary }]}>
                      Batch {site.batch.batchCode} • {site.batch.plantedTrees.toLocaleString()} /{' '}
                      {site.batch.targetTrees.toLocaleString()} trees
                    </Text>
                    <Text style={[styles.progressPct, { color: BRAND.primary }]}>{pct}%</Text>
                  </View>
                  <View style={[styles.progressBar, { backgroundColor: palette.bgSurface }]}>
                    <View style={[styles.progressBarFill, { width: `${pct}%` }]} />
                  </View>

                  <View style={styles.feedBtnRow}>
                    <PillButton
                      label="PLAY TO PLANT"
                      onPress={() => {
                        setSelectedSiteId(site.id);
                        router.push('/(tabs)/game');
                      }}
                      palette={palette}
                      style={{ flex: 1, minHeight: 42 }}
                    />
                    <PillButton
                      label="GIFT ₱50"
                      variant="secondary"
                      onPress={() => router.push('/gift/allocate')}
                      palette={palette}
                      style={{ minHeight: 42, paddingHorizontal: 16 }}
                    />
                  </View>
                </Card>
              );
            })}
          </ScrollView>
        </SafeAreaView>
      )}

      {/* Site & Verified Batch Detail Modal */}
      <Modal
        visible={Boolean(detailSite)}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailSite(null)}
      >
        {detailSite && (
          <View style={styles.modalOverlay}>
            <View style={[styles.detailSheet, { backgroundColor: palette.bgElevated }]}>
              <View style={styles.detailHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.detailTitle, { color: palette.textPrimary }]}>{detailSite.name}</Text>
                  <Text style={[styles.detailRegion, { color: palette.textSecondary }]}>
                    {detailSite.region} • {detailSite.batch.gpsLabel}
                  </Text>
                </View>
                <Pressable onPress={() => setDetailSite(null)} style={styles.closeIconBtn}>
                  <Ionicons name="close" size={22} color={palette.textPrimary} />
                </Pressable>
              </View>

              <SiteArtworkBanner slug={detailSite.slug} width="100%" height={124} />

              <View style={[styles.verifiedBox, { backgroundColor: palette.mintTint }]}>
                <Ionicons name="shield-checkmark" size={18} color={BRAND.primary} />
                <Text style={[styles.verifiedText, { color: palette.textPrimary }]}>
                  Verified Partner: {detailSite.partner.name} • Batch {detailSite.batch.batchCode} ({detailSite.batch.status.toUpperCase()})
                </Text>
              </View>

              <Text style={[styles.detailDesc, { color: palette.textSecondary }]}>{detailSite.description}</Text>

              <View style={styles.statsStrip}>
                <View style={[styles.statTile, { backgroundColor: palette.bgSurface }]}>
                  <Text style={[styles.statVal, { color: BRAND.primary }]}>{detailSite.batch.survivalRatePct}%</Text>
                  <Text style={[styles.statLbl, { color: palette.textSecondary }]}>Survival</Text>
                </View>
                <View style={[styles.statTile, { backgroundColor: palette.bgSurface }]}>
                  <Text style={[styles.statVal, { color: palette.textPrimary }]}>
                    {detailSite.batch.plantedTrees.toLocaleString()}
                  </Text>
                  <Text style={[styles.statLbl, { color: palette.textSecondary }]}>Batch Trees</Text>
                </View>
                <View style={[styles.statTile, { backgroundColor: palette.bgSurface }]}>
                  <Text style={[styles.statVal, { color: BRAND.amber }]}>₱{detailSite.costPerTreePhp}</Text>
                  <Text style={[styles.statLbl, { color: palette.textSecondary }]}>Per Tree</Text>
                </View>
              </View>

              <Text style={[styles.speciesHeader, { color: palette.textPrimary }]}>Native Species Planted</Text>
              <View style={styles.speciesWrap}>
                {detailSite.species.map((sp) => (
                  <View key={sp} style={[styles.speciesChip, { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle }]}>
                    <Text style={[styles.speciesChipText, { color: palette.textPrimary }]}>{sp}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.feedBtnRow}>
                <PillButton
                  label="START QUIZ"
                  onPress={() => {
                    setDetailSite(null);
                    router.push('/(tabs)/game');
                  }}
                  palette={palette}
                  style={{ flex: 1 }}
                />
                <PillButton
                  label="GIFT TREES"
                  variant="secondary"
                  onPress={() => {
                    setDetailSite(null);
                    router.push('/gift/allocate');
                  }}
                  palette={palette}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          </View>
        )}
      </Modal>

      <SettingsDrawer visible={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  mapShell: { flex: 1, position: 'relative' },
  topOverlay: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 14, paddingTop: 8, gap: 10 },
  topBarRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  viewSwitchWrap: { alignItems: 'flex-start' },
  menuBtn: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  streakBanner: {
    borderRadius: RADII.card,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  streakTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  streakHeadline: { fontFamily: FONTS.bold, fontSize: 12, flex: 1 },
  freezePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: BRAND.amber,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  freezePillText: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 10, fontVariant: ['tabular-nums'] },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { alignItems: 'center', gap: 2 },
  dayDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayLetter: { fontFamily: FONTS.bold, fontSize: 10 },
  floatingCardWrap: { position: 'absolute', left: 14, right: 14, bottom: 14 },
  floatingCard: { gap: 10, padding: 12 },
  floatingCardTopTap: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  floatingCardBody: { flex: 1, gap: 3 },
  partnerTagRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  partnerTag: { fontFamily: FONTS.bold, fontSize: 11, flex: 1 },
  siteHeadline: { fontFamily: FONTS.bold, fontSize: 14, lineHeight: 19 },
  siteMeta: { fontFamily: FONTS.medium, fontSize: 12 },
  cardActionRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  detailsMiniPill: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  detailsMiniText: { fontFamily: FONTS.bold, fontSize: 11, letterSpacing: 0.4 },
  startPlantingPill: {
    backgroundColor: BRAND.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  startPlantingText: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 11, letterSpacing: 0.4 },
  feedHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, gap: 10 },
  feedTitle: { fontFamily: FONTS.bold, fontSize: 21 },
  feedSub: { fontFamily: FONTS.regular, fontSize: 12, marginTop: 2 },
  feedScroll: { paddingHorizontal: 16, paddingBottom: 24, gap: 14 },
  feedCard: { gap: 12 },
  feedCardTop: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  speciesText: { fontFamily: FONTS.regular, fontSize: 12 },
  progressMetaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressMetaText: { fontFamily: FONTS.medium, fontSize: 12, fontVariant: ['tabular-nums'] },
  progressPct: { fontFamily: FONTS.bold, fontSize: 12, fontVariant: ['tabular-nums'] },
  progressBar: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: BRAND.primary, borderRadius: 4 },
  feedBtnRow: { flexDirection: 'row', gap: 10 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(10, 24, 15, 0.55)', justifyContent: 'flex-end' },
  detailSheet: {
    borderTopLeftRadius: RADII.hero,
    borderTopRightRadius: RADII.hero,
    padding: 20,
    gap: 12,
  },
  detailHeader: { flexDirection: 'row', alignItems: 'center' },
  detailTitle: { fontFamily: FONTS.bold, fontSize: 20 },
  detailRegion: { fontFamily: FONTS.medium, fontSize: 12, marginTop: 2 },
  closeIconBtn: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  verifiedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
  },
  verifiedText: { flex: 1, fontFamily: FONTS.semibold, fontSize: 12 },
  detailDesc: { fontFamily: FONTS.regular, fontSize: 14, lineHeight: 20 },
  statsStrip: { flexDirection: 'row', gap: 10 },
  statTile: { flex: 1, borderRadius: 12, padding: 10, alignItems: 'center' },
  statVal: { fontFamily: FONTS.bold, fontSize: 16, fontVariant: ['tabular-nums'] },
  statLbl: { fontFamily: FONTS.medium, fontSize: 11, marginTop: 2 },
  speciesHeader: { fontFamily: FONTS.bold, fontSize: 13 },
  speciesWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  speciesChip: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 5 },
  speciesChipText: { fontFamily: FONTS.medium, fontSize: 12 },
});
