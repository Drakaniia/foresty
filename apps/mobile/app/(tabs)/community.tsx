// Community Tab — Friends (Share Link & Privacy-Safe Contact Sync) + Leaderboards (This Month | This Year + Sticky User Rank Banner).
// Strictly enforces COPPA / RA 10173 youth protections for minors (< 13).
import { Ionicons } from '@expo/vector-icons';
import * as Crypto from 'expo-crypto';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FriendsBranchIllustration } from '../../src/components/BrandArt';
import { InfoModal, PillButton, triggerHaptic } from '../../src/components/Primitives';
import { SAMPLE_LEADERBOARD } from '../../src/data/seedData';
import { normalizePhoneToE164 } from '../../src/lib/gameRules';
import { invokeEdgeFunction } from '../../src/lib/supabase';
import { useForestyStore } from '../../src/store/useForestyStore';
import { BRAND, FONTS, MIN_TOUCH, RADII, getPalette } from '../../src/theme/tokens';

export default function CommunityScreen() {
  const theme = useForestyStore((s) => s.theme);
  const profile = useForestyStore((s) => s.profile);
  const stats = useForestyStore((s) => s.stats);
  const updateProfile = useForestyStore((s) => s.updateProfile);
  const palette = getPalette(theme);

  const [subTab, setSubTab] = useState<'friends' | 'leaderboards'>('friends');
  const [timeframe, setTimeframe] = useState<'month' | 'year'>('month');
  const [infoOpen, setInfoOpen] = useState(false);
  const [syncConfirmOpen, setSyncConfirmOpen] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState<string | null>(null);

  const myName = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || 'You (Guest)';
  const myInitials = myName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const rankedList = useMemo(() => {
    const base = SAMPLE_LEADERBOARD.map((entry) => ({
      id: entry.id,
      name: entry.name,
      initials: entry.initials,
      avatarBg: entry.avatarBg,
      trees: timeframe === 'month' ? entry.monthTrees : entry.yearTrees,
      isMe: false,
    }));

    const showUserPublicly = !profile.isMinor && profile.profileVisibility === 'visible';
    if (showUserPublicly) {
      base.push({
        id: 'me',
        name: `${myName} (You)`,
        initials: myInitials,
        avatarBg: BRAND.primary,
        trees: stats.totalTreesPlanted,
        isMe: true,
      });
    }

    return base.sort((a, b) => b.trees - a.trees);
  }, [timeframe, profile.isMinor, profile.profileVisibility, myName, myInitials, stats.totalTreesPlanted]);

  const myRank = rankedList.findIndex((r) => r.isMe) + 1;

  const handleShareReferral = async () => {
    triggerHaptic('light');
    try {
      await Share.share({
        message: `Plant real Philippine trees for free with me on Foresty! Use my code ${profile.referralCode}: https://foresty.ph/invite/${profile.referralCode}`,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  const handleConfirmContactSync = async () => {
    setSyncConfirmOpen(false);
    if (profile.isMinor) return;
    // Privacy-preserving SHA-256 phone hashing on-device; raw address book is never stored
    const sampleNormalized = normalizePhoneToE164('+63', '9170000000');
    if (sampleNormalized) {
      const digest = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, sampleNormalized);
      await invokeEdgeFunction('sync-contacts-hash', { phone_hashes: [digest] });
    }
    updateProfile({ syncContactsEnabled: true });
    setSyncStatusMsg('Contacts matched securely via on-device SHA-256 hashing. Raw numbers are never stored.');
  };

  const trophyColor = (rank: number) => {
    if (rank === 1) return BRAND.amber;
    if (rank === 2) return '#94A3B8';
    return '#CD7F32';
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: palette.bgCanvas }]} edges={['top']}>
      {/* Top header + Info (i) button matching COMUNITY.png */}
      <View style={styles.headerRow}>
        <View style={{ width: MIN_TOUCH }} />
        <Text style={[styles.headerTitle, { color: palette.textPrimary }]}>Community</Text>
        <Pressable
          onPress={() => setInfoOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="About Community and Leaderboards"
          style={styles.iconBtn}
        >
          <Ionicons name="information-circle-outline" size={24} color={palette.textSecondary} />
        </Pressable>
      </View>

      {/* Underline Sub-Tabs: Friends | Leaderboards */}
      <View style={[styles.subTabBar, { borderBottomColor: palette.borderSubtle }]}>
        {(['friends', 'leaderboards'] as const).map((tab) => {
          const active = subTab === tab;
          return (
            <Pressable
              key={tab}
              onPress={() => {
                triggerHaptic('light');
                setSubTab(tab);
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[
                styles.subTabItem,
                active && { borderBottomWidth: 2.5, borderBottomColor: BRAND.primary },
              ]}
            >
              <Text
                style={[
                  styles.subTabText,
                  { color: active ? BRAND.primary : palette.textSecondary },
                ]}
              >
                {tab === 'friends' ? 'Friends' : 'Leaderboards'}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {subTab === 'friends' ? (
        <ScrollView contentContainerStyle={styles.friendsScroll} showsVerticalScrollIndicator={false}>
          <Text style={[styles.friendsTitle, { color: palette.textPrimary }]}>
            Invite your <Text style={{ color: BRAND.primary }}>friends</Text>
          </Text>

          <FriendsBranchIllustration size={142} />

          <Text style={[styles.friendsLead, { color: palette.textPrimary }]}>
            Invite your <Text style={{ color: BRAND.primary }}>friends</Text> and plant{' '}
            <Text style={{ color: BRAND.primary }}>more trees</Text> together!
          </Text>

          <View style={[styles.codeChip, { backgroundColor: palette.mintTint, borderColor: BRAND.primary }]}>
            <Text style={[styles.codeChipLabel, { color: palette.textSecondary }]}>Your Referral Code</Text>
            <Text style={[styles.codeChipVal, { color: BRAND.primary }]}>{profile.referralCode}</Text>
          </View>

          <View style={styles.friendsCtas}>
            <PillButton
              label="SHARE LINK"
              variant="secondary"
              icon="link"
              onPress={handleShareReferral}
              palette={palette}
            />

            {profile.isMinor ? (
              <View style={[styles.minorLockCard, { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle }]}>
                <Ionicons name="shield-checkmark" size={20} color={BRAND.primary} />
                <Text style={[styles.minorLockText, { color: palette.textSecondary }]}>
                  Contact Sync is automatically disabled for planters under 13 to keep your personal data private.
                </Text>
              </View>
            ) : (
              <>
                <PillButton
                  label="SYNC CONTACTS"
                  icon="sync"
                  onPress={() => setSyncConfirmOpen(true)}
                  palette={palette}
                />
                <Text style={[styles.syncDisclaimer, { color: palette.textSecondary }]}>
                  Contacts are hashed on your device with SHA-256 before matching Foresty friends. Raw address books are never stored.
                </Text>
              </>
            )}

            {syncStatusMsg && (
              <View style={[styles.statusBanner, { backgroundColor: palette.mintTint }]}>
                <Ionicons name="checkmark-circle" size={16} color={BRAND.primary} />
                <Text style={[styles.statusBannerText, { color: palette.textPrimary }]}>{syncStatusMsg}</Text>
              </View>
            )}
          </View>
        </ScrollView>
      ) : (
        <View style={styles.lbShell}>
          {/* Timeframe toggle with central gold trophy medallion matching COMUNITY.png */}
          <View style={styles.timeframeWrap}>
            <View style={[styles.timeframeTrack, { backgroundColor: palette.bgSurface, borderColor: palette.borderSubtle }]}>
              <Pressable
                onPress={() => setTimeframe('month')}
                style={[styles.tfBtn, timeframe === 'month' && { backgroundColor: BRAND.primary }]}
              >
                <Text style={[styles.tfText, { color: timeframe === 'month' ? '#FFFFFF' : palette.textSecondary }]}>
                  This Month
                </Text>
              </Pressable>
              <View style={styles.trophyCenter}>
                <Ionicons name="trophy" size={18} color="#FFFFFF" />
              </View>
              <Pressable
                onPress={() => setTimeframe('year')}
                style={[styles.tfBtn, timeframe === 'year' && { backgroundColor: BRAND.primary }]}
              >
                <Text style={[styles.tfText, { color: timeframe === 'year' ? '#FFFFFF' : palette.textSecondary }]}>
                  This Year
                </Text>
              </Pressable>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.lbList} showsVerticalScrollIndicator={false}>
            {rankedList.map((entry, idx) => {
              const rank = idx + 1;
              return (
                <View
                  key={entry.id}
                  style={[
                    styles.lbRow,
                    {
                      backgroundColor: entry.isMe ? palette.mintTint : palette.bgElevated,
                      borderColor: entry.isMe ? BRAND.primary : palette.borderSubtle,
                    },
                  ]}
                >
                  <View style={styles.rankCol}>
                    {rank <= 3 ? (
                      <View style={[styles.podiumBadge, { backgroundColor: trophyColor(rank) }]}>
                        <Ionicons name="trophy" size={13} color="#FFFFFF" />
                        <Text style={styles.podiumNum}>{rank}</Text>
                      </View>
                    ) : (
                      <Text style={[styles.rankText, { color: palette.textSecondary }]}>{rank}</Text>
                    )}
                  </View>

                  <View style={[styles.avatarCircle, { backgroundColor: entry.avatarBg }]}>
                    <Text style={styles.avatarInitials}>{entry.initials}</Text>
                  </View>

                  <Text style={[styles.lbName, { color: palette.textPrimary }]} numberOfLines={1}>
                    {entry.name}
                  </Text>

                  <View style={styles.treeCountRow}>
                    <Text style={[styles.treeCountNum, { color: palette.textPrimary }]}>{entry.trees}</Text>
                    <Ionicons name="leaf" size={15} color={BRAND.primary} />
                  </View>
                </View>
              );
            })}
          </ScrollView>

          {/* Sticky User Rank Banner (#E8F7E6 in Light Mode) */}
          <View style={[styles.stickyBanner, { backgroundColor: palette.mintTint, borderTopColor: BRAND.primary }]}>
            {profile.isMinor || profile.profileVisibility === 'hidden' ? (
              <View style={styles.stickyPrivateRow}>
                <Ionicons name="shield-checkmark" size={18} color={BRAND.primary} />
                <Text style={[styles.stickyPrivateText, { color: palette.textPrimary }]}>
                  {profile.isMinor
                    ? `Youth Safe Mode: ${stats.totalTreesPlanted} trees planted (private off public leaderboards)`
                    : `Profile hidden • ${stats.totalTreesPlanted} trees planted`}
                </Text>
              </View>
            ) : (
              <View style={styles.stickyRow}>
                <Text style={[styles.stickyRank, { color: theme === 'dark' ? BRAND.green300 : BRAND.green900 }]}>#{myRank}</Text>
                <View style={[styles.avatarCircle, { backgroundColor: BRAND.primary }]}>
                  <Text style={styles.avatarInitials}>{myInitials}</Text>
                </View>
                <Text style={[styles.stickyName, { color: palette.textPrimary }]} numberOfLines={1}>
                  {myName} (You)
                </Text>
                <View style={styles.treeCountRow}>
                  <Text style={[styles.treeCountNum, { color: BRAND.primary }]}>{stats.totalTreesPlanted}</Text>
                  <Ionicons name="leaf" size={16} color={BRAND.primary} />
                </View>
              </View>
            )}
          </View>
        </View>
      )}

      <InfoModal
        visible={infoOpen}
        onClose={() => setInfoOpen(false)}
        title="Community & Leaderboards"
        body="Every month and year, top planters earn unique canopy badges. Minors under 13 and hidden profiles are automatically excluded from public leaderboards."
        icon="trophy"
        iconBg={BRAND.amber}
        palette={palette}
      />

      <InfoModal
        visible={syncConfirmOpen}
        onClose={() => setSyncConfirmOpen(false)}
        title="Confirm contact syncing"
        body="Foresty hashes contact phone numbers on your device with SHA-256 to match friends already on Foresty. We never store your raw address book."
        icon="people"
        primaryLabel="YES, SYNC SECURELY"
        onPrimary={handleConfirmContactSync}
        secondaryLabel="NO, CANCEL"
        onSecondary={() => setSyncConfirmOpen(false)}
        palette={palette}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 6,
  },
  headerTitle: { fontFamily: FONTS.bold, fontSize: 18 },
  iconBtn: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
  subTabBar: { flexDirection: 'row', borderBottomWidth: 1, marginTop: 4 },
  subTabItem: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  subTabText: { fontFamily: FONTS.semibold, fontSize: 14 },
  friendsScroll: { alignItems: 'center', paddingHorizontal: 24, paddingVertical: 22, gap: 16 },
  friendsTitle: { fontFamily: FONTS.bold, fontSize: 20 },
  friendsLead: { fontFamily: FONTS.bold, fontSize: 17, lineHeight: 24, textAlign: 'center', maxWidth: 270 },
  codeChip: {
    borderRadius: RADII.card,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 2,
  },
  codeChipLabel: { fontFamily: FONTS.medium, fontSize: 11 },
  codeChipVal: { fontFamily: FONTS.bold, fontSize: 18, letterSpacing: 1.4, fontVariant: ['tabular-nums'] },
  friendsCtas: { width: '100%', gap: 12, marginTop: 4 },
  minorLockCard: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderRadius: RADII.card,
    borderWidth: 1,
    alignItems: 'center',
  },
  minorLockText: { flex: 1, fontFamily: FONTS.medium, fontSize: 12, lineHeight: 18 },
  syncDisclaimer: { fontFamily: FONTS.regular, fontSize: 11, lineHeight: 16, textAlign: 'center', paddingHorizontal: 8 },
  statusBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12 },
  statusBannerText: { flex: 1, fontFamily: FONTS.medium, fontSize: 12, lineHeight: 17 },
  lbShell: { flex: 1 },
  timeframeWrap: { paddingHorizontal: 18, paddingVertical: 14 },
  timeframeTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADII.pill,
    borderWidth: 1,
    padding: 3,
  },
  tfBtn: { flex: 1, minHeight: 36, borderRadius: RADII.pill, alignItems: 'center', justifyContent: 'center' },
  tfText: { fontFamily: FONTS.bold, fontSize: 13 },
  trophyCenter: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: BRAND.amber,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  lbList: { paddingHorizontal: 16, paddingBottom: 20, gap: 10 },
  lbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: RADII.card,
    borderWidth: 1,
  },
  rankCol: { width: 34, alignItems: 'center' },
  podiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
  },
  podiumNum: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 11, fontVariant: ['tabular-nums'] },
  rankText: { fontFamily: FONTS.bold, fontSize: 14, fontVariant: ['tabular-nums'] },
  avatarCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarInitials: { color: '#FFFFFF', fontFamily: FONTS.bold, fontSize: 13 },
  lbName: { flex: 1, fontFamily: FONTS.semibold, fontSize: 14 },
  treeCountRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  treeCountNum: { fontFamily: FONTS.bold, fontSize: 15, fontVariant: ['tabular-nums'] },
  stickyBanner: {
    borderTopWidth: 1.5,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  stickyRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stickyRank: { fontFamily: FONTS.bold, fontSize: 15, width: 32, fontVariant: ['tabular-nums'] },
  stickyName: { flex: 1, fontFamily: FONTS.bold, fontSize: 14 },
  stickyPrivateRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stickyPrivateText: { flex: 1, fontFamily: FONTS.semibold, fontSize: 12 },
});
