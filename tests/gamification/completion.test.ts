import { describe, expect, it } from "vitest";
import { applyLessonCompletion, type CompletionInput } from "@/lib/gamification/completion";

// A typical user: level 1 with 30 XP, 2-day streak, did a lesson yesterday, nothing yet today.
const base: CompletionInput = {
  totalXp: 30,
  streak: { currentStreak: 2, longestStreak: 4, lastActiveDate: "2026-12-18" },
  xpToday: 0,
  dailyGoalXp: 20,
  lessonXp: 20,
  alreadyCompleted: false,
  today: "2026-12-19",
};

describe("applyLessonCompletion", () => {
  it("awards XP and coins, extends the streak and levels up", () => {
    expect(applyLessonCompletion(base)).toEqual({
      xpAwarded: 20,
      totalXp: 50,
      xpToday: 20,
      streak: { currentStreak: 3, longestStreak: 4, lastActiveDate: "2026-12-19" },
      level: 2,
      leveledUp: true, // 50 XP is the level 2 threshold
      dailyGoalJustMet: true,
      // lesson 5 + daily goal 10 + 3-day streak milestone 10 + one level 10
      coins: { lesson: 5, dailyGoal: 10, streak: 10, levelUp: 10, total: 35 },
    });
  });

  it("does not level up when staying under the threshold", () => {
    const result = applyLessonCompletion({ ...base, totalXp: 0 });
    expect(result).toMatchObject({ totalXp: 20, level: 1, leveledUp: false });
  });

  it("gives nothing for a lesson already completed", () => {
    const result = applyLessonCompletion({ ...base, alreadyCompleted: true });
    expect(result).toEqual({
      xpAwarded: 0,
      totalXp: 30,
      xpToday: 0,
      streak: base.streak, // streak untouched
      level: 1,
      leveledUp: false,
      dailyGoalJustMet: false,
      coins: { lesson: 0, dailyGoal: 0, streak: 0, levelUp: 0, total: 0 },
    });
  });

  it("celebrates the daily goal only once per day", () => {
    const first = applyLessonCompletion({ ...base, lessonXp: 10 });
    expect(first.dailyGoalJustMet).toBe(false); // 10 / 20

    const second = applyLessonCompletion({ ...base, xpToday: first.xpToday, lessonXp: 10 });
    expect(second.dailyGoalJustMet).toBe(true); // 20 / 20

    const third = applyLessonCompletion({ ...base, xpToday: second.xpToday, lessonXp: 10 });
    expect(third.dailyGoalJustMet).toBe(false); // already met earlier today
  });
});
