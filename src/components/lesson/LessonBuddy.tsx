"use client";

import { useTranslations } from "next-intl";
import { BerryMascot, type MascotMood } from "@/components/mascot/BerryMascot";
import { cn } from "@/lib/cn";
import type { Loadout } from "@/lib/cosmetics/catalog";
import { useLessonSession, type Reaction } from "./LessonSession";

const moods: Record<Reaction, MascotMood> = {
  idle: "happy",
  checking: "happy",
  passed: "excited",
  failed: "worried",
  error: "worried",
  paste: "happy",
};

/** Nully, dressed in the learner's outfit, cheering them on next to the task. */
export function LessonBuddy({ outfit }: { outfit: Pick<Loadout, "hat" | "eyewear" | "skin"> }) {
  const session = useLessonSession();
  const t = useTranslations("Mascot.lines");
  if (!session) return null;
  const { reaction } = session;

  return (
    <div className="flex items-end gap-3">
      {/* `key` replays the little jump / wiggle each time the mood changes */}
      <div
        key={reaction}
        className={cn(
          "shrink-0",
          reaction === "passed" && "animate-boing",
          (reaction === "failed" || reaction === "error") && "animate-wiggle",
        )}
      >
        <BerryMascot
          mood={moods[reaction]}
          size={56}
          outfit={outfit}
          look={reaction === "checking" ? { x: 1, y: 0.4 } : undefined}
        />
      </div>
      {/* Speech bubble; the check results below are what screen readers announce */}
      <p
        key={`bubble-${reaction}`}
        className={cn(
          "animate-pop relative mb-6 rounded-2xl border-2 px-3 py-2 text-sm font-extrabold",
          "before:absolute before:bottom-2 before:-left-2 before:h-3 before:w-3 before:rotate-45 before:border-b-2 before:border-l-2",
          reaction === "passed"
            ? "border-leaf bg-leaf-light before:border-leaf before:bg-leaf-light"
            : reaction === "failed" || reaction === "error"
              ? "border-berry bg-berry-light before:border-berry before:bg-berry-light"
              : reaction === "paste"
                ? "border-sun-400 bg-sun-100 before:border-sun-400 before:bg-sun-100"
                : "border-line bg-cream before:border-line before:bg-cream",
        )}
      >
        {t(reaction)}
      </p>
    </div>
  );
}
