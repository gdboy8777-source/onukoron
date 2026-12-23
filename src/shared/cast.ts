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
  wrinkles: 0, features: { eyes: 1.2, iris: 1.15, brows: 0.75, lashes: 0.3, nose: 0.8, lips: 0.8 },
};

export const ROSA: CharacterDesign = {
  id: "rosa", age: "elder",
  skin: "#c48c66", skinShade: "#a56e4c", line: "#663c28", blush: "#cf7563",
  hair: "#d5d0cc", hairShade: "#aaa39f", hairStyle: "bun", iris: "#4a6b3f", lip: "#94493f",
  top: "#8c4a6b", topShade: "#6b3350", topPattern: "dots", bottom: "#4a4552", shoes: "#3c2c2a",
  wrinkles: 0.8, features: { eyes: 0.88, iris: 0.95, brows: 0.7, lashes: 0.5, nose: 1.15, lips: 0.85 },
};

export const CAST = [NORA, LEO, ROSA];
