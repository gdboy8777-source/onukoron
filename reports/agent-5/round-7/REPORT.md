# Agent 5, round 7: hair engine with fine strands, hands with soft volume

## Summary
Items 1 (first part) and 3 (first part) of the task are done; the rest is **not done** and is listed below, unticked in `PROGRESS.md`. I wrote a small
hair engine (`src/hair/strands.tsx`): a hair style is data (where the strands flow, how many, which kind of stroke), and the renderer draws 64 fine
strands per side between the edges of every view, with a shine that runs across them and dark locks. Nora's bob, Sam's short hair and Rosa's grey hair
use it, in every view from the front to the back. Hands got soft volume (shade and light inside each finger), a narrower wrist and clearer nails.
Leo, Jess and Tyler still have the old hair; ponytail, bald, crowd and hats were not touched.

## What I delivered
- `src/hair/strands.tsx`: the engine. `StrandStyle` = `flow` (`fall`: strands follow the outer edge from the parting, `radial`: strands leave a crown point),
  `count`, `stroke` (`straight`, `wavy`, `curly`, `coily`), `wave`, `width`, `darkEvery`. `strandsOf` makes the paths, `Strands` draws them.
- `src/hair/drawnData.ts`, `drawnBlend.ts`, `drawn.tsx`: `DrawnStyle.strands` is new and optional; `Decor` draws the strands under the shine band and the cuts. `BOB`, `SAM_STYLE` and `ROSA_STYLE` have strand data.
  The round-6 outlines (the ring of 26 points per view) are kept: they give the silhouette, the curled ends and the blending of every turn.
- `src/hair/strands.test.ts`: same input gives same strands; the strands change by at most 4 units between frames; the largest step for a turn of 0.05 is 13.5 (bob), 12.3 (Sam), 11.9 (Rosa) units.
- `src/hands/Hand.tsx`: `volume()` (a crescent of shade on one side, a thin light stripe on the other, for palm, fingers and thumb), wrist narrower (the first two palm sections), nails drawn with a thin line and brighter, a soft thumb pad on the palm side. `Hand`, `HANDS`, `GRIP` and the origin at the wrist are unchanged.
- Pictures: `match-heads-{before,after}-40.jpg`, `face-hair-{before,after}-72.jpg`, `face-hair-{before,after}-sheet.jpg` (16 frames), `character-hands-{before,after}.jpg`.
- `clips/`, `before-clips/` (old state at the start of the round), `showreel.json`, `showreel.mp4`.

## Findings / design
- **Why it looks better** (measured on `match-heads` frame 40, compared with `study-face` frame 112): before, the bob was one flat colour with a few cuts; now the same silhouette is made of many thin strokes of 1.3 to 3 units, and the shine is a light band across them.
- **Same strands every frame** (measured by the test): the numbers of each strand come from its index; the ends follow the ring of the view, so they follow the turn. The only thing that depends on the frame is a ripple of the tips (at most 3 units, grows with `sway`).
- **Small heads** (estimated from `HEAD.md`, `outline > 6`): no strands are drawn; the clear shape of round 6 remains. I did not measure the 60 px case by eye in a film.
- **Time of 60 frames of `match-heads`** (measured, `npm run video -- match-heads x.mp4 0.5 0 59`, includes bundling): before 25.1 s, after 15.6 s. The two runs happened under different load (the first one while other renders ran), so the difference is **not** a real speed gain; the strands are not visibly slower.
- **Hands**: seen in `character-hands` (back, 45, thumb side, 135, palm). The volume helps most on the fingers and the thumb. Fingers still have the same lengths and the same bending as before.
- The old `face-hair` sheet showed old hair for Leo, Jess and Tyler: this is what remains.

## How I checked it
- `npx tsc --noEmit` passes. `npm test`: all test files ok (the new `strands.test.ts` runs through `npx tsx` and prints the numbers above; also run inside `npm test`).
- Looked at stills at full size after each change: `match-heads` 40, `face-hair` 0, `character-hands` 0, and the 16-frame sheet of `face-hair`.
- No old test had to be changed.

## Not done / known problems (worst first)
1. **Leo (curls), Jess (long wavy), Tyler (messy)** still use the old computed hair (item 4). The engine already has the `curly`, `coily` and `wavy` strokes; what is missing is the ring data (outline) for each view.
2. **Movement (item 2)**: no separate 2 to 4 frame lag of the tips with an overshoot. The head passes only `sway` (already lagged in `Character.tsx`). I added only the ripple.
3. **Hands (item 3)**: phone, mug and pinch poses not redrawn; no fingers of different bend inside one pose; the thin lines between touching fingers are still the same outline as everywhere. The hand-over of the remote at 0:14 of the reference was not studied this round.
4. Ponytail, bald, crowd (`face-crowd`) and hats (item 5) not done.
5. Nora: a small dark notch remains at the crown, where the strands of the two sides meet (front and back view). The old shine band is still a hard stripe over the strands.
6. Rosa's strands look like grey rays and are too regular; Sam's strands are grey on dark hair and a bit like scratches.

## Requests to manager
- If a lagged tip is wanted (item 2): `Head.tsx` would have to pass `sway` for the frame minus 3 as well (`swayLate`), so the hair can swing past. I cannot change `src/face`.

## Suggested next step
Ring data for Leo, Jess and Tyler (copy the style of `BOB` / `SAM_STYLE` in `drawnData.ts`), give them `strands` with `curly`/`wavy`; then phone, mug and pinch hands.
