"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState, useState } from "react";
import { BerryMascot } from "@/components/mascot/BerryMascot";
import { Button, Card } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { signInWithGoogle, type AuthFormState } from "@/lib/auth/actions";
import { cn } from "@/lib/cn";
import { GoogleSignInButton } from "./GoogleSignInButton";

/** Public Google OAuth client ID. When set, Google's own button is used, so Google names this site. */
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

type AuthFormProps = {
  mode: "login" | "signup";
  action: (state: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  /** Where to go after logging in (validated again on the server). */
  next?: string;
  /** An error passed in the URL, e.g. from an expired email link. */
  initialError?: "callback";
};

/** One form for both log in and sign up. Errors come back from the Server Action. */
export function AuthForm({ mode, action, next, initialError }: AuthFormProps) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const isSignup = mode === "signup";

  // useActionState runs the Server Action and gives us its latest result + a pending flag.
  const [state, formAction, isPending] = useActionState(
    (prev: AuthFormState, formData: FormData) => {
      // Send the browser's timezone so "today" for streaks is the user's today.
      formData.set("timezone", Intl.DateTimeFormat().resolvedOptions().timeZone);
      return action(prev, formData);
    },
    {},
  );

  // "Continue with Google" is its own small form, so it has its own result and pending flag.
  const [googleState, googleAction, isGooglePending] = useActionState(
    (prev: AuthFormState, formData: FormData) => {
      formData.set("timezone", Intl.DateTimeFormat().resolvedOptions().timeZone);
      return signInWithGoogle(prev, formData);
    },
    {},
  );
  // Result of Google's own button (only set when sign-in failed).
  const [gisState, setGisState] = useState<AuthFormState>({});

  if (state.checkEmail) {
    return (
      <Card className="flex flex-col items-center gap-3 text-center">
        <BerryMascot mood="excited" size={72} />
        <h1 className="text-2xl font-black">{t("checkEmailTitle")}</h1>
        <p className="text-ink-soft">{t("checkEmailText", { email: state.checkEmail })}</p>
      </Card>
    );
  }

  const formError = state.error ?? googleState.error ?? gisState.error ?? initialError;

  // Goes through Supabase's redirect: used without a client ID, or when Google's script is blocked.
  const googleRedirectForm = (
    <form action={googleAction}>
      <input type="hidden" name="locale" value={locale} />
      {next && <input type="hidden" name="next" value={next} />}
      <Button
        type="submit"
        variant="secondary"
        size="lg"
        fullWidth
        disabled={isGooglePending || isPending}
      >
        <GoogleLogo />
        {isGooglePending ? t("submitting") : t("continueWithGoogle")}
      </Button>
    </form>
  );

  return (
    <Card className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <BerryMascot mood="happy" size={56} />
        <h1 className="text-3xl font-black">{isSignup ? t("signupTitle") : t("loginTitle")}</h1>
        <p className="text-ink-soft">{isSignup ? t("signupSubtitle") : t("loginSubtitle")}</p>
      </div>

      {formError && (
        <p role="alert" className="bg-berry-light text-berry-deep rounded-2xl p-3 font-bold">
          {t(`errors.${formError}`)}
        </p>
      )}

      {GOOGLE_CLIENT_ID ? (
        <GoogleSignInButton
          clientId={GOOGLE_CLIENT_ID}
          locale={locale}
          next={next}
          text={isSignup ? "signup_with" : "continue_with"}
          disabled={isPending}
          onResult={setGisState}
          fallback={googleRedirectForm}
        />
      ) : (
        googleRedirectForm
      )}

      <div className="text-ink-soft flex items-center gap-3 text-sm font-bold">
        <span className="bg-line h-0.5 flex-1 rounded-full" />
        {t("or")}
        <span className="bg-line h-0.5 flex-1 rounded-full" />
      </div>

      <form action={formAction} className="flex flex-col gap-4" noValidate>
        <input type="hidden" name="locale" value={locale} />
        {next && <input type="hidden" name="next" value={next} />}

        {isSignup && (
          <Field
            label={t("displayName")}
            name="displayName"
            autoComplete="nickname"
            defaultValue={state.values?.displayName}
            error={state.fieldErrors?.displayName && t(`errors.${state.fieldErrors.displayName}`)}
          />
        )}
        <Field
          label={t("email")}
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          error={state.fieldErrors?.email && t(`errors.${state.fieldErrors.email}`)}
        />
        <Field
          label={t("password")}
          name="password"
          type="password"
          autoComplete={isSignup ? "new-password" : "current-password"}
          hint={isSignup ? t("passwordHint") : undefined}
          error={state.fieldErrors?.password && t(`errors.${state.fieldErrors.password}`)}
        />

        <Button type="submit" size="lg" disabled={isPending || isGooglePending} className="mt-2">
          {isPending ? t("submitting") : isSignup ? t("createAccount") : t("login")}
        </Button>
      </form>

      <p className="text-ink-soft text-center">
        {isSignup ? t("haveAccount") : t("noAccount")}{" "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="text-flame-700 font-extrabold hover:underline"
        >
          {isSignup ? t("login") : t("signup")}
        </Link>
      </p>
    </Card>
  );
}

type FieldProps = {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  defaultValue?: string;
  hint?: string;
  error?: string | false;
};

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  defaultValue,
  hint,
  error,
}: FieldProps) {
  const id = `field-${name}`;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-extrabold">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn(
          "h-12 rounded-2xl border-2 bg-white px-4 text-base transition outline-none",
          "focus:border-css focus:ring-css/20 focus:ring-4",
          error ? "border-berry" : "border-line",
        )}
      />
      {error ? (
        <p id={`${id}-error`} className="text-berry-deep text-sm font-bold">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-ink-soft text-sm">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

/** Google's "G" mark in its official colors (Google's branding rules ask for this). */
function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
      />
    </svg>
  );
}
