import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { BerryMascot } from "@/components/mascot/BerryMascot";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/lib/site";
import { HeaderAuth } from "./HeaderAuth";
import { SoundToggle } from "@/components/sound/SoundToggle";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function SiteHeader() {
  const t = useTranslations("Header");
  return (
    <header className="border-b-ink/10 sticky top-0 z-20 border-b-2 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-3 px-5">
        <Link
          href="/"
          aria-label={t("homeLink")}
          className="group flex items-center gap-2 text-xl font-black tracking-tight"
        >
          <span className="group-hover:animate-wiggle">
            <BerryMascot size={28} animated={false} />
          </span>
          <span className="hidden sm:inline">{siteConfig.name}</span>
        </Link>
        <div className="flex items-center gap-2">
          {/* The rest of the header is static; only the login state waits for the request. */}
          <Suspense fallback={<div className="bg-ink/10 h-9 w-32 animate-pulse rounded-xl" />}>
            <HeaderAuth />
          </Suspense>
          <SoundToggle />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
