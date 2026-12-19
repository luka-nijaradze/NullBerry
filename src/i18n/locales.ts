// The languages the app supports. Used by lesson content now and by next-intl in step 4.
export const LOCALES = ["en", "ka"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
