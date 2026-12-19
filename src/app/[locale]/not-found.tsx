import { useTranslations } from "next-intl";
import { FlameMascot } from "@/components/mascot/FlameMascot";
import { buttonStyles } from "@/components/ui";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("NotFound");
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <FlameMascot mood="sleepy" size={110} />
      <h1 className="text-4xl font-black">{t("title")}</h1>
      <p className="text-ink-soft text-lg">{t("description")}</p>
      <Link href="/" className={buttonStyles({ className: "mt-2" })}>
        {t("back")}
      </Link>
    </main>
  );
}
