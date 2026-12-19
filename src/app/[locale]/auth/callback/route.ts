import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "@/i18n/locales";
import { applyNewUserSettings } from "@/lib/auth/new-user";
import { safeNextPath } from "@/lib/auth/schemas";
import { createClient } from "@/lib/supabase/server";

/**
 * The confirmation email (and the fallback Google redirect flow) link here with a
 * one-time `code`. We swap it for a real session (cookie) and send the user on.
 */
export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/[locale]/auth/callback">,
) {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "en";
  const search = request.nextUrl.searchParams;
  const code = search.get("code");

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      await applyNewUserSettings(supabase, data.user, locale, search.get("tz"));
      const next = safeNextPath(search.get("next"), `/${locale}/dashboard`);
      return NextResponse.redirect(new URL(next, request.url));
    }
  }
  return NextResponse.redirect(new URL(`/${locale}/login?error=callback`, request.url));
}
