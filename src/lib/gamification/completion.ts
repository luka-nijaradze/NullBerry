import { coinsForCompletion, NO_COINS, type CoinReward } from "./coins";
import type { IsoDate } from "./dates";
import { getDailyGoalProgress } from "./goal";
import { levelFromXp } from "./level";
import { applyActivity, type StreakState } from "./streak";

/** Everything we know about the user *before* they finish the lesson. */
export type CompletionInput = {
  totalXp: number;
  streak: StreakState;
  xpToday: number;
  dailyGoalXp: number;
  /** XP the lesson is worth (from the lesson's JSON file). */
  lessonXp: number;
  /** True if the user already finished this lesson before. */
  alreadyCompleted: boolean;
  /** The user's local date. */
  today: IsoDate;
};

/** What changed — the server saves this, and the UI uses the flags for celebrations. */
export type CompletionResult = {
  xpAwarded: number;
  totalXp: number;
  xpToday: number;
  streak: StreakState;
  level: number;
  leveledUp: boolean;
  /** True only on the lesson that pushed today's XP over the goal (so we celebrate once). */
  dailyGoalJustMet: boolean;
  /** Coins earned, with the reasons (for the "+15 🪙" breakdown). */
  coins: CoinReward;
};

/**
 * The single place where the game rules come together when a lesson is passed.
 * It's pure (no database), so the server action stays thin and every rule is tested here.
 *
 * Rule: repeating a lesson you already finished is allowed (practice), but gives
 * no XP and doesn't count for the streak — otherwise you could farm XP on lesson 1.
 */
export function applyLessonCompletion(input: CompletionInput): CompletionResult {
  const { totalXp, streak, xpToday, dailyGoalXp, lessonXp, alreadyCompleted, today } = input;

  const levelBefore = levelFromXp(totalXp);

  if (alreadyCompleted) {
    return {
      xpAwarded: 0,
      totalXp,
      xpToday,
      streak,
      level: levelBefore,
      leveledUp: false,
      dailyGoalJustMet: false,
      coins: NO_COINS,
    };
  }

  const xpAwarded = Math.max(0, lessonXp);
  const newTotalXp = totalXp + xpAwarded;
  const newXpToday = xpToday + xpAwarded;
  const levelAfter = levelFromXp(newTotalXp);
  const newStreak = applyActivity(streak, today);
  const dailyGoalJustMet =
    !getDailyGoalProgress(xpToday, dailyGoalXp).isMet &&
    getDailyGoalProgress(newXpToday, dailyGoalXp).isMet;

  return {
    xpAwarded,
    totalXp: newTotalXp,
    xpToday: newXpToday,
    streak: newStreak,
    level: levelAfter,
    leveledUp: levelAfter > levelBefore,
    dailyGoalJustMet,
    coins: coinsForCompletion({
      newLesson: true,
      dailyGoalJustMet,
      streakBefore: streak.currentStreak,
      streakAfter: newStreak.currentStreak,
      levelBefore,
      levelAfter,
    }),
  };
}
