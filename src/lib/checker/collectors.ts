import type { DomCheck, JsTestCheck } from "@/lib/content/schema";
import type { DomFact, JsFact } from "./types";

/*
 * These two functions run INSIDE the sandboxed preview, not in our app.
 * They're injected as text with Function.prototype.toString(), so they must be fully
 * self-contained:
 *   - no imports used at runtime (type imports are fine, they disappear)
 *   - no helpers or constants from outside the function body
 * A test calls the stringified versions to make sure this stays true.
 */

/** Looks at the rendered preview page and records facts for each HTML/CSS check. */
export function collectDomFacts(checks: DomCheck[], doc: Document, win: Window): DomFact[] {
  return checks.map((check) => {
    const fact: DomFact = { kind: "dom", count: 0, text: null, attribute: null, style: null };
    let matches: NodeListOf<Element>;
    try {
      matches = doc.querySelectorAll(check.selector);
    } catch {
      fact.count = -1; // the selector in the lesson file is invalid
      return fact;
    }
    fact.count = matches.length;
    const first = matches[0];
    if (!first) return fact;

    fact.text = first.textContent;
    if (check.type === "attributeEquals") fact.attribute = first.getAttribute(check.attribute);
    if (check.type === "computedStyle") {
      fact.style = win.getComputedStyle(first).getPropertyValue(check.property);
    }
    return fact;
  });
}

/**
 * Calls the learner's functions with each test case and records what they returned.
 * `getFunction` looks up a function by name in the learner's code.
 */
export function runJsCases(
  checks: JsTestCheck[],
  getFunction: (name: string) => unknown,
): JsFact[] {
  return checks.map((check) => {
    const fn = getFunction(check.functionName);
    if (typeof fn !== "function") return { kind: "js", found: false, cases: [] };

    const cases = check.cases.map((testCase) => {
      try {
        // Copy the arguments so one case can't change the inputs of the next.
        const value: unknown = fn(...structuredClone(testCase.args));
        try {
          // Results are sent with postMessage, which can't send functions etc.
          return { ok: true as const, value: structuredClone(value) };
        } catch {
          return { ok: true as const, value: String(value) };
        }
      } catch (error) {
        const e = error as { name?: string; message?: string };
        return {
          ok: false as const,
          error: `${e?.name ?? "Error"}: ${e?.message ?? String(error)}`,
        };
      }
    });
    return { kind: "js", found: true, cases };
  });
}
