import { z } from "zod";
import type { Locale } from "@/i18n/locales";

/**
 * The shape of a lesson JSON file. Zod checks the data when it's loaded, so a typo in a
 * lesson file fails loudly in tests/build instead of crashing a page for a user.
 * The TypeScript types below are generated from these schemas, so they can't drift apart.
 */

export const SECTIONS = ["html", "css", "js"] as const;
export const SectionSchema = z.enum(SECTIONS);
export type Section = z.infer<typeof SectionSchema>;

/** Text in every supported language. All are required, so no lesson can be half-translated. */
export const LocalizedTextSchema = z.object({
  en: z.string().trim().min(1),
  es: z.string().trim().min(1),
  ru: z.string().trim().min(1),
  ka: z.string().trim().min(1),
});
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;

/** Picks the right language out of localized text. */
export function localize(text: LocalizedText, locale: Locale): string {
  return text[locale];
}

const selector = z.string().trim().min(1);
/** Shown to the learner when this check fails, e.g. "The h1 should be red." */
const message = LocalizedTextSchema;

// ---- Checks: each one describes ONE thing the checker verifies ----

/** HTML/CSS checks look at the rendered preview page. */
export const DomCheckSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("elementExists"), selector, message }),
  z.object({
    type: z.literal("elementCount"),
    selector,
    count: z.number().int().min(0),
    message,
  }),
  z.object({
    type: z.literal("textEquals"),
    selector,
    text: z.string(),
    ignoreCase: z.boolean().default(false),
    message,
  }),
  z.object({
    type: z.literal("attributeEquals"),
    selector,
    attribute: z.string().trim().min(1),
    value: z.string(),
    message,
  }),
  z.object({
    type: z.literal("computedStyle"),
    selector,
    /** CSS property name in kebab-case, e.g. "background-color". */
    property: z.string().trim().min(1),
    /** The value the browser *computes*, e.g. "rgb(255, 0, 0)" — not what the user typed ("red"). */
    value: z.string().trim().min(1),
    message,
  }),
]);
export type DomCheck = z.infer<typeof DomCheckSchema>;

/** JS checks call a function the learner wrote with some inputs and compare the result. */
export const JsTestCheckSchema = z.object({
  type: z.literal("jsTest"),
  functionName: z.string().regex(/^[A-Za-z_$][\w$]*$/, "must be a valid JS function name"),
  cases: z.array(z.object({ args: z.array(z.unknown()), expected: z.unknown() })).min(1),
  message,
});
export type JsTestCheck = z.infer<typeof JsTestCheckSchema>;

export const CheckSchema = z.discriminatedUnion("type", [
  ...DomCheckSchema.options,
  JsTestCheckSchema,
]);
export type Check = z.infer<typeof CheckSchema>;

// ---- Exercise and lesson ----

export const ExerciseSchema = z
  .object({
    /** What the learner types in the editor. */
    language: SectionSchema,
    instructions: LocalizedTextSchema,
    starterCode: z.string(),
    /** For CSS exercises: fixed HTML the learner's CSS is applied to. */
    html: z.string().optional(),
    /** A correct answer. Not shown to users; tests use it to prove every lesson is solvable. */
    solution: z.string().min(1),
    checks: z.array(CheckSchema).min(1),
  })
  .superRefine((exercise, ctx) => {
    if (exercise.language === "css" && !exercise.html) {
      ctx.addIssue({
        code: "custom",
        path: ["html"],
        message: "CSS exercises need `html` to style",
      });
    }
    exercise.checks.forEach((check, i) => {
      const isJsCheck = check.type === "jsTest";
      if (isJsCheck !== (exercise.language === "js")) {
        ctx.addIssue({
          code: "custom",
          path: ["checks", i, "type"],
          message: `"${check.type}" checks don't work with a ${exercise.language} exercise`,
        });
      }
    });
  });
export type Exercise = z.infer<typeof ExerciseSchema>;

export const LessonSchema = z
  .object({
    /** Format: "<section>-<2 digits>-<slug>", e.g. "css-02-colors". Also the file name and URL. */
    id: z.string().regex(/^(html|css|js)-\d{2}-[a-z0-9-]+$/, "id must look like css-02-colors"),
    section: SectionSchema,
    /** Position inside the section, starting at 1. */
    order: z.number().int().min(1),
    xp: z.union([z.literal(10), z.literal(20), z.literal(30)]),
    title: LocalizedTextSchema,
    /** The explanation, written in Markdown. */
    body: LocalizedTextSchema,
    exercise: ExerciseSchema,
  })
  .superRefine((lesson, ctx) => {
    if (!lesson.id.startsWith(`${lesson.section}-`)) {
      ctx.addIssue({ code: "custom", path: ["id"], message: "id must start with the section" });
    }
    const orderInId = Number(lesson.id.split("-")[1]);
    if (orderInId !== lesson.order) {
      ctx.addIssue({ code: "custom", path: ["order"], message: "order must match the id number" });
    }
  });
export type Lesson = z.infer<typeof LessonSchema>;
