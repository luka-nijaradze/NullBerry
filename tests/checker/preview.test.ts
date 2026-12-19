import { describe, expect, it } from "vitest";
import { buildPreviewDocument, escapeClosingTag } from "@/lib/checker/preview";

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

  it("runs JS after the console is set up, so early console.log calls are shown", () => {
    const doc = buildPreviewDocument({ language: "js", code: 'console.log("hi")' });
    expect(doc.indexOf("console[kind] =")).toBeLessThan(doc.indexOf('console.log("hi")'));
  });

  it("blocks network requests with a Content-Security-Policy", () => {
    for (const language of ["html", "css", "js"] as const) {
      const doc = buildPreviewDocument({ language, code: "" });
      expect(doc, language).toContain("default-src 'none'");
    }
  });

  it("can't be broken out of by typing a closing script tag", () => {
    const doc = buildPreviewDocument({ language: "js", code: 'let s = "</script><h1>x";' });
    expect(doc).not.toContain('"</script><h1>');
    expect(doc).toContain('"<\\/script><h1>');
  });

  it("safely embeds the console placeholder text", () => {
    const doc = buildPreviewDocument({ language: "js", code: "", consoleEmptyText: 'Say "hi"' });
    expect(doc).toContain('"Say \\"hi\\""');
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
