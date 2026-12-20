"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import {
  canEquip,
  checkPurchase,
  getCosmetic,
  resolveLoadout,
  SLOTS,
  unlocksBetween,
  type Owned,
} from "@/lib/cosmetics/catalog";
import { getAdjacentLessons, getLesson } from "@/lib/content";
import {
  addDays,
  applyLessonCompletion,
  levelFromXp,
  NO_COINS,
  type CoinReward,
  type StreakState,
} from "@/lib/gamification";
import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";
import { localToday } from "./today";

/*
 * Server Actions for progress. The browser only says "I passed lesson X" or
 * "equip item Y". Everything that matters is decided HERE, on the server:
 *   - who the user is (from their session, never from the request body)
 *   - how much XP a lesson is worth (from the lesson file, never from the browser)
 *   - which calendar day it is for the streak (from the user's saved timezone)
 *   - whether their level unlocks an item, and how many coins they earn or pay
 * Coin balances only change through two database functions (award_coins, purchase_cosmetic)
 * that add or subtract in one statement, so racing requests can never lose or double coins.
 */

const MAX_CODE_LENGTH = 20_000;

export type CompleteLessonResult =
  | {
      status: "saved";
      xpAwarded: number;
      totalXp: number;
      level: number;
      leveledUp: boolean;
      streak: number;
      dailyGoalJustMet: boolean;
      /** True when the lesson was already completed before (practice: no XP). */
      alreadyCompleted: boolean;
      /** Ids of cosmetics that this level-up put in the shop (for the celebration). */
      unlocked: string[];
      /** Coins earned by this completion, with the reasons. */
      coins: CoinReward;
      /** The coin balance after this completion. */
      coinBalance: number;
    }
  | { status: "notSignedIn" | "notSaved" | "error" };

export async function completeLesson(
  lessonId: string,
  code: string,
): Promise<CompleteLessonResult> {
  const user = await getCurrentUser();
  if (!user) return { status: "notSignedIn" };

  const lesson = typeof lessonId === "string" ? getLesson(lessonId) : undefined;
  if (!lesson) return { status: "error" };
  if (!isAdminConfigured()) return { status: "notSaved" };

  const db = createAdminClient();
  const { previous } = getAdjacentLessons(lesson.id);
  // "Today" depends on the profile's timezone, so fetch the activity of every date that is
  // "today" somewhere on Earth and pick the right one below. That lets every read go at once.
  const utcToday = localToday("UTC");

  const [
    { data: profile, error: profileError },
    { data: existing },
    { data: previousDone },
    { data: recentActivity },
  ] = await Promise.all([
    db
      .from("profiles")
      .select(
        "total_xp, current_streak, longest_streak, last_active_date, daily_goal_xp, timezone, coins",
      )
      .eq("id", user.id)
      .single(),
    db
      .from("lesson_completions")
      .select("id")
      .eq("user_id", user.id)
      .eq("lesson_id", lesson.id)
      .maybeSingle(),
    // Lessons unlock in order: the one before this must be done first (same rule as the path).
    previous
      ? db
          .from("lesson_completions")
          .select("id")
          .eq("user_id", user.id)
          .eq("lesson_id", previous.id)
          .maybeSingle()
      : Promise.resolve({ data: { id: "first-lesson" } }),
    db
      .from("daily_activity")
      .select("activity_date, xp_earned")
      .eq("user_id", user.id)
      .in("activity_date", [addDays(utcToday, -1), utcToday, addDays(utcToday, 1)]),
  ]);
  if (profileError || !profile) return { status: "error" };

  const today = localToday(profile.timezone);
  const activity = (recentActivity ?? []).find((row) => row.activity_date === today);

  const streakBefore: StreakState = {
    currentStreak: profile.current_streak,
    longestStreak: profile.longest_streak,
    lastActiveDate: profile.last_active_date,
  };

  const result = applyLessonCompletion({
    totalXp: profile.total_xp,
    streak: streakBefore,
    xpToday: activity?.xp_earned ?? 0,
    dailyGoalXp: profile.daily_goal_xp,
    lessonXp: lesson.xp,
    alreadyCompleted: Boolean(existing),
    today,
  });

  const alreadyDone = {
    status: "saved",
    xpAwarded: 0,
    totalXp: profile.total_xp,
    level: levelFromXp(profile.total_xp),
    leveledUp: false,
    streak: profile.current_streak,
    dailyGoalJustMet: false,
    alreadyCompleted: true,
    unlocked: [],
    coins: NO_COINS,
    coinBalance: profile.coins,
  } as const satisfies CompleteLessonResult;

  if (existing) return alreadyDone;
  if (!previousDone) return { status: "error" };

  // The unique (user_id, lesson_id) constraint is the real guard against double XP:
  // if two requests race (double click), only one insert can succeed.
  const { error: insertError } = await db.from("lesson_completions").insert({
    user_id: user.id,
    lesson_id: lesson.id,
    xp_earned: result.xpAwarded,
    code: String(code ?? "").slice(0, MAX_CODE_LENGTH),
  });
  if (insertError) {
    return insertError.code === "23505" ? alreadyDone : { status: "error" };
  }

  // XP, streak, today's activity and coins are saved together (one round trip).
  // Coins are added in the database (never read-then-write here), so a purchase in another tab
  // can't be undone by this. If that fails, the lesson still counts: we just report no coins.
  const [{ error: updateError }, { error: activityError }, coinResult] = await Promise.all([
    db
      .from("profiles")
      .update({
        total_xp: result.totalXp,
        current_streak: result.streak.currentStreak,
        longest_streak: result.streak.longestStreak,
        last_active_date: result.streak.lastActiveDate,
      })
      .eq("id", user.id),
    db
      .from("daily_activity")
      .upsert(
        { user_id: user.id, activity_date: today, xp_earned: result.xpToday },
        { onConflict: "user_id,activity_date" },
      ),
    result.coins.total > 0
      ? db.rpc("award_coins", { p_user: user.id, p_amount: result.coins.total })
      : null,
  ]);
  if (updateError || activityError) return { status: "error" };

  let coins = result.coins;
  let coinBalance = profile.coins;
  if (coinResult) {
    if (coinResult.error || typeof coinResult.data !== "number") {
      console.error("award_coins failed", coinResult.error);
      coins = NO_COINS;
    } else {
      coinBalance = coinResult.data;
    }
  }

  // Re-render the page (header level and coins, the "Next lesson" link). Client state such as
  // the editor and the check results is kept.
  refresh();

  const levelBefore = levelFromXp(profile.total_xp);
  return {
    status: "saved",
    xpAwarded: result.xpAwarded,
    totalXp: result.totalXp,
    level: result.level,
    leveledUp: result.leveledUp,
    streak: result.streak.currentStreak,
    dailyGoalJustMet: result.dailyGoalJustMet,
    alreadyCompleted: false,
    unlocked: unlocksBetween(levelBefore, result.level).map((item) => item.id),
    coins,
    coinBalance,
  };
}

const EquipSchema = z.object({
  slot: z.enum(SLOTS),
  itemId: z.string().min(1).max(64),
});

export type EquipResult =
  { ok: true } | { ok: false; reason: "locked" | "notOwned" | "notSaved" | "error" };

/** The item ids a learner has bought, read on the server (null if the read failed). */
async function loadOwned(
  db: ReturnType<typeof createAdminClient>,
  userId: string,
): Promise<Owned | null> {
  const { data, error } = await db
    .from("cosmetic_purchases")
    .select("item_id")
    .eq("user_id", userId);
  if (error) return null;
  return new Set((data ?? []).map((row) => row.item_id));
}

/** Equips one cosmetic. Called from the Wardrobe page's forms. */
export async function equipCosmetic(formData: FormData): Promise<EquipResult> {
  const parsed = EquipSchema.safeParse({
    slot: formData.get("slot"),
    itemId: formData.get("itemId"),
  });
  if (!parsed.success) return { ok: false, reason: "error" };
  const { slot, itemId } = parsed.data;

  const user = await getCurrentUser();
  if (!user) return { ok: false, reason: "error" };
  if (!isAdminConfigured()) return { ok: false, reason: "notSaved" };

  const db = createAdminClient();
  const [{ data: profile }, owned] = await Promise.all([
    db.from("profiles").select("total_xp, cosmetics").eq("id", user.id).single(),
    loadOwned(db, user.id),
  ]);
  if (!profile || !owned) return { ok: false, reason: "error" };

  const level = levelFromXp(profile.total_xp);
  if (!canEquip(slot, itemId, level, owned)) {
    const item = getCosmetic(itemId);
    const inShop = item !== undefined && item.slot === slot && level >= item.level;
    return { ok: false, reason: inShop ? "notOwned" : "locked" };
  }

  const loadout = { ...resolveLoadout(profile.cosmetics, level, owned), [slot]: itemId };
  const { error } = await db.from("profiles").update({ cosmetics: loadout }).eq("id", user.id);
  if (error) return { ok: false, reason: "error" };

  refresh(); // re-render the page so the new look shows up right away
  return { ok: true };
}

const BuySchema = z.object({ itemId: z.string().min(1).max(64) });

export type BuyResult =
  | { ok: true; coins: number }
  | {
      ok: false;
      reason: "unknown" | "owned" | "locked" | "notEnoughCoins" | "notSaved" | "error";
    };

/**
 * Buys one cosmetic with coins and puts it on right away. The price and the level rule come
 * from the catalog on the server; the database function guards the balance and duplicates.
 */
export async function buyCosmetic(formData: FormData): Promise<BuyResult> {
  const parsed = BuySchema.safeParse({ itemId: formData.get("itemId") });
  if (!parsed.success) return { ok: false, reason: "error" };
  const { itemId } = parsed.data;

  const user = await getCurrentUser();
  if (!user) return { ok: false, reason: "error" };
  if (!isAdminConfigured()) return { ok: false, reason: "notSaved" };

  const db = createAdminClient();
  const [{ data: profile }, owned] = await Promise.all([
    db.from("profiles").select("total_xp, coins, cosmetics").eq("id", user.id).single(),
    loadOwned(db, user.id),
  ]);
  if (!profile || !owned) return { ok: false, reason: "error" };

  const level = levelFromXp(profile.total_xp);
  const check = checkPurchase(itemId, level, owned, profile.coins);
  if (!check.ok) return check;

  const { data: balance, error } = await db.rpc("purchase_cosmetic", {
    p_user: user.id,
    p_item: itemId,
    p_price: check.price,
  });
  if (error || typeof balance !== "number") {
    if (error?.message.includes("not_enough_coins")) return { ok: false, reason: "notEnoughCoins" };
    if (error?.message.includes("already_owned")) return { ok: false, reason: "owned" };
    return { ok: false, reason: "error" };
  }

  // Wear it straight away. If this fails the item is still bought, so it's not an error.
  const item = getCosmetic(itemId);
  if (item) {
    const nowOwned = new Set([...owned, itemId]);
    const loadout = {
      ...resolveLoadout(profile.cosmetics, level, nowOwned),
      [item.slot]: itemId,
    };
    await db.from("profiles").update({ cosmetics: loadout }).eq("id", user.id);
  }

  refresh();
  return { ok: true, coins: balance };
}
