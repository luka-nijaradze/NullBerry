import { cn } from "@/lib/cn";

/*
 * The "chunky" 3D button: a solid darker shadow underneath acts as the button's edge.
 * On press, the button moves down by the shadow's height and the shadow disappears,
 * so it feels like a real key being pushed.
 *
 * Kept as a function (not only a component) so links can look like buttons too:
 *   <Link className={buttonStyles({ variant: "primary" })}>…</Link>
 */
const variants = {
  primary: "bg-flame-600 text-white shadow-[0_5px_0_var(--color-flame-700)] hover:brightness-105",
  secondary:
    "bg-white text-ink border-2 border-line shadow-[0_5px_0_var(--color-line)] hover:bg-flame-100",
  success: "bg-leaf text-ink shadow-[0_5px_0_var(--color-leaf-dark)] hover:brightness-105",
  ghost: "text-ink-soft hover:bg-ink/5 hover:text-ink",
} as const;

const sizes = {
  sm: "min-h-9 px-3 py-1 text-sm rounded-xl",
  md: "min-h-12 px-5 py-2 text-base rounded-2xl",
  lg: "min-h-14 px-7 py-2 text-lg rounded-2xl",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;

export function buttonStyles({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; fullWidth?: boolean; className?: string } = {}) {
  return cn(
    "inline-flex select-none items-center justify-center gap-2 text-center font-extrabold tracking-wide",
    // Springy feel: the slight overshoot curve makes buttons "bounce" into place.
    "transition duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
    "hover:-translate-y-0.5 hover:scale-[1.03]",
    "active:translate-y-[5px] active:scale-[0.97] active:shadow-none",
    "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-css",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    fullWidth && "w-full",
    className,
  );
}
