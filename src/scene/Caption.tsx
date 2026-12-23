import type { CSSProperties } from "react";
import { FONT, tween } from "../shared";
import { Easing } from "remotion";

export const CAPTION_IN = 8;
export const CAPTION_OUT = 12;

/**
 * Chapter title over everything. Its own top layer: put it after (above) the Stage, outside any
 * cut, and it keeps running across hard cuts. Fades in over 8 frames and out over 12.
 * `frame` is the frame of the composition; the caption shows from `start` for `durationInFrames`.
 */
export const Caption = ({ text, frame, start = 0, durationInFrames = 100, sub }: { text: string; frame: number; start?: number; durationInFrames?: number; sub?: string }) => {
  if (durationInFrames < CAPTION_IN + CAPTION_OUT) throw new Error(`Caption needs at least ${CAPTION_IN + CAPTION_OUT} frames (8 in, 12 out).`);
  const local = frame - start;
  if (local < 0 || local >= durationInFrames) return null;
  const inK = tween(local, [0, CAPTION_IN], [0, 1], Easing.out(Easing.cubic));
  const outK = tween(local, [durationInFrames - CAPTION_OUT, durationInFrames], [1, 0], Easing.in(Easing.quad));
  const k = Math.min(inK, outK);
  const slide = (1 - inK) * 34 + (1 - outK) * -12;
  const box: CSSProperties = { position: "absolute", inset: 0, pointerEvents: "none", zIndex: 50, opacity: k };
  return (
    <div style={box}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 330, background: "linear-gradient(to top, rgba(34,18,52,0.82) 0%, rgba(34,18,52,0.5) 45%, rgba(34,18,52,0) 100%)" }} />
      <div style={{ position: "absolute", left: 96, bottom: 92, transform: `translateY(${slide}px)`, fontFamily: FONT, color: "#fff8ec", display: "flex", alignItems: "stretch", gap: 28 }}>
        <div style={{ width: 12, borderRadius: 6, background: "#f2b134", transformOrigin: "top", transform: `scaleY(${inK})` }} />
        <div>
          <div style={{ fontWeight: 800, fontSize: 104, lineHeight: 1.02, letterSpacing: -1, textShadow: "0 5px 0 rgba(20,10,30,0.45)" }}>{text}</div>
          {sub && <div style={{ fontWeight: 500, fontSize: 40, marginTop: 12, opacity: 0.88 }}>{sub}</div>}
        </div>
      </div>
    </div>
  );
};
