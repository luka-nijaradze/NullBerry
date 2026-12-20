"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A number that counts up (or down) to `target` when it changes, e.g. XP after a passed lesson.
 * The first value shows at once. With "reduce motion" on, every change shows at once too.
 */
export function useCountUp(target: number, durationMs = 900): number {
  const [shown, setShown] = useState(target);
  const from = useRef(target);

  useEffect(() => {
    const start = from.current;
    from.current = target;
    if (start === target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const began = performance.now();
    const tick = (now: number) => {
      // Reduced motion: jump straight to the end on the first frame.
      const t = reduce ? 1 : Math.min(1, (now - began) / durationMs);
      const eased = 1 - (1 - t) ** 3; // ease-out: fast first, settles gently
      setShown(Math.round(start + (target - start) * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return shown;
}
