import "server-only";
import type { User } from "@supabase/supabase-js";
import type { Locale } from "@/i18n/locales";
import type { createClient } from "@/lib/supabase/server";

/** A Google account counts as "just created" for this long after its first sign-in. */
const NEW_ACCOUNT_WINDOW_MS = 10 * 60 * 1000;

/**
 * Google sign-ups can't send our sign-up form's language and timezone, so the database
 * trigger used defaults. Fill them in once, right after the account is made.
 */
export async function applyNewUserSettings(
  supabase: Awaited<ReturnType<typeof createClient>>,
  user: User,
  locale: Locale,
  timezone: unknown,
): Promise<void> {
  if (Date.now() - Date.parse(user.created_at) >= NEW_ACCOUNT_WINDOW_MS) return;
  const tz = typeof timezone === "string" && isValidTimezone(timezone) ? timezone : null;
  await supabase
    .from("profiles")
    .update(tz ? { locale, timezone: tz } : { locale })
    .eq("id", user.id);
}

function isValidTimezone(tz: string): boolean {
  if (tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}
