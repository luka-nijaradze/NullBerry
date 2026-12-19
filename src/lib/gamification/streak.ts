import { daysBetween, type IsoDate } from "./dates";

/**
 * A streak = how many days in a row the user completed at least one lesson.
 * These fields match the columns on the `profiles` table.
 */
export type StreakState = {
  currentStreak: number;
  longestStreak: number;
  /** Last day (user's local date) a lesson was completed, or null if never. */
  lastActiveDate: IsoDate | null;
};

export const EMPTY_STREAK: StreakState = {
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: null,
};

/**
 * Returns the new streak after the user completes a lesson on `today`.
 * Pure function: it never changes `state`, it returns a new object.
 */
export function applyActivity(state: StreakState, today: IsoDate): StreakState {
  if (state.lastActiveDate === null) {
    return {
      currentStreak: 1,
      longestStreak: Math.max(1, state.longestStreak),
      lastActiveDate: today,
    };
  }

  const gap = daysBetween(state.lastActiveDate, today);

  // Already counted today, or `today` is in the past (clock/timezone change): change nothing.
  if (gap <= 0) return state;

  // Yesterday → streak continues. Any bigger gap → start again at 1.
  const currentStreak = gap === 1 ? state.currentStreak + 1 : 1;
  return {
    currentStreak,
    longestStreak: Math.max(state.longestStreak, currentStreak),
    lastActiveDate: today,
  };
}

/**
 * The streak to *show* on `today`. The stored number is only updated when the user does a
 * lesson, so if they skipped yesterday the database still says e.g. 5 — but it's really over.
 * A streak is still alive if the last activity was today or yesterday (they can still save it today).
 */
export function getDisplayedStreak(state: StreakState, today: IsoDate): number {
  if (state.lastActiveDate === null) return 0;
  const gap = daysBetween(state.lastActiveDate, today);
  return gap <= 1 ? state.currentStreak : 0;
}

/** True if the user has already kept their streak alive today (used to light up the flame). */
export function isActiveToday(state: StreakState, today: IsoDate): boolean {
  return state.lastActiveDate === today;
}
