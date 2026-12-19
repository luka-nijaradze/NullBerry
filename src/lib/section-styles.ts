import type { Section } from "@/lib/content/schema";

/** Colours and a little code "icon" for each course section, used across the UI. */
export const sectionStyles: Record<
  Section,
  { glyph: string; card: string; icon: string; text: string }
> = {
  html: {
    glyph: "</>",
    card: "border-html shadow-[0_6px_0_var(--color-html-dark)]",
    icon: "bg-html text-white",
    text: "text-html-dark",
  },
  css: {
    glyph: "{ }",
    card: "border-css shadow-[0_6px_0_var(--color-css-dark)]",
    icon: "bg-css text-white",
    text: "text-css-dark",
  },
  js: {
    glyph: "( )=>",
    card: "border-js shadow-[0_6px_0_var(--color-js-dark)]",
    icon: "bg-js text-ink",
    text: "text-js-dark",
  },
};
