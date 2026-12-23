# Progress: agent 2, round 7

State: IN PROGRESS

## Next step
Look again at the side view (eye a little thin) and the turn at about 1.5 (flat cheek); fit the new hair (agent 5) on `modelOf(design).ring/profile/back` once merged.

## Steps
- [x] 1. Nora, turn -1..1: new face in `Head` / `Face` (`src/face/model.ts`, `eyes.tsx`, `parts.tsx`, `Face.tsx`, `Head.tsx`)
- [x] 2. Side view (2) and back (4), blend 1 -> 2 (`viewOf`), sheet of `face-spin` looked at
- [x] 3. The other five people: own shapes from `design.skull/features/age/figure`; `makePerson` works (test)
- [x] 4. Feelings: asymmetric brows, crooked mouth, soft folds; sheet `face-feelings-pair`
- [x] 5. Small life: eye jumps, swallow, breath before speech (`state.ts`)
- [x] Clips, showreel.json, REPORT.md, before/after images
- [ ] Polish: side view eye, cheek at turn 1.5, neck meets chin

## Where things are
- `src/face/model.ts` numbers and the turn; `eyes.tsx` eye+brow; `parts.tsx` nose, mouth, ear, beard, glasses, folds; `Face.tsx` features; `Head.tsx` skull, shading, light, layers.
- `geometry.ts`, `eye.tsx`, `mouthView.tsx`, `outline.test.tsx`: OLD, kept only because `src/hair` imports geometry.ts.

## Problems and errors
- Far eye was cut at the quarter view: fixed with an elliptical face edge + `eyeFit`.
- Outline jumped at turn 0 for negative turns (point order): fixed by reversing the order when mirrored.

## Decisions
- Kept `faceStateAt` and all expression/mouth numbers: the new renderer maps them, so lip-sync tests stay valid.
- Kept `geometry.ts` (hair needs it). The hair is the old one on purpose (HEAD.md, Fit).
- Skin shade/light colours are calculated from `design.skin` (mix with dark/light), not taken from `skinShade`.
