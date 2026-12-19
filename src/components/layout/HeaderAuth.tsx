import { getLocale, getTranslations } from "next-intl/server";
import { buttonStyles } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { signOut } from "@/lib/auth/actions";
import { getCurrentUser } from "@/lib/auth/session";

/** Log in / Sign up buttons, or Dashboard + Log out when signed in. Reads cookies → used inside <Suspense>. */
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
        <Link
          href="/signup"
          className={buttonStyles({ size: "sm", className: "hidden sm:inline-flex" })}
        >
          {t("signup")}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/dashboard" className={buttonStyles({ variant: "ghost", size: "sm" })}>
        {t("dashboard")}
      </Link>
      <form action={signOut}>
        <input type="hidden" name="locale" value={locale} />
        <button type="submit" className={buttonStyles({ variant: "secondary", size: "sm" })}>
          {t("logout")}
        </button>
      </form>
    </div>
  );
}
