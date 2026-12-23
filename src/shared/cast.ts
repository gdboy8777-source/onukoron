import type { CharacterDesign } from "./types";

/** Our own test family. Original designs: do not make them look like the reference cast. */
export const NORA: CharacterDesign = {
  id: "nora", age: "adult",
  skin: "#c98d62", skinShade: "#ae7049", line: "#6b3d26", blush: "#d9705a",
  hair: "#3a2a3d", hairShade: "#57405a", hairStyle: "bob", iris: "#4a6b3f", lip: "#9c4438",
  top: "#e0a526", topShade: "#b97f14", topPattern: "stripes", bottom: "#2f4a63", shoes: "#7a3b2e",
  wrinkles: 0, features: { eyes: 1, iris: 1, brows: 0.9, lashes: 1.2, nose: 1, lips: 1.1 },
};

export const LEO: CharacterDesign = {
  id: "leo", age: "child",
  skin: "#d59c70", skinShade: "#b97d53", line: "#744429", blush: "#e07d66",
  hair: "#4b2f22", hairShade: "#6d4733", hairStyle: "curlyShort", iris: "#5a3b22", lip: "#a8503f",
  top: "#3f8f7f", topShade: "#2b6c60", topPattern: "plain", bottom: "#c4623f", shoes: "#f0e6d2",
  wrinkles: 0, features: { eyes: 1.25, iris: 1.15, brows: 0.6, lashes: 0, nose: 0.8, lips: 0.8 },
};

export const ROSA: CharacterDesign = {
  id: "rosa", age: "elder",
  skin: "#c48c66", skinShade: "#a56e4c", line: "#663c28", blush: "#cf7563",
  hair: "#d5d0cc", hairShade: "#aaa39f", hairStyle: "bun", iris: "#4a6b3f", lip: "#94493f",
  top: "#8c4a6b", topShade: "#6b3350", topPattern: "dots", bottom: "#4a4552", shoes: "#3c2c2a",
  wrinkles: 0.65, features: { eyes: 0.85, iris: 0.95, brows: 0.7, lashes: 0.5, nose: 1.15, lips: 0.8 },
};

/** New in round 4: a father and a girl, to prove that a new person needs only new data. */
export const SAM: CharacterDesign = {
  id: "sam", age: "adult",
  skin: "#a9714a", skinShade: "#8c5936", line: "#54301c", blush: "#bf6148",
  hair: "#2b2422", hairShade: "#4a3e3a", hairStyle: "short", iris: "#4b3320", lip: "#8a4436",
  top: "#4d6fa8", topShade: "#375285", topPattern: "plain", bottom: "#6a5a48", shoes: "#3a3330",
  wrinkles: 0.25, features: { eyes: 0.95, iris: 1, brows: 1.3, lashes: 0, nose: 1.2, lips: 0.9 },
  beard: 0.6, glasses: "#3b3f4a",
};

export const MIA: CharacterDesign = {
  id: "mia", age: "child",
  skin: "#e2ad84", skinShade: "#c58d63", line: "#7c4d30", blush: "#e8836f",
  hair: "#a4552f", hairShade: "#c4754a", hairStyle: "ponytail", iris: "#3f6f86", lip: "#b8584c",
  top: "#e2725b", topShade: "#bd5541", topPattern: "dots", bottom: "#4f5d8c", shoes: "#f3ead8",
  wrinkles: 0, features: { eyes: 1.15, iris: 1.1, brows: 0.6, lashes: 0.8, nose: 0.75, lips: 0.85 },
};

/** The first three. Demos depend on this list, so it stays three people long. */
export const CAST = [NORA, LEO, ROSA];
/** Everyone a film may use. */
export const PEOPLE = [...CAST, SAM, MIA];
