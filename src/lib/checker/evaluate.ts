import type { Check, DomCheck, JsTestCheck } from "@/lib/content/schema";
import { normalizeCssValue } from "./color";
import type { CheckOutcome, CheckResult, DomFact, Fact, JsFact } from "./types";

/** Collapses runs of whitespace, so "Hello,\n   world!" equals "Hello, world!". */
export function normalizeText(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** Structural equality for test results: numbers, strings, arrays, plain objects, NaN. */
export function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  return keysA.every((key) =>
    deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]),
  );
}

/** How a value is shown in feedback: strings in quotes, like in code. */
export function formatValue(value: unknown): string {
  if (value === undefined) return "undefined";
  if (typeof value === "number" && Number.isNaN(value)) return "NaN";
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

function evaluateDomCheck(check: DomCheck, fact: DomFact): boolean {
  switch (check.type) {
    case "elementExists":
      return fact.count > 0;
    case "elementCount":
      return fact.count === check.count;
    case "textEquals": {
      if (fact.text === null) return false;
      const actual = normalizeText(fact.text);
      const expected = normalizeText(check.text);
      return check.ignoreCase
        ? actual.toLowerCase() === expected.toLowerCase()
        : actual === expected;
    }
    case "attributeEquals":
      return fact.attribute === check.value;
    case "computedStyle":
      return (
        fact.style !== null && normalizeCssValue(fact.style) === normalizeCssValue(check.value)
      );
  }
}

function evaluateJsCheck(check: JsTestCheck, fact: JsFact): CheckResult {
  const { message } = check;
  if (!fact.found) {
    return { passed: false, message, detail: { reason: "notFound", name: check.functionName } };
  }
  for (const [i, testCase] of check.cases.entries()) {
    const call = `${check.functionName}(${testCase.args.map(formatValue).join(", ")})`;
    const result = fact.cases[i];
    if (!result) return { passed: false, message };
    if (!result.ok) {
      return { passed: false, message, detail: { reason: "threw", call, error: result.error } };
    }
    if (!deepEqual(result.value, testCase.expected)) {
      return {
        passed: false,
        message,
        detail: {
          reason: "wrongValue",
          call,
          actual: formatValue(result.value),
          expected: formatValue(testCase.expected),
        },
      };
    }
  }
  return { passed: true, message };
}

/** Judges each check against the fact collected for it (same order). Pure and synchronous. */
export function evaluateChecks(checks: Check[], facts: Fact[]): CheckOutcome {
  if (facts.length !== checks.length) {
    return { status: "error", error: "Checker returned the wrong number of results" };
  }

  const results = checks.map((check, i): CheckResult => {
    const fact = facts[i];
    if (check.type === "jsTest") {
      return fact.kind === "js"
        ? evaluateJsCheck(check, fact)
        : { passed: false, message: check.message };
    }
    return {
      passed: fact.kind === "dom" && evaluateDomCheck(check, fact),
      message: check.message,
    };
  });

  return { status: results.every((r) => r.passed) ? "passed" : "failed", results };
}
