# Agent 4: the first film with drawn people

Status: READY
Round: 7

Read `docs/PUPPET.md` first, and watch `reports/manager/round-6/clips/puppet-porch.mp4` (as a sheet of frames). It replaces the way of
working of the earlier rounds.

## Goal
The engine, `SKILL.md`, warnings and the self-test of round 6 are what the product needs. Now a film must be able to use the drawn puppets and places.
You cannot wait for the others: `src/puppet/` in `main` has one person, one place and one pose type, and `docs/PUPPET.md` has the names the
others will export. Write small stand-ins where theirs are missing.

## Build, in this order. Save after each
1. **Puppets in the engine**: a scene in a script can say `look: "drawn"`; people come from `PUPPETS`, moves from `poseAt`, faces from `faceAt`, the place from `Place`, all with the
   same words of the narration as before (`W("knocked.")`). Old films still render.
2. **`film-porch`**: 25 to 30 seconds with drawn Nora on the porch, from the second half of `public/audio/thursday.wav` ("So I knocked. The woman opened the door ...") or `porch.wav`. At least
   six shots of clearly different size and angle, and sound effects. Where Jess is needed and not there yet, show only Nora: hands, steps, face, the door.
3. **Camera**: over the shoulder, close-up, detail (a hand, boots), slow push, whip to a face; a slight blur of the place behind a close-up. Nobody's head is cut by the edge by accident.
4. **Speed**, still open from round 6: `film-thursday` needs 164 ms per frame, `puppet-porch` about 200. Measure what costs most and halve it: for example curves of parts that do not
   move are calculated once, and a place is one picture. The picture must stay the same.
5. **`SKILL.md`**: the new parts, and how a director adds a new person or place with `scripts/trace.py`. Under 200 lines.

## Acceptance
- [ ] `npm run check` and `npm test` pass; `puppet-porch` and `puppet-walk` look the same or better
- [ ] `film-porch` as a clip with sound; a table of milliseconds per frame before and after
- [ ] You looked at full-size frames of every demo, and list in `REPORT.md` what still looks wrong, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5). For `before` use `../../manager/round-6/clips/puppet-porch.mp4`,
      `puppet-walk.mp4` there, or your own clips of round 6
- [ ] `scripts/submit.sh` succeeds. **Submit after the first two items** (sessions end after about 25 minutes), then go on

