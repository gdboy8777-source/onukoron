// Every narrated film: the name is the id of the demo ("film-<name>") and the argument of `npx tsx src/film/check-film.ts <name>`.
// To add a film, import its script and add ONE line to SCRIPTS.
import type { NarratedScript } from "../types";
import { robotScript } from "./robot";
import { thursdayScript } from "./thursday";

export const SCRIPTS: Record<string, NarratedScript> = {
  robot: robotScript,
  thursday: thursdayScript,
};
