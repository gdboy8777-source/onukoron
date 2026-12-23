# Progress: agent 1, round 7

State: IN PROGRESS

## Next step
Item 3: legs and feet in `src/character/Character.tsx` (`legSt`, `shoeEl`, `LegFolds`, jeans details). Then item 4 (upper-body acting in `pose.ts`/`actions.ts`).
Run `npm run still -- cloth-close-front 30 work/c.png` and `cloth-front` to look. Before images: `git worktree add work/before origin/main`.

## Steps
- [x] 1. Nora neck to waist with volume (cloth.tsx, Character.tsx) - saved
- [x] 2. Other five via Outfit (materials: denim, flannel plaid, knit, fleece, blouse dots, jersey) - saved
- [x] Submit #1 prep: clips, showreel.json, REPORT.md, before/after pictures
- [ ] 3. Legs and feet
- [ ] 4. Upper-body acting
- [ ] 5. pocket pose, seated with phone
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
