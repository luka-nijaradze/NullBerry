import { describe, expect, it } from "vitest";
import { localToday } from "@/lib/progress/today";

describe("localToday", () => {
  // 22:30 UTC on Dec 19 is already Dec 20 in Tbilisi (UTC+4).
  const moment = new Date("2026-12-19T22:30:00Z");

  it("uses the learner's timezone", () => {
    expect(localToday("Asia/Tbilisi", moment)).toBe("2026-12-20");
    expect(localToday("UTC", moment)).toBe("2026-12-19");
  });

  it("falls back to UTC for an unknown timezone instead of crashing", () => {
    expect(localToday("Not/AZone", moment)).toBe("2026-12-19");
  });
});
