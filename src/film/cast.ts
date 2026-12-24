import { GUESTS, PEOPLE } from "../shared";
import type { CharacterDesign } from "../shared";

/** People that a script brings with it (`script.designs`), added by `useDesigns`. Everyone else is in `PEOPLE`. */
const EXTRA = new Map<string, CharacterDesign>();
export const useDesigns = (designs: CharacterDesign[] | undefined) => { for (const d of designs ?? []) EXTRA.set(d.id, d); };
export const knownNames = () => [...[...PEOPLE, ...GUESTS].map((p) => p.id), ...EXTRA.keys()];

export const designOf = (who: string) => {
  const d = EXTRA.get(who) ?? [...PEOPLE, ...GUESTS].find((c) => c.id === who);
  if (!d) throw new Error(`Unknown character "${who}".`);
  return d;
};
