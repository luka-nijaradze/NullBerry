"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { getLevelProgress, type LevelProgress } from "@/lib/gamification/level";
import type { CompleteLessonResult } from "@/lib/progress/actions";

/** The learner's numbers shown on the lesson page, as the server last told us. */
export type LessonStats = {
  totalXp: number;
  streak: number;
  /** A lesson was finished today, so the streak is safe (the flame is lit). */
  activeToday: boolean;
  xpToday: number;
  dailyGoalXp: number;
  coins: number;
};

/** How Nully reacts to what's happening in the editor. */
export type Reaction = "idle" | "checking" | "passed" | "failed" | "error" | "paste";

/** The last reward, for the "+10 XP" / "+5 🪙" pops. `id` changes on every gain to replay them. */
export type Gain = { xp: number; coins: number; leveledUp: boolean; id: number };

type LessonSessionValue = {
  stats: LessonStats;
  level: LevelProgress;
  reaction: Reaction;
  lastGain: Gain | null;
  setReaction: (reaction: Reaction) => void;
  /** Feed in what the server saved after a passed check. */
  applyResult: (result: CompleteLessonResult) => void;
};

const LessonSessionContext = createContext<LessonSessionValue | null>(null);

/**
 * Shares the learner's stats and Nully's mood between the stats bar, the lesson buddy and the
 * workspace, so a passed check updates all of them at once without a page reload.
 * The server stays the source of truth: we only apply the numbers it returned.
 */
export function LessonSessionProvider({
  initial,
  children,
}: {
  initial: LessonStats;
  children: React.ReactNode;
}) {
  const [stats, setStats] = useState(initial);
  const [reaction, setReaction] = useState<Reaction>("idle");
  const [lastGain, setLastGain] = useState<Gain | null>(null);

  const applyResult = useCallback((result: CompleteLessonResult) => {
    if (result.status !== "saved" || result.alreadyCompleted) return;
    setStats((s) => ({
      ...s,
      totalXp: result.totalXp,
      streak: result.streak,
      activeToday: true,
      xpToday: s.xpToday + result.xpAwarded,
      coins: result.coinBalance,
    }));
    if (result.xpAwarded > 0 || result.coins.total > 0) {
      setLastGain((g) => ({
        xp: result.xpAwarded,
        coins: result.coins.total,
        leveledUp: result.leveledUp,
        id: (g?.id ?? 0) + 1,
      }));
    }
  }, []);

  const value = useMemo(
    () => ({
      stats,
      level: getLevelProgress(stats.totalXp),
      reaction,
      lastGain,
      setReaction,
      applyResult,
    }),
    [stats, reaction, lastGain, applyResult],
  );

  return <LessonSessionContext.Provider value={value}>{children}</LessonSessionContext.Provider>;
}

/** The lesson session, or null when the page couldn't load the learner's progress. */
export function useLessonSession() {
  return useContext(LessonSessionContext);
}
