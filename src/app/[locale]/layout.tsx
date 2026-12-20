import type { Metadata } from "next";
import { Geist_Mono, Noto_Sans_Georgian, Nunito } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BackgroundShapes } from "@/components/layout/BackgroundShapes";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SoundEffects } from "@/components/sound/SoundEffects";
import { isLocale } from "@/i18n/locales";
import { routing } from "@/i18n/routing";
import "../globals.css";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Nunito has no Georgian letters. The browser uses this font only for the characters Nunito is missing.
const notoGeorgian = Noto_Sans_Georgian({ variable: "--font-georgian", subsets: ["georgian"] });

// Build both language versions of every page ahead of time (static HTML = fast).
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: { default: t("title"), template: `%s · ${t("title")}` },
    description: t("description"),
  };
}

// The root layout: every page is inside /en/..., /es/..., /ru/... or /ka/..., so <html lang> is always correct.
export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  // Lets server components below read the locale without making the page dynamic.
  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      className={`${nunito.variable} ${geistMono.variable} ${notoGeorgian.variable} h-full antialiased`}
    >
      <body className="relative isolate flex min-h-full flex-col">
        <BackgroundShapes />
        <SoundEffects />
        <NextIntlClientProvider>
          <SiteHeader />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
