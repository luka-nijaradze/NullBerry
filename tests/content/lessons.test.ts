import { readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  getAdjacentLessons,
  getAllLessons,
  getLesson,
  getLessonsBySection,
  parseLessons,
} from "@/lib/content/lessons";
import { SECTIONS } from "@/lib/content/schema";
import { rawLessons } from "../../content/lessons";

const LESSONS_DIR = join(dirname(fileURLToPath(import.meta.url)), "../../content/lessons");

/** Every lesson .json file on disk, as { section folder, file name without .json }. */
const filesOnDisk = SECTIONS.flatMap((section) =>
  readdirSync(join(LESSONS_DIR, section))
    .filter((file) => file.endsWith(".json"))
    .map((file) => ({ section, id: basename(file, ".json") })),
);

// These tests run against the REAL lesson files — they guard the content, not just the code.
describe("lesson content", () => {
  it("every lesson file passes the schema (loading would throw otherwise)", () => {
    expect(getAllLessons().length).toBeGreaterThan(0);
  });

  it("every .json file is registered in content/lessons/index.ts", () => {
    const registeredIds = getAllLessons().map((lesson) => lesson.id);
    expect(registeredIds.sort()).toEqual(filesOnDisk.map((file) => file.id).sort());
  });

  it("each file name matches its id, and its folder matches its section", () => {
    for (const file of filesOnDisk) {
      expect(getLesson(file.id)?.section, file.id).toBe(file.section);
    }
  });

  it("numbers lessons 1, 2, 3… inside each section with no gaps", () => {
    for (const section of SECTIONS) {
      const orders = getLessonsBySection(section).map((lesson) => lesson.order);
      expect(orders, section).toEqual(orders.map((_, i) => i + 1));
    }
  });
});

describe("lesson loader", () => {
  it("sorts lessons HTML → CSS → JS", () => {
    const sections = getAllLessons().map((lesson) => lesson.section);
    const firstIndex = (s: string) => sections.indexOf(s as (typeof SECTIONS)[number]);
    expect(firstIndex("html")).toBeLessThan(firstIndex("css"));
    expect(firstIndex("css")).toBeLessThan(firstIndex("js"));
  });

  it("finds lessons by id and returns undefined for unknown ids", () => {
    expect(getLesson("html-01-first-page")?.title.en).toBe("Your first web page");
    expect(getLesson("does-not-exist")).toBeUndefined();
  });

  it("finds the previous and next lesson", () => {
    const [first, second] = getAllLessons();
    expect(getAdjacentLessons(first.id)).toEqual({ previous: undefined, next: second });
    expect(getAdjacentLessons("nope")).toEqual({});
  });

  it("reports every invalid lesson in one error", () => {
    expect(() => parseLessons([{ id: "broken-1" }, { id: "broken-2" }])).toThrow(
      /broken-1[\s\S]*broken-2/,
    );
  });

  it("rejects duplicate ids", () => {
    expect(() => parseLessons([rawLessons[0], rawLessons[0]])).toThrow(/Duplicate lesson id/);
  });
});
