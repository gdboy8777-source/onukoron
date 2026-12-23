# Progress: agent 1, round 3

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Step 1: look at the baseline sheets (combined-talk, combined-sets, combined-walk), then fix the walk knees.

## Steps
- [ ] 1. Walk: planted-leg knee >= 165 deg at heel strike and mid-stance; swing 110-130; hips raised; tune arms and bob
- [ ] 2. No jumps: blend starts from the pose really on screen in the previous frame
- [ ] 3. `actions` list (walk, stop, talk, turn); `actionsX()` export for camera; old props still work
- [ ] 4. Shoulders: one continuous silhouette neck-sleeve
- [ ] 5. Hands: tapered fingers, real thumb, side view relaxed hand, smaller Leo, lines for Rosa
- [ ] 6. Talk gestures: no fists, no pointing default, hands within 60% arm reach of own body
- [ ] 7. Remove face wrinkles (face draws them), keep neck lines, add contact shadow under each foot
- [ ] 8. Tests: walk.test.ts knee check; motion.test.ts pair-of-actions jump check
- [ ] 9. Demo `character-actions` added; keep other 4 demos
- [ ] 10. Stills at zoom 2 (arm down/forward/raised); contact sheet per demo in round folder
- [ ] 11. REPORT.md, clips/, showreel.json, showreel.mp4 (before from ../round-2/clips/)
- [ ] 12. scripts/save.sh then scripts/submit.sh

## Where things are
Work is in /tmp/onukoron (branch agent-1/round-3). Code: src/character/.

## Problems and errors
(none yet)

## Decisions
- Token is only in the GH_TOKEN shell variable; remote URL was reset to the plain https URL after cloning.
