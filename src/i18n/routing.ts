import { defineRouting } from "next-intl/routing";
import { DEFAULT_LOCALE, LOCALES } from "./locales";

/**
 * URLs always start with the language: /en/learn, /es/learn, /ru/learn, /ka/learn.
 * Visiting "/" redirects to the best match for the browser's language (Accept-Language),
 * and the last choice is remembered in a cookie.
 */
export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
});
