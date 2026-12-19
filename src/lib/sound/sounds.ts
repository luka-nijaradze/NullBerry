/*
 * Every sound effect is generated with code (Web Audio API oscillators), so there are no
 * audio files to download and no licensing to worry about. A sound is just a list of short
 * tones; keeping them as plain data makes them easy to tweak and to test.
 */
export type Tone = {
  /** Start frequency in Hz (440 = the note A). */
  freq: number;
  /** End frequency for a slide ("boing", "bonk"). */
  to?: number;
  /** Waveform: sine is soft, triangle is bright, square is buzzy. */
  type: OscillatorType;
  /** Seconds after the sound starts. */
  at: number;
  /** Length in seconds. */
  duration: number;
  /** 0–1. Kept low: sound effects should be gentle. */
  volume: number;
};

export const SOUNDS = {
  /** Any button or link press: a tiny upward blip. */
  click: [{ freq: 520, to: 780, type: "triangle", at: 0, duration: 0.06, volume: 0.1 }],
  /** Sound switched on. */
  toggle: [
    { freq: 660, type: "sine", at: 0, duration: 0.06, volume: 0.12 },
    { freq: 990, type: "sine", at: 0.07, duration: 0.08, volume: 0.12 },
  ],
  /** Poking Nully: a rubbery boing. */
  boing: [
    { freq: 260, to: 820, type: "sine", at: 0, duration: 0.16, volume: 0.18 },
    { freq: 820, to: 520, type: "sine", at: 0.16, duration: 0.12, volume: 0.14 },
  ],
  /** Lesson passed: a happy rising arpeggio (C–E–G–C). */
  success: [
    { freq: 523.25, type: "triangle", at: 0, duration: 0.14, volume: 0.15 },
    { freq: 659.25, type: "triangle", at: 0.09, duration: 0.14, volume: 0.15 },
    { freq: 783.99, type: "triangle", at: 0.18, duration: 0.14, volume: 0.15 },
    { freq: 1046.5, type: "triangle", at: 0.27, duration: 0.32, volume: 0.17 },
  ],
  /** Level up: a quick fanfare (G–C–E–G–C), a step above the normal "passed" sound. */
  levelUp: [
    { freq: 392, type: "triangle", at: 0, duration: 0.1, volume: 0.14 },
    { freq: 523.25, type: "triangle", at: 0.08, duration: 0.1, volume: 0.15 },
    { freq: 659.25, type: "triangle", at: 0.16, duration: 0.1, volume: 0.15 },
    { freq: 783.99, type: "triangle", at: 0.24, duration: 0.12, volume: 0.16 },
    { freq: 1046.5, type: "square", at: 0.36, duration: 0.3, volume: 0.1 },
    { freq: 1318.5, type: "triangle", at: 0.36, duration: 0.32, volume: 0.15 },
  ],
  /** Not quite: a soft, friendly "bonk-bonk" going down (not a harsh buzzer). */
  fail: [
    { freq: 300, to: 200, type: "triangle", at: 0, duration: 0.14, volume: 0.14 },
    { freq: 220, to: 140, type: "triangle", at: 0.15, duration: 0.2, volume: 0.14 },
  ],
} satisfies Record<string, Tone[]>;

export type SoundName = keyof typeof SOUNDS;
