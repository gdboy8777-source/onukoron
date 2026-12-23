# Progress: agent 1, round 2

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Write the rig files in `src/character/` (see "Where things are"), starting with math.ts, proportions.ts,
gait.ts, pose.ts, then the drawing parts, then Character.tsx and demos.

## Steps
- [x] Read AGENTS.md, task, SPEC, round 1 report; `npm ci` works
- [ ] 1. Standing figure (Character.tsx, parts, hands, hair)
- [ ] 2. Cast: Nora, Leo, Rosa from one rig (`character-cast` demo)
- [ ] 3. Idle: breathing, weight shift, hair lag (`character-idle`)
- [ ] 4. Gestures: talk, point, hold + 4 hand poses + blend (`character-gestures`)
- [ ] 5. Walk: side view, two-bone IK, planted feet (`character-walk`) + `walk.test.ts`
- [ ] 6. Contact sheets saved as reports/agent-1/round-2/<demo>.jpg
- [ ] 7. REPORT.md, clips, showreel.json, showreel.mp4
- [ ] 8. scripts/submit.sh

## Where things are
(nothing yet)

## Problems and errors
(none yet)

## Decisions
- Rig is built in "rig units" with body height always 860; world scale = BODY_HEIGHT[age]/860 * scale.
  Proportions (head size, leg length) differ per age in `proportions.ts`; the drawing code is shared.
- Walk cadence: stride time 22.5 frames at fast speeds (measured), slower cadence at low speeds so the
  stride length stays comfortable. Bob amplitude chosen by eye (not the 84/39 px of the reference).
