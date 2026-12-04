// Single offline-first Zustand store with AsyncStorage persistence.
// shortcut: AsyncStorage instead of MMKV so Expo Go, iOS, Android, and Web run without C++ prebuild; swap storage adapter to MMKV when moving to Expo Dev Client.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { PLANTING_SITES, VALID_PROMO_CODES, type QuizCategoryId } from '../data/seedData';
import {
  WELCOME_STARTER_POINTS,
  calculateQuizOutcome,
  enforceMinorProfile,
  validateGiftAllocations,
  weeklyStreakFreezeQuota,
  type AdConsentStatus,
  type ProfileVisibility,
  type SubscriptionTier,
} from '../lib/gameRules';
import { invokeEdgeFunction } from '../lib/supabase';

export type ThemeMode = 'light' | 'dark';
export type HomeViewMode = 'map' | 'feed';
export type GenderIdentity = 'female' | 'male' | 'non_binary' | null;

export interface TreeAllocationRecord {
  id: string;
  siteId: string;
  batchCode: string;
  partnerName: string;
  source: 'welcome_seed' | 'quiz_pool' | 'gift_oneoff' | 'gift_monthly' | 'subscription' | 'sponsor_promo';
  treeCount: number;
  amountPhp: number;
  sponsorName?: string;
  createdAt: string;
}

export interface UserProfile {
  isGuest: boolean;
  firstName: string;
  lastName: string;
  email: string;
  phoneDial: string;
  phoneNumber: string;
  dob: string; // YYYY-MM-DD or ''
  isMinor: boolean;
  gender: GenderIdentity;
  avatarUri: string | null;
  adConsentStatus: AdConsentStatus;
  profileVisibility: ProfileVisibility;
  syncContactsEnabled: boolean;
  preferredSiteId: string;
  monthlyTreeGoal: number;
  referralCode: string;
  joinedLabel: string;
}

export interface UserStats {
  pointsBalance: number;
  xpBalance: number;
  dailyPointsEarned: number;
  dailyPointsDate: string | null;
  totalTreesPlanted: number;
  currentStreakDays: number;
  longestStreakDays: number;
  streakFreezesAvailable: number;
  lastActivityDate: string | null;
  subscriptionTier: SubscriptionTier;
  welcomeSeedClaimed: boolean;
  activityDates: string[]; // YYYY-MM-DD dates played/planted
}

export interface NotificationPrefs {
  enabled: boolean;
  hour: number; // 1..12
  minute: number; // 0..59
  period: 'AM' | 'PM';
  days: Record<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun', boolean>;
}

export interface PendingQuizSync {
  categoryId: QuizCategoryId;
  questionIds: string[];
  score: number;
  rewardedAdWatched: boolean;
  completedAt: string;
}

export interface ForestyState {
  hydrated: boolean;
  hasCompletedOnboarding: boolean;
  accountDeleted: boolean;
  theme: ThemeMode;
  homeView: HomeViewMode;
  showStreakBanner: boolean;
  selectedSiteId: string;
  profile: UserProfile;
  stats: UserStats;
  allocations: TreeAllocationRecord[];
  seenQuestionIds: string[];
  pendingQuizQueue: PendingQuizSync[];
  redeemedPromoCodes: string[];
  notifications: NotificationPrefs;
  friendCount: number;

  setHydrated: (v: boolean) => void;
  setTheme: (theme: ThemeMode) => void;
  setHomeView: (view: HomeViewMode) => void;
  setShowStreakBanner: (show: boolean) => void;
  setSelectedSiteId: (siteId: string) => void;

  claimWelcomeSeed: (siteId?: string) => void;
  completeOnboarding: (siteId: string, monthlyGoal: number) => void;
  setAdConsent: (status: 'accepted' | 'declined') => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  signInWithPhone: (phoneDial: string, phoneNumber: string) => void;
  signInSocial: (provider: 'apple' | 'google') => void;

  recordQuizCompletion: (input: {
    categoryId: QuizCategoryId;
    questionIds: string[];
    correctCount: number;
    totalQuestions: number;
    rewardedAdWatched: boolean;
  }) => ReturnType<typeof calculateQuizOutcome>;

  allocateGiftTrees: (
    frequency: 'oneoff' | 'monthly',
    targetTotal: number,
    splits: Record<string, number>,
  ) => { ok: boolean; error?: string; amountPhp?: number };

  selectSubscription: (tier: SubscriptionTier) => void;
  redeemPromoCode: (rawCode: string) => { ok: boolean; message: string };
  updateNotifications: (patch: Partial<NotificationPrefs>) => void;
  toggleNotificationDay: (day: keyof NotificationPrefs['days']) => void;
  logout: () => void;
  deleteAccountPermanently: () => void;
  resetAfterDeletion: () => void;
}

function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function makeCode(): string {
  return `FRST${Math.floor(1000 + Math.random() * 9000)}`;
}

function defaultProfile(): UserProfile {
  return {
    isGuest: true,
    firstName: '',
    lastName: '',
    email: '',
    phoneDial: '+63',
    phoneNumber: '',
    dob: '',
    isMinor: false,
    gender: null,
    avatarUri: null,
    adConsentStatus: 'unknown',
    profileVisibility: 'visible',
    syncContactsEnabled: false,
    preferredSiteId: PLANTING_SITES[0].id,
    monthlyTreeGoal: 3,
    referralCode: makeCode(),
    joinedLabel: 'Nov 2026',
  };
}

function defaultStats(): UserStats {
  return {
    pointsBalance: 0,
    xpBalance: 0,
    dailyPointsEarned: 0,
    dailyPointsDate: null,
    totalTreesPlanted: 0,
    currentStreakDays: 0,
    longestStreakDays: 0,
    streakFreezesAvailable: 1,
    lastActivityDate: null,
    subscriptionTier: 'seedling',
    welcomeSeedClaimed: false,
    activityDates: [],
  };
}

function defaultNotifications(): NotificationPrefs {
  return {
    enabled: true,
    hour: 7,
    minute: 30,
    period: 'AM',
    days: { Mon: true, Tue: true, Wed: true, Thu: true, Fri: true, Sat: true, Sun: true },
  };
}

function siteById(id: string) {
  return PLANTING_SITES.find((s) => s.id === id) ?? PLANTING_SITES[0];
}

export const useForestyStore = create<ForestyState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      hasCompletedOnboarding: false,
      accountDeleted: false,
      theme: 'light',
      homeView: 'map',
      showStreakBanner: true,
      selectedSiteId: PLANTING_SITES[1].id, // Bukidnon featured on Home just like prototype
      profile: defaultProfile(),
      stats: defaultStats(),
      allocations: [],
      seenQuestionIds: [],
      pendingQuizQueue: [],
      redeemedPromoCodes: [],
      notifications: defaultNotifications(),
      friendCount: 3,

      setHydrated: (hydrated) => set({ hydrated }),
      setTheme: (theme) => set({ theme }),
      setHomeView: (homeView) => set({ homeView }),
      setShowStreakBanner: (showStreakBanner) => set({ showStreakBanner }),
      setSelectedSiteId: (selectedSiteId) => set({ selectedSiteId }),

      claimWelcomeSeed: (siteId) => {
        const state = get();
        if (state.stats.welcomeSeedClaimed) return;
        const site = siteById(siteId ?? state.profile.preferredSiteId);
        const today = todayIsoDate();
        const alloc: TreeAllocationRecord = {
          id: `welcome-${Date.now()}`,
          siteId: site.id,
          batchCode: site.batch.batchCode,
          partnerName: site.partner.name,
          source: 'welcome_seed',
          treeCount: 1,
          amountPhp: 0,
          sponsorName: 'Foresty Youth Seed Pool PH',
          createdAt: new Date().toISOString(),
        };
        set({
          stats: {
            ...state.stats,
            welcomeSeedClaimed: true,
            pointsBalance: state.stats.pointsBalance + WELCOME_STARTER_POINTS,
            xpBalance: state.stats.xpBalance + WELCOME_STARTER_POINTS,
            totalTreesPlanted: state.stats.totalTreesPlanted + 1,
            currentStreakDays: Math.max(1, state.stats.currentStreakDays),
            longestStreakDays: Math.max(1, state.stats.longestStreakDays),
            lastActivityDate: today,
            activityDates: Array.from(new Set([...state.stats.activityDates, today])),
          },
          allocations: [alloc, ...state.allocations],
        });
      },

      completeOnboarding: (siteId, monthlyGoal) => {
        const state = get();
        const safeGoal = Math.max(1, Math.min(100, Math.round(monthlyGoal)));
        set({
          hasCompletedOnboarding: true,
          accountDeleted: false,
          selectedSiteId: siteId,
          profile: { ...state.profile, preferredSiteId: siteId, monthlyTreeGoal: safeGoal },
        });
      },

      setAdConsent: (status) => {
        const state = get();
        const nextProfile = enforceMinorProfile({
          ...state.profile,
          adConsentStatus: state.profile.isMinor ? 'minor_restricted' : status,
        });
        set({ profile: nextProfile });
      },

      updateProfile: (patch) => {
        const state = get();
        const merged = enforceMinorProfile({ ...state.profile, ...patch });
        set({ profile: merged });
      },

      signInWithPhone: (phoneDial, phoneNumber) => {
        const state = get();
        set({
          accountDeleted: false,
          profile: {
            ...state.profile,
            isGuest: false,
            phoneDial,
            phoneNumber,
            firstName: state.profile.firstName || 'Planter',
          },
        });
      },

      signInSocial: (provider) => {
        const state = get();
        set({
          accountDeleted: false,
          profile: {
            ...state.profile,
            isGuest: false,
            firstName: state.profile.firstName || (provider === 'apple' ? 'Apple' : 'Google'),
            lastName: state.profile.lastName || 'Planter',
          },
        });
      },

      recordQuizCompletion: ({ categoryId, questionIds, correctCount, totalQuestions, rewardedAdWatched }) => {
        const state = get();
        const today = todayIsoDate();
        const outcome = calculateQuizOutcome({
          correctCount,
          totalQuestions,
          rewardedAdWatched,
          pointsBalance: state.stats.pointsBalance,
          dailyPointsEarned: state.stats.dailyPointsEarned,
          dailyPointsDate: state.stats.dailyPointsDate,
          currentStreakDays: state.stats.currentStreakDays,
          longestStreakDays: state.stats.longestStreakDays,
          streakFreezesAvailable: state.stats.streakFreezesAvailable,
          lastActivityDate: state.stats.lastActivityDate,
          subscriptionTier: state.stats.subscriptionTier,
          todayIso: today,
        });

        const nextAllocations = [...state.allocations];
        if (outcome.treesUnlocked > 0) {
          const site = siteById(state.profile.preferredSiteId);
          nextAllocations.unshift({
            id: `quiz-${Date.now()}`,
            siteId: site.id,
            batchCode: site.batch.batchCode,
            partnerName: site.partner.name,
            source: 'quiz_pool',
            treeCount: outcome.treesUnlocked,
            amountPhp: 0,
            sponsorName: 'Foresty Youth Seed Pool PH',
            createdAt: new Date().toISOString(),
          });
        }

        const pendingItem: PendingQuizSync = {
          categoryId,
          questionIds,
          score: correctCount,
          rewardedAdWatched,
          completedAt: new Date().toISOString(),
        };

        set({
          stats: {
            ...state.stats,
            pointsBalance: outcome.newPointsBalance,
            xpBalance: state.stats.xpBalance + outcome.treePointsAwarded + outcome.xpOverflow,
            dailyPointsEarned: outcome.newDailyPointsEarned,
            dailyPointsDate: today,
            totalTreesPlanted: state.stats.totalTreesPlanted + outcome.treesUnlocked,
            currentStreakDays: outcome.newStreakDays,
            longestStreakDays: outcome.newLongestStreakDays,
            streakFreezesAvailable: outcome.newStreakFreezesAvailable,
            lastActivityDate: today,
            activityDates: Array.from(new Set([...state.stats.activityDates, today])),
          },
          allocations: nextAllocations,
          seenQuestionIds: Array.from(new Set([...state.seenQuestionIds, ...questionIds])),
          pendingQuizQueue: [...state.pendingQuizQueue, pendingItem].slice(-25),
        });

        // Best-effort sync to Supabase Edge Function when online/configured and questions are present
        if (questionIds.length > 0) {
          void invokeEdgeFunction('submit-quiz-attempt', {
            category_id: categoryId,
            answers: questionIds.map((id) => ({ question_id: id, selected_index: 0 })),
            rewarded_ad_watched: rewardedAdWatched,
            site_id: state.profile.preferredSiteId,
          });
        }

        return outcome;
      },

      allocateGiftTrees: (frequency, targetTotal, splits) => {
        const validation = validateGiftAllocations(targetTotal, splits);
        if (!validation.valid) return { ok: false, error: validation.error };

        const state = get();
        const today = todayIsoDate();
        const nowIso = new Date().toISOString();
        const created: TreeAllocationRecord[] = validation.entries.map((entry, idx) => {
          const site = siteById(entry.siteId);
          return {
            id: `gift-${Date.now()}-${idx}`,
            siteId: site.id,
            batchCode: site.batch.batchCode,
            partnerName: site.partner.name,
            source: frequency === 'monthly' ? 'gift_monthly' : 'gift_oneoff',
            treeCount: entry.treeCount,
            amountPhp: entry.treeCount * site.costPerTreePhp,
            createdAt: nowIso,
          };
        });

        set({
          stats: {
            ...state.stats,
            totalTreesPlanted: state.stats.totalTreesPlanted + validation.totalTrees,
            activityDates: Array.from(new Set([...state.stats.activityDates, today])),
          },
          allocations: [...created, ...state.allocations],
        });

        // Fire Edge Function checkout intent when backend is configured
        void invokeEdgeFunction('create-tree-gift-checkout', {
          frequency,
          allocations: validation.entries.map((e) => ({ site_id: e.siteId, tree_count: e.treeCount })),
        });

        return { ok: true, amountPhp: validation.amountPhp };
      },

      selectSubscription: (tier) => {
        // shortcut: updates tier locally until RevenueCat SDK credentials & App Store/Play Billing products are provisioned
        const state = get();
        const freezes = weeklyStreakFreezeQuota(tier);
        const bonusTrees = tier === 'forest' && state.stats.subscriptionTier !== 'forest' ? 5 : 0;
        const nextAllocations = [...state.allocations];
        if (bonusTrees > 0) {
          const site = siteById(state.profile.preferredSiteId);
          nextAllocations.unshift({
            id: `sub-${Date.now()}`,
            siteId: site.id,
            batchCode: site.batch.batchCode,
            partnerName: site.partner.name,
            source: 'subscription',
            treeCount: bonusTrees,
            amountPhp: 0,
            createdAt: new Date().toISOString(),
          });
        }
        set({
          stats: {
            ...state.stats,
            subscriptionTier: tier,
            streakFreezesAvailable: Math.max(state.stats.streakFreezesAvailable, freezes),
            totalTreesPlanted: state.stats.totalTreesPlanted + bonusTrees,
          },
          allocations: nextAllocations,
        });
      },

      redeemPromoCode: (rawCode) => {
        const code = rawCode.trim().toUpperCase();
        const state = get();
        const promo = VALID_PROMO_CODES[code];
        if (!promo) return { ok: false, message: 'Code not recognized. Try FORESTYPH or SIERRAMADRE.' };
        if (state.redeemedPromoCodes.includes(code)) {
          return { ok: false, message: 'You have already redeemed this campaign code.' };
        }
        const site = siteById(promo.siteId);
        const alloc: TreeAllocationRecord = {
          id: `promo-${Date.now()}`,
          siteId: site.id,
          batchCode: site.batch.batchCode,
          partnerName: site.partner.name,
          source: 'sponsor_promo',
          treeCount: promo.bonusTrees,
          amountPhp: 0,
          sponsorName: promo.sponsorName,
          createdAt: new Date().toISOString(),
        };
        set({
          stats: { ...state.stats, totalTreesPlanted: state.stats.totalTreesPlanted + promo.bonusTrees },
          allocations: [alloc, ...state.allocations],
          redeemedPromoCodes: [...state.redeemedPromoCodes, code],
        });
        return {
          ok: true,
          message: `Sponsored by ${promo.sponsorName}: +${promo.bonusTrees} tree${promo.bonusTrees > 1 ? 's' : ''} added in ${site.name}!`,
        };
      },

      updateNotifications: (patch) => set((s) => ({ notifications: { ...s.notifications, ...patch } })),

      toggleNotificationDay: (day) =>
        set((s) => ({
          notifications: {
            ...s.notifications,
            days: { ...s.notifications.days, [day]: !s.notifications.days[day] },
          },
        })),

      logout: () =>
        set((s) => ({
          profile: { ...s.profile, isGuest: true, phoneNumber: '', email: '' },
        })),

      deleteAccountPermanently: () => {
        void invokeEdgeFunction('delete-account', {});
        set({
          hasCompletedOnboarding: false,
          accountDeleted: true,
          profile: defaultProfile(),
          stats: defaultStats(),
          allocations: [],
          seenQuestionIds: [],
          pendingQuizQueue: [],
          redeemedPromoCodes: [],
        });
      },

      resetAfterDeletion: () => set({ accountDeleted: false }),
    }),
    {
      name: 'foresty-state-v1',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);
