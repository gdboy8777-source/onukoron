# Progress: agent 5, round 8

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Steps 1-4 done and saved. Next: step 5 hats (src/hair/hat.tsx; copy needed helpers of ../face/geometry into src/hair/ first, step 7), then hands (step 6), then polish sideburns/bun.

## Steps
- [x] 1. Engine (`engine.tsx`) with a style as data; old `drawnData.ts` deleted
- [x] 2. Jess (long, wavy) and Rosa (grey, combed back, bun)  -> submit
- [x] 3. Sam, Tyler, Leo (and the boy): hairline, sideburns, short strokes, curls
- [x] 4. Side and back views of every style
- [ ] 5. Hats: only hair below the cap edge
- [ ] 6. Hands
- [ ] 7. No import of `../face/geometry` in `src/hair`
- [ ] Reports, clips, showreel

## Where things are
- `src/hair/engine.tsx` (engine) and `src/hair/styles.ts` (data): finished, used by `hair.tsx`.
- `reports/agent-5/round-8/`: REPORT.md, showreel.json, clips/ (first version).

## Problems and errors
(none yet)

## Decisions
- Project root of the sandbox is /app, the clone is /tmp/onukoron. Images are viewed by copying into /app/view.
- Engine name: `engine.tsx` (not `bob.tsx`): the bob becomes plain data in `styles.ts`.
