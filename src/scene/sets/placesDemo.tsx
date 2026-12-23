import type { ComponentType } from "react";
import { Film, filmLength } from "../../film";
import type { FilmScript } from "../../film";
import type { Demo } from "../../shared";

/**
 * Each place with people in it at three zooms (1, 1.4 and 2.2), 40 frames each: for checking edges, thin parts and light by eye.
 * `npm run sheet -- places-suburb-day work/a.jpg`. The scripts are data only; the film engine does the rest.
 */
type Place = { id: string; set: FilmScript["scenes"][number]["set"]; mood: "day" | "dusk" | "night"; state?: Record<string, number>; cast: { who: string; x: number; facing: "left" | "right" }[]; look: { x: number; y: number } };
const PLACES: Place[] = [
  { id: "places-suburb-day", set: "suburb", mood: "day", cast: [{ who: "nora", x: 980, facing: "right" }], look: { x: 980, y: 560 } },
  { id: "places-suburb-dusk", set: "suburb", mood: "dusk", cast: [{ who: "sam", x: 900, facing: "right" }, { who: "jess", x: 1250, facing: "left" }], look: { x: 1080, y: 560 } },
  { id: "places-bedroom", set: "bedroom", mood: "night", cast: [{ who: "rosa", x: 1100, facing: "right" }], look: { x: 1100, y: 560 } },
  { id: "places-hallway", set: "hallway", mood: "night", state: { doorOpen: 1 }, cast: [{ who: "rosa", x: 1440, facing: "right" }, { who: "nora", x: 1000, facing: "right" }], look: { x: 1200, y: 560 } },
  { id: "places-hallway-dark", set: "hallway", mood: "night", state: { lampOn: 0 }, cast: [{ who: "rosa", x: 1000, facing: "right" }], look: { x: 1000, y: 700 } },
];

const script = (p: Place): FilmScript => ({
  title: p.id,
  autoSteps: false,
  scenes: [{
    id: p.id, set: p.set, mood: p.mood, durationInFrames: 120, state: p.state,
    shots: [
      { durationInFrames: 40, from: { x: 960, y: 540, zoom: 1 } },
      { durationInFrames: 40, from: { x: p.look.x, y: p.look.y, zoom: 1.4 } },
      { durationInFrames: 40, from: { x: p.look.x, y: p.look.y - 120, zoom: 2.2 } },
    ],
    characters: p.cast.map((c) => ({ who: c.who as "nora", x: c.x, facing: c.facing })),
  }],
});

export const placeDemos: Demo[] = PLACES.map((p) => {
  const s = script(p);
  const Component: ComponentType = () => <Film script={s} />;
  return { id: p.id, component: Component, durationInFrames: filmLength(s) };
});
