# Setting up Supabase

Nullberry uses [Supabase](https://supabase.com) for login (Auth) and the database (Postgres).
The free plan is enough.

## 1. Create a project

1. Sign in at [supabase.com](https://supabase.com) and click **New project**.
2. Pick a name (e.g. `nullberry`), a strong database password (save it in a password
   manager), and a region close to you (e.g. Frankfurt for Georgia).

## 2. Create the tables

1. Open **SQL Editor** → **New query**.
2. Paste the whole contents of [`supabase/migrations/20261219000000_init.sql`](../supabase/migrations/20261219000000_init.sql).
3. Click **Run**. You should see "Success. No rows returned".
   Then do the same, in order, for every other file in `supabase/migrations/`
   (`…_oauth_display_name.sql`, `…_cosmetics.sql`).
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
   - the **Secret key** → `SUPABASE_SECRET_KEY` (server only). Without it, lessons work but
     XP, streaks, levels and equipped cosmetics are **not saved**. Add it to Vercel's
     environment variables too, for production.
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

## 5. Sign in with Google (optional)

The **Continue with Google** button on the login and sign-up pages needs a Google OAuth
client. Without it, clicking the button shows Supabase's "provider is not enabled" error.

1. In [Google Cloud Console](https://console.cloud.google.com) create (or pick) a project.
2. **APIs & Services → OAuth consent screen**: choose **External**, fill in the app name
   and your email. Add the scopes `openid`, `.../auth/userinfo.email` and
   `.../auth/userinfo.profile`.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - **Authorized JavaScript origins**: `http://localhost:3000` (later also your Vercel URL)
   - **Authorized redirect URIs**: the **Callback URL** shown in Supabase under
     **Authentication → Sign In / Providers → Google**
     (it looks like `https://<project-ref>.supabase.co/auth/v1/callback`).
4. Copy the **Client ID** and **Client secret** into that Supabase Google provider page and
   turn it **on**. The secret stays in Supabase; it never goes in `.env.local`.
5. Make sure the **Redirect URLs** from step 4 include `http://localhost:3000/**`: Google
   sends people back to `/<lang>/auth/callback` on this site.
6. **Show this site's name, not `<project-ref>.supabase.co`:** put the same Client ID in
   `.env.local` (and in Vercel's environment variables) as
   `NEXT_PUBLIC_GOOGLE_CLIENT_ID=...apps.googleusercontent.com`, then restart `npm run dev`.
   The app then shows Google's own button, which opens Google's popup on this site and
   hands Supabase a signed ID token. The **Authorized JavaScript origins** from step 3 must
   list every address the site runs on (`http://localhost:3000` **and**
   `http://localhost`, plus your production URL), or the button shows an origin error.
   Without the variable, the button falls back to the redirect flow above.
7. Optional, for the consent screen: under **OAuth consent screen → Branding** set the app
   name and logo, and add your own domain under **Authorized domains**. Google shows a
   logo only after it verifies the app.

Google accounts get their name from Google, and the callback sets the language and
timezone from the page they signed up on. One email = one account: someone who signed up
with a password and later uses Google with the same (verified) Gmail lands in the same
account.

## How the security works

- Every table has **Row Level Security**: a signed-in user can only read their own rows.
- Users can change their own **settings** (name, language, timezone, daily goal), but
  column-level grants stop them from changing **XP, streaks or completions**.
- XP is awarded only by server code (next step), so nobody can give themselves XP from the
  browser console.
- `tests/db/schema.test.ts` runs the real migration in an in-memory Postgres (PGlite) and
  checks each of these rules.
