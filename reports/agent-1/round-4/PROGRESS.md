# Progress: agent 1, round 4

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Step 1: new body drawing `src/character/body.tsx` (real silhouettes from cross-sections, yaw 0..180), then wire it into `Character.tsx`.

## Steps
- [ ] 1. Four real views (front, quarter, side, back): torso, neck, hips, arms, legs, shoes
- [ ] 2. Clothes from `Outfit` (tee, long sleeve, hoodie, sweater, blouse; flannel, denim, cardigan; jeans, chinos, leggings, joggers, shorts; sneakers, boots, flats)
- [ ] 3. Walk: step ~0.38 of height, 1.7-2.1 steps/s, counter-rotation, moods (normal, tired, angry, careful)
- [ ] 4. Start, stop, turn through quarter/front, feet apart after a stop
- [ ] 5. ANIMATION.md rules in actions; talk with stress, 6+ gestures, weight shift
- [ ] 6. New actions: knock, reach
- [ ] 7. Demos: character-views, character-outfits, character-acting
- [ ] 8. Tests (planted foot, not crossed after stop, max 40 px/frame), path drawings (hand + head)
- [ ] 9. Sheets, REPORT.md, clips, showreel.json, showreel.mp4, submit

## Where things are
(file or folder: what it holds, and whether it is finished or half done)

## Problems and errors
- Tools: file tools see only /home/user/sandbox; repo is in /tmp/onukoron (symlinked as `onukoron/` in the sandbox). Machine has 2 CPUs, 2 GB RAM: renders are slow.

## Decisions
- Body silhouettes come from elliptical cross-sections rotated by a yaw angle (not by squeezing the front view); one yaw value drives torso, hips, shoulders, feet.
- Default view for standing/talking is `quarter`; walking is `side`; `ActionKey.view` overrides it.
- `mood` for walks is an optional field in my own props (`RigProps`, `ActionKey4` in `src/character/`); the manager can move it to shared.
