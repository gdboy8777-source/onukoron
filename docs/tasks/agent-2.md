# Agent 2: hair, warmth and strong feelings

Status: READY
Round: 5

## Goal
Noses are straight and every view is a real head: the two things the user complained about are solved. Now the
heads need appeal. In films the hair looks like a **bathing cap**, faces are a little stiff, and feelings are too small
to read at phone size. Look first at `reports/agent-3/round-4/clips/film-thursday.mp4`, then at
`docs/style/target-face.jpg` and `target-look.jpg` in full size.

The manager merged your round 4 and fixed the ears (their outline did not shrink with the head, so they became
brown spots in wide shots: always check at small size too). New in `src/shared/types.ts`: hair `ponytail` and
`bald`, and `hat` (`policeCap`, `baseballCap`, `beanie`). The hair names have stand-ins in `hair.tsx`.

## Build, in this order. Save after each

1. **Hair that is hair.** For all six styles, all views:
   - no straight edge across the forehead: a hairline with a parting, locks that start at the parting and fall to
     the side, some skin visible between them, a few loose strands;
   - an uneven lower edge made of locks, volume above the skull, near the face hair overlaps the cheek;
   - shine as short curved shapes that follow the locks. **Remove the straight band** round the head;
   - Nora's bob like the target: side parting, soft, inward ends. Jess: long waves over the shoulders.
     Sam: short with texture and sideburns that fade into the beard. Rosa: soft bun with loose strands.
   - It moves: tips are later than roots.
2. **Face appeal.** Quarter view: the far eye sits too close to the edge, the nose line is long, the jaw is a tube.
   Shape cheekbone, jaw corner and chin; a shorter nose line; upper lid as a clear dark line, lower lid soft;
   lashes as one shape, not single hairs. A soft shadow under the hair, the nose and the lower lip, and on one cheek.
   Children have no wrinkles or cheek folds, a small nose and a softer jaw.
3. **Skin in light.** At night Jess turns grey (`film-thursday`, frame 1840). Give `Head` an optional
   `light` (`{ side: "left" | "right", color, strength }`): a warm edge and a warm cheek on that side. Agent 3 passes it.
4. **Feelings, bigger and in time.** At intensity 1 each of the 15 expressions can be named from a 150 px high head.
   Use `docs/ANIMATION.md`: a blink or small counter-move before, mouth, brows and lids not together, a strong hold,
   small life in the hold, an uneven fade out. `laugh`: eyes close, head goes back, jaw follows a rhythm.
   `cry`: a tear runs. Shock has a **take**: down, up, hold. Allow `blend` of two (smile with sad eyes), and
   `quick` or `slow` changes.
5. **Hats** and **hair `ponytail`, `bald`**; `glasses` checked in all views.
6. **More people from data.** Write `makePerson({ seed, age, figure, skin, hair ... })` that returns a good-looking,
   different `CharacterDesign`, with an outfit. A director needs neighbours, teachers, police officers.

If you run out of time, 1-4 done well beat all six done badly.

## Demos, in `src/face/demos.tsx`
Keep the ids. Bring back `face-people`. Add `face-hair` (all styles, turning) and `face-crowd` (12 people from
`makePerson`).

## Acceptance
- [ ] `npm run check` and `npm test` pass; you looked at `film-thursday` and `combined-*`
- [ ] Hair before and after at full size, six people, front, quarter, side, back; nobody seems to wear a cap
- [ ] A sheet of 15 expressions with heads 150 px high; written: which can be named, which not
- [ ] 8 of 8 closures still hold in front, quarter and side view
- [ ] Nora's close-up beside `docs/style/target-face.jpg`; what still looks odd is written, the worst is fixed
- [ ] Sheets in `reports/agent-2/round-5/`; `REPORT.md` for rounds 4 **and** 5 with how to use `Head`
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from `../round-4/clips/`
- [ ] `scripts/submit.sh` succeeds. **Submit early**: render clips with scale 0.5, then the reel, then extras

## Manager review of round 4
Accepted. Building the head as a solid was the right idea: turning is smooth and the profile is true. The session
ended before the report, sheets, clips and pull request; the manager made the reel. Do not leave the report to the end.
