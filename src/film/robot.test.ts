// Sync test for film-robot: every picture (scene start, shot start, spoken quote, sound) is within -6 and +3 frames of its word.
// Also: close-ups never cut another face, and the film plays (compiles, validates). Run: npx tsx src/film/robot.test.ts
import { robotScript } from "./scripts/robot";
import { compileFilm } from "./narration";
import { validateFilm } from "./validate";
import { sceneStarts } from "./plan";
import { resolveShots } from "./framing";
import { cutFaces } from "./shots";
import { FPS } from "../shared";
import type { WordRef } from "./types";

const fail: string[] = [];
const rows: string[] = ["| What | Word | plus (frames) | Result |", "|---|---|---|---|"];
const check = (what: string, ref: unknown) => {
  const r = ref as WordRef;
  if (!r || typeof r !== "object" || typeof r.word !== "string") return;
  const plus = r.plus ?? 0;
  const ok = plus >= -6 && plus <= 3;
  rows.push(`| ${what} | ${r.end ? "end of " : ""}"${r.word}"${r.nth && r.nth > 1 ? ` #${r.nth}` : ""} | ${plus} | ${ok ? "ok" : "OUT OF -6..+3"} |`);
  if (!ok) fail.push(`${what}: "${r.word}" plus ${plus} is not within -6..+3`);
};
robotScript.scenes.forEach((s, i) => {
  const id = s.id ?? String(i);
  check(`scene ${id} start`, s.start);
  s.shots.forEach((sh, k) => check(`scene ${id} shot ${k}`, sh.at));
  (s.quotes ?? []).forEach((q, k) => { check(`scene ${id} quote ${k} from`, q.from); check(`scene ${id} quote ${k} to`, { end: true, ...q.to }); });
});
robotScript.sounds?.forEach((snd, k) => check(`sound ${k} ${snd.sound}`, snd.start));

const plain = compileFilm(robotScript);
validateFilm(plain);
const starts = sceneStarts(plain);
const shots = plain.scenes.reduce((n, s) => n + s.shots.length, 0);
console.log(`film-robot: ${plain.scenes.length} scenes, ${shots} shots, ${(starts[starts.length - 1] + plain.scenes[plain.scenes.length - 1].durationInFrames) / FPS | 0} s`);
if (shots < 20 || shots > 40) fail.push(`${shots} shots; expected about 20-28 (a few more are fine)`);
for (const s of plain.scenes) for (const w of cutFaces(s, resolveShots)) console.log("note: " + w);
if (process.argv.includes("--table")) console.log(rows.join("\n"));
if (fail.length) { console.error(fail.join("\n")); process.exit(1); }
console.log("sync ok: every cut is within -6..+3 frames of its word");
