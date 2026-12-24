import type { CharacterDesign, RhubarbCue } from "../../shared";
import { ROSA } from "../../shared";
import words from "../../../public/audio/robot.words.json";
import cueData from "../../../public/audio/robot.cues.json";
import type { NarratedScript, WordRef, WordTime } from "../types";
import { closeUp, floorLevel, pushIn, wide } from "../shots";

/**
 * Self-test of SKILL.md (round 6): the first half of "The Vacuum Cleaner" (public/audio/robot.txt, up to "whispered,"),
 * directed again from scratch with only SKILL.md and docs/skill/parts.md open. About 21 seconds.
 * Idea: the robot is the hero. We see it first through the police light, then low, on the floor, and every cut belongs to a word.
 */
const W = (word: string, plus = 0, nth = 1): WordRef => ({ word, plus, nth });
const E = (word: string, plus = 0, nth = 1): WordRef => ({ word, plus, nth, end: true });

/** Grandmother in lilac pyjamas: Rosa's body and face, new clothes (data only). */
const GRAN: CharacterDesign = {
  ...ROSA, id: "granPj",
  top: "#9d86c4", topShade: "#7c66a6", bottom: "#8d76b6", shoes: "#d9a3c0",
  outfit: {
    top: { kind: "pajamas", color: "#9d86c4", shade: "#7c66a6", pattern: "dots" },
    bottom: { kind: "pajamas", color: "#8d76b6", shade: "#6c5896" },
    shoes: { kind: "slippers", color: "#d9a3c0", shade: "#b27c9a" },
  },
};

const S = 0.8; // people indoors
const R = S / 0.62; // a robot next to them
const FLOOR = 978; // robot base on the living-room floor

export const vacuumFirstHalfScript: NarratedScript = {
  title: "The Vacuum Cleaner (first half, self-test)",
  narration: { audio: "audio/robot.wav", words: words as WordTime[], cues: cueData as RhubarbCue[] },
  end: E("whispered,", 50),
  designs: [GRAN],
  scenes: [
    // 1. Night, blue and red light on the house. Grandmother stands in the open door, stern: "the police".
    {
      id: "police", set: "houseNight", mood: "night", state: { doorOpen: 1, police: 1 },
      shots: [
        { at: 0, ...pushIn(wide({ x: 1300, y: 560, zoom: 1.05 }), 1.08) },
        { at: W("police", -6), ...closeUp("granPj", { zoom: 2.3, look: 0.25 }) },
      ],
      characters: [
        { who: "granPj", x: 1770, scale: 0.62, facing: "left", listen: false,
          expressions: [{ frame: 0, expression: "neutral" }, { frame: W("police"), expression: "anger", intensity: 0.55 }], gaze: { x: -0.7, y: 0 } },
      ],
    },
    // 2. The joke picture: "vacuum cleaner" is a tiny round robot. Low camera, held.
    {
      id: "robot-intro", set: "livingRoom", mood: "day", start: W("vacuum", -3),
      shots: [{ at: 0, ...pushIn(floorLevel(960, { zoom: 2.6 }), 1.06) }],
      characters: [],
      props: [{ prop: "robot", x: 960, y: FLOOR, scale: 1.3, keys: [{ frame: W("cleaner.", 20), rotate: -4 }, { frame: W("cleaner.", 36), rotate: 0 }] }],
    },
    // 3. The gift, the robot at work, the sleeping grandmother. Same room, so one scene and four shots.
    {
      id: "gift", set: "livingRoom", mood: "day", start: W("It"),
      shots: [
        { at: 0, ...wide({ x: 1000, y: 620, zoom: 1.3 }) },
        { at: W("Tyler.", -4), ...closeUp("tyler", { zoom: 2.2, look: 0.28 }) },
        { at: W("little", -6), ...floorLevel(900, { zoom: 2.1, toX: 1100 }) },
        { at: W("Nobody", -6), ...pushIn(closeUp("rosa", { zoom: 2.0, look: 0.2, dy: 40 }), 1.1) },
      ],
      characters: [
        { who: "tyler", x: 700, scale: S, facing: "right",
          actions: [{ frame: W("gift"), action: "reach" }, { frame: W("Tyler."), action: "stand" }],
          expressions: [{ frame: 0, expression: "smile" }, { frame: W("Tyler."), expression: "delight", intensity: 0.8 }], gaze: { x: 0.4, y: 0.5 } },
        { who: "rosa", x: 1520, scale: S, facing: "left", listen: false,
          actions: [{ frame: 0, action: "sit", seat: 168, view: "quarter" }],
          expressions: [{ frame: 0, expression: "neutral", intensity: 0.2 }], gaze: { x: 0.1, y: 0.7 }, turn: 0.2 },
      ],
      props: [
        { prop: "armchair", x: 1530, y: 985, scale: 1.4 },
        { prop: "robot", x: 860, y: 990, scale: R, keys: [{ frame: W("cleans", -10), x: 960 }, { frame: W("itself.", 8), x: 1300 }] },
      ],
    },
    // 4. Two small lights glide through the dark hall.
    {
      id: "dark-hall", set: "hallway", mood: "night", start: W("At", -6), state: { lampOn: 0 },
      shots: [{ at: 0, ...floorLevel(600, { zoom: 2.1, toX: 1100 }) }],
      characters: [],
      props: [{ prop: "robot", x: 150, y: FLOOR, scale: R, keys: [{ frame: W("kitchen."), x: 1500 }] }],
    },
    // 5. She opens her eyes, then sits up.
    {
      id: "wake", set: "bedroom", mood: "night", start: W("heard", -6), state: { lampOn: 0 },
      shots: [
        { at: 0, ...pushIn(closeUp("granPj", { zoom: 2.4, look: 0.25, at: "face" }), 1.1) },
        { at: W("sat"), ...pushIn(wide({ x: 1250, y: 640, zoom: 1.35 }), 1.05) },
      ],
      characters: [
        { who: "granPj", x: 1250, scale: S, facing: "left",
          actions: [{ frame: 0, action: "lie", seat: 150, view: "quarter" }, { frame: W("sat"), action: "sit", seat: 150, view: "quarter" }],
          expressions: [{ frame: 0, expression: "asleep" }, { frame: W("heard", 12), expression: "worry", intensity: 0.8 }],
          gaze: [{ frame: 0, x: 0, y: 0.6 }, { frame: W("heard", 14), x: -0.8, y: 0 }] },
      ],
      // The blanket lies over her legs and belly; when she sits up it slides down to her lap.
      props: [{ prop: "blanket", x: 1250, y: 804, front: true, keys: [{ frame: W("sat"), k: 0 }, { frame: W("sat", 18), k: 1 }] }],
    },
    // 6. One picture for each thing: the slipper, the phone, the whisper.
    {
      id: "arm", set: "bedroom", mood: "night", start: W("grabbed", -4),
      state: { lampOn: 1, phone: [{ frame: 0, value: 1 }, { frame: W("up", 0, 2), value: 0 }] },
      shots: [
        { at: 0, ...closeUp("granPj", { zoom: 1.7, look: 0.2, dy: 60 }) },
        { at: W("slipper,", -4), ...closeUp("granPj", { zoom: 2.2, dy: 20, look: 0.25 }) },
        { at: W("picked", -4), from: { x: 1730, y: 700, zoom: 2.4 } },
        { at: W("phone,", -4), ...closeUp("granPj", { zoom: 2.0, dy: 30, look: 0.25 }) },
        { at: W("and"), ...pushIn(closeUp("granPj", { zoom: 2.5, look: 0.28 }), 1.08) },
      ],
      characters: [
        { who: "granPj", x: 1300, scale: S, facing: "right", rest: "tense", listen: false,
          actions: [{ frame: 0, action: "sit", seat: 150, view: "quarter" }, { frame: W("grabbed"), action: "hold", view: "quarter" }, { frame: W("picked"), action: "sit", seat: 150, view: "quarter" }, { frame: W("up", 0, 2), action: "phone", view: "quarter" }],
          held: [{ prop: "slipperUp", from: W("grabbed"), to: W("up", 0, 2) }],
          expressions: [{ frame: 0, expression: "worry", intensity: 0.7 }, { frame: W("and"), expression: "fear", intensity: 0.6 }],
          gaze: { x: 0.2, y: 0.2 } },
      ],
    },
  ],
  sounds: [
    { sound: "sfx/siren.wav", start: 0, volume: 0.22, durationInFrames: 200 },
    { sound: "sfx/vacuum.wav", start: W("cleans", -6), volume: 0.2, loop: true, durationInFrames: 150 },
    { sound: "sfx/night.wav", start: W("At", -6), volume: 0.3, loop: true, durationInFrames: 800 },
    { sound: "sfx/vacuum.wav", start: W("At", -6), volume: 0.12, loop: true, durationInFrames: 200 },
    { sound: "sfx/creak.wav", start: W("sat"), volume: 0.3 },
    { sound: "sfx/rustle.wav", start: W("grabbed"), volume: 0.35 },
    { sound: "sfx/phone.wav", start: W("picked"), volume: 0.28 },
  ],
};
