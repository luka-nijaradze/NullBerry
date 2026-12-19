// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";
import { isSoundEnabled, setSoundEnabled, subscribeToSoundSetting } from "@/lib/sound/player";
import { SOUNDS } from "@/lib/sound/sounds";

describe("sound effects", () => {
  it("are short, gentle and audible", () => {
    for (const [name, tones] of Object.entries(SOUNDS)) {
      expect(tones.length, name).toBeGreaterThan(0);
      for (const tone of tones) {
        expect(tone.volume, name).toBeGreaterThan(0);
        expect(tone.volume, name).toBeLessThanOrEqual(0.2);
        expect(tone.freq, name).toBeGreaterThanOrEqual(100);
        expect(tone.freq, name).toBeLessThanOrEqual(2000);
        expect(tone.at + tone.duration, `${name} total length`).toBeLessThanOrEqual(0.7);
      }
    }
  });
});

describe("sound setting", () => {
  it("is on by default, can be turned off, and is remembered", () => {
    localStorage.clear();
    expect(isSoundEnabled()).toBe(true);
    setSoundEnabled(false);
    expect(isSoundEnabled()).toBe(false);
    expect(localStorage.getItem("nullberry:sound")).toBe("off");
    setSoundEnabled(true);
    expect(isSoundEnabled()).toBe(true);
  });

  it("tells subscribers when it changes", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToSoundSetting(listener);
    setSoundEnabled(false);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    setSoundEnabled(true);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
