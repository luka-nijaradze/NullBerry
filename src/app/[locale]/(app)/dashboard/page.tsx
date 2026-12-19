import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { BerryMascot } from "@/components/mascot/BerryMascot";
import { buttonStyles, Card } from "@/components/ui";
import { isLocale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { getProfile, requireUser } from "@/lib/auth/session";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/dashboard">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Dashboard" });
  return { title: t("title") };
}

// Placeholder: the real dashboard (level, XP bar, streak, goal) is built in step 9.
export default function DashboardPage({ params }: PageProps<"/[locale]/dashboard">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-5 py-12">
      <Suspense fallback={<div className="bg-ink/10 h-40 animate-pulse rounded-3xl" />}>
        <Greeting params={params} />
      </Suspense>
    </main>
  );
}

async function Greeting({ params }: Pick<PageProps<"/[locale]/dashboard">, "params">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Protected: not signed in → redirected to /login?next=/<locale>/dashboard
  const user = await requireUser(locale, `/${locale}/dashboard`);
  const profile = await getProfile(user.id);
  const t = await getTranslations({ locale, namespace: "Dashboard" });

  return (
    <Card className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
      <BerryMascot mood="happy" size={72} />
      <div className="flex-1">
        <h1 className="text-3xl font-black">
          {t("greeting", { name: profile?.display_name ?? user.email })}
        </h1>
        <p className="text-ink-soft">{t("comingSoon")}</p>
      </div>
      <Link href="/#sections" className={buttonStyles()}>
        {t("startLearning")}
      </Link>
    </Card>
  );
}
