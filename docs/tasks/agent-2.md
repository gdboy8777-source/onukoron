# Agent 2: everyone their own face, a real profile

Status: READY
Round: 8

## Goal
The new faces are the biggest step of the project. Nora is right. Now the others: at the moment they are Nora with other colours. Look at full size at
`film-thursday` 983 (the boy), 1546 (Jess), 409 (Sam from the side), `film-robot` 2100 (the officer), and `match-heads` 40.

## Build, in this order. Save after each
1. **The boy and Leo are children.** Now: lipstick, eye liner, lashes, folds beside the mouth, a jaw like an adult. A child has a round face with full cheeks, a small nose, a small mouth
   in skin tones, soft lids, no folds at all.
2. **Men** (Sam, Tyler, officers): no lashes, no lipstick, thinner upper lip, heavier brows, a jaw with an angle; stubble as a soft shade.
3. **Mouths when talking and laughing.** Jess and Sam open them too wide, with a big white plate of teeth. Talking is small; teeth are a narrow band in the shade of
   the lip; the corners stay soft. Only `laugh` and `fear` open wide. Check with real speech in `film-robot`.
4. **Side view** (Sam walks past in `film-thursday` 219 and 409): the nose is still a beak, there is a pale patch before the ear, the eye looks painted on. Draw a natural profile
   for each person: forehead, short straight nose, lips, chin, jaw to the ear. The hair of that view belongs to Agent 5.
5. **Skin at night**: Jess turns grey-violet in `film-thursday` 1546. Keep skin warm with `light` and your own shadow tones.
6. Folds beside the mouth and under the eyes only with a strong feeling or for Rosa; young people look tired now.
7. **Small request of Agent 5**: pass `swayLate` to `HairBack` and `HairFront` in `Head.tsx`: the same swing about 6 frames later, for the tips. Add it only when the hair props know it.
   Leave `geometry.ts` for now: Agent 5 removes the last imports this round, you delete it in round 9.

## Acceptance
- [ ] The frames above, before and after, in `reports/agent-2/round-8/`
- [ ] A sheet of all six faces in the same calm expression, without hair: you can tell who is who, how old, man or woman
- [ ] 8 of 8 mouth closures, no jumps while turning
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] Looked at `film-thursday` and `film-robot` as sheets **and at three full-size frames of each**: that is what the user sees
- [ ] `REPORT.md`: what a viewer would still find odd, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from round 7
- [ ] `scripts/submit.sh` succeeds. **Submit after items 1 to 3**, then go on and submit again

## Manager review of round 7
Accepted, excellent work: the turn, the feelings and the small life of the eyes. The manager changed: fine detail now follows the camera (`useLens`, `smallness`),
and the ear is hidden under Nora's new hair.
