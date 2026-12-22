import { getLocale, getTranslations } from "next-intl/server";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { buttonStyles } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { signOut } from "@/lib/auth/actions";
import { getCurrentUser, getProfile } from "@/lib/auth/session";
import { resolveLoadout } from "@/lib/cosmetics/catalog";
import { getLevelProgress } from "@/lib/gamification";
import { getOwnedCosmetics } from "@/lib/progress/queries";

/**
 * Log in / Sign up buttons, or the learner's avatar (level, coins) + Log out when signed in.
 * Reads cookies → used inside <Suspense>. Profile reads are cached per request, so pages that
 * load them too (dashboard, lessons) don't pay twice.
 */
export async function HeaderAuth() {
  const [user, t, locale] = await Promise.all([
    getCurrentUser(),
    getTranslations("Auth"),
    getLocale(),
  ]);

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login" className={buttonStyles({ variant: "ghost", size: "sm" })}>
          {t("login")}
        </Link>
        <Link href="/signup" className={buttonStyles({ size: "sm", className: "max-sm:hidden" })}>
          {t("signup")}
        </Link>
      </div>
    );
  }

  const [profile, owned] = await Promise.all([getProfile(user.id), getOwnedCosmetics(user.id)]);
  const level = profile ? getLevelProgress(profile.total_xp).level : 0;

  return (
    <div className="flex items-center gap-2">
      {profile ? (
        <Link
          href="/dashboard"
          aria-label={t("profileLink", { level, coins: profile.coins })}
          className="hover:bg-ink/5 flex items-center gap-1.5 rounded-full py-0.5 pr-2 pl-0.5 transition"
        >
          <ProfileAvatar
            loadout={resolveLoadout(profile.cosmetics, level, owned)}
            size={26}
            className="p-[3px]"
          />
          <span aria-hidden className="text-sm font-black tabular-nums">
            ⭐{level}
          </span>
          <span aria-hidden className="text-sm font-black tabular-nums max-sm:hidden">
            🪙{profile.coins}
          </span>
        </Link>
      ) : (
        <Link href="/dashboard" className={buttonStyles({ variant: "ghost", size: "sm" })}>
          {t("dashboard")}
        </Link>
      )}
      <form action={signOut}>
        <input type="hidden" name="locale" value={locale} />
        {/* Just the icon on phones: long translations don't fit in the header there. */}
        <button
          type="submit"
          title={t("logout")}
          className={buttonStyles({ variant: "secondary", size: "sm", className: "max-sm:px-2" })}
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            aria-hidden
            className="sm:hidden"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H10" />
          </svg>
          <span className="max-sm:sr-only">{t("logout")}</span>
        </button>
      </form>
    </div>
  );
}
