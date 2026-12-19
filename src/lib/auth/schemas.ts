import { z } from "zod";
import { LOCALES } from "@/i18n/locales";

/*
 * Form validation, shared by the server actions (the real check) and tests.
 * Error messages are translation KEYS (see messages/*.json → Auth.errors), not text,
 * so the same rules work in English and Georgian.
 */
const email = z.email("emailInvalid").max(254, "emailInvalid");

export const SignInSchema = z.object({
  email,
  password: z.string().min(1, "passwordTooShort"),
});

export const SignUpSchema = z.object({
  displayName: z.string().trim().min(1, "nameRequired").max(40, "nameRequired"),
  email,
  password: z.string().min(8, "passwordTooShort").max(72, "passwordTooLong"),
  locale: z.enum(LOCALES),
  // The browser's timezone (e.g. "Asia/Tbilisi"); the database checks it's real.
  timezone: z.string().max(64).default("UTC"),
});

export type AuthErrorKey =
  | "emailInvalid"
  | "passwordTooShort"
  | "passwordTooLong"
  | "nameRequired"
  | "invalidCredentials"
  | "emailTaken"
  | "rateLimit"
  | "notConfigured"
  | "generic";

export type FieldErrors = Partial<Record<"displayName" | "email" | "password", AuthErrorKey>>;

/** Turns Zod issues into { field: errorKey } (first error per field). */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const result: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as keyof FieldErrors;
    if (field && !result[field]) result[field] = issue.message as AuthErrorKey;
  }
  return result;
}

/**
 * Where to send the user after logging in. Only paths on THIS site are allowed:
 * "/en/learn" is fine, but "//evil.com" or "https://evil.com" would be an
 * "open redirect" (a trusted login link that bounces you to a phishing site).
 */
export function safeNextPath(next: unknown, fallback: string): string {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  if (/[\r\n]/.test(next)) return fallback;
  return next;
}

/** Maps Supabase Auth error codes to our translation keys. */
export function authErrorKey(code: string | undefined): AuthErrorKey {
  switch (code) {
    case "invalid_credentials":
      return "invalidCredentials";
    case "user_already_exists":
    case "email_exists":
      return "emailTaken";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "rateLimit";
    case "email_address_invalid":
      return "emailInvalid";
    case "weak_password":
      return "passwordTooShort";
    default:
      return "generic";
  }
}
