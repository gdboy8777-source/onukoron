# Agent 1: neck, shoulders, hands that have a reason

Status: READY
Round: 8

## Goal
Films now show people from the waist up, so three things are seen in every shot: the neck, the shoulders, the hands. Look at
`film-thursday` frames 983, 1262 and 1546 and `film-robot` 2100 (`npm run still -- film-thursday 983 work/a.png`), and beside them `study-face` 112.

## Build, in this order. Save after each
1. **Neck.** Now it is a flat, long tube with a hard lighter band above the collar. As in the study: shorter (chin close to the collar), wider at the bottom where it runs
   into the shoulders, soft shadow under the jaw, two faint muscles, no band and no line. All six people, all turns; the boy most of all.
2. **Shoulders.** The sleeve sits like a separate cap with a corner and a seam. One soft line from neck to upper arm, the sleeve joins without an outline inside
   the body, and the collar lies on the shoulders. The collar loop of the tee looks like a hook in the quarter view: draw it as a clean curve.
3. **Hands with a reason.** Nearly everybody holds both hands together in front of the belly, standing and sitting. Make 5 calm resting positions (arms down, one hand
   on the other arm, hand on the table, hand in the pocket, hands in the lap), different for each person and posture, and slow changes between them.
4. **New actions**, seen from the waist up. The names exist in `Action` (stand-ins in `paramsFor`): `handOnChest`, `handToMouth`, `handOver`, `leanIn`, `turnAway`. Each with
   anticipation, a strong pose held 20-40 frames, and settle. Also seated at a table.
5. **The phone** (`film-robot` 1300): it hangs behind the ear; hold it against ear and cheek with the elbow down.
6. If time is left: hips with a shape, knees closer in the front view (`match-front`).

Close shots now have thinner outlines and fine cloth by themselves (`useLens` in `src/shared/lens.ts`): keep both working.

## Acceptance
- [ ] The four film frames above, before and after, in `reports/agent-1/round-8/`
- [ ] A demo `waist-up` with all six people, standing and seated: no neck like a tube, no corner on a shoulder, no two people with the same hands
- [ ] A demo of the five new actions; no jumps (tests)
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] Looked at `film-thursday` and `film-robot` as sheets **and at three full-size frames of each**: that is what the user sees
- [ ] `REPORT.md`: what a viewer would still find odd, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from round 7
- [ ] `scripts/submit.sh` succeeds. **Submit after items 1 to 3**, then go on and submit again

## Manager review of round 7
Accepted. Denim, plaid and knit look like real cloth now, and it holds in the films. The names you asked for are in `Action`.
