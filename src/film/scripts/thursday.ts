import type { CharacterDesign, RhubarbCue } from "../../shared";
import { LEO } from "../../shared";
import words from "../../../public/audio/thursday.words.json";
import cueData from "../../../public/audio/thursday.cues.json";
import type { NarratedScript, WordRef, WordTime } from "../types";

/**
 * "Thursday": a story told by a narrator, and the pictures follow the voice word by word.
 * This file is only data. Every time is a word of the narration (`W("knocked")`), so a new
 * recording of the same text, with new word times, fits again without any change here.
 * Scene times are scene frames at 60 fps unless they are words. Stage: 1920x1080, floor y = 960.
 */
/** The word `word`, `plus` frames later (negative = earlier); `nth` = the 2nd, 3rd ... time it is spoken. */
const W = (word: string, plus = 0, nth = 1): WordRef => ({ word, plus, nth });
/** The END of a word. */
const E = (word: string, plus = 0, nth = 1): WordRef => ({ word, plus, nth, end: true });

/** The boy: Leo's body with other clothes and hair. A new design is only data. */
const BOY: CharacterDesign = {
  ...LEO, id: "boy",
  skin: "#efc7a0", skinShade: "#d4a47a", line: "#7f5237", blush: "#ea8f7b",
  hair: "#c99f5f", hairShade: "#e2bf84", hairStyle: "messy", iris: "#4d7a96",
  top: "#c4513d", topShade: "#8f3829", topPattern: "stripes", bottom: "#3d4a63", shoes: "#e8e4da",
  outfit: {
    top: { kind: "longSleeve", color: "#c4513d", shade: "#8f3829", pattern: "stripes" },
    bottom: { kind: "shorts", color: "#3d4a63", shade: "#2a3448" },
    shoes: { kind: "sneakers", color: "#e8e4da", shade: "#b9b4a8" },
  },
};

const S = 0.62;

export const thursdayScript: NarratedScript = {
  title: "Thursday",
  narration: { audio: "audio/thursday.wav", words: words as WordTime[], cues: cueData as RhubarbCue[] },
  end: E("dead.", 100),
  designs: [BOY],
  scenes: [
    // 1. Home. Sam puts on his jacket, a quick smile; Nora watches, not sure.
    {
      id: "home", set: "livingRoom", mood: "dusk",
      characters: [
        {
          who: "sam", x: 1280, scale: 0.9, facing: "left",
          actions: [{ frame: W("husband", -6), action: "hold" }, { frame: W("late", 10), action: "stand" }],
          expressions: [{ frame: 0, expression: "neutral" }, { frame: W("late", -4), expression: "smile", intensity: 0.8 }, { frame: W("Thursday.", 20), expression: "neutral" }],
          gaze: [{ frame: 0, x: -0.5, y: 0.2 }],
        },
        {
          who: "nora", x: 620, scale: 0.9, facing: "right", rest: "shy",
          expressions: [{ frame: 0, expression: "neutral" }, { frame: W("says"), expression: "worry", intensity: 0.4 }, { frame: W("every"), expression: "suspicious", intensity: 0.7 }],
          gaze: [{ frame: 0, x: 0.6, y: 0.1 }],
        },
      ],
      shots: [
        { from: { x: 960, y: 540, zoom: 1 }, to: { x: 960, y: 530, zoom: 1.08 } },
        { at: W("works", -6), focus: { who: "sam", zoom: 2.1, zoomTo: 2.25 } },
        { at: W("every", -6), focus: { who: "nora", zoom: 2.3, zoomTo: 2.5 } },
      ],
    },
    // 2. The evening street: Sam walks, Nora far behind, careful.
    {
      id: "street", set: "street", mood: "dusk", start: W("Last"), transition: { kind: "dissolve", durationInFrames: 14 },
      characters: [
        {
          who: "sam", x: -40, scale: 0.78, actions: [{ frame: -60, action: "walk", speed: 300, facing: "right" }],
          expressions: [{ frame: 0, expression: "neutral" }, { frame: W("drive"), expression: "smile", intensity: 0.5 }],
        },
        {
          who: "nora", x: -240, scale: 0.55, facing: "right",
          actions: [{ frame: W("followed", -14), action: "walk", speed: 290, facing: "right" }],
          expressions: [{ frame: 0, expression: "suspicious", intensity: 0.5 }, { frame: W("did"), expression: "worry", intensity: 0.8 }],
        },
      ],
      shots: [
        { focus: { who: "sam", zoom: 1.35, at: "body", follow: true } },
        { at: W("I"), from: { x: 760, y: 520, zoom: 0.95 }, to: { x: 900, y: 520, zoom: 0.95 } },
        { at: W("did"), focus: { who: "nora", zoom: 2.4, follow: true } },
        { at: W("to"), focus: { who: "sam", zoom: 1.6, at: "body", follow: true } },
      ],
    },
    // 3. The house. Close on the key on the word "key"; the door opens and closes.
    {
      id: "house", set: "houseNight", mood: "dusk", start: W("parked", -6),
      state: { doorOpen: [{ frame: 0, value: 0 }, { frame: W("and", -4), value: 1 }, { frame: W("in.", 12), value: 0 }] },
      characters: [
        {
          who: "sam", x: 720, scale: S,
          actions: [
            { frame: W("parked", 8), action: "walk", speed: 460, facing: "right" },
            { frame: W("house,", 6), action: "reach", view: "side" },
            { frame: W("and", 0), action: "walk", speed: 300, facing: "right" },
          ],
          held: [{ prop: "key", from: W("took", 4), to: W("and") }],
          expressions: [{ frame: 0, expression: "neutral" }],
          hideFrom: W("in.", 4),
        },
      ],
      shots: [
        { from: { x: 640, y: 560, zoom: 1 }, to: { x: 720, y: 560, zoom: 1.04 } },
        { at: W("small", -6), from: { x: 1420, y: 520, zoom: 0.95 }, to: { x: 1470, y: 520, zoom: 1.02 } },
        { at: W("took", -6), focus: { who: "sam", zoom: 1.9, at: "body", follow: true } },
        { at: W("key", -6), focus: { who: "sam", zoom: 3.8, at: "hands", follow: true } },
        { at: W("and", -6), from: { x: 1700, y: 560, zoom: 1.25 } },
        { at: W("in.", 3), from: { x: 1770, y: 640, zoom: 2.0 } },
      ],
    },
    // 4. Nora's back in front of the lit window.
    {
      id: "window", set: "houseNight", mood: "night", start: W("Through"),
      characters: [
        { who: "nora", x: 1345, scale: S, facing: "right", view: "back", turn: 4, actions: [{ frame: 0, action: "stand", view: "back" }] },
      ],
      shots: [
        { from: { x: 1250, y: 520, zoom: 1.05 }, to: { x: 1280, y: 510, zoom: 1.2 } },
        { at: W("window", -4), focus: { who: "nora", zoom: 1.9, zoomTo: 2.25, at: "body", dy: -40 } },
      ],
    },
    // 5. Through the window: the table, a woman, a little boy, then Sam, laughing.
    {
      id: "dining", set: "diningRoom", mood: "day", start: W("table", -6),
      state: { window: 1 },
      characters: [
        {
          who: "jess", x: 640, scale: S, facing: "right", actions: [{ frame: 0, action: "sit", seat: 190 }], showFrom: W("woman", -8),
          expressions: [{ frame: 0, expression: "smile", intensity: 0.55 }],
          gaze: [{ frame: 0, x: 0.6, y: 0 }],
        },
        {
          who: "boy", x: 1240, scale: S, facing: "left", actions: [{ frame: 0, action: "sit", seat: 200 }], showFrom: W("little", -10),
          expressions: [{ frame: 0, expression: "delight", intensity: 0.6 }],
          gaze: [{ frame: 0, x: -0.6, y: 0.1 }],
        },
        {
          who: "sam", x: 1010, scale: S, facing: "right", actions: [{ frame: 0, action: "sit", seat: 190 }], showFrom: W("And", -8, 2),
          expressions: [{ frame: 0, expression: "smile", intensity: 0.8 }, { frame: W("laughing", -4), expression: "laugh" }, { frame: W("me.", -6), expression: "smile", intensity: 0.6 }],
          gaze: [{ frame: 0, x: -0.7, y: 0.1 }],
        },
      ],
      shots: [
        { from: { x: 960, y: 760, zoom: 1.7 }, to: { x: 980, y: 770, zoom: 2.0 } },
        { at: W("three.", -2), from: { x: 960, y: 560, zoom: 1.12 } },
        { at: W("woman", -6), focus: { who: "jess", zoom: 2.6, zoomTo: 2.8 } },
        { at: W("little", -6), focus: { who: "boy", zoom: 3.0, zoomTo: 3.2 } },
        { at: W("And", -6, 2), from: { x: 960, y: 580, zoom: 1.2 } },
        { at: W("laughing", -6), focus: { who: "sam", zoom: 2.9, zoomTo: 3.1 } },
      ],
    },
    // 6. Nora's face, in the cold light, away from the window.
    {
      id: "cold", set: "houseNight", mood: "night", start: W("me.", -6),
      characters: [
        {
          who: "nora", x: 1040, scale: S, facing: "right", rest: "sad", turn: -0.5,
          expressions: [{ frame: 0, expression: "sad", intensity: 0.6 }, { frame: W("So", -20), expression: "anger", intensity: 0.5 }],
          gaze: [{ frame: 0, x: -0.4, y: 0.35 }],
        },
      ],
      shots: [{ focus: { who: "nora", zoom: 2.8, zoomTo: 3.2 } }],
    },
    // 7. The knock, the door, Jess, and the last line. Few and small movements.
    {
      id: "door", set: "houseNight", mood: "night", start: W("So"),
      state: { doorOpen: [{ frame: 0, value: 0 }, { frame: W("opened", -4), value: 1 }] },
      characters: [
        {
          who: "nora", x: 1570, scale: S, facing: "right", rest: "tense",
          actions: [{ frame: W("knocked", -6), action: "knock" }, { frame: W("knocked", 40), action: "stand" }],
          expressions: [
            { frame: 0, expression: "anger", intensity: 0.4 }, { frame: W("opened"), expression: "worry", intensity: 0.5 },
            { frame: W("smiled", 8), expression: "surprise", intensity: 0.5 }, { frame: W("Nora,", 10), expression: "worry", intensity: 0.7 },
            { frame: W("dead.", -6), expression: "fear", intensity: 0.55 },
          ],
          gaze: [{ frame: 0, x: 0.7, y: 0 }],
        },
        {
          who: "jess", x: 1710, scale: S, facing: "left", showFrom: W("opened", 12), hideFrom: E("dead.", 3),
          expressions: [{ frame: 0, expression: "smile", intensity: 0.7 }, { frame: W("He", -10, 5), expression: "neutral", intensity: 0.7 }],
        },
        {
          who: "sam", x: 1850, y: 940, scale: 0.58, facing: "left", rest: "shy", showFrom: W("said.", -1), hideFrom: E("dead.", 3),
          expressions: [{ frame: 0, expression: "neutral" }],
          gaze: [{ frame: 0, x: -0.8, y: 0.1 }],
        },
      ],
      quotes: [
        { who: "jess", from: W("You"), to: W("Nora,") },
        { who: "jess", from: W("He", 0, 5), to: W("dead.") },
      ],
      shots: [
        { from: { x: 1540, y: 560, zoom: 1.1 }, to: { x: 1560, y: 560, zoom: 1.2 } },
        { at: W("knocked", -4), focus: { who: "nora", zoom: 2.1, at: "body", dy: -20 } },
        { at: W("opened", -4), from: { x: 1690, y: 560, zoom: 1.35 } },
        { at: W("she", -4), focus: { who: "jess", zoom: 2.7, zoomTo: 2.85 } },
        { at: W("me.", 3, 2), focus: { who: "nora", zoom: 2.2 } },
        { at: W("You", -6), focus: { who: "jess", zoom: 2.6 } },
        { at: W("said.", 2), focus: { who: "nora", zoom: 2.3, zoomTo: 2.4 } },
        { at: W("He", -6, 5), from: { x: 1650, y: 520, zoom: 1.7 }, to: { x: 1660, y: 520, zoom: 2.0 } },
        // The silence after the line belongs to Nora.
        { at: E("dead.", 3), focus: { who: "nora", zoom: 3.1, zoomTo: 3.6 } },
      ],
    },
  ],
  sounds: [
    { sound: "sfx/room.wav", start: 0, volume: 0.2, loop: true, durationInFrames: 210 },
    { sound: "sfx/night.wav", start: W("parked", -6), volume: 0.2, loop: true, durationInFrames: 1700 },
    { sound: "sfx/car-door.wav", start: W("parked", -2), volume: 0.28 },
    { sound: "sfx/key.wav", start: W("took", 6), volume: 0.3 },
    { sound: "sfx/door-open.wav", start: W("and", -6), volume: 0.3 },
    { sound: "sfx/door-close.wav", start: W("in.", 14), volume: 0.35 },
    { sound: "sfx/room.wav", start: W("table", -6), volume: 0.16, loop: true, durationInFrames: 450 },
    { sound: "sfx/knock.wav", start: W("knocked", -3), volume: 0.4 },
    { sound: "sfx/door-open.wav", start: W("opened", -6), volume: 0.3 },
    { sound: "sfx/dread.wav", start: W("He", -6, 5), volume: 0.3 },
  ],
};
