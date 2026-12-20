import { describe, expect, it } from "vitest";
import { LOCALES } from "@/i18n/locales";
import { getAllLessons } from "@/lib/content/lessons";
import {
  canEquip,
  COSMETICS,
  DEFAULT_LOADOUT,
  getCosmetic,
  nextUnlockLevel,
  resolveLoadout,
  SLOTS,
  unlocksBetween,
} from "@/lib/cosmetics/catalog";
import { levelFromXp } from "@/lib/gamification/level";

describe("cosmetics catalog", () => {
  it("names every item in every language", () => {
    for (const item of COSMETICS) {
      for (const locale of LOCALES)
        expect(item.name[locale]?.trim(), `${item.id} ${locale}`).toBeTruthy();
    }
  });

  it("has unique ids, each in a known slot", () => {
    const ids = COSMETICS.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const item of COSMETICS) expect(SLOTS, item.id).toContain(item.slot);
  });

  it("gives every slot a free level-1 default", () => {
    for (const slot of SLOTS) {
      const item = getCosmetic(DEFAULT_LOADOUT[slot]);
      expect(item, slot).toMatchObject({ slot, level: 1 });
    }
  });

  it("has the data each kind of item needs to be drawn", () => {
    for (const item of COSMETICS) {
      if (item.slot === "skin") expect(item.palette, item.id).toBeDefined();
      if (item.slot === "frame" || item.slot === "banner") {
        expect(item.background, item.id).toBeTruthy();
      }
    }
  });

  it("unlocks something at every level from 2 up to the last reward", () => {
    const levels = new Set(COSMETICS.map((item) => item.level));
    const top = Math.max(...levels);
    for (let level = 2; level <= top; level++)
      expect(levels.has(level), `level ${level}`).toBe(true);
  });

  // Guards the content: if lessons are removed or the level curve changes, every reward
  // must still be reachable by finishing the course.
  it("can unlock every item by completing the whole course", () => {
    const courseXp = getAllLessons().reduce((sum, lesson) => sum + lesson.xp, 0);
    const maxLevel = levelFromXp(courseXp);
    for (const item of COSMETICS) {
      expect(item.level, `${item.id} needs level ${item.level}`).toBeLessThanOrEqual(maxLevel);
    }
  });
});

describe("canEquip", () => {
  it("allows unlocked items in the right slot only", () => {
    expect(canEquip("hat", "hat-party", 2)).toBe(true);
    expect(canEquip("hat", "hat-party", 1)).toBe(false); // locked
    expect(canEquip("eyewear", "hat-party", 9)).toBe(false); // wrong slot
    expect(canEquip("hat", "hat-does-not-exist", 9)).toBe(false);
  });
});

describe("resolveLoadout", () => {
  it("fills missing slots with defaults", () => {
    expect(resolveLoadout({}, 1)).toEqual(DEFAULT_LOADOUT);
    expect(resolveLoadout(null, 1)).toEqual(DEFAULT_LOADOUT);
  });

  it("keeps valid choices and drops locked, unknown or misplaced ones", () => {
    const stored = {
      hat: "hat-crown", // level 8: locked at level 3
      eyewear: "eyewear-round", // level 3: fine
      skin: "nope",
      frame: "hat-party", // wrong slot
      banner: 42,
    };
    expect(resolveLoadout(stored, 3)).toEqual({
      ...DEFAULT_LOADOUT,
      eyewear: "eyewear-round",
    });
  });
});

describe("unlocks", () => {
  it("lists items unlocked by a level-up, and nothing when the level stays the same", () => {
    const ids = unlocksBetween(1, 2).map((item) => item.id);
    expect(ids).toContain("hat-party");
    expect(ids.every((id) => getCosmetic(id)?.level === 2)).toBe(true);
    expect(unlocksBetween(3, 3)).toEqual([]);
  });

  it("finds the next level with a reward", () => {
    expect(nextUnlockLevel(1)).toBe(2);
    expect(nextUnlockLevel(99)).toBeNull();
  });
});
