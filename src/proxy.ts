import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { refreshSession } from "./lib/supabase/proxy";

const handleI18nRouting = createMiddleware(routing);

// Next.js 16 renamed "middleware" to "proxy": code that runs before every matching request.
export default async function proxy(request: NextRequest) {
  // 1. Refresh the Supabase login session (updates the request's cookies).
  const session = await refreshSession(request);
  // 2. Add the language to URLs that don't have one (/learn → /en/learn).
  //    next-intl copies the request headers forward, so pages see the refreshed cookie.
  const response = handleI18nRouting(request);
  // 3. Send any refreshed session cookie back to the browser.
  return session.applyTo(response);
}

export const config = {
  // Run on everything except API routes, Next.js internals and files with an extension (favicon.ico…).
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
