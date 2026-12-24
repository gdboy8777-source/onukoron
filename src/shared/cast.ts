import type { CharacterDesign } from "./types";

/** Our own test family. Original designs: do not make them look like the reference cast. */
export const NORA: CharacterDesign = {
  id: "nora", age: "adult",
  skin: "#c98d62", skinShade: "#ae7049", line: "#6b3d26", blush: "#d9705a",
  hair: "#3a2a3d", hairShade: "#57405a", hairStyle: "bob", iris: "#4a6b3f", lip: "#9c4438",
  top: "#e0a526", topShade: "#b97f14", topPattern: "stripes", bottom: "#2f4a63", shoes: "#7a3b2e",
  outfit: {
    top: { kind: "longSleeve", color: "#e0a526", shade: "#b97f14", pattern: "stripes" },
    layer: { kind: "denimJacket", color: "#6d8fb0", shade: "#4d6c8c" },
    bottom: { kind: "jeans", color: "#2f4a63", shade: "#203549" }, shoes: { kind: "boots", color: "#7a3b2e", shade: "#592a20" },
  },
  skull: { width: 1, jaw: 0.94, chin: 1 },
  wrinkles: 0, features: { eyes: 1, iris: 1, brows: 0.9, lashes: 1.2, nose: 1, lips: 1.1 },
};

export const LEO: CharacterDesign = {
  id: "leo", age: "child",
  skin: "#d59c70", skinShade: "#b97d53", line: "#744429", blush: "#e07d66",
  hair: "#4b2f22", hairShade: "#6d4733", hairStyle: "curlyShort", iris: "#5a3b22", lip: "#a8503f",
  top: "#3f8f7f", topShade: "#2b6c60", topPattern: "plain", bottom: "#c4623f", shoes: "#f0e6d2",
  figure: "masculine", outfit: {
    top: { kind: "hoodie", color: "#3f8f7f", shade: "#2b6c60" },
    bottom: { kind: "jeans", color: "#4a6484", shade: "#354a64" }, shoes: { kind: "sneakers", color: "#f0e6d2", shade: "#c0b49b" },
  },
  skull: { width: 1.02, jaw: 0.95, chin: 0.9 },
  wrinkles: 0, features: { eyes: 1.25, iris: 1.15, brows: 0.6, lashes: 0, nose: 0.8, lips: 0.8 },
};

export const ROSA: CharacterDesign = {
  id: "rosa", age: "elder",
  skin: "#c48c66", skinShade: "#a56e4c", line: "#663c28", blush: "#cf7563",
  hair: "#d5d0cc", hairShade: "#aaa39f", hairStyle: "bun", iris: "#4a6b3f", lip: "#94493f",
  top: "#8c4a6b", topShade: "#6b3350", topPattern: "dots", bottom: "#4a4552", shoes: "#3c2c2a",
  outfit: {
    top: { kind: "blouse", color: "#8c4a6b", shade: "#6b3350", pattern: "dots" },
    layer: { kind: "cardigan", color: "#b9ad9b", shade: "#93876f" },
    bottom: { kind: "chinos", color: "#4a4552", shade: "#35313c" }, shoes: { kind: "flats", color: "#3c2c2a", shade: "#271c1b" },
  },
  skull: { width: 0.98, jaw: 0.98, chin: 0.98 },
  wrinkles: 0.65, features: { eyes: 0.85, iris: 0.95, brows: 0.7, lashes: 0.5, nose: 1.15, lips: 0.8 },
};

/** Nora's husband, late thirties. */
export const SAM: CharacterDesign = {
  id: "sam", age: "adult", figure: "masculine",
  skin: "#d3a27c", skinShade: "#b48059", line: "#6b4329", blush: "#cf7a62",
  hair: "#3a2b22", hairShade: "#5d483a", hairStyle: "short", iris: "#5b6f4a", lip: "#a05f4c",
  top: "#5b6b7d", topShade: "#445262", topPattern: "plain", bottom: "#3a4a63", shoes: "#d9d5cc",
  outfit: {
    top: { kind: "tee", color: "#e8e4da", shade: "#c5bfb0" },
    layer: { kind: "flannel", color: "#8f3b35", shade: "#5f2624", pattern: "plaid" },
    bottom: { kind: "jeans", color: "#3a4a63", shade: "#27344a" }, shoes: { kind: "sneakers", color: "#d9d5cc", shade: "#a8a297" },
  },
  skull: { width: 0.97, jaw: 1.12, chin: 1.06 },
  wrinkles: 0.15, features: { eyes: 0.9, iris: 1, brows: 1.25, lashes: 0, nose: 1.15, lips: 0.85 },
  beard: 0.35,
};

/** The other woman, about thirty. */
export const JESS: CharacterDesign = {
  id: "jess", age: "adult", figure: "feminine",
  skin: "#efc4a2", skinShade: "#d29c78", line: "#7f5237", blush: "#e58a78",
  hair: "#b9793f", hairShade: "#d69c5e", hairStyle: "long", iris: "#4d7591", lip: "#c1665f",
  top: "#6f8a7a", topShade: "#54695d", topPattern: "plain", bottom: "#2f3540", shoes: "#efe9df",
  outfit: {
    top: { kind: "tee", color: "#f3efe6", shade: "#cfc8b9" },
    layer: { kind: "cardigan", color: "#6f8a7a", shade: "#54695d" },
    bottom: { kind: "leggings", color: "#2f3540", shade: "#1f242d" }, shoes: { kind: "flats", color: "#c9a27e", shade: "#9b7857" },
  },
  skull: { width: 0.95, jaw: 0.9, chin: 0.98 },
  wrinkles: 0, features: { eyes: 1.05, iris: 1.05, brows: 0.8, lashes: 1, nose: 0.88, lips: 1.05 },
};

/** Nora's younger brother, early twenties. */
export const TYLER: CharacterDesign = {
  id: "tyler", age: "adult", figure: "masculine",
  skin: "#8d5a3b", skinShade: "#6f432a", line: "#43271a", blush: "#a8543f",
  hair: "#211a18", hairShade: "#403431", hairStyle: "messy", iris: "#3d281a", lip: "#7a4136",
  top: "#4b5563", topShade: "#353d49", topPattern: "plain", bottom: "#6d6a60", shoes: "#f0eee8",
  outfit: {
    top: { kind: "hoodie", color: "#4b5563", shade: "#353d49" },
    bottom: { kind: "joggers", color: "#6d6a60", shade: "#504d45" }, shoes: { kind: "sneakers", color: "#f0eee8", shade: "#b9b5aa" },
  },
  skull: { width: 0.93, jaw: 0.98, chin: 1 },
  wrinkles: 0, features: { eyes: 0.98, iris: 1, brows: 1.05, lashes: 0.2, nose: 1.05, lips: 1.1 },
};

/** The man of the seventh chair (film "chair"), about seventy-five. Neat, shy, dressed for a dinner. Stand-in: agents 1, 2 and 5 finish him. */
export const WALTER: CharacterDesign = {
  id: "walter", age: "elder", figure: "masculine",
  skin: "#e6b995", skinShade: "#c4906b", line: "#74492f", blush: "#d9806a",
  hair: "#e4e0d8", hairShade: "#b5afa4", hairStyle: "short", iris: "#5a7d8f", lip: "#b0705d",
  top: "#dfe6ee", topShade: "#b3bfcc", topPattern: "plain", bottom: "#4b4a50", shoes: "#4a3227",
  outfit: {
    top: { kind: "blouse", color: "#dfe6ee", shade: "#b3bfcc" },
    layer: { kind: "blazer", color: "#5b4a3d", shade: "#40332a" },
    bottom: { kind: "chinos", color: "#4b4a50", shade: "#35343a" }, shoes: { kind: "flats", color: "#4a3227", shade: "#30201a" },
  },
  skull: { width: 0.94, jaw: 1.04, chin: 1.04 },
  wrinkles: 0.6, features: { eyes: 0.82, iris: 0.95, brows: 1.3, lashes: 0, nose: 1.2, lips: 0.7 },
  glasses: "#3a3432",
};

/** The waitress who never looks up (film "chair"), about fifty. */
export const DOT: CharacterDesign = {
  id: "dot", age: "adult", figure: "feminine",
  skin: "#e9b894", skinShade: "#c98f69", line: "#7a4a32", blush: "#df7f6c",
  hair: "#a8442f", hairShade: "#c9654a", hairStyle: "ponytail", iris: "#6b5a3a", lip: "#b8433f",
  top: "#7fb8b0", topShade: "#5b938b", topPattern: "plain", bottom: "#33424a", shoes: "#efe9df",
  outfit: {
    top: { kind: "blouse", color: "#7fb8b0", shade: "#5b938b" },
    bottom: { kind: "chinos", color: "#33424a", shade: "#232f35" }, shoes: { kind: "sneakers", color: "#efe9df", shade: "#bdb5a6" },
  },
  skull: { width: 1.02, jaw: 1.02, chin: 0.96 },
  wrinkles: 0.25, features: { eyes: 0.92, iris: 1, brows: 0.9, lashes: 0.8, nose: 1.05, lips: 1 },
};

/** The first three. Demos depend on this list, so it stays three people long. */
export const CAST = [NORA, LEO, ROSA];
/** Everyone a film may use. */
export const PEOPLE = [...CAST, SAM, JESS, TYLER];
/** Known to films by name (`who: "walter"`), not in the family demos. */
export const GUESTS = [WALTER, DOT];
