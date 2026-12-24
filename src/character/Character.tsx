import { useId } from "react";
import type { ReactNode } from "react";
import { BODY_HEIGHT, NECK_EDGES, NECK_PIVOT, lineAt, useLens } from "../shared";
import type { Action, ActionKey, BodyView, CharacterProps, Outfit } from "../shared";
import { Hand } from "../hands";
import { buildTimeline } from "./actions";
import type { ActionKeyX } from "./actions";
import { cutSecs, extent, frontPoint, limb, outline, poly, pt, secAt, curve, bendSide } from "./geometry";
import type { Sec, Stn } from "./geometry";
import { add, clamp, lerp, mix, rot, safeId, smooth, v } from "./math";
import type { V } from "./math";
import type { WalkMood } from "./moods";
import { Fold, SleeveVolume, Stitch, Texture, TorsoVolume, materialOf, ribLines } from "./cloth";
import type { Material } from "./cloth";
import { solve } from "./pose";
import type { RestName, Solved } from "./pose";
import { RIG_HEIGHT, derive } from "./proportions";

/**
 * CharacterProps plus: `fromAction` (the action before this one, so the blend starts from it),
 * `fromActionStartFrame`, `view` (side of the body we see while standing, default "quarter"), `mood` of
 * walks, and `actions` with an optional `mood` per key. With `actions` you need no `fromAction`.
 */
export type RigProps = Omit<CharacterProps, "actions"> & {
  fromAction?: Action;
  fromActionStartFrame?: number;
  view?: BodyView;
  mood?: WalkMood;
  /** Resting pose while standing or sitting: proud, shy, sad, tense, relaxed (default), tired. */
  rest?: RestName;
  actions?: (ActionKey | ActionKeyX)[];
};

/** Frames the hair lags behind the head. */
const HAIR_LAG = 3;
const dark = (c: string, k = 0.16) => mix(c, "#000000", k);
const light = (c: string, k = 0.2) => mix(c, "#ffffff", k);

type TopKind = Outfit["top"]["kind"];
type LayerKind = NonNullable<Outfit["layer"]>["kind"];
const TOPS: Record<TopKind, { hem: number; g: number; sleeve: number; sg: number; band: boolean }> = {
  tee: { hem: 30, g: 3, sleeve: 0.62, sg: 4, band: false },
  longSleeve: { hem: 30, g: 3, sleeve: 1.95, sg: 3, band: false },
  hoodie: { hem: 46, g: 9, sleeve: 1.97, sg: 9, band: true },
  sweater: { hem: 40, g: 6, sleeve: 1.97, sg: 6, band: true },
  blouse: { hem: 34, g: 3, sleeve: 1.93, sg: 3, band: false },
  uniform: { hem: 34, g: 3, sleeve: 1.93, sg: 3, band: false }, pajamas: { hem: 34, g: 3, sleeve: 1.93, sg: 3, band: false }, // stand-ins by the manager until round 5
};
const LAYERS: Record<LayerKind, { hem: number; g: number; sleeve: number; sg: number; gap: number; band: boolean }> = {
  flannel: { hem: 60, g: 8, sleeve: 1.9, sg: 6, gap: 0.2, band: false },
  denimJacket: { hem: -8, g: 6, sleeve: 1.84, sg: 4, gap: 0.2, band: true },
  cardigan: { hem: 66, g: 9, sleeve: 1.95, sg: 6, gap: 0.2, band: true },
  blazer: { hem: 62, g: 7, sleeve: 1.92, sg: 5, gap: 0.2, band: false }, // stand-in by the manager until round 9: agent 1 draws lapels, buttons, a breast pocket
};
const BOTTOMS = {
  jeans: { g: 3, hem: 1.93, taper: 0 },
  chinos: { g: 5, hem: 1.93, taper: 0 }, pajamas: { g: 5, hem: 1.93, taper: 0 },
  leggings: { g: 0.5, hem: 1.95, taper: 0 },
  joggers: { g: 9, hem: 1.93, taper: 0.45 },
  shorts: { g: 7, hem: 0.74, taper: 0 },
} as const;

/** Fallback when a design has no `outfit`: build one from the flat colours. */
function outfitOf(design: CharacterProps["design"]): Outfit {
  if (design.outfit) return design.outfit;
  return {
    top: { kind: "tee", color: design.top, shade: design.topShade, pattern: design.topPattern },
    bottom: { kind: "jeans", color: design.bottom, shade: dark(design.bottom, 0.25) },
    shoes: { kind: "sneakers", color: design.shoes, shade: dark(design.shoes, 0.25) },
  };
}

/**
 * One rig for every character. Returns SVG elements (a <g>) in stage px.
 * Draw order: back hair, far arm, shoes and legs, neck, shirt, layer, head, near arm and held item.
 * Every view (front, quarter, side, back) is drawn from the same cross-sections of the body (geometry.ts).
 */
export const Character = (props: RigProps) => {
  const { design, frame, x, y, scale = 1, facing = "right", action = "stand", actionStartFrame = 0, speed = 360, headRoll = 0, held, head, fromAction, fromActionStartFrame = 0, actions, shadow = true } = props;
  const uid = safeId(useId());
  const d = derive(design.age);
  const { p } = d;
  const ssc = (BODY_HEIGHT[design.age] / RIG_HEIGHT) * scale;
  const timeline = buildTimeline(design, (actions as ActionKeyX[] | undefined) ?? [{ frame: actionStartFrame, action, speed }], {
    x, facing, scale, speed, view: props.view, mood: props.mood, stress: props.stress, rest: props.rest,
    before: !actions && fromAction && fromAction !== "walk" ? { action: fromAction, start: fromActionStartFrame } : undefined,
  });
  const now = timeline.at(frame);
  const S = solve(now.params, d);
  const lag = solve(timeline.at(frame - HAIR_LAG).params, d);
  const dir = now.dir;

  const lens = useLens();
  const ow = lineAt(2, lens) / ssc; // outline: 2 px on the stage, thinner in a close shot
  /** Weave and stitching are left out when the person is under about 450 px high. */
  const small = BODY_HEIGHT[design.age] * scale * lens < 450;
  /** The light comes from the left of the picture; in rig space (mirrored by `dir`) that is this x side. */
  const lightX = -dir;
  const outfit = outfitOf(design);
  const fem = (design.figure ?? "feminine") === "feminine";
  const skin = design.skin;
  const farSkin = mix(design.skin, design.skinShade, 0.5);
  const line = design.line;
  const hs = p.hs;
  const sinY = Math.sin((S.yaw * Math.PI) / 180);
  // Head turn (viewer sense): follows the body unless told otherwise.
  const bodyTurn = dir * (S.yaw > 100 ? 4 : 2 * S.side);
  const baseTurn = props.turn ?? bodyTurn;
  const viewerTurn = clamp(now.headTurn ? lerp(baseTurn, now.headTurn.value, now.headTurn.weight) : baseTurn, -4, 4);
  const headAngle = S.headAngle + headRoll * dir;
  const hairAngle = lag.headAngle + headRoll * dir;

  const id = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  // ---------- body measurements ----------
  const T = p.torsoLen;
  const k = p.shoulderHalf / 106;
  const sh = p.shoulderHalf * (fem ? 0.75 : 0.88);
  const wa = p.waistHalf * (fem ? 0.8 : 0.92);
  const hm = p.hemHalf * (fem ? 0.78 : 0.8);
  const nk = p.neckW * 0.5;
  /** Cross-sections of the trunk from the neck down to the thigh, in torso space (origin at the pelvis). */
  const SECS: Sec[] = [
    { y: -T - 2, a: nk * 1.3, f: 30 * k, b: 34 * k, c: 5 },
    { y: -T + 4, a: sh * 0.5, f: 36 * k, b: 34 * k, c: 4 },
    { y: -T + 14, a: sh * 0.72, f: 39 * k, b: 37 * k, c: 2 },
    { y: -T + 28, a: sh * 0.93, f: 43 * k, b: 40 * k, c: 1 },
    { y: -T + 46, a: sh * 1.02, f: 46 * k, b: 42 * k, c: 0 },
    { y: -T + 80, a: sh * 0.97, f: (fem ? 58 : 54) * k, b: 46 * k, c: 2 },
    { y: -T * 0.58, a: lerp(sh, wa, 0.5), f: (fem ? 62 : 58) * k, b: 48 * k, c: 2 },
    { y: -T * 0.34, a: wa, f: 46 * k, b: 44 * k, c: 0 },
    { y: -T * 0.1, a: lerp(wa, hm, 0.6), f: 50 * k, b: 52 * k, c: 0 },
    { y: 16, a: hm, f: 52 * k, b: (fem ? 68 : 58) * k, c: 0 },
    { y: 44, a: hm * 0.98, f: 48 * k, b: (fem ? 64 : 56) * k, c: 0 },
    { y: 72, a: hm * 0.9, f: 44 * k, b: 54 * k, c: 0 },
  ];
  const yawAt = (yy: number) => lerp(S.yawChest, S.yawPelvis, clamp((yy + T) / (T + 30), 0, 1));
  const torsoT = `translate(${S.pelvis.x} ${S.pelvis.y}) rotate(${S.lean}) scale(${S.torsoSx} ${S.torsoSy})`;
  /** A point in torso space to rig space. */
  const toRig = (q: V) => add(S.pelvis, rot(v(q.x * S.torsoSx, q.y * S.torsoSy), S.lean));

  // ---------- colours ----------
  const top = outfit.top;
  const layer = outfit.layer;
  const bot = outfit.bottom;
  const shoes = outfit.shoes;
  const topMat = materialOf(top.kind);
  const layerMat = layer ? materialOf(layer.kind) : topMat;
  const topLine = dark(top.color, 0.42);
  const layerLine = layer ? dark(layer.color, 0.42) : topLine;
  const botLine = dark(bot.color, 0.45);
  const farBot = mix(bot.color, dark(bot.color, 0.2), clamp(sinY * 1.4, 0, 1));
  /** The light comes from the left of the picture: the shade lies on the right, whichever way the body faces. */
  const lside: 1 | -1 = dir > 0 ? 1 : -1;
  // ---------- legs ----------
  const legSt = (lowT: number): Stn[] => {
    const r = p.limb * (fem ? 0.97 : 1.03);
    const st: [number, number, number][] = [
      [-0.1, 33, 35], [0, 35.5, 37], [0.5, 30.5, 32], [0.92, 23.5, 24], [1, 25, 22], [1.12, 23, 22],
      [1.38, 20.5, 26], [1.75, 16.5, 18.5], [1.95, 15.5, 16], [2, 15, 15],
    ];
    return st
      .filter((s) => s[0] <= lowT + 1e-6 || s[0] === 2)
      .map(([t, a, b]) => ({ t, a: lerp((a + b) / 2 * 0.96, a, sinY) * r, b: lerp((a + b) / 2 * 0.96, b, sinY) * r }));
  };
  const legOf = (i: 0 | 1, g: number, hemT: number) => {
    const st = legSt(hemT);
    // the leg ends exactly at hemT
    const last = st[st.length - 1];
    if (last.t !== hemT) {
      const prev = st[st.length - 2] ?? last;
      const w = (hemT - prev.t) / (last.t - prev.t || 1);
      st.splice(st.length - 1, 1, { t: hemT, a: lerp(prev.a, last.a, w), b: lerp(prev.b, last.b, w) });
    }
    return limb(S.hips[i], S.knees[i], S.ankles[i], st, g);
  };
  const bk = BOTTOMS[bot.kind];
  const legCloth = ([0, 1] as const).map((i) => {
    const hemT = Math.min(bk.hem, 1.97);
    const l = legOf(i, bk.g, hemT);
    return l;
  });
  const legSkin = ([0, 1] as const).map((i) => legOf(i, 0, 1.97));

  const botMat: Material = bot.kind === "jeans" ? "denim" : bot.kind === "leggings" ? "jersey" : bot.kind === "joggers" ? "fleece" : "blouse";
  /** Gradient along the leg, a seam, creases behind the knee and gathers at the ankle. */
  const legVol = (i: 0 | 1, near: boolean) => {
    const stn = legSt(2);
    const wOf = (t: number) => {
      const lo = [...stn].reverse().find((q) => q.t <= t) ?? stn[0];
      const hi = stn.find((q) => q.t >= t) ?? stn[stn.length - 1];
      const m = hi.t === lo.t ? 0 : (t - lo.t) / (hi.t - lo.t);
      return { a: lerp(lo.a, hi.a, m) + bk.g, b: lerp(lo.b, hi.b, m) + bk.g };
    };
    const [hp, kn, an] = [S.hips[i], S.knees[i], S.ankles[i]];
    const raw = Math.abs((kn.x - hp.x) * (an.y - kn.y) - (kn.y - hp.y) * (an.x - kn.x)) / (Math.hypot(kn.x - hp.x, kn.y - hp.y) * Math.hypot(an.x - kn.x, an.y - kn.y));
    return (
      <SleeveVolume
        uid={id(`lv${i}`)} l={legCloth[i]} w={wOf} endT={Math.min(bk.hem, 1.97)} color={bot.color} shade={bot.shade} lightX={lightX}
        bend={clamp(raw * 3, 0, 1)} bendSide={bendSide(hp, kn, an)} mat={botMat} tex={small ? undefined : url("tex-bot")}
        thread={bot.kind === "jeans" ? "#c9a063" : undefined} small={small} near={near}
      />
    );
  };

  // ---------- trunk ----------
  const pelvisO = outline(cutSecs(SECS, 46, -T * 0.27), yawAt, bot.kind === "joggers" ? 4 : bk.g, 4);
  const layerCfg = layer ? LAYERS[layer.kind] : undefined;
  const topCfg0 = TOPS[top.kind];
  // Under a layer the shirt is cut short: no band below the jacket and no cuff below its sleeve.
  const topCfg = layerCfg
    ? { ...topCfg0, hem: Math.min(topCfg0.hem, layerCfg.hem - 3), sleeve: Math.min(topCfg0.sleeve, layerCfg.sleeve - 0.3), g: Math.min(topCfg0.g, layerCfg.g - 3), sg: Math.min(topCfg0.sg, layerCfg.sg - 2), band: false }
    : topCfg0;
  // ---------- neckline: the top edge of a garment ----------
  const neckline = (kindTop: TopKind, gN: number) => {
    const dip = kindTop === "blouse" ? 26 : kindTop === "hoodie" ? 14 : kindTop === "sweater" ? 12 : 17;
    const raw = Array.from({ length: 9 }, (_, n) => {
      const u = -1 + n * 0.25;
      const s: Sec = { y: -T + 2, a: nk * 1.12, f: 26, b: 28, c: 9 };
      return { u, x: frontPoint(s, u, S.yawChest, gN).x };
    });
    // Seen from the quarter, the far end of the opening turns round the neck and its x runs back: that made a hook.
    // The opening is drawn as one clean U: x grows steadily from one side to the other, the depth follows a smooth bowl.
    const xs = raw.map((q) => q.x).sort((a, b) => a - b);
    const flip = raw[0].x > raw[8].x;
    const ring = raw.map((q, n) => {
      const x = flip ? xs[8 - n] : xs[n];
      const bowl = 1 - q.u * q.u;
      return v(x, -T + 2 + dip * bowl * (S.yawChest < 100 ? 1 : 0.15));
    });
    const visible = S.yawChest < 108;
    return { ring, visible };
  };
  const nlTop = neckline(top.kind, topCfg.g);
  const nlLayer = layerCfg ? neckline(top.kind, layerCfg.g) : undefined;
  const topO = outline(cutSecs(SECS, topCfg.hem), yawAt, topCfg.g, 8, nlTop.visible ? nlTop.ring : undefined);
  const layerO = layerCfg ? outline(cutSecs(SECS, layerCfg.hem), yawAt, layerCfg.g, 8, nlLayer?.visible ? nlLayer.ring : undefined) : undefined;
  const outerO = layerO ?? topO;

  // ---------- arms ----------
  const armSt = (): Stn[] => {
    const r = p.limb * (fem ? 1 : 1.08);
    const st: [number, number, number][] = [
      [-0.17, 4, 4], [-0.12, 11, 11], [-0.06, 17, 17], [0, 21, 21], [0.45, 20, 19], [0.95, 16, 15], [1, 16, 17.5], [1.2, 16.5, 15.5], [1.6, 13.5, 13.5], [2, 10.5, 10.5],
    ];
    return st.map(([t, a, b]) => ({ t, a: a * r, b: b * r }));
  };
  const armTo = (i: 0 | 1, g: number, endT: number) => {
    const st = armSt().filter((s) => s.t <= endT);
    const last = st[st.length - 1];
    if (last.t < endT) {
      const nx = armSt().find((s) => s.t > endT)!;
      const w = (endT - last.t) / (nx.t - last.t);
      st.push({ t: endT, a: lerp(last.a, nx.a, w), b: lerp(last.b, nx.b, w) });
    }
    return limb(S.shoulders[i], S.elbows[i], S.wrists[i], st, g);
  };
  const armSkin = ([0, 1] as const).map((i) => armTo(i, 0, 2));
  const sleeveBase = ([0, 1] as const).map((i) => armTo(i, topCfg.sg, topCfg.sleeve));
  const sleeveLayer = ([0, 1] as const).map((i) => (layerCfg ? armTo(i, layerCfg.sg, layerCfg.sleeve) : undefined));

  // ---------- neck ----------
  const headPoint = (hx: number, hy: number): V => {
    const q = rot(v(hs * (dir * hx - NECK_PIVOT.x), hs * (hy - NECK_PIVOT.y)), S.headAngle);
    return add(S.pivot, q);
  };
  const edges = (() => {
    const t = Math.abs(viewerTurn);
    const e = (a: { back: number; front: number }, b: { back: number; front: number }, w: number) => ({ back: lerp(a.back, b.back, w), front: lerp(a.front, b.front, w) });
    let r = t <= 1 ? e(NECK_EDGES.front, NECK_EDGES.quarter, t) : t <= 2 ? e(NECK_EDGES.quarter, NECK_EDGES.side, t - 1) : e(NECK_EDGES.side, NECK_EDGES.front, clamp((t - 2) / 2, 0, 1));
    if (viewerTurn < 0) r = { back: -r.front, front: -r.back };
    return viewerTurn >= 0 ? { x0: r.back, x1: r.front } : { x0: r.back, x1: r.front };
  })();
  const neckSec: Sec = { y: -T - 4, a: nk * 0.98, f: 24, b: 27, c: 9 };
  const [nl, nr] = extent(neckSec, S.yawChest);
  // The neck widens at the bottom and runs into the shoulders in one soft curve (the trapezius), it is short, and the
  // shirt collar lies on it. Its base is wider than the shirt opening, so the collar always covers where it ends.
  const neckBL = toRig(v(nl - 30, -T + 34));
  const neckBR = toRig(v(nr + 30, -T + 34));
  const neckTL = headPoint(Math.min(edges.x0, edges.x1), 150);
  const neckTR = headPoint(Math.max(edges.x0, edges.x1), 150);
  // the neck of the left/right order on screen: sort the top points by their x in rig space
  const [tl, tr] = neckTL.x * dir <= neckTR.x * dir ? [neckTL, neckTR] : [neckTR, neckTL];
  const [bl, br] = neckBL.x <= neckBR.x ? [neckBL, neckBR] : [neckBR, neckBL];
  const [tL, tR] = tl.x <= tr.x ? [tl, tr] : [tr, tl];
  const nLen = bl.y - tL.y;
  const neckD = `M ${pt(bl)} C ${pt(v(lerp(bl.x, tL.x, 0.62), bl.y - nLen * 0.04))} ${pt(v(tL.x, tL.y + nLen * 0.5))} ${pt(tL)} L ${pt(tR)} C ${pt(v(tR.x, tR.y + (br.y - tR.y) * 0.5))} ${pt(v(lerp(br.x, tR.x, 0.62), br.y - (br.y - tR.y) * 0.04))} ${pt(br)} Z`;
  /** Point on the neck: u across (0 left, 1 right), w along (0 under the jaw, 1 at the collar). */
  const neckPt = (u: number, w: number): V => {
    const lx = lerp(tL.x, bl.x, w * w);
    const rx = lerp(tR.x, br.x, w * w);
    return v(lerp(lx, rx, u), lerp(tL.y, bl.y, w) + lerp(0, tR.y - tL.y, 1 - w) * (u));
  };
  const neckFace = (viewerTurn < 0 ? -1 : 1) * dir; // rig-space direction the face looks to
  const neckSide = clamp(Math.abs(viewerTurn) / 2, 0, 1);

  // ---------- shoes ----------
  const shoeSide = (i: 0 | 1, shade: boolean, op: number) => {
    const fs = p.footScale;
    const fx = lerp(0.72, 1, sinY);
    const c = shade ? dark(shoes.color, 0.2) : shoes.color;
    const outl = dark(shoes.color, 0.5);
    const sole = shoes.kind === "sneakers" ? "#efe9dc" : shoes.kind === "slippers" ? light(shoes.color, 0.15) : dark(shoes.color, 0.45);
    const sw = ow / (fs * fx);
    const body =
      shoes.kind === "boots"
        ? "M -28 -80 L 31 -80 C 33 -58 32 -42 35 -28 C 40 -18 62 -16 80 -8 C 96 -2 101 12 97 24 C 95 29 90 30 84 30 L -17 30 C -25 30 -31 26 -31 16 C -30 -10 -29 -50 -28 -80 Z"
        : shoes.kind === "flats" || shoes.kind === "slippers"
          ? "M -24 -10 C -28 8 -28 22 -23 30 L 62 30 C 88 30 94 16 86 8 C 76 0 56 0 42 -8 C 30 -14 22 -12 8 -14 Z"
          : "M -24 -16 C -29 4 -29 24 -23 30 L 64 30 C 92 30 98 14 88 5 C 78 -3 56 -2 42 -12 C 32 -20 22 -24 14 -36 Z";
    const pt0 = S.ankles[i];
    return (
      <g key={`shoe${i}`} opacity={op} transform={`translate(${pt0.x} ${pt0.y}) rotate(${S.footAngle[i]}) scale(${fs * fx} ${fs})`}>
        {(shoes.kind === "flats" || shoes.kind === "slippers") && <path d="M -20 -40 L 22 -40 L 24 -8 L -22 -8 Z" fill={shade ? farSkin : skin} />}
        {shoes.kind === "slippers" && <path d="M -12 -2 C 8 -14 40 -10 70 4" fill="none" stroke={light(shoes.color, 0.35)} strokeWidth={5} strokeLinecap="round" opacity={0.7} />}
        <path d={body} fill={c} stroke={outl} strokeWidth={sw * 2} paintOrder="stroke" strokeLinejoin="round" />
        {/* sole */}
        <path d="M -23 21 L 74 21 L 76 30 L -22 30 Z" fill={sole} opacity={shoes.kind === "flats" ? 0.7 : 1} />
        {shoes.kind === "boots" && (
          <g>
            {/* two-tone: the back half of the shaft and the toe are in shade; heel block, welt and toe cap */}
            <path d="M 6 -80 L 31 -80 C 33 -58 32 -42 35 -28 C 40 -18 62 -16 80 -8 C 96 -2 101 12 97 24 C 95 29 90 30 84 30 L 40 30 L 40 -6 C 20 -10 8 -30 6 -80 Z" fill={dark(shoes.color, 0.16)} />
            <path d="M -28 -64 L 31 -64" stroke={dark(shoes.color, 0.5)} strokeWidth={ow / (fs * fx) * 1.1} fill="none" />
            <path d="M 36 -22 C 52 -16 66 -14 82 -6" stroke={dark(shoes.color, 0.5)} strokeWidth={ow / (fs * fx) * 1.1} fill="none" strokeLinecap="round" />
            <path d="M -31 14 L -31 30 L 0 30 L 0 18 Z" fill={dark(shoes.color, 0.45)} />
            <path d="M -30 24 L 96 24" stroke={dark(shoes.color, 0.55)} strokeWidth={ow / (fs * fx) * 0.9} fill="none" />
          </g>
        )}
        {shoes.kind === "sneakers" && (
          <>
            <path d="M 44 -10 C 56 -2 72 -2 86 6" fill="none" stroke={dark(shoes.color, 0.3)} strokeWidth={3.5} strokeLinecap="round" opacity={0.7} />
            <path d="M 30 -14 L 40 -6 M 22 -19 L 32 -11 M 14 -25 L 24 -17" stroke={dark(shoes.color, 0.35)} strokeWidth={3} strokeLinecap="round" />
            <path d="M -24 6 C -20 -8 -8 -14 0 -10" fill="none" stroke={dark(shoes.color, 0.3)} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
          </>
        )}
        <path d="M -26 -6 C -28 6 -26 18 -22 22" fill="none" stroke={light(shoes.color, 0.3)} strokeWidth={3} opacity={0.35} strokeLinecap="round" />
      </g>
    );
  };

  /** Seen from the front (or the back) a shoe points at the viewer: a rounded toe box, not a squeezed side view. */
  const frontness = clamp(1 - sinY / 0.5, 0, 1);
  const shoeFront = (i: 0 | 1, shade: boolean, op: number) => {
    const fs = p.footScale;
    const c = shade ? dark(shoes.color, 0.2) : shoes.color;
    const outl = dark(shoes.color, 0.5);
    const toward = Math.cos((S.yaw * Math.PI) / 180) > 0;
    const sole = shoes.kind === "sneakers" ? "#efe9dc" : shoes.kind === "slippers" ? light(shoes.color, 0.15) : dark(shoes.color, 0.45);
    const flat = shoes.kind === "flats" || shoes.kind === "slippers";
    const body = shoes.kind === "boots"
      ? "M -24 -80 L 24 -80 C 25 -52 26 -34 28 -20 C 35 -13 38 3 36 24 C 35 29 33 30 30 30 L -30 30 C -33 30 -35 29 -36 24 C -38 3 -35 -13 -28 -20 C -26 -34 -25 -52 -24 -80 Z"
      : flat
        ? "M -19 -12 L 19 -12 C 25 -6 33 0 33 14 C 33 25 31 30 26 30 L -26 30 C -31 30 -33 25 -33 14 C -33 0 -25 -6 -19 -12 Z"
        : "M -20 -24 L 20 -24 C 23 -14 33 -6 34 12 C 35 24 32 30 27 30 L -27 30 C -32 30 -35 24 -34 12 C -33 -6 -23 -14 -20 -24 Z";
    const gid = id(`sg${i}${shade ? 1 : 0}`);
    const [x1, x2] = dir > 0 ? [0, 1] : [1, 0];
    const sw = ow / fs;
    const pt0 = S.ankles[i];
    return (
      <g key={`shoef${i}`} opacity={op} transform={`translate(${pt0.x} ${pt0.y}) rotate(${S.footAngle[i] * 0.2}) scale(${fs})`}>
        <linearGradient id={gid} x1={x1} y1={0} x2={x2} y2={0}>
          <stop offset="0" stopColor={light(c, 0.45)} stopOpacity={0.4} />
          <stop offset="0.45" stopColor={c} stopOpacity={0} />
          <stop offset="1" stopColor={dark(c, 0.5)} stopOpacity={0.5} />
        </linearGradient>
        {flat && <path d="M -19 -40 L 19 -40 L 21 -6 L -21 -6 Z" fill={shade ? farSkin : skin} />}
        <path d={body} fill={c} stroke={outl} strokeWidth={sw * 2} paintOrder="stroke" strokeLinejoin="round" />
        <path d={body} fill={`url(#${gid})`} />
        <path d="M -35 21 L 35 21 L 36 30 L -36 30 Z" fill={sole} opacity={flat ? 0.7 : 1} />
        <path d="M -35 21 L 35 21" stroke={outl} strokeWidth={sw} opacity={0.5} />
        {toward && shoes.kind !== "slippers" && <path d={flat ? "M -28 6 Q 0 -6 28 6" : "M -26 8 Q 0 -14 26 8"} fill="none" stroke={dark(shoes.color, 0.4)} strokeWidth={sw * 1.4} strokeLinecap="round" opacity={0.7} />}
        {toward && shoes.kind === "sneakers" && <path d="M -9 -16 L 9 -10 M -9 -8 L 9 -2 M -8 -22 L 8 -18" stroke={dark(shoes.color, 0.35)} strokeWidth={3} strokeLinecap="round" />}
        {toward && shoes.kind === "boots" && <path d="M -28 -62 L 28 -62" stroke={dark(shoes.color, 0.5)} strokeWidth={sw * 1.1} />}
        {!toward && <path d="M -30 -4 Q 0 8 30 -4" fill="none" stroke={dark(shoes.color, 0.4)} strokeWidth={sw * 1.3} opacity={0.6} />}
      </g>
    );
  };
  const shoeEl = (i: 0 | 1, shade: boolean) => {
    const f = clamp((frontness - 0.25) / 0.5, 0, 1);
    return (
      <g key={`shoeg${i}`}>
        {f < 1 && shoeSide(i, shade, 1)}
        {f > 0 && shoeFront(i, shade, f)}
      </g>
    );
  };

  // ---------- hands ----------
  const hand = (i: 0 | 1, near: boolean) => {
    const skinC = near ? skin : farSkin;
    const ts: 1 | -1 = i === 0 ? 1 : -1;
    // The hand is rolled by the forearm; the turn of the body changes what we see of it (near hand: back, far hand: palm).
    const seenRoll = S.hands[i].roll - (i === 0 ? 1 : -1) * S.yaw;
    const theta = S.handAngle[i];
    const heldTransform = props.heldRotates ? `scale(${1 / ssc}) scale(${dir} 1)` : `scale(${1 / ssc}) rotate(${-theta}) scale(${dir} 1)`;
    return (
      <g transform={`translate(${S.wrists[i].x} ${S.wrists[i].y}) rotate(${theta})`}>
        <Hand
          design={design} hand={S.hands[i]} thumbSide={ts} roll={seenRoll} ow={ow} size={p.hand}
          skin={skinC} skinShade={design.skinShade} line={line}
          held={near ? (held as ReactNode) : undefined} heldTransform={heldTransform}
        />
      </g>
    );
  };

  // ---------- garment helpers ----------
  const front = (yy: number, u: number, g: number) => {
    const s = secAt(SECS, yy);
    const r = frontPoint(s, u, yawAt(yy), g);
    return { p: v(r.x, yy), vis: r.vis };
  };
  const frontLine = (ys: number[], u: number, g: number) => ys.map((yy) => front(yy, u, g));
  const seen = (arr: { vis: number }[]) => arr.every((q) => q.vis > 0.04);

  /** A cuff band across a sleeve at `t`, in the colour `c`, with an outline. */
  const cuffBand = (l: ReturnType<typeof limb>, st: Stn[], t0: number, t1: number, c: string, lc: string, g: number, ribs = false) => {
    const w = (t: number) => {
      const lo = [...st].reverse().find((s) => s.t <= t) ?? st[0];
      const hi = st.find((s) => s.t >= t) ?? st[st.length - 1];
      const m = hi.t === lo.t ? 0 : (t - lo.t) / (hi.t - lo.t);
      return { a: lerp(lo.a, hi.a, m) + g, b: lerp(lo.b, hi.b, m) + g };
    };
    const ends = [t0, t1].map((t) => {
      const q = l.at(t);
      const n = l.normalAt(t);
      const ww = w(t);
      return [v(q.x + n.x * ww.a, q.y + n.y * ww.a), v(q.x - n.x * ww.b, q.y - n.y * ww.b)];
    });
    return (
      <g>
        <path d={poly([ends[0][0], ends[1][0], ends[1][1], ends[0][1]])} fill={c} stroke={lc} strokeWidth={ow * 1.1} strokeLinejoin="round" />
        {ribs && !small && ribLines([ends[0][0], ends[0][1]], [ends[1][0], ends[1][1]], 7, lc)}
      </g>
    );
  };

  /** Pattern ids for a sleeve: the upper arm and the forearm each carry the pattern turned along their own bone. */
  const sleevePat = (nm: string, i: 0 | 1) => ({ u: url(`${nm}-pu${i}`), f: url(`${nm}-pf${i}`) });
  /** A sleeve: fill with the outline outside the trunk only (so it is one shape with the shoulder), volume, folds, cuff. */
  const sleeveEl = (
    i: 0 | 1, l: ReturnType<typeof limb>, color: string, shade: string, lc: string, nm: string, hasPat: boolean,
    endT: number, g: number, band: boolean, rolled: boolean, near: boolean, maskIt: boolean, mat: Material, thread?: string,
  ) => {
    const dim = near ? 1 : 0.9;
    const bs = bendSide(S.shoulders[i], S.elbows[i], S.wrists[i]);
    const stn = armSt();
    const wOf = (t: number) => {
      const lo = [...stn].reverse().find((q) => q.t <= t) ?? stn[0];
      const hi = stn.find((q) => q.t >= t) ?? stn[stn.length - 1];
      const m = hi.t === lo.t ? 0 : (t - lo.t) / (hi.t - lo.t);
      return { a: lerp(lo.a, hi.a, m) + g, b: lerp(lo.b, hi.b, m) + g };
    };
    const bend = Math.abs((S.elbows[i].x - S.shoulders[i].x) * (S.wrists[i].y - S.elbows[i].y) - (S.elbows[i].y - S.shoulders[i].y) * (S.wrists[i].x - S.elbows[i].x));
    const el = l.at(1);
    const ne = l.normalAt(1);
    const de = l.dirAt(1);
    const R = 700;
    const half = (sg: number) => poly([v(el.x + ne.x * R, el.y + ne.y * R), v(el.x - ne.x * R, el.y - ne.y * R), v(el.x - ne.x * R + de.x * sg * R, el.y - ne.y * R + de.y * sg * R), v(el.x + ne.x * R + de.x * sg * R, el.y + ne.y * R + de.y * sg * R)]);
    const pats = sleevePat(nm, i);
    const tex = small ? undefined : url(`tex-${nm}`);
    return (
      <g key={`sl${i}${color}`}>
        <path d={l.d} fill="none" stroke={lc} strokeWidth={ow * 2} strokeLinejoin="round" mask={maskIt ? url("outside") : undefined} />
        <path d={l.d} fill={dim < 1 ? dark(color, 0.1) : color} />
        {hasPat && (
          <g opacity={near ? 1 : 0.85}>
            <clipPath id={id(`sc${nm}${i}`)}><path d={l.d} /></clipPath>
            <clipPath id={id(`su${nm}${i}`)}><path d={half(-1)} /></clipPath>
            <clipPath id={id(`sf${nm}${i}`)}><path d={half(1)} /></clipPath>
            <g clipPath={url(`sc${nm}${i}`)}>
              <g clipPath={url(`su${nm}${i}`)}><path d={l.d} fill={pats.u} /></g>
              <g clipPath={url(`sf${nm}${i}`)}><path d={l.d} fill={pats.f} /></g>
            </g>
          </g>
        )}
        <SleeveVolume
          uid={id(`sv${nm}${i}`)} l={l} w={wOf} endT={endT} color={color} shade={shade} lightX={lightX}
          bend={clamp(bend / 9000, 0, 1)} bendSide={bs} mat={mat} tex={tex} thread={thread} small={small} near={near}
        />
        {band && cuffBand(l, armSt(), endT - 0.1, endT, mix(color, shade, 0.5), lc, g, mat === "knit" || mat === "fleece")}
        {rolled && cuffBand(l, armSt(), endT - 0.17, endT, light(color, 0.12), lc, g + 3)}
        {rolled && !small && <Stitch d={curve([l.at(endT - 0.14), l.at(endT - 0.14)].map((q, n) => v(q.x + l.normalAt(endT - 0.14).x * (wOf(endT - 0.14).a + 1) * (n ? -1 : 1) * (n ? wOf(endT - 0.14).b / wOf(endT - 0.14).a : 1), q.y + l.normalAt(endT - 0.14).y * (wOf(endT - 0.14).a + 1) * (n ? -1 : 1) * (n ? wOf(endT - 0.14).b / wOf(endT - 0.14).a : 1))))} color={thread ?? lc} w={1.2} o={0.7} />}
        {near && <path d={l.edgeA} fill="none" stroke={lc} strokeWidth={ow * 0.9} opacity={0.4} strokeLinecap="round" />}
        {near && <path d={l.edgeB} fill="none" stroke={lc} strokeWidth={ow * 0.9} opacity={0.4} strokeLinecap="round" />}
      </g>
    );
  };

  /** A whole arm: skin, shirt sleeve, layer sleeve, hand. Skin shows only where the sleeve is short. */
  const arm = (i: 0 | 1, near: boolean) => {
    const skinC = near ? skin : farSkin;
    const hasTop = !!top.pattern && top.pattern !== "plain";
    const hasLayer = !!layer?.pattern && layer.pattern !== "plain";
    return (
      <g>
        <path d={armSkin[i].d} fill={line} stroke={line} strokeWidth={ow * 2} strokeLinejoin="round" />
        <path d={armSkin[i].d} fill={skinC} />
        {/* the arm is a little darker under the sleeve */}
        <path d={armSkin[i].shade(lside, 0.3)} fill={design.skinShade} opacity={0.8} />
        {sleeveEl(i, sleeveBase[i], top.color, top.shade, topLine, "top", hasTop, topCfg.sleeve, topCfg.sg, topCfg.band || (!layer && (top.kind === "longSleeve" || top.kind === "blouse")), false, near, !layer && near, topMat)}
        {layerCfg && layer && sleeveLayer[i] && sleeveEl(i, sleeveLayer[i]!, layer.color, layer.shade, layerLine, "layer", hasLayer, layerCfg.sleeve, layerCfg.sg, layer.kind !== "denimJacket", layer.kind === "denimJacket", near, near, layerMat, layer.kind === "denimJacket" ? "#e6c67e" : undefined)}
        {hand(i, near)}
      </g>
    );
  };

  // ---------- trunk details, in torso space ----------
  const gapOf = (yy: number) => {
    const g0 = layerCfg?.gap ?? 0.2;
    return lerp(0.42, g0, smooth((yy + T - 4) / (T * 0.7)));
  };
  /** An open short jacket shows the shirt down to the waist, then the jeans with a waistband (as in the model sheet). */
  const yTee = layerCfg && layerCfg.hem < 10 ? -T * 0.22 : Infinity;
  const yStrip = !layerCfg
    ? [-T + 4, -T + 34, -T + 80, -T * 0.58, -T * 0.34, -T * 0.1, 16, 44]
    : isFinite(yTee)
      ? [-T + 4, -T + 34, -T + 80, -T * 0.58, yTee, layerCfg.hem - 12]
      : [-T + 4, -T + 34, -T + 80, -T * 0.58, -T * 0.34, -T * 0.1, 16, 44].filter((yy) => yy < layerCfg.hem - 14).concat([layerCfg.hem - 12]);
  const stripEdge = (u: number) => yStrip.map((yy) => front(yy, u * gapOf(yy), layerCfg!.g).p);

  const nl2 = nlTop;

  const topPat = top.pattern && top.pattern !== "plain" ? url("patTop") : undefined;
  const layerPat = layer?.pattern && layer.pattern !== "plain" ? url("patLayer") : undefined;

  const garment = (o: ReturnType<typeof outline>, color: string, shade: string, lc: string, pat: string | undefined, name: string) => (
    <g key={name}>
      <path d={o.d} fill={color} stroke={lc} strokeWidth={ow * 2} paintOrder="stroke" strokeLinejoin="round" />
      {pat && <path d={o.d} fill={pat} />}
      <TorsoVolume uid={id(`tv-${name}`)} d={o.d} color={color} shade={shade} dir={dir} tex={small ? undefined : url(`tex-${name}`)} kind={name === "layer" ? layerMat : topMat} />
    </g>
  );

  /** Rib band at the bottom of a garment (hoodie, sweater, cardigan, denim waistband). */
  const hemBand = (cfgHem: number, g: number, color: string, lc: string, h: number) => {
    const s0 = secAt(SECS, cfgHem - h);
    const s1 = secAt(SECS, cfgHem);
    const [l0, r0] = extent(s0, yawAt(cfgHem - h), g);
    const [l1, r1] = extent(s1, yawAt(cfgHem), g);
    const mx = (l1 + r1) / 2;
    return (
      <g>
        <path d={`M ${l0.toFixed(1)} ${cfgHem - h} L ${r0.toFixed(1)} ${cfgHem - h} L ${r1.toFixed(1)} ${cfgHem} Q ${mx.toFixed(1)} ${cfgHem + 8} ${l1.toFixed(1)} ${cfgHem} Z`} fill={color} stroke={lc} strokeWidth={ow * 1.1} strokeLinejoin="round" />
        {Array.from({ length: 14 }, (_, n) => {
          const t = (n + 0.5) / 14;
          const xa = lerp(l0, r0, t);
          const xb = lerp(l1, r1, t);
          return <path key={n} d={`M ${xa.toFixed(1)} ${cfgHem - h + 2} L ${xb.toFixed(1)} ${cfgHem - 2}`} stroke={lc} strokeWidth={1.6} opacity={0.35} />;
        })}
      </g>
    );
  };

  const pocketQuad = (yy: number, u: number, wU: number, hh: number, g: number) => {
    const a = front(yy, u - wU, g);
    const b = front(yy, u + wU, g);
    const c = front(yy + hh, u + wU * 0.9, g);
    const e = front(yy + hh, u - wU * 0.9, g);
    return { pts: [a.p, b.p, c.p, e.p], vis: Math.min(a.vis, b.vis, c.vis, e.vis) };
  };

  /** Soft creases: pulls at the waist, folds from the armholes towards the chest. `u0` is how far from the middle they lie. */
  const torsoFolds = (color: string, shade: string, g: number, mat: Material, u0: number, open: boolean) => {
    const sh2 = dark(shade, 0.15);
    const hi = light(color, 0.35);
    const big = mat === "fleece" ? 1.6 : mat === "knit" ? 1.15 : mat === "denim" ? 0.8 : 1;
    const o = open ? 0.8 : 1;
    const line = (pts: [number, number][]) => pts.map(([yy, u]) => front(yy, u, g));
    const waistA = line([[-T * 0.42, -u0], [-T * 0.31, -u0 * 0.95], [-T * 0.2, -u0 * 0.7]]);
    const waistB = line([[-T * 0.38, u0 * 0.9], [-T * 0.27, u0], [-T * 0.17, u0 * 0.75]]);
    const pitA = line([[-T + 62, -0.97], [-T + 78, -0.78], [-T + 92, -0.52]]);
    const pitB = line([[-T + 62, 0.97], [-T + 78, 0.78], [-T + 92, 0.52]]);
    const belly = line([[-T * 0.22, -u0 * 0.6], [-T * 0.17, 0], [-T * 0.22, u0 * 0.6]]);
    if (!seen([...waistA, ...waistB])) {
      return <Fold d={`M ${lerp(-30, 10, sinY)} ${-T * 0.3} q 14 -8 30 0`} shade={sh2} hi={hi} w={3 * big} o={0.7} />;
    }
    return (
      <g>
        <Fold d={curve(waistA.map((q) => q.p))} shade={sh2} hi={hi} w={3.2 * big} o={o} />
        <Fold d={curve(waistB.map((q) => q.p))} shade={sh2} hi={hi} w={3.2 * big} o={o} />
        {seen(pitA) && <Fold d={curve(pitA.map((q) => q.p))} shade={sh2} hi={hi} w={2.6 * big} o={0.9 * o} />}
        {seen(pitB) && <Fold d={curve(pitB.map((q) => q.p))} shade={sh2} hi={hi} w={2.6 * big} o={0.9 * o} />}
        {(mat === "fleece" || mat === "knit") && !open && seen(belly) && <Fold d={curve(belly.map((q) => q.p))} shade={sh2} hi={hi} w={3.4 * big} o={0.7} />}
      </g>
    );
  };

  // ---------- hair, head ----------
  const headTransform = (angle: number, s: Solved) =>
    `translate(${s.pivot.x} ${s.pivot.y}) rotate(${angle}) scale(${hs}) translate(${-NECK_PIVOT.x} ${-NECK_PIVOT.y})`;
  const owH = ow / hs;
  const wr = design.wrinkles;
  const wrinkleColor = mix(design.skinShade, design.line, 0.45);
  /** The head is not mirrored with the body: it gets its own direction in `turn`. */
  const headLayer = (layerName: "back" | "front") => (
    <g transform={`${headTransform(headAngle, S)} scale(${dir} 1)`}>
      {head?.({ layer: layerName, design, frame, turn: viewerTurn, hairAngle: (hairAngle - headAngle) * dir, outline: owH })}
    </g>
  );

  // near/far assignments: index 0 is near
  const hoodUp = top.kind === "hoodie";

  return (
    <g transform={`translate(${now.x} ${y}) scale(${dir * ssc} ${ssc})`}>
      <defs>
        <linearGradient id={id("neckPatch")} x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0" stopColor={mix(skin, design.skinShade, 0.85)} stopOpacity={0} />
          <stop offset="0.4" stopColor={mix(skin, design.skinShade, 0.7)} stopOpacity={1} />
          <stop offset="1" stopColor={skin} />
        </linearGradient>
        <clipPath id={id("neckClip")}><path d={neckD} /></clipPath>
        <linearGradient id={id("neckJaw")} gradientUnits="userSpaceOnUse" x1={0} y1={tL.y} x2={0} y2={bl.y}>
          <stop offset="0" stopColor={mix(design.skinShade, "#000000", 0.12)} stopOpacity={0.95} />
          <stop offset="0.3" stopColor={design.skinShade} stopOpacity={0.62} />
          <stop offset="0.7" stopColor={design.skinShade} stopOpacity={0.14} />
          <stop offset="1" stopColor={design.skinShade} stopOpacity={0.3} />
        </linearGradient>
        <linearGradient id={id("neckSide")} gradientUnits="userSpaceOnUse" x1={lside > 0 ? tL.x : tR.x} y1={0} x2={lside > 0 ? tR.x : tL.x} y2={0}>
          <stop offset="0" stopColor={design.skinShade} stopOpacity={0} />
          <stop offset="0.62" stopColor={design.skinShade} stopOpacity={0} />
          <stop offset="1" stopColor={design.skinShade} stopOpacity={0.4} />
        </linearGradient>
        <clipPath id={id("clip-top")}><path d={topO.d} /></clipPath>
        {layerO && <clipPath id={id("clip-layer")}><path d={layerO.d} /></clipPath>}
        <clipPath id={id("clip-pelvis")}><path d={pelvisO.d} /></clipPath>
        <mask id={id("outside")} maskUnits="userSpaceOnUse" x={-900} y={-1400} width={1800} height={1800}>
          <rect x={-900} y={-1400} width={1800} height={1800} fill="#ffffff" />
          <g transform={torsoT}><path d={outerO.d} fill="#000000" /></g>
        </mask>
        {patDef(id("patTop"), top.pattern, top.color, top.shade, false)}
        {patDef(id("patLayer"), layer?.pattern, layer?.color ?? "#000000", layer?.shade ?? "#000000", true)}
        {!small && <Texture id={id("tex-top")} mat={topMat} color={top.color} />}
        {!small && <Texture id={id("tex-bot")} mat={botMat} color={bot.color} />}
        {!small && layer && <Texture id={id("tex-layer")} mat={layerMat} color={layer.color} />}
        {([0, 1] as const).map((i) => {
          const ang = (a: V, b2: V) => (Math.atan2(b2.y - a.y, b2.x - a.x) * 180) / Math.PI - 90;
          const tf = (a: V, b2: V) => `translate(${a.x} ${a.y}) rotate(${ang(a, b2)})`;
          return (
            <g key={`sp${i}`}>
              {patDef(id(`top-pu${i}`), top.pattern, top.color, top.shade, false, tf(S.shoulders[i], S.elbows[i]))}
              {patDef(id(`top-pf${i}`), top.pattern, top.color, top.shade, false, tf(S.elbows[i], S.wrists[i]))}
              {layer && patDef(id(`layer-pu${i}`), layer.pattern, layer.color, layer.shade, true, tf(S.shoulders[i], S.elbows[i]))}
              {layer && patDef(id(`layer-pf${i}`), layer.pattern, layer.color, layer.shade, true, tf(S.elbows[i], S.wrists[i]))}
            </g>
          );
        })}
      </defs>

      {/* contact shadow under each foot: fades and shrinks while the foot is up */}
      {shadow && ([0, 1] as const).map((i) => {
        const a = S.footAngle[i] * (Math.PI / 180);
        const sole = -(S.ankles[i].y + 30 * Math.cos(a) + Math.max(-23 * Math.sin(a), 64 * Math.sin(a)));
        const up = smooth(Math.max(0, sole - 2) / 46);
        const fx = lerp(0.6, 1, sinY);
        return (
          <ellipse
            key={`sh${i}`} cx={S.ankles[i].x + 18 * p.footScale * fx} cy={3} rx={(62 * p.footScale * fx) * (1 - 0.35 * up)} ry={9 * p.footScale * (1 - 0.3 * up)}
            fill="#2a1d14" opacity={0.3 * (1 - up)}
          />
        );
      })}

      {/* long hair, behind the neck and body */}
      {headLayer("back")}

      {/* far arm: behind the body (in front of it when the arms are crossed or on the face) */}
      {S.armsFront <= 0.5 && S.yaw >= 40 && arm(1, false)}

      {/* far shoe and leg, pelvis, near shoe and leg: one outline for the whole lower body so hips have no seams */}
      {shoeEl(1, true)}
      <g>
        <g fill={botLine} stroke={botLine} strokeWidth={ow * 2} strokeLinejoin="round">
          {bot.kind === "shorts" && <path d={legSkin[1].d} fill={line} stroke={line} />}
          <path d={legCloth[1].d} />
          <g transform={torsoT}><path d={pelvisO.d} /></g>
        </g>
        {bot.kind === "shorts" && <path d={legSkin[1].d} fill={mix(farSkin, "#000", 0.08)} />}
        <path d={legCloth[1].d} fill={farBot} />
      </g>
      {shoeEl(0, false)}
      <g>
        <g transform={torsoT}>
          <path d={pelvisO.d} fill={botLine} stroke={botLine} strokeWidth={ow * 2} strokeLinejoin="round" />
          <path d={pelvisO.d} fill={bot.color} />
          <g clipPath={url("clip-pelvis")}>
          </g>
          {bot.kind === "jeans" && S.yaw < 100 && (
            <g fill="none" stroke={dark(bot.color, 0.3)} strokeWidth={2} opacity={0.7} strokeLinecap="round">
              <path d={curve(frontLine([30, 46, 62], 0.02, bk.g).map((q) => q.p))} />
              <path d={curve(frontLine([22, 34, 44], -0.5, bk.g).map((q) => q.p))} />
            </g>
          )}
          {S.yaw > 120 && bot.kind !== "leggings" && (
            <g fill="none" stroke={dark(bot.color, 0.3)} strokeWidth={2} opacity={0.7}>
              <path d={poly([v(-52, 18), v(-12, 18), v(-14, 50), v(-34, 56), v(-52, 50)])} />
              <path d={poly([v(12, 18), v(52, 18), v(52, 50), v(34, 56), v(14, 50)])} />
            </g>
          )}
        </g>
        {legVol(1, false)}
        <g fill={botLine} stroke={botLine} strokeWidth={ow * 2} strokeLinejoin="round">
          {bot.kind === "shorts" && <path d={legSkin[0].d} fill={line} stroke={line} />}
          <path d={legCloth[0].d} />
        </g>
        {bot.kind === "shorts" && <path d={legSkin[0].d} fill={skin} />}
        <path d={legCloth[0].d} fill={bot.color} />
        {legVol(0, true)}
        {/* near leg: its edges give it form against the other leg, knee and cuff */}
        {[0, 1].map((n) => (
          <path key={n} d={n === 0 ? legCloth[0].edgeA : legCloth[0].edgeB} fill="none" stroke={botLine} strokeWidth={ow * 0.9} opacity={0.65} strokeLinecap="round" />
        ))}
        {bot.kind !== "leggings" && bot.kind !== "shorts" && <LegFolds l={legCloth[0]} hips={S.hips[0]} knee={S.knees[0]} ankle={S.ankles[0]} color={dark(bot.color, 0.35)} />}
        {bot.kind === "joggers" && cuffBand(legCloth[0], legSt(2), 1.78, 1.94, mix(bot.color, bot.shade, 0.5), botLine, bk.g - 2)}
        {(bot.kind === "jeans" || bot.kind === "chinos") && layer?.kind === "denimJacket" && cuffBand(legCloth[0], legSt(2), 1.82, 1.93, light(bot.color, 0.1), botLine, bk.g + 2)}
      </g>

      {/* seen from the front the far arm hangs beside the hip, not behind it */}
      {S.armsFront <= 0.5 && S.yaw < 40 && arm(1, false)}

      {/* neck: skin with a soft shadow under the jaw, the light side and the shade side, two faint muscles; no band, no inner outline */}
      <g>
        <path d={neckD} fill={line} stroke={line} strokeWidth={ow * 2} strokeLinejoin="round" />
        <path d={neckD} fill={skin} />
        <g clipPath={url("neckClip")}>
          <rect x={Math.min(bl.x, tL.x) - 20} y={tL.y - 4} width={Math.abs(br.x - bl.x) + 80} height={nLen + 10} fill={url("neckJaw")} />
          <rect x={Math.min(bl.x, tL.x) - 20} y={tL.y - 4} width={Math.abs(br.x - bl.x) + 80} height={nLen + 10} fill={url("neckSide")} />
          {([-1, 1] as const).map((k2) => {
            const topU = 0.5 + k2 * 0.3 * (1 - neckSide) - neckFace * 0.2 * neckSide;
            const botU = 0.5 + k2 * 0.09 * (1 - neckSide) + neckFace * 0.12 * neckSide;
            if (k2 === 1 && neckSide > 0.85) return null;
            const a0 = neckPt(topU, 0.12);
            const a1 = neckPt(lerp(topU, botU, 0.55), 0.55);
            const a2 = neckPt(botU, 0.98);
            const dd = `M ${pt(a0)} Q ${pt(a1)} ${pt(a2)}`;
            const mo = (k2 === 1 ? 1 - neckSide : 1) * 0.3;
            return (
              <g key={k2} fill="none" strokeLinecap="round">
                <path d={dd} stroke={design.skinShade} strokeWidth={7} opacity={mo * 0.55} transform="translate(2.5 0)" />
                <path d={dd} stroke={light(skin, 0.18)} strokeWidth={6} opacity={mo * 0.9} transform="translate(-3 0)" />
              </g>
            );
          })}
        </g>
        {wr > 0.05 && (
          <path
            d={`M ${pt(neckPt(0.2, 0.55))} Q ${pt(neckPt(0.5, 0.62))} ${pt(neckPt(0.8, 0.55))}`}
            fill="none" stroke={wrinkleColor} strokeWidth={2.4} strokeLinecap="round" opacity={0.4 * wr}
          />
        )}
      </g>

      {/* shirt, then the layer over it */}
      <g transform={torsoT}>
        {/* hood: lies on the back of the shoulders */}
        {hoodUp && <HoodBack S={S} T={T} color={top.color} lc={topLine} shade={top.shade} ow={ow} />}
        {garment(topO, top.color, top.shade, topLine, topPat, "top")}
        {top.kind === "sweater" && hemBand(topCfg.hem, topCfg.g, mix(top.color, top.shade, 0.35), topLine, 14)}
        {top.kind === "hoodie" && hemBand(topCfg.hem, topCfg.g, mix(top.color, top.shade, 0.4), topLine, 16)}
        {/* police uniform: a plain badge (no text), a pocket, shoulder straps and a belt with a buckle */}
        {top.kind === "uniform" && S.yawChest < 110 && (() => {
          const b = front(-T * 0.64, -0.5, topCfg.g);
          const pk = front(-T * 0.64, 0.5, topCfg.g);
          if (b.vis < 0.12) return null;
          const k2 = clamp(b.vis, 0, 1);
          return (
            <g>
              <path d={poly([v(pk.p.x - 14 * k2, pk.p.y - 14), v(pk.p.x + 14 * k2, pk.p.y - 14), v(pk.p.x + 14 * k2, pk.p.y + 14), v(pk.p.x, pk.p.y + 20), v(pk.p.x - 14 * k2, pk.p.y + 14)])} fill="none" stroke={topLine} strokeWidth={ow * 1.1} opacity={0.8} strokeLinejoin="round" />
              <g transform={`translate(${b.p.x} ${b.p.y}) scale(${k2} 1)`}>
                <path d="M 0 -15 L 12 -9 L 10 8 L 0 16 L -10 8 L -12 -9 Z" fill="#d9b44a" stroke="#8a6a1e" strokeWidth={2.4} strokeLinejoin="round" />
                <path d="M 0 -9 L 6 -5 L 5 4 L 0 9 L -5 4 L -6 -5 Z" fill="#f0d27a" opacity={0.8} />
              </g>
            </g>
          );
        })()}
        {top.kind === "uniform" && (
          <g>
            {hemBand(16, topCfg.g + 1, "#1b1d22", "#0e0f12", 13)}
            {S.yawChest < 110 && <rect x={-9 + 0} y={3} width={18} height={11} rx={2} fill="#b9b2a0" stroke="#6b6558" strokeWidth={2} />}
          </g>
        )}
        {/* soft folds at the waist and the armpits */}
        {torsoFolds(top.color, top.shade, topCfg.g, topMat, layer ? 0.8 : 0.45, !!layer)}
        {layerO && layer && layerCfg && garment(layerO, layer.color, layer.shade, layerLine, layerPat, "layer")}
        {layerO && layer && layerCfg && torsoFolds(layer.color, layer.shade, layerCfg.g, layerMat, 0.8, false)}
        {/* the shirt under an open layer, and below it the waistband of the jeans */}
        {layerO && layer && layerCfg && S.yawChest < 104 && (() => {
          const L = stripEdge(-1);
          const R = stripEdge(1);
          const [A, B] = L[L.length - 1].x <= R[R.length - 1].x ? [L, R] : [R, L];
          const vis = front(-T * 0.3, 0, layerCfg.g).vis;
          if (vis < 0.05) return null;
          const build = (a: V[], b: V[]) => `M ${pt(a[0])}${curve(a).slice(curve(a).indexOf("C"))} L ${pt(b[b.length - 1])}${curve([...b].reverse()).slice(curve([...b].reverse()).indexOf("C"))} Z`;
          const cut = yStrip.findIndex((yy) => yy >= yTee - 0.01);
          const split = cut > 0 ? cut : yStrip.length - 1;
          const tee = build(A.slice(0, split + 1), B.slice(0, split + 1));
          const jeans = split < yStrip.length - 1 ? build(A.slice(split), B.slice(split)) : null;
          const wy = yStrip[split];
          const xm = (A[split].x + B[split].x) / 2;
          const rs = [...nlTop.ring].sort((a, b) => a.x - b.x);
          const below = `${curve(rs)} L ${pt(v(rs[8].x + 400, rs[8].y))} L ${pt(v(rs[8].x + 400, 600))} L ${pt(v(rs[0].x - 400, 600))} L ${pt(v(rs[0].x - 400, rs[0].y))} Z`;
          return (
            <g clipPath={nlTop.visible ? url("clip-below-neck") : undefined}>
              <clipPath id={id("clip-below-neck")}><path d={below} /></clipPath>
              <path d={tee} fill={top.color} />
              {topPat && <path d={tee} fill={topPat} />}
              <path d={tee} fill="none" stroke={layerLine} strokeWidth={ow * 1.2} strokeLinejoin="round" />
              {jeans && (
                <g>
                  <path d={jeans} fill={bot.color} stroke={botLine} strokeWidth={ow * 1.2} strokeLinejoin="round" />
                  <path d={poly([v(A[split].x, wy), v(B[split].x, wy), v(B[split].x, wy + 15), v(A[split].x, wy + 15)])} fill={mix(bot.color, "#ffffff", 0.08)} stroke={botLine} strokeWidth={ow} strokeLinejoin="round" />
                  <path d={`M ${xm} ${wy + 15} L ${xm} ${wy + 46}`} stroke={dark(bot.color, 0.4)} strokeWidth={2} strokeLinecap="round" opacity={0.8} />
                  <circle cx={xm} cy={wy + 8} r={4.2} fill="#b58b4c" stroke={dark("#b58b4c", 0.5)} strokeWidth={1.2} />
                </g>
              )}
              {layer.kind !== "denimJacket" && layer.kind !== "flannel" ? null : (
                [0.35, 0.62, 0.86].map((tt, n) => {
                  const yy = lerp(-T * 0.55, 16, tt);
                  const q = front(yy, 0.28 * gapOf(yy), layerCfg.g);
                  return <circle key={n} cx={q.p.x + (S.yawChest < 90 ? 4 : 0)} cy={yy} r={3.4} fill={dark(layer.color, 0.25)} stroke={layerLine} strokeWidth={1} opacity={q.vis > 0 && yy < layerCfg.hem - 14 ? 1 : 0} />;
                })
              )}
            </g>
          );
        })()}
        {/* neckline of the shirt: skin shows inside the collar */}
        {nl2.visible && (
          <g>
            <path d={curve(nl2.ring)} fill="none" stroke={top.kind === "blouse" ? topLine : mix(top.color, top.shade, 0.5)} strokeWidth={top.kind === "hoodie" || top.kind === "sweater" ? 9 : 6} strokeLinecap="round" />
            <path d={curve(nl2.ring)} fill="none" stroke={topLine} strokeWidth={ow * 0.9} strokeLinecap="round" opacity={0.6} transform="translate(0 3)" />
          </g>
        )}
        {S.yawChest >= 104 && (
          <path d={`M ${extent({ y: -T, a: nk * 1.1, f: 26, b: 28, c: 9 }, S.yawChest, 0)[0] - 2} ${-T - 2} q ${nk * 1.1 + 2} ${10} ${nk * 2.2 + 4} 0`} fill="none" stroke={mix(top.color, top.shade, 0.5)} strokeWidth={6} strokeLinecap="round" />
        )}
        {/* collar flaps of the layer and of a blouse */}
        {(layer?.kind === "denimJacket" || layer?.kind === "flannel" || top.kind === "blouse") && S.yawChest < 150 && (() => {
          const c = layer ? layer.color : top.color;
          const lc = layer ? layerLine : topLine;
          const g = layerCfg ? layerCfg.g : topCfg.g;
          const flaps = ([-1, 1] as const).map((sgn) => {
            const a = front(-T + 6, sgn * 0.42, g);
            const b = front(-T + 6, sgn * 0.98, g);
            const e = front(-T + 46, sgn * 0.62, g);
            return { a, b, e, sgn };
          });
          return (
            <g>
              {flaps.map((fl, n) => {
                if (!(fl.a.vis > -0.1)) return null;
                const A = v(fl.a.p.x, -T - 6);
                const B = v(fl.b.p.x, -T - 4);
                const E = fl.e.p;
                const tri = `M ${pt(A)} L ${pt(B)} Q ${pt(v((B.x + E.x) / 2 + fl.sgn * 4, (B.y + E.y) / 2 + 3))} ${pt(E)} Q ${pt(v((A.x + E.x) / 2 - fl.sgn * 3, (A.y + E.y) / 2))} ${pt(A)} Z`;
                const cx = (A.x + B.x + E.x) / 3;
                const cy = (A.y + B.y + E.y) / 3;
                const inset = (q: V) => v(cx + (q.x - cx) * 0.78, cy + (q.y - cy) * 0.78);
                const mat = layer ? layerMat : topMat;
                return (
                  <g key={n}>
                    <path d={tri} transform="translate(0 4)" fill={dark(c, 0.55)} opacity={0.28} />
                    <path d={tri} fill={c} stroke={lc} strokeWidth={ow * 1.1} strokeLinejoin="round" />
                    {!small && <path d={tri} fill={url(`tex-${layer ? "layer" : "top"}`)} />}
                    <linearGradient id={id(`cf${n}`)} x1={0} y1={0} x2={0} y2={1}>
                      <stop offset="0" stopColor={light(c, 0.4)} stopOpacity={0.32} />
                      <stop offset="0.55" stopColor={c} stopOpacity={0} />
                      <stop offset="1" stopColor={dark(c, 0.4)} stopOpacity={0.4} />
                    </linearGradient>
                    <path d={tri} fill={url(`cf${n}`)} />
                    {!small && <Stitch d={`M ${pt(inset(A))} L ${pt(inset(B))} L ${pt(inset(E))} Z`} color={mat === "denim" ? "#e6c67e" : light(c, 0.35)} w={1.2} o={0.7} dash="4 3" />}
                  </g>
                );
              })}
            </g>
          );
        })()}
        {/* pockets, seams, drawstrings: only when that side of the body faces us */}
        {(() => {
          const items: ReactNode[] = [];
          if (S.yawChest > 120) {
            // back: a yoke seam on a denim jacket, the hood on a hoodie
            if (layer?.kind === "denimJacket") items.push(<path key="yoke" d={`M ${-sh * 0.8} ${-T + 56} Q 0 ${-T + 70} ${sh * 0.8} ${-T + 56}`} fill="none" stroke={layerLine} strokeWidth={2} opacity={0.6} />);
            return items;
          }
          const gg = layerCfg ? layerCfg.g : topCfg.g;
          const pc = layer ?? top;
          if (layer?.kind === "denimJacket") {
            for (const sgn of [-1, 1]) {
              const q = pocketQuad(-T * 0.7, sgn * 0.5, 0.2, 38, gg);
              if (q.vis > 0.03) {
                items.push(
                  <g key={`p${sgn}`}>
                    <path d={poly(q.pts)} fill="none" stroke={layerLine} strokeWidth={ow} opacity={0.8} strokeLinejoin="round" />
                    <path d={`M ${pt(q.pts[0])} L ${pt(q.pts[1])}`} stroke={layerLine} strokeWidth={ow * 2.2} opacity={0.5} />
                    <circle cx={(q.pts[0].x + q.pts[1].x) / 2} cy={q.pts[0].y + 8} r={2.6} fill={dark(layer.color, 0.3)} />
                  </g>,
                );
              }
            }
            const seam = frontLine([-T + 70, -T * 0.55, -T * 0.3, hmFlat(layerCfg!.hem)], -0.92, gg);
            if (seen(seam)) items.push(<path key="seam" d={curve(seam.map((q) => q.p))} fill="none" stroke={layerLine} strokeWidth={1.8} strokeDasharray="5 4" opacity={0.55} />);
          }
          if (top.kind === "hoodie" && !layer) {
            const q = pocketQuad(-T * 0.22, 0, 0.62, 44, gg);
            if (q.vis > 0.03) items.push(<path key="kp" d={poly(q.pts)} fill="none" stroke={topLine} strokeWidth={ow * 1.1} opacity={0.75} strokeLinejoin="round" />);
            for (const sgn of [-1, 1]) {
              const s1 = front(-T + 30, sgn * 0.14, gg);
              const s2 = front(-T * 0.38, sgn * 0.17, gg);
              if (s1.vis > 0.03) items.push(
                <g key={`ds${sgn}`}>
                  <path d={`M ${pt(s1.p)} Q ${pt(v((s1.p.x + s2.p.x) / 2 + sgn * 5, (s1.p.y + s2.p.y) / 2))} ${pt(s2.p)}`} fill="none" stroke={light(top.color, 0.55)} strokeWidth={3} strokeLinecap="round" />
                  <circle cx={s1.p.x} cy={s1.p.y} r={3.4} fill={dark(top.color, 0.3)} stroke={topLine} strokeWidth={1} />
                  <rect x={s2.p.x - 2.4} y={s2.p.y - 2} width={4.8} height={11} rx={2.4} fill={light(top.color, 0.7)} stroke={topLine} strokeWidth={1} />
                </g>,
              );
            }
          }
          if (layer?.kind === "flannel" || layer?.kind === "cardigan") {
            for (const sgn of [-1, 1]) {
              const q = pocketQuad(layer.kind === "cardigan" ? -T * 0.1 : -T * 0.62, sgn * 0.52, 0.22, layer.kind === "cardigan" ? 40 : 34, gg);
              if (q.vis > 0.03) items.push(<path key={`fp${sgn}`} d={poly(q.pts)} fill="none" stroke={layerLine} strokeWidth={ow} opacity={0.65} strokeLinejoin="round" />);
            }
          }
          if (layer?.kind === "cardigan") {
            const e = [-T + 20, -T * 0.4, 10, layerCfg!.hem].map((yy) => front(yy, 0, gg));
            void e;
          }
          void pc;
          return items;
        })()}
        {layerCfg && layer && layerCfg.band && layer.kind === "denimJacket" && hemBand(layerCfg.hem, layerCfg.g, mix(layer.color, layer.shade, 0.25), layerLine, 12)}
        {layerCfg && layer && layer.kind === "cardigan" && hemBand(layerCfg.hem, layerCfg.g, mix(layer.color, layer.shade, 0.3), layerLine, 14)}
      </g>

      {/* head, face, front hair */}
      {headLayer("front")}

      {/* near arm and held item; a soft shade on the body next to the sleeve keeps the arm readable */}
      {S.armsFront > 0.5 && arm(1, false)}
      {arm(0, true)}
    </g>
  );

  function hmFlat(h: number) {
    return h - 6;
  }
};

/** A pattern tile of the shirt: stripes, dots or plaid. `transform` turns it along a sleeve. */
const patDef = (pid: string, kind: string | undefined, c: string, sh: string, big: boolean, transform?: string) => {
  if (!kind || kind === "plain") return null;
  const [w, h] = kind === "dots" ? [22, 22] : kind === "plaid" && big ? [64, 64] : [120, 48];
  const dot = mix(c, "#ffffff", 0.62);
  return (
    <pattern id={pid} patternUnits="userSpaceOnUse" width={w} height={h} patternTransform={transform}>
      {kind === "stripes" && <rect x="0" y="0" width="120" height="17" fill={sh} opacity="0.7" />}
      {kind === "dots" && (
        <>
          <circle cx="5.5" cy="5.5" r="2.7" fill={dot} opacity="0.9" />
          <circle cx="4.6" cy="4.6" r="0.9" fill="#ffffff" opacity="0.5" />
          <circle cx="16.5" cy="16.5" r="2.7" fill={dot} opacity="0.9" />
          <circle cx="15.6" cy="15.6" r="0.9" fill="#ffffff" opacity="0.5" />
        </>
      )}
      {kind === "plaid" && <PlaidParts c={c} s={sh} big={big} />}
    </pattern>
  );
};

/** Lines of the plaid shirt pattern. */
const PlaidParts = ({ c, s, big }: { c: string; s: string; big?: boolean }) => {
  const w = big ? 64 : 120;
  const h = big ? 64 : 48;
  return (
    <>
      <rect x="0" y="0" width={w} height={h} fill={c} />
      <rect x="0" y="0" width={w} height={big ? 14 : 10} fill={s} opacity="0.7" />
      <rect x="0" y={big ? 32 : 24} width={w} height="4" fill={s} opacity="0.4" />
      <rect x="0" y="0" width={big ? 14 : 18} height={h} fill={s} opacity="0.55" />
      <rect x={big ? 36 : 60} y="0" width="4" height={h} fill={mix(c, "#ffffff", 0.25)} opacity="0.35" />
    </>
  );
};

/** Hood of a hoodie, lying behind the neck. */
const HoodBack = ({ S, T, color, lc, shade, ow }: { S: Solved; T: number; color: string; lc: string; shade: string; ow: number }) => {
  const sn = Math.sin((S.yawChest * Math.PI) / 180);
  const cs = Math.cos((S.yawChest * Math.PI) / 180);
  const rx = Math.sqrt((58 * cs) ** 2 + (60 * sn) ** 2);
  const cx = -16 * sn;
  const back = S.yawChest > 100;
  return (
    <g>
      <ellipse cx={cx} cy={-T + 4} rx={rx + 6} ry={back ? 34 : 24} fill={color} stroke={lc} strokeWidth={ow * 2} paintOrder="stroke" />
      <ellipse cx={cx} cy={-T + 8} rx={Math.max(8, rx - 20)} ry={back ? 22 : 12} fill={shade} opacity={0.45} />
    </g>
  );
};

/** Wrinkles at the knee and the shin, and creases at the thigh: more where the leg bends. */
const LegFolds = ({ l, hips, knee, ankle, color }: { l: ReturnType<typeof limb>; hips: V; knee: V; ankle: V; color: string }) => {
  const bs = bendSide(hips, knee, ankle);
  const n = l.normalAt(1);
  const k = l.at(1);
  const bend = Math.abs((knee.x - hips.x) * (ankle.y - knee.y) - (knee.y - hips.y) * (ankle.x - knee.x)) / (Math.hypot(knee.x - hips.x, knee.y - hips.y) * Math.hypot(ankle.x - knee.x, ankle.y - knee.y));
  const op = clamp(0.25 + bend * 2.2, 0.25, 0.8);
  const lines = [-14, -3, 8].map((o) => {
    const a = v(k.x + n.x * bs * 22, k.y + n.y * bs * 22 + o);
    const b = v(a.x - n.x * bs * 24, a.y - n.y * bs * 24 + 4);
    return `M ${pt(a)} L ${pt(b)}`;
  });
  const front = [-8, 8].map((o) => {
    const a = v(k.x - n.x * bs * 26, k.y - n.y * bs * 26 + o);
    const b = v(a.x + n.x * bs * 14, a.y + n.y * bs * 14 + 3);
    return `M ${pt(a)} L ${pt(b)}`;
  });
  return <path d={[...lines, ...front].join(" ")} fill="none" stroke={color} strokeWidth={3.5} strokeLinecap="round" opacity={op} />;
};
