import { BerryMascot } from "@/components/mascot/BerryMascot";
import { cn } from "@/lib/cn";
import { getCosmetic, type Loadout } from "@/lib/cosmetics/catalog";

type ProfileAvatarProps = {
  loadout: Pick<Loadout, "hat" | "eyewear" | "skin" | "frame">;
  /** Diameter of the inner circle in pixels. */
  size?: number;
  className?: string;
};

/**
 * The learner's avatar: their dressed-up Nully inside a circle, with the equipped frame as a
 * ring around it. Hats are allowed to poke out over the frame — it looks better that way.
 */
export function ProfileAvatar({ loadout, size = 96, className }: ProfileAvatarProps) {
  const frame = getCosmetic(loadout.frame);
  const isLegend = loadout.frame === "frame-legend";
  return (
    <div
      className={cn(
        "shrink-0 rounded-full p-1.5",
        isLegend && "shadow-[0_0_18px_#f2b32499]",
        className,
      )}
      style={{ background: frame?.background ?? "#e9e3f5" }}
    >
      <div
        className="relative flex items-end justify-center rounded-full bg-white"
        style={{ width: size, height: size }}
      >
        <BerryMascot
          size={size * 0.7}
          animated={false}
          outfit={loadout}
          className="relative -bottom-[2%]"
        />
      </div>
    </div>
  );
}
