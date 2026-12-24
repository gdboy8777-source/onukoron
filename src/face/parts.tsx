import type { ReactElement } from "react";
import { between, curve, seeded, type P, type P3 } from "../shared";
import { mix } from "./color";
import type { MouthParams } from "./mouth";
import { clamp, lerp, smooth, type Model, type View } from "./model";

const n1 = (v: number) => Math.round(v * 10) / 10;
export const op = (v: number) => Math.round(v * 100) / 100;

/** The gradients every part of the face uses; `id` must be unique per head (React `useId`). */
export const Defs = ({ id, M }: { id: string; M: Model }) => {
  const c = M.c;
  return (
    <defs>
      <radialGradient id={`${id}face`} cx="0.36" cy="0.34" r="0.78">
        <stop offset="0" stopColor={c.light} /><stop offset="0.5" stopColor={c.skin} /><stop offset="1" stopColor={c.shade} />
      </radialGradient>
      <radialGradient id={`${id}soft`}><stop offset="0" stopColor={c.shade} stopOpacity="0.75" /><stop offset="1" stopColor={c.shade} stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}socket`}><stop offset="0" stopColor={c.shade} stopOpacity="0.55" /><stop offset="0.6" stopColor={c.shade} stopOpacity="0.25" /><stop offset="1" stopColor={c.shade} stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}glow`}><stop offset="0" stopColor={c.light} stopOpacity="0.9" /><stop offset="1" stopColor={c.light} stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}blush`}><stop offset="0" stopColor={c.blush} stopOpacity="0.42" /><stop offset="1" stopColor={c.blush} stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}iris`}><stop offset="0.3" stopColor={c.irisDark} /><stop offset="0.75" stopColor={c.iris} /><stop offset="1" stopColor={c.irisRim} /></radialGradient>
      <linearGradient id={`${id}lipU`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c.lipLight} stopOpacity="0.85" /><stop offset="0.0" stopColor={c.lip} /><stop offset="1" stopColor={c.lipDark} /></linearGradient>
      <linearGradient id={`${id}lipL`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c.lipLight} /><stop offset="1" stopColor={c.lip} /></linearGradient>
    </defs>
  );
};

// ---- nose ---------------------------------------------------------------------------------------
export const noseY = (M: Model) => 57 + (M.noseK - 1) * 6 + (M.child ? 4 : 0);

export const Nose = ({ id, M, V, flare, fine }: { id: string; M: Model; V: View; flare: number; fine: boolean }) => {
  const c = M.c;
  const ty = noseY(M);
  const k = Math.pow(M.noseK, 0.7) * (1 + 0.08 * flare);
  const [nx] = V.at([0, 0, M.noseTip]);
  const [nb] = V.at([0, 0, M.noseBridge]);
  const fw = 1 - smooth(V.m * 1.4);
  const pw = smooth((V.m - 0.3) / 0.7);
  const s = V.s;
  const tip = s > 0 ? V.edge(ty).r : V.edge(ty).l;
  const d = ty - 57;
  return (
    <g opacity={op(V.vis)}>
      {fw > 0.02 && (
        <g opacity={op(fw)}>
          <ellipse cx={n1(nx + 17 * k)} cy={n1(48 + d)} rx={24 * k} ry={38} fill={`url(#${id}soft)`} opacity={0.75} />
          <path d={`M${n1(nb + 13 * k)} -8Q${n1(nb + 9 * k)} ${n1(26 + d)} ${n1(nx + 19 * k)} ${n1(56 + d)}Q${n1(nx + 8 * k)} ${n1(34 + d)} ${n1(nb + 5 * k)} -8Z`} fill={c.shade} opacity={0.32} />
          <ellipse cx={nx} cy={80 + d} rx={34 * k} ry={12} fill={`url(#${id}soft)`} opacity={0.9} />
          <ellipse cx={lerp(nb, nx, 0.6) - 3} cy={34 + d} rx={8} ry={34} fill={`url(#${id}glow)`} opacity={0.6} />
          <ellipse cx={nx - 3} cy={57 + d} rx={12 * k} ry={9} fill={`url(#${id}glow)`} />
          <path d={`M${n1(nx - 25 * k)} ${n1(56 + d)}Q${n1(nx - 32 * k)} ${n1(70 + d)} ${n1(nx - 21 * k)} ${n1(74 + d)}M${n1(nx + 24 * k)} ${n1(56 + d)}Q${n1(nx + 31 * k)} ${n1(70 + d)} ${n1(nx + 20 * k)} ${n1(74 + d)}`} fill="none" stroke={c.line} strokeWidth={2.4} opacity={0.7} strokeLinecap="round" />
          <path d={`M${n1(nx - 8 * k)} ${n1(77 + d)}Q${n1(nx)} ${n1(82 + d)} ${n1(nx + 8 * k)} ${n1(77 + d)}`} fill="none" stroke={c.line} strokeWidth={2.2} opacity={0.7} strokeLinecap="round" />
          {([-1, 1] as const).map((sd) => {
            const rx = 6.5 * k * clamp(V.wide(sd * 13), 0.3, 1.1);
            return V.wide(sd * 13) > 0.12 ? <ellipse key={sd} cx={n1(nx + sd * 13 * k * clamp(V.wide(sd * 13), 0.4, 1))} cy={n1(74 + d)} rx={n1(rx)} ry={3.6 + flare * 0.9} fill="#4a2015" transform={`rotate(${sd * 14} ${n1(nx + sd * 13 * k)} ${n1(74 + d)})`} /> : null;
          })}
        </g>
      )}
      {pw > 0.02 && (
        <g opacity={op(pw)}>
          <ellipse cx={n1(tip - s * 8)} cy={n1(ty + 26)} rx={30} ry={11} fill={`url(#${id}soft)`} opacity={0.7} />
          <path d={`M${n1(tip - s * 4)} ${n1(ty - 36)}L${n1(tip - s * 9)} ${n1(ty - 6)}`} stroke={`url(#${id}glow)`} strokeWidth={7} strokeLinecap="round" opacity={0.7} fill="none" />
          <ellipse cx={n1(tip - s * 8)} cy={n1(ty - 2)} rx={9} ry={7} fill={`url(#${id}glow)`} />
          <path d={`M${n1(tip - s * 34 * k)} ${n1(ty - 10)}Q${n1(tip - s * 40 * k)} ${n1(ty + 10)} ${n1(tip - s * 20 * k)} ${n1(ty + 15)}`} fill="none" stroke={c.line} strokeWidth={2.4} opacity={0.65} strokeLinecap="round" />
          <path d={`M${n1(tip - s * 18 * k)} ${n1(ty + 19)}Q${n1(tip - s * 6)} ${n1(ty + 22)} ${n1(tip - s * 1)} ${n1(ty + 17)}`} fill="none" stroke={c.line} strokeWidth={2.2} opacity={0.6} strokeLinecap="round" />
          <ellipse cx={n1(tip - s * 17 * k)} cy={n1(ty + 15)} rx={5.2 * k} ry={3} fill="#4a2015" transform={`rotate(${-s * 18} ${n1(tip - s * 17 * k)} ${n1(ty + 15)})`} />
        </g>
      )}
      {fine ? null : null}
    </g>
  );
};

// ---- mouth in the front and quarter view ------------------------------------------------------
export const FrontMouth = ({ id, M, m, fine, open, skew = 0, wide = 1 }: { id: string; M: Model; m: MouthParams; fine: boolean; open: number; skew?: number; wide?: number }) => {
  const c = M.c;
  const h = m.w * 0.86 * M.mouthW;
  const u = m.up;
  const l = Math.max(m.lo, m.up);
  const gap = l - u;
  const cy = clamp(m.cl * 0.8, -20, 12);
  // Men: a thinner upper lip; children: small, soft lips.
  const tu = m.tu * (0.5 + M.lipK * 0.5) * (M.masc && !M.child ? 0.72 : M.child ? 0.8 : 1), tl = m.tl * (0.5 + M.lipK * 0.5) * (M.masc && !M.child ? 0.88 : M.child ? 0.8 : 1);
  const xs = [-1, -0.39, 0, 0.39, 1];
  const xl = [-1, -0.5, 0, 0.5, 1];
  // The two sides are never the same: one corner is a little higher (`skew`, in px).
  const tilt = (pts: P[], f: number[]): P[] => pts.map(([x, y], i): P => [x, y - f[i] * skew]);
  const upperIn: P[] = tilt(xs.map((f, i) => [f * h, i === 0 || i === 4 ? cy : i === 2 ? u : u - 2.2 + (cy - u) * 0.06]), xs);
  const lowerIn: P[] = tilt(xl.map((f, i) => [f * h, i === 0 || i === 4 ? cy : i === 2 ? l : l - 2]), xl);
  const upperOut: P[] = tilt(xs.map((f, i) => [f * h, i === 0 || i === 4 ? cy : i === 2 ? u - tu * 0.8 : u - 2.5 - tu * 1.1]), xs);
  const lowerOut: P[] = tilt(xl.map((f, i) => [f * h, i === 0 || i === 4 ? cy : i === 2 ? l + tl * 1.15 : l - 2 + tl]), xl);
  const mouth = between(upperIn, lowerIn);
  // Talking: the teeth are a narrow band in the shade of the lip. A laugh or fear (`wide`) shows them whole.
  const teethH = Math.min(gap * lerp(0.5, 1, wide), lerp(7, 15, wide) * m.teeth);
  const lowH = Math.min(gap * lerp(0.2, 0.7, wide), lerp(3, 11, wide) * m.teethLow);
  const tooth = mix(wide > 0.5 ? "#fbf3e8" : "#f3e6d6", c.lip, lerp(0.22, 0.04, wide));
  const toothLow = mix(wide > 0.5 ? "#f4ece0" : "#e8d9c8", c.lip, lerp(0.3, 0.06, wide));
  const tongue = Math.min(gap * 0.5, 22) * m.tongue;
  return (
    <g>
      <ellipse cx={0} cy={n1(l + tl + 5)} rx={n1(h * 0.78)} ry={9} fill={`url(#${id}soft)`} />
      {gap > 0.4 && (
        <>
          <clipPath id={`${id}mouth`}><path d={mouth} /></clipPath>
          <path d={mouth} fill="#3a1016" />
          <g clipPath={`url(#${id}mouth)`}>
            {m.teeth > 0.05 && <path d={`M${-h - 4} ${u - 12}H${h + 4}V${n1(u + teethH)}Q0 ${n1(u + teethH + 5 * Math.min(1, teethH / 8))} ${-h - 4} ${n1(u + teethH)}Z`} fill={tooth} />}
            {!fine && m.teeth > 0.05 && teethH > 4 && [-0.55, -0.27, 0, 0.27, 0.55].map((f) => <path key={f} d={`M${n1(f * h)} ${u - 2}V${n1(u + teethH)}`} stroke="#cdbfb2" strokeWidth={1} />)}
            {lowH > 0.5 && <path d={`M${-h - 4} ${n1(l - lowH)}Q0 ${n1(l - lowH - 4)} ${h + 4} ${n1(l - lowH)}V${l + 6}H${-h - 4}Z`} fill={toothLow} />}
            {tongue > 0.5 && <ellipse cx={0} cy={n1(l - tongue * 0.1 + 1)} rx={n1(Math.min(h * 0.62, 24))} ry={n1(tongue)} fill="#c25a58" />}
            <path d={`M${-h} ${u - 4}H${h}V${u + 4}Q0 ${u + 8} ${-h} ${u + 4}Z`} fill="#2a0a10" opacity={0.28 + 0.2 * (1 - wide)} />
            {/* The corners of the mouth cavity stay in shadow: a soft dark at both ends. */}
            {wide < 0.9 && [-1, 1].map((sd) => <ellipse key={sd} cx={n1(sd * h * 0.9)} cy={n1((u + l) / 2)} rx={n1(h * 0.22)} ry={n1(Math.max(3, gap * 0.6))} fill="#2a0a10" opacity={0.45 * (1 - wide)} />)}
          </g>
        </>
      )}
      <path d={between(lowerIn, lowerOut)} fill={`url(#${id}lipL)`} />
      <path d={between(upperOut, upperIn)} fill={`url(#${id}lipU)`} />
      {!fine && Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${n1(-h * 0.5 + i * h * 0.125)} ${n1(l + 3)}v${n1(seeded(`lp${i}`, 2, tl * 0.55))}`} stroke={c.lipDark} strokeWidth={0.9} opacity={0.35} />)}
      <ellipse cx={n1(-h * 0.18)} cy={n1(l + tl * 0.6)} rx={n1(h * 0.28)} ry={n1(Math.max(1.4, tl * 0.2))} fill="#ffd9cc" opacity={M.child || M.masc ? 0.18 : 0.45} />
      <path d={curve(upperIn)} fill="none" stroke={c.lipDark} strokeWidth={gap > 0.4 ? 2.2 : 2.6} strokeLinecap="round" opacity={0.95} />
      <path d={curve(lowerIn)} fill="none" stroke={c.lipDark} strokeWidth={1.2} strokeLinecap="round" opacity={gap > 0.4 ? 0.5 : 0} />
      <circle cx={-h - 1.5} cy={cy + skew} r={1.8} fill={c.lipDark} opacity={0.5} />
      <circle cx={h + 1.5} cy={cy - skew} r={1.8} fill={c.lipDark} opacity={0.5} />
      {open > 99 ? null : null}
    </g>
  );
};

// ---- ear ----------------------------------------------------------------------------------------
/** The outer rim of an ear in its own side view: x towards the face, y down; the helix lies at the back (left). */
const EAR: P[] = [[17, -8], [15, -26], [6, -38], [-8, -41], [-20, -33], [-25, -14], [-22, 8], [-14, 28], [-4, 40], [6, 40], [14, 28], [17, 10]];
const EAR_IN: P[] = [[10, -6], [9, -20], [1, -28], [-10, -26], [-16, -12], [-14, 6], [-8, 22], [-1, 30], [6, 24], [9, 8]];

export const Ear = ({ M, V, sd, over, outline, fine }: { M: Model; V: View; sd: 1 | -1; over: boolean; outline: number; fine: boolean }) => {
  const c = M.c;
  const near = sd !== V.s;
  if (over !== near) return null;
  if (V.vis < 0.02 && V.b >= 1) return null;
  const k = M.earK;
  const place = (pt: P, scale = 1): P => {
    const out = clamp((17 - pt[0]) / 43, 0, 1);
    const p: P3 = [sd * (M.earX - 2 + 16 * out * scale), M.earY + pt[1] * k * 0.95, -22 + pt[0] * k];
    return V.at(p);
  };
  const rim = EAR.map((p) => place(p));
  const inner = EAR_IN.map((p) => place(p, 0.7));
  // The ear lies flat against the head when seen from the front: then it is a thin shape, so the stroke gets thinner.
  const xs = rim.map((p) => p[0]);
  const width = Math.max(...xs) - Math.min(...xs);
  if (width < 3) return null;
  const sw = Math.max(1.4, Math.min(outline, outline * (0.5 + width / 60)));
  return (
    <g>
      <path d={curve(rim, true)} fill={c.skin} stroke={c.line} strokeWidth={sw} strokeLinejoin="round" />
      <path d={curve(inner, true)} fill={c.shade} opacity={0.62} />
      {!fine && width > 14 && <path d={curve([place([-17, -24]), place([-21, -8]), place([-16, 16]), place([-4, 32])])} fill="none" stroke={c.line} strokeWidth={Math.max(1.2, sw * 0.5)} strokeLinecap="round" opacity={0.5} />}
      {near && width > 20 && <ellipse cx={op(place([-2, 24])[0])} cy={op(place([-2, 24])[1])} rx={5} ry={7} fill={c.deep} opacity={0.35} />}
    </g>
  );
};

// ---- beard --------------------------------------------------------------------------------------
const FullBeard = ({ id, M, V, fine }: { id: string; M: Model; V: View; fine: boolean }) => {
  const amount = M.beard;
  if (amount <= 0.02 || V.vis < 0.05) return null;
  const full = smooth((amount - 0.5) / 0.4);
  const raise = full * 14;
  const edge: P3[] = [[-124, -20, 0], [-112, 30, 8], [-84, 74 - raise, 25], [-50, 100 - raise, 70], [-24, 106 - raise * 0.5, 92], [0, 100 - raise * 0.2, 98], [24, 106 - raise * 0.5, 92], [50, 100 - raise, 70], [84, 74 - raise, 25], [112, 30, 8], [124, -20, 0]];
  const pathFor = (dy: number, dx: number) => {
    const up = edge.map((p): P => V.at([p[0] * (1 - Math.sign(p[0]) * dx / 120), p[1] + dy, p[2]]));
    return `${curve(up)}L${n1(up[up.length - 1][0] + 20)} 260L${n1(up[0][0] - 20)} 260Z`;
  };
  const d = pathFor(0, 0);
  const dInner = pathFor(18, 10);
  const col = M.c.hair;
  const opacity = full > 0.5 ? 0.94 : clamp(0.1 + amount * 0.25, 0, 0.5);
  return (
    <g opacity={op(V.vis)}>
      <defs>
        <pattern id={`${id}dots`} patternUnits="userSpaceOnUse" width={9} height={8}>
          <circle cx={1.4} cy={1.6} r={1.05} fill={col} /><circle cx={5.6} cy={3.1} r={0.9} fill={col} /><circle cx={3} cy={5.6} r={1} fill={col} />
          <circle cx={7.4} cy={6.4} r={0.8} fill={col} /><circle cx={7.6} cy={0.6} r={0.7} fill={col} /><circle cx={0.6} cy={4.2} r={0.7} fill={col} />
        </pattern>
      </defs>
      <path d={d} fill={col} opacity={op(opacity * (full > 0.5 ? 1 : 0.5))} />
      {full <= 0.5 && <path d={dInner} fill={col} opacity={op(opacity * 0.7)} />}
      {full <= 0.5 && !fine && <path d={dInner} fill={`url(#${id}dots)`} opacity={clamp(0.25 + amount, 0, 0.8)} />}
      {full > 0.5 && !fine && <path d={d} fill="none" stroke={M.c.browDark} strokeWidth={2} />}
    </g>
  );
};

/**
 * Stubble and beards (round 8). Light stubble is a soft shade over the lower face: a radial fade (no edge line), with a
 * little grain on top; it follows the outline of the view, so in the side view it covers cheek and jaw up to the ear.
 * A full beard (amount over 0.5) keeps its solid shape.
 */
export const Beard = ({ id, M, V, fine }: { id: string; M: Model; V: View; fine: boolean }) => {
  const amount = M.beard;
  if (amount <= 0.02 || V.vis < 0.05) return null;
  if (amount > 0.78) return <FullBeard id={id} M={M} V={V} fine={fine} />;
  const e = V.edge(110);
  const cx = (e.l + e.r) / 2;
  const rx = Math.max(40, (e.r - e.l) / 2 * 1.06);
  const col = mix(M.c.hair, M.c.shade, 0.5);
  const k = clamp(0.2 + amount * 0.75, 0, 0.75);
  return (
    <g opacity={op(V.vis)}>
      <defs>
        <radialGradient id={`${id}stub`}>
          <stop offset="0" stopColor={col} stopOpacity={op(k)} />
          <stop offset="0.55" stopColor={col} stopOpacity={op(k * 0.8)} />
          <stop offset="1" stopColor={col} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}stubm`}><stop offset="0" stopColor="#fff" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.85" /><stop offset="1" stopColor="#000" /></radialGradient>
        <mask id={`${id}stubmask`} maskUnits="userSpaceOnUse" x={-300} y={-100} width={600} height={400}><ellipse cx={n1(cx)} cy={150} rx={n1(rx)} ry={118} fill={`url(#${id}stubm)`} /></mask>
        <pattern id={`${id}grain`} patternUnits="userSpaceOnUse" width={9} height={8}>
          <circle cx={1.4} cy={1.6} r={1.05} fill={col} /><circle cx={5.6} cy={3.1} r={0.9} fill={col} /><circle cx={3} cy={5.6} r={1} fill={col} />
          <circle cx={7.4} cy={6.4} r={0.8} fill={col} /><circle cx={7.6} cy={0.6} r={0.7} fill={col} /><circle cx={0.6} cy={4.2} r={0.7} fill={col} />
        </pattern>
      </defs>
      <ellipse cx={n1(cx)} cy={150} rx={n1(rx)} ry={118} fill={`url(#${id}stub)`} />
      {!fine && <rect x={-300} y={-100} width={600} height={400} fill={`url(#${id}grain)`} mask={`url(#${id}stubmask)`} opacity={op(0.2 + amount * 0.6)} />}
    </g>
  );
};

// ---- glasses ------------------------------------------------------------------------------------
export const Glasses = ({ M, V, color }: { M: Model; V: View; color: string }) => {
  const out: ReactElement[] = [];
  const hw = 48 * M.eyeW, hh = 40 * M.eyeH;
  for (const sd of [-1, 1] as const) {
    const w = V.wide(sd * M.eyeX);
    if (w < 0.12) continue;
    const pts: P[] = Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      const cx = Math.cos(a), cy = Math.sin(a);
      const sx = Math.sign(cx) * Math.pow(Math.abs(cx), 0.7), sy = Math.sign(cy) * Math.pow(Math.abs(cy), 0.7);
      return V.at([sd * M.eyeX + sx * hw, M.eyeY + sy * hh, 88]);
    });
    out.push(<path key={sd} d={curve(pts, true)} fill="#dff0ff" fillOpacity={0.14} stroke={color} strokeWidth={4.5} strokeLinejoin="round" />);
  }
  const bridge = [-1, 0, 1].map((u) => V.at([u * 22, M.eyeY - 6 - (1 - Math.abs(u)) * 4, 94]));
  if (V.m < 0.7) out.push(<path key="b" d={curve(bridge)} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" />);
  for (const sd of [-1, 1] as const) {
    const a = V.at([sd * (M.eyeX + hw), M.eyeY - 6, 82]);
    const e = V.at([sd * (M.earX - 4), M.earY - 6, -22]);
    out.push(<path key={`a${sd}`} d={`M${n1(a[0])} ${n1(a[1])}L${n1(e[0])} ${n1(e[1])}`} stroke={color} strokeWidth={4} strokeLinecap="round" opacity={sd === V.s ? 0.6 : 1} />);
  }
  return <g opacity={op(V.vis)}>{out}</g>;
};

// ---- soft folds (age, laughter, worry) ----------------------------------------------------------
/** A fold is a soft dark band with a thin light edge beside it, never a hard line. */
export const Fold = ({ d, M, w = 4.5, o }: { d: string; M: Model; w?: number; o: number }) => {
  if (o < 0.02) return null;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={M.c.shade} strokeWidth={w} opacity={op(o * 0.55)} />
      <path d={d} stroke={M.c.deep} strokeWidth={w * 0.3} opacity={op(o * 0.45)} />
      <path d={d} stroke={M.c.light} strokeWidth={w * 0.5} opacity={op(o * 0.5)} transform={`translate(${n1(w * 0.5)} ${n1(w * 0.6)})`} />
    </g>
  );
};
