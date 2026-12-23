// Run: npx tsx reports/agent-1/round-4/measure.ts <repo root> > out.json
// Measures a walk from the real timeline (not from the gait parameters): step length and steps a second,
// from the moments when a foot touches the ground. Works on the round 3 code and on the round 4 code.
const root = process.argv[2] ?? process.cwd();
const { buildTimeline } = await import(`${root}/src/character/actions.ts`);
const { solve } = await import(`${root}/src/character/pose.ts`);
const { derive } = await import(`${root}/src/character/proportions.ts`);
const shared = await import(`${root}/src/shared/index.ts`);
const { NORA, LEO, ROSA, BODY_HEIGHT } = shared;
const RIG = 860;
const out: Record<string, unknown>[] = [];
for (const design of [NORA, LEO, ROSA]) {
  const d = derive(design.age);
  const ssc = BODY_HEIGHT[design.age] / RIG;
  // "normal" speed: 0.78 body heights a second
  for (const speed of [Math.round(0.78 * BODY_HEIGHT[design.age]), 330]) {
    const tl = buildTimeline(design, [{ frame: 0, action: "walk", speed }], { x: 0, facing: "right", scale: 1, speed });
    const strikes: { f: number; x: number; foot: number }[] = [];
    const down = [false, false];
    for (let f = 60; f < 420; f++) {
      const now = tl.at(f);
      const S = solve(now.params, d);
      for (const i of [0, 1]) {
        const a = (S.footAngle[i] * Math.PI) / 180;
        const heel = -(S.ankles[i].y + 30 * Math.cos(a) - 22 * Math.sin(a) * 0) ;
        const sole = Math.min(-(S.ankles[i].y + 30 * Math.cos(a) + Math.max(-23 * Math.sin(a), 64 * Math.sin(a))), heel);
        const contact = sole * ssc < 3;
        if (contact && !down[i]) strikes.push({ f, x: now.x + ssc * S.ankles[i].x, foot: i });
        down[i] = contact;
      }
    }
    strikes.sort((p, q) => p.f - q.f);
    const lens: number[] = [];
    const gaps: number[] = [];
    for (let n = 1; n < strikes.length; n++) {
      if (strikes[n].foot !== strikes[n - 1].foot) {
        lens.push(Math.abs(strikes[n].x - strikes[n - 1].x));
        gaps.push(strikes[n].f - strikes[n - 1].f);
      }
    }
    const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
    out.push({
      id: design.id, speedPxPerS: speed, bodyHeightPx: BODY_HEIGHT[design.age],
      stepLengthPx: Math.round(avg(lens)), stepLengthOfHeight: +(avg(lens) / BODY_HEIGHT[design.age]).toFixed(2),
      stepsPerSecond: +(60 / avg(gaps)).toFixed(2), stepsCounted: lens.length,
    });
  }
}
console.log(JSON.stringify(out, null, 1));
