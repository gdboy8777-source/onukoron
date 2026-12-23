// Every narrated film in scripts/index.ts compiles, validates and has no director's warning about word sync.
// Other warnings (framing, overlap, long shots) are printed as notes. Run: npx tsx src/film/scripts.test.ts
import { SCRIPTS } from "./scripts";
import { checkFilm } from "./check-film";
import { FPS } from "../shared";

let failed = false;
for (const name of Object.keys(SCRIPTS)) {
  const r = checkFilm(name);
  console.log(`film-${name}: ${r.plain.scenes.length} scenes, ${r.shots} shots, ${(r.frames / FPS).toFixed(1)} s`);
  for (const w of r.warnings) console.log(`  note: ${w}`);
  if (r.warnings.some((w) => /moved by/.test(w) && !w.startsWith("sound"))) { console.error(`film-${name}: a picture is out of sync with its word`); failed = true; }
}
if (failed) process.exit(1);
console.log("all films ok");
