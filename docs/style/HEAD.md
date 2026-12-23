# Model sheet of the heads

Two agents draw one head in the same round: Agent 2 skull, ears and face, Agent 5 hair and hats. **This sheet is
their contract**: if both follow it, the parts fit without talking. The picture is `model-sheet-heads.jpg` (targets
with a grid); `model-sheet-heads-round-5.jpg` is our own drawing on the same grid. The demo is `match-heads`:
frame 0 targets, 20 target over ours, 40 ours.

Units are head space (`src/shared/head.ts`): x = 0 is the axis of the neck, y down, **chin at y = 190**. For turns to the left
mirror x. Read from the grid by the manager, accurate to about 5 units. If the grid and a number disagree, the grid wins.

## Nora

| What | Front (0) | Quarter (1) | Side (2) | Back (4) |
|---|---|---|---|---|
| Top of the hair | y -210 | y -210 | y -213 | y -208 |
| Hairline at the parting | (10, -122) | (99, -137) | (127, -120) | |
| Brow, y | -28 | -45 (sad) | -47 | |
| Eye centre | (±58, 8) | near (62, -7), far (140, 0) | (97, 2) | |
| Tip of the nose | (0, 65) | (150, 59) | (179, 61) | |
| Middle of the mouth | (0, 117) | (105, 120) | (150, 122) | |
| Chin | (0, 190) | (87, 190) | front of the chin (137, 184) | |
| Edge of the face at the cheek | ±108 at y 50 | far edge 157 at y 0 | forehead 142 at y -40 | |
| Jaw | ±85 at y 120 | corner (-54, 86) | under the jaw (103, 193) | |
| Ear | x 105 to 137, y 0 to 80 | x -121 to -62, y -22 to 78 | x -93 to -38, y -15 to 65 | hidden |
| Hair, edge at y -100 | -160 / 150 | | back -225 | ±141 |
| Hair, widest | -220 / 205 at y 110 | -250 at y 110; far side 191 at y -50 | back -290 at y 110; front lock 180 at y -80 | ±209 at y 100 |
| Hair, ends | y 215 | y 230 | y 235 | y 198 |
| Neck at y 200 | ±62 | -75 / 45 | front 39 | under the hair |

What it says about round 5: our face is 164 wide at the cheek and 135 at the jaw (target 108 and 85), so the head
looks like a block. Our hair is widest at the top and narrow at the ends; the target is the other way round.

## Sam (turn 1) and Rosa (turn -1)

| What | Sam | Rosa |
|---|---|---|
| Top of the hair | y -232 (tufts) | y -210; bun: centre (130, -186), radius 75 |
| Hairline | y -118 | (-81, -112) |
| Eyes | (20, -5), (108, -5) | (-118, 20), (-20, 20), wide open |
| Tip of the nose | (99, 47) | (-81, 78) |
| Mouth | (54, 104) | (-56, 130) |
| Chin | (87, 185) | (-62, 190) |
| Edge of the face | 136 at y 40 | -145 at y 0 |
| Ear | x -138 to -75, y -15 to 70 | behind the phone |
| Hair at the back | -156 at y -110, nape ends at y 85 | |

Jess, Tyler and Leo have no picture: keep the same quality and give each an own shape (Leo is a child: rounder, bigger eyes).

## Rules for the fit

1. The skull stays **inside** the hair: under hair its outline is at least 10 units inside the hair edge in the table, top at y -190.
2. The hair covers everything above the hairline, and is drawn in head space from its **own curves**, not from the skull.
3. Ears: for the bob, long hair, bun and short hair the ear is seen **in front of** the hair (tucked behind the ear), except from the back.
   `Head.tsx` (Agent 2) decides the order of the layers.
4. The interface stays: `HairBack`, `HairFront`, `Hat` with their props; in `src/face/geometry.ts` the exports `clamp`, `smooth`, `monotone`,
   `shapeFrom`, `silhouettePoints`, `outlinePath`, `skullOf`, `surface` and the types stay, because the old hair still uses them.
5. Each agent sees the other one's **old** part all round. That looks wrong; do not repair it. Judge your part on the grid.
