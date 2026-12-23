# Agent 2, rounds 4 and 5: real heads, real hair, readable feelings

## Summary
Round 4 built the head as a solid that turns smoothly (front, quarter, side, back). Round 5 gives it appeal: hair made of locks
with a parting and an uneven lower edge instead of a cap, warm light on skin, stronger feelings with timing, hats, a ponytail and a
bald head, and `makePerson` to make new people from a seed.

## What I delivered
### Round 4 (written by the manager from the code; confirmed here)
- `src/face/geometry.ts`: the head as a solid, a silhouette for every turn -4..4.
- `Head.tsx`, `Face.tsx`, `eye.tsx`, `mouthView.tsx`: features, profile mouth. Seven new feelings. Demos `face-views`, `face-spin`, `face-feelings`.

### Round 5
- `src/face/hair.tsx` (rewritten): every style is a cap of **locks**. Each lock starts at the parting (front) or at the crown (back), falls to its
  own tip, is drawn as a tapering strip on the head solid, and has a short shine that follows it. The lower edge is the lock tips, with skin
  between them. A fringe falls over one temple, the parting is a thin line of skin, a soft shadow of the hair lies on the forehead, a few loose
  strands leave the outline. The straight band of shine is gone. Tips swing later than roots (`sway`, from `hairAngle` plus a little idle life).
  Styles: `short`, `messy`, `curlyShort`, `bun`, `ponytail` (new), `bald` (new), `bob`, `long`.
- `src/face/hat.tsx` (new): `policeCap` (flat wide top, band, badge, short visor), `baseballCap` (six panels, button, visor), `beanie` (ribs, cuff, pom).
  A visor in front of the face is drawn over it, a visor behind is drawn behind the head.
- `src/face/Head.tsx`: new optional `light` and the laugh lean (see below); passes `sway` to the hair.
- `src/face/expressions.ts`: strength, counter-move, take, hold life, uneven fade out, `blend`, `speed` (see below).
- `src/face/people.ts` (new): `makePerson`.
- Demos in `src/face/demos.tsx`: `face-people` (back), `face-hair`, `face-crowd`, `face-feelings-15`. Old ids are kept.

## How to use `Head`
```tsx
<Character design={NORA} frame={f} x={..} y={..}
  head={(slot) => (
    <Head {...slot}
      expressions={keys}            // ExpressionKey[]; see below
      cues={cues} cuesStartFrame={0} // lip sync
      listening                      // small reactions when not talking
      gaze={{ x: 0.3, y: 0 }}
      light={{ side: "left", color: "#ffb35a", strength: 0.7 }} />  // lamp or window on the viewer's left
  )} />
```
- `design.hat = { kind: "policeCap" | "baseballCap" | "beanie", color, shade }`, `design.hairStyle` any of the eight styles, `design.glasses`, `design.beard`.
- **`light`** gives a warm edge and a warm cheek on that side. Use it at night, passing the colour of the lamp. Strength 0..1 (0.5 is clearly visible).
- **Feelings**: `{ frame, expression, intensity }`. At intensity 1 every feeling goes 25% past the drawn values. Extra fields (type `ExpressionKeyX`
  in `expressions.ts`): `blend: { expression, amount, part: "eyes" | "mouth" | "all" }` (a smile with sad eyes is
  `{ expression: "smile", blend: { expression: "sad", amount: 0.8, part: "eyes" } }`) and `speed: "quick" | "slow"`.
  Since `ExpressionKey` is in `shared/types.ts`, pass a variable typed `ExpressionKeyX[]` (a literal in the prop would complain about the extra fields).
- **People**: `makePerson({ seed: 7, age: "elder", figure: "masculine", role: "police" })` returns a `CharacterDesign` with outfit, hair, hat or glasses.
  The same input gives the same person. `skin` and `hairColor` are 0..1; `override` replaces anything.
  `role`: `everyday`, `teacher`, `police`, `neighbor`, `cook`.

## Findings / design
- Hair (measured on `face-hair`, frames 15, 60, 105, 150, 195): front, quarter, side, back show locks and a parting for all six people; nobody looks like a swim cap any more.
  Back view of Jess and Nora still looks like straight curtains (estimated: locks fall in parallel; a real head would fan from a whorl).
- Feelings at 150 px head height (`face-feelings-15`, frame 60, measured by eye, intensity 1):
  **can be named**: neutral, surprise, delight, worry, anger, shout, sideEye, fear, disgust, laugh, cry (tear visible), smile (small but readable);
  **weaker**: sad, suspicious, think (they were raised late in the round: more brow tilt, narrower lids, stronger gaze; check on the new clip).
- Shock has a take: brows and eyes go down for 6 frames, up past the goal for 16, then hold. Strong feelings start with a lid counter-move (8 frames).
  Brows, lids and mouth start at different times (mouth 0, brow 2, lid 4 frames) and let go in another order (mouth 1, brow 5, lid 8).
  Laugh: eyes squeezed, jaw follows `sin(frame * 0.62)`, head leans back about 3 degrees and rocks.
- Skin light: the grey look of fair skin at night is addressed by `light`; Agent 3 has to pass it in `film-thursday` (not done by me, outside my folders).

## How I checked it
- `npx tsc --noEmit`, renders of `face-views`, `face-hair` (5 poses), `face-crowd`, `face-feelings-15`, which I opened at full size.
- `npm run check` and `npm test`: see the end of PROGRESS.md for the result.

## Not done / known problems
- Face appeal (step 2) only partly: hair shadow on forehead, children get no wrinkles (existing), but I did **not** reshape the quarter-view jaw, far-eye
  distance or nose line, and the lid and lash drawing is unchanged. Nora's close-up does not yet match `target-face.jpg`.
- Not checked: `film-thursday` frame 1840 with `light`; glasses in all views were looked at on the crowd only (front and quarter).
- Beards on makePerson people with glasses look odd at quarter view (beard shape is from round 4).
- `ExpressionKey` extras should move into `shared/types.ts`.

## Requests to manager
- Add `blend` and `speed` to `ExpressionKey` in `src/shared/types.ts` (see `ExpressionKeyX`).
- Agent 3: pass `light` to `Head` at night and next to windows or lamps.

## Suggested next step
Reshape the quarter-view face (jaw corner, cheekbone, nose length, lid line) as in step 2 of the task; fan the back hair from a whorl.
