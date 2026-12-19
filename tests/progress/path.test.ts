import { describe, expect, it } from "vitest";
import { getAllLessons } from "@/lib/content";
import { getLessonStates, isLessonUnlocked } from "@/lib/progress/path";

const ids = ["a", "b", "c", "d"];
const states = (done: string[]) => Object.fromEntries(getLessonStates(ids, new Set(done)));

describe("getLessonStates", () => {
  it("opens only the first lesson for a new learner", () => {
    expect(states([])).toEqual({ a: "current", b: "locked", c: "locked", d: "locked" });
  });

  it("opens the lesson after each finished one", () => {
    expect(states(["a", "b"])).toEqual({ a: "done", b: "done", c: "current", d: "locked" });
  });

  it("keeps lessons finished out of order done, and marks extra open lessons as open", () => {
    // Progress from before the path existed: b and c done, a not.
    expect(states(["b", "c"])).toEqual({ a: "current", b: "done", c: "done", d: "open" });
  });

  it("has no current lesson when everything is done", () => {
    expect(Object.values(states(ids))).toEqual(["done", "done", "done", "done"]);
  });
});

describe("isLessonUnlocked", () => {
  it("follows the same rules as the path", () => {
    const done = new Set(["a", "c"]);
    expect(ids.map((id) => isLessonUnlocked(ids, done, id))).toEqual([true, true, true, true]);
    expect(ids.map((id) => isLessonUnlocked(ids, new Set(), id))).toEqual([
      true,
      false,
      false,
      false,
    ]);
  });

  it("never unlocks an unknown lesson", () => {
    expect(isLessonUnlocked(ids, new Set(ids), "zzz")).toBe(false);
  });

  it("works on the real course: only the very first lesson is open at the start", () => {
    const course = getAllLessons().map((lesson) => lesson.id);
    const open = course.filter((id) => isLessonUnlocked(course, new Set(), id));
    expect(open).toEqual([course[0]]);
  });
});
