import type { FilmScript } from "../types";

/** A look at every place, for checking sets by eye: `npm run still -- film-places <frame> work/a.png`. Each scene is 60 frames. */
const base = { x: 1100 } as const;
export const placesScript: FilmScript = {
  title: "Places",
  autoSteps: false,
  scenes: [
    { id: "bedroom-lamp", set: "bedroom", mood: "night", durationInFrames: 60, shots: [{ durationInFrames: 60, from: { x: 960, y: 540, zoom: 1 } }], characters: [{ who: "rosa", x: 1100, facing: "right" }] },
    { id: "bedroom-dark", set: "bedroom", mood: "night", durationInFrames: 60, state: { lampOn: 0 }, shots: [{ durationInFrames: 60, from: { x: 960, y: 540, zoom: 1 } }], characters: [{ who: "rosa", x: 1100, facing: "right" }], transition: { kind: "cut" } },
    { id: "hall-day", set: "hallway", mood: "day", durationInFrames: 60, shots: [{ durationInFrames: 60, from: { x: 960, y: 540, zoom: 1 } }], characters: [{ who: "nora", ...base, facing: "right" }] },
    { id: "hall-night-door", set: "hallway", mood: "night", durationInFrames: 60, state: { doorOpen: 1 }, shots: [{ durationInFrames: 60, from: { x: 960, y: 540, zoom: 1 } }], characters: [{ who: "rosa", x: 1440, facing: "right" }, { who: "nora", x: 1000, facing: "right" }] },
    { id: "hall-dark", set: "hallway", mood: "night", durationInFrames: 60, state: { lampOn: 0 }, shots: [{ durationInFrames: 60, from: { x: 960, y: 540, zoom: 1 } }], characters: [{ who: "rosa", x: 1000, facing: "right" }] },
    { id: "porch", set: "houseNight", mood: "night", durationInFrames: 60, state: { doorOpen: 1 }, shots: [{ durationInFrames: 60, from: { x: 1300, y: 540, zoom: 1 } }], characters: [{ who: "nora", x: 1250, facing: "right" }, { who: "jess", x: 1700, facing: "left" }] },
    { id: "street-dusk", set: "street", mood: "dusk", durationInFrames: 60, shots: [{ durationInFrames: 60, from: { x: 960, y: 540, zoom: 1 } }], characters: [{ who: "sam", x: 900, facing: "right" }] },
    { id: "living", set: "livingRoom", mood: "dusk", durationInFrames: 60, shots: [{ durationInFrames: 60, from: { x: 960, y: 540, zoom: 1 } }], characters: [{ who: "nora", x: 900, facing: "right" }] },
  ],
};
