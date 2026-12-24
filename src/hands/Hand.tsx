import { useId, type ReactNode } from "react";
import type { CharacterDesign } from "../shared";
import { RAD, clamp, mix } from "./math";
import type { HandP } from "./poses";
import { capsule } from "./shapes";

/**
 * A hand built like a tiny 3D model and projected to 2D, so that it can be seen from the back, the
 * thumb side, the palm or anything between (`roll`). Fingers bend in depth: seen from the back a curled
 * finger gets shorter, seen from the side it shows its real curve. No claws.
 *
 * Hand space (before projection): origin = wrist, +y along the forearm towards the fingers, +x towards
 * the thumb, +z towards the palm (away from the viewer when the back of the hand is seen).
 * Size: about 108 units from wrist to the tip of the middle finger; the rig scales it by `size`.
 */

const PL = 54; // palm length
/** Where the four fingers start on the knuckle line, index to little finger (+x is the thumb side). */
const KX = [15.5, 5.4, -5, -15];
const KY = [PL, PL + 2, PL, PL - 3];
/** Three bones of each finger. The middle finger is the longest, the little finger the shortest. */
const LEN: [number, number, number][] = [[21, 13, 11], [23, 14, 11], [21, 13, 10.5], [16.5, 10.5, 9.5]];
const FR = [5.5, 5.7, 5.4, 4.8];
/** Palm cross-sections: y, half width on the little finger side, on the thumb side, half thickness. */
const SECS: [number, number, number, number][] = [
  [0, 11.5, 12.5, 7], [8, 13.5, 17, 8.5], [18, 16.5, 23, 10], [30, 18.5, 22, 9], [42, 20.5, 22.5, 8], [PL - 2, 22, 22.5, 7], [PL + 3, 21, 21.5, 6],
];

/** Where a held item sits, in hand space: the middle of the palm. */
export const GRIP = { x: 0, y: 30 };

type Props = {
  design: CharacterDesign;
  hand: HandP;
  /** +1 puts the thumb on the +x side of the picture, -1 on the other (the other hand). */
  thumbSide: 1 | -1;
  /** Outline width in rig units. */
  ow: number;
  /** Hand size relative to the adult hand. */
  size: number;
  /** Shade the hand (for the far hand, which is darker). */
  skin: string;
  skinShade: string;
  line: string;
  held?: ReactNode;
  /** Transform of the held item inside the hand, e.g. to keep it upright. */
  heldTransform?: string;
  /** Roll as the viewer sees it, in degrees: 0 back of the hand, 90 thumb side, 180 palm. Default `hand.roll`. */
  roll?: number;
};

type P3 = { x: number; y: number; z: number };
const f2 = (n: number) => n.toFixed(2);

/** Smooth closed or open curve through points (Catmull-Rom as cubic Beziers). */
function smoothPath(pts: { x: number; y: number }[], closed = false): string {
  const n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  let d = `M ${f2(pts[0].x)} ${f2(pts[0].y)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    d += ` C ${f2(p1.x + (p2.x - p0.x) / 6)} ${f2(p1.y + (p2.y - p0.y) / 6)} ${f2(p2.x - (p3.x - p1.x) / 6)} ${f2(p2.y - (p3.y - p1.y) / 6)} ${f2(p2.x)} ${f2(p2.y)}`;
  }
  return closed ? d + " Z" : d;
}

const unit = (p: P3): P3 => {
  const l = Math.hypot(p.x, p.y, p.z) || 1;
  return { x: p.x / l, y: p.y / l, z: p.z / l };
};

type Chain = { pts: P3[]; radii: number[] };

function fingerChain(i: number, hand: HandP): Chain {
  const c = clamp(hand.c[i], 0, 1);
  const sp = hand.spread * (1.5 - i) * 17 * RAD;
  // the three joints bend by different amounts: the big knuckle least, the middle joint most
  const f1 = c * 82 * RAD;
  const f2_ = f1 + c * 100 * RAD;
  const f3 = f2_ + c * 62 * RAD;
  const pts: P3[] = [{ x: KX[i], y: KY[i], z: 0 }];
  [f1, f2_, f3].forEach((f, k) => {
    const dir = unit({ x: Math.sin(sp) * Math.cos(f), y: Math.cos(sp) * Math.cos(f), z: Math.sin(f) });
    const p = pts[k];
    pts.push({ x: p.x + dir.x * LEN[i][k], y: p.y + dir.y * LEN[i][k], z: p.z + dir.z * LEN[i][k] });
  });
  const r = FR[i];
  return { pts, radii: [r, r * 0.9, r * 0.8, r * 0.64] };
}

function thumbChain(hand: HandP): Chain {
  const open = clamp(hand.thumb, 0, 1) * 74 * RAD;
  const tc = clamp(hand.tcurl, 0, 1);
  const pts: P3[] = [{ x: 15, y: 13, z: 5 }];
  const lens = [22, 16.5, 13.5];
  const cross = [8, 44, 86];
  const flex = [14, 32, 48];
  for (let k = 0; k < 3; k++) {
    const oa = open - tc * cross[k] * RAD;
    const fz = tc * flex[k] * RAD;
    const dir = unit({ x: Math.sin(oa) * Math.cos(fz), y: Math.cos(oa) * Math.cos(fz), z: Math.sin(fz) });
    const p = pts[k];
    pts.push({ x: p.x + dir.x * lens[k], y: p.y + dir.y * lens[k], z: p.z + dir.z * lens[k] });
  }
  return { pts, radii: [8, 6.8, 5.9, 4.9] };
}

/**
 * One hand, drawn in hand space with the origin at the wrist. Order: (far parts of the fingers), palm,
 * thumb when it lies behind, held item, fingers, thumb. Outlines are merged per part, so there is no line
 * inside a finger segment.
 */
export const Hand = ({ design, hand, thumbSide: ts, ow, size, skin, skinShade, line, held, heldTransform, roll }: Props) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const S = 1.08;
  const o = ow / (size * S);
  const crease = mix(skinShade, line, 0.4);
  const light = mix(skin, "#ffffff", 0.32);
  const r = (roll ?? hand.roll) * RAD;
  const cr = Math.cos(r);
  const sr = Math.sin(r);
  const back = cr > 0.2; // the back of the hand faces the viewer: bent fingers hide behind the palm
  const palmView = cr < -0.3;
  const P = (p: P3) => ({ x: p.x * cr + p.z * sr, y: p.y, d: -p.x * sr + p.z * cr });

  // ---- palm: a slab, drawn as its silhouette ----
  const L: { x: number; y: number }[] = [];
  const R: { x: number; y: number }[] = [];
  for (const [y, wl, wr, tz] of SECS) {
    const cz = 2.2;
    const cx = cz * sr;
    L.push({ x: cx - Math.hypot(wl * cr, tz * sr), y });
    R.push({ x: cx + Math.hypot(wr * cr, tz * sr), y });
  }
  const palmD = smoothPath([...L, ...R.slice().reverse()], true);

  // ---- fingers ----
  const fingers = [0, 1, 2, 3].map((i) => {
    const ch = fingerChain(i, hand);
    const pj = ch.pts.map(P);
    return { i, ch, pj, depth: pj[0].d };
  }).sort((a, b) => b.depth - a.depth); // far finger first
  const segPath = (f: (typeof fingers)[number], k: number) =>
    capsule(f.pj[k], f.ch.radii[k], f.pj[k + 1], f.ch.radii[k + 1]);
  const hidden = (f: (typeof fingers)[number], k: number) => back && k > 0 && f.pj[k + 1].y < PL - 4 && f.pj[k].y < PL + 4 && hand.c[f.i] > 0.35;
  const fingerD = (f: (typeof fingers)[number], pick: (k: number) => boolean) =>
    [0, 1, 2].filter(pick).map((k) => segPath(f, k)).join(" ");

  const th = thumbChain(hand);
  const tj = th.pts.map(P);
  const thumbD = [0, 1, 2].map((k) => capsule(tj[k], th.radii[k], tj[k + 1], th.radii[k + 1])).join(" ");
  // The thumb lies behind the hand when we see the back of it; in every other view it is in front.
  const thumbBehind = cr > 0.55;

  // Between fingers the outline is a soft tone of the skin, not the dark line of the figure: no thick black seams.
  const soft = mix(skinShade, line, 0.5);
  const sh = (d: string, fill: string, lc: string = line, w = 2) => (
    <>
      <path d={d} fill={lc} stroke={lc} strokeWidth={w * o} strokeLinejoin="round" />
      <path d={d} fill={fill} />
    </>
  );
  /**
   * Soft volume (round 7): inside the shape a crescent of shade on the side turned away from the light (up-left), a thin
   * light stripe on the lit edge, and a darker rim at the end. Same trick as in the study: no new outline, only tone.
   */
  const dark = mix(skinShade, "#3a1a0c", 0.25);
  const volume = (d: string, key: string, k = 1) => (
    <g>
      <clipPath id={`${uid}${key}`}><path d={d} /></clipPath>
      <g clipPath={`url(#${uid}${key})`}>
        <path d={d} fill={dark} opacity={0.5} />
        <path d={d} fill={skin} transform={`translate(${f2(-2.6 * k)} ${f2(-1.4 * k)})`} />
        <path d={d} fill="none" stroke={light} strokeWidth={2.4 * k} opacity={0.5} transform={`translate(${f2(1.8 * k)} ${f2(1.6 * k)})`} />
      </g>
    </g>
  );
  const wr = design.wrinkles;
  const GRIPX = 12 * sr; // the item sits towards the palm side of the hand

  const heldEl = held ? <g transform={`translate(${f2(GRIPX * ts)} ${GRIP.y}) ${heldTransform ?? ""}`}>{held}</g> : null;
  return (
    <g transform={`scale(${size * S})`}>
      <g transform={`scale(${ts} 1)`}>
        {/* bent parts of the fingers that go behind the palm (seen from the back) */}
        {fingers.map((f) => {
          const d = fingerD(f, (k) => hidden(f, k));
          return d ? <g key={`h${f.i}`}>{sh(d, mix(skin, skinShade, 0.35), soft, 1.5)}</g> : null;
        })}
        {thumbBehind && sh(thumbD, mix(skin, skinShade, 0.15))}
        {/* palm */}
        {sh(palmD, skin)}
        {volume(palmD, "p", 2.2)}
        {/* the pad of the thumb and the soft web between thumb and finger (palm side) */}
        {palmView && (
          <g>
            <clipPath id={`${uid}pc`}><path d={palmD} /></clipPath>
            <g clipPath={`url(#${uid}pc)`}>
              <ellipse cx={R[2].x - 8} cy={22} rx={10} ry={16} fill={light} opacity={0.3} transform={`rotate(-14 ${f2(R[2].x - 8)} 22)`} />
            </g>
          </g>
        )}
        <path d={palmD} fill={skinShade} opacity={0.16} transform="translate(0 0)" clipPath="none" />
        {/* shade on the little-finger edge, light on the thumb side */}
        <path d={smoothPath([...L.slice(0, 5), { x: L[4].x + 8, y: 46 }, { x: L[0].x + 7, y: 6 }], true)} fill={skinShade} opacity={0.3} />
        {palmView && (
          <g fill="none" stroke={crease} strokeWidth={1.7} strokeLinecap="round" opacity={0.5}>
            <path d="M 14 8 C 10 22 6 30 -6 38" />
            <path d="M -16 28 C -8 32 2 34 10 28" />
            <path d="M -14 40 C -6 42 4 42 12 38" opacity={0.7} />
          </g>
        )}
        {back && (
          <g fill={light} opacity={0.4}>
            {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={KX[i] * cr} cy={KY[i] - 3} rx={4.2} ry={2.8} />)}
          </g>
        )}
        {back && wr > 0.3 && (
          <g fill="none" stroke={crease} strokeWidth={1.4} opacity={0.35 * wr + 0.15}>
            <path d="M 8 12 L 12 46 M 0 14 L 3 48 M -8 14 L -7 46" />
          </g>
        )}

      </g>
      {heldEl}
      <g transform={`scale(${ts} 1)`}>
        {/* fingers, far one first */}
        {fingers.map((f) => {
          const d = fingerD(f, (k) => !hidden(f, k));
          const tip = f.pj[3];
          const pre = f.pj[2];
          const ang = Math.atan2(tip.y - pre.y, tip.x - pre.x);
          return (
            <g key={f.i}>
              {sh(d, skin, soft, 1.5)}
              {volume(d, `f${f.i}`)}
              {/* joint creases where a finger is bent, nail when the back of the hand is seen */}
              {hand.c[f.i] > 0.18 && !back && (
                <path d={`M ${f2(f.pj[1].x - f.ch.radii[1] * 0.6)} ${f2(f.pj[1].y)} q ${f2(f.ch.radii[1] * 0.6)} ${f2(f.ch.radii[1] * 0.4)} ${f2(f.ch.radii[1] * 1.2)} 0`} fill="none" stroke={crease} strokeWidth={1.4} strokeLinecap="round" opacity={0.5} />
              )}
              {cr > 0.3 && hand.c[f.i] < 0.7 && (
                <ellipse
                  cx={tip.x - Math.cos(ang) * 3.6} cy={tip.y - Math.sin(ang) * 3.6} rx={3.6} ry={f.ch.radii[3] * 0.62}
                  transform={`rotate(${f2((ang * 180) / Math.PI)} ${f2(tip.x - Math.cos(ang) * 3.6)} ${f2(tip.y - Math.sin(ang) * 3.6)})`}
                  fill={mix(skin, "#fff4ea", 0.6)} stroke={crease} strokeWidth={0.9} opacity={0.9}
                />
              )}
              <ellipse cx={tip.x} cy={tip.y} rx={f.ch.radii[3] * 0.34} ry={f.ch.radii[3] * 0.28} fill={light} opacity={0.3} />
            </g>
          );
        })}
        {!thumbBehind && (
          <g>
            {sh(thumbD, skin, soft, 1.7)}
            {volume(thumbD, "t")}
            <ellipse cx={tj[3].x} cy={tj[3].y} rx={2.2} ry={1.8} fill={light} opacity={0.3} />
          </g>
        )}
      </g>
    </g>
  );
};
