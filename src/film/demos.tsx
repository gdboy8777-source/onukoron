import type { ComponentType } from "react";
import type { Demo } from "../shared";
import { Film, filmLength } from "./Film";
import { cakeScript } from "./scripts/cake";
import { thursdayScript } from "./scripts/thursday";
import { robotScript } from "./scripts/robot";
import { placesScript } from "./scripts/places";
import type { FilmScript, NarratedScript } from "./types";

/** A film demo is only a script: the component is the same for every film. */
const filmDemo = (id: string, script: FilmScript | NarratedScript): Demo => {
  const Component: ComponentType = () => <Film script={script} />;
  return { id, component: Component, durationInFrames: filmLength(script) };
};

export const demos: Demo[] = [filmDemo("film-cake", cakeScript), filmDemo("film-thursday", thursdayScript), filmDemo("film-places", placesScript), filmDemo("film-robot", robotScript)];
