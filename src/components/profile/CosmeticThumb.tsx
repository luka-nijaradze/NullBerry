import { BerryMascot } from "@/components/mascot/BerryMascot";
import type { Locale } from "@/i18n/locales";
import { cn } from "@/lib/cn";
import { localize } from "@/lib/content/schema";
import { DEFAULT_LOADOUT, type Cosmetic } from "@/lib/cosmetics/catalog";
import { ProfileAvatar } from "./ProfileAvatar";

/** A small picture of one cosmetic, for the wardrobe grid and "next unlock" lists. */
export function CosmeticThumb({
  item,
  locale,
  dimmed = false,
}: {
  item: Cosmetic;
  locale: Locale;
  dimmed?: boolean;
}) {
  const fade = dimmed && "opacity-40 grayscale";
  switch (item.slot) {
    case "hat":
    case "eyewear":
    case "skin":
      return (
        <div className={cn("flex h-20 items-end justify-center pt-3", fade)}>
          <BerryMascot size={52} animated={false} outfit={{ [item.slot]: item.id }} />
        </div>
      );
    case "frame":
      return (
        <div className={cn("flex h-20 items-center justify-center", fade)}>
          <ProfileAvatar loadout={{ ...DEFAULT_LOADOUT, frame: item.id }} size={52} />
        </div>
      );
    case "banner":
      return (
        <div
          className={cn("border-line h-20 w-full rounded-xl border-2", fade)}
          style={{ background: item.background }}
        />
      );
    case "title":
      return (
        <div className={cn("flex h-20 items-center justify-center", fade)}>
          <span className="bg-flame-100 text-flame-700 rounded-full px-3 py-1 text-xs font-extrabold">
            {localize(item.name, locale)}
          </span>
        </div>
      );
  }
}
