// Shot helpers: the camera language of a film, as small functions that return a shot (without its time).
// Use them inside a scene's `shots` list:  { at: W("pointed"), ...closeUp("rosa", { zoom: 2.2 }) }
// Everything here is plain data in the end: a `focus` plus a few numbers. Pure, no React.
import { BODY_HEIGHT, GROUND_Y } from "../shared";
import { designOf } from "./cast";
import { placeAt } from "./plan";
import type { FilmScene, FilmShot } from "./types";

type Part = Omit<FilmShot, "durationInFrames">;
type Focus = NonNullable<FilmShot["focus"]>;

/** Everybody: the camera looks at the middle of the stage. `zoom` 1 shows 1920 x 1080 px of the set. */
export const wide = (o: { x?: number; y?: number; zoom?: number; zoomTo?: number } = {}): Part => ({
  from: { x: o.x ?? 960, y: o.y ?? 540, zoom: o.zoom ?? 1 },
  ...(o.zoomTo ? { to: { x: o.x ?? 960, y: o.y ?? 540, zoom: o.zoomTo } } : {}),
});

/** One person, close, standing off centre with space to look into (`look` 0..0.5; 0.3 = a third of the screen). */
export const closeUp = (who: string, o: { zoom?: number; look?: number; at?: Focus["at"]; dx?: number; dy?: number; zoomTo?: number } = {}): Part => ({
  focus: { who, zoom: o.zoom ?? 2.2, zoomTo: o.zoomTo, at: o.at ?? "face", look: o.look ?? 0.3, dx: o.dx, dy: o.dy },
});

/** Two people in one picture: the camera sits between them (`mix` = how far from the first towards the second). */
export const twoShot = (a: string, b: string, o: { zoom?: number; at?: Focus["at"]; mix?: number; dy?: number; zoomTo?: number } = {}): Part => ({
  focus: { who: a, with: b, mix: o.mix ?? 0.5, zoom: o.zoom ?? 1.5, zoomTo: o.zoomTo, at: o.at ?? "body", dy: o.dy },
});

/**
 * Over the shoulder: we look at `who`, and `over` is close to the lens, soft, at the edge of the picture.
 * Put `over` a little nearer to the lens in the scene (a bigger `y` and `scale` 1.1) with `view: "back"` for the best look.
 */
export const overShoulder = (who: string, over: string, o: { zoom?: number; mix?: number; dy?: number } = {}): Part => ({
  focus: { who, with: over, mix: o.mix ?? 0.38, zoom: o.zoom ?? 1.9, at: "face", dy: o.dy },
  soft: [over],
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
  if (shot.focus) return { ...shot, focus: { ...shot.focus, zoomTo: shot.focus.zoom * by } };
  if (shot.from) return { ...shot, to: { ...shot.from, zoom: shot.from.zoom * by } };
  return shot;
};
/** A slow pull out. */
export const pullOut = (shot: Part, by = 1.15): Part => pushIn(shot, 1 / by);

/** A small hand-held shake (px). 2 = nervous, 5 = something happened. */
export const shaky = (shot: Part, px = 3): Part => ({ ...shot, shake: px });

// ---------- a check for what the camera shows ----------
/** Half width of a head, in stage px, at scale 1 (an adult: the skull is about 120 px wide). */
const HEAD_HALF = { child: 46, adult: 56, elder: 54 } as const;

/**
 * Finds close shots where another person's FACE is cut by the edge of the picture. Returns sentences, one per problem.
 * A person who is `soft` in the shot (over the shoulder) is allowed to touch the edge. Pure maths.
 */
export const cutFaces = (scene: FilmScene, resolve: (s: FilmScene) => { from: { x: number; y: number; zoom: number }; to?: { x: number; y: number; zoom: number } }[]): string[] => {
  const out: string[] = [];
  const views = resolve(scene);
  let start = 0;
  scene.shots.forEach((shot, k) => {
    const v = views[k];
    const frames = [start, start + shot.durationInFrames - 1];
    start += shot.durationInFrames;
    for (const f of frames) {
      const view = f === frames[0] ? v.from : v.to ?? v.from;
      if (view.zoom < 1.25) continue;
      const left = view.x - 960 / view.zoom;
      const right = view.x + 960 / view.zoom;
      for (const c of scene.characters) {
        if (shot.soft?.includes(c.who) || (c.showFrom !== undefined && f < c.showFrom) || (c.hideFrom !== undefined && f >= c.hideFrom)) continue;
        const age = designOf(c.who).age;
        const s = c.scale ?? 1;
        const x = placeAt(scene, c, f).x;
        const headY = (c.y ?? GROUND_Y) - BODY_HEIGHT[age] * s * 0.9;
        const top = view.y - 540 / view.zoom;
        const bottom = view.y + 540 / view.zoom;
        if (headY < top || headY > bottom) continue;
        const half = HEAD_HALF[age] * s;
        const cutLeft = left > x - half && left < x + half;
        const cutRight = right > x - half && right < x + half;
        if (cutLeft || cutRight) out.push(`Scene "${scene.id ?? "?"}", shot ${k}: the face of "${c.who}" is cut by the ${cutLeft ? "left" : "right"} edge. Move the camera, or make "${c.who}" soft (overShoulder), or hide them.`);
      }
    }
  });
  return [...new Set(out)];
};
