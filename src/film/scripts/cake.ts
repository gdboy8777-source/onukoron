import type { RhubarbCue } from "../../shared";
import cueData from "../../../public/audio/test-line-en.cues.json";
import type { FilmScript } from "../types";

/**
 * "The last piece of cake": a 3-scene story written only as data. Change a line, a set, a mood or
 * a shot here and the film changes; there is no drawing code in this file.
 * Frames are per scene, at 60 fps. Stage is 1920x1080, the floor is at y = 960.
 */
const cues = cueData as RhubarbCue[];
const AUDIO = "audio/test-line-en.wav";
/** The test line is one recording: Nora speaks until frame 432 of it, then Leo answers. */
const SWITCH = 432;
const END = 598;

export const cakeScript: FilmScript = {
  title: "The last piece of cake",
  scenes: [
    // 1. Last night: Leo looks at the cake on the counter and walks away.
    {
      id: "last-night",
      set: "kitchen",
      mood: "night",
      durationInFrames: 400,
      caption: { text: "Last night", start: 14, durationInFrames: 110 },
      props: [{ prop: "cake", x: 430, y: 600, scale: 0.9 }],
      characters: [
        {
          who: "leo", x: 720, facing: "left",
          actions: [{ frame: 230, action: "walk", speed: 300, facing: "right" }],
          expressions: [
            { frame: 0, expression: "neutral" }, { frame: 60, expression: "delight", intensity: 0.7 },
            { frame: 150, expression: "sideEye", intensity: 0.8 }, { frame: 225, expression: "smile", intensity: 0.8 },
          ],
          gaze: [{ frame: 0, x: -0.8, y: 0.45 }, { frame: 150, x: 0.9, y: 0.1 }, { frame: 225, x: 0.7, y: 0 }],
          turn: [{ frame: 0, value: -0.55 }, { frame: 150, value: 0.5 }],
        },
      ],
      shots: [
        { durationInFrames: 120, from: { x: 800, y: 540, zoom: 1 }, to: { x: 780, y: 530, zoom: 1.1 } },
        { durationInFrames: 70, from: { x: 470, y: 560, zoom: 2.4 }, to: { x: 470, y: 560, zoom: 2.5 } },
        { durationInFrames: 70, focus: { who: "leo", zoom: 2.1, zoomTo: 2.2 } },
        { durationInFrames: 140, from: { x: 900, y: 560, zoom: 1.15 } },
      ],
    },
    // 2. Living room: Nora asks who ate it. Cut to the listener at least twice.
    {
      id: "who-ate-it",
      set: "livingRoom",
      mood: "day",
      durationInFrames: 680,
      transition: { kind: "dissolve", durationInFrames: 20 },
      characters: [
        {
          who: "nora", x: 640, facing: "right",
          expressions: [
            { frame: 0, expression: "neutral" }, { frame: 30, expression: "worry", intensity: 0.7 },
            { frame: 230, expression: "anger", intensity: 0.7 }, { frame: 400, expression: "sideEye", intensity: 0.8 },
            { frame: 570, expression: "worry", intensity: 0.5 },
          ],
        },
        {
          who: "leo", x: 1300, facing: "left",
          expressions: [
            { frame: 0, expression: "neutral" }, { frame: 250, expression: "worry", intensity: 0.5 },
            { frame: 330, expression: "surprise", intensity: 0.6 }, { frame: 456, expression: "delight", intensity: 0.6 },
            { frame: 600, expression: "smile", intensity: 0.9 },
          ],
        },
      ],
      lines: [
        { who: "nora", audio: AUDIO, start: 24, audioFrom: 0, audioTo: SWITCH, cues, text: "Mum, who ate the last piece of cake? I put it on the table, and now it is gone! Was it you, Leo?" },
        { who: "leo", audio: AUDIO, start: 24 + SWITCH, audioFrom: SWITCH, audioTo: END, cues, text: "No way. Maybe the moon did it." },
      ],
      shots: [
        { durationInFrames: 110, from: { x: 960, y: 540, zoom: 1 }, to: { x: 960, y: 520, zoom: 1.1 } },
        { durationInFrames: 140, focus: { who: "nora", zoom: 1.9, zoomTo: 2.05 } },
        { durationInFrames: 90, focus: { who: "leo", zoom: 2.1 } },
        { durationInFrames: 120, focus: { who: "nora", zoom: 1.6, zoomTo: 1.75 } },
        { durationInFrames: 104, focus: { who: "leo", zoom: 2, zoomTo: 2.2 } },
        { durationInFrames: 66, focus: { who: "nora", zoom: 2.2 } },
        { durationInFrames: 50, from: { x: 960, y: 520, zoom: 1.1 } },
      ],
    },
    // 3. The twist: Rosa alone with the empty plate.
    {
      id: "the-twist",
      set: "livingRoom",
      mood: "dusk",
      durationInFrames: 480,
      transition: { kind: "dissolve", durationInFrames: 24 },
      characters: [
        {
          who: "rosa", x: 960, facing: "right",
          actions: [{ frame: 0, action: "hold" }],
          held: [{ prop: "plate" }],
          expressions: [
            { frame: 0, expression: "neutral" }, { frame: 40, expression: "sideEye", intensity: 0.7 },
            { frame: 200, expression: "smile", intensity: 0.5 }, { frame: 250, expression: "delight", intensity: 0.8 },
          ],
          turn: [{ frame: 0, value: 0 }, { frame: 36, value: -0.7 }, { frame: 96, value: 0.7 }, { frame: 160, value: 0 }],
          gaze: [{ frame: 0, x: 0, y: 0 }, { frame: 36, x: -1, y: 0 }, { frame: 96, x: 1, y: 0 }, { frame: 170, x: 0, y: 0.02 }],
        },
      ],
      shots: [
        { durationInFrames: 100, from: { x: 960, y: 540, zoom: 1 }, to: { x: 960, y: 520, zoom: 1.08 } },
        { durationInFrames: 130, focus: { who: "rosa", zoom: 1.7, zoomTo: 1.85 } },
        { durationInFrames: 130, focus: { who: "rosa", zoom: 2.4, zoomTo: 2.6 } },
        { durationInFrames: 70, focus: { who: "rosa", zoom: 2.8, at: "hands", dx: 150, dy: -20 } },
        { durationInFrames: 50, from: { x: 960, y: 520, zoom: 1.15 } },
      ],
    },
  ],
};
