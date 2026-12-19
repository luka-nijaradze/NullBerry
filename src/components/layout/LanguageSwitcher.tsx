"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_LABELS, LOCALES } from "@/i18n/locales";
import { cn } from "@/lib/cn";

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
      className="border-line flex rounded-2xl border-2 bg-white p-1 text-sm"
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
  );
}
