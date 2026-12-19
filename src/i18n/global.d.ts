import type messages from "../../messages/en.json";
import type { Locale } from "./locales";

// Tells next-intl our message keys and locales, so t("Home.titel") is a TypeScript error.
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof messages;
  }
}
