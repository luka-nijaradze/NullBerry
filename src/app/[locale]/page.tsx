import { getTranslations, setRequestLocale } from "next-intl/server";
import { getLessonsBySection, SECTIONS } from "@/lib/content";
import { isLocale } from "@/i18n/locales";
import { notFound } from "next/navigation";

// Temporary landing page: proves translations, plural rules and lesson data work together.
// The designed landing page comes in the polish step.
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Home");
  const tSections = await getTranslations("Sections");

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-12 px-6 py-16">
      <section className="flex flex-col items-center gap-4 text-center">
        <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-medium text-orange-700 dark:bg-orange-950 dark:text-orange-300">
          {t("badge")}
        </span>
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">{t("title")}</h1>
        <p className="max-w-xl text-lg text-zinc-600 dark:text-zinc-400">{t("subtitle")}</p>
        <a
          href="#sections"
          className="mt-2 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600"
        >
          {t("cta")}
        </a>
      </section>

      <section id="sections" className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold">{t("sectionsTitle")}</h2>
        <ul className="grid gap-4 sm:grid-cols-3">
          {SECTIONS.map((section) => (
            <li
              key={section}
              className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800"
            >
              <h3 className="text-lg font-semibold">{tSections(`${section}.name`)}</h3>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                {tSections(`${section}.description`)}
              </p>
              <p className="mt-3 text-sm font-medium text-orange-600 dark:text-orange-400">
                {t("lessonCount", { count: getLessonsBySection(section).length })}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
