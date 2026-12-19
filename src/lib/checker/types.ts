import type { LocalizedText } from "@/lib/content/schema";

/*
 * The checker works in two halves:
 *  1. Inside the sandbox, "collectors" only gather FACTS (how many <h1>? what colour is it?
 *     what did add(2, 3) return?). They never decide pass/fail.
 *  2. In our app, the pure `evaluateChecks` compares those facts with the lesson's checks.
 * Keeping the judging out of the sandbox means all the rules are normal, tested TypeScript.
 */

/** What we observed for one HTML/CSS check. */
export type DomFact = {
  kind: "dom";
  /** How many elements matched the selector (−1 if the selector itself was invalid). */
  count: number;
  /** textContent of the first match. */
  text: string | null;
  /** The requested attribute of the first match. */
  attribute: string | null;
  /** The requested computed style of the first match. */
  style: string | null;
};

export type JsCaseFact = { ok: true; value: unknown } | { ok: false; error: string };

/** What happened when we called the learner's function with each test case. */
export type JsFact = {
  kind: "js";
  found: boolean;
  cases: JsCaseFact[];
};

export type Fact = DomFact | JsFact;

/** Why a check failed — the UI turns this into a translated sentence. */
export type FailureDetail =
  | { reason: "notFound"; name: string }
  | { reason: "threw"; call: string; error: string }
  | { reason: "wrongValue"; call: string; actual: string; expected: string };

export type CheckResult = {
  passed: boolean;
  message: LocalizedText;
  detail?: FailureDetail;
};

/** The outcome of pressing "Check answer". */
export type CheckOutcome =
  | { status: "passed" | "failed"; results: CheckResult[] }
  /** The learner's code didn't even run (e.g. a SyntaxError). */
  | { status: "codeError"; error: string }
  | { status: "timeout" }
  | { status: "error"; error: string };
