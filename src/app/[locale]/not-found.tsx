import { useTranslations } from "next-intl";
import { BerryMascot } from "@/components/mascot/BerryMascot";
import { buttonStyles } from "@/components/ui";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("NotFound");
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <BerryMascot mood="sleepy" size={110} />
      <h1 className="text-4xl font-black">{t("title")}</h1>
      <p className="text-ink/85 text-lg font-semibold">{t("description")}</p>
      <Link href="/" className={buttonStyles({ className: "mt-2" })}>
        {t("back")}
      </Link>
    </main>
  );
}
