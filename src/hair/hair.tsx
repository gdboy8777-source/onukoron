import type { CharacterDesign } from "../shared/types";
import { EngineBack, EngineFront } from "./engine";
import { STYLES } from "./styles";

/** The hair of a person: back layer (behind head and neck) and front layer (over the skull). Both are made by the engine from the data of the style. */
type Props = {
  design: CharacterDesign; ow: number; turn: number;
  /** Sideways swing of the tips of the hair, px (from the head's movement). */
  sway?: number;
  /** The same for the tips, when the head hands over a later swing (a delayed `sway`); without it the tips follow `sway`. */
  swayLate?: number;
};

/** The hair that hangs at the back, and a bun that is behind the head. Head space. */
export const HairBack = ({ design, ow, turn, sway = 0, swayLate }: Props) => {
  const data = STYLES[design.hairStyle];
  return data ? <EngineBack data={data} design={design} ow={ow} turn={turn} sway={sway} swayLate={swayLate} /> : null;
};

/** The hair over the skull, from the hairline up; seen from behind everything. Head space. */
export const HairFront = ({ design, ow, turn, sway = 0, swayLate }: Props) => {
  const data = STYLES[design.hairStyle];
  return data ? <EngineFront data={data} design={design} ow={ow} turn={turn} sway={sway} swayLate={swayLate} /> : null;
};

/** The bob lies over the ears at every turn (the head draws the ears under it); other styles leave them free. */
export const bobShare = (_turn: number) => 1;
