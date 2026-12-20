import { describe, expect, it } from "vitest";
import { localize, LessonSchema } from "@/lib/content/schema";

const text = (en: string) => ({ en, es: `${en} (es)`, ru: `${en} (ru)`, ka: `${en} (ka)` });

// A small valid CSS lesson; each test breaks one thing on purpose.
const validLesson = {
  id: "css-01-colors",
  section: "css",
  order: 1,
  xp: 20,
  title: text("Colors"),
  body: text("Body"),
  exercise: {
    language: "css",
    instructions: text("Make it red"),
    html: "<h1>Hi</h1>",
    starterCode: "",
    solution: "h1 { color: red; }",
    checks: [
      {
        type: "computedStyle",
        selector: "h1",
        property: "color",
        value: "rgb(255, 0, 0)",
        message: text("Red!"),
      },
    ],
  },
};

const errorPaths = (data: unknown) => {
  const result = LessonSchema.safeParse(data);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join("."));
};

describe("localize", () => {
  it("picks the requested language", () => {
    const text = { en: "Colors", es: "Colores", ru: "Цвета", ka: "ფერები" };
    expect(localize(text, "en")).toBe("Colors");
    expect(localize(text, "es")).toBe("Colores");
    expect(localize(text, "ru")).toBe("Цвета");
    expect(localize(text, "ka")).toBe("ფერები");
  });
});

describe("LessonSchema", () => {
  it("accepts a valid lesson", () => {
    expect(LessonSchema.safeParse(validLesson).success).toBe(true);
  });

  it("requires every language", () => {
    const paths = errorPaths({ ...validLesson, title: { en: "Colors" } });
    for (const locale of ["es", "ru", "ka"]) expect(paths).toContain(`title.${locale}`);
  });

  it("rejects an empty translation", () => {
    expect(errorPaths({ ...validLesson, title: { ...text("Colors"), ru: "   " } })).toContain(
      "title.ru",
    );
  });

  it("rejects a badly formatted id", () => {
    expect(errorPaths({ ...validLesson, id: "Colors" })).toContain("id");
  });

  it("requires the id to match the section and order", () => {
    expect(errorPaths({ ...validLesson, id: "html-01-colors" })).toContain("id");
    expect(errorPaths({ ...validLesson, order: 2 })).toContain("order");
  });

  it("only allows 10, 20 or 30 XP", () => {
    expect(errorPaths({ ...validLesson, xp: 1000 })).toContain("xp");
  });

  it("requires HTML for a CSS exercise", () => {
    const exercise = { ...validLesson.exercise, html: undefined };
    expect(errorPaths({ ...validLesson, exercise })).toContain("exercise.html");
  });

  it("rejects an unknown check type", () => {
    const exercise = { ...validLesson.exercise, checks: [{ type: "magic", message: text("?") }] };
    expect(errorPaths({ ...validLesson, exercise })).toContain("exercise.checks.0.type");
  });

  it("rejects a JS test inside a CSS exercise", () => {
    const jsCheck = {
      type: "jsTest",
      functionName: "add",
      cases: [{ args: [1, 2], expected: 3 }],
      message: text("Add"),
    };
    const exercise = { ...validLesson.exercise, checks: [jsCheck] };
    expect(errorPaths({ ...validLesson, exercise })).toContain("exercise.checks.0.type");
  });

  it("fills in defaults (textEquals is case-sensitive unless told otherwise)", () => {
    const lesson = LessonSchema.parse({
      ...validLesson,
      id: "html-01-hello",
      section: "html",
      exercise: {
        ...validLesson.exercise,
        language: "html",
        checks: [{ type: "textEquals", selector: "h1", text: "Hi", message: text("Hi") }],
      },
    });
    expect(lesson.exercise.checks[0]).toMatchObject({ ignoreCase: false });
  });
});
