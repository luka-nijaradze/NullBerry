import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const tones = {
  flame: "bg-flame-100 text-flame-700",
  sun: "bg-sun-100 text-sun-600",
  leaf: "bg-leaf-light text-leaf-dark",
  html: "bg-html-light text-html-dark",
  css: "bg-css-light text-css-dark",
  js: "bg-js-light text-js-dark",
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
