# Setting up Supabase

CodeStreak uses [Supabase](https://supabase.com) for login (Auth) and the database (Postgres).
The free plan is enough.

## 1. Create a project

1. Sign in at [supabase.com](https://supabase.com) and click **New project**.
2. Pick a name (e.g. `codestreak`), a strong database password (save it in a password
   manager), and a region close to you (e.g. Frankfurt for Georgia).

## 2. Create the tables

1. Open **SQL Editor** → **New query**.
2. Paste the whole contents of [`supabase/migrations/20261219000000_init.sql`](../supabase/migrations/20261219000000_init.sql).
3. Click **Run**. You should see "Success. No rows returned".
4. Check **Table Editor**: `profiles`, `lesson_completions` and `daily_activity` exist,
   each with a 🔒 "RLS enabled" badge.

(Alternative with the Supabase CLI: `npx supabase link` then `npx supabase db push`.)

## 3. Connect the app

1. Copy `.env.example` to `.env.local` in the project folder:
   ```powershell
   Copy-Item .env.example .env.local
   ```
2. In Supabase open **Project Settings → API Keys** and copy:
   - the **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - the **Publishable key** → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
3. Restart `npm run dev` (env files are only read at startup).

Never put the **secret** / `service_role` key in a `NEXT_PUBLIC_` variable: that would
send it to every visitor's browser.

## 4. Auth settings

In **Authentication → Sign In / Providers → Email**:

- **Confirm email**: ON means new users must click a link in an email before they can
  log in. For a portfolio demo, turning it **off** lets recruiters try the app instantly.
  The app handles both.

In **Authentication → URL Configuration**:

- **Site URL**: `http://localhost:3000` (later: your Vercel URL).
- **Redirect URLs**: add `http://localhost:3000/**` (and later `https://<your-app>.vercel.app/**`).
  The confirmation email links back to `/<lang>/auth/callback`, which must be allowed here.

## How the security works

- Every table has **Row Level Security**: a signed-in user can only read their own rows.
- Users can change their own **settings** (name, language, timezone, daily goal), but
  column-level grants stop them from changing **XP, streaks or completions**.
- XP is awarded only by server code (next step), so nobody can give themselves XP from the
  browser console.
- `tests/db/schema.test.ts` runs the real migration in an in-memory Postgres (PGlite) and
  checks each of these rules.
