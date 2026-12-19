import { useTranslations } from "next-intl";
import { FlameMascot } from "@/components/mascot/FlameMascot";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/site";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function SiteHeader() {
  const t = useTranslations("Header");
  return (
    <header className="border-line bg-cream/90 sticky top-0 z-20 border-b-2 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-5">
        <Link
          href="/"
          aria-label={t("homeLink")}
          className="group flex items-center gap-2 text-xl font-black tracking-tight"
        >
          <span className="group-hover:animate-wiggle">
            <FlameMascot size={28} animated={false} />
          </span>
          {siteConfig.name}
        </Link>
        <LanguageSwitcher />
      </div>
    </header>
  );
}
