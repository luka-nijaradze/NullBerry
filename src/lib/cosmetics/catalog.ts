import type { LocalizedText } from "@/lib/content/schema";

/**
 * Cosmetics: decorations learners unlock by levelling up.
 *
 * Two groups:
 *   - Nully (the mascot / "your character"): hat, eyewear, skin
 *   - Profile: avatar frame, banner, title
 *
 * Everything here is plain data + pure functions, so it's easy to test and the server and
 * browser agree on the rules. The server is the one that enforces them (see actions.ts):
 * a learner can only equip an item if their level, calculated from XP, unlocks it.
 */

export const SLOTS = ["hat", "eyewear", "skin", "frame", "banner", "title"] as const;
export type Slot = (typeof SLOTS)[number];

/** Which slots dress the mascot vs. decorate the profile card (for grouping in the UI). */
export const CHARACTER_SLOTS = ["hat", "eyewear", "skin"] as const satisfies readonly Slot[];
export const PROFILE_SLOTS = ["frame", "banner", "title"] as const satisfies readonly Slot[];

export type SkinPalette = {
  body: string;
  shine: string;
  crown: string;
  leaf: string;
  /** Eye and mouth colour, for dark skins (defaults to the usual dark ink). */
  face?: string;
};

export type Cosmetic = {
  id: string;
  slot: Slot;
  /** The level that unlocks it. Level 1 items are owned from the start. */
  level: number;
  name: LocalizedText;
  /** Skins only: the mascot's colours. */
  palette?: SkinPalette;
  /** Frames and banners only: a CSS `background` value. */
  background?: string;
};

export const COSMETICS: readonly Cosmetic[] = [
  // ---- Hats ----
  { id: "hat-none", slot: "hat", level: 1, name: { en: "No hat", ka: "ქუდის გარეშე" } },
  { id: "hat-party", slot: "hat", level: 2, name: { en: "Party hat", ka: "სადღესასწაულო ქუდი" } },
  { id: "hat-beanie", slot: "hat", level: 3, name: { en: "Cozy beanie", ka: "თბილი ქუდი" } },
  {
    id: "hat-headphones",
    slot: "hat",
    level: 5,
    name: { en: "Focus headphones", ka: "ყურსასმენები" },
  },
  { id: "hat-wizard", slot: "hat", level: 6, name: { en: "Wizard hat", ka: "ჯადოქრის ქუდი" } },
  { id: "hat-crown", slot: "hat", level: 8, name: { en: "Golden crown", ka: "ოქროს გვირგვინი" } },

  // ---- Eyewear ----
  {
    id: "eyewear-none",
    slot: "eyewear",
    level: 1,
    name: { en: "No glasses", ka: "სათვალის გარეშე" },
  },
  {
    id: "eyewear-round",
    slot: "eyewear",
    level: 3,
    name: { en: "Round glasses", ka: "მრგვალი სათვალე" },
  },
  {
    id: "eyewear-shades",
    slot: "eyewear",
    level: 4,
    name: { en: "Cool shades", ka: "მზის სათვალე" },
  },
  {
    id: "eyewear-monocle",
    slot: "eyewear",
    level: 7,
    name: { en: "Fancy monocle", ka: "მონოკლი" },
  },

  // ---- Skins ----
  {
    id: "skin-blueberry",
    slot: "skin",
    level: 1,
    name: { en: "Blueberry", ka: "მოცვი" },
    palette: { body: "#5b5fd6", shine: "#8e92f0", crown: "#3a3c9e", leaf: "#3fbf6f" },
  },
  {
    id: "skin-raspberry",
    slot: "skin",
    level: 2,
    name: { en: "Raspberry", ka: "ჟოლო" },
    palette: { body: "#e0457b", shine: "#ff8fb6", crown: "#a3214f", leaf: "#3fbf6f" },
  },
  {
    id: "skin-lime",
    slot: "skin",
    level: 4,
    name: { en: "Lime", ka: "ლაიმი" },
    palette: { body: "#6fbf3a", shine: "#b6ef85", crown: "#477f1c", leaf: "#2f9e55" },
  },
  {
    id: "skin-golden",
    slot: "skin",
    level: 7,
    name: { en: "Golden berry", ka: "ოქროს კენკრა" },
    palette: { body: "#f2b324", shine: "#ffe08a", crown: "#b07a06", leaf: "#3fbf6f" },
  },
  {
    id: "skin-galaxy",
    slot: "skin",
    level: 8,
    name: { en: "Galaxy berry", ka: "გალაქტიკური კენკრა" },
    palette: {
      body: "#2e2168",
      shine: "#8f7bff",
      crown: "#16103b",
      leaf: "#34d17a",
      face: "#f5f0ff",
    },
  },

  // ---- Avatar frames ----
  {
    id: "frame-none",
    slot: "frame",
    level: 1,
    name: { en: "Simple", ka: "მარტივი" },
    background: "#e9e3f5",
  },
  {
    id: "frame-mint",
    slot: "frame",
    level: 2,
    name: { en: "Mint ring", ka: "პიტნის რგოლი" },
    background: "#3dd68c",
  },
  {
    id: "frame-sunset",
    slot: "frame",
    level: 4,
    name: { en: "Sunset ring", ka: "მზის ჩასვლის რგოლი" },
    background: "linear-gradient(135deg, #ff7a1a, #ff7eb3)",
  },
  {
    id: "frame-rainbow",
    slot: "frame",
    level: 6,
    name: { en: "Rainbow ring", ka: "ცისარტყელას რგოლი" },
    background: "conic-gradient(#ff6b6b, #ffc93c, #3dd68c, #3ba7ff, #6366f1, #ff7eb3, #ff6b6b)",
  },
  {
    id: "frame-legend",
    slot: "frame",
    level: 8,
    name: { en: "Legendary gold", ka: "ლეგენდარული ოქრო" },
    background: "conic-gradient(#b07a06, #ffe08a, #f2b324, #fff4c2, #b07a06)",
  },

  // ---- Profile banners ----
  {
    id: "banner-lavender",
    slot: "banner",
    level: 1,
    name: { en: "Lavender", ka: "ლავანდა" },
    background: "linear-gradient(135deg, #efeaff, #e3dcff)",
  },
  {
    id: "banner-ocean",
    slot: "banner",
    level: 3,
    name: { en: "Ocean", ka: "ოკეანე" },
    background: "linear-gradient(135deg, #b8e6ff, #3ba7ff)",
  },
  {
    id: "banner-sunset",
    slot: "banner",
    level: 5,
    name: { en: "Sunset", ka: "მზის ჩასვლა" },
    background: "linear-gradient(135deg, #ffd29d, #ff7a1a 55%, #ff7eb3)",
  },
  {
    id: "banner-aurora",
    slot: "banner",
    level: 7,
    name: { en: "Aurora", ka: "ავრორა" },
    background: "linear-gradient(135deg, #3dd68c, #3ba7ff 50%, #8f7bff)",
  },
  {
    id: "banner-galaxy",
    slot: "banner",
    level: 8,
    name: { en: "Galaxy", ka: "გალაქტიკა" },
    background:
      "radial-gradient(circle at 20% 30%, #ffffff55 0 2px, transparent 3px), radial-gradient(circle at 70% 60%, #ffffff44 0 1.5px, transparent 2.5px), radial-gradient(circle at 45% 80%, #ffffff33 0 1px, transparent 2px), linear-gradient(135deg, #16103b, #2e2168 50%, #6c3fc4)",
  },

  // ---- Titles ----
  {
    id: "title-newbie",
    slot: "title",
    level: 1,
    name: { en: "Newbie Coder", ka: "დამწყები კოდერი" },
  },
  {
    id: "title-tag-tamer",
    slot: "title",
    level: 2,
    name: { en: "Tag Tamer", ka: "თეგების მომთვინიერებელი" },
  },
  {
    id: "title-style-seeker",
    slot: "title",
    level: 3,
    name: { en: "Style Seeker", ka: "სტილის მაძიებელი" },
  },
  {
    id: "title-flexbox-fan",
    slot: "title",
    level: 4,
    name: { en: "Flexbox Fan", ka: "Flexbox-ის ფანი" },
  },
  {
    id: "title-bug-squasher",
    slot: "title",
    level: 5,
    name: { en: "Bug Squasher", ka: "ბაგების გამანადგურებელი" },
  },
  {
    id: "title-code-crafter",
    slot: "title",
    level: 6,
    name: { en: "Code Crafter", ka: "კოდის ოსტატი" },
  },
  {
    id: "title-web-wizard",
    slot: "title",
    level: 7,
    name: { en: "Web Wizard", ka: "ვების ჯადოქარი" },
  },
  {
    id: "title-berry-legend",
    slot: "title",
    level: 8,
    name: { en: "Berry Legend", ka: "კენკრის ლეგენდა" },
  },
];

/** What a learner is wearing: one item id per slot. */
export type Loadout = Record<Slot, string>;

export const DEFAULT_LOADOUT: Loadout = {
  hat: "hat-none",
  eyewear: "eyewear-none",
  skin: "skin-blueberry",
  frame: "frame-none",
  banner: "banner-lavender",
  title: "title-newbie",
};

const byId = new Map(COSMETICS.map((item) => [item.id, item]));

export function getCosmetic(id: string): Cosmetic | undefined {
  return byId.get(id);
}

export function getCosmeticsBySlot(slot: Slot): Cosmetic[] {
  return COSMETICS.filter((item) => item.slot === slot);
}

export function isUnlocked(item: Cosmetic, level: number): boolean {
  return level >= item.level;
}

/** Items that became available when going from `levelBefore` to `levelAfter` (for the level-up screen). */
export function unlocksBetween(levelBefore: number, levelAfter: number): Cosmetic[] {
  return COSMETICS.filter((item) => item.level > levelBefore && item.level <= levelAfter);
}

/** The next level that unlocks something, or null when everything is unlocked. */
export function nextUnlockLevel(level: number): number | null {
  const upcoming = COSMETICS.map((item) => item.level).filter((l) => l > level);
  return upcoming.length > 0 ? Math.min(...upcoming) : null;
}

/** Can `itemId` go into `slot` for someone at `level`? */
export function canEquip(slot: Slot, itemId: string, level: number): boolean {
  const item = byId.get(itemId);
  return item !== undefined && item.slot === slot && isUnlocked(item, level);
}

/**
 * Turns whatever is stored in the database into a safe, complete loadout.
 * Unknown ids, items in the wrong slot, or items the learner's level doesn't unlock
 * (e.g. data edited by hand) fall back to the default for that slot.
 */
export function resolveLoadout(stored: unknown, level: number): Loadout {
  const raw = (typeof stored === "object" && stored !== null ? stored : {}) as Record<
    string,
    unknown
  >;
  const loadout = { ...DEFAULT_LOADOUT };
  for (const slot of SLOTS) {
    const value = raw[slot];
    if (typeof value === "string" && canEquip(slot, value, level)) loadout[slot] = value;
  }
  return loadout;
}
