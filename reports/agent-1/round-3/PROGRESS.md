# Progress: agent 1, round 3

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Code for steps 1-7 is written (src/character/actions.ts is new). walk.test.ts passes (knee 167.5). Next: motion.test.ts, look at stills/sheets of all demos (shoulders, hands, character-actions), fix by eye, then report + showreel.

## Steps
- [x] 1. Walk: planted-leg knee >= 165 deg at heel strike and mid-stance; swing 110-130; hips raised; tune arms and bob
- [x] 2. No jumps: blend starts from the pose really on screen in the previous frame
- [x] 3. `actions` list (walk, stop, talk, turn); `actionsX()` export for camera; old props still work
- [x] 4. Shoulders: one continuous silhouette neck-sleeve
- [x] 5. Hands: tapered fingers, real thumb, side view relaxed hand, smaller Leo, lines for Rosa
- [x] 6. Talk gestures: no fists, no pointing default, hands within 60% arm reach of own body
- [x] 7. Remove face wrinkles (face draws them), keep neck lines, add contact shadow under each foot
- [ ] 8. Tests: walk.test.ts knee check (DONE); motion.test.ts pair-of-actions jump check (TODO)
- [x] 9. Demo `character-actions` added; keep other 4 demos
- [ ] 10. Stills at zoom 2 (arm down/forward/raised); contact sheet per demo in round folder
- [ ] 11. REPORT.md, clips/, showreel.json, showreel.mp4 (before from ../round-2/clips/)
- [ ] 12. scripts/save.sh then scripts/submit.sh

## Where things are
Work is in /tmp/onukoron (branch agent-1/round-3). Code: src/character/.

## Problems and errors
(none yet)

## Decisions
- Token is only in the GH_TOKEN shell variable; remote URL was reset to the plain https URL after cloning.
- Walk: hip height comes from a knee limit (167.5 deg) on both legs, so the stance leg is almost straight and the pelvis sinks only as the feet spread.
- Stops: the walk slows to the next moment when the standing foot is under the hip, then settles; the standing foot stays planted and the body centre shifts by half the foot spacing. `actions` after a walk start after the stop finishes.
- Turn round = a key with a different `facing`; takes 32 frames, mirrored in the middle in a symmetric pose.
- Hands in `talk` never reach more than 0.6 arm lengths sideways; no fists or pointing in talk.
- Shoulder joint lowered 28 rig units so the sleeve grows out of the shirt; shirt and sleeves share one outline.
- (steps ticked in 1-7 are written but still need visual checks)
