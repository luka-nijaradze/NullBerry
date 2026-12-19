import { describe, expect, it } from "vitest";
import { addDays, daysBetween, isIsoDate, toLocalIsoDate } from "@/lib/gamification/dates";

describe("isIsoDate", () => {
  it("accepts real dates", () => {
    expect(isIsoDate("2026-12-19")).toBe(true);
    expect(isIsoDate("2028-02-29")).toBe(true); // leap year
  });

  it("rejects wrong formats and impossible dates", () => {
    expect(isIsoDate("19-12-2026")).toBe(false);
    expect(isIsoDate("2026-2-1")).toBe(false);
    expect(isIsoDate("2026-02-30")).toBe(false);
    expect(isIsoDate("2027-02-29")).toBe(false); // not a leap year
  });
});

describe("toLocalIsoDate", () => {
  // 21:30 UTC on Dec 19 is already 01:30 on Dec 20 in Tbilisi (UTC+4).
  const lateEveningUtc = new Date("2026-12-19T21:30:00Z");

  it("uses the user's timezone, not the server's", () => {
    expect(toLocalIsoDate(lateEveningUtc, "UTC")).toBe("2026-12-19");
    expect(toLocalIsoDate(lateEveningUtc, "Asia/Tbilisi")).toBe("2026-12-20");
    expect(toLocalIsoDate(lateEveningUtc, "America/New_York")).toBe("2026-12-19");
  });
});

describe("daysBetween", () => {
  it("counts calendar days", () => {
    expect(daysBetween("2026-12-19", "2026-12-19")).toBe(0);
    expect(daysBetween("2026-12-18", "2026-12-19")).toBe(1);
    expect(daysBetween("2026-12-19", "2026-12-18")).toBe(-1);
  });

  it("works across month, year and leap-day boundaries", () => {
    expect(daysBetween("2026-12-31", "2027-01-01")).toBe(1);
    expect(daysBetween("2028-02-28", "2028-03-01")).toBe(2);
  });

  it("throws on invalid input instead of returning NaN", () => {
    expect(() => daysBetween("yesterday", "2026-12-19")).toThrow(/Invalid date/);
  });
});

describe("addDays", () => {
  it("moves forward and backward", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
  });
});
