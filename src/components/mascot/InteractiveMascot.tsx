"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { playSound } from "@/lib/sound/player";
import { BerryMascot } from "./BerryMascot";

type InteractiveMascotProps = {
  size?: number;
  /** Accessible name of the button, e.g. "Poke Nully!" */
  label: string;
};

const BLINK_EVERY_MS = 3800;
const BLINK_LENGTH_MS = 150;
const EXCITED_FOR_MS = 900;

/**
 * Nully, alive: the eyes follow the mouse, it blinks now and then,
 * and clicking it makes it jump with a "boing".
 */
export function InteractiveMascot({ size = 150, label }: InteractiveMascotProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blinking, setBlinking] = useState(false);
  const [poked, setPoked] = useState(0); // changes on every poke → restarts the animation

  // Eyes follow the pointer anywhere on the page (at most once per animation frame).
  useEffect(() => {
    let frame = 0;
    function handleMove(event: PointerEvent) {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = ref.current?.getBoundingClientRect();
        if (!box) return;
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height / 2);
        const distance = Math.hypot(dx, dy) || 1;
        // Direction of the pointer, shortened when it's close to Nully.
        const strength = Math.min(distance / 200, 1);
        setLook({ x: (dx / distance) * strength, y: (dy / distance) * strength });
      });
    }
    window.addEventListener("pointermove", handleMove);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Blink every few seconds.
  useEffect(() => {
    let closeTimer: ReturnType<typeof setTimeout>;
    const interval = setInterval(() => {
      setBlinking(true);
      closeTimer = setTimeout(() => setBlinking(false), BLINK_LENGTH_MS);
    }, BLINK_EVERY_MS);
    return () => {
      clearInterval(interval);
      clearTimeout(closeTimer);
    };
  }, []);

  // After a poke, go back to the normal happy face.
  useEffect(() => {
    if (!poked) return;
    const timer = setTimeout(() => setPoked(0), EXCITED_FOR_MS);
    return () => clearTimeout(timer);
  }, [poked]);

  function poke() {
    playSound("boing");
    setPoked((n) => n + 1);
  }

  return (
    <button
      ref={ref}
      type="button"
      onClick={poke}
      aria-label={label}
      data-sound="none"
      className="focus-visible:outline-css cursor-pointer rounded-full focus-visible:outline-3 focus-visible:outline-offset-4"
    >
      <span
        key={poked}
        className={cn("block origin-bottom", poked ? "animate-boing" : "animate-float")}
      >
        <BerryMascot
          mood={poked ? "excited" : "happy"}
          size={size}
          look={look}
          blinking={blinking}
          animated={false}
        />
      </span>
    </button>
  );
}
