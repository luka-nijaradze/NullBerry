import { describe, expect, it } from "vitest";
import { LOCALES } from "@/i18n/locales";
import { getAllLessons } from "@/lib/content/lessons";
import {
  canEquip,
  checkPurchase,
  COSMETICS,
  DEFAULT_LOADOUT,
  getCosmetic,
  isOwned,
  nextUnlockLevel,
  priceOf,
  resolveLoadout,
  SLOTS,
  unlocksBetween,
} from "@/lib/cosmetics/catalog";
import { levelFromXp } from "@/lib/gamification/level";

const NONE = new Set<string>();
const item = (id: string) => getCosmetic(id)!;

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

describe("prices", () => {
  it("makes level-1 items free and charges 5 × (level + 1) for the rest", () => {
    expect(priceOf(item("hat-none"))).toBe(0);
    expect(priceOf(item("hat-party"))).toBe(15); // level 2
    expect(priceOf(item("hat-crown"))).toBe(45); // level 8
  });

  it("adds up to 820 coins for the 27 paid items", () => {
    const paid = COSMETICS.filter((i) => priceOf(i) > 0);
    expect(paid).toHaveLength(27);
    expect(paid.reduce((sum, i) => sum + priceOf(i), 0)).toBe(820);
  });

  it("treats free items as owned by everyone, paid ones only once bought", () => {
    expect(isOwned(item("skin-blueberry"), NONE)).toBe(true);
    expect(isOwned(item("skin-lime"), NONE)).toBe(false);
    expect(isOwned(item("skin-lime"), new Set(["skin-lime"]))).toBe(true);
  });
});

describe("checkPurchase", () => {
  it("allows an unlocked item the learner can afford", () => {
    expect(checkPurchase("hat-party", 2, NONE, 15)).toEqual({ ok: true, price: 15 });
  });

  it("explains why a purchase isn't possible", () => {
    expect(checkPurchase("nope", 9, NONE, 999)).toEqual({ ok: false, reason: "unknown" });
    expect(checkPurchase("hat-none", 9, NONE, 999)).toEqual({ ok: false, reason: "owned" });
    expect(checkPurchase("hat-party", 2, new Set(["hat-party"]), 99)).toEqual({
      ok: false,
      reason: "owned",
    });
    expect(checkPurchase("hat-party", 1, NONE, 99)).toEqual({ ok: false, reason: "locked" });
    expect(checkPurchase("hat-party", 2, NONE, 14)).toEqual({
      ok: false,
      reason: "notEnoughCoins",
    });
  });
});

describe("canEquip", () => {
  const party = new Set(["hat-party"]);
  it("allows owned, unlocked items in the right slot only", () => {
    expect(canEquip("hat", "hat-party", 2, party)).toBe(true);
    expect(canEquip("hat", "hat-party", 2, NONE)).toBe(false); // not bought
    expect(canEquip("hat", "hat-party", 1, party)).toBe(false); // locked
    expect(canEquip("eyewear", "hat-party", 9, party)).toBe(false); // wrong slot
    expect(canEquip("hat", "hat-does-not-exist", 9, party)).toBe(false);
    expect(canEquip("hat", "hat-none", 1, NONE)).toBe(true); // free
  });
});

describe("resolveLoadout", () => {
  it("fills missing slots with defaults", () => {
    expect(resolveLoadout({}, 1, NONE)).toEqual(DEFAULT_LOADOUT);
    expect(resolveLoadout(null, 1, NONE)).toEqual(DEFAULT_LOADOUT);
  });

  it("keeps valid choices and drops locked, unowned, unknown or misplaced ones", () => {
    const stored = {
      hat: "hat-crown", // level 8: locked at level 3
      eyewear: "eyewear-round", // level 3: fine
      skin: "nope",
      frame: "hat-party", // wrong slot
      banner: 42,
      title: "title-tag-tamer", // level 2 but not bought
    };
    expect(resolveLoadout(stored, 3, new Set(["hat-crown", "eyewear-round"]))).toEqual({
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
