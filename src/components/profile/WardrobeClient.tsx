"use client";

import { useLocale, useTranslations } from "next-intl";
import { useOptimistic, useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { localize } from "@/lib/content/schema";
import {
  CHARACTER_SLOTS,
  getCosmeticsBySlot,
  isUnlocked,
  PROFILE_SLOTS,
  type Loadout,
  type Slot,
} from "@/lib/cosmetics/catalog";
import { equipCosmetic } from "@/lib/progress/actions";
import { playSound } from "@/lib/sound/player";
import { CosmeticThumb } from "./CosmeticThumb";
import { ProfileCard } from "./ProfileCard";

type WardrobeClientProps = {
  displayName: string;
  level: number;
  initialLoadout: Loadout;
};

/**
 * Live preview + item grid. Clicking an unlocked item shows it at once (optimistic update)
 * while the server saves it; the server re-checks the level, so locked items can't be forced.
 */
export function WardrobeClient({ displayName, level, initialLoadout }: WardrobeClientProps) {
  const t = useTranslations("Wardrobe");
  const locale = useLocale();
  const [loadout, setOptimisticLoadout] = useOptimistic(
    initialLoadout,
    (current: Loadout, change: { slot: Slot; itemId: string }) => ({
      ...current,
      [change.slot]: change.itemId,
    }),
  );
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function equip(slot: Slot, itemId: string) {
    if (loadout[slot] === itemId) return;
    setError(null);
    startTransition(async () => {
      setOptimisticLoadout({ slot, itemId });
      const formData = new FormData();
      formData.set("slot", slot);
      formData.set("itemId", itemId);
      const result = await equipCosmetic(formData);
      if (result.ok) playSound("success");
      else setError(t(`errors.${result.reason}`));
    });
  }

  function renderSlot(slot: Slot) {
    return (
      <section key={slot} className="flex flex-col gap-3">
        <h3 className="text-lg font-black">{t(`slots.${slot}`)}</h3>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {getCosmeticsBySlot(slot).map((item) => {
            const unlocked = isUnlocked(item, level);
            const equipped = loadout[slot] === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  disabled={!unlocked}
                  aria-pressed={equipped}
                  onClick={() => equip(slot, item.id)}
                  className={cn(
                    "flex w-full flex-col items-center gap-2 rounded-2xl border-2 bg-white p-3 text-center transition",
                    equipped
                      ? "border-leaf bg-leaf-light shadow-[0_4px_0_var(--color-leaf-dark)]"
                      : "border-line shadow-[0_4px_0_var(--color-line)]",
                    unlocked
                      ? "cursor-pointer hover:-translate-y-0.5"
                      : "bg-cream cursor-not-allowed",
                  )}
                >
                  <CosmeticThumb item={item} locale={locale} dimmed={!unlocked} />
                  <span className="text-sm font-bold">{localize(item.name, locale)}</span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-xs font-extrabold",
                      equipped
                        ? "bg-leaf text-white"
                        : unlocked
                          ? "text-ink-soft"
                          : "bg-ink/10 text-ink-soft",
                    )}
                  >
                    {equipped
                      ? `✓ ${t("equipped")}`
                      : unlocked
                        ? t("equip")
                        : `🔒 ${t("unlocksAt", { level: item.level })}`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="lg:sticky lg:top-20 lg:z-10">
        <ProfileCard
          displayName={displayName}
          loadout={loadout}
          locale={locale}
          levelLabel={t("level", { level })}
          className={cn(isPending && "opacity-90")}
        />
      </div>

      <div aria-live="polite">
        {error && (
          <p className="border-berry bg-berry-light rounded-2xl border-2 p-3 font-bold">{error}</p>
        )}
      </div>

      <div className="flex flex-col gap-6">
        <h2 className="text-2xl font-black">🫐 {t("characterTitle")}</h2>
        {CHARACTER_SLOTS.map(renderSlot)}
      </div>
      <div className="flex flex-col gap-6">
        <h2 className="text-2xl font-black">🪪 {t("profileTitle")}</h2>
        {PROFILE_SLOTS.map(renderSlot)}
      </div>
    </div>
  );
}
