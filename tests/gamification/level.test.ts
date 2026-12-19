import { describe, expect, it } from "vitest";
import { getLevelProgress, levelFromXp, totalXpForLevel } from "@/lib/gamification/level";

describe("totalXpForLevel", () => {
  it("follows 25 × L × (L − 1)", () => {
    expect([1, 2, 3, 4, 5].map(totalXpForLevel)).toEqual([0, 50, 150, 300, 500]);
  });

  it("rejects levels below 1 or non-integers", () => {
    expect(() => totalXpForLevel(0)).toThrow();
    expect(() => totalXpForLevel(1.5)).toThrow();
  });
});

describe("levelFromXp", () => {
  it("starts at level 1", () => {
    expect(levelFromXp(0)).toBe(1);
  });

  it("levels up exactly at the threshold, not one XP before", () => {
    expect(levelFromXp(49)).toBe(1);
    expect(levelFromXp(50)).toBe(2);
    expect(levelFromXp(149)).toBe(2);
    expect(levelFromXp(150)).toBe(3);
  });

  it("treats negative XP as 0", () => {
    expect(levelFromXp(-50)).toBe(1);
  });
});

describe("getLevelProgress", () => {
  it("reports progress inside the current level", () => {
    // Level 2 runs from 50 to 150 XP (100 XP wide). 75 XP is 25 into it.
    expect(getLevelProgress(75)).toEqual({
      level: 2,
      xpIntoLevel: 25,
      xpForThisLevel: 100,
      progress: 0.25,
    });
  });

  it("is 0 right after levelling up", () => {
    expect(getLevelProgress(150)).toMatchObject({ level: 3, xpIntoLevel: 0, progress: 0 });
  });
});
