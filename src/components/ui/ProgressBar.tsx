import { cn } from "@/lib/cn";

const fills = {
  sun: "bg-sun-400",
  flame: "bg-flame-500",
  leaf: "bg-leaf",
} as const;

type ProgressBarProps = {
  /** 0 to 1 */
  value: number;
  /** Read out by screen readers, e.g. "XP to level 3". */
  label: string;
  tone?: keyof typeof fills;
  className?: string;
};

/** Thick, rounded bar with a shine on top — used for XP and lesson progress. */
export function ProgressBar({ value, label, tone = "sun", className }: ProgressBarProps) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className={cn("bg-ink/10 h-5 w-full overflow-hidden rounded-full", className)}
    >
      <div
        className={cn("relative h-full rounded-full transition-[width] duration-700", fills[tone])}
        style={{ width: `${percent}%` }}
      >
        {/* the shiny highlight */}
        <span className="absolute inset-x-2 top-1 h-1.5 rounded-full bg-white/40" />
      </div>
    </div>
  );
}
