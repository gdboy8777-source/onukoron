import { useId } from "react";
import type { ReactNode } from "react";
import { BODY_HEIGHT, HEAD, HEAD_PATH, NECK_PIVOT } from "../shared";
import type { Action, CharacterProps } from "../shared";
import { Hand, GRIP } from "./hands";
import { HairBack, HairFront } from "./hair";
import { walkDistance } from "./gait";
import { add, clamp, lerp, mix, rot, safeId, v } from "./math";
import type { V } from "./math";
import { makeCtx, poseAt, solve } from "./pose";
import type { Solved } from "./pose";
import { RIG_HEIGHT, derive } from "./proportions";
import { capsule } from "./shapes";

/** CharacterProps plus `fromAction`: the action before this one, so the blend starts from it. */
export type RigProps = CharacterProps & { fromAction?: Action };

/** Frames the hair lags behind the head. */
const HAIR_LAG = 3;
const dark = (c: string, k = 0.16) => mix(c, "#000000", k);

/**
 * One rig for every character. Returns SVG elements (a <g>) in stage px.
 * Draw order: back hair, neck, legs, far arm, body, head, face, front hair, near arm, held item.
 * `held` is drawn in stage px (not rig units), with its origin at the grip point and kept upright.
 */
export const Character = (props: RigProps) => {
  const { design, frame, x, y, scale = 1, facing = "right", action = "stand", actionStartFrame = 0, speed = 360, headRoll = 0, held, face, fromAction } = props;
  const uid = safeId(useId());
  const d = derive(design.age);
  const { p } = d;
  const ssc = (BODY_HEIGHT[design.age] / RIG_HEIGHT) * scale;
  const dir = facing === "left" ? -1 : 1;
  const ctx = makeCtx(design, speed / ssc);
  const params = poseAt(ctx, action, frame, actionStartFrame, fromAction);
  const S = solve(params, d);
  const lag = solve(poseAt(ctx, action, frame - HAIR_LAG, actionStartFrame, fromAction), d);
  const travel = action === "walk" ? walkDistance(frame - actionStartFrame, speed) : 0;

  const ow = 2 / ssc; // outline: 2 px on the stage
  const skin = design.skin;
  const farSkin = mix(design.skin, design.skinShade, 0.55);
  const top = design.top;
  const farTop = dark(design.top, 0.1);
  const bottom = design.bottom;
  const farBottom = dark(design.bottom, 0.22);
  const line = design.line;
  const topLine = dark(design.top, 0.42);
  const bottomLine = dark(design.bottom, 0.45);
  const hs = p.hs;
  const viewerTurn = clamp(props.turn ?? (action === "walk" ? dir * 0.75 * S.side : 0), -1, 1);
  const turnLocal = viewerTurn * dir;
  const headAngle = S.headAngle + headRoll * dir;
  const hairAngle = lag.headAngle + headRoll * dir;

  const id = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  // ---------- body parts ----------
  const T = p.torsoLen;
  const sh = p.shoulderHalf;
  const wa = p.waistHalf;
  const hm = p.hemHalf;
  const nk = p.neckW * 0.55;
  const torsoPath =
    `M ${-nk} ${-T - 6} C ${-sh * 0.62} ${-T - 8} ${-sh} ${-T + 4} ${-sh} ${-T + 44} ` +
    `C ${-sh} ${-T * 0.62} ${-wa} ${-T * 0.52} ${-wa} ${-T * 0.36} C ${-wa} ${-T * 0.14} ${-hm} -14 ${-hm} 24 ` +
    `Q 0 46 ${hm} 24 C ${hm} -14 ${wa} ${-T * 0.14} ${wa} ${-T * 0.36} ` +
    `C ${wa} ${-T * 0.52} ${sh} ${-T * 0.62} ${sh} ${-T + 44} C ${sh} ${-T + 4} ${sh * 0.62} ${-T - 8} ${nk} ${-T - 6} ` +
    `Q 0 ${-T + 24} ${-nk} ${-T - 6} Z`;
  const neckTop = S.pivot;
  const neckBottom = add(S.pelvis, rot(v(0, -(T - 20) * S.torsoSy), S.lean));

  const legPaths = ([0, 1] as const).map((i) => {
    const r = p.limb;
    return capsule(S.hips[i], 46 * r, S.knees[i], 37 * r) + " " + capsule(S.knees[i], 36 * r, S.ankles[i], 26 * r);
  });
  const pelvisPath = capsule(S.hips[0], 46 * p.limb, S.hips[1], 46 * p.limb);

  const armPaths = ([0, 1] as const).map((i) => {
    const r = p.limb;
    const sleeveEnd = v(lerp(S.shoulders[i].x, S.elbows[i].x, 0.6), lerp(S.shoulders[i].y, S.elbows[i].y, 0.6));
    return {
      arm: capsule(S.shoulders[i], 31 * r, S.elbows[i], 26 * r) + " " + capsule(S.elbows[i], 25 * r, S.wrists[i], 19 * r),
      sleeve: capsule(S.shoulders[i], 35 * r, sleeveEnd, 30 * r),
    };
  });

  const shoe = (i: 0 | 1, shade: boolean) => {
    const fs = p.footScale;
    const fx = lerp(0.62, 1, S.side);
    const c = shade ? dark(design.shoes, 0.22) : design.shoes;
    return (
      <g key={`shoe${i}`} transform={`translate(${S.ankles[i].x} ${S.ankles[i].y}) rotate(${S.footAngle[i]}) scale(${fs * fx} ${fs})`}>
        <path
          d="M -24 -16 C -29 4 -29 24 -23 30 L 64 30 C 92 30 98 14 88 5 C 78 -3 56 -2 42 -12 C 32 -20 22 -24 14 -36 Z"
          fill={c} stroke={dark(design.shoes, 0.5)} strokeWidth={ow / (fs * fx)} strokeLinejoin="round"
        />
        <path d="M -23 22 L 70 22" stroke={dark(design.shoes, 0.35)} strokeWidth={4} strokeLinecap="round" opacity={0.55} />
        <path d="M 40 -10 L 52 -2 M 30 -16 L 42 -8" stroke={dark(design.shoes, 0.4)} strokeWidth={3.5} strokeLinecap="round" opacity={0.6} />
      </g>
    );
  };

  const arm = (i: 0 | 1, near: boolean) => {
    const skinC = near ? skin : farSkin;
    const topC = near ? top : farTop;
    const ts: 1 | -1 = S.side > 0.5 ? 1 : i === 0 ? -1 : 1;
    const theta = S.handAngle[i];
    const heldTransform = `scale(${1 / ssc}) rotate(${-theta}) scale(${dir} 1)`;
    return (
      <g key={`arm${i}`}>
        <g fill={line} stroke={line} strokeWidth={2 * ow} strokeLinejoin="round">
          <path d={armPaths[i].arm} />
        </g>
        <path d={armPaths[i].arm} fill={skinC} />
        <path d={armPaths[i].sleeve} fill={topC} stroke={topLine} strokeWidth={ow} strokeLinejoin="round" />
        <path d={armPaths[i].sleeve} fill={url("pat")} opacity={near ? 1 : 0.8} />
        <g transform={`translate(${S.wrists[i].x} ${S.wrists[i].y}) rotate(${theta})`}>
          <Hand
            design={design} hand={S.hands[i]} thumbSide={ts} ow={ow} size={p.hand}
            skin={skinC} skinShade={design.skinShade} line={line}
            held={near ? (held as ReactNode) : undefined} heldTransform={heldTransform}
          />
        </g>
      </g>
    );
  };

  // ---------- head ----------
  const headTransform = (angle: number, s: Solved) =>
    `translate(${s.pivot.x} ${s.pivot.y}) rotate(${angle}) scale(${hs}) translate(${-NECK_PIVOT.x} ${-NECK_PIVOT.y})`;
  const owH = ow / hs;
  const wr = design.wrinkles;
  const wrinkleColor = mix(design.skinShade, design.line, 0.45);
  const earX = 194;

  return (
    <g transform={`translate(${x + dir * travel} ${y}) scale(${dir * ssc} ${ssc})`}>
      <defs>
        <radialGradient id={id("skin")} cx="0.5" cy="0.42" r="0.62">
          <stop offset="0.55" stopColor={skin} />
          <stop offset="1" stopColor={mix(skin, design.skinShade, 0.75)} />
        </radialGradient>
        <linearGradient id={id("neck")} gradientUnits="userSpaceOnUse" x1={neckTop.x} y1={neckTop.y} x2={neckBottom.x} y2={neckBottom.y}>
          <stop offset="0.1" stopColor={design.skinShade} />
          <stop offset="0.75" stopColor={mix(skin, design.skinShade, 0.35)} />
        </linearGradient>
        <linearGradient id={id("torso")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="0.5" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor={design.topShade} stopOpacity="0.55" />
        </linearGradient>
        <pattern id={id("pat")} patternUnits="userSpaceOnUse" width="120" height="48">
          {design.topPattern === "stripes" && <rect x="0" y="0" width="120" height="17" fill={design.topShade} opacity="0.6" />}
          {design.topPattern === "dots" && (
            <>
              <circle cx="12" cy="12" r="6.5" fill={mix(top, "#ffffff", 0.6)} opacity="0.85" />
              <circle cx="36" cy="36" r="6.5" fill={mix(top, "#ffffff", 0.6)} opacity="0.85" />
            </>
          )}
        </pattern>
      </defs>

      {/* back hair */}
      <g transform={headTransform(hairAngle, S)}>
        <HairBack design={design} ow={owH} turn={turnLocal} />
      </g>

      {/* neck */}
      <g>
        <path d={capsule(neckTop, p.neckW / 2, neckBottom, p.neckW / 2 + 4)} fill={line} stroke={line} strokeWidth={2 * ow} strokeLinejoin="round" />
        <path d={capsule(neckTop, p.neckW / 2, neckBottom, p.neckW / 2 + 4)} fill={url("neck")} />
        {wr > 0.05 && (
          <path
            d={`M ${S.pivot.x - 26} ${S.pivot.y + 30} Q ${S.pivot.x} ${S.pivot.y + 40} ${S.pivot.x + 26} ${S.pivot.y + 30} M ${S.pivot.x - 22} ${S.pivot.y + 44} Q ${S.pivot.x} ${S.pivot.y + 53} ${S.pivot.x + 22} ${S.pivot.y + 44}`}
            fill="none" stroke={wrinkleColor} strokeWidth={3} strokeLinecap="round" opacity={0.55 * wr}
          />
        )}
      </g>

      {/* legs, pelvis, shoes: one outline for the whole lower body so hips have no seams */}
      <g>
        <g fill={bottomLine} stroke={bottomLine} strokeWidth={2 * ow} strokeLinejoin="round">
          <path d={legPaths[1]} />
          <path d={legPaths[0]} />
          <path d={pelvisPath} />
        </g>
        <path d={legPaths[1]} fill={farBottom} />
        {shoe(1, true)}
        <path d={pelvisPath} fill={bottom} />
        <path d={legPaths[0]} fill={bottom} />
        <path d={legPaths[0]} fill="none" stroke={dark(bottom, 0.1)} strokeWidth={2} opacity={0} />
        {shoe(0, false)}
      </g>

      {/* far arm */}
      {arm(1, false)}

      {/* body */}
      <g transform={`translate(${S.pelvis.x} ${S.pelvis.y}) rotate(${S.lean}) scale(${S.torsoSx} ${S.torsoSy})`}>
        <path d={torsoPath} fill={top} stroke={topLine} strokeWidth={ow} strokeLinejoin="round" />
        <path d={torsoPath} fill={url("pat")} />
        <path d={torsoPath} fill={url("torso")} />
        <path d={`M ${-nk} ${-T - 6} Q 0 ${-T + 24} ${nk} ${-T - 6}`} fill="none" stroke={topLine} strokeWidth={ow} />
        <path d={`M ${-hm + 6} 14 Q 0 36 ${hm - 6} 14`} fill="none" stroke={design.topShade} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
        <path d={`M ${-wa * 0.5} ${-T * 0.34} q 18 -26 14 -60 M ${wa * 0.45} ${-T * 0.3} q -14 -22 -10 -52`} fill="none" stroke={design.topShade} strokeWidth={4} strokeLinecap="round" opacity={0.45} />
      </g>

      {/* head, face, front hair */}
      <g transform={headTransform(headAngle, S)}>
        {([-1, 1] as const).map((sg) => (
          <g key={sg}>
            <ellipse cx={sg * earX + turnLocal * -4} cy={6} rx={30} ry={40} fill={mix(skin, design.skinShade, 0.25)} stroke={line} strokeWidth={owH} />
            <ellipse cx={sg * earX + turnLocal * -4} cy={8} rx={13} ry={21} fill={design.skinShade} opacity={0.55} />
          </g>
        ))}
        <path d={HEAD_PATH} fill={url("skin")} stroke={line} strokeWidth={owH} strokeLinejoin="round" />
        {wr > 0.05 && (
          <g fill="none" stroke={wrinkleColor} strokeWidth={3.5} strokeLinecap="round" opacity={0.5 * wr + 0.1}>
            <path d="M -76 -106 Q 0 -118 76 -106 M -62 -92 Q 0 -102 62 -92" />
            {([-1, 1] as const).map((sg) => (
              <path key={sg} d={`M ${sg * 128} -30 L ${sg * 160} -44 M ${sg * 130} -18 L ${sg * 164} -18 M ${sg * 128} -6 L ${sg * 160} 8 M ${sg * 40} 10 Q ${sg * 74} 30 ${sg * 108} 10 M ${sg * 58} 54 C ${sg * 86} 72 ${sg * 94} 98 ${sg * 86} 124`} />
            ))}
          </g>
        )}
        <g transform={`scale(${dir} 1)`}>{face?.({ frame, turn: viewerTurn, design })}</g>
        <g transform={`translate(${(hairAngle - headAngle) * 0} 0)`} />
      </g>
      <g transform={headTransform(hairAngle, S)}>
        <HairFront design={design} ow={owH} turn={turnLocal} />
      </g>

      {/* near arm and held item */}
      {arm(0, true)}
    </g>
  );
};

export type { HEAD };
export { GRIP };
export type { V };
