"use client";

import { useEffect, useMemo, useRef } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { buildPreviewDocument, type PreviewInput } from "@/lib/checker/preview";
import { parseCheckerMessage, type CheckerPayload } from "@/lib/checker/protocol";

type PreviewProps = PreviewInput & {
  title: string;
  /** Called with the checker's report when `check` is set. */
  onCheckerMessage?: (runId: string, payload: CheckerPayload) => void;
};

/**
 * Live preview of the learner's code inside a sandboxed iframe.
 * sandbox="allow-scripts" WITHOUT "allow-same-origin": scripts run, but in an isolated
 * "null" origin, so they can't touch this page, its cookies or the user's session.
 */
export function Preview({
  title,
  onCheckerMessage,
  language,
  code,
  html,
  consoleText,
  check,
}: PreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const debouncedCode = useDebouncedValue(code, 300);
  // While typing we wait for a pause; a check uses the code exactly as it is right now.
  const codeToRun = check ? code : debouncedCode;

  const srcDoc = useMemo(
    () => buildPreviewDocument({ language, code: codeToRun, html, consoleText, check }),
    [language, codeToRun, html, consoleText, check],
  );

  // Listen for the checker's report from inside the iframe.
  useEffect(() => {
    if (!check || !onCheckerMessage) return;
    const onMessage = (event: MessageEvent) => {
      // Only trust messages from OUR iframe, for THIS run.
      if (event.source !== iframeRef.current?.contentWindow) return;
      const payload = parseCheckerMessage(event.data, check.runId);
      if (payload) onCheckerMessage(check.runId, payload);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [check, onCheckerMessage]);

  return (
    <iframe
      ref={iframeRef}
      title={title}
      srcDoc={srcDoc}
      sandbox="allow-scripts"
      className="h-64 w-full bg-white lg:h-72"
    />
  );
}
