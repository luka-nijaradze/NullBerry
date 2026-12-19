import type { Metadata } from "next";
import { isLocale } from "@/i18n/locales";
import { getTranslations } from "next-intl/server";
import { AuthForm } from "@/components/auth/AuthForm";
import { signUp } from "@/lib/auth/actions";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/signup">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Auth" });
  return { title: t("signup") };
}

export default function SignupPage() {
  return <AuthForm mode="signup" action={signUp} />;
}
