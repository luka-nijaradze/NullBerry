"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { buttonStyles } from "@/components/ui";
import {
  isSoundEnabled,
  playSound,
  setSoundEnabled,
  subscribeToSoundSetting,
} from "@/lib/sound/player";

/** 🔊 / 🔇 button in the header. The choice is saved in the browser. */
export function SoundToggle() {
  const t = useTranslations("Sound");
  // The server can't know the setting, so it renders "on"; the browser then shows the real one.
  const enabled = useSyncExternalStore(subscribeToSoundSetting, isSoundEnabled, () => true);

  function toggle() {
    setSoundEnabled(!enabled);
    if (!enabled) playSound("toggle");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? t("turnOff") : t("turnOn")}
      title={enabled ? t("turnOff") : t("turnOn")}
      data-sound="none"
      className={buttonStyles({
        variant: "secondary",
        size: "sm",
        // The edge is an inset shadow, like the path bubbles, so the button stays a circle.
        className:
          "h-9 w-9 shrink-0 rounded-full px-0 shadow-[inset_0_-3px_0_var(--color-line)] active:translate-y-0.5",
      })}
    >
      <SpeakerIcon muted={!enabled} />
    </button>
  );
}

/** A drawn icon (emoji look different, and sometimes grey, on each system). */
function SpeakerIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="shrink-0"
      width="20"
      height="20"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 9h3l5-4v14l-5-4H4Z" fill="currentColor" />
      {muted ? (
        <path d="M16 9l5 6M21 9l-5 6" />
      ) : (
        <>
          <path d="M16 9a4 4 0 0 1 0 6" />
          <path d="M18.5 6.5a7.5 7.5 0 0 1 0 11" />
        </>
      )}
    </svg>
  );
}
