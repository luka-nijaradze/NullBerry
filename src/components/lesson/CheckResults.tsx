"use client";

import { useLocale, useTranslations } from "next-intl";
import { BerryMascot } from "@/components/mascot/BerryMascot";
import { buttonStyles, Confetti } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import type { CheckOutcome, CheckResult } from "@/lib/checker/types";
import { cn } from "@/lib/cn";
import { InlineCode } from "./InlineCode";

type CheckResultsProps = {
  outcome: CheckOutcome;
  xp: number;
  nextLessonId?: string;
};

/** The feedback card shown after "Check answer". */
export function CheckResults({ outcome, xp, nextLessonId }: CheckResultsProps) {
  const t = useTranslations("Checker");
  const tLesson = useTranslations("Lesson");

  if (outcome.status === "passed") {
    return (
      <Box tone="leaf" className="animate-pop relative">
        <Confetti />
        <div className="flex items-center gap-4">
          <div className="animate-pop shrink-0">
            <BerryMascot mood="excited" size={64} />
          </div>
          <div className="flex-1">
            <h2 className="text-leaf-dark text-2xl font-black">{t("passedTitle")}</h2>
            <p className="font-bold">{t("passedText", { xp })}</p>
          </div>
          {nextLessonId && (
            <Link
              href={`/learn/${nextLessonId}`}
              className={buttonStyles({ variant: "success", className: "shrink-0" })}
            >
              {tLesson("next")} →
            </Link>
          )}
        </div>
      </Box>
    );
  }

  if (outcome.status === "failed") {
    const passed = outcome.results.filter((r) => r.passed).length;
    return (
      <Box tone="berry" className="animate-wiggle">
        <h2 className="text-berry-dark text-xl font-black">{t("failedTitle")}</h2>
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
        <h2 className="text-berry-dark text-xl font-black">{t("codeErrorTitle")}</h2>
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
      <h2 className="text-sun-600 text-xl font-black">{t(`${key}Title`)}</h2>
      <p className="text-ink-soft">{t(`${key}Text`)}</p>
    </Box>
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
          result.passed ? "bg-leaf" : "bg-berry",
        )}
      >
        <span aria-hidden>{result.passed ? "✓" : "✗"}</span>
        <span className="sr-only">{result.passed ? t("passedCheck") : t("failedCheck")}</span>
      </span>
      <div className="flex flex-col gap-1">
        <span className="font-bold">
          <InlineCode text={result.message[locale as "en" | "ka"]} />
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
