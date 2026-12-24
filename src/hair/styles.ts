import type { CharacterDesign, P, P3 } from "../shared";
import type { HairData, Strip2, Strip3 } from "./engine";

/**
 * Every hairstyle is data for the engine (engine.tsx). Two ways to write one:
 * - by hand: the numbers of `front`, `side`, `back` (the bob and the long hair below);
 * - with `cap(...)`: short hair that grows from a crown to a natural hairline with sideburns. Eight numbers make a style.
 * Head space: centre of the head, y down, chin at 190, ears at x = +-118. Look at `face-hair` and `match-heads` after a change.
 */
const m3 = (p: readonly P3[]): P3[] => p.map(([x, y, z]): P3 => [-x, y, z]);
const m2 = (p: readonly P[]): P[] => p.map(([x, y]): P => [-x, y]);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A forehead sliver in the profile: nothing of this strip is seen beside the face. */
const sliver = (from: P, to: P): P[] => Array.from({ length: 8 }, (_, i): P => [lerp(from[0], to[0], i / 7), lerp(from[1], to[1], i / 7)]);

// ---------------------------------------------------------------- bob (Nora): the study's bob
const BOB: HairData = {
  front: {
    r: {
      b: [[-38, -186, 60], [2, -150, 78], [56, -112, 78], [98, -62, 58], [119, 5, 34], [124, 80, 20], [121, 150, 16], [92, 206, 30]],
      a: [[-38, -207, 20], [38, -224, 8], [116, -196, 0], [170, -128, -10], [197, -34, -16], [212, 62, -16], [212, 150, -10], [158, 226, 6]],
    },
    l: {
      b: [[-38, -186, 60], [-60, -152, 78], [-84, -112, 70], [-106, -62, 54], [-121, 5, 34], [-126, 80, 20], [-123, 150, 16], [-94, 206, 30]],
      a: [[-38, -207, 20], [-84, -214, 8], [-136, -184, 0], [-174, -122, -10], [-196, -34, -16], [-211, 62, -16], [-211, 150, -10], [-160, 226, 6]],
    },
  },
  side: {
    l: {
      a: [[84, -200], [24, -230], [-70, -220], [-150, -172], [-198, -92], [-216, 10], [-214, 120], [-176, 224]],
      b: [[92, -160], [86, -118], [58, -66], [30, 0], [14, 70], [8, 140], [14, 196], [26, 224]],
    },
    r: { a: sliver([84, -196], [98, -104]), b: sliver([84, -196], [98, -104]) },
  },
  back: {
    l: {
      a: [[0, -228], [-70, -216], [-140, -172], [-190, -92], [-206, 10], [-206, 120], [-190, 200], [-166, 226]],
      b: [[0, -228], [0, -170], [0, -90], [0, 0], [0, 80], [0, 150], [0, 202], [0, 222]],
    },
    r: {
      a: [[0, -228], [70, -216], [140, -172], [190, -92], [206, 10], [206, 120], [190, 200], [166, 226]],
      b: [[0, -228], [0, -170], [0, -90], [0, 0], [0, 80], [0, 150], [0, 202], [0, 222]],
    },
  },
  modes: ["along", "along", "along"],
  strands: { count: 84, width: [1, 2.6], wave: 5, darkEvery: 4 },
  swing: 1,
  shine: { line: [-60, -215, 20, 230], light: 1 },
  nape: [[-186, -60], [-204, 80], [-186, 212], [-70, 196], [0, 190], [70, 196], [186, 212], [204, 80], [186, -60], [0, -170]],
};

// ---------------------------------------------------------------- long, softly wavy hair over the shoulders (Jess)
const LONG: HairData = {
  front: {
    r: {
      b: [[-30, -190, 60], [8, -156, 78], [58, -114, 76], [100, -62, 56], [120, 10, 34], [124, 100, 20], [116, 200, 12], [104, 322, 6]],
      a: [[-30, -210, 20], [40, -226, 8], [120, -196, 0], [180, -128, -10], [208, -30, -16], [220, 90, -16], [218, 210, -10], [230, 338, 0]],
    },
    l: {
      b: [[-30, -190, 60], [-52, -158, 78], [-86, -114, 70], [-106, -62, 54], [-120, 10, 34], [-124, 100, 20], [-118, 200, 12], [-106, 322, 6]],
      a: [[-30, -210, 20], [-80, -216, 8], [-140, -186, 0], [-182, -122, -10], [-206, -30, -16], [-218, 90, -16], [-214, 210, -10], [-226, 338, 0]],
    },
  },
  side: {
    l: {
      a: [[84, -202], [14, -232], [-80, -222], [-160, -176], [-212, -96], [-234, 20], [-240, 150], [-226, 302]],
      b: [[92, -160], [86, -118], [58, -66], [30, 10], [12, 100], [6, 200], [12, 280], [24, 334]],
    },
    r: { a: sliver([84, -198], [98, -104]), b: sliver([84, -198], [98, -104]) },
  },
  back: {
    l: {
      a: [[0, -230], [-70, -218], [-140, -174], [-194, -96], [-216, 20], [-222, 150], [-216, 262], [-200, 340]],
      b: [[0, -230], [0, -170], [0, -90], [0, 0], [0, 100], [0, 200], [0, 290], [0, 336]],
    },
    r: {
      a: [[0, -230], [70, -218], [140, -174], [194, -96], [216, 20], [222, 150], [216, 262], [200, 340]],
      b: [[0, -230], [0, -170], [0, -90], [0, 0], [0, 100], [0, 200], [0, 290], [0, 336]],
    },
  },
  modes: ["along", "along", "along"],
  strands: { count: 96, width: [1, 2.6], wave: 9, darkEvery: 4 },
  swing: 1.25,
  shine: { line: [-60, -215, 20, 340], light: 1 },
  nape: [[-190, -60], [-216, 80], [-220, 230], [-206, 342], [0, 352], [206, 342], [220, 230], [216, 80], [190, -60], [0, -170]],
};

// ---------------------------------------------------------------- cap: short hair with a hairline
export type CapOptions = {
  /** Where the parting is (x), and how high the hair stands over the skull at the top and at the sides. */
  px: number; lift: number; thick: number;
  /** Height of the hairline in the middle of the forehead, and where the sideburn ends. */
  hy: number; burn: number;
  /** Where the hair ends at the nape (profile and back). */
  nape: number;
  strands: HairData["strands"];
  rim?: number; swing?: number; shine?: number;
  bumps?: HairData["bumps"]; knot?: HairData["knot"];
  /** A fringe: how far the hair falls over the forehead left (screen) and right of the parting. The larger side is the sweep. */
  fringe?: [number, number];
  /** Extra height of the hair on top, left and right: hair that stands up on one side looks combed, not cut with a ruler. */
  top?: [number, number];
  /** How far the hair covers the temple (0 = a bare temple, 1 = covered down to the ear). */
  temple?: number;
};
const RING: P3[] = [[52, -176, 28], [84, -154, 18], [106, -118, 11], [115, -78, 6], [118, -34, 3], [119, 5, 0]];
const NORMAL: P[] = [[0.25, -0.97], [0.55, -0.84], [0.82, -0.57], [0.96, -0.28], [1, -0.03], [1, 0.05]];
export const cap = (o: CapOptions): HairData => {
  const { px, lift, thick: T, hy, burn: bu, nape } = o;
  const [fl, fr] = o.fringe ?? [0, 0], [tl, tr] = o.top ?? [0, 0];
  const FALL = [0.7, 1, 0.75, 0.3, 0.05, 0, 0, 0], RISE = [0.8, 1, 0.8, 0.35, 0, 0];
  const th = [lift, lift * 0.75 + T * 0.25, lift * 0.35 + T * 0.65, T, T, T];
  const outer = (sx: 1 | -1): P3[] => [
    [px, -190 - lift - 0.8 * Math.max(tl, tr), 22],
    ...RING.map(([x, y, z], i): P3 => [sx * (x + NORMAL[i][0] * th[i]), y + NORMAL[i][1] * th[i] - (sx > 0 ? tr : tl) * RISE[i + 1 > 5 ? 5 : i + 1], [20, 14, 8, 0, -4, -6][i]]),
    [sx * (119 + T * 0.8), bu + 12, -10],
  ];
  const ys = [hy, hy + 6, hy + 30, hy + 62, hy + 90, 0, 0, bu];
  ys[5] = lerp(ys[4], bu, 0.4); ys[6] = lerp(ys[4], bu, 0.75);
  const bx = [px, 66, 92, 106, 113, 116, 117, 117];
  const zs = [34, 28, 16, 9, 5, 3, 2, 2];
  const inner = (sx: 1 | -1): P3[] => bx.map((x, i): P3 => [i === 0 ? x : sx * x, ys[i] + (i === 0 ? Math.max(fl, fr) * FALL[0] : (sx > 0 ? fr : fl) * FALL[i]), zs[i]]);
  const strip = (sx: 1 | -1): Strip3 => ({ a: outer(sx), b: inner(sx) });
  // Profile, looking right. The hair above the temple and ear; a thin edge in front, the nape behind.
  const L = lift, f = Math.max(fl, fr);
  const sideL: Strip2 = {
    a: [[80, -160 - L * 0.6], [38, -194 - L], [-36, -200 - L], [-100, -178 - L * 0.6], [-138 - T * 0.2, -124], [-152 - T * 0.4, -54], [-146 - T * 0.4, 8], [-118 - T * 0.2, nape]],
    b: [[70, hy + f * 0.6], [86, hy + 36 + f * 0.5], [90, hy + 66], [72, bu - 26], [58, bu], [18, bu - 30], [-60, bu - 14], [-120, nape - 10]],
  };
  const backL: Strip2 = {
    a: [[0, -190 - L], [-60, -184 - L * 0.9], [-104, -150 - L * 0.5], [-126 - T * 0.5, -100], [-130 - T * 0.6, -40], [-128 - T * 0.6, 10], [-120 - T * 0.4, 50], [-100, nape]],
    b: [[0, -190 - L], [0, -140], [0, -90], [0, -40], [0, 10], [0, 40], [0, 60], [0, nape - 6]],
  };
  const edge = sliver([72, hy], [90, hy + 60]);
  return {
    front: { r: strip(1), l: strip(-1) },
    side: { l: sideL, r: { a: edge, b: edge } },
    back: { l: backL, r: { a: m2(backL.a), b: m2(backL.b) } },
    modes: ["across", "across", "along"],
    strands: o.strands, swing: o.swing ?? 0.45,
    shine: { line: [-40, -230, 20, -90], light: o.shine ?? 1 },
    rim: o.rim ?? 0.5, bumps: o.bumps, knot: o.knot, softLine: true,
  };
};
void m3;

export const SAM_HAIR = cap({ px: -34, lift: 20, thick: 13, hy: -138, fringe: [8, 34], top: [0, 14], burn: 6, nape: 74, strands: { count: 80, width: [1, 2.2], wave: 5, darkEvery: 4 } });
export const TYLER_HAIR = cap({ px: 6, lift: 24, thick: 14, hy: -138, fringe: [16, 10], top: [6, 0], burn: 4, nape: 70, rim: 0.6, strands: { count: 90, width: [1.2, 2.8], wave: 12, darkEvery: 3 } });
/** A boy: a soft fringe over the forehead, short at the sides. */
export const BOY_HAIR = cap({ px: 24, lift: 22, thick: 12, hy: -138, burn: -14, nape: 62, rim: 0.45, fringe: [52, 30], top: [10, 2], strands: { count: 90, width: [1.2, 2.6], wave: 9, darkEvery: 4 } });
export const LEO_HAIR = cap({ px: 0, lift: 12, thick: 8, hy: -130, burn: -34, fringe: [14, 14], nape: 60, rim: 0.45, bumps: { a: 17, b: 9 }, strands: { count: 120, width: [1.4, 2.4], wave: 4, darkEvery: 3, curl: 8 } });
export const ROSA_HAIR = cap({ px: -4, lift: 6, thick: 6, hy: -134, burn: -22, nape: 40, swing: 0.3, shine: 1.4, strands: { count: 80, width: [0.9, 1.8], wave: 4, darkEvery: 3 }, knot: { at: [0, -178, -104], r: 52 } });

/** The style of a person: a child with "messy" or "short" hair has a fringe. */
export const styleOf = (d: CharacterDesign): HairData | undefined => (d.age === "child" && (d.hairStyle === "messy" || d.hairStyle === "short") ? BOY_HAIR : STYLES[d.hairStyle]);

export const STYLES: Partial<Record<CharacterDesign["hairStyle"], HairData>> = {
  bob: BOB, long: LONG, short: SAM_HAIR, messy: TYLER_HAIR, curlyShort: LEO_HAIR, bun: ROSA_HAIR,
  ponytail: { ...SAM_HAIR, knot: { at: [0, -110, -118], r: 22, tail: 190 } },
};
