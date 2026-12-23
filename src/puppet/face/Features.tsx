import { smooth } from "../rig/skin";
import type { FaceState, P, Person } from "../types";

/**
 * Eyes, brows and mouth of a drawn head, in pixels of the head drawing. For now only Nora's three-quarter head: the places
 * are fixed numbers read from `docs/style/parts/nora-head-quarter.jpg`.
 * `fill` gives a colour the light of the scene; new colours must be added to `FACE_COLORS`.
 */
export const FACE_COLORS = ["#f4f1ea", "#b3625a", "#6b2730"];
type Fill = (c: string) => string;


/** One eye. `box`: left corner, right corner, top, bottom of the opening. */
const Eye = ({ l, r, top, low, rx, ry, f, fill, id, lashOut, ink: INK, iris }: { l: P; r: P; top: number; low: number; rx: number; ry: number; f: FaceState; fill: Fill; id: string; lashOut: boolean; ink: string; iris: string }) => {
  const mx = (l.x + r.x) / 2, w = r.x - l.x;
  const shut = Math.min(1, f.blink + (f.smile > 0 ? f.smile * 0.12 : 0));
  const open = top - f.wide * 6 + (low - 5 - top + f.wide * 6) * shut;
  const lidL = l.y + (low - 7 - l.y) * shut * 0.6, lidR = r.y + (low - 7 - r.y) * shut * 0.5;
  const upper = `C ${l.x + w * 0.22} ${open + 4} ${mx - w * 0.12} ${open - 2} ${mx + w * 0.08} ${open} C ${mx + w * 0.3} ${open + 1} ${r.x - w * 0.06} ${open + 8} ${r.x} ${lidR}`;
  const back = `C ${r.x - 2} ${low - 4} ${mx + w * 0.22} ${low} ${mx} ${low} C ${mx - w * 0.2} ${low} ${l.x + w * 0.2} ${low - 5} ${l.x} ${lidL}`;
  const shape = `M ${l.x} ${lidL} ${upper} ${back} Z`;
  const ix = mx + (lashOut ? 4 : 2) + f.look.x * w * 0.13, iy = (top + low) / 2 - 2 + f.look.y * 6;
  return (
    <g>
      <clipPath id={id}><path d={shape} /></clipPath>
      <path d={shape} fill={fill("#f4f1ea")} />
      <g clipPath={`url(#${id})`}>
        <ellipse cx={ix} cy={iy} rx={rx} ry={ry} fill={fill(iris)} stroke={fill(INK)} strokeWidth={3} />
        <ellipse cx={ix + 0.5} cy={iy - 1} rx={rx * 0.5} ry={ry * 0.52} fill={fill(INK)} />
        <path d={`M ${l.x} ${lidL} ${upper} L ${r.x} ${lidR + 6} C ${mx + w * 0.3} ${open + 11} ${l.x + w * 0.22} ${open + 13} ${l.x} ${lidL} Z`} fill={fill(INK)} opacity={0.28} />
        <ellipse cx={ix - rx * 0.4} cy={iy - ry * 0.32} rx={rx * 0.3} ry={rx * 0.32} fill="#fff" />
      </g>
      <path d={`M ${l.x} ${lidL} ${back.replace(/^C/, "M " + r.x + " " + lidR + " C")}`} fill="none" stroke={fill(INK)} strokeWidth={2} strokeLinecap="round" />
      {lashOut
        ? <path d={`M ${l.x - 16} ${lidL - 6 + shut * 5} L ${l.x - 4} ${lidL - 11 + shut * 6} C ${l.x + w * 0.2} ${open - 5} ${mx - w * 0.12} ${open - 9} ${mx + w * 0.08} ${open - 7} C ${mx + w * 0.3} ${open - 7} ${r.x - 6} ${open + 1} ${r.x + 9} ${lidR - 10 + shut * 4} L ${r.x + 1} ${lidR + 3} C ${r.x - w * 0.08} ${open + 7} ${mx + w * 0.3} ${open + 1} ${mx + w * 0.08} ${open} C ${mx - w * 0.12} ${open - 2} ${l.x + w * 0.22} ${open + 5} ${l.x} ${lidL + 1} Z`} fill={fill(INK)} />
        : <path d={`M ${l.x} ${lidL + 1} C ${l.x + w * 0.2} ${open - 4} ${mx - w * 0.15} ${open - 8} ${mx + w * 0.08} ${open - 6} C ${mx + w * 0.3} ${open - 6} ${r.x - 4} ${open} ${r.x + 13} ${lidR - 9} L ${r.x + 1} ${lidR + 3} C ${r.x - 4} ${open + 7} ${mx + w * 0.3} ${open + 2} ${mx + w * 0.08} ${open} C ${mx - w * 0.12} ${open - 1} ${l.x + w * 0.2} ${open + 4} ${l.x} ${lidL + 1} Z`} fill={fill(INK)} />}
      <path d={`M ${l.x + 4} ${top - 9} Q ${mx} ${top - 22 - f.wide * 5} ${r.x - 1} ${top - 9}`} fill="none" stroke={fill(INK)} strokeWidth={2.2} strokeLinecap="round" opacity={0.9 - shut * 0.5} />
    </g>
  );
};

export const Features = ({ f, fill, jaw, id, person }: { f: FaceState; fill: Fill; jaw: number; id: string; person: Person }) => {
  const { ink: INK, shade: SHADE, brow: HAIR, lipTop, lipLow, iris } = person.colors;
  const inner = -13 * f.worry + 11 * f.anger - 9 * f.wide, outer = 6 * f.worry - 2 * f.anger - 7 * f.wide;
  const by = (x: number, y: number) => y + outer + (inner - outer) * smooth((x - 640) / 110);
  const fy = (x: number, y: number) => y + inner + (outer - inner) * smooth((x - 804) / 34);
  // mouth
  const o = Math.max(0, f.open), narrow = f.round * 13, up = f.smile * 9 - f.worry * 5 - f.anger * 4;
  const L = { x: 720 + narrow - f.smile * 7, y: 477 - up + o * 5 }, R = { x: 800 - narrow * 0.35, y: 471 - up * 0.6 + o * 5 };
  const topY = 470 - o * 3, lowY = 472 + o * 42;
  const topLine = `C ${L.x + 22} ${topY + 2} ${745 + narrow * 0.6} ${topY} ${770} ${topY} C 780 ${topY} 784 ${topY + 3} 789 ${topY + 2} Q 795 ${topY} ${R.x} ${R.y}`;
  const lowBack = `C ${R.x - 1} ${lowY - o * 12} ${787} ${lowY} ${766} ${lowY} C ${748} ${lowY} ${L.x + 12 + o * 4} ${lowY - o * 16} ${L.x} ${L.y}`;
  const gap = `M ${L.x} ${L.y} ${topLine} ${lowBack} Z`;
  return (
    <g strokeLinejoin="round">
      {/* bridge of the nose and the far edge of the face, which were painted over with the far eye */}
      <path d="M 797 293 C 786 310 791 328 801 347" fill="none" stroke={fill(INK)} strokeWidth={3} strokeLinecap="round" />
      <path d="M 838 258 C 835 284 824 302 823 338" fill="none" stroke={fill(INK)} strokeWidth={3} strokeLinecap="round" />
      <path d={`M 732 268 Q 752 268 753 288 Q 750 302 740 301 Q 736 284 722 274 Z`} fill={fill(SHADE)} opacity={0.8} />
      <Eye l={{ x: 794, y: 312 }} r={{ x: 822, y: 306 }} top={296} low={330} rx={9.5} ry={15} f={f} fill={fill} id={id + "ef"} lashOut={false} ink={INK} iris={iris} />
      <Eye l={{ x: 660, y: 308 }} r={{ x: 727, y: 312 }} top={288} low={327} rx={15} ry={17.5} f={f} fill={fill} id={id + "en"} lashOut ink={INK} iris={iris} />
      <path d={`M 638 ${by(638, 271)} C 660 ${by(660, 250)} 678 ${by(678, 243)} 695 ${by(695, 243)} C 716 ${by(716, 244)} 735 ${by(735, 248)} 747 ${by(747, 251)} Q 753 ${by(753, 259)} 754 ${by(754, 268)} C 735 ${by(735, 264)} 706 ${by(706, 257)} 690 ${by(690, 257)} C 670 ${by(670, 257)} 655 ${by(655, 262)} 638 ${by(638, 271)} Z`} fill={fill(HAIR)} stroke={fill(INK)} strokeWidth={2} />
      <path d={`M 805 ${fy(805, 270)} C 808 ${fy(808, 258)} 820 ${fy(820, 252)} 836 ${fy(836, 252)} L 838 ${fy(838, 266)} C 830 ${fy(830, 266)} 818 ${fy(818, 266)} 805 ${fy(805, 270)} Z`} fill={fill(HAIR)} stroke={fill(INK)} strokeWidth={2} />
      {/* lips, then the opening between them */}
      <path d={`M ${L.x + 6} ${L.y} C ${745} ${460 - o * 4} 768 ${452 - o * 4} 779 ${451 - o * 4} Q 790 ${457 - o * 4} 799 ${452 - o * 4} Q 805 ${456} ${R.x + 1} ${R.y} ${`L ${L.x + 6} ${L.y}`} Z`} fill={fill(lipTop)} />
      <path d={`M ${L.x + 6} ${L.y} C ${742} ${lowY + 14 - o * 6} 756 ${lowY + 24 - o * 8} 774 ${lowY + 24 - o * 8} Q 795 ${lowY + 22 - o * 8} ${R.x} ${R.y} Z`} fill={fill(lipLow)} />
      {o > 0.03 && (
        <g>
          <clipPath id={id + "m"}><path d={gap} /></clipPath>
          <path d={gap} fill={fill("#6b2730")} />
          <g clipPath={`url(#${id}m)`}>
            <path d={`M ${L.x} ${topY - 6} H 806 V ${topY + 5 + o * 6} Q 765 ${topY + 9 + o * 7} ${L.x} ${topY + 6} Z`} fill={fill("#f4f1ea")} />
            <ellipse cx={768} cy={lowY + 2} rx={26} ry={6 + o * 9} fill={fill("#b3625a")} />
          </g>
        </g>
      )}
      <path d={o > 0.03 ? gap : `M ${L.x} ${L.y} ${topLine}`} fill="none" stroke={fill(INK)} strokeWidth={3} strokeLinecap="round" />
      <path d={`M 758 ${496 + jaw * 2.2} Q 775 ${500 + jaw * 2.2} 791 ${495 + jaw * 2.1}`} fill="none" stroke={fill(INK)} strokeWidth={2.4} strokeLinecap="round" />
    </g>
  );
};
