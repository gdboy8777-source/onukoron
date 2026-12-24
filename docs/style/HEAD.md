# Model sheet of the heads

Agent 2 draws skull, ears and face, Agent 5 hair and hats, in the same round. **This sheet is their contract.** The model is
our own code: `src/check/study.tsx` (demo `study-face`), drawn with numbers only. The older sheet was measured on
AI-generated pictures and is gone; the curves made from it are to be **redrawn**, not adjusted.

Units are head space: x = 0 is the axis of the neck, y down, **chin at y = 190**. Every point has a **depth** z towards the
viewer. `turned([x, y, z], turn)` in `src/shared/solid.ts` gives the place after a turn; seen from the side, the depth is the x.

## Nora

| What | Front (x, y) | Depth |
|---|---|---|
| Face outline | (0, -190) (84, -160) (116, -80) (119, 0) (113, 66) (92, 126) (52, 174) (0, 192), mirrored | 40, 20, 5, 0, 5, 20, 50, 70 |
| Brow, middle | (±57, -46) | 86 |
| Eye, centre | (±56, 4), half width 37, open height 50 | 82 |
| Bridge of the nose, tip of the nose | (0, -8), (0, 57) | 92, 128 |
| Middle of the mouth | (0, 124), half width 38 to 51 | 100 |
| Parting | (-38, -186) | 60 |
| Edge of the hair along the face | right (2, -150) (56, -112) (98, -62) (119, 5) (124, 80) (121, 150) (92, 206); left (-60, -152) (-84, -112) (-106, -62) (-121, 5) (-126, 80) (-123, 150) (-94, 206) | 78, 78, 58, 34, 20, 16, 30 |
| Outer edge of the hair | (38, -224) (116, -196) (170, -128) (197, -34) (212, 62) (212, 150) (158, 226), left almost the same | 8, 0, -10, -16, -16, -10, 6 |
| Ear, where it is seen | (±120, 0 to 70) | -10 |
| Back of the skull, back of the hair | | -150, -190 |
| Neck at y 200 | ±57 | front edge 40, back edge -75 |

The other five have the same eye line, chin line and depths, and each an own shape: Sam wide jaw, Jess long narrow face, Tyler
young and lean, Leo round with bigger eyes, Rosa softer cheeks. Their design is yours; it comes from nobody's picture.

## The turn

1. `turn` stays in steps of 45 degrees, but a person in the quarter view (turn 1) **shows** the face only `QUARTER` = 0.6 of a step round.
   Face and hair both call `viewTurn(turn)` for turns from -1 to 1 and then `turned`. Both eyes are whole, the nose never leaves the face.
2. The side view (2) and the back (4) are drawings of their own, from the depths above. From 1 to 2 blend the
   two drawings; it happens in a few frames, during a blink.
3. Eyes lead: the direction of a look is shown first by the pupils, then by the head.

## Fit

1. The skull stays inside the hair: under hair at least 10 units inside its outer edge.
2. Hair is drawn from its own two edges per side (along the face, outside) and does not use the skull.
3. The interface stays: `HairBack`, `HairFront`, `Hat` with their props. Exports of `src/face/geometry.ts` that other folders use stay until the
   new hair is merged. `Head.tsx` (Agent 2) decides the order of the layers.
4. **Small heads:** use `smallness(outline, useLens()) > 6` (`src/shared/lens.ts`): it means a head less than about 130 px high **on the screen**, with the zoom of the camera counted in. Then leave out
   strands, pores, lashes and weave: nobody sees them and they cost time.
5. Each agent sees the other one's **old** part all round. That looks wrong; do not repair it. Judge your part on the grid of `match-heads`.
