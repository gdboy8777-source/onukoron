# Progress: agent 2, round 3

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Steps 1-7 are coded (see Where things are); now LOOK at renders (face-people, face-turn, combined-*) and tune: eyes (cut-out look), friendly neutral, turn. Then tests, sheets, report, clips, showreel, submit.

## Steps
- [x] 0. Baseline: measure mouth opening (average, largest px) on the test line; look at combined-talk/sets/walk sheets
- [~] 1. Different faces (design.features + age): Leo big eyes/small nose/soft brows/no lash points; Rosa small heavy-lidded eyes/thin lips
- [~] 2. Friendly neutral (relaxed brows, hint of smile) and sideEye not sleepy
- [~] 3. Bigger speech (open sounds open more, stress most, jaw follows); closures still close
- [~] 4. 3/4 head turn (nose to side, far eye narrower behind nose bridge, mouth follows curve, cheek line)
- [~] 5. Eyes: lower lid thickness, soft shadow under upper lid, converging pupils, wide eyes not cut out
- [x] 6. Export `speechStress(cues, frame)` from src/face/index.ts (0..1)
- [~] 7. Demo `face-people` (3 people large, rest then 3 expressions, + grey version)
- [ ] 8. Tests: closures 8/8, no feature outside head at turn -1..1; `npm run check`
- [ ] 9. Contact sheets per demo into reports/agent-2/round-3/ (JPG < 500 KB)
- [ ] 10. REPORT.md (numbers before/after, weak list, requests to manager)
- [ ] 11. clips/ + showreel.json + showreel.mp4 (with before from ../round-2/clips/)
- [ ] 12. scripts/submit.sh

## Where things are
- baseline.txt: mouth opening BEFORE (open frames avg 18.7 px, largest 38.4 px at frame 204). `npx tsx src/face/measure.ts` re-measures.
- src/face/look.ts: per-person layout from design.features + age. src/face/turn.ts: 3/4 turn maths (rotation of a round head).
- src/face/stress.ts: speechStress (exported from index.ts). Face.tsx rewritten (eyes, nose, mouth, jaw, turn). mouth.ts: asymmetric lips + MOUTH_REST. expressions.ts: friendly neutral, new sideEye. lipsync.ts: bigger opening with soft limit.
- demos.tsx: face-people added (colour row + grey row).
- [~] = coded, still to be judged by eye.

## Problems and errors
- Note: the first `git clone` I did put the token in the remote URL; I reset the remote to the plain URL at once. The token was never written to a file.

## Decisions
- GH_TOKEN is only exported in the shell for each command.
