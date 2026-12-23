import { CAST, FPS } from "../shared";
import { MIN_SHOT_FRAMES, validateShots } from "../scene";
import type { FilmCharacter, FilmLine, FilmScene, FilmScript } from "./types";

/** Every error a script can have is a FilmError, with a message a script writer can act on. */
export class FilmError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FilmError";
  }
}

export const KNOWN_SETS = ["livingRoom", "kitchen", "street"] as const;
export const KNOWN_PROPS = ["cake", "plate"] as const;
export const KNOWN_NAMES = CAST.map((c) => c.id);

/** Length of a line in frames: from `audioFrom` to `audioTo`, or to the end of the last cue. */
export const lineFrames = (line: FilmLine) => {
  const from = line.audioFrom ?? 0;
  const lastCue = line.cues?.length ? Math.round(Math.max(...line.cues.map((c) => c.endS)) * FPS) : undefined;
  const to = line.audioTo ?? lastCue;
  if (to === undefined) return undefined;
  return to - from;
};

const where = (scene: FilmScene, s: number) => `Scene ${s}${scene.id ? ` ("${scene.id}")` : ""}`;

const checkName = (who: string, scene: FilmScene, s: number, what: string) => {
  const here = scene.characters.map((c) => c.who);
  if (!KNOWN_NAMES.includes(who)) {
    throw new FilmError(`${where(scene, s)}: ${what} names "${who}", but there is no such character. Known names: ${KNOWN_NAMES.join(", ")}.`);
  }
  if (!here.includes(who)) {
    throw new FilmError(`${where(scene, s)}: ${what} names "${who}", who is not in this scene. Add "${who}" to the scene's characters (now: ${here.join(", ") || "nobody"}).`);
  }
};

const checkCharacter = (c: FilmCharacter, scene: FilmScene, s: number) => {
  if (!KNOWN_NAMES.includes(c.who)) {
    throw new FilmError(`${where(scene, s)}: character "${c.who}" is unknown. Known names: ${KNOWN_NAMES.join(", ")}.`);
  }
  if (!Number.isFinite(c.x)) throw new FilmError(`${where(scene, s)}: character "${c.who}" has no start position x.`);
  for (const p of c.held ?? []) {
    if (!(KNOWN_PROPS as readonly string[]).includes(p.prop)) throw new FilmError(`${where(scene, s)}: "${c.who}" holds "${p.prop}", which does not exist. Props: ${KNOWN_PROPS.join(", ")}.`);
  }
};

/**
 * Throws a FilmError for the first problem found. Checked: unknown set, name or prop; a line
 * that runs past the end of its scene; a shot shorter than 12 frames; a caption outside its scene.
 */
export const validateFilm = (script: FilmScript) => {
  if (!script.scenes?.length) throw new FilmError("The film has no scenes.");
  script.scenes.forEach((scene, s) => {
    if (!(KNOWN_SETS as readonly string[]).includes(scene.set)) {
      throw new FilmError(`${where(scene, s)}: unknown set "${scene.set}". Sets: ${KNOWN_SETS.join(", ")}.`);
    }
    if (!Number.isInteger(scene.durationInFrames) || scene.durationInFrames < 1) {
      throw new FilmError(`${where(scene, s)}: durationInFrames must be a whole number of frames, not ${scene.durationInFrames}.`);
    }
    scene.characters.forEach((c) => checkCharacter(c, scene, s));
    scene.characters.forEach((c) => {
      for (const a of c.actions ?? []) {
        if (!["stand", "talk", "point", "hold", "walk"].includes(a.action)) throw new FilmError(`${where(scene, s)}: "${c.who}" has an unknown action "${a.action}".`);
      }
    });

    // Shots: each at least 12 frames. Say which scene it is in.
    scene.shots.forEach((shot, i) => {
      if (shot.focus) checkName(shot.focus.who, scene, s, `shot ${i}`);
      if (!Number.isInteger(shot.durationInFrames) || shot.durationInFrames < MIN_SHOT_FRAMES) {
        throw new FilmError(
          `${where(scene, s)}, shot ${i} is ${shot.durationInFrames} frames long. A shot must be at least ${MIN_SHOT_FRAMES} whole frames: shorter shots look like a glitch. Make it longer or remove it.`,
        );
      }
      if (!shot.focus && !shot.from) throw new FilmError(`${where(scene, s)}, shot ${i} needs either "from" (a camera view) or "focus" (a character).`);
    });
    validateShots(scene.shots.map((shot) => ({ durationInFrames: shot.durationInFrames, from: shot.from ?? { x: 0, y: 0, zoom: 1 }, to: shot.to })));

    // Lines: known speaker, and the sound must end before the scene does.
    (scene.lines ?? []).forEach((line, i) => {
      checkName(line.who, scene, s, `line ${i}`);
      const length = lineFrames(line);
      if (length === undefined) throw new FilmError(`${where(scene, s)}, line ${i} ("${line.who}") has neither "audioTo" nor "cues", so its length is unknown.`);
      if (length <= 0) throw new FilmError(`${where(scene, s)}, line ${i} ("${line.who}") has no sound: audioTo must be after audioFrom.`);
      const end = line.start + length;
      if (line.start < 0 || end > scene.durationInFrames) {
        throw new FilmError(
          `${where(scene, s)}, line ${i} ("${line.who}") runs from frame ${line.start} to ${end}, but the scene is only ${scene.durationInFrames} frames long. ` +
            `Make the scene at least ${end} frames, start the line earlier, or play a shorter part of the audio.`,
        );
      }
    });

    for (const p of scene.props ?? []) {
      if (!(KNOWN_PROPS as readonly string[]).includes(p.prop)) throw new FilmError(`${where(scene, s)}: prop "${p.prop}" does not exist. Props: ${KNOWN_PROPS.join(", ")}.`);
    }
    if (scene.caption && scene.caption.start + scene.caption.durationInFrames > scene.durationInFrames) {
      throw new FilmError(`${where(scene, s)}: the caption "${scene.caption.text}" runs past the end of the scene.`);
    }
  });
};
