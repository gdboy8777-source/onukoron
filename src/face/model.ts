import type { CharacterDesign } from "../shared/types";
import { curve, turned, type P, type P3 } from "../shared";
import { mix } from "./color";

/**
 * The head of one person as numbers (round 7). The model is `src/check/study.tsx`; the numbers are in `docs/style/HEAD.md`.
 * Everything is a point with a depth. `ring` is the face outline seen from the front, `profile` the same ring seen from
 * the right (a true side view), `back` the same ring seen from behind. The three have the same number of points in the
 * same order, so a turn is a blend of points and nothing jumps. Units: head space, neck axis x = 0, chin y = 190.
 */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const smooth = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

/** Heights (y) of the ring points on each side. The chin (0, 192) and the top (0, -190) are single points. */
export const YS = [-165, -130, -85, -40, 5, 30, 55, 75, 108, 135, 160, 180] as const;

/** Nora's right half from HEAD.md: [y, x, depth]. */
const SIDE: [number, number, number][] = [[-190, 0, 40], [-160, 84, 20], [-80, 116, 5], [0, 119, 0], [66, 113, 5], [126, 92, 20], [174, 52, 50], [192, 0, 70]];
const along = (y: number, k: 1 | 2) => {
  for (let i = 0; i < SIDE.length - 1; i++) {
    const [a, b] = [SIDE[i], SIDE[i + 1]];
    if (y >= a[0] && y <= b[0]) return lerp(a[k], b[k], (y - a[0]) / (b[0] - a[0]));
  }
  return SIDE[SIDE.length - 1][k];
};

/** Side view, looking right: back line of the skin at each height of YS. */
const BACK_LINE = [-10, -45, -66, -74, -76, -76, -75, -72, -62, -48, -20, 20];
const BALD_BACK = [-70, -118, -146, -152, -150, -146, -140, -128, -108, -80, -40, 10];

export type Palette = {
  skin: string; light: string; shade: string; deep: string; line: string; blush: string; lip: string; lipDark: string; lipLight: string;
  hair: string; brow: string; browDark: string; browLight: string;
  iris: string; irisDark: string; irisLight: string; irisRim: string; white: string;
};

export type Model = {
  ring: P3[]; profile: P[]; back: P[];
  eyeX: number; eyeY: number; eyeW: number; eyeH: number; irisK: number; lashK: number; lidK: number;
  eyeZ: number; browZ: number; browY: number; browK: number;
  noseK: number; noseBridge: number; noseTip: number;
  mouthY: number; mouthW: number; lipK: number;
  age: CharacterDesign["age"]; wrinkles: number; masc: boolean; child: boolean; beard: number; bald: boolean;
  earX: number; earY: number; earK: number;
  c: Palette;
};

const cache = new Map<string, Model>();

export const modelOf = (d: CharacterDesign): Model => {
  const key = JSON.stringify([d.id, d.age, d.skin, d.skinShade, d.line, d.blush, d.hair, d.iris, d.lip, d.skull, d.features, d.wrinkles, d.beard, d.figure, d.hairStyle, d.hat]);
  const hit = cache.get(key);
  if (hit) return hit;
  const model = build(d);
  cache.set(key, model);
  return model;
};

const colours = (d: CharacterDesign): Palette => {
  const skin = d.skin;
  // Round 8: a child's lips and a man's lips are skin tones (no lipstick); a woman's keep their colour.
  const lip = d.age === "child" ? mix(d.lip, skin, 0.5) : d.figure === "masculine" ? mix(d.lip, skin, 0.38) : d.lip;
  const plain = d.age === "child" || d.figure === "masculine";
  const brow = mix(d.hair, d.line, 0.38);
  return {
    skin,
    light: mix(skin, "#ffdcb8", 0.45),
    shade: mix(skin, "#5a2410", 0.55),
    deep: mix(skin, "#2a0f08", 0.7),
    line: d.line, blush: d.blush, lip,
    lipDark: mix(lip, "#3a0c10", plain ? 0.36 : 0.45), lipLight: mix(lip, "#ffb8a8", plain ? 0.14 : 0.32),
    hair: d.hair, brow, browDark: mix(brow, "#000000", 0.4), browLight: mix(brow, skin, 0.38),
    iris: d.iris, irisDark: mix(d.iris, "#080806", 0.5), irisLight: mix(d.iris, "#ffffff", 0.35), irisRim: mix(d.iris, "#000000", 0.35),
    white: d.age === "elder" ? "#f3ebdf" : "#fbf5ee",
  };
};

const build = (d: CharacterDesign): Model => {
  const f = d.features ?? { eyes: 1, iris: 1, brows: 1, lashes: 1, nose: 1, lips: 1 };
  const sk = d.skull ?? { width: 1, jaw: 0.94, chin: 1 };
  const child = d.age === "child", elder = d.age === "elder", masc = d.figure === "masculine";
  const bald = d.hairStyle === "bald" || Boolean(d.hat);

  // Width of the face at each height: Nora's numbers, then the person's own skull.
  const jawF = 1 + (sk.jaw / 0.94 - 1) * 0.75;
  const rightAt = (y: number) => {
    let x = along(y, 1) * sk.width;
    x *= lerp(1, jawF, smooth((y + 10) / 150));
    x *= lerp(1, (masc && !child ? 0.62 : 0.5) + sk.chin * (masc && !child ? 0.38 : 0.5), smooth((y - 120) / 70));
    // angular jaw of men (corner at the gonion, then a flatter run to a squarer chin), full round cheeks of a child, soft jowls of the old.
    if (masc && !child) x += 12 * smooth((y - 92) / 34) * (1 - smooth((y - 150) / 30));
    if (child) x += 11 * Math.sin(Math.PI * clamp((y - 10) / 140, 0, 1)) + 7 * smooth((y - 135) / 45);
    if (elder) x += 5 * Math.sin(Math.PI * clamp((y - 60) / 110, 0, 1));
    if (masc && !child && sk.width < 0.95) x -= 3 * Math.sin(Math.PI * clamp((y - 40) / 80, 0, 1));
    return x;
  };
  const ring: P3[] = [[0, -190, 40]];
  YS.forEach((y) => ring.push([rightAt(y), y, along(y, 2)]));
  ring.push([0, 192, 70]);
  [...YS].reverse().forEach((y) => ring.push([-rightAt(y), y, along(y, 2)]));

  const tip = 92 + 36 * f.nose;
  // Side view: a short, straight nose (the tip is not the quarter-view tip; the quarter view stays as it was).
  const ptip = 88 + 26 * Math.pow(f.nose, 0.8) * (child ? 0.8 : 1) + (masc && !child ? 3 : 0);
  const lipPush = (f.lips - 1) * 5;
  const frontAt = (y: number): number => {
    switch (y) {
      case -165: return 58;
      case -130: return 79;
      case -85: return 89;
      case -40: return 93;
      case 5: return 86;
      case 30: return lerp(86, ptip, 0.36);
      case 55: return ptip;
      case 75: return ptip - 11;
      case 108: return 109 + lipPush;
      case 135: return 104 + lipPush;
      case 160: return 94 + (sk.chin - 1) * 20;
      default: return 80 + (sk.chin - 1) * 24;
    }
  };
  const backLine = (bald ? BALD_BACK : BACK_LINE).map((x, i) => (YS[i] > 60 ? x * lerp(1, jawF, 0.6) : x * (bald ? 1 : sk.width)));
  const profile: P[] = [[bald ? 20 : 24, -190]];
  YS.forEach((y) => profile.push([frontAt(y) + (child && y > 80 ? -3 : 0), y]));
  profile.push([52 + (sk.chin - 1) * 30, 192]);
  [...YS].reverse().forEach((y) => profile.push([backLine[YS.indexOf(y)], y]));
  const back: P[] = ring.map(([x, y]) => [x * 1.02, y === 192 ? 186 : y] as P);

  const eyeY = child ? 24 : elder ? 6 : 4;
  return {
    ring, profile, back,
    eyeX: (child ? 58 : 56) * (0.92 + sk.width * 0.08), eyeY,
    eyeW: 0.95 * Math.pow(f.eyes, 0.85), eyeH: Math.pow(f.eyes, 0.95) * (elder ? 0.94 : 1), irisK: f.iris * (child ? 1.08 : 1), lashK: child || masc ? 0 : f.lashes,
    lidK: elder ? 0.16 + d.wrinkles * 0.12 : child ? 0 : d.wrinkles * 0.3,
    eyeZ: 82, browZ: 86, browY: eyeY - 50 - (child ? 4 : 0) + (masc && !child ? 3 : 0), browK: f.brows * (masc && !child ? 1.18 : child ? 0.85 : 1),
    noseK: f.nose, noseBridge: 92, noseTip: tip,
    mouthY: child ? 130 : 124, mouthW: (0.8 + f.lips * 0.2 + (masc ? 0.04 : 0)) * (child ? 0.8 : 1), lipK: child ? Math.min(f.lips, 0.85) : masc ? Math.min(f.lips, 0.9) : f.lips,
    age: d.age, wrinkles: d.wrinkles, masc, child, beard: Math.max(d.beard ?? 0, masc && !child ? 0.12 : 0), bald,
    earX: 118 * sk.width, earY: child ? 30 : 22, earK: child ? 0.82 : elder ? 1.08 : 1,
    c: colours(d),
  };
};

// ---- the view -----------------------------------------------------------------------------------
export type View = {
  /** Sign of the turn: +1 looks to the right of the viewer. */
  s: 1 | -1;
  /** Turn in steps of 45 degrees that the features follow (at most 2 = a true side view). */
  th: number;
  /** 0 = front or quarter, 1 = a true side view. */
  m: number;
  /** 0 = side view, 1 = from behind (turn 2 to 4). */
  b: number;
  /** How much of the face is seen, 1 to 0. */
  vis: number;
  outline: P[];
  path: string;
  /** Where a point of the head is seen; sides are those of the viewer. */
  at: (p: P3) => P;
  /** How wide a feature at x looks compared with the front view; negative = hidden. */
  wide: (x: number) => number;
  /** Left and right edge of the outline at height y. */
  edge: (y: number) => { l: number; r: number };
};

/** A person in the quarter view shows the face only this far round (HEAD.md): both eyes stay whole. */
const QUARTER = 0.6;

export const viewOf = (M: Model, turn: number): View => {
  const t = clamp(Math.abs(turn), 0, 4);
  const s: 1 | -1 = turn < 0 ? -1 : 1;
  const m = t <= 1 ? 0 : smooth(t - 1);
  const th = t <= 1 ? QUARTER * t : t <= 2 ? lerp(QUARTER, 2, m) : 2;
  const b = t <= 2 ? 0 : smooth((t - 2) / 2);
  const vis = t <= 2 ? 1 : 1 - smooth((t - 2) / 0.7);
  // The face is the front of a round head: its edge turns like an ellipse (depth 0.8 of the half width), not like a flat mask.
  const a1 = Math.min(t, 1) * QUARTER * Math.PI / 4;
  const rotated = M.ring.map(([x, y, z]): P => {
    const ell = Math.sign(x) * Math.sqrt(x * x * Math.cos(a1) ** 2 + (0.8 * x) ** 2 * Math.sin(a1) ** 2);
    return [ell + z * Math.sin(a1) * (1 - 0.7 * smooth(Math.abs(x) / 60)), y];
  });
  let pts: P[];
  if (t <= 1) pts = rotated;
  else if (t <= 2) pts = rotated.map((p, i): P => [lerp(p[0], M.profile[i][0], m), lerp(p[1], M.profile[i][1], m)]);
  else pts = M.profile.map((p, i): P => [lerp(p[0], M.back[i][0], b), lerp(p[1], M.back[i][1], b)]);
  // Looking left, the picture is the mirror image: the point that was on the right is now on the left, so the order is reversed (no jump at turn 0).
  const mirrored = pts.map(([x, y]): P => [x * s, y]);
  const outline = s > 0 ? mirrored : mirrored.map((_, i) => mirrored[(mirrored.length - i) % mirrored.length]);
  const at = (p: P3): P => {
    const [x, y] = turned([p[0] * s, p[1], p[2]], th);
    return [x * s, y];
  };
  // Width of a feature at x: the distance between its two corners after the turn, on the round surface of the face.
  const ca = Math.cos((th * Math.PI) / 4), sa = Math.sin((th * Math.PI) / 4);
  const xp = (u: number) => u * ca + 95 * Math.sqrt(Math.max(0, 1 - (u / 125) ** 2)) * sa;
  const wide = (x: number) => (xp(x * s + 36) - xp(x * s - 36)) / 72 * (x * s < 0 ? 1 : 1);
  const edge = (y: number) => {
    let l = Infinity, r = -Infinity;
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i], c = outline[(i + 1) % outline.length];
      if ((a[1] - y) * (c[1] - y) <= 0 && a[1] !== c[1]) {
        const x = a[0] + ((c[0] - a[0]) * (y - a[1])) / (c[1] - a[1]);
        l = Math.min(l, x);
        r = Math.max(r, x);
      }
    }
    return { l: Number.isFinite(l) ? l : -100, r: Number.isFinite(r) ? r : 100 };
  };
  return { s, th, m, b, vis, outline, path: curve(outline, true), at, wide, edge };
};

/** Where one eye is drawn and how wide: the outer corner is kept inside the face, so a big eye stays whole in the quarter view. `w` is 0 when the eye is hidden. */
export const eyeFit = (M: Model, V: View, sd: -1 | 1): { x: number; w: number; near: boolean } => {
  const near = sd !== V.s;
  const w0 = V.wide(sd * M.eyeX);
  let w = near ? Math.max(w0, 0.44 * V.m) : w0;
  if (w < (near ? 0.1 : 0.28)) return { x: 0, w: 0, near };
  const x = V.at([sd * M.eyeX, 0, M.eyeZ])[0] - V.s * 8 * V.m * (near ? 1 : 0);
  const edge = V.edge(M.eyeY);
  const room = sd > 0 ? edge.r - x : x - edge.l;
  w = Math.min(w, Math.max(0.1, (room - 3) / (39 * M.eyeW)));
  return { x, w, near };
};
