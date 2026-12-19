import type { Section } from "@/lib/content/schema";

/**
 * Builds the full HTML page shown in the preview <iframe> (passed as its `srcdoc`).
 *
 * Safety comes in two layers:
 *  1. The iframe has `sandbox="allow-scripts"` (no `allow-same-origin`), so code inside it
 *     runs as a different, "null" origin: it can't read our page, cookies or login session.
 *  2. The Content-Security-Policy below blocks all network requests from the preview,
 *     so learner code can't load or send anything — it only sees what's on the page.
 */
export type PreviewInput = {
  language: Section;
  /** What the learner typed. */
  code: string;
  /** Fixed HTML for CSS exercises. */
  html?: string;
  /** Text shown in the JS console panel before anything is logged. */
  consoleEmptyText?: string;
};

const CSP = [
  "default-src 'none'",
  "style-src 'unsafe-inline'",
  "script-src 'unsafe-inline'",
  "img-src data:",
  "font-src data:",
].join("; ");

/** Plain, readable defaults so the learner's first <h1> doesn't look like a 1995 web page. */
const BASE_STYLES = `
  body { font-family: system-ui, sans-serif; margin: 0; padding: 16px; color: #2b2340; line-height: 1.5; }
`;

/** Stops learner code from closing our <script>/<style> tag early (e.g. typing "</script>"). */
export function escapeClosingTag(code: string, tag: "script" | "style"): string {
  return code.replace(new RegExp(`</(${tag})`, "gi"), "<\\/$1");
}

/**
 * For JS lessons: a tiny console that prints console.log() calls and errors on the page,
 * so learners see output without opening DevTools.
 */
function consoleScript(emptyText: string): string {
  return `
(() => {
  const out = document.getElementById("console");
  const empty = document.getElementById("console-empty");
  const format = (value) => {
    if (typeof value === "string") return value;
    try { return JSON.stringify(value); } catch { return String(value); }
  };
  const print = (kind, args) => {
    empty.remove();
    const line = document.createElement("div");
    line.className = "line " + kind;
    line.textContent = args.map(format).join(" ");
    out.appendChild(line);
  };
  for (const kind of ["log", "info", "warn", "error"]) {
    const original = console[kind];
    console[kind] = (...args) => { print(kind, args); original.apply(console, args); };
  }
  window.addEventListener("error", (event) => print("error", [String(event.message)]));
  empty.textContent = ${JSON.stringify(emptyText)};
})();`;
}

const CONSOLE_STYLES = `
  body { background: #1f1a30; color: #f5f0ff; font-family: ui-monospace, monospace; font-size: 14px; }
  .line { padding: 4px 0; border-bottom: 1px solid #ffffff14; white-space: pre-wrap; }
  .warn { color: #ffd95e; } .error { color: #ff8fa3; }
  #console-empty { color: #ffffff80; }
`;

export function buildPreviewDocument(input: PreviewInput): string {
  const { language, code } = input;
  let head = `<style>${BASE_STYLES}</style>`;
  let body: string;

  switch (language) {
    case "html":
      body = code;
      break;
    case "css":
      head += `<style>${escapeClosingTag(code, "style")}</style>`;
      body = input.html ?? "";
      break;
    case "js":
      head += `<style>${CONSOLE_STYLES}</style>`;
      body = `<div id="console"><div id="console-empty"></div></div>
<script>${consoleScript(input.consoleEmptyText ?? "")}</script>
<script>${escapeClosingTag(code, "script")}</script>`;
      break;
  }

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
${head}
</head>
<body>
${body}
</body>
</html>`;
}
