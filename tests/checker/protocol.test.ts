import { describe, expect, it } from "vitest";
import { parseCheckerMessage, toOutcome } from "@/lib/checker/protocol";
import type { Check } from "@/lib/content/schema";

const msg = (data: object) => ({ source: "nullberry-checker", runId: "run-1", ...data });

describe("parseCheckerMessage", () => {
  it("accepts messages for the current run", () => {
    expect(parseCheckerMessage(msg({ type: "timeout" }), "run-1")).toEqual({ type: "timeout" });
    expect(parseCheckerMessage(msg({ type: "facts", facts: [] }), "run-1")).toEqual({
      type: "facts",
      facts: [],
    });
  });

  it("ignores old runs, other senders and junk", () => {
    expect(parseCheckerMessage(msg({ type: "timeout" }), "run-2")).toBeNull();
    expect(parseCheckerMessage({ type: "timeout", runId: "run-1" }, "run-1")).toBeNull();
    expect(parseCheckerMessage("hello", "run-1")).toBeNull();
    expect(parseCheckerMessage(null, "run-1")).toBeNull();
    expect(parseCheckerMessage(msg({ type: "facts", facts: "nope" }), "run-1")).toBeNull();
    expect(parseCheckerMessage(msg({ type: "unknown" }), "run-1")).toBeNull();
  });
});

describe("toOutcome", () => {
  const checks: Check[] = [
    { type: "elementExists", selector: "h1", message: { en: "m", es: "m", ru: "m", ka: "m" } },
  ];

  it("evaluates facts", () => {
    const outcome = toOutcome(checks, {
      type: "facts",
      facts: [{ kind: "dom", count: 1, text: "x", attribute: null, style: null }],
    });
    expect(outcome.status).toBe("passed");
  });

  it("passes code errors and timeouts through", () => {
    expect(toOutcome(checks, { type: "codeError", error: "SyntaxError: x" })).toEqual({
      status: "codeError",
      error: "SyntaxError: x",
    });
    expect(toOutcome(checks, { type: "timeout" })).toEqual({ status: "timeout" });
  });
});
