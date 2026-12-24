import { useId } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Character } from "../character";
import type { RigProps } from "../character";
import { Head, speechStress } from "../face";
import { Caption, Stage, Transition, lightOf } from "../scene";
import { BODY_HEIGHT, GROUND_Y } from "../shared";
import sfxManifest from "../../public/sfx/manifest.json";
import { PROPS } from "./props";
import { profileOf } from "./profile";
import { allSounds, bodyAt, cuesOf, designOf, expressionsOf, gazeAt, heldAt, listeningAt, placeAt, propAt, sceneStarts, filmLength as lengthOf, shotIndexAt, stateAt, transitionFrames, turnAt, useDesigns } from "./plan";
import { resolveShots } from "./framing";
import { plainScript } from "./narration";
import type { FilmCharacter, FilmScene, FilmScript, NarratedScript } from "./types";
import { lineFrames, validateFilm } from "./validate";

/** Length of a film in frames. Accepts a plain script or one timed by a narration. */
export const filmLength = (script: FilmScript | NarratedScript) => { const plain = plainScript(script); useDesigns(plain.designs); return lengthOf(plain); };

/** Sound files made by `src/film/sounds.mjs`: their length in frames. */
const SFX = sfxManifest as Record<string, { frames: number }>;

/** A soft shadow on the floor, stretched away from the main light of the set. */
const FloorShadow = ({ id, x, y, height, dir, night }: { id: string; x: number; y: number; height: number; dir: 1 | -1; night: boolean }) => {
  const rx = height * 0.26;
  return (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#120a1c" stopOpacity={night ? 0.5 : 0.36} />
          <stop offset="0.6" stopColor="#120a1c" stopOpacity={night ? 0.28 : 0.18} />
          <stop offset="1" stopColor="#120a1c" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x + dir * rx * 0.3} cy={y + 4} rx={rx} ry={height * 0.034} fill={`url(#${id})`} />
    </g>
  );
};

/** One scene at scene-local `frame`: the set, the props, and every person with the face they need. */
const SceneView = ({ scene, frame }: { scene: FilmScene; frame: number }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const prof = profileOf();
  const shots = resolveShots(scene);
  const people = scene.characters.map((c, i) => ({ c, i, y: c.y ?? GROUND_Y }));
  // Further away (smaller y) is drawn first; the script order decides between equals.
  people.sort((a, b) => a.y - b.y || a.i - b.i);
  const mood = scene.mood ?? "day";
  const light = lightOf(scene.set, mood, scene.lightDir);
  const soft = new Set(scene.shots[shotIndexAt(scene, frame)]?.soft ?? []);
  const front = (scene.foreground ?? []).some((f) => frame >= (f.from ?? 0) && frame < (f.to ?? Infinity)) ? (
    <>
      {(scene.foreground ?? []).map((f, i) => (frame < (f.from ?? 0) || frame >= (f.to ?? Infinity) ? null : (
        <g key={`fg${i}`} transform={`translate(${f.x} ${f.y}) rotate(${f.rotate ?? 0}) scale(${f.scale ?? 1})`} style={{ filter: `blur(${f.blur ?? 7}px)` }}>{PROPS[f.prop](frame)}</g>
      )))}
    </>
  ) : undefined;
  const drawProp = (p: NonNullable<FilmScene["props"]>[number], i: number) => {
    if (frame < (p.from ?? 0) || frame >= (p.to ?? Infinity)) return null;
    const now = propAt(p, frame);
    return <g key={`prop${i}`} transform={`translate(${now.x} ${now.y}) rotate(${now.rotate}) scale(${now.scale})`}>{PROPS[p.prop](frame, now.k)}</g>;
  };
  return (
    <Stage set={scene.set} mood={mood} frame={frame} shots={shots} state={stateAt(scene, frame)} lightDir={scene.lightDir} front={front} profile={prof}>
      {!prof.noProps && (scene.props ?? []).map((p, i) => (p.front ? null : drawProp(p, i)))}
      {!prof.noShadow && people.filter(({ c }) => presence(c, frame) > 0).map(({ c, y }) => (
        <FloorShadow key={`sh${c.who}`} id={`${uid}sh${c.who}`} x={placeAt(scene, c, frame).x} y={y} height={BODY_HEIGHT[designOf(c.who).age] * (c.scale ?? 1)} dir={light.dir} night={mood !== "day"} />
      ))}
      {!prof.noPeople && people.map(({ c }) => (soft.has(c.who)
        ? <g key={c.who} style={{ filter: "blur(6px)" }}><Person scene={scene} c={c} frame={frame} /></g>
        : <Person key={c.who} scene={scene} c={c} frame={frame} />))}
      {/* Props with `front: true` stand in front of the people (a robot at somebody's feet). */}
      {(scene.props ?? []).map((p, i) => (p.front ? drawProp(p, i) : null))}
    </Stage>
  );
};

/** 1 while the person is on screen; fades over 3 frames at both ends (`showFrom`, `hideFrom`). */
const FADE = 3;
export const presence = (c: FilmCharacter, frame: number) => {
  const inK = c.showFrom === undefined ? 1 : Math.min(1, Math.max(0, (frame - c.showFrom) / FADE));
  const outK = c.hideFrom === undefined ? 1 : Math.min(1, Math.max(0, (c.hideFrom - frame) / FADE));
  return Math.min(inK, outK);
};

const Person = ({ scene, c, frame }: { scene: FilmScene; c: FilmCharacter; frame: number }) => {
  const visible = presence(c, frame);
  if (visible <= 0) return null;
  const design = designOf(c.who);
  const body = bodyAt(scene, c, frame);
  const turn = turnAt(scene, c, frame);
  const gaze = gazeAt(scene, c, frame);
  const heldName = heldAt(c, frame);
  const cues = cuesOf(scene, c);
  const expressions = expressionsOf(c);
  const listening = listeningAt(scene, c, frame);
  // The warm light of the set also falls on the face, so skin never turns grey at night.
  const rim = lightOf(scene.set, scene.mood ?? "day", scene.lightDir, stateAt(scene, frame)).rim;
  const headLight = rim ? { side: lightOf(scene.set, scene.mood ?? "day", scene.lightDir).dir > 0 ? "left" as const : "right" as const, color: rim.color, strength: rim.opacity } : undefined;
  const props: RigProps = {
    design, frame, x: body.x, y: c.y ?? GROUND_Y, scale: c.scale, facing: body.startFacing, turn,
    // The whole performance and the START x: the character knows where each walk stops.
    actions: body.actions,
    action: body.action, actionStartFrame: body.actionStartFrame, fromAction: body.fromAction, speed: body.speed,
    stress: cues.length ? (f: number) => speechStress(cues, f) : undefined,
    held: heldName ? PROPS[heldName]() : undefined,
    heldRotates: heldName === "phone",
    head: (slot) => (
      <Head {...slot} cues={cues.length ? cues : undefined} expressions={expressions} listening={listening} gaze={gaze} light={headLight} />
    ),
  };
  return visible < 1 ? <g opacity={visible}><Character {...props} /></g> : <Character {...props} />;
};

/**
 * Plays a FilmScript: scenes one after another, each with its camera shots, transition, caption
 * and spoken lines. The speaker gets the mouth shapes, the others listen. Put it in a
 * composition as `<Film script={script} />` with `durationInFrames = filmLength(script)`.
 * Throws a FilmError for a bad script (unknown name, a line longer than its scene, a shot under 12 frames).
 */
export const Film = ({ script: given }: { script: FilmScript | NarratedScript }) => {
  const frame = useCurrentFrame();
  const script = plainScript(given);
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
      {script.narration && (
        <Audio src={staticFile(script.narration.audio)} volume={script.narration.volume ?? 1} />
      )}
      {allSounds(script).map((snd, n) => (
        <Sequence key={`sfx${n}`} from={snd.start} durationInFrames={snd.durationInFrames ?? SFX[snd.sound]?.frames ?? 120} layout="none">
          <Audio src={staticFile(snd.sound)} volume={snd.volume ?? 0.3} loop={snd.loop} />
        </Sequence>
      ))}
      {script.scenes.flatMap((scene, i) => (scene.lines ?? []).filter((line) => !line.silent).map((line, n) => (
        <Sequence key={`line${i}-${n}`} from={starts[i] + line.start} durationInFrames={lineFrames(line) ?? 1} layout="none">
          <Audio src={staticFile(line.audio)} trimBefore={line.audioFrom ?? 0} />
        </Sequence>
      )))}
    </AbsoluteFill>
  );
};
