"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { signInWithGoogleIdToken, type AuthFormState } from "@/lib/auth/actions";
import { cn } from "@/lib/cn";

/*
 * Google's own "Sign in with Google" button (Google Identity Services).
 * It runs on this page, so Google's popup says "to continue to <this site>" instead of
 * naming the Supabase project. Google gives us a signed ID token; the server action
 * hands it to Supabase, which verifies it and starts the session.
 */

type GoogleCredentialResponse = { credential: string };
type GoogleId = {
  initialize(config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    nonce: string;
    ux_mode?: "popup" | "redirect";
    use_fedcm_for_prompt?: boolean;
    use_fedcm_for_button?: boolean;
    itp_support?: boolean;
  }): void;
  renderButton(parent: HTMLElement, options: Record<string, unknown>): void;
};
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

/** Random value; Google gets its SHA-256 hash, Supabase gets the original to compare. */
async function makeNonce(): Promise<{ raw: string; hashed: string }> {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const raw = btoa(String.fromCharCode(...bytes));
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  const hashed = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
  return { raw, hashed };
}

type Props = {
  clientId: string;
  locale: string;
  next?: string;
  text: "signin_with" | "signup_with" | "continue_with";
  disabled?: boolean;
  onResult: (state: AuthFormState) => void;
  /** Shown instead when Google's script can't load (ad blocker, blocked network). */
  fallback: React.ReactNode;
};

/** How long to wait for Google's script before showing the fallback. */
const LOAD_TIMEOUT_MS = 5000;

export function GoogleSignInButton({
  clientId,
  locale,
  next,
  text,
  disabled,
  onResult,
  fallback,
}: Props) {
  const container = useRef<HTMLDivElement>(null);
  // Google's script is loaded per language (`hl`), so remember which one is ready.
  const [readyLocale, setReadyLocale] = useState<string | null>(null);
  const scriptReady = readyLocale === locale;
  const [failed, setFailed] = useState(false);
  const [isPending, startTransition] = useTransition();
  // Bumped after a failed try: a nonce works once, so the button is set up again.
  const [attempt, setAttempt] = useState(0);

  const render = useCallback(async () => {
    const el = container.current;
    const gis = window.google?.accounts?.id;
    if (!el || !gis) return;

    const nonce = await makeNonce();
    gis.initialize({
      client_id: clientId,
      nonce: nonce.hashed,
      ux_mode: "popup",
      use_fedcm_for_button: true,
      itp_support: true,
      callback: ({ credential }) => {
        startTransition(async () => {
          const result = await signInWithGoogleIdToken({
            credential,
            nonce: nonce.raw,
            locale,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            next,
          });
          // On success the action redirects, so we only get here on an error.
          onResult(result);
          setAttempt((n) => n + 1);
        });
      },
    });
    el.replaceChildren();
    gis.renderButton(el, {
      type: "standard",
      theme: "outline",
      size: "large",
      shape: "pill",
      text,
      logo_alignment: "center",
      locale,
      width: Math.min(el.clientWidth || 400, 400),
    });
  }, [clientId, locale, next, text, onResult]);

  useEffect(() => {
    if (scriptReady) void render();
  }, [scriptReady, render, attempt]);

  useEffect(() => {
    if (scriptReady) return;
    const timer = setTimeout(() => setFailed(true), LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [scriptReady]);

  const busy = disabled || isPending;
  const showFallback = failed && !scriptReady;
  return (
    <>
      <Script
        key={locale}
        src={`https://accounts.google.com/gsi/client?hl=${encodeURIComponent(locale)}`}
        strategy="afterInteractive"
        onReady={() => setReadyLocale(locale)}
        onError={() => setFailed(true)}
      />
      {showFallback && fallback}
      <div
        ref={container}
        aria-busy={busy || !scriptReady}
        className={cn(
          "flex min-h-11 justify-center",
          !scriptReady && "bg-ink/5 animate-pulse rounded-full",
          busy && "pointer-events-none opacity-60",
          showFallback && "hidden",
        )}
      />
    </>
  );
}
