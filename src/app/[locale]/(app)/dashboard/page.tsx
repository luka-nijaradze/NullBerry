import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { BerryMascot } from "@/components/mascot/BerryMascot";
import { LearningPath, type PathUnit } from "@/components/path/LearningPath";
import { CosmeticThumb } from "@/components/profile/CosmeticThumb";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { buttonStyles, Card, ProgressBar } from "@/components/ui";
import { isLocale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/lib/auth/session";
import { cn } from "@/lib/cn";
import { getAllLessons, localize, SECTIONS } from "@/lib/content";
import { COSMETICS, getCosmetic, nextUnlockLevel } from "@/lib/cosmetics/catalog";
import { getLessonStates } from "@/lib/progress/path";
import { getLearnerProgress } from "@/lib/progress/queries";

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
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-5 py-8">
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
  const [progress, t] = await Promise.all([
    getLearnerProgress(user.id),
    getTranslations({ locale, namespace: "Dashboard" }),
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

  // Lessons unlock one at a time, in course order.
  const allLessons = getAllLessons();
  const states = getLessonStates(
    allLessons.map((lesson) => lesson.id),
    completedLessonIds,
  );
  const units: PathUnit[] = SECTIONS.map((section) => ({
    section,
    lessons: allLessons
      .filter((lesson) => lesson.section === section)
      .map((lesson) => ({
        id: lesson.id,
        order: lesson.order,
        title: localize(lesson.title, locale),
        state: states.get(lesson.id) ?? "locked",
      })),
  }));
  const currentLesson = allLessons.find((lesson) => states.get(lesson.id) === "current");
  const doneCount = allLessons.filter((lesson) => states.get(lesson.id) === "done").length;

  const upcomingLevel = nextUnlockLevel(level.level);
  const upcomingItems = upcomingLevel
    ? COSMETICS.filter((item) => item.level === upcomingLevel)
    : [];
  const title = getCosmetic(loadout.title);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      {/* Sidebar: on top on phones, on the right on wide screens */}
      <aside className="flex flex-col gap-4 lg:order-last">
        {/* Mini profile */}
        <Card className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <ProfileAvatar loadout={loadout} size={64} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xl font-black">{profile.display_name}</p>
              {title && (
                <p className="text-flame-700 truncate text-sm font-extrabold">
                  {localize(title.name, locale)}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-sm font-extrabold">
              <span>
                ⭐ {t("level", { level: level.level })}{" "}
                <span className="text-sun-700 ml-1">🪙 {progress.coins}</span>
              </span>
              <span className="text-ink-soft">
                {level.xpIntoLevel} / {level.xpForThisLevel} XP
              </span>
            </div>
            <ProgressBar
              value={level.progress}
              label={t("xpToNext", { level: level.level + 1 })}
              tone="sun"
            />
          </div>
          <Link href="/wardrobe" className={buttonStyles({ variant: "secondary", size: "sm" })}>
            👕 {t("customize")}
          </Link>
        </Card>

        {/* Streak + daily goal + lessons done */}
        <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
          <StatTile
            icon="🔥"
            value={streak}
            label={t("streakTitle")}
            hint={activeToday ? t("streakSafe") : streak > 0 ? t("streakAtRisk") : t("streakStart")}
            dim={!activeToday}
          />
          <StatTile
            icon={dailyGoal.isMet ? "🎯" : "🏁"}
            value={`${dailyGoal.earned}/${dailyGoal.goal}`}
            label={t("goalTitle")}
            hint={t("goalProgress", { earned: dailyGoal.earned, goal: dailyGoal.goal })}
            bar={dailyGoal.progress}
          />
          <StatTile
            icon="📚"
            value={`${doneCount}/${allLessons.length}`}
            label={t("lessonsTitle")}
            hint={t("totalXp", { xp: profile.total_xp })}
          />
        </div>

        {/* Next reward (wide screens only: on phones the path comes first) */}
        <Card className="hidden flex-col gap-3 lg:flex">
          <h2 className="text-lg font-black">🎁 {t("nextUnlockTitle")}</h2>
          {upcomingLevel ? (
            <>
              <p className="text-ink-soft text-sm font-bold">
                {t("nextUnlockText", { level: upcomingLevel })}
              </p>
              <ul className="grid grid-cols-2 gap-2">
                {upcomingItems.slice(0, 4).map((item) => (
                  <li
                    key={item.id}
                    className="border-line flex flex-col items-center gap-1 rounded-2xl border-2 p-2 text-center"
                  >
                    <CosmeticThumb item={item} locale={locale} />
                    <span className="text-xs font-bold">{localize(item.name, locale)}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-ink-soft font-bold">{t("allUnlocked")}</p>
          )}
        </Card>
      </aside>

      {/* The learning path */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black sm:text-4xl">
              {t("greeting", { name: profile.display_name })}
            </h1>
            <p className="text-ink-soft font-bold">
              {currentLesson ? t("pathHint") : t("courseComplete")}
            </p>
          </div>
          {currentLesson && (
            <Link href={`/learn/${currentLesson.id}`} className={buttonStyles()}>
              {doneCount === 0 ? t("startLearning") : t("continue")} →
            </Link>
          )}
        </div>
        <LearningPath
          units={units}
          outfit={{ hat: loadout.hat, eyewear: loadout.eyewear, skin: loadout.skin }}
        />
      </div>
    </div>
  );
}

function StatTile({
  icon,
  value,
  label,
  hint,
  bar,
  dim = false,
}: {
  icon: string;
  value: string | number;
  label: string;
  hint: string;
  /** Optional progress (0 to 1) shown under the value on wide screens. */
  bar?: number;
  dim?: boolean;
}) {
  return (
    <Card className="flex flex-col items-center gap-1 px-1.5 py-3 text-center lg:items-start lg:p-5 lg:text-left">
      {/* On phones the label goes last, so the numbers line up even when a label wraps. */}
      <p className="text-ink-soft order-last text-[0.7rem] leading-tight font-black uppercase lg:order-none lg:text-xs lg:tracking-wide">
        {label}
      </p>
      <p
        className={cn(
          "flex flex-col items-center text-xl font-black whitespace-nowrap tabular-nums lg:flex-row lg:gap-2 lg:text-3xl",
          dim && "opacity-60",
        )}
      >
        <span aria-hidden>{icon}</span>
        {value}
      </p>
      {bar !== undefined && (
        <ProgressBar value={bar} label={label} tone="leaf" className="hidden h-3 lg:block" />
      )}
      <p className="text-ink-soft hidden text-sm font-bold lg:block">{hint}</p>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div aria-busy className="grid animate-pulse gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="flex flex-col items-center gap-7">
        <div className="bg-ink/10 h-28 w-full rounded-3xl" />
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bg-ink/10 h-20 w-20 rounded-full" />
        ))}
      </div>
      <div className="bg-ink/10 order-first h-64 rounded-3xl lg:order-last" />
    </div>
  );
}
