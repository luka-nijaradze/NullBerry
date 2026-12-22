import type { Locale } from "@/i18n/locales";
import { cn } from "@/lib/cn";
import { localize } from "@/lib/content/schema";
import { getCosmetic, type Loadout } from "@/lib/cosmetics/catalog";
import { ProfileAvatar } from "./ProfileAvatar";

type ProfileCardProps = {
  displayName: string;
  loadout: Loadout;
  locale: Locale;
  /** Already-translated "Level {n}" text. */
  levelLabel: string;
  /** Optional buttons on the right (e.g. "Customize"). */
  actions?: React.ReactNode;
  /** Keep the centered phone layout on wide screens too, for narrow columns. */
  stackedOnLarge?: boolean;
  className?: string;
};

/**
 * The learner's profile header: banner, avatar with frame, name and title.
 * A plain component (no server or client APIs), so it renders on the dashboard AND as the
 * live preview in the wardrobe.
 */
export function ProfileCard({
  displayName,
  loadout,
  locale,
  levelLabel,
  actions,
  stackedOnLarge = false,
  className,
}: ProfileCardProps) {
  const banner = getCosmetic(loadout.banner);
  const title = getCosmetic(loadout.title);
  const darkBanner = loadout.banner === "banner-galaxy";
  return (
    <section
      className={cn(
        "border-line overflow-hidden rounded-3xl border-2 bg-white shadow-[0_6px_0_var(--color-line)]",
        className,
      )}
    >
      <div className="h-28 sm:h-32" style={{ background: banner?.background }} aria-hidden />
      <div
        className={cn(
          "flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end",
          stackedOnLarge && "lg:flex-col lg:items-stretch",
        )}
      >
        <ProfileAvatar
          loadout={loadout}
          size={104}
          className={cn("-mt-16 self-center sm:self-auto", stackedOnLarge && "lg:self-center")}
        />
        <div
          className={cn(
            "flex min-w-0 flex-1 flex-col items-center gap-1 text-center sm:items-start sm:pt-3 sm:text-left",
            stackedOnLarge && "lg:items-center lg:pt-0 lg:text-center",
          )}
        >
          <h2 className="text-3xl font-black break-words">{displayName}</h2>
          <div
            className={cn(
              "flex flex-wrap items-center justify-center gap-2 sm:justify-start",
              stackedOnLarge && "lg:justify-center",
            )}
          >
            {title && (
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-sm font-extrabold",
                  darkBanner ? "bg-ink text-sun-100" : "bg-flame-100 text-flame-700",
                )}
              >
                {localize(title.name, locale)}
              </span>
            )}
            <span className="bg-sun-100 text-sun-700 rounded-full px-3 py-1 text-sm font-extrabold">
              ⭐ {levelLabel}
            </span>
          </div>
        </div>
        {actions && <div className="flex justify-center gap-2">{actions}</div>}
      </div>
    </section>
  );
}
