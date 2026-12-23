// The director's check for one narrated film:  npx tsx src/film/check-film.ts <name> [--table]
// Compiles the script (errors name the word and the scene), validates it, then prints the director's warnings in plain words.
import { SCRIPTS } from "./scripts";
import { compileFilm } from "./narration";
import { validateFilm } from "./validate";
import { directorWarnings } from "./director";
import { sceneStarts } from "./plan";
import { FPS } from "../shared";
import { lookOf, resolveShots, sizeShare, viewOf } from "./framing";

export const checkFilm = (name: string) => {
  const script = SCRIPTS[name];
  if (!script) throw new Error(`No film "${name}". Films: ${Object.keys(SCRIPTS).join(", ")}. Add yours to src/film/scripts/index.ts.`);
  const plain = compileFilm(script);
  validateFilm(plain);
  const starts = sceneStarts(plain);
  const last = plain.scenes.length - 1;
  const frames = starts[last] + plain.scenes[last].durationInFrames;
  return { plain, script, frames, shots: plain.scenes.reduce((n, s) => n + s.shots.length, 0), warnings: directorWarnings(plain, script) };
};

if (process.argv[1]?.endsWith("check-film.ts")) {
  const name = process.argv[2];
  if (!name) { console.error(`Usage: npx tsx src/film/check-film.ts <name> [--table]   Films: ${Object.keys(SCRIPTS).join(", ")}`); process.exit(2); }
  try {
    const r = checkFilm(name);
    console.log(`film-${name}: ${r.plain.scenes.length} scenes, ${r.shots} shots, ${(r.frames / FPS).toFixed(1)} s (${r.frames} frames; last frame ${r.frames - 1})`);
    if (process.argv.includes("--table")) {
      const starts = sceneStarts(r.plain);
      r.plain.scenes.forEach((s, i) => {
        console.log(`  scene ${i} "${s.id ?? ""}"  ${s.set}/${s.mood ?? "day"}  from ${(starts[i] / FPS).toFixed(2)} s, ${s.shots.length} shots`);
        const views = resolveShots(s);
        let at = 0;
        s.shots.forEach((sh, k) => {
          const mid = Math.floor(sh.durationInFrames / 2);
          console.log(`      shot ${k}: ${((starts[i] + at) / FPS).toFixed(2)} s, ${(sh.durationInFrames / FPS).toFixed(1)} s long, ${lookOf(s, viewOf(views[k], mid), at + mid, sh.soft)}${views[k].path ? ", follows" : ""}`);
          at += sh.durationInFrames;
        });
      });
    }
    const share = sizeShare(r.plain.scenes);
    const pct = (n: number) => `${((100 * n) / share.total).toFixed(0)}%`;
    console.log(`shot sizes: ${(["tight", "close", "medium", "insert", "full", "wide"] as const).map((k) => `${k} ${pct(share.seconds[k])}`).join(", ")}  =>  medium or closer: ${pct(share.closeOrMedium)}`);
    r.warnings.forEach((w) => console.log(`WARNING: ${w}`));
    console.log(r.warnings.length ? `${r.warnings.length} warning(s). Fix them, or say in your report why you keep them.` : "OK: no warnings.");
  } catch (e) {
    console.error(`ERROR: ${(e as Error).message}`);
    process.exit(1);
  }
}
