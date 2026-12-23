# Progress: agent 1, round 4

State: SUBMITTED (finished and merged by the manager; the session ended before the pull request)

The next session knows only what is written here. Update this file before every save.

## Next step
Clips are rendering via work/vids.sh (work/vid.log). Then: sheets into this folder (views, outfits, acting, combined-walk), `npm run reel -- reports/agent-1/round-4`, check size < 5 MB, save, `bash scripts/submit.sh 1 "..."`. REPORT.md and showreel.json are written.

OLD NEXT STEP (done): Steps 1-3 saved (see below). Next: demo `character-acting` + tests for stops/turns/knock/reach (new file `src/character/stop.test.ts`), then path drawings, REPORT.md, clips, showreel.

## Steps
- [x] 1. Four real views (front, quarter, side, back): torso, neck, hips, arms, legs, shoes
- [x] 2. Clothes from `Outfit` (tee, long sleeve, hoodie, sweater, blouse; flannel, denim, cardigan; jeans, chinos, leggings, joggers, shorts; sneakers, boots, flats)
- [x] 3. Walk: step ~0.38 of height, 1.7-2.1 steps/s, counter-rotation, moods (normal, tired, angry, careful)
- [x] 4. Start, stop, turn through quarter/front, feet apart after a stop
- [x] 5. ANIMATION.md rules in actions; talk with stress, 6+ gestures, weight shift
- [x] 6. New actions: knock, reach
- [x] 7. Demos: character-views, character-outfits, character-acting
- [x] 8. Tests (planted foot, not crossed after stop, max 40 px/frame), path drawings (hand + head)
- [ ] 9. Sheets, clips, showreel.mp4, submit (REPORT.md + showreel.json done)

## Where things are
- `src/character/geometry.ts`: cross-section silhouettes, limbs with form (done)
- `src/character/Character.tsx`: whole new body + all outfits (done, first version; weak spots in REPORT)
- `src/character/pose.ts`: yaw/views, talk with stress (9 gestures), knock, reach, moods in walk (done)
- `src/character/actions.ts`: views per segment, turns through front, mood (done; tests not yet written for turns)
- `src/character/moods.ts`, `gait.ts`: step ~0.38 of height (done)
- `src/character/demos.tsx`: character-views, character-outfits added; character-acting TODO

## Problems and errors
- Tools: file tools see only /home/user/sandbox; repo is in /tmp/onukoron (symlinked as `onukoron/` in the sandbox). Machine has 2 CPUs, 2 GB RAM: renders are slow.

## Decisions
- Body silhouettes come from elliptical cross-sections rotated by a yaw angle (not by squeezing the front view); one yaw value drives torso, hips, shoulders, feet.
- Default view for standing/talking is `quarter`; walking is `side`; `ActionKey.view` overrides it.
- `mood` for walks is an optional field in my own props (`RigProps`, `ActionKey4` in `src/character/`); the manager can move it to shared.
