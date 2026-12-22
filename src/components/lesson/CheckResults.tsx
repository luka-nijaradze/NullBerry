"use client";

import { useLocale, useTranslations } from "next-intl";
import { BerryMascot } from "@/components/mascot/BerryMascot";
import { Button, buttonStyles, Confetti } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { CheckOutcome, CheckResult } from "@/lib/checker/types";
import { cn } from "@/lib/cn";
import { localize } from "@/lib/content/schema";
import { getCosmetic } from "@/lib/cosmetics/catalog";
import type { CoinReward } from "@/lib/gamification/coins";
import type { CompleteLessonResult } from "@/lib/progress/actions";
import { InlineCode } from "./InlineCode";

type CheckResultsProps = {
  outcome: CheckOutcome;
  xp: number;
  /** What the server saved after a pass ("saving" while it's working). */
  saved?: CompleteLessonResult | "saving" | null;
  nextLessonId?: string;
};

/** The feedback card shown after "Check answer". */
export function CheckResults({ outcome, xp, saved, nextLessonId }: CheckResultsProps) {
  const t = useTranslations("Checker");
  const tLesson = useTranslations("Lesson");

  if (outcome.status === "passed") {
    return (
      <Box tone="leaf" className="animate-pop relative">
        <Confetti />
        <div className="flex flex-wrap items-center gap-4">
          <div className="animate-pop shrink-0">
            <BerryMascot mood="excited" size={64} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-leaf-deep text-2xl font-black">{t("passedTitle")}</h2>
            <p className="font-bold">
              <SavedLine saved={saved} xp={xp} />
            </p>
          </div>
          {/* The next lesson opens once this one is SAVED: going earlier would find it locked. */}
          {nextLessonId && saved === "saving" && (
            <Button variant="success" disabled className="shrink-0 max-sm:w-full">
              {tLesson("next")} →
            </Button>
          )}
          {nextLessonId && saved && saved !== "saving" && saved.status === "saved" && (
            <Link
              href={`/learn/${nextLessonId}`}
              className={buttonStyles({
                variant: "success",
                className: "shrink-0 max-sm:w-full",
              })}
            >
              {tLesson("next")} →
            </Link>
          )}
        </div>
        {saved && saved !== "saving" && saved.status === "saved" && saved.coins.total > 0 && (
          <CoinsEarned coins={saved.coins} balance={saved.coinBalance} />
        )}
        {saved && saved !== "saving" && saved.status === "saved" && saved.leveledUp && (
          <LevelUp level={saved.level} unlocked={saved.unlocked} />
        )}
      </Box>
    );
  }

  if (outcome.status === "failed") {
    const passed = outcome.results.filter((r) => r.passed).length;
    return (
      <Box tone="berry" className="animate-wiggle">
        <h2 className="text-berry-deep text-xl font-black">{t("failedTitle")}</h2>
        <p className="text-ink-soft mb-3">
          {t("failedText", { passed, total: outcome.results.length })}
        </p>
        <ul className="flex flex-col gap-2">
          {outcome.results.map((result, i) => (
            <ResultRow key={i} result={result} />
          ))}
        </ul>
      </Box>
    );
  }

  if (outcome.status === "codeError") {
    return (
      <Box tone="berry">
        <h2 className="text-berry-deep text-xl font-black">{t("codeErrorTitle")}</h2>
        <p className="text-ink-soft mb-2">{t("codeErrorText")}</p>
        <pre className="bg-ink text-berry-light overflow-x-auto rounded-xl p-3 font-mono text-sm">
          {outcome.error}
        </pre>
      </Box>
    );
  }

  const key = outcome.status === "timeout" ? "timeout" : "error";
  return (
    <Box tone="sun">
      <h2 className="text-sun-700 text-xl font-black">{t(`${key}Title`)}</h2>
      <p className="text-ink-soft">{t(`${key}Text`)}</p>
    </Box>
  );
}

/** The line under "You did it!": how much XP was saved, or why it wasn't. */
function SavedLine({ saved, xp }: { saved?: CompleteLessonResult | "saving" | null; xp: number }) {
  const t = useTranslations("Progress");
  if (!saved || saved === "saving") return <>{t("saving")}</>;
  switch (saved.status) {
    case "saved":
      if (saved.alreadyCompleted) return <>{t("practice")}</>;
      return (
        <>
          {t("earned", { xp: saved.xpAwarded, total: saved.totalXp })}
          {saved.streak > 0 && <> · 🔥 {t("streak", { days: saved.streak })}</>}
          {saved.dailyGoalJustMet && <> · 🎯 {t("goalMet")}</>}
        </>
      );
    case "notSaved":
      return <>{t("notSaved", { xp })}</>;
    case "notSignedIn":
      return <>{t("notSignedIn")}</>;
    default:
      return <>{t("error")}</>;
  }
}

/** "+15 🪙" with where the coins came from (lesson, daily goal, streak, level-up). */
function CoinsEarned({ coins, balance }: { coins: CoinReward; balance: number }) {
  const t = useTranslations("Coins");
  const parts = (["lesson", "dailyGoal", "streak", "levelUp"] as const).filter((k) => coins[k] > 0);
  return (
    <div className="animate-pop mt-4 flex flex-wrap items-center gap-2">
      <span className="border-sun-400 bg-sun-100 text-sun-700 rounded-full border-2 px-3 py-0.5 font-black">
        {t("gain", { coins: coins.total })}
      </span>
      {parts.map((part) => (
        <span key={part} className="rounded-full bg-white px-3 py-1 text-sm font-extrabold">
          {t(`reasons.${part}`, { coins: coins[part] })}
        </span>
      ))}
      <span className="text-ink-soft text-sm font-bold">{t("total", { coins: balance })}</span>
    </div>
  );
}

/** Shown inside the success box when this lesson pushed the learner to a new level. */
function LevelUp({ level, unlocked }: { level: number; unlocked: string[] }) {
  const t = useTranslations("Progress");
  const locale = useLocale();
  const items = unlocked.map(getCosmetic).filter((item) => item !== undefined);
  return (
    <div className="animate-pop border-sun-400 bg-sun-100 mt-4 rounded-2xl border-2 p-4">
      <p className="text-sun-700 text-xl font-black">⭐ {t("levelUp", { level })}</p>
      {items.length > 0 && (
        <>
          <p className="mt-1 font-bold">{t("unlocked")}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {items.map((item) => (
              <li key={item.id} className="rounded-full bg-white px-3 py-1 text-sm font-extrabold">
                🛍️ {localize(item.name, locale)}
              </li>
            ))}
          </ul>
          <Link
            href="/wardrobe"
            className={buttonStyles({ variant: "secondary", size: "sm", className: "mt-3" })}
          >
            👕 {t("openWardrobe")}
          </Link>
        </>
      )}
    </div>
  );
}

function ResultRow({ result }: { result: CheckResult }) {
  const t = useTranslations("Checker");
  const locale = useLocale();
  const { detail } = result;

  return (
    <li className="flex gap-3 rounded-2xl bg-white p-3">
      <span
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-black text-white",
          result.passed ? "bg-leaf-deep" : "bg-berry-deep",
        )}
      >
        <span aria-hidden>{result.passed ? "✓" : "✗"}</span>
        <span className="sr-only">{result.passed ? t("passedCheck") : t("failedCheck")}</span>
      </span>
      <div className="flex flex-col gap-1">
        <span className="font-bold">
          <InlineCode text={localize(result.message, locale)} />
        </span>
        {!result.passed && detail && (
          <span className="text-ink-soft font-mono text-sm">
            {detail.reason === "notFound" && t("notFound", { name: detail.name })}
            {detail.reason === "threw" && t("threw", { call: detail.call, error: detail.error })}
            {detail.reason === "wrongValue" &&
              t("wrongValue", {
                call: detail.call,
                actual: detail.actual,
                expected: detail.expected,
              })}
          </span>
        )}
      </div>
    </li>
  );
}

const boxTones = {
  leaf: "border-leaf bg-leaf-light shadow-[0_6px_0_var(--color-leaf-dark)]",
  berry: "border-berry bg-berry-light shadow-[0_6px_0_var(--color-berry-dark)]",
  sun: "border-sun-400 bg-sun-100 shadow-[0_6px_0_var(--color-sun-600)]",
} as const;

function Box({
  tone,
  className,
  children,
}: {
  tone: keyof typeof boxTones;
  /** Defaults to the "pop in" animation. */
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("rounded-3xl border-2 p-5", boxTones[tone], className ?? "animate-pop")}>
      {children}
    </div>
  );
}
