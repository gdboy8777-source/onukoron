# Progress: agent 7, round 10

State: IN PROGRESS

## Next step
Step 1 blockers left: C-001 (third cup), C-004 (pipes), C-040 (car at kerb), C-044 (door / showFrom) + `check-film` error for showFrom inside a shot. Then save after pictures, reel, submit.

## Steps
- [x] C-003 / C-007 / C-062 lying body: `lie` pose rewritten (pose.ts), prop `blanket` (props.tsx, with `k` slide-down), expression `asleep`, first expression key at frame 0 no longer eases from neutral (expressions.ts). Used in basement, robot, vacuum-first-half wake scenes.
- [ ] C-001 third cup
- [ ] C-004 pipes
- [ ] C-040 car at kerb
- [ ] C-044, C-011 people appearing (showFrom) + check-film rule
- [ ] after/ pictures and FIXED.md rows for the above
- [ ] Step 2 hands, Step 3 sentences, Step 4 heads, Step 5/6 thursday/robot, Step 7 SKILL.md

## Where things are
- work/multi.mjs (not saved): bundles once, renders many frames. `node work/multi.mjs <film-id> <outdir> 0,120,300 0.5`
- work/joints.ts (not saved): prints joint positions of a lying person in stage px.

## Problems and errors
none yet

## Decisions
- Lying people stand at the normal floor line (y 960); `lie` puts the pelvis at seat-16 rig px. Nora's old y: 992 was removed.
- The blanket is a prop drawn in front (`front: true`), origin = pelvis x, mattress top y 804. Arms of a lying person are hidden under it.
- Token is only in the shell variable GH_TOKEN, the git remote has no token.
