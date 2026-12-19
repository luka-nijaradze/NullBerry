"use client";

import { useEffect } from "react";
import { playSound } from "@/lib/sound/player";

/**
 * One listener for the whole page: every button or link press plays a "click".
 * (Simpler than adding sound to each button.) Elements with data-sound="none"
 * play their own sound instead.
 */
export function SoundEffects() {
  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (event.button !== 0) return;
      const target = (event.target as Element | null)?.closest(
        'button, a[href], [role="button"], summary',
      );
      if (!target || target.closest('[data-sound="none"]')) return;
      if (target instanceof HTMLButtonElement && target.disabled) return;
      playSound("click");
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, []);
  return null;
}
