# Agent 1: make the drawn people act

Status: READY
Round: 7

Read `docs/PUPPET.md` first, and watch `reports/manager/round-6/clips/puppet-porch.mp4` (as a sheet of frames). It replaces the way of
working of the earlier rounds.

## Goal
Your folder is now `src/puppet/rig/`. The drawn Nora can walk, reach and put a hand on her heart, but this is a proof written by hand in
one demo. Turn it into a library of acting that a film script can call by name, for every person in the same way.

## Build, in this order. Save after each
1. **`acting.ts`**: `poseAt(keys, frame)`. A key has a frame, a move, and options (speed, strength, which hand). First moves: `stand`,
   `walk`, `stop`, `talk` (small open-hand gestures on stressed words), `reach`, `heart`, `point`, `shrug`, `armsCrossed`, `phone`, `wave`, `startled`.
   One move flows into the next from where the body is, also in the middle. Use the data and tests of `src/character/actions.ts`.
2. **Classic animation in every move** (`docs/ANIMATION.md`): a small move back before, a soft end, hand after elbow after shoulder, hair
   later still, weight on one hip while standing. Nobody is ever quite still, and nobody moves like a machine.
3. **The walk**: straighter knees on the standing leg, hips that sway, arms that hang loose; moods `normal`, `tired`, `angry`, `careful`. The planted
   foot must not slide (test it).
4. **Faults of the bending** in `skin.ts` and `Puppet.tsx`: notch at the far shoulder, crumpled elbow of the near arm in front of the chest, thin line at
   the neck. An option to draw the near forearm in front of or behind the body.
5. **Sit** on a chair or sofa, if time is left: bent legs in this view, foreshortened as far as it looks right.

## Acceptance
- [ ] `npm run check` and `npm test` pass; `puppet-porch` and `puppet-walk` look the same or better
- [ ] Demos `rig-moves` (all moves one after another with their names) and `rig-walk` (four moods)
- [ ] You looked at full-size frames of every demo, and list in `REPORT.md` what still looks wrong, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5). For `before` use `../../manager/round-6/clips/puppet-porch.mp4`,
      `puppet-walk.mp4` there, or your own clips of round 6
- [ ] `scripts/submit.sh` succeeds. **Submit after the first two items** (sessions end after about 25 minutes), then go on

