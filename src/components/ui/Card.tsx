import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** White card with a thick border and a solid "sticker" shadow. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "border-line rounded-3xl border-2 bg-white p-6 shadow-[0_6px_0_var(--color-line)]",
        className,
      )}
      {...props}
    />
  );
}
