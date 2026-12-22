import Markdown, { type Components } from "react-markdown";

/*
 * Renders lesson text written in Markdown. Each Markdown element is mapped to our own
 * styled element. react-markdown never uses dangerouslySetInnerHTML, and raw HTML in the
 * Markdown is shown as text — so lesson content can't inject scripts into the page.
 */
const components: Components = {
  h2: (props) => <h2 className="mt-2 mb-3 text-2xl font-black" {...props} />,
  h3: (props) => <h3 className="mt-5 mb-2 text-xl font-black" {...props} />,
  p: (props) => <p className="my-3 leading-relaxed" {...props} />,
  ul: (props) => <ul className="my-3 flex list-disc flex-col gap-1.5 pl-6" {...props} />,
  ol: (props) => <ol className="my-3 flex list-decimal flex-col gap-1.5 pl-6" {...props} />,
  strong: (props) => <strong className="text-flame-700 font-extrabold" {...props} />,
  // "> Tip: …" callouts in lessons.
  blockquote: (props) => (
    <blockquote
      className="border-flame-300 bg-flame-100/60 my-4 rounded-r-2xl border-l-4 px-4 py-1"
      {...props}
    />
  ),
  a: (props) => <a className="text-css-dark font-bold underline" {...props} />,
  pre: (props) => (
    <pre
      className="bg-ink text-sun-100 my-4 overflow-x-auto rounded-2xl p-4 font-mono text-sm leading-relaxed"
      {...props}
    />
  ),
  // Inline `code`. Inside <pre> blocks, the [pre_&]: rules reset it so the block style wins.
  code: (props) => (
    <code
      className="bg-flame-100 text-flame-700 rounded-md px-1.5 py-0.5 font-mono text-[0.9em] [pre_&]:bg-transparent [pre_&]:p-0 [pre_&]:text-inherit"
      {...props}
    />
  ),
};

export function LessonMarkdown({ children }: { children: string }) {
  // Its own block, so margins between elements collapse even inside a flex parent.
  return (
    <div className="[&>:first-child]:mt-0 [&>:last-child]:mb-0">
      <Markdown components={components}>{children}</Markdown>
    </div>
  );
}
