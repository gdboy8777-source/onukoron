// Speed profiling: switch layers off from the command line to measure what each costs.
//   node reports/agent-4/round-6/bench.mjs film-thursday 600 120 '{"profile":{"noGrade":true}}'
// The flags only exist so that we can measure; a normal render passes no `profile` and nothing changes.
import { getInputProps } from "remotion";
import type { Profile } from "../scene";

export type FilmProfile = Profile & { noPeople?: boolean; noShadow?: boolean; noProps?: boolean };

export const profileOf = (): FilmProfile => {
  try { return ((getInputProps() as { profile?: FilmProfile }).profile) ?? {}; } catch { return {}; }
};
