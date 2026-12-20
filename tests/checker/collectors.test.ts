// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from "vitest";
import { collectDomFacts, runJsCases } from "@/lib/checker/collectors";
import type { DomCheck, JsTestCheck } from "@/lib/content/schema";

const message = { en: "m", es: "m", ru: "m", ka: "m" };

/** Rebuilds a function from its source text, the same way the preview injects it. */
const fromSource = <T>(fn: T): T => new Function(`return (${String(fn)})`)() as T;

const domChecks: DomCheck[] = [
  { type: "elementCount", selector: "li", count: 2, message },
  { type: "textEquals", selector: "h1", text: "Hi", ignoreCase: false, message },
  { type: "attributeEquals", selector: "a", attribute: "href", value: "/x", message },
  { type: "computedStyle", selector: "h1", property: "color", value: "red", message },
  { type: "elementExists", selector: "p[", message }, // invalid selector
];

beforeEach(() => {
  document.head.innerHTML = "<style>h1 { color: red; }</style>";
  document.body.innerHTML = '<h1>Hi</h1><ul><li>a</li><li>b</li></ul><a href="/x">x</a>';
});

describe.each([
  ["imported", collectDomFacts],
  ["rebuilt from source text", fromSource(collectDomFacts)],
])("collectDomFacts (%s)", (_, collect) => {
  it("records counts, text, attributes and styles", () => {
    const [count, text, attribute, style, invalid] = collect(domChecks, document, window);
    expect(count.count).toBe(2);
    expect(text.text).toBe("Hi");
    expect(attribute.attribute).toBe("/x");
    expect(style.style).toBe("red");
    expect(invalid.count).toBe(-1);
  });
});

const jsCheck: JsTestCheck = {
  type: "jsTest",
  functionName: "f",
  cases: [
    { args: [1], expected: 2 },
    { args: [2], expected: 4 },
  ],
  message,
};

describe.each([
  ["imported", runJsCases],
  ["rebuilt from source text", fromSource(runJsCases)],
])("runJsCases (%s)", (_, run) => {
  it("calls the function for each case", () => {
    const [fact] = run([jsCheck], () => (n: number) => n * 2);
    expect(fact).toEqual({
      kind: "js",
      found: true,
      cases: [
        { ok: true, value: 2 },
        { ok: true, value: 4 },
      ],
    });
  });

  it("reports a missing function", () => {
    expect(run([jsCheck], () => undefined)[0]).toEqual({ kind: "js", found: false, cases: [] });
  });

  it("catches errors, case by case", () => {
    const [fact] = run([jsCheck], () => (n: number) => {
      if (n === 2) throw new TypeError("bad");
      return n;
    });
    expect(fact.cases).toEqual([
      { ok: true, value: 1 },
      { ok: false, error: "TypeError: bad" },
    ]);
  });

  it("protects later cases from a function that changes its input", () => {
    const check: JsTestCheck = {
      ...jsCheck,
      cases: [
        { args: [[1]], expected: 1 },
        { args: [[1]], expected: 1 },
      ],
    };
    const [fact] = run([check], () => (list: number[]) => list.push(9));
    expect(fact.cases).toEqual([
      { ok: true, value: 2 },
      { ok: true, value: 2 },
    ]);
  });

  it("turns values that can't be sent (like functions) into text", () => {
    const [fact] = run([jsCheck], () => () => () => 1);
    expect(fact.cases[0]).toMatchObject({ ok: true, value: expect.stringContaining("=>") });
  });
});
