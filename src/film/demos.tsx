import type { ComponentType } from "react";
import type { Demo } from "../shared";
import { Film, filmLength } from "./Film";
import { cakeScript } from "./scripts/cake";
import { SCRIPTS } from "./scripts";
import { placesScript } from "./scripts/places";
import type { FilmScript, NarratedScript } from "./types";

/** A film demo is only a script: the component is the same for every film. */
const filmDemo = (id: string, script: FilmScript | NarratedScript): Demo => {
  const Component: ComponentType = () => <Film script={script} />;
  return { id, component: Component, durationInFrames: filmLength(script) };
};

/** `film-cake` and `film-places` are plain scripts; every narrated film in `scripts/index.ts` is `film-<name>`. */
export const demos: Demo[] = [
  filmDemo("film-cake", cakeScript),
  filmDemo("film-places", placesScript),
  ...Object.entries(SCRIPTS).map(([name, script]) => filmDemo(`film-${name}`, script)),
];
