import { describe, expect, it } from "vitest";
import { buildPreviewDocument, escapeClosingTag } from "@/lib/checker/preview";
import type { Check } from "@/lib/content/schema";

const message = { en: "m", es: "m", ru: "m", ka: "m" };
const h1Check: Check = { type: "elementExists", selector: "h1", message };
const jsCheck: Check = {
  type: "jsTest",
  functionName: "add",
  cases: [{ args: [1, 2], expected: 3 }],
  message,
};

describe("buildPreviewDocument", () => {
  it("puts HTML code in the body", () => {
    const doc = buildPreviewDocument({ language: "html", code: "<h1>Hi</h1>" });
    expect(doc).toMatch(/<body>\s*<h1>Hi<\/h1>/);
  });

  it("applies CSS code to the exercise's fixed HTML", () => {
    const doc = buildPreviewDocument({
      language: "css",
      code: "h1 { color: red; }",
      html: "<h1>Styled</h1>",
    });
    expect(doc).toContain("<style>h1 { color: red; }</style>");
    expect(doc).toMatch(/<body>\s*<h1>Styled<\/h1>/);
  });

  it("blocks network requests with a Content-Security-Policy", () => {
    for (const language of ["html", "css", "js"] as const) {
      const doc = buildPreviewDocument({ language, code: "" });
      expect(doc, language).toContain("default-src 'none'");
    }
  });

  it("runs JS in a Web Worker, passing the code as a string (not inline)", () => {
    const doc = buildPreviewDocument({ language: "js", code: 'console.log("hi")' });
    expect(doc).toContain("new Worker(");
    expect(doc).toContain(JSON.stringify('console.log("hi")'));
  });

  it("can't be broken out of by typing a closing script tag", () => {
    const doc = buildPreviewDocument({ language: "js", code: 'let s = "</script><h1>x";' });
    expect(doc).not.toMatch(/<\/script><h1>x/);
  });

  it("only adds the checker when asked to", () => {
    const live = buildPreviewDocument({ language: "html", code: "<h1>Hi</h1>" });
    const checked = buildPreviewDocument({
      language: "html",
      code: "<h1>Hi</h1>",
      check: { runId: "run-123", checks: [h1Check] },
    });
    expect(live).not.toContain("nullberry-checker");
    expect(checked).toContain("nullberry-checker");
    expect(checked).toContain('"run-123"');
  });

  it("puts the HTML checker after the learner's code", () => {
    const doc = buildPreviewDocument({
      language: "html",
      code: "<h1>Hi</h1>",
      check: { runId: "r", checks: [h1Check] },
    });
    expect(doc.indexOf("<h1>Hi</h1>")).toBeLessThan(doc.indexOf("nullberry-checker"));
  });

  it("looks up tested JS functions by name inside the worker", () => {
    const doc = buildPreviewDocument({
      language: "js",
      code: "function add(a, b) { return a + b; }",
      check: { runId: "r", checks: [jsCheck] },
    });
    expect(doc).toContain('add: typeof add === \\"function\\" ? add : undefined');
  });
});

describe("escapeClosingTag", () => {
  it("escapes any capitalisation", () => {
    expect(escapeClosingTag("</STYLE>", "style")).toBe("<\\/STYLE>");
  });

  it("leaves other tags alone", () => {
    expect(escapeClosingTag("</div>", "style")).toBe("</div>");
  });
});
