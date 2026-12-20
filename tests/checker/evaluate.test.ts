import { describe, expect, it } from "vitest";
import { deepEqual, evaluateChecks, formatValue } from "@/lib/checker/evaluate";
import type { DomFact, JsFact } from "@/lib/checker/types";
import type { Check } from "@/lib/content/schema";

const message = { en: "msg", es: "msg", ru: "msg", ka: "msg" };
const dom = (fact: Partial<DomFact>): DomFact => ({
  kind: "dom",
  count: 1,
  text: null,
  attribute: null,
  style: null,
  ...fact,
});

const statusOf = (check: Check, fact: DomFact | JsFact) => evaluateChecks([check], [fact]).status;

describe("evaluateChecks — HTML/CSS", () => {
  it("elementExists passes only when something matched", () => {
    const check: Check = { type: "elementExists", selector: "h1", message };
    expect(statusOf(check, dom({ count: 2 }))).toBe("passed");
    expect(statusOf(check, dom({ count: 0 }))).toBe("failed");
  });

  it("elementCount needs the exact number", () => {
    const check: Check = { type: "elementCount", selector: "li", count: 3, message };
    expect(statusOf(check, dom({ count: 3 }))).toBe("passed");
    expect(statusOf(check, dom({ count: 4 }))).toBe("failed");
  });

  it("textEquals ignores extra whitespace, and case only when asked", () => {
    const strict: Check = {
      type: "textEquals",
      selector: "h1",
      text: "Hello, world!",
      ignoreCase: false,
      message,
    };
    expect(statusOf(strict, dom({ text: "  Hello,\n   world! " }))).toBe("passed");
    expect(statusOf(strict, dom({ text: "hello, world!" }))).toBe("failed");
    expect(statusOf({ ...strict, ignoreCase: true }, dom({ text: "hello, world!" }))).toBe(
      "passed",
    );
  });

  it("attributeEquals compares exactly", () => {
    const check: Check = {
      type: "attributeEquals",
      selector: "a",
      attribute: "href",
      value: "https://x.dev",
      message,
    };
    expect(statusOf(check, dom({ attribute: "https://x.dev" }))).toBe("passed");
    expect(statusOf(check, dom({ attribute: null }))).toBe("failed");
  });

  it("computedStyle accepts any way of writing the same colour", () => {
    const check: Check = {
      type: "computedStyle",
      selector: "h1",
      property: "color",
      value: "rgb(255, 0, 0)",
      message,
    };
    expect(statusOf(check, dom({ style: "red" }))).toBe("passed");
    expect(statusOf(check, dom({ style: "#f00" }))).toBe("passed");
    expect(statusOf(check, dom({ style: "blue" }))).toBe("failed");
  });
});

describe("evaluateChecks — JavaScript", () => {
  const check: Check = {
    type: "jsTest",
    functionName: "add",
    cases: [
      { args: [2, 3], expected: 5 },
      { args: [-1, 1], expected: 0 },
    ],
    message,
  };
  const js = (cases: JsFact["cases"], found = true): JsFact => ({ kind: "js", found, cases });

  it("passes when every case returns the expected value", () => {
    const fact = js([
      { ok: true, value: 5 },
      { ok: true, value: 0 },
    ]);
    expect(evaluateChecks([check], [fact])).toEqual({
      status: "passed",
      results: [{ passed: true, message }],
    });
  });

  it("explains a missing function", () => {
    const outcome = evaluateChecks([check], [js([], false)]);
    expect(outcome).toMatchObject({
      status: "failed",
      results: [{ detail: { reason: "notFound", name: "add" } }],
    });
  });

  it("shows the first wrong call, with the inputs", () => {
    const outcome = evaluateChecks(
      [check],
      [
        js([
          { ok: true, value: 5 },
          { ok: true, value: "-11" },
        ]),
      ],
    );
    expect(outcome).toMatchObject({
      results: [
        { detail: { reason: "wrongValue", call: "add(-1, 1)", actual: '"-11"', expected: "0" } },
      ],
    });
  });

  it("reports errors thrown by the learner's code", () => {
    const outcome = evaluateChecks([check], [js([{ ok: false, error: "TypeError: boom" }])]);
    expect(outcome).toMatchObject({
      results: [{ detail: { reason: "threw", call: "add(2, 3)", error: "TypeError: boom" } }],
    });
  });
});

describe("evaluateChecks — safety", () => {
  it("returns an error if the number of facts doesn't match", () => {
    expect(evaluateChecks([], [dom({})]).status).toBe("error");
  });
});

describe("deepEqual", () => {
  it("compares structure, not identity", () => {
    expect(deepEqual([1, { a: [2] }], [1, { a: [2] }])).toBe(true);
    expect(deepEqual([1, 2], [2, 1])).toBe(false);
    expect(deepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(deepEqual([], {})).toBe(false);
    expect(deepEqual(NaN, NaN)).toBe(true);
    expect(deepEqual(5, "5")).toBe(false);
  });
});

describe("formatValue", () => {
  it("shows values like code", () => {
    expect(formatValue("hi")).toBe('"hi"');
    expect(formatValue(undefined)).toBe("undefined");
    expect(formatValue(NaN)).toBe("NaN");
    expect(formatValue([1, 2])).toBe("[1,2]");
  });
});
