# Progress: agent 1, round 8

State: IN PROGRESS

## Next step
Make clips + REPORT + showreel, submit. Then step 4 (new actions in pose.ts paramsFor), step 5 (phone).

## Steps
- [x] 1. Neck: shorter (`NECK_DROP` per age in proportions.ts), flared base, jaw shadow, two faint muscles, no band (Character.tsx)
- [x] 2. Shoulders: trunk slope runs on to the arm (SECS in Character.tsx); the garment's top edge is the neckline curve (outline(..., ring)); clean U neckline, no hook. Small corner on the far shoulder in quarter view may remain.
- [x] 3. Calm resting hands: standing down/onArm/pocket, seated lap/onArm/thighs; seated rest "pocket" = hand on the table (calmArms in pose.ts). Different order and timing per person.
- [ ] 4. New actions: handOnChest, handToMouth, handOver, leanIn, turnAway
- [ ] 5. Phone held against ear
- [ ] 6. (optional) hips, knees in front view
- [x] Demo `waist-up` (+ `-front`, `-side`, `-seated`) in src/character/waistup.tsx
- [ ] Demo of the five new actions
- [ ] Before/after frames, REPORT.md, clips, showreel, submit

## Where things are
- src/character/Character.tsx: neck, neckline, shoulders. src/character/proportions.ts: NECK_DROP. src/character/geometry.ts: outline() takes an optional neckline ring.
- work/before-*.png are the round 7 frames (not saved; re-render from main if needed).
- `npm test` passes (checked after step 2).

## Problems and errors
- Tools can read only /app, repo is in /tmp/onukoron (symlink /app/onu).

## Decisions
- Neck drop: adult 12, child 44, elder 18 rig units. The child head is bigger so needs more.
- No tests changed.
