import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { BerryMascot } from "@/components/mascot/BerryMascot";
import { ProfileCard } from "@/components/profile/ProfileCard";
import { buttonStyles, Card, ProgressBar } from "@/components/ui";
import { isLocale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/lib/auth/session";
import { getLessonsBySection, SECTIONS } from "@/lib/content";
import { COSMETICS, nextUnlockLevel } from "@/lib/cosmetics/catalog";
import { cn } from "@/lib/cn";
import { getLearnerProgress } from "@/lib/progress/queries";
import { sectionStyles } from "@/lib/section-styles";
import { CosmeticThumb } from "@/components/profile/CosmeticThumb";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/dashboard">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Dashboard" });
  return { title: t("title") };
}

export default function DashboardPage({ params }: PageProps<"/[locale]/dashboard">) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-5 py-10">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent params={params} />
      </Suspense>
    </main>
  );
}

async function DashboardContent({ params }: Pick<PageProps<"/[locale]/dashboard">, "params">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Protected: not signed in → redirected to /login?next=/<locale>/dashboard
  const user = await requireUser(locale, `/${locale}/dashboard`);
  const [progress, t, tSections] = await Promise.all([
    getLearnerProgress(user.id),
    getTranslations({ locale, namespace: "Dashboard" }),
    getTranslations({ locale, namespace: "Sections" }),
  ]);

  if (!progress) {
    return (
      <Card className="flex flex-col items-center gap-4 text-center">
        <BerryMascot mood="sleepy" size={72} />
        <p className="font-bold">{t("loadError")}</p>
      </Card>
    );
  }

  const { profile, level, loadout, streak, activeToday, dailyGoal, completedLessonIds } = progress;
  const upcomingLevel = nextUnlockLevel(level.level);
  const upcomingItems = upcomingLevel
    ? COSMETICS.filter((item) => item.level === upcomingLevel)
    : [];

  // Where to continue: the first lesson in course order that isn't done yet.
  const sections = SECTIONS.map((section) => {
    const lessons = getLessonsBySection(section);
    const done = lessons.filter((lesson) => completedLessonIds.has(lesson.id)).length;
    return { section, lessons, done };
  });
  const nextLesson = sections
    .flatMap((s) => s.lessons)
    .find((lesson) => !completedLessonIds.has(lesson.id));

  return (
    <>
      <ProfileCard
        displayName={profile.display_name}
        loadout={loadout}
        locale={locale}
        levelLabel={t("level", { level: level.level })}
        actions={
          <Link href="/wardrobe" className={buttonStyles({ variant: "secondary" })}>
            👕 {t("customize")}
          </Link>
        }
      />

      {/* Level, streak, daily goal */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="flex flex-col gap-3">
          <h2 className="text-ink-soft text-sm font-black tracking-wide uppercase">
            {t("levelTitle")}
          </h2>
          <p className="text-4xl font-black">⭐ {level.level}</p>
          <ProgressBar
            value={level.progress}
            label={t("xpToNext", { level: level.level + 1 })}
            tone="sun"
          />
          <p className="text-ink-soft text-sm font-bold">
            {t("xpProgress", {
              current: level.xpIntoLevel,
              total: level.xpForThisLevel,
              level: level.level + 1,
            })}
          </p>
          <p className="text-ink-soft text-sm">{t("totalXp", { xp: profile.total_xp })}</p>
        </Card>

        <Card className="flex flex-col gap-3">
          <h2 className="text-ink-soft text-sm font-black tracking-wide uppercase">
            {t("streakTitle")}
          </h2>
          <p className={cn("text-4xl font-black", !activeToday && "opacity-60")}>🔥 {streak}</p>
          <p className="text-ink-soft text-sm font-bold">
            {activeToday ? t("streakSafe") : streak > 0 ? t("streakAtRisk") : t("streakStart")}
          </p>
          <p className="text-ink-soft text-sm">
            {t("longestStreak", { days: profile.longest_streak })}
          </p>
        </Card>

        <Card className="flex flex-col gap-3">
          <h2 className="text-ink-soft text-sm font-black tracking-wide uppercase">
            {t("goalTitle")}
          </h2>
          <p className="text-4xl font-black">{dailyGoal.isMet ? "🎯" : "🏁"}</p>
          <ProgressBar value={dailyGoal.progress} label={t("goalTitle")} tone="leaf" />
          <p className="text-ink-soft text-sm font-bold">
            {t("goalProgress", { earned: dailyGoal.earned, goal: dailyGoal.goal })}
          </p>
        </Card>
      </div>

      {/* Continue + next unlock */}
      <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
        <Card className="flex flex-col gap-4">
          <h2 className="text-2xl font-black">{t("courseTitle")}</h2>
          <ul className="flex flex-col gap-4">
            {sections.map(({ section, lessons, done }) => (
              <li key={section} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 font-bold">
                  <span className={sectionStyles[section].text}>
                    {sectionStyles[section].glyph} {tSections(`${section}.name`)}
                  </span>
                  <span className="text-ink-soft text-sm">
                    {t("lessonsDone", { done, total: lessons.length })}
                  </span>
                </div>
                <ProgressBar
                  value={lessons.length ? done / lessons.length : 0}
                  label={tSections(`${section}.name`)}
                  tone="flame"
                />
              </li>
            ))}
          </ul>
          {nextLesson ? (
            <Link
              href={`/learn/${nextLesson.id}`}
              className={buttonStyles({ size: "lg", className: "self-start" })}
            >
              {completedLessonIds.size === 0 ? t("startLearning") : t("continue")} →
            </Link>
          ) : (
            <p className="text-leaf-dark text-lg font-black">{t("courseComplete")}</p>
          )}
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="text-2xl font-black">{t("nextUnlockTitle")}</h2>
          {upcomingLevel ? (
            <>
              <p className="text-ink-soft font-bold">
                {t("nextUnlockText", { level: upcomingLevel })}
              </p>
              <ul className="grid grid-cols-2 gap-3">
                {upcomingItems.map((item) => (
                  <li
                    key={item.id}
                    className="border-line flex flex-col items-center gap-2 rounded-2xl border-2 p-3 text-center"
                  >
                    <CosmeticThumb item={item} locale={locale} />
                    <span className="text-sm font-bold">{item.name[locale]}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-ink-soft font-bold">{t("allUnlocked")}</p>
          )}
        </Card>
      </div>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy className="flex animate-pulse flex-col gap-6">
      <div className="bg-ink/10 h-56 rounded-3xl" />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="bg-ink/10 h-44 rounded-3xl" />
        <div className="bg-ink/10 h-44 rounded-3xl" />
        <div className="bg-ink/10 h-44 rounded-3xl" />
      </div>
    </div>
  );
}
