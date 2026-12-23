import type { ReactNode } from "react";
import { AbsoluteFill, Img, Freeze, useCurrentFrame } from "remotion";
import { Character } from "../character";
import { Film } from "../film";
import type { FilmScript } from "../film";
import { Head } from "../face";
import { BODY_HEIGHT, NORA, SAM } from "../shared";
import type { CharacterDesign, CharacterProps, Demo, ExpressionKey, Turn } from "../shared";
import back from "../../docs/style/target-nora-back.jpg";
import face from "../../docs/style/target-face.jpg";
import front from "../../docs/style/target-nora-front.jpg";
import look from "../../docs/style/target-look.jpg";
import sam from "../../docs/style/target-sam.jpg";

/**
 * "Match the picture": our own drawing next to the picture that the user chose, in the same pose and size.
 * Every demo has three parts of 20 frames: 0 = target and ours side by side, 20 = both on top of each other,
 * 40 = ours alone. The manager keeps poses and cameras the same, so rounds can be compared. Do not edit; if a
 * number of the pose is wrong, say it in your report. The target pictures are for study only, never for a film.
 */
const PART = 20;
const W = 1920;
const H = 1080;
const BG = "#dad3ca";

const Label = ({ x, text }: { x: number; text: string }) => (
  <div style={{ position: "absolute", left: x, top: 24, padding: "6px 18px", background: "#1d2433", color: "#fff", font: "600 30px sans-serif", borderRadius: 8 }}>{text}</div>
);

/** `target` and `ours` are both full 1920x1080 pictures. `crop` = the part (x, width) shown when they are side by side; without it both are drawn at half size. */
const Match = ({ target, ours, crop }: { target: ReactNode; ours: ReactNode; crop?: number }) => {
  const part = Math.floor(useCurrentFrame() / PART);
  const half = (left: number, child: ReactNode) => (
    <div style={{ position: "absolute", left, top: crop === undefined ? H / 4 : 0, width: W / 2 - 4, height: crop === undefined ? H / 2 : H, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: W, height: H, left: crop === undefined ? 0 : -crop, transformOrigin: "0 0", transform: crop === undefined ? "scale(0.5)" : undefined }}>{child}</div>
    </div>
  );
  if (part === 0) return <AbsoluteFill style={{ background: "#1d2433" }}>{half(0, target)}{half(W / 2 + 4, ours)}<Label x={24} text="TARGET" /><Label x={W / 2 + 28} text="OURS" /></AbsoluteFill>;
  if (part === 1) return <AbsoluteFill>{ours}<AbsoluteFill style={{ opacity: 0.5 }}>{target}</AbsoluteFill></AbsoluteFill>;
  return <AbsoluteFill>{ours}</AbsoluteFill>;
};

const FEET = 1000;
/** A whole person on a plain ground. `top`, `feet`, `x`: head top, soles and middle of the figure in the target picture (1365 px wide). */
const person = (src: string, box: { top: number; feet: number; x: number }, design: CharacterDesign, pose: Partial<CharacterProps>, turn: Turn, expressions: ExpressionKey[]) => () => {
  const k = BODY_HEIGHT[design.age] / (box.feet - box.top);
  return (
    <Match
      crop={480}
      target={<AbsoluteFill style={{ background: BG }}><Img src={src} style={{ position: "absolute", width: 1365 * k, left: W / 2 - box.x * k, top: FEET - box.feet * k }} /></AbsoluteFill>}
      ours={(
        <AbsoluteFill style={{ background: BG }}>
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
            <Character design={design} frame={90} x={W / 2} y={FEET} facing="right" turn={turn} {...pose} head={(slot) => <Head {...slot} expressions={expressions} />} />
          </svg>
        </AbsoluteFill>
      )}
    />
  );
};

const calm: ExpressionKey[] = [{ frame: 0, expression: "neutral" }];
const stand = (view: "front" | "quarter" | "back") => ({ actions: [{ frame: -200, action: "stand" as const, view }] });

/** Two people on the porch, as in `target-look.jpg`: the whole picture, all three areas together. */
const porch: FilmScript = {
  title: "Match", autoSteps: false,
  scenes: [{
    set: "houseNight", mood: "dusk", durationInFrames: 120, state: { doorOpen: 1 },
    shots: [{ durationInFrames: 120, from: { x: 1420, y: 640, zoom: 1.42 } }],
    characters: [
      { who: "nora", x: 1200, y: 975, scale: 0.76, facing: "right", rest: "tense", turn: 1.3, expressions: [{ frame: -60, expression: "worry" }], gaze: { x: 0.7, y: 0 } },
      { who: "jess", x: 1770, y: 935, scale: 0.72, facing: "left", turn: -1.6, expressions: [{ frame: -60, expression: "smile", intensity: 0.4 }], gaze: { x: -0.7, y: 0 } },
    ],
  }],
};
const Full = ({ src }: { src: string }) => <AbsoluteFill><Img src={src} style={{ width: W, height: H, objectFit: "cover" }} /></AbsoluteFill>;
const Porch = () => <Match target={<Full src={look} />} ours={<Freeze frame={60}><Film script={porch} /></Freeze>} />;

/** A close-up with a feeling, as in `target-face.jpg`. */
const Face = () => (
  <Match
    target={<Full src={face} />}
    ours={(
      <AbsoluteFill style={{ background: "#5d6786" }}>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          <Character design={NORA} frame={90} x={790} y={4390} scale={5.05} facing="right" turn={1.15} shadow={false} actions={[{ frame: -200, action: "stand", view: "quarter" }]}
            head={(slot) => <Head {...slot} expressions={[{ frame: 0, expression: "sad" }]} gaze={{ x: 0.6, y: 0 }} light={{ side: "left", color: "#ffbf6a", strength: 0.7 }} />} />
        </svg>
      </AbsoluteFill>
    )}
  />
);

export const demos: Demo[] = [
  { id: "match-porch", component: Porch, durationInFrames: 3 * PART },
  { id: "match-face", component: Face, durationInFrames: 3 * PART },
  { id: "match-front", component: person(front, { top: 29, feet: 759, x: 671 }, NORA, stand("front"), 0, calm), durationInFrames: 3 * PART },
  { id: "match-back", component: person(back, { top: 44, feet: 751, x: 684 }, NORA, stand("back"), 4, calm), durationInFrames: 3 * PART },
  { id: "match-sam", component: person(sam, { top: 37, feet: 753, x: 668 }, SAM, stand("quarter"), 1, [{ frame: 0, expression: "smile", intensity: 0.6 }]), durationInFrames: 3 * PART },
];
