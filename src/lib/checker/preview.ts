import type { Check, DomCheck, JsTestCheck, Section } from "@/lib/content/schema";
import { collectDomFacts, runJsCases } from "./collectors";
import { CHECKER_MESSAGE_SOURCE, JS_TIMEOUT_MS } from "./protocol";

/**
 * Builds the full HTML page shown in the preview <iframe> (passed as its `srcdoc`).
 *
 * Safety comes in layers:
 *  1. The iframe has `sandbox="allow-scripts"` (no `allow-same-origin`), so code inside it
 *     runs as a different, "null" origin: it can't read our page, cookies or login session.
 *  2. The Content-Security-Policy below blocks all network requests from the preview.
 *  3. JavaScript lessons run the learner's code in a Web Worker that is killed after
 *     2 seconds, so an infinite loop can't freeze the page.
 */
export type PreviewInput = {
  language: Section;
  /** What the learner typed. */
  code: string;
  /** Fixed HTML for CSS exercises. */
  html?: string;
  /** Texts shown in the JS console panel (already translated). */
  consoleText?: { empty: string; timeout: string };
  /** When set, the page also runs these checks and reports facts back to the app. */
  check?: { runId: string; checks: Check[] };
};

const CSP = [
  "default-src 'none'",
  "style-src 'unsafe-inline'",
  // blob: lets the JS runner start its Web Worker and load the learner's code into it.
  "script-src 'unsafe-inline' blob:",
  "worker-src blob:",
  "img-src data:",
  "font-src data:",
].join("; ");

/** Plain, readable defaults so the learner's first <h1> doesn't look like a 1995 web page. */
const BASE_STYLES = `
  body { font-family: system-ui, sans-serif; margin: 0; padding: 16px; color: #2b2340; line-height: 1.5; }
`;

const CONSOLE_STYLES = `
  body { background: #1f1a30; color: #f5f0ff; font-family: ui-monospace, monospace; font-size: 14px; }
  .line { padding: 4px 0; border-bottom: 1px solid #ffffff14; white-space: pre-wrap; }
  .warn { color: #ffd95e; } .error { color: #ff8fa3; }
  #console-empty { color: #ffffff80; }
`;

/** Stops text from closing our <script>/<style> tag early (e.g. typing "</script>"). */
export function escapeClosingTag(code: string, tag: "script" | "style"): string {
  return code.replace(new RegExp(`</(${tag})`, "gi"), "<\\/$1");
}

/** Safely puts any value into a script as a JS literal. */
const literal = (value: unknown) => JSON.stringify(value ?? null);

/** Wraps JS in a <script> tag that it can't break out of. */
const inlineScript = (js: string) => `<script>${escapeClosingTag(js, "script")}</script>`;

/** Message sender used by the checker scripts inside the iframe. */
function reportFunction(runId: string): string {
  return `const report = (payload) => parent.postMessage(
    Object.assign({ source: ${literal(CHECKER_MESSAGE_SOURCE)}, runId: ${literal(runId)} }, payload), "*");`;
}

/** HTML/CSS: runs after the page is built, collects facts, sends them to the app. */
function domCheckScript(runId: string, checks: DomCheck[]): string {
  return `(() => {
  ${reportFunction(runId)}
  try {
    report({ type: "facts", facts: (${collectDomFacts.toString()})(${literal(checks)}, document, window) });
  } catch (error) {
    report({ type: "error", error: String(error) });
  }
})();`;
}

/**
 * JS: an on-page console + a Web Worker that runs the learner's code.
 * The worker loads the code with importScripts(), so even a SyntaxError is caught.
 */
function jsRunnerScript(input: PreviewInput): string {
  const checks = (input.check?.checks ?? []).filter(
    (check): check is JsTestCheck => check.type === "jsTest",
  );
  const isCheck = Boolean(input.check);
  // Looks up each tested function by name inside the worker, e.g.
  // { add: typeof add === "function" ? add : undefined }
  // Names are validated by the lesson schema, so they're safe to put in code.
  const functionLookup = checks
    .map(({ functionName: n }) => `${n}: typeof ${n} === "function" ? ${n} : undefined`)
    .join(", ");

  const workerSource = `
const send = (message) => self.postMessage(message);
const format = (value) => {
  if (typeof value === "string") return value;
  try { return JSON.stringify(value) ?? String(value); } catch { return String(value); }
};
for (const kind of ["log", "info", "warn", "error"]) {
  console[kind] = (...args) => send({ type: "console", kind, text: args.map(format).join(" ") });
}
let loadError = null;
try {
  importScripts(USER_CODE_URL);
} catch (error) {
  // Chrome wraps the learner's error in "Failed to execute 'importScripts'…" — remove that noise.
  const text = String(error && error.message || error).replace(/^Failed to execute 'importScripts'[^:]*: /, "");
  loadError = error && error.name ? error.name + ": " + text : text;
  send({ type: "console", kind: "error", text: loadError });
}
${
  isCheck
    ? `send(loadError
  ? { type: "codeError", error: loadError }
  : { type: "facts", facts: (${runJsCases.toString()})(${literal(checks)}, (name) => ({ ${functionLookup} })[name]) });`
    : ""
}
send({ type: "done" });`;

  return `(() => {
  ${isCheck ? reportFunction(input.check!.runId) : "const report = () => {};"}
  const out = document.getElementById("console");
  const empty = document.getElementById("console-empty");
  empty.textContent = ${literal(input.consoleText?.empty ?? "")};
  const print = (kind, text) => {
    empty.remove();
    const line = document.createElement("div");
    line.className = "line " + kind;
    line.textContent = text;
    out.appendChild(line);
  };

  const toUrl = (source) => URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  const userCodeUrl = toUrl(${literal(input.code)});
  const worker = new Worker(toUrl("const USER_CODE_URL = " + JSON.stringify(userCodeUrl) + ";" + ${literal(workerSource)}));

  // If the code is still running after the limit, it's probably an infinite loop: stop it.
  const stuck = setTimeout(() => {
    worker.terminate();
    print("error", ${literal(input.consoleText?.timeout ?? "Timeout")});
    report({ type: "timeout" });
  }, ${JS_TIMEOUT_MS});

  worker.onmessage = ({ data }) => {
    if (data.type === "console") print(data.kind, data.text);
    else if (data.type === "facts" || data.type === "codeError") report(data);
    else if (data.type === "done") {
      clearTimeout(stuck);
      // Give setTimeout() callbacks in the learner's code a moment, then clean up.
      setTimeout(() => worker.terminate(), 1000);
    }
  };
  worker.onerror = (event) => {
    event.preventDefault();
    print("error", event.message);
  };
})();`;
}

export function buildPreviewDocument(input: PreviewInput): string {
  const { language, code, check } = input;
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
      body = `<div id="console"><div id="console-empty"></div></div>\n${inlineScript(jsRunnerScript(input))}`;
      break;
  }

  // HTML/CSS checks run last, after the learner's page (and any scripts in it) is built.
  if (check && language !== "js") {
    const domChecks = check.checks.filter((c): c is DomCheck => c.type !== "jsTest");
    body += `\n${inlineScript(domCheckScript(check.runId, domChecks))}`;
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
