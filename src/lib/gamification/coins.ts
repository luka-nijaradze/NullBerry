/**
 * Coins: earned by learning, spent on avatar decorations in the wardrobe shop.
 *
 * Levels decide WHAT you can buy (an item appears in the shop at its level), coins decide
 * WHEN. Pure functions only, so the rules are tested here and the server just applies them.
 *
 * Rough economy: the 64 lessons give 320 coins, level-ups 70 more, and an active learner earns
 * a few hundred from daily goals and streaks — about enough for most of the 820 coins of
 * items, so there's always something to save up for, and some choosing to do.
 */

/** Every new lesson finished (practice re-runs give nothing). */
export const COINS_PER_LESSON = 5;
/** The first time each day the daily XP goal is reached. */
export const DAILY_GOAL_COINS = 10;
/** For every level gained. */
export const LEVEL_UP_COINS = 10;
/** Bonus when the streak reaches exactly this many days. */
export const STREAK_MILESTONE_COINS: Readonly<Record<number, number>> = {
  3: 10,
  7: 25,
  14: 50,
  30: 100,
};

export type CoinReward = {
  lesson: number;
  dailyGoal: number;
  streak: number;
  levelUp: number;
  total: number;
};

export const NO_COINS: CoinReward = { lesson: 0, dailyGoal: 0, streak: 0, levelUp: 0, total: 0 };

export type CoinRewardInput = {
  /** False for a practice run of a lesson that was already finished. */
  newLesson: boolean;
  dailyGoalJustMet: boolean;
  streakBefore: number;
  streakAfter: number;
  levelBefore: number;
  levelAfter: number;
};

export function coinsForCompletion(input: CoinRewardInput): CoinReward {
  if (!input.newLesson) return NO_COINS;
  const lesson = COINS_PER_LESSON;
  const dailyGoal = input.dailyGoalJustMet ? DAILY_GOAL_COINS : 0;
  // Only on the day the streak *grows* to a milestone, not every lesson that day.
  const streak =
    input.streakAfter > input.streakBefore ? (STREAK_MILESTONE_COINS[input.streakAfter] ?? 0) : 0;
  const levelUp = Math.max(0, input.levelAfter - input.levelBefore) * LEVEL_UP_COINS;
  return { lesson, dailyGoal, streak, levelUp, total: lesson + dailyGoal + streak + levelUp };
}
