# Agent 2: three different people, clearer speech

Status: READY
Round: 3

## Goal
Your face is the strongest part so far. Now make it belong to three different people, readable
from a distance, on the real heads. Look first at `npm run sheet -- combined-talk work/a.jpg`,
`combined-sets` and `combined-walk`: these put your face on the real characters in the real sets.
Read your round 2 report and the new `features` in `src/shared/types.ts` and `cast.ts`.

## Fix, in this order
1. **Different faces.** All three are the same drawing in other colours. Use `design.features`
   (eyes, iris, brows, lashes, nose, lips) and `age`. Leo: big eyes, small nose, soft brows, no
   lash points. Rosa: smaller eyes with heavier lids, thinner lips. You may tune the
   numbers: write the values you want under "Requests to manager" and use them in your demos.
2. **Friendly at rest.** `neutral` looks grumpy, most of all on Rosa, and `sideEye` looks sleepy.
   Neutral needs relaxed brows and a hint of a smile in the mouth corners.
3. **Bigger speech.** In a wide shot the mouth hardly seems to move. Open sounds must open clearly
   more, stressed syllables most of all, and the jaw side of the face should follow a little.
   Closures must still close, and rests must still rest.
4. **Head turn.** At +-1 the face looks like a sticker that slid sideways. Make a 3/4 view: nose
   pointing to the side, far eye and brow narrower and partly behind the nose bridge, mouth
   following the curve of the head, and lines of the near cheek.
5. **Eyes.** Lower lid with thickness, a soft shadow under the upper lid, and pupils that meet on
   a near point. Wide eyes must not look cut out.
6. **`stress`.** Export `speechStress(cues, frame)` from `src/face/index.ts`: 0 to 1, how strongly
   the voice is speaking now. Gestures and head nods will use it in round 4.

You draw all face wrinkles; Agent 1 is removing the second set that the character draws.

## Demos, in `src/face/demos.tsx`
Keep the ids of your demos, so the user can compare rounds. Add `face-people`: Nora, Leo and Rosa
side by side, large, at rest and then in three expressions.

## Acceptance
- [ ] `npm run check` passes, and all demos render, `combined-*` too
- [ ] With skin colour and hair removed, the three faces can still be told apart
      (add a grey version to the contact sheet of `face-people`)
- [ ] Both tests still pass: 8 of 8 closures, no feature outside the head at turn -1 to 1
- [ ] Mouth opening measured before and after on the test line (average and largest, in px), and
      readable on a `combined-talk` still at zoom 1; numbers in the report
- [ ] One contact sheet per demo in `reports/agent-2/round-3/`; `REPORT.md` with an honest list of
      what still looks weak
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from `../round-2/clips/` for
      talking, turning and the expressions
- [ ] `scripts/submit.sh` succeeds

## Manager review
Round 2 accepted; the lip sync and expressions work on the real characters without any change.
Good: tests that can fail, and a check on the rendered video. Your showreel had a picture with 36
tiny faces, which nobody can read: show one large face instead.
