import { useId } from "react";
import { curve, type P, type P3 } from "../shared";
import type { FaceProps } from "../shared/types";
import { Brow, Eye } from "./eyes";
import { clamp, eyeFit, lerp, modelOf, smooth, viewOf } from "./model";
import { Defs, Fold, FrontMouth, Nose, noseY, op } from "./parts";
import { mouthGap, type MouthParams } from "./mouth";
import { restMouth } from "./expressions";
import { ProfileMouth } from "./profileMouth";
import { faceStateAt } from "./state";
import { seeded, smallness, useLens } from "../shared";

export { curve } from "../shared";
const n1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Features only: brows, eyes, nose, mouth, cheeks, soft folds, tears. No skull, no hair, no ears (they are drawn by `Head`).
 * Drawn like `src/check/study.tsx` and turned with `viewOf` (model.ts): every feature is a point with a depth, so both eyes
 * stay whole from turn -1 to 1 and nothing jumps. Pure function of its props: the same frame always draws the same picture.
 * `outline` (2 in head units for a normal head; more than 6 means a head under 130 px high) switches the fine texture off.
 */
export const Face = (props: FaceProps & { outline?: number }) => {
  const { design } = props;
  const id = `f${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const M = modelOf(design);
  const turn = clamp(props.turn ?? 0, -4, 4);
  const V = viewOf(M, turn);
  const lens = useLens();
  const fine = smallness(props.outline ?? 2, lens) > 5;
  const st = faceStateAt({ ...props, turn: clamp(turn, -1, 1) });
  const e = st.expr;
  const s = V.s;
  const f = props.frame;

  const tremble = e.wet * Math.sin(f * 1.9) * 1.4 + e.wet * Math.sin(f * 0.7) * 0.8;
  const laughY = e.shake * (Math.abs(Math.sin(f * 0.62)) * 7 - 2);
  const m: MouthParams = {
    ...st.mouth,
    tl: st.mouth.tl + tremble,
    up: st.mouth.up - st.breath * 1.6 + st.life.swallow * 0.8,
    lo: Math.min(st.mouth.lo + laughY * 0.9 + tremble * 0.6 + st.breath * 3.2 - st.life.swallow * 0.6, 60),
    w: st.mouth.w - st.life.swallow * 1.5,
  };
  // Only a laugh, a shout or fear opens the mouth wide with a full row of teeth; talking is small (round 8).
  const wide = clamp(Math.max(mouthGap(restMouth(e)) / 26, e.shake), 0, 1);
  const mouthY = M.mouthY + st.jaw + laughY * 0.5;
  const smile = clamp((-e.m_cl - 1) / 16, 0, 1.2);
  const worry = clamp(-(e.bTilt + 3) / 20, 0, 1.2);
  // Round 8: a child has no folds at all; a young adult only shows them with a strong feeling; Rosa (old) always, a little.
  const age = clamp(Math.max(M.wrinkles, M.age === "elder" ? 0.4 : 0), 0, 1);
  const young = M.age !== "elder" && M.wrinkles < 0.3;
  const ageK = M.child ? 0 : young ? 0.7 : 1;
  const strong = (x: number, from = 0.5) => (young ? smooth((x - from) / 0.45) : x);

  // ---- eyes and brows ----
  const cover = e.eCover + st.life.cover;
  const eyeNodes = ([-1, 1] as const).map((sd) => {
    const { x, w, near } = eyeFit(M, V, sd);
    if (w === 0) return null;
    const asym = sd * 0.5 + seeded(`${design.id}|eye`, -1, 1);
    const eyeEl = (
      <Eye id={id} M={M} side={sd} x={x} y={M.eyeY + sd * 0.6 * (seeded(`${design.id}|ey`, 0, 1) - 0.5)} w={w * M.eyeW * (1 + asym * 0.012)} h={0.93 * M.eyeH * lerp(1, 0.84, near ? V.m : 0)}
        e={e} cover={cover} blink={st.blink} gaze={st.gaze} bias={s * 15 * V.m} fine={fine} asym={asym} />
    );
    if (near) return <g key={sd}>{eyeEl}</g>;
    // The nose bridge hides the inner corner of the far eye.
    const bx = V.at([s * 10, M.eyeY, M.noseBridge])[0];
    return (
      <g key={sd} clipPath={`url(#${id}far)`}>
        <clipPath id={`${id}far`}><rect x={s > 0 ? bx : bx - 400} y={-200} width={400} height={400} /></clipPath>
        {eyeEl}
      </g>
    );
  });
  const browNodes = ([-1, 1] as const).map((sd) => {
    const w = V.wide(sd * (M.eyeX + 1));
    const near = sd !== s;
    const ww = near ? Math.max(w, 0.4 * V.m) : w;
    if (ww < (near ? 0.1 : 0.28)) return null;
    const lift = (sd < 0 ? e.bYL + st.life.browL : e.bYR + st.life.browR) + st.emphasis - worry * 3 - smile * 2 - st.breath * 2.2;
    const x = V.at([sd * (M.eyeX + 1), 0, M.browZ])[0] - s * 8 * V.m * (near ? 1 : 0);
    return <Brow key={sd} M={M} side={sd} x={x} y={M.browY} w={ww * Math.pow(M.eyeW, 0.6)} e={e} fine={fine} lift={lift} />;
  });

  // ---- folds: young faces only show them with a feeling; old faces always, a little ----
  const folds = clamp(Math.max(strong(e.crNasal * 0.9, 0.4), age * 0.6), 0, 1) * ageK;
  const foldFor = (sd: -1 | 1) => {
    const w = V.wide(sd * 50);
    if (w < 0.2) return null;
    const pts: P[] = [V.at([sd * 33, 72, 100]), V.at([sd * (50 + smile * 6), 94, 88]), V.at([sd * (54 + smile * 8), mouthY - 6, 80])];
    return <Fold key={sd} M={M} d={curve(pts)} w={4 + age * 2} o={((young ? 0 : 0.06) + folds * 0.5 + (young ? 0 : worry * 0.12)) * clamp(w, 0, 1)} />;
  };
  const foreheadLines = clamp(Math.max(strong(e.crForehead, 0.4), age * 0.7), 0, 1) * ageK;
  const glab = clamp(Math.max(strong(e.crGlab, 0.3), age * 0.2), 0, 1) * (M.child ? 0.3 : 1);
  const cheekAlpha = clamp(e.blush / 0.38, 0, 2.3);

  // Crooked mouth: a little by nature, more when one brow is higher than the other (suspicion, doubt, thought).
  const skew = seeded(`${design.id}|skew`, -1, 1) * (0.8 + Math.abs(m.cl) * 0.14) + clamp((e.bYL - e.bYR) * 0.14, -4, 4);
  const tearSide = (s === 1 ? -1 : 1) as -1 | 1;
  const profile = smooth((V.m - 0.5) / 0.45);
  const frontMouth = 1 - smooth((V.m - 0.45) / 0.4);
  const mx = V.at([0, 0, 100])[0];
  const mw = Math.max(0.2, V.wide(0)) * 1;
  const edge = V.edge(mouthY);

  return (
    <g transform={`translate(${n1(e.shake * Math.sin(f * 0.62) * 2.2)} ${n1(st.life.nodY + e.shake * Math.abs(Math.sin(f * 0.62)) * 3.5)}) rotate(${n1(st.life.roll + e.shake * Math.sin(f * 0.31) * 1.2)})`} opacity={1}>
      <Defs id={id} M={M} />
      <clipPath id={`${id}skin`}><path d={V.path} /></clipPath>
      <g clipPath={`url(#${id}skin)`} opacity={op(V.vis)}>
        {([-1, 1] as const).map((sd) => {
          const w = V.wide(sd * 68);
          if (w < 0.1) return null;
          return <ellipse key={sd} cx={n1(V.at([sd * 68, 0, 68])[0])} cy={n1(64 - smile * 5)} rx={n1(46 * w)} ry={32} fill={`url(#${id}blush)`} opacity={op(Math.min(1, cheekAlpha))} />;
        })}
        {/* Soft folds. */}
        {foreheadLines > 0.04 && [0, 1, 2].map((i) => {
          const y = M.browY - 24 - i * 17;
          const pts: P[] = [-1, -0.5, 0, 0.5, 1].map((u) => V.at([u * (62 - i * 7), y - 6 * (1 - u * u), 70]));
          return <Fold key={i} M={M} d={curve(pts)} w={4} o={foreheadLines * (age > 0.3 ? 0.5 : 0.32) * (1 - i * 0.2)} />;
        })}
        {glab > 0.04 && ([-1, 1] as const).map((sd) => {
          const pts: P[] = [V.at([sd * 9, M.browY + 8, 90]), V.at([sd * 12, M.browY + 22, 92]), V.at([sd * 8, M.browY + 36, 94])];
          return V.wide(sd * 10) > 0.3 ? <Fold key={sd} M={M} d={curve(pts)} w={4} o={glab * 0.55} /> : null;
        })}
        {([-1, 1] as const).map((sd) => {
          const w = V.wide(sd * M.eyeX);
          if (w < 0.25) return null;
          const bags = clamp(Math.max(strong(e.crBags, 0.45) * 0.5, age * 0.65), 0, 1) * ageK;
          const crow = clamp(Math.max(strong(e.crCrow, 0.45), age * 0.7), 0, 1) * ageK;
          const [ex] = V.at([sd * M.eyeX, 0, 82]);
          return (
            <g key={sd}>
              {bags > 0.05 && <Fold M={M} d={curve([[ex - 28 * w, M.eyeY + 34], [ex, M.eyeY + 41], [ex + 28 * w, M.eyeY + 33]])} w={5} o={bags * 0.5} />}
              {crow > 0.05 && [-1, 0, 1].map((i) => <Fold key={i} M={M} d={curve([[ex + sd * 44 * w, M.eyeY + i * 9 - 2], [ex + sd * 58 * w, M.eyeY + i * 15 - 4]])} w={2.6} o={crow * 0.55} />)}
            </g>
          );
        })}
        {([-1, 1] as const).map(foldFor)}
      </g>

      <g clipPath={`url(#${id}skin)`} opacity={op(V.vis)}>{eyeNodes}</g>
      <g opacity={op(V.vis)}>{browNodes}</g>
      <g clipPath={`url(#${id}skin)`}><Nose id={id} M={M} V={V} flare={e.noseFlare + st.breath * 0.5} fine={fine} /></g>

      {V.vis > 0.02 && e.wet > 0.2 && (() => {
        const side = tearSide;
        const a = (f % 80) / 80;
        const y0 = M.eyeY + 24, y1 = y0 + 14 + a * 70;
        const p0 = V.at([side * (M.eyeX - 6), y0, 82]);
        const p1 = V.at([side * (M.eyeX - 6 + a * 5), y1, 80]);
        if (V.wide(side * M.eyeX) < 0.3) return null;
        const [x, y] = p1;
        return (
          <g opacity={op(e.wet * V.vis * (1 - 0.7 * a * a * a))}>
            <path d={`M${n1(p0[0])} ${n1(p0[1])}L${n1(x)} ${n1(y)}`} stroke="#cfe6f2" strokeWidth={3.2} strokeLinecap="round" opacity={0.6} />
            <path d={`M${n1(x)} ${n1(y - 8)}C${n1(x + 5)} ${n1(y - 1)} ${n1(x + 5)} ${n1(y + 7)} ${n1(x)} ${n1(y + 7)}C${n1(x - 5)} ${n1(y + 7)} ${n1(x - 5)} ${n1(y - 1)} ${n1(x)} ${n1(y - 8)}Z`} fill="#d9eef8" stroke="#8fb7cc" strokeWidth={1.6} />
            <ellipse cx={n1(x - 1.5)} cy={n1(y + 1)} rx={1.4} ry={2.4} fill="#fff" opacity={0.9} />
          </g>
        );
      })()}

      {frontMouth > 0.02 && V.vis > 0.02 && (
        <g opacity={op(frontMouth * V.vis)} transform={`translate(${n1(mx)} ${n1(mouthY)}) scale(${mw.toFixed(3)} 1)`}>
          <FrontMouth id={id} M={M} m={m} fine={fine} open={st.speaking} skew={skew} wide={wide} />
        </g>
      )}
      {profile > 0.02 && V.vis > 0.02 && (
        <g opacity={op(profile * V.vis)} transform={`translate(${n1(s > 0 ? edge.r - 1 : edge.l + 1)} ${n1(mouthY)}) scale(${s} 1)`}>
          <ProfileMouth uid={id} design={design} m={m} wide={wide} />
        </g>
      )}
      {noseY(M) < 0 ? null : null}
    </g>
  );
};

export type { P, P3 };
