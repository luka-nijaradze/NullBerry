/**
 * Dates as plain "YYYY-MM-DD" strings (e.g. "2026-12-19").
 *
 * Why strings and not Date objects? A streak is about *calendar days in the user's
 * timezone*. A JavaScript Date is a moment in time, and "which day is it?" depends on
 * where you are. Converting to a local date string once, at the edge, keeps all the
 * streak maths simple and free of timezone bugs. Postgres `date` columns use the same format.
 */
export type IsoDate = string;

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function isIsoDate(value: string): value is IsoDate {
  if (!ISO_DATE_PATTERN.test(value)) return false;
  // Reject impossible dates like 2026-02-30 (Date would silently roll them over).
  return new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
}

/** The calendar date it is right now for someone in `timeZone` (an IANA name like "Asia/Tbilisi"). */
export function toLocalIsoDate(moment: Date, timeZone: string): IsoDate {
  // The "en-CA" locale formats dates as YYYY-MM-DD, which is exactly what we want.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(moment);
}

function toUtcMs(date: IsoDate): number {
  if (!isIsoDate(date)) throw new Error(`Invalid date: "${date}" (expected YYYY-MM-DD)`);
  return Date.parse(`${date}T00:00:00Z`);
}

/** Whole days from `from` to `to`. Positive if `to` is later. ("2026-12-18" → "2026-12-19" = 1) */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((toUtcMs(to) - toUtcMs(from)) / MS_PER_DAY);
}

/** `date` moved by `days` (can be negative). */
export function addDays(date: IsoDate, days: number): IsoDate {
  return new Date(toUtcMs(date) + days * MS_PER_DAY).toISOString().slice(0, 10);
}
