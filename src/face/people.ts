import type { CharacterDesign, Outfit } from "../shared/types";
import { mix } from "./color";

/**
 * `makePerson`: a good-looking, different `CharacterDesign` from a few words and a seed. The same input always gives
 * the same person. A director can ask for "an elderly neighbour", "a police officer" or "a teacher" and get a face, hair,
 * clothes and body that fit together. Everything not given is chosen from the seed.
 */
export type PersonSpec = {
  seed: string | number;
  age?: CharacterDesign["age"];
  figure?: "feminine" | "masculine";
  /** Skin tone 0 (lightest) .. 1 (darkest). */
  skin?: number;
  hair?: CharacterDesign["hairStyle"];
  /** Hair colour 0..1: 0 black .. 0.3 brown .. 0.6 auburn .. 0.85 blond; elders go grey. */
  hairColor?: number;
  /** What the person does: sets clothes, a hat or glasses. Default `everyday`. */
  role?: "everyday" | "teacher" | "police" | "neighbor" | "cook";
  beard?: number;
  glasses?: boolean;
  /** Overrides, applied last. */
  override?: Partial<CharacterDesign>;
};

const hash = (s: string | number) => {
  let h = 2166136261;
  for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
};

const SKINS: [string, string][] = [
  ["#f1cdb0", "#d6a583"], ["#e8b992", "#c99671"], ["#d9a67e", "#b98259"], ["#c48c66", "#a56e4c"], ["#a8714b", "#8a5836"], ["#85573a", "#68402a"], ["#6a4430", "#51321f"],
];
const HAIRS: [string, string][] = [
  ["#1f1a1c", "#40373b"], ["#33261f", "#5a463a"], ["#52351f", "#7b5636"], ["#7a3a22", "#a05a38"], ["#a8783a", "#d09f58"], ["#c9a45a", "#e6c984"], ["#b4532c", "#d97a4a"],
];
const GREY: [string, string] = ["#cfcac6", "#a9a39f"];

const PALETTE = [["#5b7fa6", "#3f5f84"], ["#b5533f", "#8a3a2a"], ["#4f8a6b", "#376a50"], ["#d9a441", "#b0802a"], ["#7a5d8f", "#5a416d"], ["#8a8f96", "#686d74"], ["#cf7d8f", "#a95b6c"], ["#3e5d7a", "#2b4660"], ["#e8e1d2", "#c5bda9"]];
const BOTTOMS = [["#2f4a63", "#203549"], ["#3d3d46", "#2a2a31"], ["#7a6a52", "#5b4d3a"], ["#44546a", "#313f52"], ["#5a5a4a", "#40402f"]];
const SHOES = [["#e8e3d6", "#b8b2a2"], ["#3c2c2a", "#271c1b"], ["#7a3b2e", "#592a20"], ["#2b2f3a", "#1b1e27"], ["#8c8f96", "#646870"]];

export const makePerson = (spec: PersonSpec): CharacterDesign => {
  const r = hash(`${spec.seed}`);
  const pick = <T,>(a: T[]): T => a[Math.min(a.length - 1, Math.floor(r() * a.length))];
  const age = spec.age ?? (r() < 0.12 ? "child" : r() < 0.6 ? "adult" : "elder");
  const figure = spec.figure ?? (r() < 0.5 ? "feminine" : "masculine");
  const role = spec.role ?? "everyday";
  const masc = figure === "masculine";

  // Skin
  const sk = spec.skin ?? r();
  const si = Math.min(SKINS.length - 1, Math.floor(sk * SKINS.length));
  const [skin, skinShade] = SKINS[si];
  const line = mix(skinShade, "#2a1208", 0.5);
  const blush = mix(skin, "#e0503f", 0.45);
  const lip = mix(skinShade, masc ? "#7a2a22" : "#a8322c", masc ? 0.35 : 0.5);

  // Hair
  const hc = spec.hairColor ?? r();
  const [h0, h1] = age === "elder" && r() < 0.8 ? GREY : HAIRS[Math.min(HAIRS.length - 1, Math.floor(hc * HAIRS.length))];
  const styles: CharacterDesign["hairStyle"][] = masc ? ["short", "short", "messy", "curlyShort", ...(age === "elder" ? (["bald"] as const) : [])] : ["bob", "long", "bun", "ponytail", "messy", "curlyShort"];
  const hairStyle = spec.hair ?? (age === "child" ? pick(masc ? ["messy", "short", "curlyShort"] : ["ponytail", "bob", "long", "curlyShort"]) : role === "police" && !masc ? "bun" : pick(styles));

  // Eyes
  const iris = pick(["#4a6b3f", "#5a3b22", "#3e5f86", "#6a5330", "#2e2a28", "#5b6f4a"]);

  // Clothes
  const [tc, ts] = pick(PALETTE);
  const [bc, bs] = pick(BOTTOMS);
  const [sc, ss] = pick(SHOES);
  let outfit: Outfit;
  let hat: CharacterDesign["hat"];
  let glasses: string | undefined = spec.glasses || r() < (age === "elder" ? 0.35 : 0.1) ? pick(["#2b2b30", "#7a4a2a", "#b04a3a", "#3a5a7a"]) : undefined;
  if (role === "police") {
    outfit = { top: { kind: "uniform", color: "#2c3e5a", shade: "#1d2b41" }, bottom: { kind: "chinos", color: "#222c3d", shade: "#171e2b" }, shoes: { kind: "boots", color: "#1f1c1c", shade: "#121010" } };
    hat = { kind: "policeCap", color: "#25354e", shade: "#18233a" };
    glasses = undefined;
  } else if (role === "teacher") {
    outfit = { top: { kind: masc ? "longSleeve" : "blouse", color: tc, shade: ts, pattern: r() < 0.3 ? "stripes" : "plain" }, layer: r() < 0.6 ? { kind: "cardigan", color: pick(["#b9ad9b", "#6d7f93", "#8a5a4a"]), shade: "#5a5a5a" } : undefined, bottom: { kind: "chinos", color: bc, shade: bs }, shoes: { kind: masc ? "boots" : "flats", color: "#3c2c2a", shade: "#271c1b" } };
    glasses = glasses ?? "#3a3a44";
  } else if (role === "cook") {
    outfit = { top: { kind: "tee", color: "#f1ede4", shade: "#cfc8b8" }, bottom: { kind: "chinos", color: "#3d3d46", shade: "#2a2a31" }, shoes: { kind: "sneakers", color: "#e8e3d6", shade: "#b8b2a2" } };
  } else if (age === "child") {
    outfit = { top: { kind: r() < 0.5 ? "hoodie" : "tee", color: tc, shade: ts, pattern: r() < 0.3 ? "stripes" : "plain" }, bottom: { kind: r() < 0.6 ? "jeans" : "joggers", color: bc, shade: bs }, shoes: { kind: "sneakers", color: sc, shade: ss } };
  } else {
    const kind = pick<Outfit["top"]["kind"]>(masc ? ["tee", "hoodie", "longSleeve", "sweater"] : ["tee", "blouse", "sweater", "longSleeve", "hoodie"]);
    const layer: Outfit["layer"] = r() < 0.45 ? { kind: pick(["flannel", "denimJacket", "cardigan"] as const), color: pick(["#8f3b35", "#6d8fb0", "#b9ad9b", "#4f6b4a"]), shade: "#4a4a4a" } : undefined;
    if (layer) layer.shade = mix(layer.color, "#000000", 0.35);
    outfit = {
      top: { kind, color: tc, shade: ts, pattern: r() < 0.25 ? pick(["stripes", "dots"] as const) : "plain" },
      layer: layer && (layer.kind === "flannel" ? { ...layer, pattern: "plaid" as const } : layer),
      bottom: { kind: !masc && r() < 0.3 ? "leggings" : pick(["jeans", "jeans", "chinos", "joggers"] as const), color: bc, shade: bs },
      shoes: { kind: pick(["sneakers", "sneakers", "boots"] as const), color: sc, shade: ss },
    };
  }
  if (role === "neighbor" && !outfit.layer) outfit.layer = { kind: "cardigan", color: "#9a8f7a", shade: "#6f6552" };

  // Face: small, believable differences.
  const skull = { width: 0.94 + r() * 0.12, jaw: (masc ? 1.04 : 0.9) + r() * 0.1, chin: 0.92 + r() * 0.12 };
  const features = {
    eyes: age === "child" ? 1.25 : 0.88 + r() * 0.2, iris: 0.95 + r() * 0.2, brows: (masc ? 0.9 : 0.7) + r() * 0.3, lashes: age === "child" ? 0 : masc ? 0.1 + r() * 0.4 : 0.9 + r() * 0.5,
    nose: age === "child" ? 0.8 : 0.85 + r() * 0.35, lips: age === "child" ? 0.8 : masc ? 0.8 + r() * 0.2 : 1 + r() * 0.25,
  };
  const wrinkles = age === "child" ? 0 : age === "adult" ? r() * 0.2 : 0.45 + r() * 0.35;
  const beard = spec.beard ?? (masc && age !== "child" && r() < 0.35 ? 0.35 + r() * 0.65 : 0);

  const design: CharacterDesign = {
    id: `p${spec.seed}`, age, skin, skinShade, line, blush, hair: h0, hairShade: h1, hairStyle, iris, lip,
    top: outfit.top.color, topShade: outfit.top.shade, topPattern: outfit.top.pattern === "stripes" || outfit.top.pattern === "dots" ? outfit.top.pattern : "plain",
    bottom: outfit.bottom.color, shoes: outfit.shoes.color, figure, outfit, skull, wrinkles, features,
    ...(beard > 0 ? { beard } : {}), ...(glasses ? { glasses } : {}), ...(hat ? { hat } : {}),
  };
  return { ...design, ...spec.override };
};
