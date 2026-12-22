"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { toOutcome, type CheckerPayload } from "@/lib/checker/protocol";
import type { CheckOutcome } from "@/lib/checker/types";
import type { Check, Exercise } from "@/lib/content/schema";
import { completeLesson, type CompleteLessonResult } from "@/lib/progress/actions";
import { playSound } from "@/lib/sound/player";
import { CheckResults } from "./CheckResults";
import { CodeEditor } from "./CodeEditor";
import { useLessonSession } from "./LessonSession";
import { Preview } from "./Preview";

/** If the preview hasn't answered by then, something is stuck. */
const CHECK_TIMEOUT_MS = 5000;

type LessonWorkspaceProps = {
  lessonId: string;
  /** Only the parts the browser needs — the solution is never sent to the client. */
  exercise: Pick<Exercise, "language" | "starterCode" | "html" | "checks">;
  xp: number;
  nextLessonId?: string;
};

type CheckRun = { runId: string; checks: Check[] };

/** Editor, live preview, the "Check answer" button and the feedback. */
export function LessonWorkspace({ lessonId, exercise, xp, nextLessonId }: LessonWorkspaceProps) {
  const t = useTranslations("Lesson");
  const tChecker = useTranslations("Checker");
  const [code, setCode] = useState(exercise.starterCode);
  const [checkRun, setCheckRun] = useState<CheckRun | null>(null);
  const [outcome, setOutcome] = useState<CheckOutcome | null>(null);
  /** What the server saved for a passed answer ("saving" while the request runs). */
  const [saved, setSaved] = useState<CompleteLessonResult | "saving" | null>(null);
  /** True right after a paste from outside the editor was refused (until the next edit). */
  const [pasteBlocked, setPasteBlocked] = useState(false);
  const isChecking = checkRun !== null && outcome === null;
  const isJs = exercise.language === "js";
  const resultsRef = useRef<HTMLDivElement>(null);
  // Stats bar + Nully (null when the page couldn't load the learner's progress).
  const session = useLessonSession();
  const setReaction = session?.setReaction;
  const applyResult = session?.applyResult;

  const consoleText = useMemo(
    () => ({ empty: t("consoleEmpty"), timeout: t("consoleTimeout") }),
    [t],
  );

  function handleCodeChange(value: string) {
    setCode(value);
    setCheckRun(null); // back to the live preview; the last feedback stays visible
    setPasteBlocked(false);
    setReaction?.("idle");
  }

  function handleCheck() {
    setOutcome(null);
    setSaved(null);
    setReaction?.("checking");
    setCheckRun({ runId: crypto.randomUUID(), checks: exercise.checks });
  }

  const handleBlockedPaste = useCallback(() => {
    setPasteBlocked(true);
    setReaction?.("paste");
  }, [setReaction]);

  /** Shows the result and plays a matching sound (a happy chime or a friendly "bonk"). */
  const showOutcome = useCallback(
    (result: CheckOutcome) => {
      setOutcome(result);
      setReaction?.(
        result.status === "passed" ? "passed" : result.status === "failed" ? "failed" : "error",
      );
      if (result.status !== "passed") {
        playSound("fail");
        return;
      }
      playSound("success");
      // Ask the server to record the completion. It decides the XP, coins, streak and unlocks,
      // and refreshes the page (header, "Next lesson" link) once it's saved.
      setSaved("saving");
      completeLesson(lessonId, code)
        .then((progress) => {
          setSaved(progress);
          applyResult?.(progress);
          if (progress.status === "saved" && progress.leveledUp) {
            setTimeout(() => playSound("levelUp"), 450);
          }
        })
        .catch(() => setSaved({ status: "error" }));
    },
    [lessonId, code, setReaction, applyResult],
  );

  const handleCheckerMessage = useCallback(
    (_runId: string, payload: CheckerPayload) => showOutcome(toOutcome(exercise.checks, payload)),
    [exercise.checks, showOutcome],
  );

  // Safety net: never leave the learner stuck on "Checking…".
  useEffect(() => {
    if (!isChecking) return;
    const timer = setTimeout(() => showOutcome({ status: "timeout" }), CHECK_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [isChecking, showOutcome]);

  // Bring the feedback on screen if it opened below the fold (it often does on phones).
  useEffect(() => {
    if (outcome) resultsRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [outcome]);

  return (
    <div className="flex flex-col gap-4">
      <Panel
        title={t("editorLabel")}
        action={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleCodeChange(exercise.starterCode)}
            disabled={code === exercise.starterCode}
          >
            {/* Just the icon on phones, so the header stays on one line */}
            <span aria-hidden>↺</span>
            <span className="sr-only sm:not-sr-only">{t("reset")}</span>
          </Button>
        }
      >
        <CodeEditor
          language={exercise.language}
          value={code}
          onChange={handleCodeChange}
          label={t("editorLabel")}
          onBlockedPaste={handleBlockedPaste}
        />
        {pasteBlocked && (
          <p
            role="status"
            className="animate-pop border-sun-400 bg-sun-100 border-t-2 px-4 py-2 text-sm font-bold"
          >
            ✍️ {t("pasteBlocked")}
          </p>
        )}
      </Panel>

      <Button variant="success" size="lg" onClick={handleCheck} disabled={isChecking}>
        {isChecking ? tChecker("checking") : `✓ ${tChecker("check")}`}
      </Button>

      {/* aria-live: screen readers announce the result when it appears */}
      <div ref={resultsRef} aria-live="polite" className="scroll-mt-20 scroll-mb-4">
        {outcome && (
          <CheckResults outcome={outcome} xp={xp} saved={saved} nextLessonId={nextLessonId} />
        )}
      </div>

      <Panel
        title={isJs ? t("consoleTitle") : t("previewTitle")}
        action={<span className="text-ink-soft text-xs font-bold">● {t("livePreview")}</span>}
      >
        <Preview
          title={isJs ? t("consoleTitle") : t("previewTitle")}
          language={exercise.language}
          code={code}
          html={exercise.html}
          consoleText={consoleText}
          check={checkRun ?? undefined}
          onCheckerMessage={handleCheckerMessage}
        />
      </Panel>
    </div>
  );
}

function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="border-line overflow-hidden rounded-3xl border-2 bg-white shadow-[0_6px_0_var(--color-line)]">
      <header className="border-line bg-cream flex min-h-12 items-center justify-between gap-3 border-b-2 px-4 py-1.5">
        <h2 className="text-ink-soft min-w-0 truncate text-sm font-black tracking-wide uppercase">
          {title}
        </h2>
        {action}
      </header>
      {children}
    </section>
  );
}
