import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const tones = {
  flame: "bg-flame-100 text-flame-700",
  sun: "bg-sun-100 text-sun-700",
  leaf: "bg-leaf-light text-leaf-deep",
  html: "bg-html-light text-html-deep",
  css: "bg-css-light text-css-deep",
  js: "bg-js-light text-sun-700",
} as const;

export function Badge({
  tone = "flame",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-sm font-extrabold whitespace-nowrap",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
