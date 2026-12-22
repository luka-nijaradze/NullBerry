import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      // Our own --animate-* tokens (globals.css), so e.g. "animate-pop" can replace "animate-wiggle".
      animate: [
        "flicker",
        "float",
        "float-slow",
        "pop",
        "wiggle",
        "spin-slow",
        "boing",
        "confetti",
        "rise",
        "burst",
      ],
    },
  },
});

/**
 * Joins class names, skipping false/null/undefined: cn("a", isOn && "b") → "a b".
 * When two Tailwind classes set the same thing, the LAST one wins: cn("p-6", "p-3") → "p-3".
 * (Plain CSS would pick by stylesheet order, so a component's `className` could lose silently.)
 */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return twMerge(classes);
}
