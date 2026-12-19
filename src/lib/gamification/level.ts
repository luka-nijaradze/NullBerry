/**
 * Levels are calculated from total XP — never stored — so they can't get out of sync.
 *
 * Total XP needed to *reach* a level: 50 × L × (L − 1)
 *   Level 1 → 0 XP, Level 2 → 100, Level 3 → 300, Level 4 → 600, Level 5 → 1000 …
 * Each level takes 100 XP more than the one before, so early levels come fast
 * (motivating) and later ones take longer.
 */
export const LEVEL_XP_FACTOR = 50;

export type LevelProgress = {
  level: number;
  /** XP earned since reaching the current level. */
  xpIntoLevel: number;
  /** XP the current level takes from start to finish. */
  xpForThisLevel: number;
  /** 0 to 1, for drawing the XP bar. */
  progress: number;
};

export function totalXpForLevel(level: number): number {
  if (!Number.isInteger(level) || level < 1) {
    throw new Error(`Level must be a whole number ≥ 1, got ${level}`);
  }
  return LEVEL_XP_FACTOR * level * (level - 1);
}

export function levelFromXp(totalXp: number): number {
  const xp = Math.max(0, totalXp); // negative XP should never happen; treat it as 0
  // A simple loop is clearer than solving the quadratic, and levels stay small.
  let level = 1;
  while (totalXpForLevel(level + 1) <= xp) level++;
  return level;
}

export function getLevelProgress(totalXp: number): LevelProgress {
  const level = levelFromXp(totalXp);
  const levelStart = totalXpForLevel(level);
  const xpForThisLevel = totalXpForLevel(level + 1) - levelStart;
  const xpIntoLevel = Math.max(0, totalXp) - levelStart;
  return { level, xpIntoLevel, xpForThisLevel, progress: xpIntoLevel / xpForThisLevel };
}
