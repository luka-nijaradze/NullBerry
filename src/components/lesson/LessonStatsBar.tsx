"use client";

import { useTranslations } from "next-intl";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { ProgressBar } from "@/components/ui";
import { cn } from "@/lib/cn";
import { getLevelProgress } from "@/lib/gamification/level";
import type { Loadout } from "@/lib/cosmetics/catalog";
import { useCountUp } from "@/lib/hooks/useCountUp";
import { useLessonSession } from "./LessonSession";

/**
 * The strip at the top of a lesson: dressed-up avatar, level + XP bar, streak flame, daily goal
 * ring and coins. When a lesson is passed the numbers count up and "+10 XP" / "+5 🪙" pop out.
 */
export function LessonStatsBar({ loadout }: { loadout: Loadout }) {
  const session = useLessonSession();
  const t = useTranslations("Lesson");
  const tProgress = useTranslations("Progress");
  const tCoins = useTranslations("Coins");
  const stats = session?.stats;
  // Count the TOTAL up and derive the level from it, so the bar fills to the end, the level
  // ticks over and the bar starts again, instead of jumping backwards on a level-up.
  const shownXp = useCountUp(stats?.totalXp ?? 0);
  const coins = useCountUp(stats?.coins ?? 0);
  if (!session || !stats) return null;

  const { lastGain } = session;
  const level = getLevelProgress(shownXp);
  const goalProgress = stats.dailyGoalXp > 0 ? Math.min(1, stats.xpToday / stats.dailyGoalXp) : 0;
  const goalMet = goalProgress >= 1;

  return (
    <section
      aria-label={t("statsLabel")}
      className="border-line flex flex-wrap items-center gap-x-5 gap-y-3 rounded-3xl border-2 bg-white px-4 py-3 shadow-[0_4px_0_var(--color-line)]"
    >
      {/* Avatar + level */}
      <div className="relative flex min-w-56 flex-1 items-center gap-3">
        <ProfileAvatar loadout={loadout} size={40} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-baseline justify-between gap-2 text-sm font-extrabold">
            <span>⭐ {t("level", { level: level.level })}</span>
            <span className="text-ink-soft tabular-nums">
              {t("xpProgress", { xp: level.xpIntoLevel, total: level.xpForThisLevel })}
            </span>
          </div>
          <ProgressBar
            value={level.progress}
            label={t("xpToNext", { level: level.level + 1 })}
            className="h-3.5"
          />
        </div>
        {lastGain && lastGain.xp > 0 && (
          <Pop key={`xp-${lastGain.id}`} className="bg-sun-100 text-sun-700 -top-3 right-0">
            {t("xp", { xp: lastGain.xp })}
          </Pop>
        )}
        {lastGain?.leveledUp && (
          <span
            key={`lvl-${lastGain.id}`}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2"
          >
            <span className="animate-burst border-sun-400 absolute -inset-3 rounded-full border-4" />
            <span className="animate-rise bg-sun-400 relative block rounded-full px-2 py-0.5 text-xs font-black whitespace-nowrap text-white [animation-duration:2.4s]">
              {t("levelUpShort")}
            </span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-5">
        {/* Streak: the flame lights up once a lesson is done today */}
        <div
          className="flex items-center gap-1 text-lg font-black tabular-nums"
          title={tProgress("streak", { days: stats.streak })}
        >
          <span
            key={String(stats.activeToday)}
            aria-hidden
            className={cn(stats.activeToday ? "animate-pop" : "opacity-50 grayscale")}
          >
            🔥
          </span>
          <span aria-hidden>{stats.streak}</span>
          <span className="sr-only">{tProgress("streak", { days: stats.streak })}</span>
        </div>

        {/* Daily goal ring */}
        <GoalRing
          progress={goalProgress}
          met={goalMet}
          label={t("goal", { earned: stats.xpToday, goal: stats.dailyGoalXp })}
        />

        {/* Coins */}
        <div className="relative flex items-center gap-1 text-lg font-black tabular-nums">
          <span aria-hidden>🪙</span>
          <span aria-hidden>{coins}</span>
          <span className="sr-only">{tCoins("balance", { coins: stats.coins })}</span>
          {lastGain && lastGain.coins > 0 && (
            <Pop key={`coins-${lastGain.id}`} className="bg-sun-100 text-sun-700 -top-6 right-0">
              {tCoins("gain", { coins: lastGain.coins })}
            </Pop>
          )}
        </div>
      </div>
    </section>
  );
}

/** A "+10 XP" bubble that rises and fades. Re-mount it (new `key`) to play it again. */
function Pop({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span
      aria-hidden
      className={cn(
        "animate-rise pointer-events-none absolute rounded-full px-2 py-0.5 text-sm font-black whitespace-nowrap shadow-sm",
        className,
      )}
    >
      {children}
    </span>
  );
}

const RING_RADIUS = 15;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

function GoalRing({ progress, met, label }: { progress: number; met: boolean; label: string }) {
  return (
    <div role="img" aria-label={label} title={label} className="relative h-10 w-10">
      <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
        <circle
          cx="18"
          cy="18"
          r={RING_RADIUS}
          fill="none"
          strokeWidth="4"
          className="stroke-ink/10"
        />
        <circle
          cx="18"
          cy="18"
          r={RING_RADIUS}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={RING_LENGTH}
          strokeDashoffset={RING_LENGTH * (1 - progress)}
          className={cn(
            "transition-[stroke-dashoffset] duration-700",
            met ? "stroke-leaf" : "stroke-flame-500",
          )}
        />
      </svg>
      <span
        aria-hidden
        key={String(met)}
        className={cn(
          "absolute inset-0 flex items-center justify-center text-sm",
          met && "animate-pop",
        )}
      >
        {met ? "🎯" : "🏁"}
      </span>
    </div>
  );
}
