import { FPS } from "../shared";
import { knownNames, useDesigns } from "./cast";
import { MIN_SHOT_FRAMES, validateShots } from "../scene";
import type { FilmCharacter, FilmLine, FilmScene, FilmScript } from "./types";

/** Every error a script can have is a FilmError, with a message a script writer can act on. */
export class FilmError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FilmError";
  }
}

export const KNOWN_SETS = ["livingRoom", "kitchen", "street", "diningRoom", "houseNight", "bedroom", "hallway", "suburb", "diner", "car"] as const;
export const KNOWN_PROPS = ["cake", "plate", "key", "robot", "robotSweater", "slipper", "phone", "leaves", "armchair", "slipperUp", "cup", "suitcase", "pipes", "cheese", "rainGlass", "blanket"] as const;
export const KNOWN_ACTIONS = ["stand", "talk", "point", "hold", "walk", "sit", "knock", "reach", "lie", "phone", "crossArms", "coverFace", "laugh", "shrug", "handOnChest", "handToMouth", "handOver", "leanIn", "turnAway"] as const;
export const KNOWN_VIEWS = ["front", "quarter", "side", "back"] as const;
export const KNOWN_STATE = ["doorOpen", "window", "lampOn", "phone", "police", "speed", "rain"] as const;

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
  if (!knownNames().includes(who)) {
    throw new FilmError(`${where(scene, s)}: ${what} names "${who}", but there is no such character. Known names: ${knownNames().join(", ")}.`);
  }
  if (!here.includes(who)) {
    throw new FilmError(`${where(scene, s)}: ${what} names "${who}", who is not in this scene. Add "${who}" to the scene's characters (now: ${here.join(", ") || "nobody"}).`);
  }
};

const checkCharacter = (c: FilmCharacter, scene: FilmScene, s: number) => {
  if (!knownNames().includes(c.who)) {
    throw new FilmError(`${where(scene, s)}: character "${c.who}" is unknown. Known names: ${knownNames().join(", ")}.`);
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
  useDesigns(script.designs);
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
        if (!(KNOWN_ACTIONS as readonly string[]).includes(a.action)) throw new FilmError(`${where(scene, s)}: "${c.who}" has an unknown action "${a.action}". Actions: ${KNOWN_ACTIONS.join(", ")}.`);
        if (a.view && !(KNOWN_VIEWS as readonly string[]).includes(a.view)) throw new FilmError(`${where(scene, s)}: "${c.who}" has an unknown view "${a.view}". Views: ${KNOWN_VIEWS.join(", ")}.`);
      }
      const turns = typeof c.turn === "number" ? [c.turn] : (c.turn ?? []).map((k) => k.value);
      for (const t of turns) if (!(t >= -4 && t <= 4)) throw new FilmError(`${where(scene, s)}: "${c.who}" has a turn of ${t}. A turn goes from -4 to 4 (0 = front, 2 = profile, 4 = from behind).`);
    });

    // Shots: each at least 12 frames. Say which scene it is in.
    scene.shots.forEach((shot, i) => {
      if (shot.focus) checkName(shot.focus.who, scene, s, `shot ${i}`);
      if (!Number.isInteger(shot.durationInFrames) || shot.durationInFrames < MIN_SHOT_FRAMES) {
        throw new FilmError(
          `${where(scene, s)}, shot ${i} is ${shot.durationInFrames} frames long. A shot must be at least ${MIN_SHOT_FRAMES} whole frames: shorter shots look like a glitch. Make it longer or remove it.`,
        );
      }
      if (shot.focus?.with) checkName(shot.focus.with, scene, s, `shot ${i}`);
      if (shot.focus?.toward) checkName(shot.focus.toward, scene, s, `shot ${i}`);
      if (shot.insert && typeof shot.insert.thing === "string" && !(scene.props ?? []).some((p) => p.prop === shot.insert!.thing)) throw new FilmError(`${where(scene, s)}, shot ${i}: insert("${shot.insert.thing}") but the scene has no such prop. Add it to "props", or give a point { x, y }.`);
      if (!shot.focus && !shot.from && !shot.insert) throw new FilmError(`${where(scene, s)}, shot ${i} needs either "from" (a camera view), "focus" (a character) or "insert" (a thing).`);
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

    for (const name of Object.keys(scene.state ?? {})) {
      if (!(KNOWN_STATE as readonly string[]).includes(name)) throw new FilmError(`${where(scene, s)}: the set state "${name}" does not exist. State: ${KNOWN_STATE.join(", ")}.`);
    }
    for (const p of scene.props ?? []) {
      if (!(KNOWN_PROPS as readonly string[]).includes(p.prop)) throw new FilmError(`${where(scene, s)}: prop "${p.prop}" does not exist. Props: ${KNOWN_PROPS.join(", ")}.`);
    }
    if (scene.caption && scene.caption.start + scene.caption.durationInFrames > scene.durationInFrames) {
      throw new FilmError(`${where(scene, s)}: the caption "${scene.caption.text}" runs past the end of the scene.`);
    }
  });
};
