# Agent 1: upper body and clothes with volume

Status: READY
Round: 7

## Goal
Our people look like cut paper with thick straight legs. Look at the demo `study-face` (`npm run still -- study-face 112 work/s.png`) and at
`match-front`, `match-sam`, `match-porch`. The bust in the study is **the quality everybody's body must have**: round shoulders, soft
volume, weave, stitching. The code is ours (`src/check/study.tsx`): take from it what you like into your folder. Rules: `docs/SPEC.md`, "Look". The
rule of round 6 "no gradients" is cancelled. Look at how the reference draws sleeves, folds and patterns (AGENTS.md, section 8).

Most shots show people from the waist up, so work from the top down.

## Build, in this order. Save after each
1. **Nora, neck to waist, front and quarter.** Shoulders, neck, collar, open jacket, shirt, sleeves with the shapes and size of the study, bound to your rig so
   that everything still moves. Gradients follow the limb (light in the middle of a sleeve, dark at both edges), a few soft folds
   at elbow, armpit and waist, weave and stitching as fine patterns. Arms hang relaxed, elbows a little bent, never like a paper doll.
2. **The same for the other five** through `Outfit`: flannel with plaid that follows sleeve and body, cardigan (knit ribs), hoodie (soft, big
   folds, cords), tee, blouse with dots. Every kind of clothing has its own material.
3. **Legs and feet.** Narrower, hips and knees with a gentle curve, knees nearly straight and not bent inward or outward, jeans with seam, pocket and folds
   behind the knee and at the ankle. In the front view shoes point **to the viewer**, not to the side.
4. **Upper body acting**, seen from the waist up, because that is what films show: shrug, arms crossed, hand on the chest, hand to the
   mouth, pointing, handing something over, leaning in, turning away. Each with anticipation and settle (`docs/ANIMATION.md`).
5. If time is left: `pocket` as a real pose, seated with a phone.

Leave out weave and stitching when the person is small (under about 450 px high). The hand itself and the hair are Agent 5's, the face Agent 2's.

## Acceptance
- [ ] `match-front` and `match-sam`, before and after, beside a frame of `study-face`, in `reports/agent-1/round-7/`
- [ ] All six people from the waist up at zoom 2, front and quarter: no straight tube, no corner on a shoulder, no seam between arm and body
- [ ] `film-robot` and `film-thursday` looked at: no jumps, no sliding feet, no part that comes off
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] `REPORT.md`: what is still weaker than `study-face`, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from round 5 or 6
- [ ] `scripts/submit.sh` succeeds. **Submit after items 1 and 2**, then go on and submit again

## Manager review of round 6
Accepted. Shoulders and arms are better, the band under the jacket is gone. Legs are still thick, bent and wide apart, and the boots
in the front view point sideways. The flat shade was my rule, and it was wrong.
