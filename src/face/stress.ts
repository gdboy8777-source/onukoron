import type { RhubarbCue } from "../shared/types";

const FPS = 60;

/** How open the mouth is for each Rhubarb shape: the open vowels carry the voice. */
const OPENNESS: Record<RhubarbCue["shape"], number> = {
  A: 0, B: 0.28, C: 0.62, D: 1, E: 0.58, F: 0.5, G: 0.38, H: 0.62, X: 0,
};

const openAt = (cues: RhubarbCue[], t: number) => {
  let value = 0;
  for (const c of cues) if (c.startS <= t && t < c.endS) value = OPENNESS[c.shape];
  return value;
};

/** Length of the cue that is playing at `t` in seconds (a long open vowel is a stressed one). */
const lengthAt = (cues: RhubarbCue[], t: number) => {
  for (const c of cues) if (c.startS <= t && t < c.endS) return c.endS - c.startS;
  return 0;
};

/** Loudness-like curve: openness averaged over about 80 ms (a syllable is 150-250 ms). */
const body = (cues: RhubarbCue[], t: number) => {
  let sum = 0, weight = 0;
  for (let k = -3; k <= 3; k++) {
    const w = 4 - Math.abs(k);
    sum += openAt(cues, t + k * 0.0133) * w;
    weight += w;
  }
  return sum / weight;
};

/**
 * 0 to 1: how strongly the voice is speaking at `frame`. 0 in pauses and on closed lips (m, b, p);
 * about 0.3-0.5 on ordinary sounds; near 1 on the open, long vowels that stand out from the
 * 1.2 seconds around them, which is where a speaker puts the stress.
 *
 * It is estimated from the mouth shapes in `cues`, not from the loudness of the audio, so it needs
 * only the same data as the lip sync. `cuesStartFrame` is the frame at which the audio starts.
 * Gestures and head nods use it: nod when it rises above 0.7.
 */
export const speechStress = (cues: RhubarbCue[] | undefined, frame: number, cuesStartFrame = 0): number => {
  if (!cues || cues.length === 0) return 0;
  const t = (frame - cuesStartFrame) / FPS;
  const now = body(cues, t);
  if (now <= 0.001) return 0;

  // Context: the average of the voiced part of the last and next 0.6 s.
  let sum = 0, count = 0;
  for (let k = -12; k <= 12; k++) {
    const v = body(cues, t + k * 0.05);
    if (v > 0.05) { sum += v; count++; }
  }
  const context = count > 0 ? sum / count : now;

  const standOut = Math.max(0, Math.min(1, (now - context * 0.8) / (0.55 * Math.max(context, 0.3))));
  const long = Math.max(0, Math.min(1, (lengthAt(cues, t) - 0.07) / 0.14));
  const stress = 0.22 * now + 0.5 * standOut * now + 0.3 * long * now * (0.4 + 0.6 * standOut);
  return Math.max(0, Math.min(1, stress * 1.6));
};
