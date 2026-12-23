// Makes the sound effects of the films with plain maths: sines, noise and envelopes. No samples, no
// downloads. Run: node src/film/sounds.mjs   -> public/sfx/*.wav and public/sfx/manifest.json
// Mono, 22050 Hz, 16 bit. Every file is under 300 KB. Sounds are quiet on purpose: a film plays them
// at volume 0.2-0.4, so the narrator is always clearly louder.
import { mkdirSync, writeFileSync, statSync } from "node:fs";

const SR = 22050;
const FPS = 60;
let seed = 12345;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const noise = () => rnd() * 2 - 1;
const buf = (seconds) => new Float32Array(Math.round(seconds * SR));
const env = (t, attack, decay) => (t < attack ? t / attack : Math.exp(-(t - attack) / decay));
/** One-pole low-pass, in place. */
const lowpass = (b, hz) => { const a = 1 - Math.exp((-2 * Math.PI * hz) / SR); let y = 0; for (let i = 0; i < b.length; i++) { y += a * (b[i] - y); b[i] = y; } return b; };
const highpass = (b, hz) => { const low = lowpass(Float32Array.from(b), hz); for (let i = 0; i < b.length; i++) b[i] -= low[i]; return b; };
/** Adds `fn(t)` (t in seconds from `at`) over `len` seconds. */
const add = (b, at, len, fn) => { const s = Math.round(at * SR); const n = Math.round(len * SR); for (let i = 0; i < n && s + i < b.length; i++) b[s + i] += fn(i / SR); };

const thud = (b, at, f0 = 95, gain = 1, len = 0.3) => {
  const n = Math.round(len * SR);
  const tone = (t) => Math.sin(2 * Math.PI * (f0 + 60 * Math.exp(-t * 40)) * t) * env(t, 0.002, 0.06);
  const grit = lowpass(Float32Array.from({ length: n }, () => noise()), 900);
  add(b, at, len, (t) => gain * (0.9 * tone(t) + 0.7 * grit[Math.min(n - 1, Math.round(t * SR))] * env(t, 0.001, 0.03)));
};
/** A knock on a wooden door: a hollow thud with a short, dry click on top. */
const knock = (b, at, gain = 1) => {
  add(b, at, 0.22, (t) => gain * (0.8 * Math.sin(2 * Math.PI * 170 * t) * env(t, 0.001, 0.045) + 0.45 * Math.sin(2 * Math.PI * 340 * t + 1) * env(t, 0.001, 0.03) + 0.25 * noise() * env(t, 0.0005, 0.008)));
};
const clink = (b, at, base, gain = 1) => {
  add(b, at, 0.5, (t) => gain * (Math.sin(2 * Math.PI * base * t) + 0.6 * Math.sin(2 * Math.PI * base * 2.76 * t) + 0.35 * Math.sin(2 * Math.PI * base * 5.4 * t)) * env(t, 0.0005, 0.07) * 0.3);
};
const normalise = (b, peak) => { let m = 0; for (const v of b) m = Math.max(m, Math.abs(v)); const k = m > 0 ? peak / m : 1; for (let i = 0; i < b.length; i++) b[i] *= k; return b; };
const fade = (b, s = 0.01) => { const n = Math.round(s * SR); for (let i = 0; i < n; i++) { const k = i / n; b[i] *= k; b[b.length - 1 - i] *= k; } return b; };

const sounds = {};

// One footstep on pavement or wood: a dull heel thud and a little scuff.
sounds.step = (() => { const b = buf(0.3); thud(b, 0, 80, 0.8, 0.25); add(b, 0.0, 0.12, (t) => 0.18 * noise() * env(t, 0.004, 0.03)); highpass(b, 40); return fade(normalise(b, 0.7)); })();

// Three knocks on a door, a person-like rhythm (not too even).
sounds.knock = (() => { const b = buf(1.1); [0, 0.34, 0.62].forEach((t, i) => knock(b, t, i === 1 ? 0.9 : 1)); return fade(normalise(b, 0.8)); })();

// A door that opens: latch click, then a creak that rises and wavers, then a soft stop.
sounds.doorOpen = (() => {
  const b = buf(1.9);
  add(b, 0, 0.05, (t) => 0.6 * noise() * env(t, 0.0005, 0.006));
  thud(b, 0.02, 120, 0.4, 0.12);
  add(b, 0.12, 1.4, (t) => {
    const f = 260 + 190 * Math.sin((Math.PI * t) / 1.4) + 14 * Math.sin(2 * Math.PI * 7 * t);
    const saw = ((f * t) % 1) * 2 - 1;
    return 0.16 * saw * Math.sin((Math.PI * t) / 1.4) ** 1.5 * (0.6 + 0.4 * Math.sin(2 * Math.PI * 23 * t));
  });
  lowpass(b, 2600);
  thud(b, 1.55, 70, 0.25, 0.3);
  return fade(normalise(b, 0.7));
})();

// A door that closes: a solid thud and the click of the latch.
sounds.doorClose = (() => { const b = buf(0.8); thud(b, 0, 70, 1, 0.5); add(b, 0.06, 0.04, (t) => 0.5 * noise() * env(t, 0.0003, 0.005)); clink(b, 0.09, 1900, 0.3); return fade(normalise(b, 0.85)); })();

// Keys: a bright jingle that dies away, then the lock turning (two dull clicks).
sounds.key = (() => {
  const b = buf(1.6);
  [[0.0, 3100], [0.07, 2400], [0.13, 3700], [0.2, 2800], [0.29, 3300], [0.36, 2500], [0.46, 3000]].forEach(([t, f], i) => clink(b, t, f, 1 - i * 0.1));
  add(b, 0.85, 0.05, (t) => 0.5 * noise() * env(t, 0.0003, 0.008));
  thud(b, 0.86, 210, 0.2, 0.08);
  add(b, 1.05, 0.05, (t) => 0.7 * noise() * env(t, 0.0003, 0.01));
  thud(b, 1.06, 260, 0.25, 0.08);
  return fade(normalise(b, 0.7));
})();

// A car door shutting down the street.
sounds.carDoor = (() => { const b = buf(0.9); thud(b, 0, 140, 0.9, 0.2); add(b, 0.03, 0.2, (t) => 0.4 * noise() * env(t, 0.001, 0.05)); lowpass(b, 3000); clink(b, 0.18, 1500, 0.2); return fade(normalise(b, 0.7)); })();

// Evening air that can loop: crickets (short bursts of a high tone, pulsing) and a faint wind. 6 s = 12 x 0.5 s.
sounds.night = (() => {
  const b = buf(6);
  for (let k = 0; k < 12; k++) {
    [[4300, 0.0, 1], [4650, 0.17, 0.7], [3950, 0.31, 0.5]].forEach(([f, off, g]) => {
      add(b, k * 0.5 + off, 0.13, (t) => g * 0.22 * Math.sin(2 * Math.PI * f * t) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 38 * t)) * Math.sin((Math.PI * t) / 0.13));
    });
  }
  const wind = lowpass(Float32Array.from({ length: b.length }, () => noise()), 300);
  for (let i = 0; i < b.length; i++) b[i] += wind[i] * (0.12 + 0.08 * Math.sin((2 * Math.PI * i) / (SR * 3)));
  // seamless loop: the end flows into the start
  const x = Math.round(0.05 * SR);
  for (let i = 0; i < x; i++) { const k = i / x; b[i] = b[i] * k + b[b.length - x + i] * (1 - k) * 0; }
  return normalise(b, 0.6);
})();

// Room tone: a low hum and soft air, loops.
sounds.room = (() => {
  const b = buf(6);
  const air = lowpass(Float32Array.from({ length: b.length }, () => noise()), 500);
  for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = 0.5 * Math.sin(2 * Math.PI * 100 * t) + 0.3 * Math.sin(2 * Math.PI * 50 * t) + 1.6 * air[i]; }
  return normalise(b, 0.5);
})();

// A low, slowly growing drone for the last line: two close notes that beat against each other.
sounds.dread = (() => {
  const b = buf(5.5);
  add(b, 0, 5.5, (t) => (Math.sin(2 * Math.PI * 55 * t) + Math.sin(2 * Math.PI * 58.5 * t) + 0.4 * Math.sin(2 * Math.PI * 110.5 * t)) * Math.min(1, t / 3) * Math.min(1, (5.5 - t) / 0.8));
  return normalise(b, 0.6);
})();

// Police car far away: a soft two-tone wail that rises and falls. 3 s, quiet.
sounds.siren = (() => {
  const b = buf(3);
  let phase = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    const f = 620 + 260 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.55 * t - 1.2));
    phase += (2 * Math.PI * f) / SR;
    b[i] = (Math.sin(phase) + 0.35 * Math.sin(2 * phase) + 0.15 * Math.sin(3 * phase)) * Math.min(1, t / 0.4) * Math.min(1, (3 - t) / 0.5);
  }
  lowpass(b, 2400);
  return normalise(b, 0.55);
})();

// A small robot vacuum: a steady motor hum with a soft brush noise. 3 s, can loop.
sounds.vacuum = (() => {
  const b = buf(3);
  const air = lowpass(Float32Array.from({ length: b.length }, () => noise()), 1400);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = 0.5 * Math.sin(2 * Math.PI * 182 * t) + 0.25 * Math.sin(2 * Math.PI * 364 * t + 0.4) + 0.12 * Math.sin(2 * Math.PI * 546 * t) + 0.9 * air[i] * (0.7 + 0.3 * Math.sin(2 * Math.PI * 9 * t));
  }
  return normalise(b, 0.5);
})();

// The robot bumps into a boot: a short, soft plastic tap and a little rolling whirr.
sounds.bump = (() => {
  const b = buf(0.9);
  thud(b, 0, 210, 0.6, 0.12);
  add(b, 0.0, 0.05, (t) => 0.5 * Math.sin(2 * Math.PI * 1300 * t) * env(t, 0.0005, 0.01));
  add(b, 0.12, 0.5, (t) => 0.25 * Math.sin(2 * Math.PI * (300 - 160 * t) * t) * env(t, 0.02, 0.2));
  return fade(normalise(b, 0.7));
})();

// A soft cloth rustle: picking something up from a blanket.
sounds.rustle = (() => {
  const b = buf(0.7);
  const n = highpass(lowpass(Float32Array.from({ length: b.length }, () => noise()), 5000), 900);
  for (let i = 0; i < b.length; i++) { const t = i / SR; b[i] = n[i] * (0.5 + 0.5 * Math.sin(2 * Math.PI * 11 * t)) * Math.sin((Math.PI * t) / 0.7); }
  return normalise(b, 0.5);
})();

// A phone: three quick key tones, then a dial tone burst.
sounds.phone = (() => {
  const b = buf(1.4);
  [0, 0.14, 0.28].forEach((at, i) => add(b, at, 0.09, (t) => 0.5 * (Math.sin(2 * Math.PI * (697 + i * 70) * t) + Math.sin(2 * Math.PI * (1209 + i * 130) * t)) * Math.sin((Math.PI * t) / 0.09)));
  add(b, 0.55, 0.8, (t) => 0.3 * (Math.sin(2 * Math.PI * 350 * t) + Math.sin(2 * Math.PI * 440 * t)) * Math.min(1, t / 0.05) * Math.min(1, (0.8 - t) / 0.2) * (t % 0.4 < 0.28 ? 1 : 0));
  return fade(normalise(b, 0.5));
})();

// A doorbell: two soft bell notes.
sounds.doorbell = (() => {
  const b = buf(1.6);
  [[0, 660], [0.45, 523]].forEach(([at, f]) => add(b, at, 1.1, (t) => (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.76 * t)) * env(t, 0.004, 0.35)));
  return fade(normalise(b, 0.6));
})();

// Bed and blanket: a low creak of springs.
sounds.creak = (() => {
  const b = buf(0.9);
  add(b, 0, 0.9, (t) => 0.5 * Math.sin(2 * Math.PI * (140 + 50 * Math.sin(t * 9)) * t) * Math.sin((Math.PI * t) / 0.9) * (0.6 + 0.4 * noise()));
  lowpass(b, 900);
  return fade(normalise(b, 0.45));
})();

const wav = (b) => {
  const out = Buffer.alloc(44 + b.length * 2);
  out.write("RIFF", 0); out.writeUInt32LE(36 + b.length * 2, 4); out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22); out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 2, 28);
  out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write("data", 36); out.writeUInt32LE(b.length * 2, 40);
  for (let i = 0; i < b.length; i++) out.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(b[i] * 32767))), 44 + i * 2);
  return out;
};

mkdirSync("public/sfx", { recursive: true });
const manifest = {};
for (const [name, data] of Object.entries(sounds)) {
  const file = `public/sfx/${name === "doorOpen" ? "door-open" : name === "doorClose" ? "door-close" : name === "carDoor" ? "car-door" : name}.wav`;
  writeFileSync(file, wav(data));
  const kb = statSync(file).size / 1024;
  if (kb > 300) throw new Error(`${file} is ${kb.toFixed(0)} KB, over the 300 KB limit`);
  manifest[file.replace("public/", "")] = { frames: Math.ceil((data.length / SR) * FPS), kb: Math.round(kb) };
  console.log(file, `${kb.toFixed(0)} KB`, `${(data.length / SR).toFixed(2)} s`);
}
writeFileSync("public/sfx/manifest.json", JSON.stringify(manifest, null, 2) + "\n");
