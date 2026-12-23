# Progress: agent 1, round 5

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Clips (scale 0.5) are being rendered; then `npm run reel -- reports/agent-1/round-5`, then `bash scripts/submit.sh 1 "Hands, posture, sit and lie, acting"`.
Later: pinch pose, hug, walking towards/away, armpit/waist/knee folds, collars.

## Steps
- [x] 0. Read code, look at film-thursday and docs/style
- [x] 1. New hands (12 poses, roll) in hands.tsx
- [x] 2. Shoulders and neck (slope, smaller sleeve cap); folds and collars NOT done
- [x] 3. Posture: six rest poses (`rest`)
- [x] 4. sit and lie, tests in acting.test.ts
- [x] 5. phone, crossArms, coverFace, laugh, shrug; hug and walk towards/away NOT done
- [x] 6. uniform, pajamas, slippers
- [x] 7. Demos: character-hands, -sit, -feelings, -acts, -clothes
- [ ] 8. Clips, reel, stills, submit (in progress)
- [ ] 9. Improve and submit again

## Where things are
src/character/hands.tsx (new hands), pose.ts (posture, sit, lie, acting), actions.ts (sit/lie/stand-up timing), Character.tsx (draw), props.tsx (Phone), acting.test.ts. Report and showreel.json in this folder.

## Problems and errors
None open. read_file of images lags one step in the sandbox; render stills to new file names.

## Decisions
- `rest` and `heldRotates` live in src/character (not shared); manager can move them.
- A seated person stays seated for any action except stand, knock, reach, walk.
- Seat heights are in stage px; the key `seat` is divided by the character scale.
