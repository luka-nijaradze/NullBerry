import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getSupabaseEnv } from "./env";

/*
 * The "admin" Supabase client, using the SECRET key. It bypasses Row Level Security,
 * so it can write XP, streaks, completions and cosmetics — things users must never be
 * able to change themselves.
 *
 * Rules for using it:
 *   - Only on the server (the "server-only" import makes the build fail otherwise).
 *   - Only AFTER the code has checked who the user is (getCurrentUser) and what they may do.
 *   - Always filter by that user's id.
 */

/** True when the secret key is set, so progress can be saved. */
export function isAdminConfigured(): boolean {
  return Boolean(process.env.SUPABASE_SECRET_KEY) && Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
}

export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) {
    throw new Error(
      "SUPABASE_SECRET_KEY is missing: add it to .env.local (see .env.example) to save progress.",
    );
  }
  const { url } = getSupabaseEnv();
  return createClient<Database>(url, secretKey, {
    // A server-side client acting for many users must not keep a session of its own.
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
