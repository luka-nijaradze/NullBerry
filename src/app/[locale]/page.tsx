import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { InteractiveMascot } from "@/components/mascot/InteractiveMascot";
import { Badge, buttonStyles, Card, ProgressBar } from "@/components/ui";
import { isLocale } from "@/i18n/locales";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/cn";
import { getLessonsBySection, SECTIONS } from "@/lib/content";
import { sectionStyles } from "@/lib/section-styles";

const STEPS = ["learn", "code", "streak"] as const;

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Home");
  const tSections = await getTranslations("Sections");
  const tMascot = await getTranslations("Mascot");

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-20 px-5 py-12 sm:py-20">
      {/* Hero */}
      <section className="grid items-center gap-12 md:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col items-start gap-5">
          <Badge tone="flame">{t("badge")}</Badge>
          <h1 className="text-4xl leading-tight font-black tracking-tight sm:text-6xl">
            {t("title")}
          </h1>
          <p className="text-ink/85 max-w-lg text-lg font-semibold sm:text-xl">{t("subtitle")}</p>
          <div className="mt-2 flex flex-wrap gap-4">
            <a href="#sections" className={buttonStyles({ size: "lg" })}>
              {t("cta")}
            </a>
            <a href="#how" className={buttonStyles({ variant: "secondary", size: "lg" })}>
              {t("secondaryCta")}
            </a>
          </div>
        </div>

        {/* A little preview of the game: mascot + streak card (example numbers) */}
        <div className="relative mx-auto flex w-full max-w-sm flex-col items-center">
          <InteractiveMascot size={150} label={tMascot("poke")} />
          <Card className="animate-pop -mt-4 w-full rotate-2">
            <div className="flex items-center justify-between">
              <span className="text-flame-600 text-2xl font-black">
                🔥 {t("demo.streak", { count: 7 })}
              </span>
              <Badge tone="sun">{t("demo.level", { level: 4 })}</Badge>
            </div>
            <p className="text-ink-soft mt-4 mb-2 text-sm font-bold">{t("demo.dailyGoal")}</p>
            <ProgressBar value={0.65} label={t("demo.dailyGoal")} />
          </Card>
        </div>
      </section>

      {/* Course sections */}
      <section id="sections" className="flex scroll-mt-24 flex-col gap-6">
        <h2 className="text-3xl font-black">{t("sectionsTitle")}</h2>
        <ul className="grid gap-6 sm:grid-cols-3">
          {SECTIONS.map((section) => {
            const style = sectionStyles[section];
            const lessons = getLessonsBySection(section);
            return (
              <li key={section}>
                <Link
                  href={lessons[0] ? `/learn/${lessons[0].id}` : "/"}
                  className={cn(
                    "flex h-full flex-col rounded-3xl border-2 bg-white p-6",
                    "transition duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:-rotate-1 active:translate-y-0 active:scale-[0.98]",
                    style.card,
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex h-12 min-w-12 items-center justify-center rounded-2xl px-2 font-mono text-lg font-bold",
                      style.icon,
                    )}
                    aria-hidden
                  >
                    {style.glyph}
                  </span>
                  <h3 className="mt-4 text-2xl font-black">{tSections(`${section}.name`)}</h3>
                  <p className="text-ink-soft mt-1">{tSections(`${section}.description`)}</p>
                  <p
                    className={cn(
                      "mt-auto flex justify-between pt-4 text-sm font-extrabold",
                      style.text,
                    )}
                  >
                    <span>{t("lessonCount", { count: lessons.length })}</span>
                    <span>{t("start")} →</span>
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* How it works */}
      <section id="how" className="flex scroll-mt-24 flex-col gap-6">
        <h2 className="text-3xl font-black">{t("howTitle")}</h2>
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
    </main>
  );
}
