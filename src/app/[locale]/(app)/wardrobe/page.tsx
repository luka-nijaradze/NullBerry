import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { WardrobeClient } from "@/components/profile/WardrobeClient";
import { buttonStyles, Card } from "@/components/ui";
import { isLocale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/lib/auth/session";
import { getLearnerProgress } from "@/lib/progress/queries";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/wardrobe">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Wardrobe" });
  return { title: t("title") };
}

export default function WardrobePage({ params }: PageProps<"/[locale]/wardrobe">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-5 py-10">
      <Suspense fallback={<div className="bg-ink/10 h-96 animate-pulse rounded-3xl" />}>
        <WardrobeContent params={params} />
      </Suspense>
    </main>
  );
}

async function WardrobeContent({ params }: Pick<PageProps<"/[locale]/wardrobe">, "params">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const user = await requireUser(locale, `/${locale}/wardrobe`);
  const [progress, t] = await Promise.all([
    getLearnerProgress(user.id),
    getTranslations({ locale, namespace: "Wardrobe" }),
  ]);
  if (!progress) {
    return (
      <Card>
        <p className="font-bold">{t("loadError")}</p>
      </Card>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black sm:text-4xl">👕 {t("title")}</h1>
          <p className="text-ink-soft">{t("subtitle")}</p>
        </div>
        <Link href="/dashboard" className={buttonStyles({ variant: "ghost", size: "sm" })}>
          ← {t("back")}
        </Link>
      </div>
      <WardrobeClient
        displayName={progress.profile.display_name}
        level={progress.level.level}
        coins={progress.coins}
        ownedIds={[...progress.owned]}
        initialLoadout={progress.loadout}
      />
    </>
  );
}
