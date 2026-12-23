# Progress: agent 2, round 5

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Step 2 (face appeal in quarter view: jaw corner, cheekbone, shorter nose line, upper lid line, lashes as one shape, soft shadow under nose/lip, children without wrinkles) is NOT done.
Also: pass `light` in film-thursday (Agent 3's folder, ask manager), fan back-view hair from a whorl, check glasses at side/back view.

## Steps
- [x] 1. Hair that is hair (src/face/hair.tsx, locks, parting, uneven edge, sway); back view still looks like parallel curtains
- [ ] 2. Face appeal (quarter view shaping): not started
- [x] 3. Skin light: `Head` prop `light` (src/face/Head.tsx); not yet seen in film-thursday
- [x] 4. Feelings: gain 25%, counter-move, take, hold life, uneven fade out, blend, speed, laugh lean (src/face/expressions.ts, Head.tsx)
- [x] 5. Hats (src/face/hat.tsx), ponytail, bald; glasses seen on the crowd only
- [x] 6. makePerson (src/face/people.ts)
- [x] Demos: face-people, face-hair, face-crowd, face-feelings-15
- [x] REPORT.md for rounds 4 and 5, clips, showreel.json
- [x] showreel.mp4 rendered (50 s, 1.6 MB); submitted: see PR

## Where things are
- src/face/hair.tsx, hat.tsx, people.ts, expressions.ts, Head.tsx, demos.tsx: all finished and saved.
- reports/agent-2/round-5/: REPORT.md, showreel.json, clips/*.mp4 (scale 0.5).
- npm test: all 10 files ok (measured). npm run check: all demos ok (measured).

## Problems and errors
- Image viewer caches by file path: view a render under a new file name each time.

## Decisions
- ExpressionKey extras (`blend`, `speed`) live in `ExpressionKeyX` in expressions.ts because shared/types.ts is the manager's.
- Hats and hair are drawn on the same head solid (surface()), the hat dome is bigger than any hair volume.
- Submit early, then continue with step 2.
