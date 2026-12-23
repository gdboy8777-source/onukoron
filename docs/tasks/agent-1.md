# Agent 1: acting

Status: READY
Round: 5

## Goal
The bodies are real people now, from every side. But they stand like shop dummies: straight, arms down,
shoulders like balloons. This round they **act**. The feeling of a scene must be clear from the silhouette alone.
Look first at `reports/agent-3/round-4/clips/film-thursday.mp4` and `npm run sheet -- film-thursday work/a.jpg`,
then at `docs/style/target-look.jpg`. Your parts are used by Agent 3's film `film-robot`
(`public/audio/robot.txt`: read it).

The manager merged your round 4 and moved `mood` to `ActionKey`. New names in `src/shared/types.ts`:
`sit`, `lie`, `phone`, `crossArms`, `coverFace`, `laugh`, `shrug`, and clothes `uniform`, `pajamas`, `slippers`.
Unknown actions now fall back to standing; the clothes have stand-ins in `Character.tsx`.

## Build, in this order. Save after each

1. **New hands.** The weakest part: big claws. Draw a hand from palm, thumb and four tapering fingers, about
   75% of the face height, in at least eight poses (relaxed, open, point, grip, fist, pinch, flat on something,
   holding a phone), from palm, back and side. A relaxed hand hangs with the back or thumb side to the front.
   While walking the palm never faces up. `held` things sit **in** the grip.
2. **Shoulders, neck, collar.** Sleeves start as balloons above the shoulder: let the shoulder slope from the neck and
   the sleeve hang from it. The neck is a short column under the jaw with a shadow, wider at the base; collars go
   round it with no gap and no loose ring. Add real folds where cloth is pulled (armpit, elbow, waist, knee), and a
   hem that swings a little later.
3. **Posture.** Standing is never straight: weight on one leg, hips and shoulders tilt against each other, a line of
   action, unequal arms (one bent, a thumb in a pocket, a hand on the other arm). Give six resting poses, chosen by
   person and feeling: `proud`, `shy`, `sad`, `tense`, `relaxed`, `tired` (optional field; ask to move it to shared).
4. **`sit` and `lie`.** On a chair, a sofa, the edge of a bed; sit down, talk and gesture while sitting, stand up;
   lie in bed and **sit up suddenly**. In quarter and side view. `seat` gives the height.
5. **Acting**, each with anticipation, a strong pose, a hold and a settle: `phone` (pick up, listen, whisper with
   a hand at the mouth), `crossArms`, `coverFace`, `laugh` (shaking shoulders, bent forward, holding the belly),
   `shrug`. Then, if there is time: walking towards us and away, a hug by two people.
6. **Clothes**: `uniform` (police officer: dark shirt, badge without text, belt), `pajamas`, `slippers`.

If you run out of time, 1-4 done well beat all six done badly.

## Demos, in `src/character/demos.tsx`
Keep the ids. Add `character-hands`, `character-sit`, `character-feelings` (six people, each a different feeling, faces
hidden: can you still tell it?).

## Acceptance
- [ ] `npm run check` and `npm test` pass; you looked at `film-thursday` and `combined-*`
- [ ] Full-size stills: every hand pose; neck and shoulders of all six people in four views; what still looks odd is
      written down, the worst is fixed
- [ ] `character-feelings` as black silhouettes in one picture; write which feeling a stranger would name
- [ ] Tests from round 4 still pass, now also for the new actions: at most 40 px per frame, feet on the floor,
      hips on the seat
- [ ] Sheets in `reports/agent-1/round-5/`; `REPORT.md` with how to use each action, and an honest list
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from `../round-4/clips/`
- [ ] `scripts/submit.sh` succeeds. **Submit early**: render clips with scale 0.5, then the reel, then extras

## Manager review of round 4
Accepted, a very big step: four true views, real clothes, a calm walk, exact measurements and an honest report.
The session ended before the clips and the pull request; the manager made them.
