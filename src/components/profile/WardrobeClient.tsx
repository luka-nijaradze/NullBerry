"use client";

import { useLocale, useTranslations } from "next-intl";
import { useOptimistic, useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { localize } from "@/lib/content/schema";
import {
  CHARACTER_SLOTS,
  getCosmeticsBySlot,
  isOwned,
  isUnlocked,
  priceOf,
  PROFILE_SLOTS,
  type Cosmetic,
  type Loadout,
  type Slot,
} from "@/lib/cosmetics/catalog";
import { buyCosmetic, equipCosmetic } from "@/lib/progress/actions";
import { playSound } from "@/lib/sound/player";
import { CosmeticThumb } from "./CosmeticThumb";
import { ProfileCard } from "./ProfileCard";

type WardrobeClientProps = {
  displayName: string;
  level: number;
  coins: number;
  /** Ids of the items the learner bought. */
  ownedIds: string[];
  initialLoadout: Loadout;
};

type Shop = { loadout: Loadout; coins: number; owned: ReadonlySet<string> };
type ShopChange =
  { type: "equip"; item: Cosmetic } | { type: "buy"; item: Cosmetic; price: number };

/**
 * Live preview + the shop. Levels put items in the shop, coins buy them, owned items can be
 * equipped. Every click shows its result at once (optimistic update) while the server saves it;
 * the server re-checks level, price and ownership, so nothing can be forced from the browser.
 */
export function WardrobeClient({
  displayName,
  level,
  coins,
  ownedIds,
  initialLoadout,
}: WardrobeClientProps) {
  const t = useTranslations("Wardrobe");
  const tCoins = useTranslations("Coins");
  const locale = useLocale();
  const [shop, applyOptimistic] = useOptimistic(
    { loadout: initialLoadout, coins, owned: new Set(ownedIds) } satisfies Shop,
    (current: Shop, change: ShopChange): Shop => {
      const loadout = { ...current.loadout, [change.item.slot]: change.item.id };
      if (change.type === "equip") return { ...current, loadout };
      return {
        loadout,
        coins: current.coins - change.price,
        owned: new Set([...current.owned, change.item.id]),
      };
    },
  );
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function equip(item: Cosmetic) {
    if (shop.loadout[item.slot] === item.id) return;
    setError(null);
    startTransition(async () => {
      applyOptimistic({ type: "equip", item });
      const formData = new FormData();
      formData.set("slot", item.slot);
      formData.set("itemId", item.id);
      const result = await equipCosmetic(formData);
      if (result.ok) playSound("success");
      else setError(t(`errors.${result.reason}`));
    });
  }

  /** Buys the item and puts it on straight away. */
  function buy(item: Cosmetic) {
    setError(null);
    startTransition(async () => {
      applyOptimistic({ type: "buy", item, price: priceOf(item) });
      const formData = new FormData();
      formData.set("itemId", item.id);
      const result = await buyCosmetic(formData);
      if (result.ok) playSound("levelUp");
      else setError(t(`errors.${result.reason}`));
    });
  }

  function renderItem(item: Cosmetic) {
    const unlocked = isUnlocked(item, level);
    const owned = isOwned(item, shop.owned);
    const equipped = shop.loadout[item.slot] === item.id;
    const price = priceOf(item);
    const affordable = shop.coins >= price;
    const canClick = unlocked && (owned || affordable) && !equipped;

    let badge: React.ReactNode;
    let badgeClass: string;
    if (equipped) {
      badge = `✓ ${t("equipped")}`;
      badgeClass = "bg-leaf-deep text-white";
    } else if (!unlocked) {
      badge = `🔒 ${t("unlocksAt", { level: item.level })}`;
      badgeClass = "bg-ink/10 text-ink-soft";
    } else if (owned) {
      badge = t("equip");
      badgeClass = "text-ink-soft";
    } else if (affordable) {
      badge = t("buy", { price });
      badgeClass = "border-sun-400 bg-sun-100 text-sun-700 border";
    } else {
      badge = t("needMore", { price });
      badgeClass = "bg-ink/10 text-ink-soft";
    }

    return (
      <li key={item.id}>
        <button
          type="button"
          disabled={!canClick && !equipped}
          aria-pressed={owned ? equipped : undefined}
          onClick={() => (owned ? equip(item) : buy(item))}
          className={cn(
            "flex w-full flex-col items-center gap-2 rounded-2xl border-2 bg-white p-3 text-center transition",
            equipped
              ? "border-leaf bg-leaf-light shadow-[0_4px_0_var(--color-leaf-dark)]"
              : "border-line shadow-[0_4px_0_var(--color-line)]",
            canClick && "cursor-pointer hover:-translate-y-0.5",
            !unlocked && "bg-cream cursor-not-allowed",
            unlocked && !owned && !affordable && "cursor-not-allowed",
          )}
        >
          <CosmeticThumb item={item} locale={locale} dimmed={!unlocked} />
          <span className="text-sm font-bold">{localize(item.name, locale)}</span>
          <span className={cn("rounded-full px-2 py-0.5 text-xs font-extrabold", badgeClass)}>
            {badge}
          </span>
        </button>
      </li>
    );
  }

  function renderSlot(slot: Slot) {
    return (
      <section key={slot} className="flex flex-col gap-3">
        <h3 className="text-lg font-black">{t(`slots.${slot}`)}</h3>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {getCosmeticsBySlot(slot).map(renderItem)}
        </ul>
      </section>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
      {/* The preview and coins stay beside the shop while scrolling on wide screens. */}
      <div className="flex flex-col gap-4 lg:sticky lg:top-24">
        <ProfileCard
          stackedOnLarge
          displayName={displayName}
          loadout={shop.loadout}
          locale={locale}
          levelLabel={t("level", { level })}
          className={cn(isPending && "opacity-90")}
        />
        <div className="border-sun-400 bg-sun-100 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border-2 px-4 py-2">
          <span className="text-xl font-black tabular-nums">
            🪙 {tCoins("balance", { coins: shop.coins })}
          </span>
          <span className="text-ink-soft text-sm font-bold">{t("coinsHint")}</span>
        </div>
        <div aria-live="polite">
          {error && (
            <p className="border-berry bg-berry-light rounded-2xl border-2 p-3 font-bold">
              {error}
            </p>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-10">
        <div className="flex flex-col gap-6">
          <h2 className="text-2xl font-black">🫐 {t("characterTitle")}</h2>
          {CHARACTER_SLOTS.map(renderSlot)}
        </div>
        <div className="flex flex-col gap-6">
          <h2 className="text-2xl font-black">🪪 {t("profileTitle")}</h2>
          {PROFILE_SLOTS.map(renderSlot)}
        </div>
      </div>
    </div>
  );
}
