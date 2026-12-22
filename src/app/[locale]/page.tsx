import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { BerryMascot } from "@/components/mascot/BerryMascot";
import { InteractiveMascot } from "@/components/mascot/InteractiveMascot";
import { CosmeticThumb } from "@/components/profile/CosmeticThumb";
import { Badge, buttonStyles, Card, ProgressBar } from "@/components/ui";
import { isLocale, type Locale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { cn } from "@/lib/cn";
import { getAllLessons, getLessonsBySection, localize, SECTIONS } from "@/lib/content";
import { getCosmetic } from "@/lib/cosmetics/catalog";
import { sectionStyles } from "@/lib/section-styles";

const STEPS = ["learn", "code", "streak"] as const;
/** A few rewards to show off, from early to late levels. */
const SHOWCASE = ["hat-party", "eyewear-shades", "hat-wizard", "hat-crown"];

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Home");
  const tSections = await getTranslations("Sections");
  const tMascot = await getTranslations("Mascot");
  const totalLessons = getAllLessons().length;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-24 px-5 py-12 sm:py-16">
      {/* Hero */}
      <section className="grid items-center gap-12 md:grid-cols-[1.15fr_1fr]">
        <div className="flex flex-col items-start gap-5">
          <Badge tone="flame">{t("badge")}</Badge>
          <h1 className="text-4xl leading-[1.05] font-black tracking-tight sm:text-6xl">
            {t("titleStart")}{" "}
            {/* An inline background (cloned onto each line) so the marker follows the words
                when the phrase wraps, instead of spanning the widest line. */}
            <span className="bg-[linear-gradient(to_top,transparent_0.06em,var(--color-sun-400)_0.06em,var(--color-sun-400)_0.36em,transparent_0.36em)] box-decoration-clone px-1">
              {t("titleHighlight")}
            </span>
          </h1>
          <p className="text-ink/85 max-w-lg text-lg font-semibold sm:text-xl">{t("subtitle")}</p>
          <Suspense fallback={<HeroActions signedIn={false} />}>
            <HeroActionsForUser />
          </Suspense>
          <ul className="text-ink-soft mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm font-extrabold">
            <li>📚 {t("stats.lessons", { count: totalLessons })}</li>
            <li>🧩 {t("stats.courses", { count: SECTIONS.length })}</li>
            <li>🌍 {t("stats.languages")}</li>
          </ul>
        </div>

        <PathPreview
          start={t("preview.start")}
          streak={t("demo.streak", { count: 7 })}
          level={t("demo.level", { level: 4 })}
          goal={t("demo.dailyGoal")}
          mascotLabel={tMascot("poke")}
        />
      </section>

      {/* Course sections */}
      <section id="sections" className="flex scroll-mt-24 flex-col gap-6">
        <div>
          <h2 className="text-3xl font-black sm:text-4xl">{t("sectionsTitle")}</h2>
          <p className="text-ink-soft mt-1 text-lg font-bold">{t("sectionsSubtitle")}</p>
        </div>
        <ol className="grid gap-6 sm:grid-cols-3">
          {SECTIONS.map((section, index) => {
            const style = sectionStyles[section];
            const lessons = getLessonsBySection(section);
            const shown = lessons.slice(0, 4);
            return (
              <li
                key={section}
                className={cn(
                  "flex h-full flex-col rounded-3xl border-2 bg-white p-6",
                  "transition duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:-rotate-1",
                  style.card,
                )}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={cn(
                      "inline-flex h-12 min-w-12 items-center justify-center rounded-2xl px-2 font-mono text-lg font-bold",
                      style.icon,
                    )}
                    aria-hidden
                  >
                    {style.glyph}
                  </span>
                  <span className="text-ink-soft text-sm font-extrabold">
                    {t("unit", { number: index + 1 })}
                  </span>
                </div>
                <h3 className="mt-4 text-2xl font-black">{tSections(`${section}.name`)}</h3>
                <p className="text-ink-soft mt-1">{tSections(`${section}.description`)}</p>
                <ul className="mt-4 flex flex-col gap-1.5 text-sm font-bold">
                  {shown.map((lesson) => (
                    <li key={lesson.id} className="flex items-center gap-2">
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black",
                          style.icon,
                        )}
                        aria-hidden
                      >
                        {lesson.order}
                      </span>
                      {localize(lesson.title, locale)}
                    </li>
                  ))}
                </ul>
                <p className={cn("mt-auto pt-4 text-sm font-extrabold", style.text)}>
                  {lessons.length > shown.length
                    ? t("moreLessons", { count: lessons.length - shown.length })
                    : t("lessonCount", { count: lessons.length })}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* How it works */}
      <section id="how" className="flex scroll-mt-24 flex-col gap-6">
        <h2 className="text-3xl font-black sm:text-4xl">{t("howTitle")}</h2>
        <ol className="grid gap-6 sm:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step}>
              <Card
                className={cn(
                  "group h-full transition duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2",
                  index % 2 === 0 ? "hover:-rotate-2" : "hover:rotate-2",
                )}
              >
                <span className="bg-sun-400 group-hover:animate-wiggle flex h-10 w-10 items-center justify-center rounded-full text-lg font-black">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-xl font-black">{t(`steps.${step}.title`)}</h3>
                <p className="text-ink-soft mt-1">{t(`steps.${step}.text`)}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>

      {/* Rewards */}
      <section className="grid items-center gap-8 md:grid-cols-[1fr_1.2fr]">
        <div className="flex flex-col gap-3">
          <h2 className="text-3xl font-black sm:text-4xl">{t("rewardsTitle")}</h2>
          <p className="text-ink-soft text-lg font-bold">{t("rewardsText")}</p>
        </div>
        <RewardShowcase locale={locale} levelLabel={(level) => t("rewardLevel", { level })} />
      </section>

      {/* Final call to action */}
      <section className="bg-flame-600 relative flex flex-col items-center gap-5 overflow-hidden rounded-[2rem] px-6 py-12 text-center text-white shadow-[0_8px_0_var(--color-flame-700)]">
        <BerryMascot mood="excited" size={88} />
        <h2 className="max-w-xl text-3xl font-black sm:text-4xl">{t("finalTitle")}</h2>
        <p className="max-w-md text-lg font-bold text-white">{t("finalText")}</p>
        <Suspense fallback={<FinalAction signedIn={false} />}>
          <FinalActionForUser />
        </Suspense>
      </section>
    </main>
  );
}

/* ---- Buttons that change when the visitor is already signed in ---- */

async function HeroActionsForUser() {
  return <HeroActions signedIn={Boolean(await getCurrentUser())} />;
}

async function HeroActions({ signedIn }: { signedIn: boolean }) {
  const t = await getTranslations("Home");
  if (signedIn) {
    return (
      <div className="mt-2 flex flex-wrap gap-4">
        <Link href="/dashboard" className={buttonStyles({ size: "lg" })}>
          {t("ctaContinue")} →
        </Link>
      </div>
    );
  }
  return (
    <div className="mt-2 flex flex-wrap gap-4">
      <Link href="/signup" className={buttonStyles({ size: "lg" })}>
        {t("ctaSignup")}
      </Link>
      <Link href="/login" className={buttonStyles({ variant: "secondary", size: "lg" })}>
        {t("ctaLogin")}
      </Link>
    </div>
  );
}

async function FinalActionForUser() {
  return <FinalAction signedIn={Boolean(await getCurrentUser())} />;
}

async function FinalAction({ signedIn }: { signedIn: boolean }) {
  const t = await getTranslations("Home");
  return (
    <Link
      href={signedIn ? "/dashboard" : "/signup"}
      className={buttonStyles({
        variant: "secondary",
        size: "lg",
        className: "text-flame-700 border-white",
      })}
    >
      {signedIn ? t("ctaContinue") : t("ctaSignup")} →
    </Link>
  );
}

/* ---- Illustrations ---- */

/** A small, static picture of the learning path: two lessons done, one to start, one locked. */
function PathPreview({
  start,
  streak,
  level,
  goal,
  mascotLabel,
}: {
  start: string;
  streak: string;
  level: string;
  goal: string;
  mascotLabel: string;
}) {
  const node = "flex h-16 w-16 items-center justify-center rounded-full pb-1 text-2xl font-black";
  return (
    <div className="relative mx-auto flex w-full max-w-sm flex-col items-center">
      <div
        aria-hidden
        className="border-line relative flex w-full flex-col items-center gap-5 rounded-[2rem] border-2 bg-white/80 px-6 pt-8 pb-40 shadow-[0_6px_0_var(--color-line)]"
      >
        <span className={cn(node, sectionStyles.html.node, "-translate-x-10")}>✓</span>
        <span className={cn(node, sectionStyles.html.node, "translate-x-6")}>✓</span>
        <span className="relative mt-14 translate-x-12">
          {/* Speech bubble with a pointer, close to "3" so it can't be read as labelling the ✓ above. */}
          <span className="animate-float bg-ink absolute -top-10 left-1/2 z-10 -translate-x-1/2 rounded-xl px-3 py-1 text-xs font-black whitespace-nowrap text-white uppercase">
            {start}
            <span className="border-t-ink absolute top-full left-1/2 -translate-x-1/2 border-x-[6px] border-t-[6px] border-x-transparent" />
          </span>
          <span className="bg-css-light absolute -inset-2.5 animate-pulse rounded-full" />
          <span className={cn(node, sectionStyles.css.node, "relative h-20 w-20")}>3</span>
        </span>
        <span
          className={cn(
            node,
            "text-ink/40 translate-x-2 bg-[#e6e0ef] shadow-[inset_0_-7px_0_#cfc6de]",
          )}
        >
          🔒
        </span>
      </div>
      <div className="absolute top-24 left-4">
        <InteractiveMascot size={96} label={mascotLabel} />
      </div>
      <Card aria-hidden className="animate-pop absolute right-0 -bottom-6 left-0 mx-4 rotate-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-flame-600 text-xl font-black">🔥 {streak}</span>
          <Badge tone="sun">{level}</Badge>
        </div>
        <p className="text-ink-soft mt-3 mb-2 text-sm font-bold">{goal}</p>
        <ProgressBar value={0.65} label={goal} />
      </Card>
    </div>
  );
}

function RewardShowcase({
  locale,
  levelLabel,
}: {
  locale: Locale;
  levelLabel: (level: number) => string;
}) {
  const items = SHOWCASE.map(getCosmetic).filter((item) => item !== undefined);
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {items.map((item, index) => (
        <li key={item.id}>
          <Card
            className={cn(
              "flex h-full flex-col items-center justify-between gap-2 p-4 text-center",
              index % 2 === 0 ? "-rotate-2" : "rotate-2",
            )}
          >
            <CosmeticThumb item={item} locale={locale} />
            <span className="text-sm font-black">{localize(item.name, locale)}</span>
            <Badge tone="sun">⭐ {levelLabel(item.level)}</Badge>
          </Card>
        </li>
      ))}
    </ul>
  );
}
