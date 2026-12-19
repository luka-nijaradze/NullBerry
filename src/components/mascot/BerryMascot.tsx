import { cn } from "@/lib/cn";

export type MascotMood = "happy" | "excited" | "sleepy";

type BerryMascotProps = {
  mood?: MascotMood;
  /** Width in pixels (height scales with it). */
  size?: number;
  /** Gentle bounce animation. Turn off where many berries appear at once. */
  animated?: boolean;
  /** If set, screen readers announce it; otherwise the mascot is decorative. */
  label?: string;
  /** Where the happy eyes look, from -1 to 1 on each axis (used to follow the mouse). */
  look?: { x: number; y: number };
  /** Eyes closed for a moment (happy mood only). */
  blinking?: boolean;
  className?: string;
};

/** How far (in SVG units) the pupils can move when looking around. */
const LOOK_RANGE = 3;

/*
 * "Nully", the blueberry mascot of Nullberry. Drawn as an inline SVG so it's sharp at any size,
 * weighs almost nothing, and can change mood with props:
 *   happy   → default
 *   excited → lesson passed / level up
 *   sleepy  → streak is 0 (faded, eyes closed)
 */
const palettes = {
  happy: { body: "#5b5fd6", shine: "#8e92f0", crown: "#3a3c9e", leaf: "#3fbf6f" },
  excited: { body: "#6366f1", shine: "#a5a8ff", crown: "#3f41b0", leaf: "#34d17a" },
  sleepy: { body: "#9aa3c7", shine: "#c9cfe6", crown: "#6f7799", leaf: "#a9c9b4" },
} as const;

const INK = "#2b2340";

export function BerryMascot({
  mood = "happy",
  size = 96,
  animated = true,
  label,
  look = { x: 0, y: 0 },
  blinking = false,
  className,
}: BerryMascotProps) {
  const c = palettes[mood];
  const dx = look.x * LOOK_RANGE;
  const dy = look.y * LOOK_RANGE;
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
      {/* Leaf */}
      <path d="M52 24C56 10 70 4 82 8C78 20 66 28 52 24Z" fill={c.leaf} />
      <path
        d="M54 22C62 16 70 12 78 10"
        stroke="#ffffff"
        strokeOpacity="0.5"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />

      {/* Body */}
      <circle cx="50" cy="72" r="44" fill={c.body} />
      {/* Shine */}
      <ellipse
        cx="30"
        cy="50"
        rx="10"
        ry="6"
        fill={c.shine}
        opacity="0.8"
        transform="rotate(-35 30 50)"
      />

      {/* Crown (the little star on top of a blueberry) */}
      <path d="M50 22L55 30L64 29L58 36L61 44L50 39L39 44L42 36L36 29L45 30Z" fill={c.crown} />

      {/* Cheeks */}
      <ellipse cx="30" cy="84" rx="6" ry="3.5" fill="#ff8fa3" opacity="0.75" />
      <ellipse cx="70" cy="84" rx="6" ry="3.5" fill="#ff8fa3" opacity="0.75" />

      {mood === "happy" && (
        <g>
          {blinking ? (
            <g stroke={INK} strokeWidth="3" strokeLinecap="round">
              <path d="M33 72H43" />
              <path d="M57 72H67" />
            </g>
          ) : (
            <g transform={`translate(${dx} ${dy})`}>
              <circle cx="38" cy="72" r="5" fill={INK} />
              <circle cx="62" cy="72" r="5" fill={INK} />
              <circle cx="39.8" cy="70.2" r="1.7" fill="#fff" />
              <circle cx="63.8" cy="70.2" r="1.7" fill="#fff" />
            </g>
          )}
          <path
            d="M43 84Q50 91 57 84"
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
          <path d="M32 75L38 68L44 75" />
          <path d="M56 75L62 68L68 75" />
          {/* big open smile */}
          <path d="M41 82Q50 97 59 82Z" fill={INK} />
        </g>
      )}

      {mood === "sleepy" && (
        <g stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M32 73Q38 78 44 73" />
          <path d="M56 73Q62 78 68 73" />
          <path d="M46 86H54" />
          {/* z z */}
          <path d="M80 36H88L80 46H88" strokeWidth="2.5" />
          <path d="M92 20H98L92 28H98" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}
