# Findings

Made by `scripts/audit.py report` from `findings.json`. Do not edit by hand.

First six findings by the manager, as an example of the form. The critic replaces this line.

🔴 blocker: 3 · 🟠 major: 3 · 🟡 minor: 0 · fixed since the last audit: 0

Where they come from: part: 1 · between-parts: 2 · directing: 3 · engine: 0

| Id | | Film, time | Area | Problem | Fix | Status |
|---|---|---|---|---|---|---|
| [C-003](#c-003) | 🔴 | basement 2.0 s | body | Nora's far hand grows out of her chest without an arm. She lies stiff on top of the blanket with her eyes wide open, before the phone rings. | Under the blanket, on her side, eyes shut, one arm under the pillow. On "rang" the eyes open, then the hand goes to the phone. | new |
| [C-004](#c-004) | 🔴 | basement 48.0 s | logic | "The noises in the pipes": loose pieces of pipe stand in the middle of the hallway, joined to nothing, in front of the furniture. | A basement corner: pipes along the ceiling, water heater, a sleeping bag at the edge of the light. The pipe shakes, dust falls. Or Nora in bed listening to the floor. | new |
| [C-001](#c-001) | 🔴 | basement 54.3 s | logic | The voice says Nora pushes the third cup across the table. Nobody touches it: the cup slides alone, and her hands stay in the air beside the table. | Shot from the side of the table: her hand reaches, closes on the saucer, pushes; the cup follows the hand; Jess looks from the cup to her. | new |
| [C-005](#c-005) | 🟠 | basement 6.9 s | hands | The key is as long as her forearm and hangs below an open palm. No finger holds it. | A key of finger length on a ring, between thumb and first finger, or a fist with the key ring around a finger. Then show it in an insert. | new |
| [C-002](#c-002) | 🟠 | basement 21.5 s | logic | Two steaming coffees stand on the table while the voice says they stopped at the diner. She orders them only two seconds later, and nobody ever brings anything. | Empty table at first. Someone serves two cups on "two coffees", and a third is put down on "third", in an insert. | new |
| [C-006](#c-006) | 🟠 | basement 56.5 s | camera | The same picture again: Nora in the middle, the same huge red car behind her. The diner scenes return to it about eight times, with nearly the same face. | Give each beat its own picture: over the shoulder, hands and cup, Tyler through the glass. Move the parked cars out of the close shots. Keep one new, tighter picture for the last line. | new |

## C-003

![C-003](marked/C-003.jpg)

**বুক থেকে হাত বেরিয়েছে** ঘুমানোর কথা, কিন্তু চোখ খোলা, আর একটা হাত শূন্যে।

- **Seen by:** 2d-animator · **blocker** · body · from: part · new
- **Problem:** Nora's far hand grows out of her chest without an arm. She lies stiff on top of the blanket with her eyes wide open, before the phone rings.
- **Why it hurts:** It is the first picture of the film. It looks like a horror story or a broken doll, and the phone wakes nobody.
- **Fix:** Under the blanket, on her side, eyes shut, one arm under the pillow. On "rang" the eyes open, then the hand goes to the phone.
- **Cause in the code:** src/character/, action "lie": the standing body is turned by 90 degrees; expression at frame 0 is neutral with open eyes
- **Done when:** A still at 1 s shows a sleeping person, with two arms that can be followed from shoulder to hand.

## C-004

![C-004](marked/C-004.jpg)

**ঘরের মাঝখানে পাইপ** পাইপ কোথাও লাগানো নেই, ঘরের মাঝে দাঁড়িয়ে আছে।

- **Seen by:** viewer · **blocker** · logic · from: directing · new
- **Problem:** "The noises in the pipes": loose pieces of pipe stand in the middle of the hallway, joined to nothing, in front of the furniture.
- **Why it hurts:** Nobody has pipes there. The viewer stops listening to ask what this is, and the clue about the basement is lost.
- **Fix:** A basement corner: pipes along the ceiling, water heater, a sleeping bag at the edge of the light. The pipe shakes, dust falls. Or Nora in bed listening to the floor.
- **Cause in the code:** src/film/scripts/basement.ts, scene "thought-pipes": set hallway with the prop pipes; there is no basement set
- **Done when:** Somebody who sees only this picture says "basement" or "noise in the pipes".

## C-001

![C-001](marked/C-001.jpg)

**কাপ নিজে নিজে চলে** নোরা কাপ ঠেলে দেওয়ার কথা, কিন্তু কেউ কাপ ছোঁয় না।

- **Seen by:** viewer · **blocker** · logic · from: directing · new
- **Problem:** The voice says Nora pushes the third cup across the table. Nobody touches it: the cup slides alone, and her hands stay in the air beside the table.
- **Why it hurts:** It is the turning point of the story, the moment she forgives. The viewer sees a ghost cup instead.
- **Fix:** Shot from the side of the table: her hand reaches, closes on the saucer, pushes; the cup follows the hand; Jess looks from the cup to her.
- **Cause in the code:** src/film/scripts/basement.ts, scene "push": the prop has its own keys, Nora only has the action sit
- **Done when:** In a strip of 12 frames the hand is on the saucer from the start to the end of the push.

## C-005

![C-005](marked/C-005.jpg)

**চাবি হাতের সমান বড়** চাবি কেউ ধরে নেই, খোলা হাতের নিচে ঝুলছে।

- **Seen by:** senior-animator · **major** · hands · from: between-parts · new
- **Problem:** The key is as long as her forearm and hangs below an open palm. No finger holds it.
- **Why it hurts:** The hand and the key do not belong together, so the picture looks pasted.
- **Fix:** A key of finger length on a ring, between thumb and first finger, or a fist with the key ring around a finger. Then show it in an insert.
- **Cause in the code:** src/film/props.tsx, key: fixed size; src/hands/: no hand shape for holding a ring
- **Done when:** The key is at most as long as the palm, and a finger passes through the ring.

## C-002

![C-002](marked/C-002.jpg)

**অর্ডারের আগেই কফি** কফি চাওয়ার আগেই দুই কাপ টেবিলে। কেউ এনে দেয় না।

- **Seen by:** director · **major** · logic · from: between-parts · new
- **Problem:** Two steaming coffees stand on the table while the voice says they stopped at the diner. She orders them only two seconds later, and nobody ever brings anything.
- **Why it hurts:** The joke is the third cup. If cups are simply there, a third one means nothing.
- **Fix:** Empty table at first. Someone serves two cups on "two coffees", and a third is put down on "third", in an insert.
- **Cause in the code:** src/scene/sets/diner.tsx draws two cups as part of the set; it has no state for them
- **Done when:** No cup is visible before the word "coffees", and the third arrives in a hand.

## C-006

![C-006](marked/C-006.jpg)

**একই ছবি বারবার** ডাইনারে একই মুখ, একই লাল গাড়ি, প্রায় আটবার।

- **Seen by:** critic · **major** · camera · from: directing · new
- **Problem:** The same picture again: Nora in the middle, the same huge red car behind her. The diner scenes return to it about eight times, with nearly the same face.
- **Why it hurts:** The last line is the joke of the film and looks like every shot before it. The car is larger than the actress and draws the eye.
- **Fix:** Give each beat its own picture: over the shoulder, hands and cup, Tyler through the glass. Move the parked cars out of the close shots. Keep one new, tighter picture for the last line.
- **Cause in the code:** src/film/scripts/basement.ts: closeUp("nora") with the same x in five scenes; src/scene/sets/diner.tsx: cars behind both seats
- **Done when:** In a sheet of the film no three shots in the diner look the same.
- **Also at:** 27.0, 28.5, 39.0, 45.0, 46.5, 57.0
