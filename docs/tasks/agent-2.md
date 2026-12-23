# Agent 2: a better side view, more feelings, two new faces

Status: READY
Round: 4

## Goal
The three faces are now three people, and speech is easy to see. Make the 3/4 view as good as the
front view, because the film uses it all the time. Then give stories more feelings. Look first at
`npm run sheet -- film-cake work/a.jpg` and `combined-talk`. Read the new notes in
`src/shared/types.ts`, `cast.ts` and `HEAD_TURN` in `head.ts`.

## Fix, in this order
1. **3/4 view.** The nose becomes a long straight line down the middle, and the far eye and brow are
   cut off by a hard vertical edge. Draw a short nose with a tip and a nostril, and let the
   far eye be narrower without a visible cut. Agent 1 is now shaping the head: at turn 1 the far
   edge is at x = 176 at eye height (`HEAD_TURN`). Keep a margin of 8 px inside it.
2. **Small turns.** The film mostly uses 0.3 to 0.6. Check these as carefully as 1.
3. **Yawns.** The loudest vowels look like yawns (`film-cake`, frames 589, 720 and 762). Make them
   wider and less tall, with upper teeth, and let the brows and cheeks take part. Average opening
   on the test line stays above 28 px.
4. **Cheerful Rosa.** Her eyes nearly vanish when she laughs or turns. Keep the iris visible in
   `smile` and `delight` at medium strength.

## New
5. **Four expressions**: `sad`, `laugh`, `think`, `sleepy`. The manager put stand-ins in
   `expressions.ts`; replace them. `laugh` moves (eyes, cheeks, a rhythm of the jaw), `sad` has a
   lower lip that may tremble, `think` looks up to a side, `sleepy` has slow, heavy blinks.
6. **Beard and glasses** (`beard`, `glasses` in the design), turning with the face. The mouth must
   stay readable in a beard; glasses must not hide the look of the eyes. They work on anyone.
7. **`speechStress` from the sound, if you can.** Now it is guessed from mouth shapes. A script may
   write loudness into the cues folder data (`public/audio/` is the manager's: put a proposal and
   sample file in your report folder). Optional; the present signature must keep working.

Do 1-4 first and save; they matter most.

## Demos, in `src/face/demos.tsx`
Keep the ids. Add `face-feelings` (the four new expressions, large, each for 2 seconds) and
`face-cast` (all five of `PEOPLE`, talking and turning).

## Acceptance
- [ ] `npm run check` and `npm test` pass; you looked at `combined-*` and `film-cake`
- [ ] Turn sheet: 0, 0.3, 0.45, 0.6, 1 in both directions for five people at large size, before and
      after next to each other
- [ ] Tests still pass: 8 of 8 closures; no feature outside the outline, now also outside
      `HEAD_TURN` minus 8 px at turn 1; both also for Sam's beard and glasses
- [ ] The new expressions can be named without a caption: write for each what makes it readable
- [ ] One contact sheet per demo in `reports/agent-2/round-4/`; `REPORT.md` with an honest list of
      what still looks weak
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from `../round-3/clips/`
- [ ] `scripts/submit.sh` succeeds

## Manager review
Round 3 accepted; the best result of the round. The faces can be told apart also in grey, mouth
opening went from 18.7 to 34.4 px, and your list of weak points was exact. Your wishes for Leo and
Rosa are in `cast.ts` now, and Agent 1 has the task to turn the head.
