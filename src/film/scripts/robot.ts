import type { CharacterDesign, RhubarbCue } from "../../shared";
import { ROSA, SAM, JESS } from "../../shared";
import words from "../../../public/audio/robot.words.json";
import cueData from "../../../public/audio/robot.cues.json";
import type { NarratedScript, WordRef, WordTime } from "../types";
import { closeUp, floorLevel, medium, overShoulder, pushIn, shaky, twoShot, wide } from "../shots";

/**
 * "The Vacuum Cleaner": a funny story, told by the granddaughter (Nora). One data file: every time is a word of the
 * narration (`W("slipper,")`), so the pictures follow the voice. Comedy needs timing: set up, wait, then the picture.
 * Person scale S = 0.8 indoors, 0.62 on the porch. A robot prop at person scale s is drawn at scale s / 0.62.
 */
const W = (word: string, plus = 0, nth = 1): WordRef => ({ word, plus, nth });
const E = (word: string, plus = 0, nth = 1): WordRef => ({ word, plus, nth, end: true });

const ROSA_PJ: CharacterDesign = {
  ...ROSA, id: "rosaPj",
  top: "#9d86c4", topShade: "#7c66a6", topPattern: "plain", bottom: "#9d86c4", shoes: "#d9a3c0",
  outfit: {
    top: { kind: "pajamas", color: "#9d86c4", shade: "#7c66a6", pattern: "dots" },
    bottom: { kind: "pajamas", color: "#8d76b6", shade: "#6c5896" },
    shoes: { kind: "slippers", color: "#d9a3c0", shade: "#b27c9a" },
  },
};
const CAP = { kind: "policeCap", color: "#1f2a43", shade: "#141c2e" } as const;
/** The tall officer: Sam's body, a navy uniform. */
const COP1: CharacterDesign = {
  ...SAM, id: "cop1", hat: CAP, hair: "#2a2220", hairShade: "#463a35", beard: 0.12, hairStyle: "short",
  top: "#27344f", topShade: "#1b253b", bottom: "#1d2840", shoes: "#1b1a1f",
  outfit: {
    top: { kind: "uniform", color: "#2c3b5a", shade: "#1f2a43" },
    bottom: { kind: "chinos", color: "#1d2840", shade: "#141c2e" },
    shoes: { kind: "boots", color: "#1b1a1f", shade: "#0f0e12" },
  },
};
/** The short officer: Jess's body, the same uniform. */
const COP2: CharacterDesign = {
  ...JESS, id: "cop2", hat: CAP, hair: "#4a3022", hairShade: "#6a4a36", hairStyle: "bob",
  top: "#27344f", topShade: "#1b253b", bottom: "#1d2840", shoes: "#1b1a1f",
  outfit: {
    top: { kind: "uniform", color: "#2c3b5a", shade: "#1f2a43" },
    bottom: { kind: "chinos", color: "#1d2840", shade: "#141c2e" },
    shoes: { kind: "boots", color: "#1b1a1f", shade: "#0f0e12" },
  },
};

const S = 0.8; // people indoors
const R = S / 0.62; // robot scale next to them
const FLOOR_ROBOT = 978;

export const robotScript: NarratedScript = {
  title: "The Vacuum Cleaner",
  narration: { audio: "audio/robot.wav", words: words as WordTime[], cues: cueData as RhubarbCue[] },
  end: E("hard.", 110),
  designs: [ROSA_PJ, COP1, COP2],
  scenes: [
    // 1. The police light on the house; Rosa in pajamas at the door, very serious.
    {
      id: "police", set: "houseNight", mood: "night", state: { doorOpen: 1, police: 1 },
      shots: [
        { at: 0, ...pushIn(wide({ x: 1300, y: 560, zoom: 1.05 }), 1.08) },
        { at: W("vacuum", -4), ...pushIn(closeUp("rosaPj"), 1.08) },
      ],
      characters: [
        { who: "rosaPj", x: 1770, scale: 0.62, facing: "left", expressions: [{ frame: 0, expression: "neutral" }, { frame: W("vacuum"), expression: "anger", intensity: 0.55 }], gaze: { x: -0.7, y: 0 }, turn: -1.2 },
      ],
    },
    // 2. The robot, small and round: the picture that makes us smile. Held.
    {
      id: "robot-intro", set: "livingRoom", mood: "day", start: E("vacuum", 3),
      shots: [{ at: 0, ...pushIn({ from: { x: 960, y: 880, zoom: 2.6 } }, 1.06) }],
      characters: [],
      props: [{ prop: "robot", x: 960, y: FLOOR_ROBOT, scale: 1.3, keys: [{ frame: W("cleaner.", 30), rotate: -4 }, { frame: W("cleaner.", 46), rotate: 0 }] }],
    },
    // 3. Tyler puts it on the floor, proud; Rosa sleeps in a chair.
    {
      id: "gift", set: "livingRoom", mood: "day", start: W("It"),
      shots: [
        { at: 0, ...pushIn(twoShot("tyler", "rosa"), 1.05) },
        { at: W("Tyler."), ...closeUp("tyler", { toward: "rosa" }) },
        { at: W("little", -6), ...floorLevel(900, { zoom: 2.1, toX: 1040 }) },
        { at: W("Nobody", -6), ...pushIn(closeUp("rosa", { toward: "tyler" }), 1.1) },
      ],
      characters: [
        { who: "tyler", x: 720, scale: S, facing: "right", held: [{ prop: "robot", from: 0, to: W("Tyler.", -10) }],
          actions: [{ frame: W("gift"), action: "reach" }, { frame: W("Tyler."), action: "stand" }],
          expressions: [{ frame: 0, expression: "smile" }, { frame: W("Tyler."), expression: "delight", intensity: 0.8 }], gaze: [{ frame: 0, x: 0.4, y: 0.5 }] },
        { who: "rosa", x: 1520, scale: S, facing: "left", actions: [{ frame: 0, action: "sit", seat: 168, view: "quarter" }],
          expressions: [{ frame: 0, expression: "neutral", intensity: 0.2 }], gaze: { x: 0.1, y: 0.7 }, turn: 0.2, listen: false },
      ],
      props: [
        { prop: "armchair", x: 1530, y: 985, scale: 1.4 },
        { prop: "robot", x: 800, y: 800, scale: R, from: W("Tyler.", -10), keys: [{ frame: W("Tyler.", -10), y: FLOOR_ROBOT }, { frame: W("cleans", -10), x: 900 }, { frame: W("itself.", 8), x: 1300 }] },
      ],
    },
    // 4. Two small lights glide through the dark hall.
    {
      id: "dark-hall", set: "hallway", mood: "night", start: W("At", -6), state: { lampOn: 0 },
      shots: [{ at: 0, ...floorLevel(600, { zoom: 2.1, toX: 1100 }) }],
      characters: [],
      props: [{ prop: "robot", x: 150, y: FLOOR_ROBOT, scale: R, keys: [{ frame: W("kitchen."), x: 1500 }] }],
    },
    // 5. She opens her eyes.
    {
      id: "wake", set: "bedroom", mood: "night", start: W("heard", -6), state: { lampOn: 0 },
      shots: [
        { at: 0, ...pushIn(closeUp("rosaPj"), 1.1) },
        { at: W("sat"), ...pushIn(medium("rosaPj"), 1.05) },
      ],
      characters: [
        { who: "rosaPj", x: 1250, scale: S, facing: "left",
          actions: [{ frame: 0, action: "lie", seat: 150, view: "quarter" }, { frame: W("sat"), action: "sit", seat: 150, view: "quarter" }],
          expressions: [{ frame: 0, expression: "asleep" }, { frame: W("heard", 12), expression: "worry", intensity: 0.8 }], gaze: [{ frame: 0, x: 0, y: 0.6 }, { frame: W("heard", 14), x: -0.8, y: 0 }] },
      ],
      // The blanket lies over her legs and belly; when she sits up it slides down to her lap.
      props: [{ prop: "blanket", x: 1250, y: 804, front: true, keys: [{ frame: W("sat"), k: 0 }, { frame: W("sat", 18), k: 1 }] }],
    },
    // 6. One picture for each word: slipper, phone, whisper.
    {
      id: "arm", set: "bedroom", mood: "night", start: W("grabbed", -4),
      state: { lampOn: 1, phone: [{ frame: 0, value: 1 }, { frame: W("up", 0, 2), value: 0 }] },
      shots: [
        { at: 0, ...medium("rosaPj") },
        { at: W("slipper,", -4), ...closeUp("rosaPj") },
        { at: W("picked", -4), from: { x: 1730, y: 700, zoom: 2.4 } },
        { at: W("phone,", -4), ...closeUp("rosaPj") },
        { at: W("and"), ...pushIn(closeUp("rosaPj", { tight: true }), 1.08) },
        { at: W("he"), ...wide({ x: 1100, y: 640, zoom: 1.5 }) },
      ],
      characters: [
        { who: "rosaPj", x: 1300, scale: S, facing: "right", rest: "tense",
          actions: [{ frame: 0, action: "sit", seat: 150, view: "quarter" }, { frame: W("grabbed"), action: "hold", view: "quarter" }, { frame: W("picked"), action: "sit", seat: 150, view: "quarter" }, { frame: W("up", 0, 2), action: "phone", view: "quarter" }],
          expressions: [{ frame: 0, expression: "worry", intensity: 0.7 }, { frame: W("and"), expression: "fear", intensity: 0.5 }],
          held: [{ prop: "slipperUp", from: W("grabbed", 12), to: W("picked", 6) }, { prop: "phone", from: W("up", 0, 2) }], gaze: [{ frame: 0, x: 0.3, y: 0.5 }, { frame: W("slipper,"), x: 0.4, y: 0 }, { frame: W("whispered,"), x: -0.8, y: 0.1 }] },
      ],
      props: [
        { prop: "slipper", x: 1460, y: 975, scale: 1.1, from: 0, to: W("grabbed", 10) },
        { prop: "robot", x: 1300, y: FLOOR_ROBOT, scale: R, from: W("he"), keys: [{ frame: W("he") }, { frame: W("humming."), x: 500 }] },
      ],
      quotes: [{ who: "rosaPj", from: W("there", 0, 2), to: W("humming.") }],
    },
    // 7. Ten minutes later: two officers at the front door.
    {
      id: "officers", set: "houseNight", mood: "night", start: W("Ten"), state: { doorOpen: [{ frame: 0, value: 0 }, { frame: W("front", -8), value: 1 }], police: 1 },
      shots: [
        { at: 0, ...wide({ x: 1250, y: 560, zoom: 1.1 }) },
        { at: W("two", 0, 2), ...twoShot("cop1", "cop2") },
        { at: W("front"), ...pushIn(medium("rosaPj", { toward: "cop1" }), 1.06) },
      ],
      characters: [
        { who: "cop1", x: 1180, scale: 0.66, facing: "right", expressions: [{ frame: 0, expression: "neutral" }] },
        { who: "cop2", x: 960, scale: 0.55, facing: "right", expressions: [{ frame: 0, expression: "neutral" }] },
        { who: "rosaPj", x: 1770, scale: 0.62, facing: "left", showFrom: W("front", -2), expressions: [{ frame: 0, expression: "anger", intensity: 0.4 }] },
      ],
    },
    // 8. Grandma points with the slipper; the robot is coming.
    {
      id: "hall-point", set: "hallway", mood: "night", start: W("Grandma", -6, 2),
      shots: [
        { at: 0, ...overShoulder("rosaPj", "cop2") },
        { at: W("pointed"), ...pushIn(medium("rosaPj", { look: 0.33 }), 1.05) },
        { at: W("kitchen.", 0, 2), ...wide({ x: 900, y: 600, zoom: 1.1 }) },
        { at: W("One"), ...closeUp("cop1", { toward: "rosaPj", look: 0.33 }) },
      ],
      characters: [
        { who: "rosaPj", x: 1000, scale: S, facing: "left", actions: [{ frame: W("pointed"), action: "point" }], held: [{ prop: "slipperUp", from: 0 }], expressions: [{ frame: 0, expression: "anger", intensity: 0.6 }], gaze: { x: -0.6, y: 0 } },
        { who: "cop1", x: 1380, scale: 0.9, facing: "left", expressions: [{ frame: 0, expression: "neutral" }, { frame: W("looked"), expression: "surprise", intensity: 0.3 }], gaze: [{ frame: 0, x: -0.4, y: 0 }, { frame: W("looked"), x: -0.5, y: 0.7 }] },
        { who: "cop2", x: 1200, scale: 0.8, facing: "left", y: 1010, view: "back", expressions: [{ frame: 0, expression: "neutral" }] },
      ],
      props: [{ prop: "robot", x: 260, y: FLOOR_ROBOT, scale: R, keys: [{ frame: W("robot.", 0, 2), x: 700 }, { frame: W("bumped", -10), x: 1290 }, { frame: W("bumped"), x: 1296 }, { frame: W("bumped", 8), x: 1262, rotate: -5 }, { frame: W("boot.", 6), x: 1288, rotate: 0 }] }],
    },
    // 9. The floor, a boot, silence. Bump.
    {
      id: "bump", set: "hallway", mood: "night", start: W("robot.", 0, 2),
      shots: [
        { at: 0, ...pushIn(floorLevel(1000, { zoom: 2.0 }), 1.06) },
        { at: W("bumped"), ...shaky(floorLevel(1180, { zoom: 2.2 }), 4) },
        { at: W("boot."), ...closeUp("cop1", { dy: -30 }) },
        { at: W("Ma'am,"), ...pushIn(closeUp("cop1", { dy: -30 }), 1.08) },
        // What he sees, then Rosa: the same officer is never held for 4 seconds.
        { at: W("I", 0, 1), ...floorLevel(1180, { zoom: 2.0 }) },
        { at: W("is", 0, 3), ...pushIn(closeUp("rosaPj", { toward: "cop1" }), 1.06) },
      ],
      characters: [
        { who: "cop1", x: 1400, scale: 0.9, facing: "left", rest: "proud", expressions: [{ frame: 0, expression: "neutral" }], gaze: [{ frame: 0, x: -0.5, y: 0.8 }] },
        { who: "rosaPj", x: 960, scale: S, facing: "right", held: [{ prop: "slipperUp", from: 0 }], listen: false,
          expressions: [{ frame: 0, expression: "anger", intensity: 0.5 }, { frame: W("unarmed.", -30), expression: "suspicious", intensity: 0.6 }], gaze: { x: 0.6, y: 0.3 } },
      ],
      props: [{ prop: "robot", x: 700, y: FLOOR_ROBOT, scale: R, keys: [{ frame: W("bumped", -12), x: 1262 }, { frame: W("bumped"), x: 1268 }, { frame: W("bumped", 8), x: 1240, rotate: -5 }, { frame: W("boot.", 6), x: 1262, rotate: 0 }] }],
      quotes: [{ who: "cop1", from: W("Ma'am,"), to: W("Ma'am,") }, { who: "cop1", from: W("I", 0, 1), to: W("unarmed.") }],
    },
    // 10. We laughed until we cried.
    {
      id: "laugh", set: "hallway", mood: "night", start: W("We"),
      shots: [
        { at: 0, ...pushIn(twoShot("nora", "rosaPj"), 1.05) },
        { at: W("until"), ...closeUp("rosaPj", { look: 0 }) },
        { at: W("cried."), ...twoShot("nora", "tyler") },
      ],
      characters: [
        { who: "nora", x: 640, scale: S, facing: "right", actions: [{ frame: W("laughed"), action: "laugh" }], expressions: [{ frame: 0, expression: "smile" }, { frame: W("laughed"), expression: "laugh" }] },
        { who: "tyler", x: 1010, scale: S, facing: "right", actions: [{ frame: W("laughed"), action: "laugh" }], expressions: [{ frame: 0, expression: "smile" }, { frame: W("laughed"), expression: "laugh" }] },
        { who: "rosaPj", x: 1440, scale: S, facing: "left", actions: [{ frame: W("laughed"), action: "laugh" }], expressions: [{ frame: 0, expression: "neutral" }, { frame: W("laughed", 6), expression: "laugh" }] },
      ],
    },
    // 11. The next morning: the robot in its sweater.
    {
      id: "morning", set: "hallway", mood: "day", start: W("But"),
      shots: [
        { at: 0, ...wide({ x: 900, y: 580, zoom: 1.1 }) },
        { at: W("wearing"), ...pushIn(floorLevel(760, { zoom: 2.3 }), 1.1) },
      ],
      characters: [{ who: "nora", x: 1250, scale: S, facing: "left", expressions: [{ frame: 0, expression: "neutral" }, { frame: W("found"), expression: "surprise", intensity: 0.6 }], gaze: { x: -0.6, y: 0.5 } }],
      props: [{ prop: "robotSweater", x: 60, y: FLOOR_ROBOT, scale: R, keys: [{ frame: W("found"), x: 200 }, { frame: W("wearing"), x: 700 }, { frame: W("sweater.", 20), x: 760 }] }],
    },
    // 12. I asked her why. Rosa looks at me like I was the strange one.
    {
      id: "why", set: "hallway", mood: "day", start: W("I", 0, 3),
      shots: [
        { at: 0, ...pushIn(twoShot("nora", "rosa"), 1.06) },
        { at: W("She", 0, 4), ...pushIn(closeUp("rosa", { toward: "nora" }), 1.1) },
      ],
      characters: [
        { who: "nora", x: 820, scale: S, facing: "right", expressions: [{ frame: 0, expression: "neutral" }, { frame: W("why."), expression: "worry", intensity: 0.4 }] },
        { who: "rosa", x: 1240, scale: S, facing: "left", expressions: [{ frame: 0, expression: "neutral" }, { frame: W("like"), expression: "sideEye", intensity: 0.9 }, { frame: W("one.", 0, 2), expression: "suspicious", intensity: 0.8 }], gaze: { x: -0.6, y: 0 } },
      ],
      props: [{ prop: "robotSweater", x: 1010, y: FLOOR_ROBOT, scale: R }],
    },
    // 13. It gets cold at night. And he works so hard. The last picture is the robot.
    {
      id: "tender", set: "hallway", mood: "day", start: W("It", 0, 3),
      shots: [
        { at: 0, ...pushIn(closeUp("rosa", { toward: "nora" }), 1.08) },
        { at: W("she", 0, 5), ...twoShot("nora", "rosa") },
        { at: W("And", 0, 3), ...pushIn(closeUp("rosa", { tight: true, look: 0 }), 1.06) },
        { at: W("hard.", -6), ...pushIn(floorLevel(1010, { zoom: 2.0 }), 1.12) },
      ],
      characters: [
        { who: "nora", x: 820, scale: S, facing: "right", hideFrom: W("hard.", -6), expressions: [{ frame: 0, expression: "smile", intensity: 0.5 }] },
        { who: "rosa", x: 1240, scale: S, facing: "left", hideFrom: W("hard.", -6), expressions: [{ frame: 0, expression: "smile", intensity: 0.5 }, { frame: W("And", 0, 3), expression: "smile", intensity: 0.8 }], gaze: [{ frame: 0, x: -0.4, y: 0.4 }] },
      ],
      props: [{ prop: "robotSweater", x: 1010, y: FLOOR_ROBOT, scale: R, keys: [{ frame: W("And", 0, 3), rotate: 0 }, { frame: W("works"), rotate: -4 }, { frame: W("hard.", -2), rotate: 3 }, { frame: W("hard.", 12), rotate: 0 }] }],
      quotes: [{ who: "rosa", from: W("It", 0, 3), to: W("night,") }, { who: "rosa", from: W("And", 0, 3), to: W("hard.") }],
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
    { sound: "sfx/vacuum.wav", start: W("he"), volume: 0.12, loop: true, durationInFrames: 120 },
    { sound: "sfx/siren.wav", start: W("Ten"), volume: 0.18, durationInFrames: 180 },
    { sound: "sfx/doorbell.wav", start: W("door."), volume: 0.3 },
    { sound: "sfx/door-open.wav", start: W("front"), volume: 0.3 },
    { sound: "sfx/vacuum.wav", start: W("robot.", 0, 2), volume: 0.16, loop: true, durationInFrames: 100 },
    { sound: "sfx/bump.wav", start: W("bumped"), volume: 0.5 },
    { sound: "sfx/vacuum.wav", start: W("found"), volume: 0.14, loop: true, durationInFrames: 160 },
    { sound: "sfx/room.wav", start: W("But"), volume: 0.2, loop: true, durationInFrames: 900 },
  ],
};
