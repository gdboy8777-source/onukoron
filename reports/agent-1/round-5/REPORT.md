# Agent 1, round 5: acting

Branch `agent-1/round-5`. Code is in `src/character/`; demos in `src/character/demos.tsx`.
Done: steps 1 to 4 and most of 5 and 6 (see the honest list at the end). Not done: hug, walking towards and away from the viewer.

## What I ran
- `npm test`: all test files pass, including the new `src/character/acting.test.ts`.
- `npm run check` and `npx tsc --noEmit`: pass.
- Full-size stills and sheets were looked at after each change (see "Pictures").

## 1. New hands (`hands.tsx`)
The hand is a tiny 3D model projected to 2D: a palm slab, four tapering fingers of different lengths (three bones each) and a two-bone thumb.
A new field `roll` (degrees; 0 back of hand, 90 thumb side, 180 palm) says what we see; the character derives it from the forearm turn and the body turn
(`seenRoll = hand.roll -/+ body yaw`), so a relaxed hand hangs with the thumb side to the front in a front view and with the back to the viewer in a side view.
Fingers bend in depth: from the back a curled finger gets shorter, from the side it shows its real curve. Hand length is about 100 rig units, about 70% of the face height (**estimated**).
Poses in `HANDS`: relaxed, open, soft, loose, point, grip, fist, pinch, flat, phone, cover, cup (12). Demo `character-hands` shows every pose in 5 rolls.
`held` now sits in the grip, between the palm and the fingers. New `heldRotates` prop keeps a phone in line with the hand; `Phone` is exported for use as `held`.

## 2. Shoulders, neck
The sleeve cap starts smaller and the shoulder joint sits lower (`SHOULDER_DROP` 46): the shoulder slopes from the neck and the sleeve hangs from it.
The upper trunk slopes more smoothly and the neck is wider at its base. Collars were not changed (the denim collar and shirt collars of round 4 stay).
Folds: elbow folds already existed; I did not add new armpit, waist and knee folds (not done).

## 3. Posture
`rest` (RigProps prop and optional field of every action key; ask the manager to move it to `shared/types.ts`): `proud`, `shy`, `sad`, `tense`, `relaxed` (default), `tired`.
Every pose puts the weight on one leg (chosen by person: `seeded(id)`), tilts the hips against the shoulders, drops the free hip and gives unequal arms
(hand on hip, hands clasped, hugging oneself, fists, a hand in a pocket). Works standing and sitting. A key's `rest` stays until another key changes it.
Demo `character-feelings`: six people, then the same picture as black silhouettes.

## 4. `sit` and `lie`
- `{ action: "sit", seat: 230 }`: seat height in stage px (a chair is about 230 for an adult at scale 1; scale it for a child). Hip joint = seat + 40 rig units; soles on the floor.
- `{ action: "lie", seat: 120 }`: `seat` is the mattress top. The whole body turns -90 degrees about the pelvis (new `rot`); face up in a side view.
- Any other action key after `sit` (talk, phone, laugh, crossArms, ...) keeps the person seated. `stand` stands up (leans forward first). `lie` then `sit` is the sudden sit-up (26 frames, with a small rock back).
- Sitting down: lean forward (anticipation), land (small squash), settle. Not supported while seated: turning round and walking (stand first).

## 5. Acting (anticipation, strong pose, hold, settle)
- `phone`: pick up (hand to the ear, head tilts), listen, after 2 s the other hand cups the mouth to whisper. Use `held={<Phone/>} heldRotates`.
- `crossArms`, `coverFace` (head sinks, shoulders shake a little), `laugh` (breath in, shaking shoulders, bent forward, hand on belly), `shrug` (quick head drop, shoulders up, elbows out, palms up, then lets go).
- Not done: walking towards us and away, hug by two people.

## 6. Clothes
`uniform` (dark shirt, plain badge without text, pocket, belt with buckle), `pajamas` (top and bottom; patterns stripes/dots/plaid via `pattern`), `slippers` (soft low shoe, thick light sole). Demo `character-clothes` shows them in four views.
The police cap is drawn by the head (agent 2); in my render it did not show, so check `hat.kind: "policeCap"` there.

## Tests (`acting.test.ts`, run: `npx tsx src/character/acting.test.ts`)
- For 12 action types (sit in three views, lie, phone, crossArms, coverFace, laugh, shrug, stand, talk, walk) every ordered pair, 6 switch frames each, six people: no hand, foot or hip moves more than 40 px in one frame (**measured**; worst case printed by the test).
- Soles within 3 rig units of the floor and hips on the seat within 14 px for every rest pose, in three views, for all standing and seated actions (**measured**).

## Pictures (`reports/agent-1/round-5/`)
Clips: `clips/*.mp4`, showreel `showreel.mp4`. Stills: `character-hands.jpg`, `character-feelings.jpg`, `character-feelings-silhouettes.jpg`, `character-sit.jpg`, `character-acts.jpg`, `character-clothes.jpg`.

## Feelings as silhouettes (what a stranger would name) 
**Estimated, not asked of a real stranger.** Hands on hips and a lifted head read as *proud* or *confident*; hands clasped low with the head down as *shy*; one arm hugging the body with the head forward as *sad*; arms stiff with raised shoulders and fists as *tense* or *angry*; the child with weight on one leg as *relaxed*; the stooped old woman as *tired*. *Sad* and *tired* look alike from the silhouette alone (both stoop): the main difference is the self-hug.

## Honest list: what still looks odd
- Pinch: the thumb does not reach the tip of the index finger yet (it looks like a loose hand).
- Sleeves still look a little full at the top for hoodies; the far shoulder in the quarter view is heavy.
- Front view of sitting: thighs are very short because they point at the viewer (correct perspective, but it looks odd).
- Phone at the ear: in the side view the elbow is correct, in front view the hand hides the ear and part of the face.
- Laugh reads best from the side; from the front it looks like a bow.
- Shrug is clear only in front and quarter views.
- Lying: no pillow or blanket (scene work). Legs are a little lifted.
- Collars and the neck shadow were not reworked; armpit, waist and knee folds were not added.

## Requests to manager
- Move `rest?: RestName` and `heldRotates` to `src/shared/types.ts` if film code needs them (`RestName` is exported from `src/character`).
- `film-robot`: use `{ action: "phone" }` with `held={<Phone/>} heldRotates`, `{ action: "sit", seat }`, `{ action: "lie", seat }` then `sit` for the sudden sit-up, `laugh`, `uniform`, `slippers`, `pajamas`.
