import type { ComponentType } from "react";
import { Film, filmLength } from "../../film";
import type { FilmScript } from "../../film";
import type { Demo, RhubarbCue } from "../../shared";
import cueData from "../../../public/audio/test-line-en.cues.json";

/**
 * Each place with people in it at three zooms (1, 1.4 and 2.2), 40 frames each: for checking edges, thin parts and light by eye.
 * `npm run sheet -- places-suburb-day work/a.jpg`. The scripts are data only; the film engine does the rest.
 */
type Place = { id: string; set: FilmScript["scenes"][number]["set"]; mood: "day" | "dusk" | "night"; state?: Record<string, number>; cast: { who: string; x: number; y?: number; facing: "left" | "right"; sit?: number; scale?: number; view?: "front" | "quarter" }[]; look: { x: number; y: number };
  /** The two people talk (the test recording, split between them), and the shots are 1, 1.6 and 2.4 with 140 frames each. */
  talk?: boolean;
  /** Where the third shot (zoom 2.4) looks, if not at the heads: for a person outside the window. */
  focus?: { x: number; y: number } };
const PLACES: Place[] = [
  { id: "places-suburb-day", set: "suburb", mood: "day", cast: [{ who: "nora", x: 980, facing: "right" }], look: { x: 980, y: 560 } },
  { id: "places-suburb-dusk", set: "suburb", mood: "dusk", cast: [{ who: "sam", x: 900, facing: "right" }, { who: "jess", x: 1250, facing: "left" }], look: { x: 1080, y: 560 } },
  { id: "places-bedroom", set: "bedroom", mood: "night", cast: [{ who: "rosa", x: 1100, facing: "right" }], look: { x: 1100, y: 560 } },
  { id: "places-hallway", set: "hallway", mood: "night", state: { doorOpen: 1 }, cast: [{ who: "rosa", x: 1440, facing: "right" }, { who: "nora", x: 1000, facing: "right" }], look: { x: 1200, y: 560 } },
  { id: "places-hallway-dark", set: "hallway", mood: "night", state: { lampOn: 0 }, cast: [{ who: "rosa", x: 1000, facing: "right" }], look: { x: 1000, y: 700 } },
  { id: "places-diner-day", set: "diner", mood: "day", talk: true, cast: [{ who: "nora", x: 740, facing: "right", sit: 190, scale: 0.62 }, { who: "sam", x: 1180, facing: "left", sit: 190, scale: 0.62 }], look: { x: 960, y: 560 } },
  { id: "places-diner-night", set: "diner", mood: "night", talk: true, cast: [{ who: "jess", x: 740, facing: "right", sit: 190, scale: 0.62 }, { who: "tyler", x: 1180, facing: "left", sit: 190, scale: 0.62 }], look: { x: 960, y: 560 } },
  { id: "places-car-day", set: "car", mood: "day", talk: true, cast: [{ who: "nora", x: 700, facing: "right", sit: 120, scale: 0.8, view: "front" }, { who: "sam", x: 1250, facing: "left", sit: 120, scale: 0.8, view: "front" }], look: { x: 960, y: 520 } },
  { id: "places-car-night", set: "car", mood: "night", talk: true, cast: [{ who: "jess", x: 700, facing: "right", sit: 120, scale: 0.8, view: "front" }, { who: "tyler", x: 1250, facing: "left", sit: 120, scale: 0.8, view: "front" }], look: { x: 960, y: 520 } },
  { id: "places-diner-rain", set: "diner", mood: "night", state: { rain: 1 }, talk: true, cast: [{ who: "jess", x: 740, facing: "right", sit: 190, scale: 0.62 }, { who: "nora", x: 1180, facing: "left", sit: 190, scale: 0.62 }, { who: "tyler", x: 1040, y: 650, scale: 0.5, facing: "left" }], look: { x: 960, y: 560 }, focus: { x: 1040, y: 480 } },
  { id: "places-car-rain", set: "car", mood: "night", state: { rain: 1, speed: 0.5 }, talk: true, cast: [{ who: "jess", x: 700, facing: "right", sit: 120, scale: 0.8, view: "front" }, { who: "tyler", x: 1250, facing: "left", sit: 120, scale: 0.8, view: "front" }], look: { x: 960, y: 520 } },
  { id: "places-diningroom", set: "diningRoom", mood: "day", talk: true, cast: [{ who: "jess", x: 640, facing: "right", sit: 190, scale: 0.62 }, { who: "boy", x: 1240, facing: "left", sit: 200, scale: 0.62 }], look: { x: 960, y: 600 } },
  { id: "places-livingroom", set: "livingRoom", mood: "day", talk: true, cast: [{ who: "sam", x: 760, facing: "right" }, { who: "jess", x: 1180, facing: "left" }], look: { x: 970, y: 520 } },
  { id: "places-kitchen", set: "kitchen", mood: "day", talk: true, cast: [{ who: "sam", x: 760, facing: "right" }, { who: "jess", x: 1180, facing: "left" }], look: { x: 970, y: 520 } },
];

const cues = cueData as RhubarbCue[];
const AUDIO = "audio/test-line-en.wav";
const SWITCH = 432;
const END = 598;

const script = (p: Place): FilmScript => {
  const talk = p.talk && p.cast.length >= 2;
  const len = talk ? 420 : 120;
  const d = talk ? 140 : 40;
  const zs = talk ? [1, 1.6, 2.4] : [1, 1.4, 2.2];
  return {
    title: p.id,
    autoSteps: false,
    scenes: [{
      id: p.id, set: p.set, mood: p.mood, durationInFrames: len, state: p.state,
      shots: [
        { durationInFrames: d, from: { x: 960, y: 540, zoom: zs[0] } },
        { durationInFrames: d, from: { x: p.look.x, y: p.look.y, zoom: zs[1] } },
        { durationInFrames: d, from: { x: p.focus?.x ?? p.look.x, y: p.focus?.y ?? p.look.y - 120, zoom: zs[2] } },
      ],
      characters: p.cast.map((c) => ({
        who: c.who as "nora", x: c.x, y: c.y, facing: c.facing, scale: c.scale,
        actions: c.sit ? [{ frame: 0, action: "sit" as const, seat: c.sit, view: (c.view ?? "quarter") as "quarter" }] : undefined,
      })),
      lines: talk ? [
        { who: p.cast[0].who, audio: AUDIO, start: 10, audioFrom: 0, audioTo: 200, cues, text: "Mum, who ate the last piece of cake?" },
        { who: p.cast[1].who, audio: AUDIO, start: 220, audioFrom: SWITCH, audioTo: END, cues, text: "No way. Maybe the moon did it." },
      ] : undefined,
    }],
  };
};

export const placeDemos: Demo[] = PLACES.map((p) => {
  const s = script(p);
  const Component: ComponentType = () => <Film script={s} />;
  return { id: p.id, component: Component, durationInFrames: filmLength(s) };
});
