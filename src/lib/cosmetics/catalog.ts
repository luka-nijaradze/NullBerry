import type { LocalizedText } from "@/lib/content/schema";

/**
 * Cosmetics: decorations for Nully and the profile card.
 *
 * Each item appears in the wardrobe shop at its level and is then bought with coins
 * (earned by learning, see gamification/coins.ts). Level-1 items are free and owned by everyone.
 *
 * Two groups:
 *   - Nully (the mascot / "your character"): hat, eyewear, skin
 *   - Profile: avatar frame, banner, title
 *
 * Everything here is plain data + pure functions, so it's easy to test and the server and
 * browser agree on the rules. The server is the one that enforces them (see actions.ts):
 * a learner can only buy an item their level unlocks, with coins they have, and only
 * equip items they own.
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
  /** The level that puts it in the shop. Level 1 items are free and owned from the start. */
  level: number;
  name: LocalizedText;
  /** Skins only: the mascot's colours. */
  palette?: SkinPalette;
  /** Frames and banners only: a CSS `background` value. */
  background?: string;
};

export const COSMETICS: readonly Cosmetic[] = [
  // ---- Hats ----
  {
    id: "hat-none",
    slot: "hat",
    level: 1,
    name: { en: "No hat", ka: "ქუდის გარეშე", es: "Sin sombrero", ru: "Без шляпы" },
  },
  {
    id: "hat-party",
    slot: "hat",
    level: 2,
    name: {
      en: "Party hat",
      ka: "სადღესასწაულო ქუდი",
      es: "Gorro de fiesta",
      ru: "Праздничный колпак",
    },
  },
  {
    id: "hat-beanie",
    slot: "hat",
    level: 3,
    name: { en: "Cozy beanie", ka: "თბილი ქუდი", es: "Gorro de lana", ru: "Тёплая шапка" },
  },
  {
    id: "hat-headphones",
    slot: "hat",
    level: 5,
    name: {
      en: "Focus headphones",
      ka: "ყურსასმენები",
      es: "Auriculares de concentración",
      ru: "Наушники",
    },
  },
  {
    id: "hat-wizard",
    slot: "hat",
    level: 6,
    name: { en: "Wizard hat", ka: "ჯადოქრის ქუდი", es: "Sombrero de mago", ru: "Шляпа волшебника" },
  },
  {
    id: "hat-crown",
    slot: "hat",
    level: 8,
    name: { en: "Golden crown", ka: "ოქროს გვირგვინი", es: "Corona dorada", ru: "Золотая корона" },
  },

  // ---- Eyewear ----
  {
    id: "eyewear-none",
    slot: "eyewear",
    level: 1,
    name: { en: "No glasses", ka: "სათვალის გარეშე", es: "Sin gafas", ru: "Без очков" },
  },
  {
    id: "eyewear-round",
    slot: "eyewear",
    level: 3,
    name: { en: "Round glasses", ka: "მრგვალი სათვალე", es: "Gafas redondas", ru: "Круглые очки" },
  },
  {
    id: "eyewear-shades",
    slot: "eyewear",
    level: 4,
    name: { en: "Cool shades", ka: "მზის სათვალე", es: "Gafas de sol", ru: "Тёмные очки" },
  },
  {
    id: "eyewear-monocle",
    slot: "eyewear",
    level: 7,
    name: { en: "Fancy monocle", ka: "მონოკლი", es: "Monóculo elegante", ru: "Монокль" },
  },

  // ---- Skins ----
  {
    id: "skin-blueberry",
    slot: "skin",
    level: 1,
    name: { en: "Blueberry", ka: "მოცვი", es: "Arándano", ru: "Черника" },
    palette: { body: "#5b5fd6", shine: "#8e92f0", crown: "#3a3c9e", leaf: "#3fbf6f" },
  },
  {
    id: "skin-raspberry",
    slot: "skin",
    level: 2,
    name: { en: "Raspberry", ka: "ჟოლო", es: "Frambuesa", ru: "Малина" },
    palette: { body: "#e0457b", shine: "#ff8fb6", crown: "#a3214f", leaf: "#3fbf6f" },
  },
  {
    id: "skin-lime",
    slot: "skin",
    level: 4,
    name: { en: "Lime", ka: "ლაიმი", es: "Lima", ru: "Лайм" },
    palette: { body: "#6fbf3a", shine: "#b6ef85", crown: "#477f1c", leaf: "#2f9e55" },
  },
  {
    id: "skin-golden",
    slot: "skin",
    level: 7,
    name: { en: "Golden berry", ka: "ოქროს კენკრა", es: "Baya dorada", ru: "Золотая ягода" },
    palette: { body: "#f2b324", shine: "#ffe08a", crown: "#b07a06", leaf: "#3fbf6f" },
  },
  {
    id: "skin-galaxy",
    slot: "skin",
    level: 8,
    name: {
      en: "Galaxy berry",
      ka: "გალაქტიკური კენკრა",
      es: "Baya galáctica",
      ru: "Галактическая ягода",
    },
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
    name: { en: "Simple", ka: "მარტივი", es: "Sencillo", ru: "Простая" },
    background: "#e9e3f5",
  },
  {
    id: "frame-mint",
    slot: "frame",
    level: 2,
    name: { en: "Mint ring", ka: "პიტნის რგოლი", es: "Aro menta", ru: "Мятное кольцо" },
    background: "#3dd68c",
  },
  {
    id: "frame-sunset",
    slot: "frame",
    level: 4,
    name: {
      en: "Sunset ring",
      ka: "მზის ჩასვლის რგოლი",
      es: "Aro atardecer",
      ru: "Закатное кольцо",
    },
    background: "linear-gradient(135deg, #ff7a1a, #ff7eb3)",
  },
  {
    id: "frame-rainbow",
    slot: "frame",
    level: 6,
    name: {
      en: "Rainbow ring",
      ka: "ცისარტყელას რგოლი",
      es: "Aro arcoíris",
      ru: "Радужное кольцо",
    },
    background: "conic-gradient(#ff6b6b, #ffc93c, #3dd68c, #3ba7ff, #6366f1, #ff7eb3, #ff6b6b)",
  },
  {
    id: "frame-legend",
    slot: "frame",
    level: 8,
    name: {
      en: "Legendary gold",
      ka: "ლეგენდარული ოქრო",
      es: "Oro legendario",
      ru: "Легендарное золото",
    },
    background: "conic-gradient(#b07a06, #ffe08a, #f2b324, #fff4c2, #b07a06)",
  },

  // ---- Profile banners ----
  {
    id: "banner-lavender",
    slot: "banner",
    level: 1,
    name: { en: "Lavender", ka: "ლავანდა", es: "Lavanda", ru: "Лаванда" },
    background: "linear-gradient(135deg, #efeaff, #e3dcff)",
  },
  {
    id: "banner-ocean",
    slot: "banner",
    level: 3,
    name: { en: "Ocean", ka: "ოკეანე", es: "Océano", ru: "Океан" },
    background: "linear-gradient(135deg, #b8e6ff, #3ba7ff)",
  },
  {
    id: "banner-sunset",
    slot: "banner",
    level: 5,
    name: { en: "Sunset", ka: "მზის ჩასვლა", es: "Atardecer", ru: "Закат" },
    background: "linear-gradient(135deg, #ffd29d, #ff7a1a 55%, #ff7eb3)",
  },
  {
    id: "banner-aurora",
    slot: "banner",
    level: 7,
    name: { en: "Aurora", ka: "ავრორა", es: "Aurora", ru: "Северное сияние" },
    background: "linear-gradient(135deg, #3dd68c, #3ba7ff 50%, #8f7bff)",
  },
  {
    id: "banner-galaxy",
    slot: "banner",
    level: 8,
    name: { en: "Galaxy", ka: "გალაქტიკა", es: "Galaxia", ru: "Галактика" },
    background:
      "radial-gradient(circle at 20% 30%, #ffffff55 0 2px, transparent 3px), radial-gradient(circle at 70% 60%, #ffffff44 0 1.5px, transparent 2.5px), radial-gradient(circle at 45% 80%, #ffffff33 0 1px, transparent 2px), linear-gradient(135deg, #16103b, #2e2168 50%, #6c3fc4)",
  },

  // ---- Titles ----
  {
    id: "title-newbie",
    slot: "title",
    level: 1,
    name: {
      en: "Newbie Coder",
      ka: "დამწყები კოდერი",
      es: "Programador novato",
      ru: "Начинающий кодер",
    },
  },
  {
    id: "title-tag-tamer",
    slot: "title",
    level: 2,
    name: {
      en: "Tag Tamer",
      ka: "თეგების მომთვინიერებელი",
      es: "Domador de etiquetas",
      ru: "Укротитель тегов",
    },
  },
  {
    id: "title-style-seeker",
    slot: "title",
    level: 3,
    name: {
      en: "Style Seeker",
      ka: "სტილის მაძიებელი",
      es: "Buscador de estilo",
      ru: "Искатель стиля",
    },
  },
  {
    id: "title-flexbox-fan",
    slot: "title",
    level: 4,
    name: { en: "Flexbox Fan", ka: "Flexbox-ის ფანი", es: "Fan de Flexbox", ru: "Фанат Flexbox" },
  },
  {
    id: "title-bug-squasher",
    slot: "title",
    level: 5,
    name: {
      en: "Bug Squasher",
      ka: "ბაგების გამანადგურებელი",
      es: "Aplastabugs",
      ru: "Истребитель багов",
    },
  },
  {
    id: "title-code-crafter",
    slot: "title",
    level: 6,
    name: { en: "Code Crafter", ka: "კოდის ოსტატი", es: "Artesano del código", ru: "Мастер кода" },
  },
  {
    id: "title-web-wizard",
    slot: "title",
    level: 7,
    name: { en: "Web Wizard", ka: "ვების ჯადოქარი", es: "Mago de la web", ru: "Веб-волшебник" },
  },
  {
    id: "title-berry-legend",
    slot: "title",
    level: 8,
    name: {
      en: "Berry Legend",
      ka: "კენკრის ლეგენდა",
      es: "Leyenda de las bayas",
      ru: "Ягодная легенда",
    },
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

/** Coins it costs in the shop: rarer (higher-level) items cost more. Level-1 items are free. */
export function priceOf(item: Cosmetic): number {
  return item.level <= 1 ? 0 : 5 * (item.level + 1);
}

/** The ids a learner owns: what they bought, plus every free item. */
export type Owned = ReadonlySet<string>;

export function isOwned(item: Cosmetic, owned: Owned): boolean {
  return priceOf(item) === 0 || owned.has(item.id);
}

export type BuyCheck =
  | { ok: true; price: number }
  | { ok: false; reason: "unknown" | "owned" | "locked" | "notEnoughCoins" };

/** Can someone at `level` with `coins` buy `itemId`? The server runs this before charging. */
export function checkPurchase(
  itemId: string,
  level: number,
  owned: Owned,
  coins: number,
): BuyCheck {
  const item = byId.get(itemId);
  if (!item) return { ok: false, reason: "unknown" };
  if (isOwned(item, owned)) return { ok: false, reason: "owned" };
  if (!isUnlocked(item, level)) return { ok: false, reason: "locked" };
  const price = priceOf(item);
  if (coins < price) return { ok: false, reason: "notEnoughCoins" };
  return { ok: true, price };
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

/** Can `itemId` go into `slot` for someone at `level` who owns `owned`? */
export function canEquip(slot: Slot, itemId: string, level: number, owned: Owned): boolean {
  const item = byId.get(itemId);
  return (
    item !== undefined && item.slot === slot && isUnlocked(item, level) && isOwned(item, owned)
  );
}

/**
 * Turns whatever is stored in the database into a safe, complete loadout.
 * Unknown ids, items in the wrong slot, or items the learner hasn't unlocked or doesn't own
 * (e.g. data edited by hand) fall back to the default for that slot.
 */
export function resolveLoadout(stored: unknown, level: number, owned: Owned): Loadout {
  const raw = (typeof stored === "object" && stored !== null ? stored : {}) as Record<
    string,
    unknown
  >;
  const loadout = { ...DEFAULT_LOADOUT };
  for (const slot of SLOTS) {
    const value = raw[slot];
    if (typeof value === "string" && canEquip(slot, value, level, owned)) loadout[slot] = value;
  }
  return loadout;
}
