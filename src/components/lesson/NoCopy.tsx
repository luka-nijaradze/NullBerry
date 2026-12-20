"use client";

import { cn } from "@/lib/cn";

const block = (event: React.SyntheticEvent) => event.preventDefault();

/**
 * Lesson text that can't be selected, copied or dragged out, so learners type the code
 * themselves instead of pasting the example. (Not a security boundary: anyone determined can
 * still read the page source. It just removes the shortcut that skips the learning.)
 */
export function NoCopy({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("select-none", className)} onCopy={block} onCut={block} onDragStart={block}>
      {children}
    </div>
  );
}
