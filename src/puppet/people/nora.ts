import type { Drawing, Person } from "../types";
import body from "./nora-body.json";
import head from "./nora-head.json";

/** Nora in three-quarter view. Joints were read from the drawing with a grid. */
export const NORA_QUARTER: Person = {
  id: "nora",
  body: body as unknown as Drawing, head: head as unknown as Drawing,
  headAt: { x: 232, y: 50.7, k: 0.335 },
  hip: { x: 430, y: 640 }, neck: { x: 428, y: 264 }, sole: 1212,
  nearArm: [{ x: 330, y: 332 }, { x: 250, y: 455 }, { x: 182, y: 556 }], sewnNear: { x: 384, y: 300 },
  farArm: [{ x: 526, y: 335 }, { x: 598, y: 460 }, { x: 658, y: 552 }], sewnFar: { x: 474, y: 300 },
  nearLeg: [{ x: 385, y: 640 }, { x: 365, y: 880 }, { x: 350, y: 1080 }],
  farLeg: [{ x: 494, y: 640 }, { x: 476, y: 880 }, { x: 470, y: 1062 }],
  colors: { ink: "#17131c", skin: "#ebba9c", shade: "#b98673", brow: "#30182a", lipTop: "#c97b70", lipLow: "#d9907f", iris: "#7d5238" },
};
