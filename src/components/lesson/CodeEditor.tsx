"use client";

import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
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

type CodeEditorProps = {
  language: Section;
  value: string;
  onChange: (value: string) => void;
  label: string;
};

export function CodeEditor({ language, value, onChange, label }: CodeEditorProps) {
  // Re-create extensions only when the language changes, not on every render.
  const extensions = useMemo(
    () => [
      languageExtensions[language](),
      appTheme,
      EditorView.lineWrapping,
      // CodeMirror's editable area is a contenteditable div; give it a name for screen readers.
      EditorView.contentAttributes.of({ "aria-label": label }),
    ],
    [language, label],
  );

  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      extensions={extensions}
      minHeight="220px"
      maxHeight="420px"
      basicSetup={{ foldGutter: false, highlightActiveLine: true, autocompletion: true }}
    />
  );
}
