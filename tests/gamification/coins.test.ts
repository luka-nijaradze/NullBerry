import { describe, expect, it } from "vitest";
import { coinsForCompletion, type CoinRewardInput } from "@/lib/gamification/coins";

const plain: CoinRewardInput = {
  newLesson: true,
  dailyGoalJustMet: false,
  streakBefore: 1,
  streakAfter: 1, // second lesson of the day: streak unchanged
  levelBefore: 2,
  levelAfter: 2,
};

describe("coinsForCompletion", () => {
  it("gives the lesson reward for a new lesson", () => {
    expect(coinsForCompletion(plain)).toEqual({
      lesson: 5,
      dailyGoal: 0,
      streak: 0,
      levelUp: 0,
      total: 5,
    });
  });

  it("gives nothing for a practice run, whatever else is true", () => {
    expect(
      coinsForCompletion({ ...plain, newLesson: false, dailyGoalJustMet: true, levelAfter: 4 })
        .total,
    ).toBe(0);
  });

  it("adds the daily goal bonus", () => {
    expect(coinsForCompletion({ ...plain, dailyGoalJustMet: true })).toMatchObject({
      dailyGoal: 10,
      total: 15,
    });
  });

  it("pays a streak milestone only on the day the streak grows to it", () => {
    expect(coinsForCompletion({ ...plain, streakBefore: 6, streakAfter: 7 }).streak).toBe(25);
    // Already at 7 earlier today: no second bonus.
    expect(coinsForCompletion({ ...plain, streakBefore: 7, streakAfter: 7 }).streak).toBe(0);
    // Not a milestone.
    expect(coinsForCompletion({ ...plain, streakBefore: 4, streakAfter: 5 }).streak).toBe(0);
  });

  it("pays for every level gained", () => {
    expect(coinsForCompletion({ ...plain, levelAfter: 4 }).levelUp).toBe(20);
  });
});
