import "server-only";
import { cache } from "react";
import { getProfile } from "@/lib/auth/session";
import { resolveLoadout, type Loadout } from "@/lib/cosmetics/catalog";
import {
  getDailyGoalProgress,
  getDisplayedStreak,
  getLevelProgress,
  isActiveToday,
  type DailyGoalProgress,
  type LevelProgress,
} from "@/lib/gamification";
import type { Profile } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { localToday } from "./today";

export type LearnerProgress = {
  profile: Profile;
  level: LevelProgress;
  loadout: Loadout;
  streak: number;
  activeToday: boolean;
  dailyGoal: DailyGoalProgress;
  completedLessonIds: Set<string>;
};

/**
 * Everything the dashboard, wardrobe and lesson pages need about the signed-in learner,
 * read with THEIR session (so Row Level Security applies). Cached per request.
 */
export const getLearnerProgress = cache(async (userId: string): Promise<LearnerProgress | null> => {
  const profile = await getProfile(userId);
  if (!profile) return null;

  const today = localToday(profile.timezone);
  const supabase = await createClient();
  const [{ data: completions }, { data: activity }] = await Promise.all([
    supabase.from("lesson_completions").select("lesson_id").eq("user_id", userId),
    supabase
      .from("daily_activity")
      .select("xp_earned")
      .eq("user_id", userId)
      .eq("activity_date", today)
      .maybeSingle(),
  ]);

  const streakState = {
    currentStreak: profile.current_streak,
    longestStreak: profile.longest_streak,
    lastActiveDate: profile.last_active_date,
  };
  const level = getLevelProgress(profile.total_xp);

  return {
    profile,
    level,
    loadout: resolveLoadout(profile.cosmetics, level.level),
    streak: getDisplayedStreak(streakState, today),
    activeToday: isActiveToday(streakState, today),
    dailyGoal: getDailyGoalProgress(activity?.xp_earned ?? 0, profile.daily_goal_xp),
    completedLessonIds: new Set((completions ?? []).map((row) => row.lesson_id)),
  };
});
