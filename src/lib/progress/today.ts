import { toLocalIsoDate, type IsoDate } from "@/lib/gamification";

/**
 * Today's date in the learner's saved timezone. Streaks are about the learner's calendar
 * days, so this is calculated on the server from their profile — not sent by the browser,
 * where it could be faked. An unknown timezone name falls back to UTC instead of crashing.
 */
export function localToday(timeZone: string, now: Date = new Date()): IsoDate {
  try {
    return toLocalIsoDate(now, timeZone);
  } catch {
    return toLocalIsoDate(now, "UTC");
  }
}
