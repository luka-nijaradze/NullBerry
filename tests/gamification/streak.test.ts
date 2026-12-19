import { describe, expect, it } from "vitest";
import {
  applyActivity,
  EMPTY_STREAK,
  getDisplayedStreak,
  isActiveToday,
  type StreakState,
} from "@/lib/gamification/streak";

const state = (currentStreak: number, longestStreak: number, lastActiveDate: string | null) =>
  ({ currentStreak, longestStreak, lastActiveDate }) satisfies StreakState;

describe("applyActivity", () => {
  it("starts a streak of 1 on the first lesson ever", () => {
    expect(applyActivity(EMPTY_STREAK, "2026-12-19")).toEqual(state(1, 1, "2026-12-19"));
  });

  it("does not count the same day twice", () => {
    const s = state(3, 5, "2026-12-19");
    expect(applyActivity(s, "2026-12-19")).toEqual(s);
  });

  it("adds 1 when the last lesson was yesterday", () => {
    expect(applyActivity(state(3, 5, "2026-12-18"), "2026-12-19")).toEqual(
      state(4, 5, "2026-12-19"),
    );
  });

  it("raises the longest streak when the current one beats it", () => {
    expect(applyActivity(state(5, 5, "2026-12-18"), "2026-12-19")).toEqual(
      state(6, 6, "2026-12-19"),
    );
  });

  it("resets to 1 after a missed day, but keeps the longest streak", () => {
    expect(applyActivity(state(7, 9, "2026-12-17"), "2026-12-19")).toEqual(
      state(1, 9, "2026-12-19"),
    );
  });

  it("continues across a year boundary", () => {
    expect(applyActivity(state(2, 2, "2026-12-31"), "2027-01-01").currentStreak).toBe(3);
  });

  it("ignores a 'today' that is before the last active date", () => {
    const s = state(3, 3, "2026-12-19");
    expect(applyActivity(s, "2026-12-18")).toEqual(s);
  });

  it("does not change the object it was given", () => {
    const s = state(1, 1, "2026-12-18");
    applyActivity(s, "2026-12-19");
    expect(s).toEqual(state(1, 1, "2026-12-18"));
  });
});

describe("getDisplayedStreak", () => {
  it("is 0 for a new user", () => {
    expect(getDisplayedStreak(EMPTY_STREAK, "2026-12-19")).toBe(0);
  });

  it("shows the streak if the last lesson was today or yesterday", () => {
    expect(getDisplayedStreak(state(4, 4, "2026-12-19"), "2026-12-19")).toBe(4);
    expect(getDisplayedStreak(state(4, 4, "2026-12-18"), "2026-12-19")).toBe(4);
  });

  it("shows 0 once a full day was missed", () => {
    expect(getDisplayedStreak(state(4, 4, "2026-12-17"), "2026-12-19")).toBe(0);
  });
});

describe("isActiveToday", () => {
  it("is true only if a lesson was done today", () => {
    expect(isActiveToday(state(1, 1, "2026-12-19"), "2026-12-19")).toBe(true);
    expect(isActiveToday(state(1, 1, "2026-12-18"), "2026-12-19")).toBe(false);
  });
});
