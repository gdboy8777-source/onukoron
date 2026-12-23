# Progress: agent 2, round 4

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Look at `npm run still -- face-views 0 work/a.png` and `... 60` (six people, all views); fix what looks odd (hair of other styles, quarter nose, crossfade of mouth at turn 1.3-1.7). Then update outline.test.tsx for the new outlines, run npm test / check, then reports, clips, showreel.

## Steps
- [x] 0. npm ci, baseline, read code
- [x] 1. (first version, still being checked) Nose: one form, on the centre line in every view
- [x] 2. (first version) Head shapes: src/face/geometry.ts is a head solid; silhouette per turn
- [~] 3. (first version works for -2..2; back view not checked) Real views: side = true profile, quarter, back, blends
- [~] 4. (bob checked, others not) Hair in every view
- [ ] 5. Half-realistic finish (eyes, lids, brows, lips, shade)
- [ ] 6. Feelings in all views
- [ ] 7. Demos face-views, face-spin, face-feelings
- [ ] 8. Tests, sheets, REPORT.md, clips, showreel.json, showreel.mp4
- [ ] 9. scripts/submit.sh

## Where things are
- src/face/geometry.ts: head solid (skull sections, silhouette, view projection). New, works.
- src/face/Face.tsx: features on the solid (brows, eyes, nose, mouth + ProfileMouth). Eye in eye.tsx, Mouth in mouthView.tsx (split out of the old Face.tsx).
- src/face/Head.tsx: skull, ears, beard, glasses, hair layers. src/face/hair.tsx: hair on the solid, six styles.
- src/face/demos.tsx: rewritten with Head; face-views, face-spin, face-feelings added. face-people demo was dropped by mistake: re-add.
- src/face/outline.test.tsx: STILL OLD (uses HEAD_PATH and Face): must be adapted.
- NOTE: look at images with a NEW file name each time (the viewer caches by path).

## Problems and errors
(none yet)

## Decisions
- Head = real 3D-ish solid instead of per-view drawings, so all in-between turns are good; features are projected with a surface normal (visibility, foreshortening).
- Turn 1 = 45 degrees now (was 41).
- Profile mouth is a separate drawing, crossfaded in between turn 1.3 and 1.7.
