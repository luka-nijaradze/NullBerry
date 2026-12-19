import { z } from "zod";
import type { Locale } from "@/i18n/locales";
import { rawLessons } from "../../../content/lessons";
import { LessonSchema, SECTIONS, type Lesson, type LocalizedText, type Section } from "./schema";

/**
 * Checks raw lesson data and returns it sorted (HTML → CSS → JS, then by order).
 * Throws one readable error listing every problem, so a bad lesson file stops the build.
 */
export function parseLessons(raw: unknown[]): Lesson[] {
  const lessons: Lesson[] = [];
  const problems: string[] = [];

  raw.forEach((item, index) => {
    const result = LessonSchema.safeParse(item);
    if (result.success) {
      lessons.push(result.data);
    } else {
      const id = (item as { id?: unknown })?.id ?? `#${index}`;
      problems.push(`Lesson ${String(id)}:\n${z.prettifyError(result.error)}`);
    }
  });

  const seen = new Set<string>();
  for (const lesson of lessons) {
    if (seen.has(lesson.id)) problems.push(`Duplicate lesson id: ${lesson.id}`);
    seen.add(lesson.id);
  }

  if (problems.length > 0) {
    throw new Error(`Invalid lesson content:\n\n${problems.join("\n\n")}`);
  }

  return lessons.sort(
    (a, b) => SECTIONS.indexOf(a.section) - SECTIONS.indexOf(b.section) || a.order - b.order,
  );
}

// Parsed once, when the module is first loaded.
const lessons = parseLessons(rawLessons);
const lessonsById = new Map(lessons.map((lesson) => [lesson.id, lesson]));

/** All lessons in course order. */
export function getAllLessons(): readonly Lesson[] {
  return lessons;
}

export function getLesson(id: string): Lesson | undefined {
  return lessonsById.get(id);
}

export function getLessonsBySection(section: Section): Lesson[] {
  return lessons.filter((lesson) => lesson.section === section);
}

/** The lessons before and after `id` in course order (for "Next lesson" buttons). */
export function getAdjacentLessons(id: string): { previous?: Lesson; next?: Lesson } {
  const index = lessons.findIndex((lesson) => lesson.id === id);
  if (index === -1) return {};
  return { previous: lessons[index - 1], next: lessons[index + 1] };
}

/** Picks the right language out of a lesson's text. */
export function localize(text: LocalizedText, locale: Locale): string {
  return text[locale];
}
