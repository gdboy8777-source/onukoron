import type { ComponentType } from "react";
import type { Demo } from "../shared";
import { Film, filmLength } from "./Film";
import { cakeScript } from "./scripts/cake";
import type { FilmScript } from "./types";

/** A film demo is only a script: the component is the same for every film. */
const filmDemo = (id: string, script: FilmScript): Demo => {
  const Component: ComponentType = () => <Film script={script} />;
  return { id, component: Component, durationInFrames: filmLength(script) };
};

export const demos: Demo[] = [filmDemo("film-cake", cakeScript)];
