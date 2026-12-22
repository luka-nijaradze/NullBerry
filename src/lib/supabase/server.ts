import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { getSupabaseEnv } from "./env";

/**
 * Supabase client for Server Components, Server Actions and Route Handlers.
 * It reads the user's session from cookies, so every query runs AS that user
 * and Row Level Security applies. Create a new one per request (never share it).
 */
export async function createClient() {
  const { url, publishableKey } = getSupabaseEnv();
  const cookieStore = await cookies();
  // Supabase reads the clock (is the session expired?), which must never be prerendered.
  // cookies() alone doesn't guarantee that: with partialPrefetching it resolves in prefetches.
  await io();

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components can't set cookies. That's fine: the proxy refreshes the
          // session cookie on every request, so there's nothing to save here.
        }
      },
    },
  });
}
