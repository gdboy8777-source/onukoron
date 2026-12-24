# Progress: agent 5, round 8

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Engine `src/hair/engine.tsx` + data `src/hair/styles.ts` (one data object per hair style: front/side/back edges, strands). Then wire in `hair.tsx`.

## Steps
- [ ] 1. Engine (`engine.tsx`) with a style as data; old `drawnData.ts` deleted
- [ ] 2. Jess (long, wavy) and Rosa (grey, combed back, bun)  -> submit
- [ ] 3. Sam, Tyler, Leo (and the boy): hairline, sideburns, short strokes, curls
- [ ] 4. Side and back views of every style
- [ ] 5. Hats: only hair below the cap edge
- [ ] 6. Hands
- [ ] 7. No import of `../face/geometry` in `src/hair`
- [ ] Reports, clips, showreel

## Where things are
- `src/hair/bob.tsx`: the round-7 bob (to be replaced by `engine.tsx`).

## Problems and errors
(none yet)

## Decisions
- Project root of the sandbox is /app, the clone is /tmp/onukoron. Images are viewed by copying into /app/view.
- Engine name: `engine.tsx` (not `bob.tsx`): the bob becomes plain data in `styles.ts`.
