// The languages the app supports. Used by lesson content and by next-intl routing.
export const LOCALES = ["en", "es", "ru", "ka"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** Narrows any string (e.g. a URL segment) to a supported locale. */
export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Each language's name written in that language, for the switcher. */
export const LOCALE_LABELS: Record<Locale, { short: string; long: string }> = {
  en: { short: "EN", long: "English" },
  es: { short: "ES", long: "Español" },
  ru: { short: "RU", long: "Русский" },
  ka: { short: "ქა", long: "ქართული" },
};
