// Pure, platform-agnostic Foresty domain rules.
// Shared invariants matching supabase/functions and 0001_initial_schema.sql; directly tested with node --test.

export const DAILY_TREE_POINTS_CAP = 300;
export const POINTS_PER_TREE = 1000;
export const POINTS_PER_CORRECT = 10;
export const WELCOME_STARTER_POINTS = 100;
export const PRICE_PER_TREE_PHP = 50;

export type SubscriptionTier = 'seedling' | 'sapling' | 'forest';
export type AdConsentStatus = 'unknown' | 'accepted' | 'declined' | 'minor_restricted';
export type ProfileVisibility = 'visible' | 'hidden';

export interface MinorGuardable {
  dob?: string | null;
  isMinor: boolean;
  profileVisibility: ProfileVisibility;
  syncContactsEnabled: boolean;
  adConsentStatus: AdConsentStatus;
}

/**
 * Exact COPPA / GDPR-K / Philippine RA 10173 under-13 age check.
 * Invalid or malformed dates fail closed (treat as minor = true if partially set, or false if null/empty).
 */
export function isMinorFromDob(dobIso: string | null | undefined, today: Date = new Date()): boolean {
  if (!dobIso || !dobIso.trim()) return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dobIso.trim());
  if (!match) return true; // Fail closed on malformed DOB input
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return true;

  const birth = new Date(Date.UTC(year, month - 1, day));
  if (birth.getUTCFullYear() !== year || birth.getUTCMonth() !== month - 1 || birth.getUTCDate() !== day) {
    return true;
  }

  const curYear = today.getUTCFullYear();
  const curMonth = today.getUTCMonth() + 1;
  const curDay = today.getUTCDate();
  let age = curYear - year;
  if (curMonth < month || (curMonth === month && curDay < day)) {
    age -= 1;
  }
  return age < 13;
}

/** Enforces non-negotiable youth-safety defaults whenever a user is under 13. */
export function enforceMinorProfile<T extends MinorGuardable>(profile: T, today: Date = new Date()): T {
  const computedMinor = profile.dob ? isMinorFromDob(profile.dob, today) : profile.isMinor;
  if (!computedMinor) {
    return { ...profile, isMinor: false };
  }
  return {
    ...profile,
    isMinor: true,
    profileVisibility: 'hidden',
    syncContactsEnabled: false,
    adConsentStatus: 'minor_restricted',
  };
}

export function daysBetweenIsoDates(prevIso: string, todayIso: string): number {
  const prev = Date.parse(`${prevIso}T00:00:00Z`);
  const curr = Date.parse(`${todayIso}T00:00:00Z`);
  return Math.round((curr - prev) / 86_400_000);
}

export interface QuizCalculationInput {
  correctCount: number;
  totalQuestions: number;
  rewardedAdWatched: boolean;
  pointsBalance: number;
  dailyPointsEarned: number;
  dailyPointsDate: string | null;
  currentStreakDays: number;
  longestStreakDays: number;
  streakFreezesAvailable: number;
  lastActivityDate: string | null;
  subscriptionTier: SubscriptionTier;
  todayIso: string; // YYYY-MM-DD
}

export interface QuizCalculationOutput {
  treePointsAwarded: number;
  xpOverflow: number;
  newPointsBalance: number;
  treesUnlocked: number;
  newDailyPointsEarned: number;
  dailyPointsRemaining: number;
  newStreakDays: number;
  newLongestStreakDays: number;
  newStreakFreezesAvailable: number;
  streakFreezeUsed: boolean;
}

export function calculateQuizOutcome(input: QuizCalculationInput): QuizCalculationOutput {
  const safeCorrect = Math.max(0, Math.min(Math.floor(input.correctCount), Math.max(0, Math.floor(input.totalQuestions))));
  const dailyEarnedBefore = input.dailyPointsDate === input.todayIso ? Math.max(0, input.dailyPointsEarned) : 0;

  const basePoints = safeCorrect * POINTS_PER_CORRECT;
  const rawPoints = input.rewardedAdWatched ? basePoints * 2 : basePoints;
  const remainingCap = Math.max(0, DAILY_TREE_POINTS_CAP - dailyEarnedBefore);
  const treePointsAwarded = Math.min(rawPoints, remainingCap);
  const xpOverflow = Math.max(0, rawPoints - treePointsAwarded);

  const newPointsRaw = Math.max(0, input.pointsBalance) + treePointsAwarded;
  const treesUnlocked = Math.floor(newPointsRaw / POINTS_PER_TREE);
  const newPointsBalance = newPointsRaw % POINTS_PER_TREE;

  let newStreakDays = Math.max(0, input.currentStreakDays);
  let freezes = Math.max(0, input.streakFreezesAvailable);
  let streakFreezeUsed = false;

  if (!input.lastActivityDate) {
    newStreakDays = 1;
  } else {
    const gap = daysBetweenIsoDates(input.lastActivityDate, input.todayIso);
    if (gap === 0) {
      newStreakDays = Math.max(1, newStreakDays);
    } else if (gap === 1) {
      newStreakDays += 1;
    } else if (gap === 2 && freezes > 0) {
      freezes -= 1;
      streakFreezeUsed = true;
      newStreakDays += 1;
    } else if (gap > 1) {
      newStreakDays = 1;
    }
  }

  const newDailyPointsEarned = dailyEarnedBefore + treePointsAwarded;
  return {
    treePointsAwarded,
    xpOverflow,
    newPointsBalance,
    treesUnlocked,
    newDailyPointsEarned,
    dailyPointsRemaining: Math.max(0, DAILY_TREE_POINTS_CAP - newDailyPointsEarned),
    newStreakDays,
    newLongestStreakDays: Math.max(input.longestStreakDays, newStreakDays),
    newStreakFreezesAvailable: freezes,
    streakFreezeUsed,
  };
}

export function weeklyStreakFreezeQuota(tier: SubscriptionTier): number {
  return tier === 'seedling' ? 1 : 2;
}

export interface GiftValidationResult {
  valid: boolean;
  error?: string;
  totalTrees: number;
  amountPhp: number;
  entries: { siteId: string; treeCount: number }[];
}

export function validateGiftAllocations(
  targetTotal: number,
  splits: Record<string, number>,
): GiftValidationResult {
  if (!Number.isInteger(targetTotal) || targetTotal < 1 || targetTotal > 10_000) {
    return { valid: false, error: 'Choose between 1 and 10,000 trees.', totalTrees: 0, amountPhp: 0, entries: [] };
  }

  const entries: { siteId: string; treeCount: number }[] = [];
  let sum = 0;

  for (const [siteId, count] of Object.entries(splits)) {
    if (!Number.isInteger(count) || count < 0) {
      return { valid: false, error: 'Tree counts must be whole numbers.', totalTrees: 0, amountPhp: 0, entries: [] };
    }
    if (count > 0) {
      entries.push({ siteId, treeCount: count });
      sum += count;
    }
  }

  if (sum !== targetTotal) {
    const diff = targetTotal - sum;
    return {
      valid: false,
      error: diff > 0 ? `Place ${diff} more tree${diff === 1 ? '' : 's'} to continue.` : `Remove ${Math.abs(diff)} tree${Math.abs(diff) === 1 ? '' : 's'} to match your total.`,
      totalTrees: sum,
      amountPhp: sum * PRICE_PER_TREE_PHP,
      entries,
    };
  }

  return {
    valid: true,
    totalTrees: sum,
    amountPhp: sum * PRICE_PER_TREE_PHP,
    entries,
  };
}

export interface ImpactMetrics {
  co2KgPerYear: number;
  carbonAbsorbedPct: number;
  habitatSqm: number;
  landRestoredSqm: number;
  flightsAbsorbed: number;
}

/** Transparent ecological estimate per mature native tropical tree (~21 kg CO2/yr). */
export function calculateImpactMetrics(treesPlanted: number, goalTrees: number): ImpactMetrics {
  const safeTrees = Math.max(0, treesPlanted);
  const safeGoal = Math.max(1, goalTrees);
  return {
    co2KgPerYear: Math.round(safeTrees * 21),
    carbonAbsorbedPct: Math.min(100, Math.round((safeTrees / safeGoal) * 100)),
    habitatSqm: Number((safeTrees * 0.15).toFixed(2)),
    landRestoredSqm: Number((safeTrees * 0.6).toFixed(2)),
    flightsAbsorbed: Number((safeTrees * 0.13).toFixed(2)),
  };
}

/** Normalizes PH (+63 09xx -> +639xx) and international numbers to clean E.164 before SHA-256 hashing. */
export function normalizePhoneToE164(countryDial: string, localInput: string): string | null {
  const dialDigits = countryDial.replace(/\D/g, '');
  let localDigits = localInput.replace(/\D/g, '');
  if (!dialDigits || localDigits.length < 7) return null;
  if (localDigits.startsWith('0')) localDigits = localDigits.slice(1);
  if (localDigits.startsWith(dialDigits) && localDigits.length >= 10) {
    return `+${localDigits}`;
  }
  const combined = `${dialDigits}${localDigits}`;
  if (combined.length < 10 || combined.length > 15) return null;
  return `+${combined}`;
}

/** Selects up to `count` unseen questions, looping cleanly only after the category pool is exhausted. */
export function selectUnseenQuestions<T extends { id: string }>(
  pool: T[],
  seenIds: string[],
  count: number,
): T[] {
  if (pool.length === 0 || count <= 0) return [];
  const seen = new Set(seenIds);
  const unseen = pool.filter((q) => !seen.has(q.id));
  if (unseen.length >= count) return unseen.slice(0, count);
  const fallback = pool.filter((q) => seen.has(q.id));
  return [...unseen, ...fallback].slice(0, Math.min(count, pool.length));
}
