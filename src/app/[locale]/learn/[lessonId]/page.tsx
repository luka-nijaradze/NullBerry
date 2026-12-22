import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { LessonBuddy } from "@/components/lesson/LessonBuddy";
import { LessonMarkdown } from "@/components/lesson/LessonMarkdown";
import { LessonSessionProvider, type LessonStats } from "@/components/lesson/LessonSession";
import { LessonStatsBar } from "@/components/lesson/LessonStatsBar";
import { NoCopy } from "@/components/lesson/NoCopy";
import { LessonWorkspace } from "@/components/lesson/LessonWorkspace";
import { Badge, buttonStyles } from "@/components/ui";
import { isLocale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { requireUser } from "@/lib/auth/session";
import {
  getAdjacentLessons,
  getAllLessons,
  getLesson,
  getLessonsBySection,
  localize,
} from "@/lib/content";
import { isLessonUnlocked } from "@/lib/progress/path";
import { getLearnerProgress } from "@/lib/progress/queries";

// Pre-build every lesson page (the [locale] layout adds both languages).
export function generateStaticParams() {
  return getAllLessons().map((lesson) => ({ lessonId: lesson.id }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/learn/[lessonId]">): Promise<Metadata> {
  const { locale, lessonId } = await params;
  const lesson = getLesson(lessonId);
  if (!lesson || !isLocale(locale)) return {};
  return { title: localize(lesson.title, locale) };
}

/*
 * The page itself doesn't read the URL. LessonContent does, inside <Suspense>.
 * That way Next.js can prefetch one shared "shell" for every lesson link, and only the
 * lesson-specific part depends on which URL was clicked (instant navigation).
 */
export default function LessonPage({ params }: PageProps<"/[locale]/learn/[lessonId]">) {
  return (
    <Suspense fallback={<LessonSkeleton />}>
      <LessonContent params={params} />
    </Suspense>
  );
}

async function LessonContent({ params }: Pick<PageProps<"/[locale]/learn/[lessonId]">, "params">) {
  const { locale, lessonId } = await params;
  const lesson = getLesson(lessonId);
  if (!isLocale(locale) || !lesson) notFound();
  setRequestLocale(locale);
  // Lessons are for signed-in learners only: visitors go to /login and come back here after.
  const user = await requireUser(locale, `/${locale}/learn/${lesson.id}`);

  // Lessons unlock one by one: a locked lesson sends the learner back to their path.
  // If progress can't be read, don't lock anyone out.
  const progress = await getLearnerProgress(user.id);
  const course = getAllLessons().map((l) => l.id);
  const canOpen = (id: string) =>
    !progress || isLessonUnlocked(course, progress.completedLessonIds, id);
  if (!canOpen(lesson.id)) redirect(`/${locale}/dashboard`);

  const t = await getTranslations("Lesson");
  const tSections = await getTranslations("Sections");
  const { previous, next } = getAdjacentLessons(lesson.id);
  const sectionTotal = getLessonsBySection(lesson.section).length;
  const { exercise } = lesson;

  const taskCard = (
    <div className="border-sun-400 bg-sun-100 rounded-2xl border-2 p-4">
      <h2 className="text-sun-700 mb-1 text-sm font-black tracking-wide uppercase">
        🎯 {t("task")}
      </h2>
      <LessonMarkdown>{localize(exercise.instructions, locale)}</LessonMarkdown>
    </div>
  );

  const content = (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-6 sm:gap-6 sm:px-5 sm:py-8">
      {progress && <LessonStatsBar loadout={progress.loadout} />}

      {/* Title row */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/dashboard" className={buttonStyles({ variant: "ghost", size: "sm" })}>
            ← {t("backToCourse")}
          </Link>
          <Badge tone={lesson.section}>{tSections(`${lesson.section}.name`)}</Badge>
          <span className="text-ink/85 text-sm font-bold">
            {t("lessonOf", { current: lesson.order, total: sectionTotal })}
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-black sm:text-4xl">{localize(lesson.title, locale)}</h1>
          <Badge tone="sun" className="text-base">
            ⭐ {t("xp", { xp: lesson.xp })}
          </Badge>
        </div>
      </div>

      {/* Explanation (left) and workspace (right). Stacked on phones. */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* The explanation can't be copied: learners type the code themselves. */}
        <article className="border-line rounded-3xl border-2 bg-white p-5 shadow-[0_6px_0_var(--color-line)] sm:p-6">
          <NoCopy className="flex flex-col gap-4">
            <LessonMarkdown>{localize(lesson.body, locale)}</LessonMarkdown>
            {progress && <LessonBuddy outfit={progress.loadout} />}
            {/* On phones the task sits right above the editor instead (below). */}
            <div className="hidden lg:block">{taskCard}</div>
          </NoCopy>
        </article>

        <div className="flex flex-col gap-4">
          <NoCopy className="lg:hidden">{taskCard}</NoCopy>

          {/* `key` resets the editor state when moving to another lesson. */}
          <LessonWorkspace
            key={lesson.id}
            lessonId={lesson.id}
            exercise={{
              language: exercise.language,
              starterCode: exercise.starterCode,
              html: exercise.html,
              checks: exercise.checks,
            }}
            xp={lesson.xp}
            nextLessonId={next?.id}
          />
        </div>
      </div>

      {/* Previous / next */}
      <nav className="flex justify-between gap-4">
        {previous ? (
          <Link href={`/learn/${previous.id}`} className={buttonStyles({ variant: "secondary" })}>
            ← {t("previous")}
          </Link>
        ) : (
          <span />
        )}
        {next && canOpen(next.id) && (
          <Link href={`/learn/${next.id}`} className={buttonStyles()}>
            {t("next")} →
          </Link>
        )}
      </nav>
    </main>
  );

  if (!progress) return content;
  // Shared by the stats bar, Nully and the workspace, so a passed check updates them together.
  const initialStats: LessonStats = {
    totalXp: progress.profile.total_xp,
    streak: progress.streak,
    activeToday: progress.activeToday,
    xpToday: progress.dailyGoal.earned,
    dailyGoalXp: progress.dailyGoal.goal,
    coins: progress.coins,
  };
  return <LessonSessionProvider initial={initialStats}>{content}</LessonSessionProvider>;
}

/** Grey placeholder blocks shown for a moment while a lesson loads. */
function LessonSkeleton() {
  return (
    <main
      aria-busy
      className="mx-auto flex w-full max-w-7xl flex-1 animate-pulse flex-col gap-6 px-5 py-8"
    >
      <div className="bg-ink/10 h-8 w-48 rounded-xl" />
      <div className="bg-ink/10 h-10 w-2/3 rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="bg-ink/10 h-96 rounded-3xl" />
        <div className="bg-ink/10 h-96 rounded-3xl" />
      </div>
    </main>
  );
}
