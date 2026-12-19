import { describe, expect, it } from "vitest";
import { getLevelProgress, levelFromXp, totalXpForLevel } from "@/lib/gamification/level";

describe("totalXpForLevel", () => {
  it("follows 50 × L × (L − 1)", () => {
    expect([1, 2, 3, 4, 5].map(totalXpForLevel)).toEqual([0, 100, 300, 600, 1000]);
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
    expect(levelFromXp(99)).toBe(1);
    expect(levelFromXp(100)).toBe(2);
    expect(levelFromXp(299)).toBe(2);
    expect(levelFromXp(300)).toBe(3);
  });

  it("treats negative XP as 0", () => {
    expect(levelFromXp(-50)).toBe(1);
  });
});

describe("getLevelProgress", () => {
  it("reports progress inside the current level", () => {
    // Level 2 runs from 100 to 300 XP (200 XP wide). 150 XP is 50 into it.
    expect(getLevelProgress(150)).toEqual({
      level: 2,
      xpIntoLevel: 50,
      xpForThisLevel: 200,
      progress: 0.25,
    });
  });

  it("is 0 right after levelling up", () => {
    expect(getLevelProgress(300)).toMatchObject({ level: 3, xpIntoLevel: 0, progress: 0 });
  });
});
