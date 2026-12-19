"use client";

import { useLocale, useTranslations } from "next-intl";
import { useActionState } from "react";
import { BerryMascot } from "@/components/mascot/BerryMascot";
import { Button, Card } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { AuthFormState } from "@/lib/auth/actions";
import { cn } from "@/lib/cn";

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

  if (state.checkEmail) {
    return (
      <Card className="flex flex-col items-center gap-3 text-center">
        <BerryMascot mood="excited" size={72} />
        <h1 className="text-2xl font-black">{t("checkEmailTitle")}</h1>
        <p className="text-ink-soft">{t("checkEmailText", { email: state.checkEmail })}</p>
      </Card>
    );
  }

  const formError = state.error ?? initialError;

  return (
    <Card className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-2 text-center">
        <BerryMascot mood="happy" size={56} />
        <h1 className="text-3xl font-black">{isSignup ? t("signupTitle") : t("loginTitle")}</h1>
        <p className="text-ink-soft">{isSignup ? t("signupSubtitle") : t("loginSubtitle")}</p>
      </div>

      {formError && (
        <p role="alert" className="bg-berry-light text-berry-dark rounded-2xl p-3 font-bold">
          {t(`errors.${formError}`)}
        </p>
      )}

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

        <Button type="submit" size="lg" disabled={isPending} className="mt-2">
          {isPending ? t("submitting") : isSignup ? t("createAccount") : t("login")}
        </Button>
      </form>

      <p className="text-ink-soft text-center">
        {isSignup ? t("haveAccount") : t("noAccount")}{" "}
        <Link
          href={isSignup ? "/login" : "/signup"}
          className="text-flame-600 font-extrabold hover:underline"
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
        <p id={`${id}-error`} className="text-berry-dark text-sm font-bold">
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
