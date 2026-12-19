"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/locales";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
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

export async function signOut(formData: FormData): Promise<void> {
  const locale = localeFrom(formData);
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect(`/${locale}`);
}
