// Prints where the camera maths says each floor marker of the scene-feet demo lands on screen.
// Run: npx tsx reports/agent-3/round-2/feet-predict.ts <frame> ...
import { resolveCamera, worldToScreen } from "../../../src/scene/geometry";
import { FEET_POINTS, feetShots } from "../../../src/scene/demos";

const out: Record<string, unknown> = {};
for (const f of process.argv.slice(2).map(Number)) {
  const { view } = resolveCamera(feetShots, f);
  out[f] = { view, points: FEET_POINTS.map((p) => worldToScreen(view, p)) };
}
console.log(JSON.stringify(out));
