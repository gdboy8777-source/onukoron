# Agent 2: a head that matches the picture

Status: READY
Round: 6

## Goal
This is the most important task of the round: viewers look at faces. Our head is a long block with a flat top, thin lines
for hair, and small features far apart. The target is a round skull with a clear jaw and hair in a few big soft
shapes. **One aim: match the picture.** No new features.

First look at `npm run still -- match-face 0 work/f1.png`: the target and our head in the same pose and size. Frame 20
lays one over the other, frame 40 is ours alone. Also `match-front`, `match-back`, `match-sam`. Targets:
all of `docs/style/`: Nora quarter (`target-face.jpg`), front, back, profile (`target-side-view.jpg`), Sam, and Rosa for age
and strong fear. They are our own pictures: measure and trace them, as an animator does with a model sheet.

## How to work
Two rounds with a computed solid did not give appeal. You may throw it away for the drawing: **design the views by
hand** and let the computer only blend them. For each head and hair style draw front, quarter, side and back as closed
curves with the **same number of points in the same order**, traced from the target, and interpolate between them for every
turn. Features (eyes, nose, mouth) get their place and width per view in the same way.
Write a table of landmarks first (share of the head height): top of the skull, hairline, brow, eye, nose base, mouth,
chin, jaw corner, ear, widest point; width of the skull and the jaw; eye size and distance. Target, and ours.

## Build, in this order. Save after each
1. **Nora's head shape**, all views: round skull with volume at the back, cheek, jaw corner, small chin; the
   head must not be a tube. Neck slim, it leans forward in quarter and side view.
2. **Nora's hair**: 6 to 9 **big** clumps with one outline, side parting, volume above the skull, ends that curl inwards.
   One darker flat shape for shadow and one light shape for shine. No parallel lines, no stripes, no hair net. The back view too.
3. **Nora's face**: larger eyes with a thick upper lid line, iris with a highlight, brows as tapered shapes, the short
   nose line of the target with a small shadow, lips as shapes. Hard-edged two-tone shadow under the hair, nose, jaw.
   No soft gradients, no wrinkle strokes on young faces.
4. **The other five**, in this order: Sam (short textured hair with a natural hairline, never a bowl cut or cap),
   Rosa (loose bun with loose strands, big eyes), Jess, Tyler, Leo. Then the crowd of `makePerson`, and hats that sit
   on the head with the right size.
5. **Feelings on the new face**: fear as strong as `target-rosa.jpg`, sadness as in `target-face.jpg`. All 15.
6. Rosa's eyes look closed when she is neutral: open them.

The head must still turn, talk and blink as now: 8 of 8 mouth closures, no jumps while turning.

## Acceptance
- [ ] `npm run check` and `npm test` pass; you looked at `film-robot`, `film-thursday` and `combined-*`
- [ ] `match-face`, `match-front`, `match-back`, `match-sam`: frames 0 and 20, before and after, in `reports/agent-2/round-6/`
- [ ] The landmark table: target, before, after. Every after-value within 4% of the head height
- [ ] `face-spin` as a sheet of 16 frames: every in-between view is a good drawing, not only the four key views
- [ ] All heads 60 px high: the hair is still a clear shape
- [ ] `REPORT.md`: what still differs from the target, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5): begin with target / before / after of `match-face`
- [ ] `scripts/submit.sh` succeeds. **Submit after Nora is finished** (items 1 to 3), then go on and submit again

## Manager review of round 5
Accepted: hats, light, `makePerson`, stronger feelings, all usable in films. But the item that mattered most, hair and face
appeal, is not reached: beside the target the hair still reads as a cap with stripes and the head as a block.
Your report said so honestly. Do only that this time.
