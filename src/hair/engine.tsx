import { useId } from "react";
import { between, curve, mix as lerpLine, seeded, smallness, turned, useLens, viewTurn, type CharacterDesign, type P, type P3 } from "../shared";
import { mix as tint, n2 } from "../face/color";
import { outlinePath, skullOf } from "./skull3d";

/**
 * The hair engine (round 8). A hairstyle is DATA (`HairData`, see styles.ts): for each side of the head two edges that have a
 * depth, and many fine strands between them, the way `study-face` draws Nora's bob. Nothing else is special:
 *
 * - `a` is the outer edge (the outline against the background, where the hair starts), `b` the inner edge (the hairline, or
 *   the edge along the face). Both have the same number of points in the same order.
 * - `front` has depth (P3) and turns like the face for turns from -1 to 1. `side` (a true profile, looking right) and `back`
 *   are flat; every turn in between is a blend of points, so nothing jumps and a strand keeps its place on the hair.
 * - `modes`: in "along" the strands run along the edges (a bob falls from the crown); in "across" they run from an edge to the
 *   other (short hair grows from the crown towards the hairline). Each view has its own mode; in between both are drawn.
 * - Every random number comes from the index of the strand (`seeded`): nothing flickers from frame to frame.
 */
export type Strip3 = { a: P3[]; b: P3[] };
export type Strip2 = { a: P[]; b: P[] };
export type Mode = "along" | "across";
export type StrandSpec = {
  count: number;
  /** Width range of a strand, head units. */
  width: [number, number];
  /** Sideways size of the wave of a strand. */
  wave: number;
  /** Every n-th strand is a dark one. */
  darkEvery: number;
  /** Curls (small loops) instead of lines. */
  curl?: number;
};
export type HairData = {
  front: { l: Strip3; r: Strip3 };
  side: { l: Strip2; r: Strip2 };
  back: { l: Strip2; r: Strip2 };
  /** Direction of the strands in the front, side and back view. */
  modes: [Mode, Mode, Mode];
  strands: StrandSpec;
  /** How much of the head's swing the tips take (0 = stiff). */
  swing: number;
  /** Where the shine runs (x1 y1 x2 y2, head space) and how strong it is. */
  shine: { line: [number, number, number, number]; light: number };
  /** Darkening towards the outer edge, 0..1. */
  rim?: number;
  /** Round curls along the edges (radius `a` on the outer edge, `b` on the hairline). */
  bumps?: { a: number; b: number };
  /** Hair behind the neck seen in the front view: a polygon. */
  nape?: P[];
  /** A bun or a ponytail: centre in head space (depth negative = behind) and radius. */
  knot?: { at: P3; r: number; tail?: number };
  /** The hair does not cover the face edge: no outline on the hairline, only a soft shadow. */
  softLine?: boolean;
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smooth = (t: number) => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Line = { d: string; w: number; deep: boolean };

/** `m` points evenly spaced along a polyline. */
const resample = (p: readonly P[], m: number): P[] => {
  const len = [0];
  for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const total = len[len.length - 1] || 1;
  const out: P[] = [];
  let k = 0;
  for (let j = 0; j < m; j++) {
    const d = (total * j) / (m - 1);
    while (k < p.length - 2 && len[k + 1] < d) k++;
    const t = clamp((d - len[k]) / (len[k + 1] - len[k] || 1), 0, 1);
    out.push([lerp(p[k][0], p[k + 1][0], t), lerp(p[k][1], p[k + 1][1], t)]);
  }
  return out;
};
const at = (p: readonly P[], u: number): P => {
  const x = clamp(u, 0, 1) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(x));
  return [lerp(p[i][0], p[i + 1][0], x - i), lerp(p[i][1], p[i + 1][1], x - i)];
};

type View = { l: Strip2; r: Strip2; across: number; backness: number };
const rot = (p: P3[], a: number): P[] => p.map((q) => turned(q, a));
const blend = (p: readonly P[], q: readonly P[], t: number): P[] => p.map((v, i): P => [lerp(v[0], q[i][0], t), lerp(v[1], q[i][1], t)]);
const flip = (p: readonly P[]): P[] => p.map(([x, y]): P => [-x, y]);
const mirrored = (v: { l: Strip2; r: Strip2 }) => ({ l: { a: flip(v.r.a), b: flip(v.r.b) }, r: { a: flip(v.l.a), b: flip(v.l.b) } });
const blendStrip = (s: Strip2, t: Strip2, k: number): Strip2 => ({ a: blend(s.a, t.a, k), b: blend(s.b, t.b, k) });
const turnedStrips = (f: HairData["front"], a: number) => ({ l: { a: rot(f.l.a, a), b: rot(f.l.b, a) }, r: { a: rot(f.r.a, a), b: rot(f.r.b, a) } });

/** The edges at a turn: the front turned like the face up to 1, then a blend to the profile (2), then to the back (4). */
export const viewAt = (d: HairData, turn: number): View => {
  const t = Math.min(4, Math.abs(turn));
  const flat = (m: Mode) => (m === "across" ? 1 : 0);
  if (t <= 1) return { ...turnedStrips(d.front, viewTurn(turn)), across: flat(d.modes[0]), backness: 0 };
  const neg = turn < 0;
  const side = neg ? mirrored(d.side) : d.side;
  if (t <= 2) {
    const u = smooth(t - 1);
    const q = turnedStrips(d.front, viewTurn(neg ? -1 : 1));
    return { l: blendStrip(q.l, side.l, u), r: blendStrip(q.r, side.r, u), across: lerp(flat(d.modes[0]), flat(d.modes[1]), u), backness: 0 };
  }
  const back = neg ? mirrored(d.back) : d.back;
  const u = smooth((t - 2) / 2);
  return { l: blendStrip(side.l, back.l, u), r: blendStrip(side.r, back.r, u), across: lerp(flat(d.modes[1]), flat(d.modes[2]), u), backness: smooth((t - 2.2) / 1.4) };
};

/** The angle of a point of the hair that is not on the strips (bun, ponytail): the same as the face up to 1, then on to the full turn. */
export const fullAngle = (turn: number) => {
  const t = Math.abs(turn), s = Math.sign(turn);
  const q = viewTurn(1);
  return s * (t <= 1 ? viewTurn(t) : t <= 2 ? q + (t - 1) * (2 - q) : t) * Math.PI / 4;
};

const alongLines = (a: readonly P[], b: readonly P[], s: StrandSpec, tag: string): Line[] => {
  const n = a.length;
  return Array.from({ length: s.count }, (_, i) => {
    const t = (i + 0.5) / s.count;
    const wave = (j: number) => seeded(`${tag}${i}`, -s.wave, s.wave) * Math.sin(j * 1.1 + t * 9);
    const line = lerpLine(a, b, t).map(([x, y], j): P => [x + wave(j) * (j / (n - 1)), y + (j === n - 1 ? seeded(`e${tag}${i}`, -8, 3) + 5 * Math.sin(t * Math.PI * 5) : 0)]);
    return { d: curve(line), w: seeded(`w${tag}${i}`, s.width[0], s.width[1]), deep: i % s.darkEvery === 0 };
  });
};

const acrossLines = (a: readonly P[], b: readonly P[], s: StrandSpec, tag: string): Line[] => {
  const ra = resample(a, 40), rb = resample(b, 40);
  const out: Line[] = [];
  for (let i = 0; i < s.count; i++) {
    const u = clamp((i + 0.5 + seeded(`j${tag}${i}`, -0.3, 0.3)) / s.count, 0, 1);
    const A = at(ra, u), B = at(rb, u);
    const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    const w = seeded(`w${tag}${i}`, s.width[0], s.width[1]);
    const deep = i % s.darkEvery === 0;
    if (s.curl) {
      const f0 = seeded(`c${tag}${i}`, 0.05, 1), r0 = seeded(`r${tag}${i}`, 0.7, 1.15) * s.curl;
      const cx = A[0] + dx * f0, cy = A[1] + dy * f0, ph = seeded(`p${tag}${i}`, 0, 6.28);
      const pts = Array.from({ length: 9 }, (_, k): P => { const th = ph + k * 0.8, rr = r0 * (1 - k * 0.07); return [cx + Math.cos(th) * rr, cy + Math.sin(th) * rr * 0.9]; });
      out.push({ d: curve(pts), w, deep });
      continue;
    }
    const bend = seeded(`b${tag}${i}`, -1, 1) * s.wave;
    const ext = seeded(`x${tag}${i}`, -0.04, 0.09);
    const line = [0, 0.34, 0.68, 1 + ext].map((f): P => {
      const off = bend * Math.sin(Math.PI * Math.min(1, f)) + s.wave * 0.35 * Math.sin(f * 5 + i) * f;
      return [A[0] + dx * f + nx * off, A[1] + dy * f + ny * off];
    });
    out.push({ d: curve(line), w, deep });
  }
  return out;
};

const tonesOf = (design: CharacterDesign) => ({
  dark: tint(design.hair, "#000000", 0.5),
  mid: tint(design.hair, design.hairShade, 0.55),
  light: tint(design.hairShade, "#ffffff", 0.22),
});

export type HairProps = { design: CharacterDesign; ow: number; turn: number; sway: number; swayLate?: number; data: HairData };

const placer = (d: HairData, sway: number, late: number) => (y: number) => {
  const k = clamp((y + 60) / 280, 0, 1) ** 1.3;
  return 1.1 * d.swing * (sway + (late - sway) * k) * k;
};

const Knot = ({ data, design, ow, turn, sway, behind }: HairProps & { behind: boolean }) => {
  const k = data.knot;
  if (!k) return null;
  const a = fullAngle(turn);
  const [x0, y0, z0] = k.at;
  const x = x0 * Math.cos(a) + z0 * Math.sin(a) + sway * 0.35;
  const depth = z0 * Math.cos(a) - x0 * Math.sin(a);
  if ((depth < -12) !== behind) return null;
  const dark = tint(design.hair, "#000000", 0.5);
  const light = tint(design.hairShade, "#ffffff", 0.3);
  const r = k.r;
  const seed = design.id;
  const arcs = Array.from({ length: 9 }, (_, i) => {
    const t = (i + 0.5) / 9;
    const rr = r * (0.32 + 0.62 * t);
    const th0 = seeded(`ka${seed}${i}`, 0, 6.28);
    const sweep = seeded(`kb${seed}${i}`, 2.4, 3.8);
    const pts = Array.from({ length: 8 }, (_, j): P => { const th = th0 + (sweep * j) / 7; return [x + Math.cos(th) * rr * 0.95, y0 + Math.sin(th) * rr * 0.82]; });
    return <path key={i} d={curve(pts)} fill="none" stroke={i % 3 === 0 ? dark : light} strokeWidth={seeded(`kw${seed}${i}`, 1.2, 2.4)} opacity={i % 3 === 0 ? 0.4 : 0.5} strokeLinecap="round" />;
  });
  return (
    <g>
      {k.tail ? <path d={curve([[x - r * 0.4, y0], [x - r * 0.5 + sway * 0.5, y0 + k.tail * 0.5], [x - r * 0.2 + sway, y0 + k.tail], [x + r * 0.3 + sway, y0 + k.tail * 0.9], [x + r * 0.45 + sway * 0.5, y0 + k.tail * 0.45], [x + r * 0.4, y0]], true)} fill={design.hair} stroke={dark} strokeWidth={ow * 0.8} /> : null}
      <ellipse cx={n2(x)} cy={n2(y0)} rx={r} ry={r * 0.88} fill={tint(design.hair, design.hairShade, 0.5)} stroke={dark} strokeWidth={ow * 0.8} />
      <path d={`M${n2(x + r * 0.2)} ${n2(y0 - r * 0.86)}A${n2(r)} ${n2(r * 0.88)} 0 0 1 ${n2(x + r * 0.2)} ${n2(y0 + r * 0.86)}A${n2(r * 0.7)} ${n2(r * 0.8)} 0 0 0 ${n2(x + r * 0.2)} ${n2(y0 - r * 0.86)}Z`} fill={dark} opacity={0.22} />
      {arcs}
      <path d={curve([[x - r * 0.6, y0 - r * 0.45], [x - r * 0.1, y0 - r * 0.78], [x + r * 0.4, y0 - r * 0.62]])} fill="none" stroke={light} strokeWidth={ow * 1.6} opacity={0.55} strokeLinecap="round" />
    </g>
  );
};

/** Behind the head and neck: the hair that hangs at the back (front and quarter views), and a knot that is behind the head. */
export const EngineBack = (p: HairProps) => {
  const { data, design, ow, turn, sway, swayLate } = p;
  const sw = placer(data, sway, swayLate ?? sway);
  const dark = tint(design.hair, "#000000", 0.5);
  const show = 1 - smooth((Math.abs(turn) - 1) / 0.3);
  const a = viewTurn(turn) * Math.PI / 4;
  return (
    <g>
      {data.nape && show > 0.01 ? <g opacity={show}><path d={curve(data.nape.map(([x, y]): P => [x * Math.cos(a) - 34 * Math.sin(a) + sw(y), y]), true)} fill={dark} stroke={dark} strokeWidth={ow} /></g> : null}
      {behindW(data, turn) > 0.01 ? <StripSet {...p} pick={["r"]} fadeR={behindW(data, turn)} /> : null}
      <Knot {...p} behind />
    </g>
  );
};

/** How much of the far strip of a hanging style (bob, long hair) is drawn behind the head: from 1.3 on the head hides it. */
const behindW = (d: HairData, turn: number) => (d.modes[0] === "along" ? smooth((Math.abs(turn) - 1) / 0.3) * (1 - smooth((Math.abs(turn) - 2) / 0.5)) : 0);

/** The hair over the skull: both strips, the strands, the outline, the shine, and a knot that is in front. */
export const EngineFront = (p: HairProps) => (
  <g>
    <StripSet {...p} pick={["l", "r"]} fadeR={1 - behindW(p.data, p.turn)} />
    <Knot {...p} behind={false} />
  </g>
);

const StripSet = ({ pick, fadeR, ...p }: HairProps & { pick: ("l" | "r")[]; fadeR: number }) => {
  const { data, design, ow, turn, sway, swayLate } = p;
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const lens = useLens();
  const fine = smallness(ow, lens) < 6;
  const sw = placer(data, sway, swayLate ?? sway);
  const v = viewAt(data, turn);
  const { dark, mid, light } = tonesOf(design);
  const rim = data.rim ?? 0.8;
  const place = (q: readonly P[]): P[] => q.map(([x, y]): P => [x + sw(y), y]);
  const [gx1, gy1, gx2, gy2] = data.shine.line;
  const topShade = tint(mid, light, data.shine.light);
  const strips = pick.map((side) => ({ side, a: place(v[side].a), b: place(v[side].b) }));
  const alive = (a: readonly P[], b: readonly P[]) => a.some((q, i) => Math.hypot(q[0] - b[i][0], q[1] - b[i][1]) > 3);
  const aW = v.across, lW = 1 - v.across;
  const t = Math.abs(turn);
  const clipW = data.modes[0] === "across" ? smooth((t - 1) / 0.3) * (1 - smooth((t - 2) / 0.5)) : 0;
  const facePath = clipW > 0.01 ? outlinePath(skullOf(design), clamp(turn, -4, 4)) : "";
  return (
    <g>
      <defs>
        {clipW > 0.01 ? <clipPath id={`${id}x`} clipRule="evenodd"><path clipRule="evenodd" d={`M-2000 -2000H2000V2000H-2000Z ${facePath}`} /><rect x={-2000} y={-2000} width={4000} height={1960} /></clipPath> : null}
        <linearGradient id={`${id}s`} gradientUnits="userSpaceOnUse" x1={gx1} y1={gy1} x2={gx2} y2={gy2}>
          <stop offset="0" stopColor={mid} /><stop offset="0.16" stopColor={topShade} /><stop offset="0.3" stopColor={mid} /><stop offset="0.62" stopColor={design.hair} /><stop offset="0.78" stopColor={design.hairShade} /><stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`${id}r`}><stop offset="0.3" stopColor={dark} stopOpacity="0" /><stop offset="1" stopColor={dark} stopOpacity={rim} /></linearGradient>
        <linearGradient id={`${id}l`}><stop offset="0" stopColor={dark} stopOpacity={rim * 0.7} /><stop offset="0.6" stopColor={dark} stopOpacity="0" /></linearGradient>
      </defs>
      {strips.map(({ side, a, b }) => {
        if (!alive(a, b)) return null;
        const one = (key: string) => {
        const area = between(a, b);
        const bumps = data.bumps;
        const tag = `${design.id}${side}`;
        const lines: { l: Line; k: number }[] = [];
        if (fine) {
          if (aW > 0.02) acrossLines(a, b, data.strands, tag).forEach((l) => lines.push({ l, k: aW }));
          if (lW > 0.02) alongLines(a, b, data.strands, `${tag}n`).forEach((l) => lines.push({ l, k: lW }));
        }
        const dots = (q: readonly P[], r: number, n: number) => resample(q, n).map(([x, y], i) => <circle key={i} cx={n2(x)} cy={n2(y)} r={n2(r * seeded(`bd${tag}${i}`, 0.85, 1.2))} />);
        const hairlineOpacity = (data.softLine ? 0.4 : 0.9) * (1 - v.backness);
        return (
          <g key={key}>
            {data.softLine ? <path d={curve(b)} transform="translate(0 7)" fill="none" stroke={tint(design.skinShade, "#2a1208", 0.5)} strokeWidth={14} strokeLinecap="round" opacity={0.22 * (1 - v.backness)} /> : null}
            {bumps ? <g fill={design.hair} stroke={dark} strokeWidth={ow * 1.7}>{dots(a, bumps.a, 26)}{dots(b, bumps.b, 20)}</g> : null}
            <path d={area} fill={design.hair} stroke={bumps ? design.hair : undefined} strokeWidth={bumps ? 1 : undefined} />
            {bumps ? <g fill={design.hair}>{dots(a, bumps.a - 0.8, 26)}{dots(b, bumps.b - 0.8, 20)}</g> : null}
            <path d={area} fill={`url(#${id}${side})`} />
            {fine ? lines.map(({ l, k }, i) => (
              <path key={i} d={l.d} fill="none" stroke={l.deep ? dark : `url(#${id}s)`} strokeWidth={n2(l.w)} opacity={n2((l.deep ? 0.42 : 0.5) * k)} strokeLinecap="round" />
            )) : [0.3, 0.6].map((t) => <path key={t} d={curve(lerpLine(a, b, t))} fill="none" stroke={`url(#${id}s)`} strokeWidth={9} opacity={0.5} />)}
            {fine && lW > 0.02 && !data.softLine ? [0.2, 0.46, 0.74].map((t) => {
              const line = lerpLine(a, b, t), n = line.length;
              return <path key={t} d={between(line, lerpLine(a, b, t + 0.07).map((q, j) => (j < 2 || j > n - 2 ? line[j] : q)))} fill={dark} opacity={0.5 * lW} />;
            }) : null}
            {bumps ? null : data.softLine ? (
              <g fill="none" strokeLinecap="round">
                <path d={curve(a)} stroke={dark} strokeWidth={ow * 0.8} />
                <path d={curve(b)} stroke={dark} strokeWidth={ow * 0.5} opacity={hairlineOpacity} />
              </g>
            ) : <path d={area} fill="none" stroke={dark} strokeWidth={ow * 0.8} strokeLinejoin="round" />}
          </g>
        );
        };
        // The far side of a turned head goes behind the face: outside the face outline only.
        if (side === "r" && clipW > 0.01) return <g key={side}><g opacity={1 - clipW}>{one("u")}</g><g opacity={clipW} clipPath={`url(#${id}x)`}>{one("c")}</g></g>;
        if (side === "r" && fadeR < 0.99) return fadeR < 0.01 ? null : <g key={side} opacity={fadeR}>{one(side)}</g>;
        return one(side);
      })}
      {v.backness > 0.01 && pick.includes("r") ? <path d={curve(strips[pick.indexOf("r")].b)} fill="none" stroke={design.hair} strokeWidth={ow * 1.8} opacity={v.backness * fadeR} /> : null}
    </g>
  );
};
