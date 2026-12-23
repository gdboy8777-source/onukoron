# Progress: agent 1, round 6

State: IN PROGRESS

## Next step
Item 1 (silhouette) in `src/character/Character.tsx`, `proportions.ts`: thinner arms, round shoulder cap, shorter jacket,
no yellow band, no striped cuffs, real boots. Then item 2 (two-tone shade). Render `match-front` frames 0/20/40 after each.

## Steps
- [ ] 1. Silhouette (shoulder cap, arm length/width, jacket hem, neck, boots)
- [ ] 2. Two-tone shade instead of gradients (trunk, sleeves, arms, legs, neck)
- [ ] 3. Clothes detail (collar, cuffs, no yellow band, pocket flaps)
- [ ] 4. Standing (less sway, hands never behind hip, `pocket` rest)
- [ ] 5. Seated on the phone (`held`, `heldFar`)
- [ ] Landmark table, before/after stills, REPORT.md, clips, showreel, submit

## Where things are
- `work/prof.py` (not uploaded): width profile of a target or our render.
- Measured (target-nora-front.jpg, 730 px tall = 100%): chin 19%, shoulder line 22.7%, waist 42.6%, jacket hem 47.4%, crotch 52%,
  knee 70.7%, wrist 48.8%, fingertip 60%, boot top 86.5%. Shoulders incl. sleeves 27%.

## Problems and errors
- match-front: our figure is ~100 px left of the target in the overlay; the demo uses box.x=671 (manager file, not edited).

## Decisions
- Arms are too long vs target (wrist at 55% instead of 49%): shorten upper/fore arm in `proportions.ts`.
