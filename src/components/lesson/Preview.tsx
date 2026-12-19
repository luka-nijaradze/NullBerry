"use client";

import { useMemo } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { buildPreviewDocument, type PreviewInput } from "@/lib/checker/preview";

/**
 * Live preview of the learner's code inside a sandboxed iframe.
 * sandbox="allow-scripts" WITHOUT "allow-same-origin": scripts run, but in an isolated
 * "null" origin, so they can't touch this page, its cookies or the user's session.
 */
export function Preview({ title, ...input }: PreviewInput & { title: string }) {
  const debouncedCode = useDebouncedValue(input.code, 300);

  const srcDoc = useMemo(
    () => buildPreviewDocument({ ...input, code: debouncedCode }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `code` is used via debouncedCode on purpose
    [input.language, input.html, input.consoleEmptyText, debouncedCode],
  );

  return (
    <iframe
      title={title}
      srcDoc={srcDoc}
      sandbox="allow-scripts"
      className="h-64 w-full bg-white lg:h-72"
    />
  );
}
