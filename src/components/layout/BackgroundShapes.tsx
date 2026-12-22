import { cn } from "@/lib/cn";

/*
 * Big, bold decorative shapes behind every page (berries, code "stickers", a star, a squiggle).
 * Pure decoration: fixed behind the content, ignored by screen readers and the mouse.
 * They hug the edges of the screen so they don't sit behind text. The page content is up to
 * 1024px wide (max-w-5xl), so the side margins are 0 below lg, 128px at xl and 256px at 2xl:
 * each shape is sized and placed so its visible part fits the margin at the sizes it shows.
 * Below xl only the two corner shapes show, small and mostly tucked behind the header/edge.
 */
export function BackgroundShapes() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Big pink berry blob, top left */}
      <Shape
        className="-top-28 -left-28 w-48 rotate-12 2xl:-top-16 2xl:-left-20 2xl:w-72"
        motion="animate-float-slow"
      >
        <svg viewBox="0 0 200 200">
          <path
            d="M100 18c34 0 74 22 80 62s-14 92-62 102S20 166 18 114 52 18 100 18Z"
            fill="#ff7eb3"
          />
          <circle cx="70" cy="70" r="9" fill="#fff" opacity="0.6" />
        </svg>
      </Shape>

      {/* Blue { } sticker, top right */}
      <Shape
        className="top-24 -right-12 hidden w-44 -rotate-12 xl:block"
        motion="animate-float [animation-delay:-1s]"
      >
        <svg viewBox="0 0 160 120">
          <rect x="8" y="14" width="144" height="98" rx="26" fill="#1a7ed4" />
          <rect x="8" y="6" width="144" height="98" rx="26" fill="#3ba7ff" />
          <text
            x="80"
            y="74"
            textAnchor="middle"
            fontSize="52"
            fontWeight="900"
            fill="#fff"
            fontFamily="monospace"
          >
            {"{ }"}
          </text>
        </svg>
      </Shape>

      {/* Orange </> circle, bottom right */}
      <Shape
        className="-right-20 -bottom-20 hidden w-40 rotate-6 sm:block 2xl:-right-10 2xl:-bottom-10 2xl:w-60"
        motion="animate-float-slow [animation-delay:-3s]"
      >
        <svg viewBox="0 0 160 160">
          <circle cx="80" cy="86" r="72" fill="#c24a00" />
          <circle cx="80" cy="78" r="72" fill="#ff7a1a" />
          <text
            x="80"
            y="96"
            textAnchor="middle"
            fontSize="50"
            fontWeight="900"
            fill="#fff"
            fontFamily="monospace"
          >
            {"</>"}
          </text>
        </svg>
      </Shape>

      {/* Yellow star, bottom left */}
      <Shape
        className="bottom-16 -left-8 hidden w-40 -rotate-12 xl:block"
        motion="animate-spin-slow"
      >
        <svg viewBox="0 0 100 100">
          <path
            d="M50 4l13 29 32 3-24 21 7 31-28-16-28 16 7-31L5 36l32-3Z"
            fill="#ffc93c"
            stroke="#d99e00"
            strokeWidth="4"
            strokeLinejoin="round"
          />
        </svg>
      </Shape>

      {/* Green squiggle, middle right */}
      <Shape
        className="top-1/2 right-2 hidden w-28 xl:block"
        motion="animate-float [animation-delay:-2s]"
      >
        <svg viewBox="0 0 120 40">
          <path
            d="M6 20c12-16 24-16 36 0s24 16 36 0 24-16 36 0"
            fill="none"
            stroke="#3dd68c"
            strokeWidth="10"
            strokeLinecap="round"
          />
        </svg>
      </Shape>

      {/* Purple ring, middle left */}
      <Shape
        className="top-[42%] left-8 hidden w-24 xl:block"
        motion="animate-float-slow [animation-delay:-4s]"
      >
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="34" fill="none" stroke="#6366f1" strokeWidth="16" />
        </svg>
      </Shape>

      {/* Little blueberries */}
      <Blueberry className="top-[30%] left-[4%] hidden w-14 xl:block" />
      <Blueberry className="top-[70%] right-[5%] hidden w-16 rotate-12 xl:block" />
      <Blueberry className="top-[58%] left-[5%] hidden w-10 -rotate-12 xl:block" />
    </div>
  );
}

/** The outer div places and rotates the shape; the inner one animates it (so they don't clash). */
function Shape({
  className,
  motion,
  children,
}: {
  className: string;
  motion?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("absolute", className)}>
      <div className={motion}>{children}</div>
    </div>
  );
}

function Blueberry({ className }: { className: string }) {
  return (
    <Shape className={className} motion="animate-float [animation-delay:-1.5s]">
      <svg viewBox="0 0 60 64">
        <path d="M32 10c3-7 11-10 18-8-2 7-10 11-18 8Z" fill="#3fbf6f" />
        <circle cx="30" cy="38" r="24" fill="#5b5fd6" />
        <path d="M30 14l3 5 6-1-4 5 2 5-7-3-7 3 2-5-4-5 6 1Z" fill="#3a3c9e" />
        <ellipse cx="20" cy="30" rx="5" ry="3" fill="#8e92f0" transform="rotate(-35 20 30)" />
      </svg>
    </Shape>
  );
}
