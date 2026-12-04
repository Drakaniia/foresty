// Foresty self-check test suite (Node built-in test runner, zero extra test frameworks).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { QUIZ_CATEGORIES, QUIZ_QUESTIONS, PLANTING_SITES } from '../src/data/seedData.ts';
import {
  DAILY_TREE_POINTS_CAP,
  POINTS_PER_TREE,
  calculateImpactMetrics,
  calculateQuizOutcome,
  enforceMinorProfile,
  isMinorFromDob,
  normalizePhoneToE164,
  selectUnseenQuestions,
  validateGiftAllocations,
} from '../src/lib/gameRules.ts';

test('COPPA / RA 10173 age-bracket check handles exact 13th birthday and invalid dates safely', () => {
  const today = new Date('2026-11-23T00:00:00Z');
  assert.equal(isMinorFromDob('2013-11-24', today), true, '12y 364d must be minor');
  assert.equal(isMinorFromDob('2013-11-23', today), false, 'exact 13th birthday is 13+');
  assert.equal(isMinorFromDob('2006-04-23', today), false, '20-year-old student is 13+');
  assert.equal(isMinorFromDob('2018-02-30', today), true, 'invalid calendar date fails closed as minor');
  assert.equal(isMinorFromDob('not-a-date', today), true, 'malformed date fails closed as minor');
  assert.equal(isMinorFromDob('', today), false, 'optional empty DOB leaves age flag unchanged');
});

test('enforceMinorProfile locks leaderboard visibility, contact sync, and ad consent for minors', () => {
  const locked = enforceMinorProfile(
    {
      dob: '2016-05-10',
      isMinor: false,
      profileVisibility: 'visible',
      syncContactsEnabled: true,
      adConsentStatus: 'accepted',
    },
    new Date('2026-11-23T00:00:00Z'),
  );

  assert.equal(locked.isMinor, true);
  assert.equal(locked.profileVisibility, 'hidden');
  assert.equal(locked.syncContactsEnabled, false);
  assert.equal(locked.adConsentStatus, 'minor_restricted');
});

test('quiz scoring enforces 300 pts/day anti-farming cap and 1,000 pts -> 1 tree pool conversion', () => {
  const first = calculateQuizOutcome({
    correctCount: 10,
    totalQuestions: 10,
    rewardedAdWatched: true,
    pointsBalance: 950,
    dailyPointsEarned: 280,
    dailyPointsDate: '2026-11-23',
    currentStreakDays: 3,
    longestStreakDays: 5,
    streakFreezesAvailable: 1,
    lastActivityDate: '2026-11-22',
    subscriptionTier: 'seedling',
    todayIso: '2026-11-23',
  });

  // 10 * 10 * 2 = 200 raw, but only 20 remain under 300 daily cap
  assert.equal(first.treePointsAwarded, 20);
  assert.equal(first.xpOverflow, 180);
  assert.equal(first.newDailyPointsEarned, DAILY_TREE_POINTS_CAP);
  assert.equal(first.dailyPointsRemaining, 0);
  assert.equal(first.treesUnlocked, 0);
  assert.equal(first.newPointsBalance, 970);
  assert.equal(first.newStreakDays, 4);

  // Next day resets daily cap and crosses 1,000 pts -> unlocks 1 tree with 70 remainder
  const nextDay = calculateQuizOutcome({
    correctCount: 10,
    totalQuestions: 10,
    rewardedAdWatched: false,
    pointsBalance: 970,
    dailyPointsEarned: 300,
    dailyPointsDate: '2026-11-23',
    currentStreakDays: 4,
    longestStreakDays: 5,
    streakFreezesAvailable: 1,
    lastActivityDate: '2026-11-23',
    subscriptionTier: 'seedling',
    todayIso: '2026-11-24',
  });

  assert.equal(nextDay.treePointsAwarded, 100);
  assert.equal(nextDay.treesUnlocked, 1);
  assert.equal(nextDay.newPointsBalance, (970 + 100) % POINTS_PER_TREE);
  assert.equal(nextDay.newStreakDays, 5);
});

test('streak freeze protects a 1-day miss, and resets when no freeze remains', () => {
  const protectedRun = calculateQuizOutcome({
    correctCount: 5,
    totalQuestions: 10,
    rewardedAdWatched: false,
    pointsBalance: 0,
    dailyPointsEarned: 0,
    dailyPointsDate: null,
    currentStreakDays: 6,
    longestStreakDays: 6,
    streakFreezesAvailable: 1,
    lastActivityDate: '2026-11-21',
    subscriptionTier: 'seedling',
    todayIso: '2026-11-23',
  });

  assert.equal(protectedRun.streakFreezeUsed, true);
  assert.equal(protectedRun.newStreakDays, 7);
  assert.equal(protectedRun.newStreakFreezesAvailable, 0);

  const brokenRun = calculateQuizOutcome({
    correctCount: 5,
    totalQuestions: 10,
    rewardedAdWatched: false,
    pointsBalance: 0,
    dailyPointsEarned: 0,
    dailyPointsDate: null,
    currentStreakDays: 7,
    longestStreakDays: 7,
    streakFreezesAvailable: 0,
    lastActivityDate: '2026-11-21',
    subscriptionTier: 'seedling',
    todayIso: '2026-11-23',
  });

  assert.equal(brokenRun.streakFreezeUsed, false);
  assert.equal(brokenRun.newStreakDays, 1);
  assert.equal(brokenRun.newLongestStreakDays, 7);
});

test('tree gift allocation validates integer splits and PHP 50/tree math', () => {
  const ok = validateGiftAllocations(5, { leyte: 2, 'sierra-madre': 3 });
  assert.equal(ok.valid, true);
  assert.equal(ok.totalTrees, 5);
  assert.equal(ok.amountPhp, 250);

  assert.equal(validateGiftAllocations(5, { leyte: 2 }).valid, false, 'under-allocated must fail');
  assert.equal(validateGiftAllocations(0, {}).valid, false, 'zero trees must fail');
  assert.equal(validateGiftAllocations(3, { leyte: -1, bukidnon: 4 }).valid, false, 'negative site split must fail');
  assert.equal(validateGiftAllocations(2.5, { leyte: 2.5 }).valid, false, 'fractional trees must fail');
});

test('phone normalization, impact metrics, and non-repeating question selection work cleanly', () => {
  assert.equal(normalizePhoneToE164('+63', '0917 123 4567'), '+639171234567');
  assert.equal(normalizePhoneToE164('+63', '9171234567'), '+639171234567');
  assert.equal(normalizePhoneToE164('+63', '123'), null);

  const impact = calculateImpactMetrics(10, 10);
  assert.equal(impact.carbonAbsorbedPct, 100);
  assert.equal(impact.co2KgPerYear, 210);

  const pool = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  const picked = selectUnseenQuestions(pool, ['a'], 2);
  assert.deepEqual(picked.map((x) => x.id), ['b', 'c']);
});

test('offline seed data integrity: 6 PH sites and 10 valid questions per category', () => {
  assert.equal(PLANTING_SITES.length, 6);
  for (const cat of QUIZ_CATEGORIES) {
    const qs = QUIZ_QUESTIONS.filter((q) => q.categoryId === cat.id);
    assert.ok(qs.length >= 10, `Category ${cat.id} should have >= 10 questions`);
    for (const q of qs) {
      assert.equal(q.options.length, 4);
      assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
      assert.ok(q.ecoFact.length > 10);
    }
  }
});

test('Supabase schema and Edge Functions enforce RLS, minor exclusion, and trust boundaries', () => {
  const root = path.resolve(import.meta.dirname, '../../..');
  const schema = fs.readFileSync(path.join(root, 'supabase/migrations/0001_initial_schema.sql'), 'utf8');

  const requiredTables = [
    'partners',
    'planting_sites',
    'planting_batches',
    'sponsor_campaigns',
    'profiles',
    'user_stats',
    'tree_allocations',
    'quiz_categories',
    'quiz_questions',
    'quiz_attempts',
    'user_seen_questions',
    'friendships',
  ];

  for (const tbl of requiredTables) {
    assert.match(schema, new RegExp(`alter table public\\.${tbl} enable row level security;`), `RLS must be enabled on ${tbl}`);
  }

  assert.match(schema, /p\.is_minor = false/, 'Leaderboard must exclude minors');
  assert.match(schema, /p\.profile_visibility = 'visible'/, 'Leaderboard must exclude hidden profiles');
  assert.doesNotMatch(schema, /on public\.user_stats\s+for (insert|update|delete)/i, 'user_stats must be client read-only');
  assert.doesNotMatch(schema, /on public\.tree_allocations\s+for (insert|update|delete)/i, 'tree_allocations must be client read-only');

  const mergeFn = fs.readFileSync(path.join(root, 'supabase/functions/merge-guest-account/index.ts'), 'utf8');
  assert.match(mergeFn, /guest_access_token/, 'Guest merge must verify guest session token ownership');

  const paymentWebhook = fs.readFileSync(path.join(root, 'supabase/functions/webhook-payments/index.ts'), 'utf8');
  assert.match(paymentWebhook, /verifyHmacSha256/, 'Payment webhook must verify HMAC signature');

  const contactFn = fs.readFileSync(path.join(root, 'supabase/functions/sync-contacts-hash/index.ts'), 'utf8');
  assert.match(contactFn, /me\.is_minor/, 'Contact sync must reject minors server-side');
});
