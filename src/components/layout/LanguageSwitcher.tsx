"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_LABELS, LOCALES } from "@/i18n/locales";

/** EN | ქა toggle. Keeps you on the same page and only swaps the language part of the URL. */
export function LanguageSwitcher() {
  const t = useTranslations("LanguageSwitcher");
  const locale = useLocale();
  const pathname = usePathname(); // current path WITHOUT the locale, e.g. "/learn"
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <div
      role="group"
      aria-label={t("label")}
      className="flex rounded-lg border border-zinc-200 p-0.5 text-sm dark:border-zinc-800"
    >
      {LOCALES.map((option) => {
        const isActive = option === locale;
        return (
          <button
            key={option}
            type="button"
            lang={option}
            title={LOCALE_LABELS[option].long}
            aria-pressed={isActive}
            disabled={isPending}
            onClick={() => startTransition(() => router.replace(pathname, { locale: option }))}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              isActive
                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
            }`}
          >
            {LOCALE_LABELS[option].short}
          </button>
        );
      })}
    </div>
  );
}
