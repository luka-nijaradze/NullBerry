"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { isLocale, LOCALE_LABELS, LOCALES, type Locale } from "@/i18n/locales";
import { cn } from "@/lib/cn";

/**
 * Language picker. Keeps you on the same page and only swaps the language part of the URL.
 * Wide screens get a row of buttons (EN | ES | RU | ქა); phones get a compact dropdown,
 * because four buttons don't fit in the header next to the login buttons.
 */
export function LanguageSwitcher() {
  const t = useTranslations("LanguageSwitcher");
  const locale = useLocale();
  const pathname = usePathname(); // current path WITHOUT the locale, e.g. "/learn"
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const switchTo = (option: Locale) =>
    startTransition(() => router.replace(pathname, { locale: option }));

  return (
    <>
      <label className="sm:hidden">
        <span className="sr-only">{t("label")}</span>
        <select
          value={locale}
          disabled={isPending}
          onChange={(event) => {
            if (isLocale(event.target.value)) switchTo(event.target.value);
          }}
          className="border-line text-ink rounded-2xl border-2 bg-white px-2 py-1.5 text-sm font-extrabold"
        >
          {LOCALES.map((option) => (
            <option key={option} value={option} lang={option}>
              {LOCALE_LABELS[option].short}
            </option>
          ))}
        </select>
      </label>

      <div
        role="group"
        aria-label={t("label")}
        className="border-line hidden rounded-2xl border-2 bg-white p-1 text-sm sm:flex"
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
              onClick={() => switchTo(option)}
              className={cn(
                "rounded-xl px-3 py-1 font-extrabold transition",
                isActive ? "bg-ink text-white" : "text-ink-soft hover:bg-flame-100 hover:text-ink",
              )}
            >
              {LOCALE_LABELS[option].short}
            </button>
          );
        })}
      </div>
    </>
  );
}
