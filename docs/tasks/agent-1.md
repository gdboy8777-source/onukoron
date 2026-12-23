# Agent 1: build the character

Status: READY
Round: 2

## Goal
Build a reusable `Character` in `src/character/`: one rig that draws every character in
`src/shared/cast.ts` and moves naturally. Read `docs/SPEC.md`, your round 1 report, and
`CharacterProps` in `src/shared/types.ts`.

## Build
1. `Character.tsx`, exported from `src/character/index.ts`, implementing `CharacterProps`.
   - Feet at `(x, y)`; heights from `BODY_HEIGHT`; the head drawn in head space with `HEAD_PATH`.
   - Order: back hair, neck, far arm, body, head, `face`, front hair, near arm, `held`.
   - Three hair styles, three top patterns, wrinkle support, and limbs with real joints.
2. Actions: `stand`, `talk` (hand gestures), `point`, `hold` and `walk`. Blend for 8-12 frames
   when an action starts; no jumps.
3. At least four hand poses: relaxed, open palm, pointing, grip.
4. Walking: side view. Set leg angles from the foot position (two-bone IK), and take stride
   length from `speed`, so that feet stay planted.
5. Breathing, small weight shifts, and hair that follows the head 2-4 frames later.

Build in this order, saving after each: standing figure, cast, idle, gestures, walk.

## Demos, in `src/character/demos.tsx` (replace the starter)
`character-cast`, `character-idle`, `character-gestures`, `character-walk`. Use `PlaceholderFace`.

## Acceptance
- [ ] `npm run check` passes, and all four demos render
- [ ] Nora, Leo and Rosa come from one rig; only their design data differs
- [ ] A test (`src/character/walk.test.ts`, run with `npx tsx`) shows that a planted foot moves
      less than 2 px on the stage during contact, at two speeds and two scales
- [ ] No gaps at the joints and no part popping, checked on `npm run sheet` images of each demo
- [ ] In `character-idle`, no two frames 15 frames apart look identical
- [ ] Hands read clearly as hands at zoom 2
- [ ] One contact sheet per demo saved as `reports/agent-1/round-2/<demo>.jpg`
- [ ] `REPORT.md` has a short usage example and an honest list of what still looks weak
- [ ] `clips/` and `showreel.mp4` made for the user (AGENTS.md, section 5). If your session is
      running out, submit without it and say so; the manager will make it
- [ ] `scripts/submit.sh` succeeds

## Manager review
None yet for round 2. Round 1 accepted. The walk timing was confirmed; the 84/39 px bob was
not, so choose a bob that looks right. Your limb angles were estimates: tune them by eye.
