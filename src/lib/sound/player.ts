import { SOUNDS, type SoundName, type Tone } from "./sounds";

/*
 * Plays the sounds from sounds.ts and remembers whether sound is on (in localStorage).
 * Browser-only: every function is a no-op on the server.
 * Browsers only allow audio after the user has interacted with the page, which is fine:
 * we only play sounds in response to clicks.
 */
const STORAGE_KEY = "nullberry:sound";
const listeners = new Set<() => void>();
let audioContext: AudioContext | null = null;

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true; // storage blocked (private mode etc.)
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // ignore: the setting just won't be remembered
  }
  listeners.forEach((listener) => listener());
}

/** For React's useSyncExternalStore: re-render when the setting changes (also in other tabs). */
export function subscribeToSoundSetting(listener: () => void): () => void {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function playSound(name: SoundName): void {
  if (typeof window === "undefined" || !isSoundEnabled()) return;
  try {
    audioContext ??= new AudioContext();
    if (audioContext.state === "suspended") void audioContext.resume();
    const now = audioContext.currentTime;

    const tones: readonly Tone[] = SOUNDS[name];
    for (const tone of tones) {
      const start = now + tone.at;
      const end = start + tone.duration;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = tone.type;
      oscillator.frequency.setValueAtTime(tone.freq, start);
      if (tone.to) oscillator.frequency.exponentialRampToValueAtTime(tone.to, end);

      // Quick fade in and out, otherwise the speaker "clicks".
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(tone.volume, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, end);

      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(end + 0.02);
    }
  } catch {
    // No Web Audio support: silently skip sound effects.
  }
}
