import { describe, expect, it } from "vitest";
import { getDailyGoalProgress } from "@/lib/gamification/goal";

describe("getDailyGoalProgress", () => {
  it("reports partial progress", () => {
    expect(getDailyGoalProgress(10, 20)).toEqual({
      earned: 10,
      goal: 20,
      progress: 0.5,
      isMet: false,
    });
  });

  it("is met exactly at the goal", () => {
    expect(getDailyGoalProgress(20, 20).isMet).toBe(true);
  });

  it("caps progress at 1 when going over the goal", () => {
    expect(getDailyGoalProgress(50, 20)).toMatchObject({ earned: 50, progress: 1, isMet: true });
  });

  it("rejects a goal of 0 (would divide by zero)", () => {
    expect(() => getDailyGoalProgress(10, 0)).toThrow();
  });
});
