/** The daily goal choices offered in settings (XP per day). */
export const DAILY_GOAL_OPTIONS = [10, 20, 50] as const;
export type DailyGoalXp = (typeof DAILY_GOAL_OPTIONS)[number];
export const DEFAULT_DAILY_GOAL: DailyGoalXp = 20;

export type DailyGoalProgress = {
  earned: number;
  goal: number;
  /** 0 to 1 — capped at 1 so the progress ring never overflows. */
  progress: number;
  isMet: boolean;
};

export function getDailyGoalProgress(xpToday: number, goalXp: number): DailyGoalProgress {
  if (goalXp <= 0) throw new Error(`Daily goal must be positive, got ${goalXp}`);
  const earned = Math.max(0, xpToday);
  return { earned, goal: goalXp, progress: Math.min(1, earned / goalXp), isMet: earned >= goalXp };
}
