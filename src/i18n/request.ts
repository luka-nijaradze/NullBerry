import { getRequestConfig } from "next-intl/server";
import { isLocale } from "./locales";
import { routing } from "./routing";

// Runs for each request on the server: decides the locale and loads its messages.
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = isLocale(requested) ? requested : routing.defaultLocale;

  return {
    locale,
    // Only the active language's file is loaded, not both.
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
