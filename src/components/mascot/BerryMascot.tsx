import { getCosmetic, type Loadout } from "@/lib/cosmetics/catalog";
import { cn } from "@/lib/cn";

export type MascotMood = "happy" | "excited" | "sleepy" | "worried";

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
  /** Unlocked cosmetics Nully is wearing (hat, eyewear, skin). Missing = none / default. */
  outfit?: Partial<Pick<Loadout, "hat" | "eyewear" | "skin">>;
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
 *   worried → a check failed (raised brows, wavy mouth, a sweat drop)
 */
const palettes = {
  happy: { body: "#5b5fd6", shine: "#8e92f0", crown: "#3a3c9e", leaf: "#3fbf6f" },
  excited: { body: "#6366f1", shine: "#a5a8ff", crown: "#3f41b0", leaf: "#34d17a" },
  sleepy: { body: "#9aa3c7", shine: "#c9cfe6", crown: "#6f7799", leaf: "#a9c9b4" },
  worried: { body: "#5b5fd6", shine: "#8e92f0", crown: "#3a3c9e", leaf: "#3fbf6f" },
} as const;

const INK = "#2b2340";

export function BerryMascot({
  mood = "happy",
  size = 96,
  animated = true,
  label,
  look = { x: 0, y: 0 },
  blinking = false,
  outfit,
  className,
}: BerryMascotProps) {
  // A skin replaces the colours, except when sleepy (Nully stays faded and grey then).
  const skin = outfit?.skin ? getCosmetic(outfit.skin)?.palette : undefined;
  const c = mood !== "sleepy" && skin ? skin : palettes[mood];
  // Dark skins get a light face so the eyes and smile stay visible.
  const face = (mood !== "sleepy" && skin?.face) || INK;
  const hat = outfit?.hat && outfit.hat !== "hat-none" ? outfit.hat : null;
  const eyewear = outfit?.eyewear && outfit.eyewear !== "eyewear-none" ? outfit.eyewear : null;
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
      {/* Leaf (hidden under hats) */}
      {!hat && (
        <>
          <path d="M52 24C56 10 70 4 82 8C78 20 66 28 52 24Z" fill={c.leaf} />
          <path
            d="M54 22C62 16 70 12 78 10"
            stroke="#ffffff"
            strokeOpacity="0.5"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}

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
      {!hat && (
        <path d="M50 22L55 30L64 29L58 36L61 44L50 39L39 44L42 36L36 29L45 30Z" fill={c.crown} />
      )}

      {/* Galaxy skin: a few twinkling stars on the body */}
      {outfit?.skin === "skin-galaxy" && mood !== "sleepy" && (
        <g fill="#ffffff">
          <circle cx="24" cy="66" r="1.4" opacity="0.9" />
          <circle cx="74" cy="56" r="1.1" opacity="0.8" />
          <circle cx="80" cy="92" r="1.5" opacity="0.7" />
          <circle cx="44" cy="104" r="1" opacity="0.8" />
          <circle cx="62" cy="44" r="0.9" opacity="0.7" />
        </g>
      )}

      {/* Cheeks */}
      <ellipse cx="30" cy="84" rx="6" ry="3.5" fill="#ff8fa3" opacity="0.75" />
      <ellipse cx="70" cy="84" rx="6" ry="3.5" fill="#ff8fa3" opacity="0.75" />

      {mood === "happy" && (
        <g>
          {blinking ? (
            <g stroke={face} strokeWidth="3" strokeLinecap="round">
              <path d="M33 72H43" />
              <path d="M57 72H67" />
            </g>
          ) : (
            <g transform={`translate(${dx} ${dy})`}>
              <circle cx="38" cy="72" r="5" fill={face} />
              <circle cx="62" cy="72" r="5" fill={face} />
              <circle cx="39.8" cy="70.2" r="1.7" fill="#fff" />
              <circle cx="63.8" cy="70.2" r="1.7" fill="#fff" />
            </g>
          )}
          <path
            d="M43 84Q50 91 57 84"
            stroke={face}
            strokeWidth="3"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}

      {mood === "excited" && (
        <g stroke={face} strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* ^ ^ eyes */}
          <path d="M32 75L38 68L44 75" />
          <path d="M56 75L62 68L68 75" />
          {/* big open smile */}
          <path d="M41 82Q50 97 59 82Z" fill={face} />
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
      {mood === "worried" && (
        <g>
          {/* Brows raised in the middle */}
          <g stroke={face} strokeWidth="2.6" fill="none" strokeLinecap="round">
            <path d="M31 63L43 58" />
            <path d="M57 58L69 63" />
          </g>
          <g transform={`translate(${dx} ${dy})`}>
            <circle cx="38" cy="72" r="4.5" fill={face} />
            <circle cx="62" cy="72" r="4.5" fill={face} />
            <circle cx="39.5" cy="70.5" r="1.5" fill="#fff" />
            <circle cx="63.5" cy="70.5" r="1.5" fill="#fff" />
          </g>
          {/* Wavy mouth */}
          <path
            d="M40 87Q43.3 83.5 46.7 87T53.3 87T60 87"
            stroke={face}
            strokeWidth="2.8"
            fill="none"
            strokeLinecap="round"
          />
          {/* Sweat drop */}
          <path
            d="M79 46Q85 55 82 58Q78 61 75.5 57Q74 54 79 46Z"
            fill="#9fdcff"
            stroke="#3ba7ff"
            strokeWidth="1.2"
          />
        </g>
      )}
      {eyewear && <Eyewear id={eyewear} />}
      {hat && <Hat id={hat} />}
    </svg>
  );
}

/** Glasses sit over the eyes at y≈72, x≈38 and x≈62. */
function Eyewear({ id }: { id: string }) {
  switch (id) {
    case "eyewear-round":
      return (
        <g stroke={INK} strokeWidth="2.5" fill="#ffffff" fillOpacity="0.18">
          <circle cx="38" cy="72" r="9.5" />
          <circle cx="62" cy="72" r="9.5" />
          <path d="M47.5 71Q50 68 52.5 71" fill="none" />
          <path d="M28.5 70L14 66M71.5 70L86 66" fill="none" strokeLinecap="round" />
        </g>
      );
    case "eyewear-shades":
      return (
        <g>
          <path d="M14 66L28 68M86 66L72 68" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="26" y="64" width="22" height="15" rx="6" fill={INK} />
          <rect x="52" y="64" width="22" height="15" rx="6" fill={INK} />
          <path d="M48 69H52" stroke={INK} strokeWidth="3" />
          <path
            d="M30 68L36 68M56 68L62 68"
            stroke="#ffffff"
            strokeOpacity="0.6"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      );
    case "eyewear-monocle":
      return (
        <g fill="none" stroke="#d99a06" strokeLinecap="round">
          <circle cx="62" cy="72" r="10" strokeWidth="3" fill="#ffffff" fillOpacity="0.2" />
          <path d="M70 79Q80 92 72 108" strokeWidth="1.6" strokeDasharray="2 2.5" />
        </g>
      );
    default:
      return null;
  }
}

/** Hats sit on the top of the head (the body circle's top edge is at y=28). */
function Hat({ id }: { id: string }) {
  switch (id) {
    case "hat-party":
      return (
        <g>
          <path d="M33 36L50 -6L67 36Z" fill="#ff7eb3" />
          <path d="M38 24L62 24M43 12L57 12" stroke="#ffc93c" strokeWidth="4" />
          <path
            d="M33 36L50 -6L67 36Z"
            fill="none"
            stroke="#d94f8a"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="-7" r="5" fill="#ffc93c" />
        </g>
      );
    case "hat-beanie":
      return (
        <g>
          <path d="M22 38Q24 4 50 4Q76 4 78 38Z" fill="#ff7a1a" />
          <path d="M36 10V36M50 6V36M64 10V36" stroke="#ef6407" strokeWidth="2" />
          <rect x="18" y="32" width="64" height="11" rx="5.5" fill="#c24a00" />
          <circle cx="50" cy="2" r="7" fill="#ffd29d" />
        </g>
      );
    case "hat-headphones":
      return (
        <g>
          <path
            d="M8 74Q8 14 50 14Q92 14 92 74"
            fill="none"
            stroke={INK}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <rect
            x="0"
            y="58"
            width="15"
            height="28"
            rx="7"
            fill="#ff6b6b"
            stroke={INK}
            strokeWidth="2.5"
          />
          <rect
            x="85"
            y="58"
            width="15"
            height="28"
            rx="7"
            fill="#ff6b6b"
            stroke={INK}
            strokeWidth="2.5"
          />
        </g>
      );
    case "hat-wizard":
      return (
        <g>
          <path d="M28 38L58 -16L72 38Z" fill="#6c3fc4" />
          <ellipse cx="50" cy="37" rx="36" ry="7" fill="#4b2a8a" />
          <path
            d="M53 14l1.6 3.4 3.7.4-2.8 2.5.8 3.7-3.3-1.9-3.3 1.9.8-3.7-2.8-2.5 3.7-.4z"
            fill="#ffc93c"
          />
          <circle cx="62" cy="26" r="1.8" fill="#ffc93c" />
          <circle cx="45" cy="28" r="1.3" fill="#ffe08a" />
        </g>
      );
    case "hat-crown":
      return (
        <g>
          <path
            d="M24 40L28 10L40 24L50 2L60 24L72 10L76 40Z"
            fill="#ffc93c"
            stroke="#b07a06"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="24"
            y="34"
            width="52"
            height="8"
            rx="3"
            fill="#f2b324"
            stroke="#b07a06"
            strokeWidth="2"
          />
          <circle cx="50" cy="26" r="4" fill="#ff6b6b" />
          <circle cx="36" cy="30" r="2.6" fill="#3ba7ff" />
          <circle cx="64" cy="30" r="2.6" fill="#3dd68c" />
        </g>
      );
    default:
      return null;
  }
}
