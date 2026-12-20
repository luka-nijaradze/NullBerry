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
        <button type="submit" className={buttonStyles({ variant: "secondary", size: "sm" })}>
          {t("logout")}
        </button>
      </form>
    </div>
  );
}
