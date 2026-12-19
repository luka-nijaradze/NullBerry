import { cn } from "@/lib/cn";

export type MascotMood = "happy" | "excited" | "sleepy";

type FlameMascotProps = {
  mood?: MascotMood;
  /** Width in pixels (height scales with it). */
  size?: number;
  /** Gentle flicker animation. Turn off where many flames appear at once. */
  animated?: boolean;
  /** If set, screen readers announce it; otherwise the mascot is decorative. */
  label?: string;
  className?: string;
};

/*
 * "Sparky", the CodeStreak flame. Drawn as an inline SVG so it's sharp at any size,
 * weighs almost nothing, and can change mood with props:
 *   happy   → default
 *   excited → lesson passed / level up
 *   sleepy  → streak is 0 (grey-blue, eyes closed)
 */
const palettes = {
  happy: { outer: "#ff7a1a", inner: "#ffc93c" },
  excited: { outer: "#ff5c3a", inner: "#ffd95e" },
  sleepy: { outer: "#9aa3c7", inner: "#d6dbef" },
} as const;

const INK = "#2b2340";

export function FlameMascot({
  mood = "happy",
  size = 96,
  animated = true,
  label,
  className,
}: FlameMascotProps) {
  const colors = palettes[mood];
  return (
    <svg
      viewBox="0 0 100 120"
      width={size}
      height={size * 1.2}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        "origin-bottom overflow-visible",
        animated && mood !== "sleepy" && "animate-flicker",
        className,
      )}
    >
      {/* Body */}
      <path
        d="M50 4C62 24 90 40 88 74C86 100 68 116 50 116C32 116 14 100 12 74C10 52 26 40 34 22C38 34 42 40 48 42C46 28 46 16 50 4Z"
        fill={colors.outer}
      />
      {/* Inner glow */}
      <path
        d="M50 46C59 60 72 70 70 90C68 104 59 111 50 111C41 111 32 104 30 90C29 76 41 66 50 46Z"
        fill={colors.inner}
      />

      {/* Cheeks */}
      <ellipse cx="35" cy="95" rx="5" ry="3" fill="#ff8fa3" opacity="0.7" />
      <ellipse cx="65" cy="95" rx="5" ry="3" fill="#ff8fa3" opacity="0.7" />

      {mood === "happy" && (
        <g>
          <circle cx="41" cy="85" r="4.5" fill={INK} />
          <circle cx="59" cy="85" r="4.5" fill={INK} />
          <circle cx="42.5" cy="83.5" r="1.5" fill="#fff" />
          <circle cx="60.5" cy="83.5" r="1.5" fill="#fff" />
          <path
            d="M44 95Q50 101 56 95"
            stroke={INK}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}

      {mood === "excited" && (
        <g stroke={INK} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* ^ ^ eyes */}
          <path d="M36 87L41 81L46 87" />
          <path d="M54 87L59 81L64 87" />
          {/* big open smile */}
          <path d="M42 93Q50 106 58 93Z" fill={INK} />
        </g>
      )}

      {mood === "sleepy" && (
        <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M36 86Q41 90 46 86" />
          <path d="M54 86Q59 90 64 86" />
          <path d="M46 97H54" />
          {/* z z */}
          <path d="M74 30H82L74 40H82" strokeWidth="2.5" />
          <path d="M86 14H92L86 22H92" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
