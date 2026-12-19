"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/locales";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { applyNewUserSettings } from "./new-user";
import {
  authErrorKey,
  safeNextPath,
  SignInSchema,
  SignUpSchema,
  toFieldErrors,
  type AuthErrorKey,
  type FieldErrors,
} from "./schemas";

/*
 * Server Actions: these functions run ONLY on the server, even though forms call
 * them directly. The browser never sees the logic, and all input is validated here
 * (client-side checks are just for convenience; they can be bypassed).
 */

export type AuthFormState = {
  error?: AuthErrorKey;
  fieldErrors?: FieldErrors;
  /** After sign-up when email confirmation is turned on. */
  checkEmail?: string;
  /** What the user typed, so the form isn't emptied after an error (never the password). */
  values?: { email?: string; displayName?: string };
};

function localeFrom(formData: FormData): Locale {
  const value = formData.get("locale");
  return isLocale(value) ? value : "en";
}

async function siteOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function signIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const locale = localeFrom(formData);
  const values = { email: String(formData.get("email") ?? "") };
  if (!isSupabaseConfigured()) return { error: "notConfigured", values };

  const parsed = SignInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error), values };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: authErrorKey(error.code), values };

  // redirect() works by throwing, so it must be outside any try/catch.
  redirect(safeNextPath(formData.get("next"), `/${locale}/dashboard`));
}

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const locale = localeFrom(formData);
  const values = {
    email: String(formData.get("email") ?? ""),
    displayName: String(formData.get("displayName") ?? ""),
  };
  if (!isSupabaseConfigured()) return { error: "notConfigured", values };

  const parsed = SignUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error), values };

  const { email, password, displayName, timezone } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Saved as user metadata; the database trigger copies it into `profiles`.
      data: { display_name: displayName, locale: parsed.data.locale, timezone },
      // Where the confirmation email link sends the user (must be allowed in Supabase).
      emailRedirectTo: `${await siteOrigin()}/${locale}/auth/callback`,
    },
  });
  if (error) return { error: authErrorKey(error.code), values };

  // No session yet = Supabase wants the email confirmed first.
  if (!data.session) return { checkEmail: email };

  redirect(`/${locale}/dashboard`);
}

/**
 * "Continue with Google": works for both sign up and log in (Google decides which).
 * Supabase gives us a Google URL to send the user to; Google then sends them back to
 * our /auth/callback with a one-time code. The PKCE "code verifier" Supabase needs to
 * finish that swap is saved in a cookie right here, which is why this runs on the server.
 */
export async function signInWithGoogle(
  _prev: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const locale = localeFrom(formData);
  if (!isSupabaseConfigured()) return { error: "notConfigured" };

  // Google can't carry our sign-up fields, so the callback gets them in its URL instead.
  const callback = new URL(`${await siteOrigin()}/${locale}/auth/callback`);
  const next = safeNextPath(formData.get("next"), "");
  if (next) callback.searchParams.set("next", next);
  const timezone = formData.get("timezone");
  if (typeof timezone === "string" && timezone.length <= 64) {
    callback.searchParams.set("tz", timezone);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: callback.toString(),
      // Always show Google's account picker, so people with several accounts can choose.
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) return { error: authErrorKey(error?.code) };

  redirect(data.url);
}

/**
 * Google's own "Sign in with Google" button (Google Identity Services) runs on OUR page
 * and hands us a signed ID token, so Google's screen names this site, not Supabase.
 * We pass the token to Supabase, which checks it with Google and starts a session.
 * `nonce` is the random value whose hash we gave Google: it proves the token was made
 * for this sign-in and can't be replayed.
 */
export async function signInWithGoogleIdToken(input: {
  credential: string;
  nonce: string;
  locale: string;
  timezone: string;
  next?: string;
}): Promise<AuthFormState> {
  const locale: Locale = isLocale(input.locale) ? input.locale : "en";
  if (!isSupabaseConfigured()) return { error: "notConfigured" };
  if (typeof input.credential !== "string" || typeof input.nonce !== "string") {
    return { error: "generic" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: "google",
    token: input.credential,
    nonce: input.nonce,
  });
  if (error || !data.user) return { error: authErrorKey(error?.code) };

  await applyNewUserSettings(supabase, data.user, locale, input.timezone);
  redirect(safeNextPath(input.next, `/${locale}/dashboard`));
}

export async function signOut(formData: FormData): Promise<void> {
  const locale = localeFrom(formData);
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect(`/${locale}`);
}
