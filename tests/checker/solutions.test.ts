// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { collectDomFacts, runJsCases } from "@/lib/checker/collectors";
import { evaluateChecks } from "@/lib/checker/evaluate";
import { buildPreviewDocument } from "@/lib/checker/preview";
import type { CheckOutcome, Fact } from "@/lib/checker/types";
import { getAllLessons } from "@/lib/content/lessons";
import type { DomCheck, JsTestCheck, Lesson } from "@/lib/content/schema";

/*
 * Runs every lesson through the real checker with:
 *   - its reference solution → must pass (no lesson is impossible)
 *   - its starter code       → must fail (no lesson passes without doing anything)
 * This uses the same collectors and evaluator as the app; only the "browser" is a test DOM.
 */

function checkCode(lesson: Lesson, code: string): CheckOutcome {
  const { exercise } = lesson;
  let facts: Fact[];

  if (exercise.language === "js") {
    const checks = exercise.checks as JsTestCheck[];
    // Run the learner's code and grab the tested functions by name (like the Worker does).
    const lookup = checks
      .map(({ functionName: n }) => `${n}: typeof ${n} === "function" ? ${n} : undefined`)
      .join(", ");
    let functions: Record<string, unknown> = {};
    try {
      functions = new Function(`${code}\n;return { ${lookup} };`)();
    } catch {
      // code that throws while loading counts as "function not found"
    }
    facts = runJsCases(checks, (name) => functions[name]);
  } else {
    // Load the preview page into the test DOM (scripts aren't needed for HTML/CSS checks).
    const html = buildPreviewDocument({ language: exercise.language, code, html: exercise.html });
    document.documentElement.innerHTML = html.replace(
      /^<!DOCTYPE html>\s*<html>|<\/html>\s*$/g,
      "",
    );
    facts = collectDomFacts(exercise.checks as DomCheck[], document, window);
  }

  return evaluateChecks(exercise.checks, facts);
}

describe.each(getAllLessons().map((lesson) => [lesson.id, lesson] as const))("%s", (_, lesson) => {
  it("passes with the reference solution", () => {
    const outcome = checkCode(lesson, lesson.exercise.solution);
    expect(outcome, JSON.stringify(outcome, null, 2)).toMatchObject({ status: "passed" });
  });

  it("fails with the starter code", () => {
    expect(checkCode(lesson, lesson.exercise.starterCode).status).toBe("failed");
  });
});
