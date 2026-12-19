-- =============================================================================
-- CodeStreak — initial schema
--
-- Lessons live in JSON files in the repo. The database only stores USER PROGRESS.
--
-- Security model (Row Level Security):
--   * A signed-in user can READ only their own rows.
--   * A user can UPDATE only harmless profile settings (name, language, timezone,
--     daily goal) — never their XP, streak or completions.
--   * XP, streaks and completions are written only by our server code, using the
--     secret service-role key (step 8). So nobody can give themselves XP from the browser.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- profiles: one row per user, created automatically on sign-up (trigger below)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  display_name     text not null check (char_length(display_name) between 1 and 40),
  locale           text not null default 'en' check (locale in ('en', 'ka')),
  timezone         text not null default 'UTC',
  daily_goal_xp    int  not null default 20 check (daily_goal_xp in (10, 20, 50)),
  total_xp         int  not null default 0 check (total_xp >= 0),
  current_streak   int  not null default 0 check (current_streak >= 0),
  longest_streak   int  not null default 0 check (longest_streak >= 0),
  last_active_date date,
  created_at       timestamptz not null default now()
);

comment on table public.profiles is
  'Per-user settings and progress totals. Level is NOT stored: it is calculated from total_xp.';

-- ---------------------------------------------------------------------------
-- lesson_completions: which lessons a user has passed (once each)
-- ---------------------------------------------------------------------------
create table public.lesson_completions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles (id) on delete cascade,
  lesson_id    text not null,                 -- matches the lesson JSON file, e.g. 'css-01-colors'
  xp_earned    int  not null check (xp_earned >= 0),
  code         text not null default '' check (char_length(code) <= 20000),
  completed_at timestamptz not null default now(),
  -- The database itself guarantees XP is only ever awarded once per lesson.
  unique (user_id, lesson_id)
);

-- ---------------------------------------------------------------------------
-- daily_activity: XP per user per day (for the daily goal and the streak calendar)
-- ---------------------------------------------------------------------------
create table public.daily_activity (
  user_id       uuid not null references public.profiles (id) on delete cascade,
  activity_date date not null,                -- the user's LOCAL date
  xp_earned     int  not null default 0 check (xp_earned >= 0),
  primary key (user_id, activity_date)
);

-- ---------------------------------------------------------------------------
-- Create a profile automatically when someone signs up.
-- Name, language and timezone come from the sign-up form (auth "user metadata").
-- ---------------------------------------------------------------------------
create function public.handle_new_user()
returns trigger
language plpgsql
security definer          -- runs with the owner's rights, so it can insert into profiles
set search_path = ''      -- prevents search_path tricks in a security definer function
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  name text := left(trim(coalesce(meta ->> 'display_name', '')), 40);
  lang text := meta ->> 'locale';
  tz   text := meta ->> 'timezone';
begin
  insert into public.profiles (id, display_name, locale, timezone)
  values (
    new.id,
    case when name = '' then split_part(new.email, '@', 1) else name end,
    case when lang in ('en', 'ka') then lang else 'en' end,
    -- Only accept real IANA timezone names; anything else falls back to UTC.
    case when tz in (select pg_timezone_names.name from pg_catalog.pg_timezone_names) then tz else 'UTC' end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles           enable row level security;
alter table public.lesson_completions enable row level security;
alter table public.daily_activity     enable row level security;

-- Read your own data only. (select auth.uid()) is wrapped so Postgres evaluates it once per query.
create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Users can read their own completions"
  on public.lesson_completions for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can read their own activity"
  on public.daily_activity for select to authenticated
  using ((select auth.uid()) = user_id);

-- The UPDATE policy above says WHICH ROWS; these grants say WHICH COLUMNS.
-- Users may change their settings, but not total_xp, streaks or dates.
revoke update on public.profiles from authenticated, anon;
grant update (display_name, locale, timezone, daily_goal_xp) on public.profiles to authenticated;

-- No insert/update/delete policies on completions or activity: only the server
-- (service role, which bypasses RLS) writes those.
revoke insert, update, delete on public.lesson_completions from authenticated, anon;
revoke insert, update, delete on public.daily_activity from authenticated, anon;

-- Helpful index for "what did I complete recently?"
create index lesson_completions_user_completed_idx
  on public.lesson_completions (user_id, completed_at desc);
