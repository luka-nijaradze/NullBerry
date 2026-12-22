import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Locale } from "@/i18n/locales";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/supabase/database.types";

/*
 * The "Data Access Layer" for auth: the ONE place that decides who the user is.
 * Pages and actions call these helpers instead of talking to Supabase Auth directly.
 * Reading the session uses cookies, so callers must sit inside a <Suspense> boundary.
 */

export type CurrentUser = { id: string; email: string };

/**
 * The signed-in user, or null. `cache` makes repeated calls in the same request
 * (header + page) hit Supabase only once.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  // getClaims() checks the login token's signature against the project's public signing key
  // (cached), so it needs no round trip to Supabase Auth on every page. Never trust the cookie
  // without this check. Trade-off: a session revoked elsewhere stays usable until its token
  // expires (1 hour at most), which is fine for a learning app.
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) return null;
  return { id: claims.sub, email: typeof claims.email === "string" ? claims.email : "" };
});

/** For pages that need login: returns the user, or sends them to the login page. */
export async function requireUser(locale: Locale, returnTo: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/login?next=${encodeURIComponent(returnTo)}`);
  return user;
}

/** The signed-in user's profile (RLS guarantees it can only be their own). */
export const getProfile = cache(async (userId: string): Promise<Profile | null> => {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).single();
  return data;
});
