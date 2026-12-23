# Agent 5, round 6: hair drawn by hand to match the picture

## Summary
Nora's bob, Sam's short hair and Rosa's bun-and-strands are now drawn by hand as closed curves on the grid of
`docs/style/model-sheet-heads.jpg`, four key views each (front, quarter, side, back), blended for every turn from -4 to 4.
Beside the target the bob now reads as a few big soft shapes (wide at y 110, ends curling in, one dark and one light flat
shape, a few big cuts) instead of a striped cap. Items 1 and 2 are done, item 3 is a first version. Hands (item 4) and the
rest of item 5 (Jess, Tyler, Leo, ponytail, hats) are **not done**; those styles still use the old computed hair.

## What I delivered
- `src/hair/drawnData.ts`: all hand-drawn numbers (26-point rings, 15-point hairlines, shine, shade, cuts) for `BOB`, `SAM_STYLE`, `ROSA_STYLE`.
- `src/hair/drawnBlend.ts`: `blendView(style, turn)`; the picture for any turn. Negative turns are mirrored with the roles of the points swapped; +0 and -0 give the same picture.
- `src/hair/drawn.tsx`: renderer. `DrawnBack` = whole mass behind the skull; `DrawnFront` = the part over the skull (above the hairline, from behind everything), a flat shadow of the fringe on the forehead, and `Bun`.
- `src/hair/hair.tsx`: `HairBack` / `HairFront` hand over to the drawn style first (names and props unchanged: `design`, `ow`, `turn`, `sway`). `Hat` untouched.
- `src/hair/drawn.test.ts`: equal point counts in every view; no jumps over turn -4..4; +0 = -0; back view mirrored.
- `src/hair/demos.tsx`: `face-hair` heads drawn at 0.56 so the wide bob is not cut off (same id).
- `match-heads-before-{0,20,40}.jpg` and `match-heads-after-{0,20,40}.jpg`; `measure.ts`; `clips/`; `showreel.json`, `showreel.mp4`.

## Findings / design
Hair numbers (units of `docs/style/HEAD.md`). Target = table. Before = **estimated** from `model-sheet-heads-round-5.jpg`. After = **measured** by `measure.ts` on the key-view outlines.

| Nora | What | Target | Before (est.) | After (measured) |
|---|---|---|---|---|
| Front | top | -210 | -210 | -210 |
| Front | edge at y -100 (L/R) | -160 / 150 | -185 / 185 | -152 / 148 |
| Front | widest (L/R) | -220 / 205 at y 110 | -190 / 190 at y -50 | -219 / 209 |
| Front | ends | 215 | 190 | 219 |
| Quarter | widest near side | -250 at y 110 | -205 | -252 |
| Quarter | far side at y -50 | 191 | 190 | 190 |
| Quarter | ends | 230 | 190 | 238 |
| Side | back at y -100 | -225 | -205 | -226 |
| Side | widest back | -290 at y 110 | -230 | -292 |
| Side | front lock | 180 at y -80 | 175 | 182 at y -85 |
| Side | ends | 235 | 190 | 240 |
| Back | top / edge at y -100 | -208 / ±141 | -195 / ±175 | -208 / ±138 |
| Back | widest / ends | ±209 at y 100 / 198 | ±185 / 185 | ±209 / 205 |

Every after-value is within 10 units of the target (largest: quarter ends +8, side ends +5, front edge at y -100 -8).
- **Two layers.** The skull is drawn between them, so the hair has a back mass (the whole outline) and a front piece (everything above a hairline line, plus the whole mass from behind). The hairline is clipped to the skull so it never draws a line over hair.
- **No jumps.** Largest outline step is 17.7 units per 0.05 of turn (measured, `drawn.test.ts`); the flat shadow keeps its side while the turn passes 0, so the light flips left/right at the front (shadow only).
- **Movement.** `sway` (from `Head.tsx`: the lagged head angle `hairAngle` × 2.4 + a slow idle swing) shifts the hair by a weight that grows with height: zero above y -60, full at the ends; `swing` per style (bob 1, Sam 0.5, Rosa 0.9). The lag itself already comes from `Character.tsx` (`lag.headAngle`); I did not add a second one. Estimated; I did not render a head-shake film to check frame by frame.
- Looked at: `match-heads` frames 0/20/40, `face-hair` frames 72, 311 and the 16-frame sheet, `film-thursday` (bob on the policewoman, Rosa's bun), `combined-*` and `film-robot` in `npm run check` (all pass).

## How I checked it
- `npm run check`: all demos render. `npm test`: all 13 test files ok, including the new `src/hair/drawn.test.ts`.
- `npx tsx reports/agent-5/round-6/measure.ts` for the table.
- Looked at the stills at full size after each change (overlay at frame 20 for bob).

## Not done / known problems (worst first)
1. **Hands (item 4) not started**: `character-hands` is unchanged, so no before/after.
2. **Jess (`long`), Tyler (`messy`), Leo (`curlyShort`), ponytail, bald, crowd and hats (item 5)** still use the old computed hair. Not checked at 60 px.
3. Sam: the tufts are too plain and the top is a bit flat; there is no target picture for his front and back, so those two views are guesses. Rosa: the two loose curls are only longer tips; the bun is a plain circle with three flat shapes.
4. The old, wide skull sticks out: skin shows at the top corners of the front and back views and left of the ear in the quarter view. That is Agent 2's change this round; the hair already stays 10+ units outside the table's skull.
5. In the back view the ears are drawn over the hair (`Head.tsx`, Agent 2).
6. The shine band and the cuts are the same kind of shape on every view; the target has a few more small shine spots.

## Requests to manager
- None needed. Optionally `Head.tsx` could pass `frame` to the hair if a second, separate lag is wanted.

## Suggested next step
Hands first (relaxed hand, wrist narrower, thumb, two tones, then phone / mug / pinch), then draw Jess, Tyler and Leo in `drawnData.ts` the same way: 4 views with equal point counts, `DrawnStyle`, one line in `DRAWN`.
