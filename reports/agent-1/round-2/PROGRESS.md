# Progress: agent 1, round 2

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
DONE except: run scripts/submit.sh 1 "Character rig" and give the user the link and showreel.mp4. (Older note follows.)
Check character-gestures and character-walk with `npm run sheet`, fix problems, write walk.test.ts, then sheets, report, showreel.

## Steps
- [x] Read AGENTS.md, task, SPEC, round 1 report; `npm ci` works
- [x] 1. Standing figure (Character.tsx, parts, hands, hair)
- [x] 2. Cast: Nora, Leo, Rosa from one rig (`character-cast` demo)
- [x] 3. Idle (rendered, looks fine): breathing, weight shift, hair lag (`character-idle`)
- [x] 4. Gestures: talk, point, hold + 4 hand poses + blend (`character-gestures`)
- [x] 5. Walk: side view, two-bone IK, planted feet (`character-walk`) + `walk.test.ts`
- [x] 6. Contact sheets saved as reports/agent-1/round-2/<demo>.jpg
- [x] 7. REPORT.md, clips, showreel.json, showreel.mp4
- [ ] 8. scripts/submit.sh

## Where things are
src/character/: math, proportions, gait, pose, shapes, hands, hair, Character, demos (all written; cast+idle checked by eye).
Still to check by eye: gestures and walk sheets; write walk.test.ts.

## Problems and errors
(none yet)

## Decisions
- Rig is built in "rig units" with body height always 860; world scale = BODY_HEIGHT[age]/860 * scale.
  Proportions (head size, leg length) differ per age in `proportions.ts`; the drawing code is shared.
- Walk cadence: stride time 22.5 frames at fast speeds (measured), slower cadence at low speeds so the
  stride length stays comfortable. Bob amplitude chosen by eye (not the 84/39 px of the reference).
