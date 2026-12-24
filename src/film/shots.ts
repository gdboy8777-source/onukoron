// Shot helpers: the camera language of a film, as small functions that return a shot (without its time).
// Use them inside a scene's `shots` list:  { at: W("pointed"), ...closeUp("rosa", { zoom: 2.2 }) }
// Everything here is plain data in the end: a `focus` plus a few numbers. Pure, no React.
import type { FilmScene, FilmShot } from "./types";
import { headOf, viewOf } from "./framing";
import type { CameraShot, Size } from "./framing";

type Part = Omit<FilmShot, "durationInFrames">;
/** Leaves out every `undefined`, so a script stays plain data (it can be saved as JSON and read again). */
const tidy = <T,>(o: T): T => JSON.parse(JSON.stringify(o));
type Focus = NonNullable<FilmShot["focus"]>;

/** Everybody: the camera looks at the middle of the stage. `zoom` 1 shows 1920 x 1080 px of the set. */
export const wide = (o: { x?: number; y?: number; zoom?: number; zoomTo?: number } = {}): Part => ({
  from: { x: o.x ?? 960, y: o.y ?? 540, zoom: o.zoom ?? 1 },
  ...(o.zoomTo ? { to: { x: o.x ?? 960, y: o.y ?? 540, zoom: o.zoomTo } } : {}),
});

/**
 * One person, close: head and chest, the eyes on the upper third, space to look into (the way they face, or towards `toward`).
 * `tight: true` is the face. Give `zoom` only to override the size by name (the old way).
 */
export const closeUp = (who: string, o: { tight?: boolean; toward?: string; zoom?: number; look?: number; at?: Focus["at"]; dx?: number; dy?: number; zoomTo?: number; grow?: number; follow?: boolean } = {}): Part => tidy({
  focus: o.zoom !== undefined
    ? { who, zoom: o.zoom, zoomTo: o.zoomTo, at: o.at ?? "face", look: o.look ?? 0.3, dx: o.dx, dy: o.dy }
    : { who, size: o.tight ? "tight" : "close", grow: o.grow, toward: o.toward, at: o.at, look: o.look, dx: o.dx, dy: o.dy, follow: o.follow },
});

/** One person from the waist up (hands in the picture), eyes on the upper third, space to look into. */
export const medium = (who: string, o: { toward?: string; look?: number; at?: Focus["at"]; dx?: number; dy?: number; grow?: number; follow?: boolean } = {}): Part => tidy({
  focus: { who, size: "medium", grow: o.grow, toward: o.toward, at: o.at, look: o.look, dx: o.dx, dy: o.dy, follow: o.follow },
});

/** One whole person, standing or sitting, with the floor under them: to say where they are. */
export const full = (who: string, o: { dx?: number; dy?: number; grow?: number } = {}): Part => tidy({
  focus: { who, size: "full", grow: o.grow, dx: o.dx, dy: o.dy },
});

/**
 * Two people in one picture, both heads whole, the camera between them (`mix` = how far from the first towards the second).
 * The size is a name (default `medium`); if the two stand far apart the picture grows until both fit.
 */
export const twoShot = (a: string, b: string, o: { size?: Size; zoom?: number; at?: Focus["at"]; mix?: number; dy?: number; dx?: number; zoomTo?: number; grow?: number } = {}): Part => tidy({
  focus: o.zoom !== undefined
    ? { who: a, with: b, mix: o.mix ?? 0.5, zoom: o.zoom, zoomTo: o.zoomTo, at: o.at ?? "body", dy: o.dy }
    : { who: a, with: b, mix: o.mix ?? 0.5, size: o.size ?? "medium", grow: o.grow, at: o.at, dy: o.dy, dx: o.dx },
});

/**
 * Over the shoulder: we look at `who`, and `over` is close to the lens, soft, at the edge of the picture.
 * Put `over` a little nearer to the lens in the scene (a bigger `y` and `scale` 1.1) with `view: "back"` for the best look.
 */
export const overShoulder = (who: string, over: string, o: { size?: Size; zoom?: number; mix?: number; dy?: number; grow?: number } = {}): Part => tidy({
  focus: o.zoom !== undefined
    ? { who, with: over, mix: o.mix ?? 0.38, zoom: o.zoom, at: "face", dy: o.dy }
    : { who, with: over, mix: o.mix ?? 0.3, size: o.size ?? "close", grow: o.grow, dy: o.dy },
  soft: [over],
});

/** A close picture of a thing, not a person: a prop of the scene by name (`insert("robot")`) or a point `{ x, y }`. */
export const insert = (thing: string | { x: number; y: number }, o: { zoom?: number; grow?: number; dx?: number; dy?: number; follow?: boolean } = {}): Part => tidy({
  insert: { thing, zoom: o.zoom, grow: o.grow, dx: o.dx, dy: o.dy, follow: o.follow },
});

/** Low angle: the camera is at the knees, looking up. The person is big and strong, with the ceiling above. */
export const lowAngle = (who: string, o: { zoom?: number; look?: number; zoomTo?: number } = {}): Part => ({
  focus: { who, zoom: o.zoom ?? 1.5, zoomTo: o.zoomTo, at: "body", dy: 190, look: o.look ?? 0.1 },
});

/** High angle: the camera looks down. The person is small, with a lot of floor around. */
export const highAngle = (who: string, o: { zoom?: number; look?: number; zoomTo?: number } = {}): Part => ({
  focus: { who, zoom: o.zoom ?? 1.3, zoomTo: o.zoomTo, at: "body", dy: -230, look: o.look ?? 0.1 },
});

/** The camera on the floor: it sees feet, boots and anything that rolls by. */
export const floorLevel = (x: number, o: { zoom?: number; zoomTo?: number; toX?: number } = {}): Part => ({
  from: { x, y: 880, zoom: o.zoom ?? 1.9 },
  ...(o.zoomTo || o.toX ? { to: { x: o.toX ?? x, y: 880, zoom: o.zoomTo ?? o.zoom ?? 1.9 } } : {}),
});

/** A slow push in: the same picture, a little closer by the end (`by` = factor, 1.15 is gentle). */
export const pushIn = (shot: Part, by = 1.15): Part => {
  if (shot.focus?.size) return { ...shot, focus: { ...shot.focus, grow: by } };
  if (shot.focus) return { ...shot, focus: { ...shot.focus, zoomTo: (shot.focus.zoom ?? 2) * by } };
  if (shot.insert) return { ...shot, insert: { ...shot.insert, grow: by } };
  if (shot.from) return { ...shot, to: { ...shot.from, zoom: shot.from.zoom * by } };
  return shot;
};
/** A slow pull out. */
export const pullOut = (shot: Part, by = 1.15): Part => pushIn(shot, 1 / by);

/** A small hand-held shake (px). 2 = nervous, 5 = something happened. */
export const shaky = (shot: Part, px = 3): Part => ({ ...shot, shake: px });

// ---------- a check for what the camera shows ----------
/**
 * Finds close shots where another person's FACE is cut by the edge of the picture. Returns sentences, one per problem.
 * A person who is `soft` in the shot (over the shoulder) is allowed to touch the edge. Pure maths.
 */
export const cutFaces = (scene: FilmScene, resolve: (s: FilmScene) => CameraShot[]): string[] => {
  const out: string[] = [];
  const views = resolve(scene);
  let start = 0;
  scene.shots.forEach((shot, k) => {
    const first = start;
    start += shot.durationInFrames;
    for (const local of [0, Math.floor(shot.durationInFrames / 2), shot.durationInFrames - 1]) {
      const f = first + local;
      const view = viewOf(views[k], local);
      if (view.zoom < 1.25) continue;
      const left = view.x - 960 / view.zoom;
      const right = view.x + 960 / view.zoom;
      const top = view.y - 540 / view.zoom;
      const bottom = view.y + 540 / view.zoom;
      for (const c of scene.characters) {
        if (shot.soft?.includes(c.who) || (c.showFrom !== undefined && f < c.showFrom) || (c.hideFrom !== undefined && f >= c.hideFrom)) continue;
        const h = headOf(scene, c, f);
        if (h.y < top || h.y > bottom) continue;
        const half = 0.36 * h.u;
        const cutLeft = left > h.x - half && left < h.x + half;
        const cutRight = right > h.x - half && right < h.x + half;
        if (cutLeft || cutRight) out.push(`Scene "${scene.id ?? "?"}", shot ${k}: the face of "${c.who}" is cut by the ${cutLeft ? "left" : "right"} edge. Move the camera, or make "${c.who}" soft (overShoulder), or hide them.`);
      }
    }
  });
  return [...new Set(out)];
};
