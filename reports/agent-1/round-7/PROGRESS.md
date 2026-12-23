# Progress: agent 1, round 7

State: IN PROGRESS

## Next step
Item 4: new upper-body actions in `pose.ts`/`actions.ts` (need new Action names in shared/types.ts from the manager; until then add them as extra keys in `ActionKeyX`). Improve the `pocket` pose so the hands go into the pockets.
Run `npm run still -- cloth-close-front 30 work/c.png` and `cloth-front` to look. Before images: `git worktree add work/before origin/main`.

## Steps
- [x] 1. Nora neck to waist with volume (cloth.tsx, Character.tsx) - saved
- [x] 2. Other five via Outfit (materials: denim, flannel plaid, knit, fleece, blouse dots, jersey) - saved
- [x] Submit #1 prep: clips, showreel.json, REPORT.md, before/after pictures
- [x] 3. Legs and feet (first version saved)
- [ ] 4. Upper-body acting (blocked: new Action names needed from manager)
- [~] 5. pocket pose done as a first version; seated with phone not done
- [ ] Submit #2

## Where things are
- `src/character/cloth.tsx`: new, finished for round 7 part 1.
- `src/character/Character.tsx`: garment(), sleeveEl(), arm(), torsoFolds(), collar flaps changed.
- `src/character/demos.tsx`: demos cloth-front, cloth-quarter, cloth-close-*.
- `reports/agent-1/round-7/`: REPORT.md, showreel.json, clips/, comparison jpgs.

## Problems and errors
- `read_file`/images: view renders from `work/` by copying to a path the viewer can read. (session detail only)

## Decisions
- Gradients are stacked low-opacity strokes along the limb edges, no blur filter.
- Texture and stitching are off when the person is under 450 px high.
- The old hard shade (`shadeR`) was removed; the new gradient replaces it.
