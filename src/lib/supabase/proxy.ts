import { createServerClient } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";
import { getSupabaseEnv, isSupabaseConfigured } from "./env";

type PendingCookie = { name: string; value: string; options: object };

/**
 * Runs in the proxy before every page. Supabase login sessions expire after a while;
 * this refreshes the session if needed and stores the new cookie:
 *   1. on the REQUEST, so the page being rendered right now sees the fresh session
 *   2. on the RESPONSE (via `applyTo`), so the browser keeps it for next time
 */
export async function refreshSession(request: NextRequest) {
  const pending: PendingCookie[] = [];
  const pendingHeaders: Record<string, string> = {};

  if (isSupabaseConfigured()) {
    const { url, publishableKey } = getSupabaseEnv();
    const supabase = createServerClient(url, publishableKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          for (const { name, value, options } of cookiesToSet) {
            request.cookies.set(name, value);
            pending.push({ name, value, options });
          }
          Object.assign(pendingHeaders, headers); // e.g. Cache-Control: private, no-store
        },
      },
    });
    // getClaims() verifies the JWT and refreshes it if it has expired.
    // Don't put any code between creating the client and this call.
    await supabase.auth.getClaims();
  }

  return {
    applyTo(response: NextResponse) {
      for (const { name, value, options } of pending) response.cookies.set(name, value, options);
      for (const [key, value] of Object.entries(pendingHeaders)) response.headers.set(key, value);
      return response;
    },
  };
}
