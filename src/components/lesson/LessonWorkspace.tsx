"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui";
import type { Exercise } from "@/lib/content/schema";
import { CodeEditor } from "./CodeEditor";
import { Preview } from "./Preview";

type LessonWorkspaceProps = {
  /** Only the parts the browser needs — the solution is never sent to the client. */
  exercise: Pick<Exercise, "language" | "starterCode" | "html">;
};

/** Editor on top, live preview below. Owns the learner's code while they work. */
export function LessonWorkspace({ exercise }: LessonWorkspaceProps) {
  const t = useTranslations("Lesson");
  const [code, setCode] = useState(exercise.starterCode);
  const isJs = exercise.language === "js";

  return (
    <div className="flex flex-col gap-4">
      <Panel
        title={t("editorLabel")}
        action={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCode(exercise.starterCode)}
            disabled={code === exercise.starterCode}
          >
            ↺ {t("reset")}
          </Button>
        }
      >
        <CodeEditor
          language={exercise.language}
          value={code}
          onChange={setCode}
          label={t("editorLabel")}
        />
      </Panel>

      <Panel
        title={isJs ? t("consoleTitle") : t("previewTitle")}
        action={<span className="text-ink-soft text-xs font-bold">● {t("livePreview")}</span>}
      >
        <Preview
          title={isJs ? t("consoleTitle") : t("previewTitle")}
          language={exercise.language}
          code={code}
          html={exercise.html}
          consoleEmptyText={t("consoleEmpty")}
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
      <header className="border-line bg-cream flex h-12 items-center justify-between border-b-2 px-4">
        <h2 className="text-ink-soft text-sm font-black tracking-wide uppercase">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}
