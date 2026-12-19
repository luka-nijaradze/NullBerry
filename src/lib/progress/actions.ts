"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { canEquip, resolveLoadout, SLOTS, unlocksBetween } from "@/lib/cosmetics/catalog";
import { getAdjacentLessons, getLesson } from "@/lib/content";
import { applyLessonCompletion, levelFromXp, type StreakState } from "@/lib/gamification";
import { createAdminClient, isAdminConfigured } from "@/lib/supabase/admin";
import { localToday } from "./today";

/*
 * Server Actions for progress. The browser only says "I passed lesson X" or
 * "equip item Y". Everything that matters is decided HERE, on the server:
 *   - who the user is (from their session, never from the request body)
 *   - how much XP a lesson is worth (from the lesson file, never from the browser)
 *   - which calendar day it is for the streak (from the user's saved timezone)
 *   - whether their level unlocks an item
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
      /** Ids of cosmetics this completion unlocked (for the level-up celebration). */
      unlocked: string[];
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

  const { data: profile, error: profileError } = await db
    .from("profiles")
    .select("total_xp, current_streak, longest_streak, last_active_date, daily_goal_xp, timezone")
    .eq("id", user.id)
    .single();
  if (profileError || !profile) return { status: "error" };

  const today = localToday(profile.timezone);

  const [{ data: existing }, { data: activity }] = await Promise.all([
    db
      .from("lesson_completions")
      .select("id")
      .eq("user_id", user.id)
      .eq("lesson_id", lesson.id)
      .maybeSingle(),
    db
      .from("daily_activity")
      .select("xp_earned")
      .eq("user_id", user.id)
      .eq("activity_date", today)
      .maybeSingle(),
  ]);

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
  } as const satisfies CompleteLessonResult;

  if (existing) return alreadyDone;

  // Lessons unlock in order: the one before this must be done first (same rule as the path).
  const { previous } = getAdjacentLessons(lesson.id);
  if (previous) {
    const { data: previousDone } = await db
      .from("lesson_completions")
      .select("id")
      .eq("user_id", user.id)
      .eq("lesson_id", previous.id)
      .maybeSingle();
    if (!previousDone) return { status: "error" };
  }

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

  const [{ error: updateError }, { error: activityError }] = await Promise.all([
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
  ]);
  if (updateError || activityError) return { status: "error" };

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
  };
}

const EquipSchema = z.object({
  slot: z.enum(SLOTS),
  itemId: z.string().min(1).max(64),
});

export type EquipResult = { ok: true } | { ok: false; reason: "locked" | "notSaved" | "error" };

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
  const { data: profile } = await db
    .from("profiles")
    .select("total_xp, cosmetics")
    .eq("id", user.id)
    .single();
  if (!profile) return { ok: false, reason: "error" };

  const level = levelFromXp(profile.total_xp);
  if (!canEquip(slot, itemId, level)) return { ok: false, reason: "locked" };

  const loadout = { ...resolveLoadout(profile.cosmetics, level), [slot]: itemId };
  const { error } = await db.from("profiles").update({ cosmetics: loadout }).eq("id", user.id);
  if (error) return { ok: false, reason: "error" };

  refresh(); // re-render the page so the new look shows up right away
  return { ok: true };
}
