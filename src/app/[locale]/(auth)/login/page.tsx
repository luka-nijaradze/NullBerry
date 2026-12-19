import type { Metadata } from "next";
import { isLocale } from "@/i18n/locales";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { signIn } from "@/lib/auth/actions";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/login">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Auth" });
  return { title: t("login") };
}

export default function LoginPage({ searchParams }: PageProps<"/[locale]/login">) {
  // ?next=… and ?error=… are URL data, so they're read inside <Suspense>.
  return (
    <Suspense fallback={<AuthForm mode="login" action={signIn} />}>
      <LoginForm searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginForm({ searchParams }: Pick<PageProps<"/[locale]/login">, "searchParams">) {
  const { next, error } = await searchParams;
  return (
    <AuthForm
      mode="login"
      action={signIn}
      next={typeof next === "string" ? next : undefined}
      initialError={error === "callback" ? "callback" : undefined}
    />
  );
}
