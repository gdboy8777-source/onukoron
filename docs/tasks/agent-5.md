# Agent 5: hair and hands with volume

Status: READY
Round: 7

## Goal
Compare `npm run still -- study-face 112 work/s.png` with `npm run still -- match-heads 40 work/h.png`. The hair of the study
(`src/check/study.tsx`, our own code) is made of two edges per side and about 80 fine strands between them, with a shine and a few dark locks. That
is **the new hair**. Our old hair was measured on pictures the user rejected: replace it, do not adjust it. Read `docs/style/HEAD.md` first.

## Build, in this order. Save after each
1. **A small hair engine** in `src/hair/`: a style is data (edges with depth for the front, own edges for side and back, number of strands, wave, colours),
   drawn with `viewTurn`, `turned`, `mix` and `between` from `src/shared`. Then **Nora's bob** in all views, as good as the study or better: ends that curl in
   softly instead of being cut straight, no gap between hair and neck.
2. **Movement**: tips follow the head 2 to 4 frames later and swing past (`sway`); the strands stay the same from frame to frame, no flicker.
3. **Hands**, seen in every second shot: soft volume, fingers of different length that bend a little, nails, a clear thumb, thin lines only where fingers
   touch, a wrist narrower than the hand. First `relaxed`, open, pointing, holding a phone, holding a mug, pinch. Look at how the reference draws the
   hand-over of the remote at 0:14 and the hand on the lap. `Hand`, `HANDS`, `GRIP` and the origin at the wrist stay.
4. **The other five**: Sam (short, textured, natural hairline and sideburns), Rosa (grey bun, loose strands), Jess (long, wavy), Tyler, Leo (curls: many
   small curved strokes along the edge). Every kind of hair has its own stroke: straight, wavy, curly, very curly.
5. Ponytail, bald, the crowd (`face-crowd`), and hats that sit on the hair.

The face in your renders is the old one and will not fit. That is expected (`HEAD.md`, Fit).

## Acceptance
- [ ] `match-heads` frame 40 and `face-hair`, before and after, in `reports/agent-5/round-7/`
- [ ] `face-hair` as a sheet of 16 frames: every in-between view is a good drawing
- [ ] `character-hands` before and after, and hands in a medium shot of a film
- [ ] Heads 60 px high: the hair is a clear shape, without strands. Time of 60 frames of `match-heads`, before and after
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] `REPORT.md`: what is still weaker than `study-face`, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from round 5 or 6
- [ ] `scripts/submit.sh` succeeds. **Submit after items 1 to 3**, then go on and submit again

## Manager review of round 6
Accepted. The new outline of the bob was a real step away from the striped cap. Hands were not started, so they come early this time.
