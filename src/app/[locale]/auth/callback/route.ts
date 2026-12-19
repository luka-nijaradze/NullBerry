import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "@/i18n/locales";
import { createClient } from "@/lib/supabase/server";

/**
 * The confirmation email links here with a one-time `code`.
 * We swap it for a real session (cookie) and send the user to their dashboard.
 */
export async function GET(
  request: NextRequest,
  { params }: RouteContext<"/[locale]/auth/callback">,
) {
  const { locale: rawLocale } = await params;
  const locale = isLocale(rawLocale) ? rawLocale : "en";
  const code = request.nextUrl.searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url));
  }
  return NextResponse.redirect(new URL(`/${locale}/login?error=callback`, request.url));
}
