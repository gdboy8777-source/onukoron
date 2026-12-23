# Agent 5: the whole cast, drawn

Status: READY
Round: 7

Read `docs/PUPPET.md` first, and watch `reports/manager/round-6/clips/puppet-porch.mp4` (as a sheet of frames). It replaces the way of
working of the earlier rounds.

## Goal
Your folder is now `src/puppet/people/`, and `scripts/trace.py` is yours. Nora exists. Bring the other five to life in the same quality, so that each can use every move
of Agent 1 without extra work.

## Build, in this order. Save after each
1. **Sam** from `docs/style/parts/sam-body-quarter.jpg`: trace file (layers with the same names as Nora's), joints, colours, head. The large head is `sam-head-quarter.jpg`;
   if it is not there, use the head of the body drawing. Paint over eyes, brows and mouth: Agent 2 draws them.
   Test him in the poses of `puppet-porch` and in the walk. The plaid shirt must not fall apart when the arm bends.
2. **Rosa, Tyler, Jess, Leo** the same way, and `index.ts` with `PUPPETS`. Right heights next to each other: Leo 1.28 m, Rosa 1.58, Jess 1.67, Nora 1.65, Tyler 1.78, Sam 1.80 (a field `metres`).
3. **Repair Nora**: whole stitch lines, clean neck and collar, no holes at the cuffs.
4. **Other clothes without a new drawing**: change colours in the palette, for each person two extra outfits (for example a night version, a work shirt, a police uniform for Sam).
5. **Hands**: fist, pointing, holding a phone or key, as traced or hand-drawn curves that take the place of the open hand. `Person` needs them as a list of extra layers.
6. **A guide** in your report: how to make a new person in ten steps, with the time each step took. Agent 4 puts it into `SKILL.md`.

## Acceptance
- [ ] `npm run check` and `npm test` pass; `puppet-porch` and `puppet-walk` look the same or better
- [ ] Demos `people-line-up` (all six side by side, at the right height), `people-walk` (each walks), `people-outfits`
- [ ] You looked at full-size frames of every demo, and list in `REPORT.md` what still looks wrong, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5). For `before` use `../../manager/round-6/clips/puppet-porch.mp4`,
      `puppet-walk.mp4` there, or your own clips of round 6
- [ ] `scripts/submit.sh` succeeds. **Submit after the first two items** (sessions end after about 25 minutes), then go on

