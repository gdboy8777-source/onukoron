import { useId } from "react";
import { between, curve, mix, seeded, smallness, turned, useLens, viewTurn, type CharacterDesign, type P, type P3 } from "../shared";
import { mix as tint, n2 } from "../face/color";

/**
 * The bob from `study-face`, for turns from -1 to 1: two edges per side (along the face, outside) with a depth, and fine strands between
 * them. Side and back views are still the ones of drawnData.ts (Agent 5 redraws them); `bobShare` blends the two.
 */
const HAIR: Record<"r" | "l", { inner: P3[]; outer: P3[] }> = {
  r: {
    inner: [[-38, -186, 60], [2, -150, 78], [56, -112, 78], [98, -62, 58], [119, 5, 34], [124, 80, 20], [121, 150, 16], [92, 206, 30]],
    outer: [[-38, -207, 20], [38, -224, 8], [116, -196, 0], [170, -128, -10], [197, -34, -16], [212, 62, -16], [212, 150, -10], [158, 226, 6]],
  },
  l: {
    inner: [[-38, -186, 60], [-60, -152, 78], [-84, -112, 70], [-106, -62, 54], [-121, 5, 34], [-126, 80, 20], [-123, 150, 16], [-94, 206, 30]],
    outer: [[-38, -207, 20], [-84, -214, 8], [-136, -184, 0], [-174, -122, -10], [-196, -34, -16], [-211, 62, -16], [-211, 150, -10], [-160, 226, 6]],
  },
};
const NAPE: P[] = [[-186, -60], [-204, 80], [-186, 212], [-70, 196], [0, 190], [70, 196], [186, 212], [204, 80], [186, -60], [0, -170]];

/** How much of the new bob is seen at a turn: all of it a little past the quarter view, then a quick change to the side view. */
export const bobShare = (turn: number) => Math.max(0, Math.min(1, (1.5 - Math.abs(turn)) / 0.1));

type Props = { design: CharacterDesign; ow: number; turn: number; sway: number };
const swing = (sway: number, y: number) => 1.1 * sway * Math.max(0, Math.min(1, (y + 60) / 280)) ** 1.3;
const place = (turn: number, sway: number) => (p: P3): P => { const [x, y] = turned(p, viewTurn(turn)); return [x + swing(sway, y), y]; };

export const BobBack = ({ design, ow, turn, sway }: Props) => {
  const a = viewTurn(turn) * Math.PI / 4;
  const dark = tint(design.hair, "#000000", 0.5);
  return <path d={curve(NAPE.map(([x, y]): P => [x * Math.cos(a) - 34 * Math.sin(a) + swing(sway, y), y]), true)} fill={dark} stroke={dark} strokeWidth={ow} />;
};

export const BobFront = ({ design, ow, turn, sway }: Props) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fine = smallness(ow, useLens()) < 6;
  const at = place(turn, sway);
  const dark = tint(design.hair, "#000000", 0.5);
  const mid = tint(design.hair, design.hairShade, 0.55);
  const light = tint(design.hairShade, "#ffffff", 0.22);
  const count = 84;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} gradientUnits="userSpaceOnUse" x1="-60" y1="-215" x2="20" y2="230">
          <stop offset="0" stopColor={mid} /><stop offset="0.16" stopColor={light} /><stop offset="0.3" stopColor={mid} /><stop offset="0.62" stopColor={design.hair} /><stop offset="0.78" stopColor={design.hairShade} /><stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`${id}r`}><stop offset="0.3" stopColor={dark} stopOpacity="0" /><stop offset="1" stopColor={dark} stopOpacity="0.8" /></linearGradient>
        <linearGradient id={`${id}l`}><stop offset="0" stopColor={dark} stopOpacity="0.55" /><stop offset="0.6" stopColor={dark} stopOpacity="0" /></linearGradient>
      </defs>
      {(["l", "r"] as const).map((side) => {
        const inner = HAIR[side].inner.map(at);
        const outer = HAIR[side].outer.map(at);
        const area = between(inner, outer);
        return (
          <g key={side}>
            <path d={area} fill={design.hair} />
            <path d={area} fill={`url(#${id}${side})`} />
            {fine ? Array.from({ length: count }, (_, i) => {
              const t = (i + 0.5) / count;
              const wave = (j: number) => seeded(`${side}${i}`, -5, 5) * Math.sin(j * 1.1 + t * 9);
              const line = mix(inner, outer, t).map(([x, y], j): P => [x + wave(j) * (j / 7), y + (j === 7 ? seeded(`e${side}${i}`, -8, 3) + 5 * Math.sin(t * Math.PI * 5) : 0)]);
              const deep = i % 4 === 0;
              return <path key={i} d={curve(line)} fill="none" stroke={deep ? dark : `url(#${id}s)`} strokeWidth={n2(seeded(`w${side}${i}`, 1, 2.6))} opacity={deep ? 0.42 : 0.5} strokeLinecap="round" />;
            }) : [0.3, 0.6].map((t) => <path key={t} d={curve(mix(inner, outer, t))} fill="none" stroke={`url(#${id}s)`} strokeWidth={9} opacity={0.5} />)}
            {[0.2, 0.46, 0.74].map((t) => {
              const line = mix(inner, outer, t);
              return <path key={t} d={between(line, mix(inner, outer, t + 0.07).map((p, j) => (j < 2 || j > 6 ? line[j] : p)))} fill={dark} opacity={0.5} />;
            })}
            <path d={area} fill="none" stroke={dark} strokeWidth={ow * 0.8} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};
