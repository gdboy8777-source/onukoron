import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Character } from "../character";
import type { RigProps } from "../character";
import { Face } from "../face";
import { Caption, Stage, Transition } from "../scene";
import { GROUND_Y } from "../shared";
import type { CharacterDesign } from "../shared";
import { PROPS } from "./props";
import { bodyAt, cuesOf, designOf, expressionsOf, gazeAt, heldAt, listeningAt, resolveShots, sceneStarts, filmLength, transitionFrames, turnAt } from "./plan";
import type { FilmCharacter, FilmScene, FilmScript } from "./types";
import { lineFrames, validateFilm } from "./validate";

export { filmLength };

/** One scene at scene-local `frame`: the set, the props, and every person with the face they need. */
const SceneView = ({ scene, frame }: { scene: FilmScene; frame: number }) => {
  const shots = resolveShots(scene);
  const people = scene.characters.map((c, i) => ({ c, i, y: c.y ?? GROUND_Y }));
  // Further away (smaller y) is drawn first; the script order decides between equals.
  people.sort((a, b) => a.y - b.y || a.i - b.i);
  return (
    <Stage set={scene.set} mood={scene.mood ?? "day"} frame={frame} shots={shots}>
      {(scene.props ?? []).map((p, i) => {
        if (frame < (p.from ?? 0) || frame >= (p.to ?? Infinity)) return null;
        return <g key={`prop${i}`} transform={`translate(${p.x} ${p.y}) scale(${p.scale ?? 1})`}>{PROPS[p.prop]()}</g>;
      })}
      {people.map(({ c }) => <Person key={c.who} scene={scene} c={c} frame={frame} />)}
    </Stage>
  );
};

const Person = ({ scene, c, frame }: { scene: FilmScene; c: FilmCharacter; frame: number }) => {
  const design = designOf(c.who);
  const body = bodyAt(scene, c, frame);
  const turn = turnAt(scene, c, frame);
  const gaze = gazeAt(scene, c, frame);
  const heldName = heldAt(c, frame);
  const cues = cuesOf(scene, c);
  const expressions = expressionsOf(c);
  const listening = listeningAt(scene, c, frame);
  const props: RigProps = {
    design, frame, x: body.x, y: c.y ?? GROUND_Y, scale: c.scale, facing: body.facing, turn,
    // The whole performance, and also the single entry that is playing now (older characters read only these).
    actions: body.actions,
    action: body.action, actionStartFrame: body.actionStartFrame, fromAction: body.fromAction, speed: body.speed,
    held: heldName ? PROPS[heldName]() : undefined,
    face: (head: { frame: number; turn: number; design: CharacterDesign }) => (
      <Face {...head} seed={design.id} cues={cues.length ? cues : undefined} expressions={expressions} listening={listening} gaze={gaze} />
    ),
  };
  return <Character {...props} />;
};

/**
 * Plays a FilmScript: scenes one after another, each with its camera shots, transition, caption
 * and spoken lines. The speaker gets the mouth shapes, the others listen. Put it in a
 * composition as `<Film script={script} />` with `durationInFrames = filmLength(script)`.
 * Throws a FilmError for a bad script (unknown name, a line longer than its scene, a shot under 12 frames).
 */
export const Film = ({ script }: { script: FilmScript }) => {
  const frame = useCurrentFrame();
  validateFilm(script);
  const starts = sceneStarts(script);
  const view = (i: number, f = frame) => <SceneView scene={script.scenes[i]} frame={f - starts[i]} />;

  // The scene on screen: the last one that has started. During a transition, also the one before.
  let now = 0;
  starts.forEach((s, i) => { if (frame >= s) now = i; });
  const d = transitionFrames(script, now);
  const inTransition = now > 0 && d > 0 && frame < starts[now] + d;
  const kind = script.scenes[now].transition?.kind;
  const picture = inTransition && (kind === "dissolve" || kind === "wipe")
    ? <Transition kind={kind} frame={frame} start={starts[now]} durationInFrames={d} from={view(now - 1)} to={view(now)} />
    : view(now);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {picture}
      {script.scenes.map((scene, i) => scene.caption && (
        <Caption key={`cap${i}`} text={scene.caption.text} sub={scene.caption.sub} frame={frame} start={starts[i] + scene.caption.start} durationInFrames={scene.caption.durationInFrames} />
      ))}
      {script.scenes.flatMap((scene, i) => (scene.lines ?? []).map((line, n) => (
        <Sequence key={`line${i}-${n}`} from={starts[i] + line.start} durationInFrames={lineFrames(line) ?? 1} layout="none">
          <Audio src={staticFile(line.audio)} trimBefore={line.audioFrom ?? 0} />
        </Sequence>
      )))}
    </AbsoluteFill>
  );
};
