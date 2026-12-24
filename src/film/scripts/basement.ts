import type { CharacterDesign, RhubarbCue } from "../../shared";
import { JESS, NORA, TYLER } from "../../shared";
import words from "../../../public/audio/basement.words.json";
import cueData from "../../../public/audio/basement.cues.json";
import type { NarratedScript, WordRef, WordTime } from "../types";
import { closeUp, insert, medium, pushIn, shaky, twoShot, wide } from "../shots";

/**
 * "The Third Cup": a quiet, strange comedy told by Nora. Her sister Jess calls at two in the morning, wet and silent; at the diner
 * there is a third cup, and Tyler stands outside in the rain with a suitcase. Serious faces, long looks, and one dry last line.
 * Every time is a word of the narration. People in the diner are 0.62 (seated, seat 190), in the car and bedroom 0.8.
 */
const W = (word: string, plus = 0, nth = 1): WordRef => ({ word, plus, nth });
const E = (word: string, plus = 0, nth = 1): WordRef => ({ word, plus, nth, end: true });

/** Jess soaked by the rain: dark, heavy hair, a cardigan that has gone darker. */
const JESS_WET: CharacterDesign = {
  ...JESS, id: "jessWet", hair: "#7a4a24", hairShade: "#96653a",
  top: "#4d6458", topShade: "#3a4b42",
  outfit: {
    ...JESS.outfit!,
    layer: { kind: "cardigan", color: "#4d6458", shade: "#3a4b42" },
    bottom: { kind: "leggings", color: "#1f242d", shade: "#171b22" },
  },
};
/** Nora in bed. */
const NORA_BED: CharacterDesign = {
  ...NORA, id: "noraBed",
  outfit: {
    top: { kind: "pajamas", color: "#8fb3ad", shade: "#6b8f8a", pattern: "stripes" },
    bottom: { kind: "pajamas", color: "#7da39d", shade: "#5d807b" },
    shoes: { kind: "slippers", color: "#d8c3a5", shade: "#ae997c" },
  },
};
/** Tyler in the rain: the hoodie is soaked dark. */
const TYLER_WET: CharacterDesign = {
  ...TYLER, id: "tylerWet", hair: "#161110", hairShade: "#2c2422",
  top: "#343c48", topShade: "#262c35",
  outfit: {
    ...TYLER.outfit!,
    top: { kind: "hoodie", color: "#343c48", shade: "#262c35" },
    bottom: { kind: "joggers", color: "#4c4a44", shade: "#38362f" },
  },
};

const NS = 0.8; // people in the bedroom and the car
const DS = 0.62; // people in the diner

export const basementScript: NarratedScript = {
  title: "The Third Cup",
  narration: { audio: "audio/basement.wav", words: words as WordTime[], cues: cueData as RhubarbCue[] },
  end: E("rent.", 100),
  designs: [JESS_WET, NORA_BED, TYLER_WET],
  scenes: [
    // 1. Two in the morning: Nora asleep, the phone on the bedside table lights up.
    {
      id: "bedroom", set: "bedroom", mood: "night", state: { lampOn: 0 },
      shots: [
        { at: 0, ...pushIn(wide({ x: 1250, y: 600, zoom: 1.15 }), 1.06) },
        { at: W("needs"), ...pushIn(medium("noraBed"), 1.06) },
        { at: W("phone", -6), ...shaky(insert({ x: 1800, y: 735 }, { zoom: 4 }), 3) },
        { at: W("two"), ...pushIn(medium("noraBed", { look: 0 }), 1.06) },
      ],
      characters: [
        { who: "noraBed", x: 1250, scale: NS, facing: "left", actions: [{ frame: 0, action: "lie", seat: 150, view: "quarter" }],
          expressions: [{ frame: 0, expression: "asleep" }, { frame: W("rang"), expression: "worry", intensity: 0.64 }], gaze: [{ frame: 0, x: 0.2, y: 0.5 }, { frame: W("rang"), x: 0.7, y: -0.1 }], listen: false },
      ],
      // The blanket is drawn over her legs and belly (in front of her), up to the chest.
      props: [{ prop: "blanket", x: 1250, y: 804, front: true }],
    },
    // 2. She is already up, in her jacket, with the keys in her hand.
    {
      id: "keys", set: "bedroom", mood: "night", start: W("already", -6), state: { lampOn: 1, phone: [{ frame: 0, value: 1 }, { frame: W("keys."), value: 0 }] },
      shots: [
        { at: 0, ...pushIn(medium("nora"), 1.12) },
      ],
      characters: [
        { who: "nora", x: 1150, scale: NS, facing: "left", actions: [{ frame: 0, action: "stand", view: "quarter" }, { frame: W("keys."), action: "hold", view: "quarter" }],
          held: [{ prop: "key", from: W("had") }],
          expressions: [{ frame: 0, expression: "neutral", intensity: 0.5 }], gaze: { x: -0.2, y: 0.4 }, listen: false },
      ],
    },
    // 3. The car at night, in the rain. Jess gets in, wet, and says nothing.
    {
      id: "car-wet", set: "car", mood: "night", start: W("She", 0, 2), state: { rain: 0.8, speed: 0 },
      shots: [
        { at: 0, ...pushIn(wide({ x: 960, y: 540, zoom: 1.2 }), 1.05) },
        { at: W("soaking", -6), ...pushIn(closeUp("jessWet"), 1.05) },
        { at: W("and"), ...closeUp("nora", { toward: "jessWet" }) },
        { at: W("a", 0, 2), ...pushIn(closeUp("jessWet", { tight: true }), 1.06) },
      ],
      characters: [
        { who: "nora", x: 1250, y: 992, scale: NS, facing: "left", actions: [{ frame: 0, action: "sit", seat: 120, view: "front" }],
          expressions: [{ frame: 0, expression: "neutral", intensity: 0.4 }], gaze: [{ frame: 0, x: -0.3, y: 0.1 }], turn: -0.5, listen: false },
        { who: "jessWet", x: 700, scale: NS, facing: "right", showFrom: W("got"), actions: [{ frame: 0, action: "sit", seat: 120, view: "front" }],
          expressions: [{ frame: 0, expression: "neutral", intensity: 0.3 }, { frame: W("wet,"), expression: "sad", intensity: 0.64 }], gaze: [{ frame: 0, x: 0.1, y: 0.7 }], turn: 0.3, listen: false },
      ],
    },
    // 4. Where's Tyler? Just drive. Two serious faces, one quoted at a time.
    {
      id: "car-talk", set: "car", mood: "night", start: W("Where's"),
      state: { rain: 0.8, speed: [{ frame: 0, value: 0 }, { frame: W("drove."), value: 0.7 }] },
      shots: [
        { at: 0, ...closeUp("nora", { toward: "jessWet" }) },
        { at: W("asked."), ...twoShot("nora", "jessWet", { size: "medium" }) },
        { at: W("Just"), ...closeUp("jessWet", { toward: "nora" }) },
        { at: W("said."), ...pushIn(closeUp("jessWet", { tight: true }), 1.06) },
        { at: W("So", 0, 2), ...pushIn(closeUp("nora", { toward: "jessWet" }), 1.08) },
        { at: W("Ten"), ...twoShot("nora", "jessWet", { size: "medium" }) },
        { at: W("looked"), ...pushIn(closeUp("jessWet", { toward: "nora" }), 1.06) },
        { at: W("hungry?"), ...closeUp("nora", { toward: "jessWet", tight: true }) },
      ],
      characters: [
        { who: "nora", x: 1250, y: 992, scale: NS, facing: "left", actions: [{ frame: 0, action: "sit", seat: 120, view: "front" }],
          expressions: [{ frame: 0, expression: "neutral", intensity: 0.4 }, { frame: W("hungry?"), expression: "suspicious", intensity: 0.48 }], gaze: [{ frame: 0, x: -0.5, y: 0.1 }, { frame: W("So", 0, 2), x: 0, y: 0 }], turn: -0.5 },
        { who: "jessWet", x: 700, scale: NS, facing: "right", actions: [{ frame: 0, action: "sit", seat: 120, view: "front" }],
          expressions: [{ frame: 0, expression: "sad", intensity: 0.48 }, { frame: W("Just"), expression: "neutral", intensity: 0.5 }, { frame: W("looked"), expression: "worry", intensity: 0.64 }],
          gaze: [{ frame: 0, x: 0, y: 0.5 }, { frame: W("looked"), x: 0.8, y: 0.1 }], turn: [{ frame: 0, value: 0.2 }, { frame: W("looked"), value: 1.0 }], listen: false },
      ],
      quotes: [
        { who: "nora", from: W("Where's"), to: E("Tyler?") },
        { who: "jessWet", from: W("Just"), to: E("drive,") },
        { who: "jessWet", from: W("Are"), to: E("hungry?") },
      ],
    },
    // 5. The diner with the red seats. Two coffees, and then a third.
    {
      id: "diner-order", set: "diner", mood: "night", state: { rain: 0.9 }, start: W("We"),
      shots: [
        { at: 0, ...wide({ x: 960, y: 560, zoom: 1.2 }) },
        { at: W("ordered"), ...closeUp("jessWet", { toward: "nora" }) },
        { at: W("third."), ...insert({ x: 960, y: 610 }, { zoom: 2.2 }) },
        { at: W("Who"), ...closeUp("nora", { toward: "jessWet" }) },
        { at: W("answer."), ...pushIn(closeUp("jessWet", { toward: "nora" }), 1.08) },
        { at: W("window."), ...closeUp("jessWet", { toward: "nora", look: 0.05 }) },
      ],
      characters: [
        { who: "nora", x: 650, scale: DS, facing: "right", actions: [{ frame: 0, action: "sit", seat: 190, view: "quarter" }],
          expressions: [{ frame: 0, expression: "neutral", intensity: 0.4 }, { frame: W("Who"), expression: "suspicious", intensity: 0.64 }], gaze: [{ frame: 0, x: 0.5, y: 0.2 }] },
        { who: "jessWet", x: 1280, scale: DS, facing: "left", actions: [{ frame: 0, action: "sit", seat: 190, view: "quarter" }],
          expressions: [{ frame: 0, expression: "neutral", intensity: 0.4 }, { frame: W("answer."), expression: "neutral", intensity: 0.6 }], gaze: [{ frame: 0, x: -0.4, y: 0.3 }, { frame: W("window."), x: -0.9, y: -0.2 }], turn: [{ frame: 0, value: -0.3 }, { frame: W("window."), value: -1.2 }], listen: false },
      ],
      props: [
        { prop: "cup", x: 960, y: 718, scale: 1.0, front: true, from: W("third.") },
      ],
      quotes: [{ who: "nora", from: W("Who"), to: E("for?") }],
    },
    // 6. In the rain, past Nora's shoulder: Tyler, with a suitcase.
    {
      id: "window", set: "diner", mood: "night", state: { rain: 0.9 }, start: W("And", 0, 2),
      shots: [
        { at: 0, ...pushIn({ from: { x: 960, y: 420, zoom: 1.5 } }, 1.08) },
        { at: W("stood"), ...pushIn({ from: { x: 1010, y: 440, zoom: 2.3 }, soft: ["nora"] }, 1.05) },
        { at: W("angry."), ...pushIn(medium("tylerWet"), 1.05) },
        { at: W("holding"), ...pushIn({ from: { x: 1040, y: 430, zoom: 2.3 }, soft: ["nora", "jessWet"] }, 1.04) },
        { at: W("My", 0, 4), ...closeUp("nora", { toward: "tylerWet", look: 0.18 }) },
        { at: W("Nora,"), ...closeUp("jessWet", { toward: "nora" }) },
        { at: W("please"), ...pushIn(closeUp("jessWet", { tight: true }), 1.05) },
        { at: W("basement"), ...pushIn(closeUp("nora", { toward: "tylerWet", look: 0.18 }), 1.08) },
      ],
      characters: [
        { who: "nora", x: 650, scale: DS, facing: "right", actions: [{ frame: 0, action: "sit", seat: 190, view: "quarter" }],
          expressions: [{ frame: 0, expression: "neutral", intensity: 0.4 }, { frame: W("stood"), expression: "surprise", intensity: 0.48 }, { frame: W("My", 0, 4), expression: "neutral", intensity: 0.6 }, { frame: W("basement"), expression: "anger", intensity: 0.64 }],
          gaze: [{ frame: 0, x: 0.5, y: 0.2 }, { frame: W("stood"), x: 0.7, y: -0.2 }], turn: [{ frame: 0, value: 0.3 }, { frame: W("stood"), value: 0.9 }], listen: false },
        { who: "jessWet", x: 1280, scale: DS, facing: "left", actions: [{ frame: 0, action: "sit", seat: 190, view: "quarter" }],
          expressions: [{ frame: 0, expression: "neutral", intensity: 0.5 }, { frame: W("Nora,"), expression: "worry", intensity: 0.9 }], gaze: [{ frame: 0, x: -0.9, y: -0.2 }, { frame: W("Nora,"), x: -0.5, y: 0.1 }], turn: [{ frame: 0, value: -1.2 }, { frame: W("Nora,"), value: -0.4 }], listen: false },
        { who: "tylerWet", x: 1040, y: 650, scale: 0.5, facing: "left", showFrom: W("stood", -4), hideFrom: W("Nora,"), actions: [{ frame: 0, action: "stand", view: "front" }],
          held: [{ prop: "suitcase", from: W("holding") }],
          expressions: [{ frame: 0, expression: "neutral", intensity: 0.5 }, { frame: W("angry."), expression: "sad", intensity: 0.48 }], gaze: { x: -0.2, y: 0 }, listen: false },
      ],
      quotes: [{ who: "jessWet", from: W("Nora,"), to: E("Nora,") }, { who: "jessWet", from: W("please"), to: E("March.") }],
    },
    // 7. Nora looks at her coffee.
    {
      id: "coffee", set: "diner", mood: "night", state: { rain: 0.9 }, start: W("looked", -4, 3),
      shots: [{ at: 0, ...pushIn(closeUp("nora", { tight: true, look: 0.18 }), 1.1) }],
      characters: [
        { who: "nora", x: 650, scale: DS, facing: "right", actions: [{ frame: 0, action: "sit", seat: 190, view: "quarter" }],
          expressions: [{ frame: 0, expression: "neutral", intensity: 0.6 }], gaze: [{ frame: 0, x: 0.5, y: 0.2 }, { frame: W("coffee."), x: 0.4, y: 0.9 }], turn: 0.3, listen: false },
      ],
      props: [{ prop: "cup", x: 960, y: 718, scale: 1.0, front: true }],
    },
    // 8. Her thoughts, one quick picture each: the pipes that clank, the cheese that is gone.
    {
      id: "thought-pipes", set: "hallway", mood: "night", start: W("thought", 0, 1), state: { lampOn: 0 },
      shots: [{ at: 0, ...pushIn(insert({ x: 960, y: 700 }, { zoom: 1.6 }), 1.08) }],
      characters: [],
      props: [{ prop: "pipes", x: 960, y: 960, scale: 1.4 }],
    },
    {
      id: "thought-cheese", set: "kitchen", mood: "memory", start: W("thought", 0, 2),
      shots: [{ at: 0, ...pushIn(wide({ x: 1290, y: 530, zoom: 2.7 }), 1.08) }],
      characters: [],
      props: [{ prop: "cheese", x: 1290, y: 596, scale: 1.4 }],
    },
    // 9. The third cup goes across the table. Fine. But he's paying rent.
    {
      id: "push", set: "diner", mood: "night", state: { rain: 0.9 }, start: W("Then", 0, 2),
      shots: [
        { at: 0, ...pushIn(medium("nora", { toward: "jessWet" }), 1.05) },
        { at: W("across"), ...insert({ x: 960, y: 610 }, { zoom: 2.2 }) },
        { at: W("Fine,"), ...closeUp("nora", { toward: "jessWet", look: 0.18 }) },
        { at: W("But"), ...pushIn(closeUp("nora", { tight: true, look: 0.18 }), 1.07) },
      ],
      characters: [
        { who: "nora", x: 650, scale: DS, facing: "right",
          actions: [{ frame: 0, action: "sit", seat: 190, view: "quarter" }],
          expressions: [{ frame: 0, expression: "neutral", intensity: 0.6 }, { frame: W("Fine,"), expression: "neutral", intensity: 0.4 }, { frame: W("But"), expression: "smile", intensity: 0.24 }], gaze: [{ frame: 0, x: 0.4, y: 0.6 }, { frame: W("Fine,"), x: 0.6, y: 0 }], turn: 0.4 },
        { who: "jessWet", x: 1280, scale: DS, facing: "left", actions: [{ frame: 0, action: "sit", seat: 190, view: "quarter" }],
          expressions: [{ frame: 0, expression: "worry", intensity: 0.64 }, { frame: W("rent."), expression: "surprise", intensity: 0.48 }], gaze: { x: -0.5, y: 0.5 } },
      ],
      props: [
        { prop: "cup", x: 960, y: 722, scale: 1.0, front: true, keys: [{ frame: 0, x: 960, y: 722 }, { frame: W("pushed"), x: 960, y: 722 }, { frame: W("table."), x: 1120, y: 734 }] },
      ],
      quotes: [{ who: "nora", from: W("Fine,"), to: E("Fine,") }, { who: "nora", from: W("But"), to: E("rent.") }],
    },
  ],
  sounds: [
    { sound: "sfx/night.wav", start: 0, volume: 0.22, loop: true, durationInFrames: 460 },
    { sound: "sfx/phone.wav", start: W("rang"), volume: 0.4 },
    { sound: "sfx/key.wav", start: W("keys."), volume: 0.3 },
    { sound: "sfx/car-door.wav", start: W("into"), volume: 0.4 },
    { sound: "sfx/night.wav", start: W("She", 0, 2), volume: 0.28, loop: true, durationInFrames: 720 },
    { sound: "sfx/room.wav", start: W("We"), volume: 0.2, loop: true, durationInFrames: 2400 },
    { sound: "sfx/bump.wav", start: W("noises"), volume: 0.4 },
    { sound: "sfx/bump.wav", start: W("pipes."), volume: 0.35 },
    { sound: "sfx/rustle.wav", start: W("missing"), volume: 0.3 },
    { sound: "sfx/rustle.wav", start: W("pushed"), volume: 0.35 },
  ],
};
