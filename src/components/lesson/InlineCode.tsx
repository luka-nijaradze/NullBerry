import { Fragment } from "react";

/** Renders `backtick` parts of a short message as <code>, e.g. "The `h1` should be red." */
export function InlineCode({ text }: { text: string }) {
  return text.split("`").map((part, i) =>
    i % 2 === 1 ? (
      <code key={i} className="bg-ink/10 rounded-md px-1.5 py-0.5 font-mono text-[0.9em]">
        {part}
      </code>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
