import type { Section } from "@/lib/content/schema";

/**
 * Colours and a little code "icon" for each course section, used across the UI.
 * Class names are written out in full so Tailwind can find them.
 */
export const sectionStyles: Record<
  Section,
  {
    glyph: string;
    card: string;
    icon: string;
    text: string;
    /**
     * A lesson bubble on the learning path: solid colour with a chunky 3D edge. The edge is
     * an INSET shadow, so the outline stays a perfect circle instead of an egg.
     */
    node: string;
    /** The glow ring around the current lesson's bubble. */
    ring: string;
    /** The unit banner at the top of each section of the path. */
    banner: string;
  }
> = {
  html: {
    glyph: "</>",
    card: "border-html shadow-[0_6px_0_var(--color-html-dark)]",
    icon: "bg-html text-white",
    text: "text-html-deep",
    node: "bg-html text-white shadow-[inset_0_-7px_0_var(--color-html-dark)]",
    ring: "bg-html-light",
    banner: "bg-html-dark text-white shadow-[0_6px_0_var(--color-html-deep)]",
  },
  css: {
    glyph: "{ }",
    card: "border-css shadow-[0_6px_0_var(--color-css-dark)]",
    icon: "bg-css text-white",
    text: "text-css-deep",
    node: "bg-css text-white shadow-[inset_0_-7px_0_var(--color-css-dark)]",
    ring: "bg-css-light",
    banner: "bg-css-dark text-white shadow-[0_6px_0_var(--color-css-deep)]",
  },
  js: {
    glyph: "( )=>",
    card: "border-js shadow-[0_6px_0_var(--color-js-dark)]",
    icon: "bg-js text-ink",
    text: "text-sun-700",
    node: "bg-js text-ink shadow-[inset_0_-7px_0_var(--color-js-dark)]",
    ring: "bg-js-light",
    banner: "bg-js text-ink shadow-[0_6px_0_var(--color-js-dark)]",
  },
};
