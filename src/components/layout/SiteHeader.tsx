import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/site";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function SiteHeader() {
  const t = useTranslations("Header");
  return (
    <header className="border-b border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
        <Link href="/" aria-label={t("homeLink")} className="text-lg font-bold tracking-tight">
          {siteConfig.name} <span aria-hidden>🔥</span>
        </Link>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
