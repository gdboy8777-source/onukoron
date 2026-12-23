import { clamp } from "./geometry";
import type { CharacterDesign } from "../shared/types";
import { mix, n2 } from "./color";
import type { ExprParams } from "./expressions";
import type { Look } from "./look";

// ---- eyes -------------------------------------------------------------------------------------
export type EyeProps = {
  uid: string; design: CharacterDesign; look: Look; e: ExprParams; blink: number; cover: number;
  gaze: { x: number; y: number }; flip: boolean; crow: number; bags: number; near: number;
};

/** Point on the upper lid curve, 0 = inner corner, 1 = outer corner. */
const lidPoint = (rx: number, k: number, a: number, b: number, u: number): [number, number] => {
  const v = 1 - u;
  return [
    v * v * v * -rx + 3 * v * v * u * -k + 3 * v * u * u * k + u * u * u * rx,
    3 * v * v * u * a + 3 * v * u * u * b,
  ];
};

/**
 * One eye in its own space: origin = centre, the inner corner is at -x. The left eye is this,
 * mirrored. Everything the lids do comes from `cover`, `lower` and `tilt`.
 */
export const Eye = ({ uid, design, look, e, blink, cover, gaze, flip, crow, bags, near }: EyeProps) => {
  const rx = look.eyeRx;
  const ry = look.eyeRy * e.eOpen;
  const top0 = -ry;
  const bottom0 = ry * 0.9;
  const height = bottom0 - top0;
  const covered = 1 - (1 - clamp(cover, 0, 1)) * (1 - blink);
  const bottom = bottom0 - (e.eLower + 0.08 * blink) * height;
  const top = top0 + covered * (bottom - top0);
  const tilt = e.eTilt * (1 - blink);
  const a = (4 * top) / 3 + tilt;
  const b = (4 * top) / 3 - tilt;
  const lowC = (4 * bottom) / 3;
  const k = rx * 0.62;
  const upper = `M ${n2(-rx)} 0 C ${n2(-k)} ${n2(a)} ${n2(k)} ${n2(b)} ${n2(rx)} 0`;
  const aperture = `${upper} C ${n2(k)} ${n2(lowC)} ${n2(-k)} ${n2(lowC)} ${n2(-rx)} 0 Z`;
  const lowerLine = `M ${n2(-rx)} 0 C ${n2(-k)} ${n2(lowC)} ${n2(k)} ${n2(lowC)} ${n2(rx)} 0`;

  // Lower lid with thickness: a band under the opening, lighter than the skin, with a soft edge.
  const lowH = look.lowerLid * (1 - 0.3 * blink) * (1 + 0.5 * e.eLower);
  const lowC2 = lowC + lowH * 1.33;
  const lowerBand = `${lowerLine} C ${n2(k)} ${n2(lowC2)} ${n2(-k)} ${n2(lowC2)} ${n2(-rx)} 0 Z`;
  const lowerEdge = `M ${n2(-rx * 0.96)} ${n2(lowH * 0.2)} C ${n2(-k)} ${n2(lowC2)} ${n2(k)} ${n2(lowC2)} ${n2(rx * 0.96)} ${n2(lowH * 0.2)}`;

  // Upper lid skin: a fold above the lashes that gets deeper for heavy lids.
  const foldH = (4 + 6 * look.lid) * (1 - 0.6 * clamp((e.eOpen - 1) * 3, 0, 1)) * (1 - 0.5 * blink);
  const fold = (h: number) => `M ${n2(-rx)} 0 C ${n2(-k)} ${n2(a - h * 1.33)} ${n2(k)} ${n2(b - h * 1.33)} ${n2(rx)} 0 C ${n2(k)} ${n2(b)} ${n2(-k)} ${n2(a)} ${n2(-rx)} 0 Z`;

  // The upper lid as one thick, tapered shape, like the target: heavy over the eye, fine at the inner corner.
  const thick = 5.2 + 2.6 * clamp(look.lashes, 0, 1.3) + 1.5 * look.lid;
  const lidTop: [number, number][] = [], lidBot: [number, number][] = [], shadeLow: [number, number][] = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18;
    const [x, y] = lidPoint(rx, k, a, b, u);
    const th = thick * (0.22 + 0.78 * Math.pow(Math.sin(Math.PI * clamp(u * 0.82 + 0.1, 0, 1)), 0.8)) * (1 - 0.35 * blink);
    lidTop.push([x, y - th]); lidBot.push([x, y + 0.8]); shadeLow.push([x, y + 7 + 4 * Math.sin(Math.PI * u)]);
  }
  const poly = (pts: [number, number][]) => `M ${pts.map(([x, y]) => `${n2(x)} ${n2(y)}`).join(" L ")} Z`;
  const lidShape = poly([...lidTop, ...[...lidBot].reverse()]);
  const lidShadow = poly([...lidBot, ...[...shadeLow].reverse()]);
  const gx = clamp(gaze.x * (flip ? -1 : 1), -1, 1);
  const irisR = Math.min(19.5 * look.iris * e.eIris, rx * 0.66);
  // Both pupils lean towards the nose, so they meet on a point in front of the face. Looking far
  // to the side, or at the far distance, they go parallel.
  const converge = clamp(0.55 + 0.5 * Math.max(0, gaze.y) + 0.4 * near - 0.7 * Math.abs(gaze.x), 0, 1.2);
  const ix = gx * 14 * (rx / 36) - converge * 4.2;
  const iy = clamp(gaze.y, -1, 1) * 9 + (top + bottom) * 0.04;
  const iris = design.iris;
  const lineColor = design.line;
  const darkLine = mix(design.line, "#140a0c", 0.62);
  const clip = `${uid}-clip`;
  const crease = top - 7 - 2.5 * look.lid;
  const creaseOpacity = (0.5 + 0.2 * look.lid) * (1 - covered * 0.75) * (1 - blink);

  // Lashes: strong on Nora, small on Rosa, none on Leo.
  const lashLines: string[] = [];
  if (look.lashes > 0.7) {
    for (const u of [0.55, 0.72, 0.88]) {
      const [x, y] = lidPoint(rx, k, a, b, u);
      const len = 6 + 7 * (look.lashes - 0.7) * 2 + u * 4;
      lashLines.push(`M ${n2(x)} ${n2(y)} L ${n2(x + len * 0.55)} ${n2(y - len * 0.8)}`);
    }
  }
  const flick = look.lashes > 0.4
    ? `M ${n2(rx - 3)} ${n2(top * 0.2)} Q ${n2(rx + 3 + 5 * look.lashes)} ${n2(top * 0.1 - 1)} ${n2(rx + 4 + 6 * look.lashes)} ${n2(-3 - 4 * look.lashes + top * 0.1)}`
    : "";

  return (
    <g>
      <defs>
        <clipPath id={clip}><path d={aperture} /></clipPath>
        <clipPath id={`${uid}-ir`}><circle r={n2(irisR)} /></clipPath>
        <radialGradient id={`${uid}-iris`} cx="45%" cy="40%" r="65%">
          <stop offset="0" stopColor={mix(iris, "#ffffff", 0.38)} />
          <stop offset="0.6" stopColor={iris} />
          <stop offset="1" stopColor={mix(iris, "#000000", 0.4)} />
        </radialGradient>
        <radialGradient id={`${uid}-white`} cx="50%" cy="52%" r="62%">
          <stop offset="0" stopColor="#fffaf1" />
          <stop offset="0.65" stopColor="#f5ebdd" />
          <stop offset="1" stopColor="#d9c8b6" />
        </radialGradient>
        <linearGradient id={`${uid}-lid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2018" stopOpacity="0.5" />
          <stop offset="0.55" stopColor="#3b2018" stopOpacity="0.16" />
          <stop offset="1" stopColor="#3b2018" stopOpacity="0" />
        </linearGradient>
      </defs>

      {bags > 0.02 && (
        <path d={`M ${n2(-rx * 0.7)} ${n2(ry + lowH + 7)} Q 0 ${n2(ry + lowH + 18)} ${n2(rx * 0.75)} ${n2(ry + lowH + 6)}`} fill="none" stroke={lineColor} strokeWidth={2.2} strokeLinecap="round" opacity={n2(0.4 * bags)} />
      )}
      {crow > 0.02 && (
        <g stroke={lineColor} strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={n2(0.5 * crow)}>
          <path d={`M ${n2(rx + 7)} -5 L ${n2(rx + 20)} -12`} />
          <path d={`M ${n2(rx + 9)} 2 L ${n2(rx + 24)} 3`} />
          <path d={`M ${n2(rx + 7)} 9 L ${n2(rx + 19)} 16`} />
        </g>
      )}

      {foldH > 0.5 && look.lid > 0.6 && (
        <g fill={design.skinShade}>
          <path d={fold(foldH)} opacity={0.3} />
        </g>
      )}
      <path d={lowerBand} fill={mix(design.skin, "#ffffff", 0.2)} opacity={0.9} />
      <path d={lowerEdge} fill="none" stroke={lineColor} strokeWidth={1.8} strokeLinecap="round" opacity={n2(0.22 + 0.14 * e.eLower)} />

      <g clipPath={`url(#${clip})`}>
        <rect x={-rx - 3} y={-ry - 8} width={2 * rx + 6} height={2 * ry + 16} fill="#f8f1e9" />
        <ellipse cx={n2(-rx + 4)} cy={1} rx={4} ry={3} fill={mix(design.skin, design.blush, 0.5)} opacity={0.75} />
        <g transform={`translate(${n2(ix)} ${n2(iy)})`}>
          <circle r={n2(irisR)} fill={mix(iris, "#150c0a", 0.32)} />
          <g clipPath={`url(#${uid}-ir)`}><ellipse cx={0} cy={n2(irisR * 0.5)} rx={n2(irisR * 0.78)} ry={n2(irisR * 0.5)} fill={mix(iris, "#ffffff", 0.1)} /></g>
          <circle r={n2(irisR - 1)} fill="none" stroke="#1b0f0e" strokeWidth={2.4} />
          <circle r={n2(8.2 * e.ePupil * look.iris * e.eIris)} fill="#150c0d" />
          <circle cx={n2(-irisR * 0.34)} cy={n2(-irisR * 0.38)} r={n2(irisR * 0.27)} fill="#ffffff" />
          <circle cx={n2(irisR * 0.3)} cy={n2(irisR * 0.34)} r={n2(irisR * 0.1)} fill="#ffffff" opacity={0.8} />
        </g>
        <path d={lidShadow} fill="#8a5a48" opacity={0.42} />
      </g>

      {e.wet > 0.05 && (
        <g opacity={n2(e.wet)}>
          <path d={lowerLine} fill="none" stroke="#d6ecf7" strokeWidth={5} strokeLinecap="round" opacity={0.7} transform="translate(0 2)" />
          <path d={lowerLine} fill="none" stroke="#ffffff" strokeWidth={1.8} strokeLinecap="round" opacity={0.8} transform="translate(0 0.5)" />
        </g>
      )}
      <path d={lowerLine} fill="none" stroke={lineColor} strokeWidth={2} strokeLinecap="round" opacity={n2(0.3 + 0.35 * e.eLower + 0.3 * blink)} />
      <path d={lidShape} fill={darkLine} stroke={darkLine} strokeWidth={1.6} strokeLinejoin="round" />
      <path d={upper} fill="none" stroke={darkLine} strokeWidth={3} strokeLinecap="round" />
      {flick && <path d={flick} fill="none" stroke={darkLine} strokeWidth={n2(3.4 + 1.6 * look.lashes)} strokeLinecap="round" />}
      {false && lashLines.length > 0 && <path d={lashLines.join(" ")} fill="none" stroke={lineColor} strokeWidth={2.6} strokeLinecap="round" opacity={n2(1 - 0.6 * blink)} />}
      <path
        d={`M ${n2(-rx * 0.78)} ${n2(crease + 6)} Q 0 ${n2(crease - 6)} ${n2(rx * 0.85)} ${n2(crease + 4)}`}
        fill="none" stroke={lineColor} strokeWidth={1.8} strokeLinecap="round" opacity={n2(creaseOpacity * 0.6)}
      />
    </g>
  );
};
