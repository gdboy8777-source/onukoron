import { AbsoluteFill, useCurrentFrame } from "remotion";
import { HEIGHT, NORA, WIDTH } from "../shared";
import type { Demo } from "../shared";
import { Hand } from "./Hand";
import { HANDS } from "./poses";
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

export const demos: Demo[] = [
  { id: "character-hands", component: HandsGallery, durationInFrames: 120 },
];
