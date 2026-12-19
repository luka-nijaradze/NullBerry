"use client";

import { useState, type CSSProperties } from "react";

const COLORS = ["#ff7eb3", "#3ba7ff", "#ffc93c", "#3dd68c", "#ff7a1a", "#6366f1"];

type Piece = { x: number; y: number; r: number; color: string; round: boolean; delay: number };

function makePieces(count: number): Piece[] {
  return Array.from({ length: count }, (_, i) => {
    // Spread pieces all around, mostly upwards, at random distances.
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
    const distance = 80 + Math.random() * 140;
    return {
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance - 60,
      r: (Math.random() - 0.5) * 720,
      color: COLORS[i % COLORS.length],
      round: Math.random() > 0.5,
      delay: Math.random() * 0.12,
    };
  });
}

/**
 * A one-off burst of confetti from the middle of its parent (which needs `position: relative`).
 * Pure CSS animation: each piece gets its own end position through CSS variables.
 * Hidden from screen readers; with "reduce motion" on, the global rule makes it vanish at once.
 */
export function Confetti({ count = 36 }: { count?: number }) {
  // Random positions are generated once, when the burst appears.
  const [pieces] = useState(() => makePieces(count));
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-visible">
      {pieces.map((piece, i) => (
        <span
          key={i}
          className="animate-confetti absolute top-1/2 left-1/2 h-2.5 w-2.5"
          style={
            {
              "--x": `${piece.x}px`,
              "--y": `${piece.y}px`,
              "--r": `${piece.r}deg`,
              backgroundColor: piece.color,
              borderRadius: piece.round ? "9999px" : "2px",
              animationDelay: `${piece.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
