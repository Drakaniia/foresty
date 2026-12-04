-- Foresty initial schema, youth-safety invariants, and strict RLS.
-- All balances, tree totals, allocations, and subscription tiers are server-authoritative.

create extension if not exists pgcrypto;

-- 1. Partners (api_key_hash stays hidden from clients; read via public_partners view)
create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  website text,
  verified boolean not null default false,
  api_key_hash text unique,
  created_at timestamptz not null default now()
);

-- 2. Planting Sites
create table public.planting_sites (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners(id) on delete restrict,
  name text not null,
  slug text not null unique,
  region text not null,
  country_code char(2) not null default 'PH',
  cost_per_tree_php int not null default 50 check (cost_per_tree_php > 0),
  map_x numeric(5,2) not null,
  map_y numeric(5,2) not null,
  hero_image_url text,
  description text not null,
  species_summary text not null,
  is_recommended boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Planting Batches (NGO batch verification ledger)
create table public.planting_batches (
  id uuid primary key default gen_random_uuid(),
  site_id uuid not null references public.planting_sites(id) on delete restrict,
  partner_batch_code text not null unique,
  target_trees int not null check (target_trees > 0),
  planted_trees int not null default 0 check (planted_trees >= 0),
  status text not null default 'pledged' check (status in ('pledged', 'nursery', 'planted', 'verified')),
  geojson_polygon jsonb,
  planted_at timestamptz,
  survival_rate_pct numeric(5,2) check (survival_rate_pct is null or (survival_rate_pct >= 0 and survival_rate_pct <= 100)),
  field_photos jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 4. Sponsor Campaigns (B2B / School tree pools & promo codes)
create table public.sponsor_campaigns (
  id uuid primary key default gen_random_uuid(),
  sponsor_name text not null,
  logo_url text,
  site_id uuid references public.planting_sites(id) on delete set null,
  budget_trees int not null check (budget_trees > 0),
  remaining_trees int not null check (remaining_trees >= 0 and remaining_trees <= budget_trees),
  promo_code text unique,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

-- 5. Profiles (strict COPPA / GDPR-K / PH RA 10173 minor protection)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  first_name text,
  last_name text,
  email text,
  phone_hash text,
  dob date,
  is_minor boolean not null default false,
  gender text check (gender is null or gender in ('female', 'male', 'non_binary')),
  avatar_url text,
  theme text not null default 'light' check (theme in ('light', 'dark')),
  ad_consent_status text not null default 'unknown' check (ad_consent_status in ('unknown', 'accepted', 'declined', 'minor_restricted')),
  profile_visibility text not null default 'visible' check (profile_visibility in ('visible', 'hidden')),
  sync_contacts_enabled boolean not null default false,
  preferred_site_id uuid references public.planting_sites(id) on delete set null,
  monthly_tree_goal int not null default 3 check (monthly_tree_goal between 1 and 100),
  referral_code text unique default upper(substring(encode(gen_random_bytes(5), 'hex') from 1 for 8)),
  is_anonymous boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint minor_privacy_invariant check (
    not is_minor or (
      profile_visibility = 'hidden'
      and sync_contacts_enabled = false
      and ad_consent_status in ('declined', 'minor_restricted')
    )
  )
);

create index idx_profiles_phone_hash on public.profiles(phone_hash) where phone_hash is not null;

-- 6. User Stats (read-only from client; mutated only by service_role Edge Functions)
create table public.user_stats (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  points_balance int not null default 0 check (points_balance >= 0),
  xp_balance int not null default 0 check (xp_balance >= 0),
  daily_points_earned int not null default 0 check (daily_points_earned >= 0),
  daily_points_reset_at timestamptz not null default now(),
  total_trees_planted int not null default 0 check (total_trees_planted >= 0),
  current_streak_days int not null default 0 check (current_streak_days >= 0),
  longest_streak_days int not null default 0 check (longest_streak_days >= 0),
  streak_freezes_available int not null default 1 check (streak_freezes_available >= 0),
  streak_freezes_reset_at timestamptz not null default now(),
  last_activity_date date,
  subscription_tier text not null default 'seedling' check (subscription_tier in ('seedling', 'sapling', 'forest')),
  welcome_seed_claimed boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 7. Tree Allocations (append-only reforestation ledger; service_role writes only; anonymized on account deletion)
create table public.tree_allocations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  site_id uuid not null references public.planting_sites(id) on delete restrict,
  batch_id uuid references public.planting_batches(id) on delete set null,
  sponsor_campaign_id uuid references public.sponsor_campaigns(id) on delete set null,
  source text not null check (source in ('quiz_pool', 'gift_oneoff', 'gift_monthly', 'subscription', 'welcome_seed')),
  tree_count int not null check (tree_count > 0),
  amount_php int not null default 0 check (amount_php >= 0),
  external_payment_ref text unique,
  created_at timestamptz not null default now()
);

create index idx_tree_allocations_user_created on public.tree_allocations(user_id, created_at desc);

-- 8. Quiz Categories & Questions
create table public.quiz_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  icon_key text not null,
  sponsor_id uuid references public.sponsor_campaigns(id) on delete set null,
  sort_order int not null default 0,
  is_active boolean not null default true
);

create table public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.quiz_categories(id) on delete cascade,
  prompt text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) = 4),
  correct_index int not null check (correct_index between 0 and 3),
  eco_fact text not null,
  difficulty text not null default 'normal' check (difficulty in ('easy', 'normal', 'hard')),
  is_active boolean not null default true
);

create index idx_quiz_questions_category on public.quiz_questions(category_id) where is_active;

-- 9. Quiz Attempts & Anti-Repeat Tracking
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category_id uuid not null references public.quiz_categories(id) on delete restrict,
  question_ids uuid[] not null,
  score int not null check (score >= 0),
  points_awarded int not null check (points_awarded >= 0),
  rewarded_ad_watched boolean not null default false,
  completed_at timestamptz not null default now()
);

create index idx_quiz_attempts_user on public.quiz_attempts(user_id, completed_at desc);

create table public.user_seen_questions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.quiz_questions(id) on delete cascade,
  seen_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

-- 10. Friendships
create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  check (requester_id <> addressee_id),
  unique (requester_id, addressee_id)
);

-- Trigger: enforce minor safety invariants whenever DOB or is_minor changes
create or replace function public.enforce_minor_privacy()
returns trigger
language plpgsql
as $$
begin
  if new.dob is not null then
    new.is_minor := (age(current_date, new.dob) < interval '13 years');
  end if;
  if new.is_minor then
    new.profile_visibility := 'hidden';
    new.sync_contacts_enabled := false;
    new.ad_consent_status := 'minor_restricted';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_profiles_minor_privacy
  before insert or update on public.profiles
  for each row execute function public.enforce_minor_privacy();

-- Trigger: auto-create profile and user_stats on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, is_anonymous)
  values (new.id, new.email, coalesce(new.is_anonymous, true))
  on conflict (id) do nothing;

  insert into public.user_stats (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Public safe views (never expose api_key_hash, email, dob, phone_hash, or minors)
create or replace view public.public_partners as
select id, name, slug, logo_url, website, verified, created_at
from public.partners;

create or replace function public.get_leaderboard(p_timeframe text default 'month', p_limit int default 50)
returns table (
  user_id uuid,
  display_name text,
  avatar_url text,
  tree_count bigint,
  rank_position bigint
)
language sql
security definer
set search_path = public
as $$
  with window_start as (
    select case
      when p_timeframe = 'year' then date_trunc('year', now())
      else date_trunc('month', now())
    end as since_ts
  ),
  totals as (
    select
      p.id as user_id,
      coalesce(nullif(trim(concat_ws(' ', p.first_name, p.last_name)), ''), 'Eco Planter') as display_name,
      p.avatar_url,
      coalesce(sum(ta.tree_count), 0)::bigint as tree_count
    from public.profiles p
    left join public.tree_allocations ta
      on ta.user_id = p.id
      and ta.created_at >= (select since_ts from window_start)
    where p.is_minor = false
      and p.profile_visibility = 'visible'
    group by p.id, p.first_name, p.last_name, p.avatar_url
  )
  select
    user_id,
    display_name,
    avatar_url,
    tree_count,
    row_number() over (order by tree_count desc, user_id asc) as rank_position
  from totals
  where tree_count > 0
  order by rank_position asc
  limit least(greatest(p_limit, 1), 100);
$$;

-- Enable Row-Level Security on EVERY table
alter table public.partners enable row level security;
alter table public.planting_sites enable row level security;
alter table public.planting_batches enable row level security;
alter table public.sponsor_campaigns enable row level security;
alter table public.profiles enable row level security;
alter table public.user_stats enable row level security;
alter table public.tree_allocations enable row level security;
alter table public.quiz_categories enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.user_seen_questions enable row level security;
alter table public.friendships enable row level security;

-- RLS Policies:
-- partners: zero direct client access (api_key_hash protected); clients query public_partners view
grant select on public.public_partners to anon, authenticated;

-- Public catalog tables (read-only for clients)
create policy "planting_sites_public_read" on public.planting_sites
  for select using (is_active = true);

create policy "planting_batches_public_read" on public.planting_batches
  for select using (true);

create policy "sponsor_campaigns_public_read" on public.sponsor_campaigns
  for select using (now() between starts_at and ends_at);

create policy "quiz_categories_public_read" on public.quiz_categories
  for select using (is_active = true);

create policy "quiz_questions_public_read" on public.quiz_questions
  for select using (is_active = true);

-- profiles: owner read/update only (minor invariant trigger guards every update)
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- user_stats: READ-ONLY for owner; ZERO client insert/update/delete policies
create policy "user_stats_select_own" on public.user_stats
  for select using (auth.uid() = user_id);

-- tree_allocations: READ-ONLY for owner; ZERO client write policies
create policy "tree_allocations_select_own" on public.tree_allocations
  for select using (auth.uid() = user_id);

-- quiz_attempts & seen questions: READ-ONLY for owner; written by submit-quiz-attempt Edge Function
create policy "quiz_attempts_select_own" on public.quiz_attempts
  for select using (auth.uid() = user_id);

create policy "user_seen_questions_select_own" on public.user_seen_questions
  for select using (auth.uid() = user_id);

-- friendships: participants read; requester inserts; addressee accepts; either deletes
create policy "friendships_select_participant" on public.friendships
  for select using (auth.uid() = requester_id or auth.uid() = addressee_id);

create policy "friendships_insert_requester" on public.friendships
  for insert with check (auth.uid() = requester_id);

create policy "friendships_update_addressee" on public.friendships
  for update using (auth.uid() = addressee_id) with check (auth.uid() = addressee_id);

create policy "friendships_delete_participant" on public.friendships
  for delete using (auth.uid() = requester_id or auth.uid() = addressee_id);

grant execute on function public.get_leaderboard(text, int) to anon, authenticated;
