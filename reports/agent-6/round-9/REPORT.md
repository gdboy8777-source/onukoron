# Agent 6, the critic, round 9: audit of "The Third Cup", "Thursday" and "Grandma and the robot"

> **Note of the manager, 2026-12-24.** The session of the critic ended before the pictures, the reel and the second loop. I marked every finding, looked at each picture,
> and rendered `clips/film-robot.mp4`. Removed, because the picture does not show it: C-014 (Nora does look at Jess), C-041 (the cushions lie on the sofa). Corrected in
> time, box or text: C-011, C-012, C-025 to C-028, C-043 to C-045, C-048, C-049, C-060, C-061, C-063, C-067, C-068. Added: C-074, C-075.
> C-044 and C-011 have a cause the report does not name: `Film.tsx` lets people **fade in** in full view. The numbers below are those of the critic;
> `FINDINGS.md` has the corrected list. Decision: one agent repairs ([tasks/agent-7.md](../../../docs/tasks/agent-7.md)).

All times are seconds in the film. Robot frame numbers are at 60 fps (3290 frames = 54.8 s).
Finding ids (C-xxx) are explained in `FINDINGS.md`, the marked pictures are in `marked/`, every shot is in `SHOTS.md`.

## 1. Verdict

A stranger would **not** watch any of the three films to the end without laughing at the wrong moment. The rooms, the light and the
streets are close to a professional level, but the people are stiff dolls who do not hold, touch or do anything the voice says:
Nora floats flat in the air above her bed (0 to 6 s), a cup slides across a table with nobody touching it (54 s), the keys hang below an
open palm (7 s), the pipes stand loose in a hallway (48 s), and a slipper is held in front of a grandmother's face (18 s).
The first stop would be second 2 of "The Third Cup" (floating woman); in "Thursday" second 4 (he "drives", but he walks);
in "Grandma and the robot" second 14 (floating again).

## 2. Scores (0 to 10, 10 = the reference channel; 5 = a good student film)

| Area | Score | Worst finding |
|---|---|---|
| Story | 3 | C-040 (he "parked", the film shows him walking) |
| Logic (what is said is what is seen) | 2 | C-001 (the cup moves by itself) |
| Acting | 3 | C-020 (a statue in the rain), C-043 |
| Movement | 2 | C-007 (floating body), C-047 (a knock that never touches) |
| Drawing of people | 4 | C-015 (bare forehead wedge), C-073 (no chin), C-012 |
| Hands | 2 | C-005 (key), C-046 (a pile of flat hands), C-019 |
| Places and light | 5 | C-004 (loose pipes), C-024 (a kitchen of another style) |
| Camera and editing | 3 | C-006 (the same huge blurred car behind the same face, many times) |
| Sound and sync (judged on pictures and word times only) | 4 | C-025, C-045 |
| Appeal | 4 | Good sets and coats; stiff, unreadable acting |

I did not round up. The reference has shaded faces, a hand on every held object and one clear action in every shot; ours has none of the three
in most shots.

## 3. Root causes (51 findings, 7 causes)

Counts by `origin`: part 25, directing 19, between-parts 4, engine 3 (the rest is in `FINDINGS.md`).

| # | Root cause | Findings | One repair that removes most |
|---|---|---|---|
| R1 | **Nobody really holds or does anything.** Held props are stuck to a point near the hand; there is no grip and there are no "give / pour / push / knock / open" actions, so things move by themselves. | C-001 C-002 C-005 C-019 C-027 C-046 C-047 C-048 C-064 C-071 C-072 | A grip system: fingers closed around a handle, the prop anchored at the palm; then five real actions (push-cup, hand-over, knock, key-in-lock, open-door) in which the hand touches the object in the picture. |
| R2 | **The script picks pictures that do not show the sentence.** The film is built from a few sets and a few close-ups, so "parked a car" becomes a walk and "noises in the pipes" becomes loose pipes in a hall. | C-004 C-011 C-022 C-023 C-024 C-040 C-044 C-050 C-060 C-061 C-063 C-065 C-066 C-068 C-070 | A per-shot rule in the script check: for every sentence the shot list names the **thing in the sentence** and **who does it**. A film that fails this check does not render. |
| R3 | **One broken pose, used in three films: "lie".** The body is drawn slanted above the bed and one hand has no arm. | C-003 C-007 C-062 | Repair `lie` once: back on the mattress, blanket up to the chest, head in the pillow, then `sit-up`. |
| R4 | **Faces, hair and neck: parts never looked at at full size.** The parting leaves a skin wedge, drops lie on faces, the jaw disappears when laughing, the boy has a thin neck. | C-012 C-013 C-015 C-021 C-043 C-049 C-073 | One pass over the hair and head parts in `Character.tsx` with full-size stills of every character at every expression. |
| R5 | **Props are rough shapes.** The mirror is an empty rounded rectangle, the phone a glowing block, the robot's sweater a gold saucer. | C-008 C-009 C-010 C-016 C-017 C-041 C-067 | Redraw these 7 props in `props.tsx` at close-up size and test each beside a hand for size. |
| R6 | **Camera and rhythm: one close-up repeated.** The same face in front of the same blurred car, the same hand gesture, the last shot a repeated face. | C-006 C-020 C-023 C-028 C-069 | Shot-variety rule: the same picture never twice within 20 s; put the action (hand, cup, object) in between. |
| R7 | **Engine: mouth cues and focus.** One mouth shape is held in the middle of a word; a blurred companion becomes a smear. | C-021 C-025 C-045 | Smooth the cues (no shape longer than 0.2 s inside a word); do not blur a person who matters. |

The repair that removes most findings is **R2** (15); the one that removes most *laughs* is **R1** (11).

## 4. Plan

### Before anything new is built
1. **R3, lie pose** (C-003 C-007 C-062). `src/character/actions.ts` "lie". Depends on nothing. Done when a still at 2.0 s and at 15.2 s shows a back that touches the mattress.
2. **R2 quick part**: re-cut the shots that say the wrong thing: C-040 (a parked car and a car door, or cut the word), C-004 (a real wall pipe on a wall), C-011 (show her getting in), C-060, C-063, C-044. Files: `src/film/scripts/*.ts`. Done when a stranger says the noun of the sentence at each of those shots.
3. **R1 for the three most seen things**: the cup (C-001), the key (C-005), the door knock and opening (C-044 C-047). Files: `src/character/actions.ts`, `src/film/props.tsx`.

### Largest gain
4. R1 complete: a grip for every held prop (C-019 C-027 C-046 C-048 C-064 C-071 C-072).
5. R4 faces and hair: C-015 on all five characters, C-073, C-012, C-013, one person, full-size stills.
6. R6 acting: breathing, weight shifts and gaze for every standing person (C-020 C-050 C-069).

### The rest
7. R5 props, R7 cue smoothing, shot variety, and the closing shots of each film (C-023 C-068).

## 5. One agent or five?

From the `origin` counts: **part 25** (the drawing or animation of one thing), **directing 19** (the script), **between-parts 4**, **engine 3**.
The directing and between-parts problems (23 of 51) can only be repaired by somebody who reads the voice, the script and the picture
together: one person for the shots of all three films. The **part** problems are separate pieces with a clear test each and can go side by side.

- **One agent from start to end (the same one for all three films):** R2 (shot choice: the same rules in all films), R1 (the grip and the five actions: hand shapes and prop anchors must fit each other), and the final look at every shot at full size. The user's suspicion is right: unevenness comes from several agents each choosing their own look (three different hairlines for Jess, Nora and the woman; two different robots; three clocks).
- **Five agents side by side, only after the rules of steps 1 to 3 are fixed:** (a) poses: lie, sit up, walk; (b) hair and head, each character; (c) props redrawn; (d) mouth cues and focus (engine); (e) sets: kitchen, car, wall pipe. Each has a test by eye and a folder of its own.
- **After each side-by-side step, one agent** (the critic) looks at every shot again, because 4 problems are parts that are good alone and wrong together (e.g. C-002: two cups on the diner table before the order).

## 6. Keep (do not break)

- The street, the diner, the blue house and the dining room: warm light, readable, rich in detail (Thursday street 4 to 8 s, diner wide 20.4 s).
- Jess's sad worry (basement 41.8 to 44 s) and Nora's suspicious look (19.5 s).
- The car-interior composition at 7.8 s (belts, rain on the glass, headlights).
- The sunset window light in Thursday at 1 s.
- Clothes with seams and fabric pattern, and the coloured outlines.
- The idea of the first view of Tyler through the window (33.8 s).
- The robot's blue eyes and the small gag with the boot (robot 31 to 34 s), once the robot is not under the boot.

## 7. Not judged

- **Sound**: I cannot hear. Sync was judged from word times, cue files and frames only. Voice quality, music and noise were not judged.
- **Basement after 59.8 s** (the rest of the showreel file) was not part of the task.
- **Robot film**: judged from a render of the current code. I looked at 72 frames (all 3290 frames, one in 91), at full frames at 16.7, 18.5, 33 and 39.2 s and at a strip 33 to 38.4 s. I did not look at every movement as a strip; the robot's driving, the door at 0 to 5 s and the officers' arrival were seen in the sheet only.
- **Thursday** and **basement**: every cut seen at 1.5 or 2 s steps; strips only for the doubtful findings. Findings that I could not show in a picture were removed (C-018 Jess's closed eyes; C-042 see-through husband); the changes are listed in `PROGRESS.md`.
- **Reference**: I studied the first 2 minutes (25 frames) and 2 full frames, not the 11 minutes. What it does that we do not: shaded faces with highlights, a hand on every object, a new shot size at every cut, maps and text as inserts, props that stay in place from shot to shot.
- **Lip sync and joke timing by ear**: everything is by pictures.
- A second whole loop with new frames for every shot was not finished; see `PROGRESS.md` for what is left.
