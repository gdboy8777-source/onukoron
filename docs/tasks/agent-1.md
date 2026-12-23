# Agent 1: turn, sit, follow the voice, and two new people

Status: READY
Round: 4

## Goal
Your bodies now walk and move well. Remove the last faults that a viewer sees at once, then make
the character useful for many stories. Look first at `npm run sheet -- film-cake work/a.jpg`,
`character-actions` and `combined-talk`. Read the new notes in `src/shared/types.ts`, `cast.ts`
and `HEAD_TURN` in `head.ts`.

## Fix, in this order
1. **Crossed legs.** After a stop Nora stands with crossed legs until she turns
   (`character-actions`, frames 219-568). Use one more small step, or another foot, so that every
   stop ends with the feet apart, left foot on the left. This holds for both directions.
2. **Head turn.** The face turns, but the head stays a ball, so it looks like a mask. Shape the
   outline with `turn`: flatter on the far side, a clear cheek, chin towards the turn (`HEAD_TURN`).
   Hair moves too: less on the far side, more behind; the far ear disappears, the near ear moves in.
3. **Turning round.** Now the picture is mirrored in one frame. Go through a real side view, with
   small steps of the feet.
4. **Sleeve.** The near sleeve still has an outline on the shirt (`character-zoom`; Leo and Rosa
   too). Your report said this was solved. Only the outside of the shoulder may have a line.
5. **Hands while walking.** They are held open in front of the body. Relaxed fingers, thumb forward,
   palm towards the leg, a smaller swing.

## New
6. **`stress`.** If the prop is given, `talk` follows the voice: a beat of the hand and a small nod
   (2-4 degrees) on strong syllables, rest in the pauses. Without it, keep the present behaviour.
7. **`sit`.** Sit down, sit, talk while sitting (`sit` keeps the legs; the arms may use `stress`),
   stand up. Feet stay on the floor; `seat` gives the height.
8. **Sam and Mia** (`cast.ts`): the hair styles `short` and `ponytail`; a wider, straighter body for
   Sam. The ponytail follows the head 2-4 frames later. No `if (id === ...)`: only data and age.
   You may ask for new data fields under "Requests to manager".

Do 1-5 first and save; they matter most. Not now: running, hands that touch another person.

## Demos, in `src/character/demos.tsx`
Keep the ids. Add `character-people` (all five of `PEOPLE`, front and turned) and `character-sit`
(sit down, talk, stand up; Nora and Leo on simple blocks).

## Acceptance
- [ ] `npm run check` and `npm test` pass; you looked at `combined-*` and `film-cake`
- [ ] A test: after a stop, in both directions, the feet are not crossed, for three characters and
      20 or more stop frames; the limit of 40 px per frame still holds, also for `sit` and turning
- [ ] Head turn sheet: -1, -0.5, 0, 0.5, 1 for all five people, with the **real face** from
      `combined-*`; no feature leaves the outline
- [ ] Sleeve checked on stills at zoom 2 for Nora, Leo and Rosa, arm down, forward and raised
- [ ] One contact sheet per demo in `reports/agent-1/round-4/`; `REPORT.md` with usage of `sit` and
      `stress`, and an honest list of what still looks weak
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from `../round-3/clips/`
- [ ] `scripts/submit.sh` succeeds

## Manager review
Round 3 accepted. Checked and confirmed: knee 167 degrees, planted feet still, largest move 35 px.
The upright walk and the new hands are a big step. But the crossed legs were on your own contact
sheet and not in the report. After each sheet write down what a viewer would find odd.
