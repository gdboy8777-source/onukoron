import { AbsoluteFill, useCurrentFrame } from "remotion";
import { HEIGHT, NORA, WIDTH } from "../shared";
import type { Demo } from "../shared";
import { Hand } from "./Hand";
import { HANDS } from "./poses";
import { Cup, Phone } from "./props";
import type { HandName } from "./poses";

/** Every pose, seen from the back, the thumb side, the palm and in between. */
const HAND_ROLLS = [0, 45, 90, 135, 180];
const HandsGallery = () => {
  const frame = useCurrentFrame();
  const names = Object.keys(HANDS) as HandName[];
  const page = Math.min(1, Math.floor(frame / 60));
  const list = names.slice(page * 6, page * 6 + 6);
  return (
    <AbsoluteFill><svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="#e9dfcd" />
      {list.map((name, row) => (
        <g key={name}>
          <text x={40} y={110 + row * 170} fontFamily="Rubik" fontWeight={500} fontSize={34} fill="#5a4a3a">{name}</text>
          {HAND_ROLLS.map((roll, col) => (
            <g key={roll} transform={`translate(${330 + col * 290} ${190 + row * 170}) rotate(180) scale(1.45)`}>
              <Hand design={NORA} hand={HANDS[name]} thumbSide={1} ow={2} size={1} skin={NORA.skin} skinShade={NORA.skinShade} line={NORA.line} roll={roll} />
            </g>
          ))}
        </g>
      ))}
      {HAND_ROLLS.map((roll, col) => (
        <text key={roll} x={300 + col * 290} y={50} fontFamily="Rubik" fontWeight={500} fontSize={28} fill="#7a6a5a">{["back", "45", "thumb side", "135", "palm"][col]}</text>
      ))}
    </svg></AbsoluteFill>
  );
};

/** The hands that films show most: a phone, a cup, a hand on a table, pointing. Each one from the back, three quarters and the side. */
const USES: { name: string; hand: HandName; roll: number[]; held?: "phone" | "cup"; rot: number }[] = [
  { name: "phone", hand: "phone", roll: [150, 125, 95], held: "phone", rot: 8 },
  { name: "cup", hand: "cup", roll: [160, 130, 100], held: "cup", rot: 0 },
  { name: "on a table", hand: "flat", roll: [5, 25, 60], rot: 90 },
  { name: "pointing", hand: "point", roll: [100, 70, 30], rot: 70 },
];
const HandsUse = () => (
  <AbsoluteFill><svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
    <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="#e9dfcd" />
    {USES.map((u, row) => (
      <g key={u.name}>
        <text x={40} y={150 + row * 250} fontFamily="Rubik" fontWeight={500} fontSize={34} fill="#5a4a3a">{u.name}</text>
        {u.roll.map((roll, col) => (
          <g key={roll} transform={`translate(${520 + col * 480} ${150 + row * 250}) rotate(${u.rot}) scale(1.7)`}>
            <Hand design={NORA} hand={HANDS[u.hand]} thumbSide={1} ow={2} size={1} skin={NORA.skin} skinShade={NORA.skinShade} line={NORA.line} roll={roll}
              held={u.held === "phone" ? <Phone /> : u.held === "cup" ? <Cup /> : undefined} />
          </g>
        ))}
      </g>
    ))}
  </svg></AbsoluteFill>
);

export const demos: Demo[] = [
  { id: "hands-use", component: HandsUse, durationInFrames: 30 },
  { id: "character-hands", component: HandsGallery, durationInFrames: 120 },
];
