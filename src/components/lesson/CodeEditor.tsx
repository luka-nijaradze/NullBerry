"use client";

import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import type { Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import CodeMirror from "@uiw/react-codemirror";
import { useMemo } from "react";
import type { Section } from "@/lib/content/schema";

const languageExtensions = { html, css, js: javascript } as const;

/** Makes CodeMirror match the app: our mono font, bigger text, cream gutter. */
const appTheme = EditorView.theme({
  "&": { fontSize: "15px", backgroundColor: "#ffffff" },
  ".cm-content": { fontFamily: "var(--font-mono)", padding: "12px 0" },
  ".cm-gutters": { backgroundColor: "#fff8ee", border: "none", color: "#b5a990" },
  ".cm-activeLine": { backgroundColor: "#ff7a1a0d" },
  ".cm-activeLineGutter": { backgroundColor: "#ffe8d6" },
  "&.cm-focused": { outline: "none" },
});

/** Clipboard text compared loosely: line endings and outer whitespace don't matter. */
const normalize = (text: string) => text.replace(/\r\n?/g, "\n").trim();

/** What a copy or cut in the editor puts on the clipboard (whole lines when nothing is selected). */
function copiedText(view: EditorView): string {
  const { state } = view;
  const ranges = state.selection.ranges;
  if (ranges.every((r) => r.empty)) {
    return ranges.map((r) => state.doc.lineAt(r.head).text).join("\n");
  }
  return ranges.map((r) => state.sliceDoc(r.from, r.to)).join("\n");
}

type CodeEditorProps = {
  language: Section;
  value: string;
  onChange: (value: string) => void;
  label: string;
  /** Called when text from outside the editor was pasted or dropped in (and refused). */
  onBlockedPaste?: () => void;
};

/**
 * Lessons are for typing: code pasted or dropped in from elsewhere (the explanation, another
 * site) is refused and `onBlocked` is called. Moving your own code around inside the editor
 * (copy/cut then paste, or drag) still works.
 */
function pasteGuard(onBlocked?: () => void): Extension {
  // What the learner copied or cut inside this editor, and whether a drag started inside it.
  const ownClipboard = new Set<string>();
  let draggingInside = false;
  const remember = (view: EditorView) => {
    const text = normalize(copiedText(view));
    if (text) ownClipboard.add(text);
    return false; // let CodeMirror do the actual copy / cut
  };
  const refuse = (event: Event) => {
    event.preventDefault();
    onBlocked?.();
    return true;
  };
  return EditorView.domEventHandlers({
    copy: (_event, view) => remember(view),
    cut: (_event, view) => remember(view),
    paste: (event) => {
      const text = normalize(event.clipboardData?.getData("text/plain") ?? "");
      if (!text || ownClipboard.has(text)) return false;
      return refuse(event);
    },
    dragstart: () => {
      draggingInside = true;
      return false;
    },
    dragend: () => {
      draggingInside = false;
      return false;
    },
    drop: (event) => {
      if (draggingInside) return false;
      return refuse(event);
    },
  });
}

export function CodeEditor({ language, value, onChange, label, onBlockedPaste }: CodeEditorProps) {
  // Re-create extensions only when these change, not on every render
  // (so pass a stable onBlockedPaste, e.g. from useCallback).
  const extensions = useMemo(
    () => [
      languageExtensions[language](),
      appTheme,
      EditorView.lineWrapping,
      // CodeMirror's editable area is a contenteditable div; give it a name for screen readers.
      EditorView.contentAttributes.of({ "aria-label": label }),
      pasteGuard(onBlockedPaste),
    ],
    [language, label, onBlockedPaste],
  );

  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      extensions={extensions}
      // Same height before CodeMirror loads, so the page below does not jump.
      className="min-h-[220px]"
      minHeight="220px"
      maxHeight="420px"
      basicSetup={{ foldGutter: false, highlightActiveLine: true, autocompletion: true }}
    />
  );
}
