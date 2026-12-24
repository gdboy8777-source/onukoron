# Findings

Made by `scripts/audit.py report` from `findings.json`. Do not edit by hand.

A stranger would not take any of the three films seriously: people appear out of nothing, things move by themselves, nobody really holds anything, and the pictures often do not show what the voice says. Rooms, light and faces at rest are the strong side.

🔴 blocker: 7 · 🟠 major: 38 · 🟡 minor: 6 · fixed since the last audit: 0

Where they come from: part: 24 · between-parts: 4 · directing: 20 · engine: 3

| Id | | Film, time | Area | Problem | Fix | Status |
|---|---|---|---|---|---|---|
| [C-003](#c-003) | 🔴 | basement 2.0 s | body | Nora's far hand grows out of her chest without an arm. She lies stiff on top of the blanket with her eyes wide open, before the phone rings. | Under the blanket, on her side, eyes shut, one arm under the pillow. On "rang" the eyes open, then the hand goes to the phone. | new |
| [C-007](#c-007) | 🔴 | basement 2.0 s | body | In the very first picture Nora does not lie in the bed. Her whole body is held in the air at a slant, feet higher than her head, with the mattress under her legs only and nothing under her chest. She stays like this for the whole 6 seconds of the bedroom. | Draw the lying body flat on the mattress: the back and the head on the pillow, the body sunk 10 to 15 px into the blanket, the blanket drawn over her legs, one shoulder lower than the other. Add a breathing move of the chest (1 px) while she sleeps. | new |
| [C-004](#c-004) | 🔴 | basement 48.0 s | logic | "The noises in the pipes": loose pieces of pipe stand in the middle of the hallway, joined to nothing, in front of the furniture. | A basement corner: pipes along the ceiling, water heater, a sleeping bag at the edge of the light. The pipe shakes, dust falls. Or Nora in bed listening to the floor. | new |
| [C-001](#c-001) | 🔴 | basement 54.3 s | logic | The voice says Nora pushes the third cup across the table. Nobody touches it: the cup slides alone, and her hands stay in the air beside the table. | Shot from the side of the table: her hand reaches, closes on the saucer, pushes; the cup follows the hand; Jess looks from the cup to her. | new |
| [C-062](#c-062) | 🔴 | robot 15.2 s | body | Grandma "sat up in bed" is preceded by a shot in which she lies with her body slanted and floating above the blanket, one hand up like a wave, legs in the air (15.2 and 16.3 s). It is the same broken lying pose as Nora at the start of film-basement. | Same repair as C-007: a flat body in the mattress, blanket pulled up to the chest, one hand under the cheek, head on the pillow; then a clear move: the head turns to the sound, the elbow props, the body rises. | new |
| [C-040](#c-040) | 🔴 | thursday 4.5 s | story | The voice says "He did not drive to the office. He parked outside a small blue house", but the film shows the husband walking along a shopping street (BOOKS, BAKERY, FLOWERS) from 3.0 s to 7.5 s and walking onto the porch of the blue house. No car is visible in any of the shots from 3.0 to 12.0 s. | Add: his car pulls out of the driveway (0 to 3 s), Nora follows in her car, a car parks at a kerb with a blue house behind it; he gets out and walks the last 10 m. Or change the text: "He did not go to the office. He walked to a small blue house". | new |
| [C-044](#c-044) | 🔴 | thursday 23.0 s | story | "The woman opened the door": the door swings open at 22.76 s with nobody behind it, the doorway is empty at 22.87 s, and at 22.99 s the woman fades in, half transparent, in front of the open door. Nobody opened it. | She is behind the door from the start and her hand is on the inner knob: as the door swings, she is uncovered. She stays inside the frame, the light behind her; only then a reverse over Nora's shoulder. | new |
| [C-008](#c-008) | 🟠 | basement 3.7 s | prop | The phone insert (3.7 to 4.7 s) shows a faint blue-white rectangle standing on the bedside table beside the lamp. It has no screen, no name, no buzzing arm of light, and it is only a few pixels bright at phone size. The viewer cannot tell it is a phone. | Make the insert a phone lying flat on the table: dark glass, a bright screen with a name ("Jess") and a green button, the whole phone shaking in small jumps on "rang", the lamp and the table lit blue from it. Show Nora's hand reaching in from the left. | new |
| [C-009](#c-009) | 🟠 | basement 6.1 s | prop | The mirror above the dresser is a rounded blue rectangle with a thick frame and nothing in it. It looks like an aeroplane window. It reflects neither the room nor Nora, even when she stands beside it. | Draw the glass as a pale gradient with one soft diagonal highlight, show a blurred reflection of the opposite wall, and use an oval or square frame that cannot be taken for a window. | new |
| [C-005](#c-005) | 🟠 | basement 6.9 s | hands | The key is as long as her forearm and hangs below an open palm. No finger holds it. | A key of finger length on a ring, between thumb and first finger, or a fist with the key ring around a finger. Then show it in an insert. | new |
| [C-011](#c-011) | 🟠 | basement 8.1 s | story | The voice says "She got into the car, soaking wet". The seat beside Nora is empty until 8.0 s, then Jess fades in on it within 3 frames, already seated and belted. No door opens, nobody gets in. Nora also goes from standing in her bedroom to the driver seat with no step in between. | Add 2 seconds before the wide shot: the car outside the house in the rain, the passenger door opens, Jess drops in, shakes her wet sleeve, the door closes; Nora looks at her. Cut the bedroom to the street with the keys in the hand. | new |
| [C-012](#c-012) | 🟠 | basement 9.2 s | acting | Jess is called "soaking wet" and cannot be told from a dry person: her hair is smooth, shiny and light brown, her cardigan only a little darker, no wet strands, no dripping, no shiver. One drop sits on her cheek. | Wet look: hair darker (#4b2f1a), clumped into strands that stick to the cheek and neck, drops running from the ends onto the shoulders, shiny wet cloth with dark patches, a puddle on the seat, a small shiver of the shoulders on every second beat. | new |
| [C-026](#c-026) | 🟠 | basement 9.9 s | light | A black wiper arm sweeps across the inside of the car and over Jess's face and nose (9.3 to 9.9 s; it touches her nose at 9.86 s), and again over her arm at 13.25 and 18.3 s. A wiper is outside the glass; the people sit behind the camera side of it. | Draw the wipers behind the windshield glass layer, above the dash line and behind the people, or hide them when a person is in the frame. | new |
| [C-013](#c-013) | 🟠 | basement 12.0 s | light | Raindrops are drawn on top of the faces inside the car: a glass bubble sits on the bridge of Nora's nose (12.0 to 12.7 s and 15.9 s) and another beside Jess's cheek and ear (9.2, 11.0, 14.0, 18.3 s). In the diner the drops hang on thin vertical threads like Christmas baubles. | Draw the car rain only on the glass layer behind the faces (windshield, side windows), never above people; make a drop a short streak with a bright rim that slides and leaves a trail, not a bubble on a thread. | new |
| [C-010](#c-010) | 🟠 | basement 17.0 s | prop | A takeaway coffee cup with steam stands on the dashboard of the car from the first car shot (7.8 s) until 19.5 s, while Nora has just got up from bed and nobody has bought anything. Its steam never stops. | Take the cup out of the car set for this film (a set switch "dashCup: 0"), or let Nora drink from it in a shot and say nothing. Keep the cup for the diner. | new |
| [C-017](#c-017) | 🟠 | basement 20.4 s | prop | The diner clock shows about seven o'clock at 20.4 s and about half past four at 22.4 s: the hands run through hours in two seconds. In the story it is two in the morning plus ten minutes. | Set the clock to a fixed 2:20 and let only the second hand tick, or remove the clock from this set. | new |
| [C-027](#c-027) | 🟠 | basement 20.4 s | hands | In the diner no hand ever touches the table, a cup or the lap: both women hold their hands in the air with the palms up or turned, at the table edge (20.4, 26.0, 52.0, 53.9 s). The fingers are long, evenly spread rods and the wrists are bent as if the hands are floating on their own. | In the sit action for a table scene: forearms resting on the table edge, hands loosely closed, fingers curved around a cup; a second pose: one hand on the cup handle, one in the lap. | new |
| [C-002](#c-002) | 🟠 | basement 21.5 s | logic | Two steaming coffees stand on the table while the voice says they stopped at the diner. She orders them only two seconds later, and nobody ever brings anything. | Empty table at first. Someone serves two cups on "two coffees", and a third is put down on "third", in an insert. | new |
| [C-015](#c-015) | 🟠 | basement 29.6 s | hair | The hair does not cover the forehead: a wide bare triangle of skin shows between the two halves of the parting, so Jess looks as if her hairline had receded and Nora has a stripe of forehead at the parting. It is the same in every close-up of both women (10.0, 14.0, 24.0, 29.6, 41.8, 57.2 s). | Bring the hairline down by about 25 % of the forehead, make the parting a thin dark line, and let the hair come down in a soft fringe over the sides of the forehead. | new |
| [C-020](#c-020) | 🟠 | basement 34.0 s | acting | Tyler stands outside in the rain from 34.0 to 36.7 s with one hand on his hip and does not change at all: the pose of 34.0 s is the pose of 35.4 s, no breath, no weight shift, no head movement; only one blink at 34.9 s. | Eyes open, slow breathing, a shift of weight, drops of water coming from his hair, a look at the window at "angry", the chin down at "suitcase". | new |
| [C-019](#c-019) | 🟠 | basement 36.8 s | hands | Tyler "was holding a suitcase" but no hand holds it. The case hangs in front of his thighs, one hand lies flat on its front side and the other hangs down on the left of his leg, there is no handle in a fist. | One hand closes around a handle on top of the case, the arm taut and the shoulder lower on that side; the case swings a little and hangs with its bottom 5 cm above the ground; the other arm hangs free. | new |
| [C-021](#c-021) | 🟠 | basement 36.8 s | camera | At 36.7 s the film pulls focus on Tyler and Jess becomes a pale, shapeless blur in the corner of the picture. She looks like a ghost or a rendering error. | Use a light blur (2 to 3 px) or none; keep Jess's outline sharp and darken or crop her rather than blur her. | new |
| [C-022](#c-022) | 🟠 | basement 45.9 s | acting | "I looked at my coffee": at 44.1 s Nora looks left with an angry face, at 45.9 s straight into the lens, and at 46.0 s the lids drop. She never looks down at the cup, which is at the lower right of the picture. The cup itself is only a corner of a saucer at the edge. | Cut to the cup in the foreground with Nora's face behind it; her eyes go down to the cup on "coffee", the hand takes the cup, the steam wobbles with one breath. Before that, 1 s of silent shock (mouth half open, eyes wide) after "since March". | new |
| [C-024](#c-024) | 🟠 | basement 49.7 s | place | For "all that missing cheese" the film cuts to a bright white kitchen counter with a whole wedge of cheese, a knife and crumbs on a board. The cheese is there; nothing is missing. The cut from the dark blue night to this pale, flat picture is also a jump in style. | Open fridge at night, a shelf with only an empty wrapper and a knife, a dim light from the fridge; or a plate with crumbs. Keep the night palette. | new |
| [C-006](#c-006) | 🟠 | basement 56.5 s | camera | The same picture again: Nora in the middle, the same huge red car behind her. The diner scenes return to it about eight times, with nearly the same face. | Give each beat its own picture: over the shoulder, hands and cup, Tyler through the glass. Move the parked cars out of the close shots. Keep one new, tighter picture for the last line. | new |
| [C-023](#c-023) | 🟠 | basement 57.2 s | story | The last 3.5 seconds (55.6 to 59.8 s) show only Nora's face in a close-up, the same one as seven times before. Tyler, Jess and the empty third seat are never in the picture, so the joke "But he's paying rent" has nothing to land on. Jess's planned shocked reaction is not on screen. | Wide shot at "Fine": Tyler's hand opens the diner door behind Nora, he sits where the third cup stands, Jess breathes out; then a close-up of Nora's dry half-smile at "rent." | new |
| [C-025](#c-025) | 🟠 | basement 57.5 s | sync | The mouth is nearly closed for 0.4 s in the middle of a word: 57.4 to 57.8 s ("he's paying", the p and the ay are the loudest part) and 12.14 to 12.5 s ("Tyler"). The cue file holds one shape B (nearly shut) for these 400 ms. | Rebuild the cue track so that no vowel gets B; give "paying" the shapes B-C-D-B and "Tyler" the shapes C-D-B-A; cap any shape at 150 ms; close the lips only on p b m. | new |
| [C-060](#c-060) | 🟠 | robot 0.5 s | story | For the sentence "Last winter, my grandmother called the police on a vacuum cleaner" the first 2.3 seconds show Grandma at her open front door at night. There is no police, no vacuum, no cold, and the rest of the film then goes back to a sunny day. | Open with the finished joke: Grandma in the doorway with the slipper, two officers on the porch, the robot at their feet, and let the voice carry us back; or open on the title object (the robot) and show the police later. | new |
| [C-061](#c-061) | 🟠 | robot 8.2 s | staging | The gift is shown by Tyler's legs alone: three shots (7.0, 8.2 and 9.3 s, about 3.5 s) show his trousers and white shoes from the waist down beside the robot on the rug. He stands unmoving in all three. Nobody gives anything to Grandma; at 4.7 s he held the robot against his hip. | Tyler (full figure, smiling) puts the round robot on the floor in front of Grandma, bends, presses the button; the blue eyes light up; Grandma looks down with doubt. Face and robot in the same frame. | new |
| [C-063](#c-063) | 🟠 | robot 13.5 s | place | "At two in the morning she heard something moving in the kitchen": 12.8 to 14.5 s show a dark living-room corner with a table and a plant, the robot at the edge of the picture, and not a kitchen (no sink, no fridge). At 24.5 s the robot is in the bedroom corner instead. | A kitchen at night: the fridge light, a counter, the robot gliding across tiles in the middle of the frame, its blue eyes. Keep the robot in the kitchen set for the whole night sequence. | new |
| [C-071](#c-071) | 🟠 | robot 18.4 s | prop | At 18.1 to 19.6 s the pink slipper that Grandma "grabbed" is held upright in front of her mouth and nose, like a fan or a face mask; only her eyes show above it. The hand that holds it is below the slipper, under her chin, and the sole faces the camera. | Hold the slipper by the heel in the right hand, arm raised beside the head with the toe pointing forward (a throwing pose), or down at the hip while she looks at the door. Never in front of the face. Put the held-prop anchor of slipperUp at the hand, not at the chin. | new |
| [C-074](#c-074) | 🟠 | robot 19.5 s | story | "Picked up the phone": the picture shows a lamp on a bedside table. There is no phone, no hand and no Grandma. In the next shot the phone is already at her ear. | The phone lies on the table, lit by the lamp. Grandma's hand comes in from the left, closes around it and lifts it out of the picture. | new |
| [C-064](#c-064) | 🟠 | robot 22.2 s | acting | She is whispering ("there is a man in my house, and he is humming", 21.0 to 24.0 s) but her mouth is wide open and her eyes wide (22.2 s), with the phone held flat against the cheek at an angle (20.7 to 23.3 s) and no fingers around it. | Her hand around the phone, the phone upright against ear and mouth, the shoulder up, the mouth small and sideways, the eyes on the door; glance toward the sound on "humming". | new |
| [C-075](#c-075) | 🟠 | robot 28.5 s | prop | The slipper is as long as Grandma's whole upper body, and much larger than the slippers on her feet (31.5 s). It stands upright on an open palm; no finger holds it. "Grandma pointed at the kitchen", but she points at nothing. | The same size as the slippers on her feet, about as long as her face. The fist closes around the heel, the toe points where she points: to the kitchen. | new |
| [C-072](#c-072) | 🟠 | robot 33.0 s | staging | At 32.9 to 33.5 s the officer's black boot overlaps the robot: the toe of the boot is drawn over the grey rim of the robot and the robot's shadow runs under the boot. The robot does not squash, tilt or stop, and the boot does not lift. At 36.5 s the boot stands in the same place. | Place the robot beside the boot with a gap of one finger, then let it travel one step into the boot, stop, give a small bounce back (4 frames) and let the boot rock a few pixels. Draw the robot in front of the boot or clearly beside it, with its own shadow. | new |
| [C-073](#c-073) | 🟠 | robot 39.2 s | face | Grandma's laugh (39.2 s): the lower jaw and chin are cut away: the open mouth sits on the outline of the face, the chin line is missing and the head looks like a mask sliding off a thin neck stalk. The head is also tilted so far that it leaves the shoulders. | For the laugh shape, move the jaw down as a separate piece that is still inside the head outline, draw the chin below the mouth, and cap the head tilt at about 12 degrees so the neck stays connected to the collar. | new |
| [C-067](#c-067) | 🟠 | robot 44.3 s | prop | The robot "wearing a tiny knitted sweater" looks like a golden saucer with two handles. The sleeves stick out stiffly like taps, no wool or knit can be seen, and it stays small and far from the camera for all of 44.3 to 54.8 s. | Close-up of the round robot with a real knit: rib at the bottom, a cable pattern, two sleeve holes that the wheels stick out of, a button; Grandma's hand straightens it. | new |
| [C-069](#c-069) | 🟠 | robot 49.0 s | acting | Grandma, 47.8 to 50.2 s, has three nearly identical frames (heavy half-closed lids, the same palm-up hand), and Nora at 42.0 and 43.2 s is in the same pose with only the mouth moving. The palm-up hand is the one gesture of both women in all three films. | One new move per sentence: a shrug, a look at the robot, a head tilt, a hand on the armchair, a blink pattern; listener reactions in the cut-away. | new |
| [C-068](#c-068) | 🟠 | robot 54.0 s | story | The last picture (53.7 to 54.8 s) is the robot far away on the rug, unchanged; the closing line "And he works so hard" has no picture of Grandma's face or the robot's eyes. | Cut to the robot with the sweater doing its work: it bumps the wall, turns, goes on; Grandma's soft look from the armchair; hold 1 s. | new |
| [C-050](#c-050) | 🟠 | thursday 0.0 s | acting | The opening (0 to 3 s) shows Nora and the husband standing a metre apart in the middle of the room, each in a stiff pose with the arms in front. Nobody talks, looks at the other or leaves. In the next picture Nora's close-up looks off to the right with a frown. | Husband takes a coat from the hook and kisses her on the cheek, says it with a smile; Nora smiles and glances at the clock; the door closes; her smile drops. 3 shots, 5 seconds. | new |
| [C-048](#c-048) | 🟠 | thursday 10.0 s | hands | "Took out a key": in the close shot (9.5 to 10.4 s) his hand hangs down and then leaves the picture; there is no key. At 10.5 s he suddenly holds a key as long as his forearm, away from the lock, and the door is already open. | Cut-in on the hand: the key between thumb and forefinger, turning in the lock, the lock clicking; frame it so the hand is in the middle of the picture. | new |
| [C-043](#c-043) | 🟠 | thursday 19.2 s | acting | "Laughing the way he used to laugh with me": from 18.6 to 20.3 s the husband holds one wide-open mouth with half-closed eyes, and nothing moves: six frames in a row are the same picture. It reads as a shout, not a happy laugh. | A real laugh: the head goes back 3 degrees and forward again, shoulders bounce at 6 Hz, the mouth opens and closes with the beat, the eyes squeeze shut on each peak, the child looks up at him. | new |
| [C-047](#c-047) | 🟠 | thursday 21.8 s | motion | "So I knocked": Nora lifts a fist to the height of the door knob and moves it a few centimetres near the knob (21.6 to 22.6 s). She does not touch the panel, her arm does not swing back, and there is no body move. | Raise the forearm to head height, swing 3 times toward the panel with a hit on each (a 2 px shake of the door), the shoulder follows; hold the last pose while the door opens. | new |
| [C-045](#c-045) | 🟠 | thursday 25.5 s | sync | The woman says "You must be Nora" (25.45 to 26.5 s). Nora, who only listens, has her mouth wide open from 24.4 to 26.2 s, while the woman's lips hardly move until the word "Nora". The viewer sees the wrong person speak. | A listener keeps the mouth closed: put Nora's surprise in the eyes and brows (eyes wide, brows up) and a small breath; no mouth shapes unless her own quote is on. | new |
| [C-046](#c-046) | 🟠 | thursday 28.5 s | hands | In the three-shot (27.0 and 28.5 s) the three people's hands form one pile at waist height: five flat hands pointing sideways in a row, the woman's two hands crossing in front of the husband's two. It is not clear whose hand is whose or what they are doing. | One clear gesture per person: the woman's open hand toward Nora, the husband's hand rubbing his neck or one hand in a pocket, Nora's fists. Place the hands apart so that each can be followed from the shoulder. | new |
| [C-028](#c-028) | 🟡 | basement 24.5 s | camera | The diner close-ups put a person in front of a huge, blurred red or blue car, with the window sill running behind her chest. There is no table, no booth back and no sense of where the other person is. | Show the table edge, the cup, the other person's shoulder in front (over-the-shoulder shots), and shrink the cars to a small size behind the glass. | new |
| [C-016](#c-016) | 🟡 | basement 32.0 s | text | The sign "EAT COFFEE · PIE" in the diner window is written backwards (the E of EAT is reversed, "COFFEE · PIE" is mirror writing). | The text is meant to be read from the street, but the viewer is inside, so mirror writing is right physically - then make it larger and put it where it is seen from outside only, or draw it in plain order (reading from inside) and leave the street side out. | new |
| [C-065](#c-065) | 🟡 | robot 37.4 s | camera | The film's last joke "I believe he is unarmed" (36.5 to 37.85 s) is shown over a shot of the officer's legs and the robot at his boot only until 37.0 s; at 37.4 s the picture cuts to Grandma's blank face, so the word "unarmed" (37.27 s) lands on a reaction that has nothing to do with it. The officer's mouth is on screen only for "Ma'am" (34.7 s). | Hold the legs-and-robot picture until 37.9 s, then cut to Grandma at 38.0 s; or cut back to the officer in profile on "he is", with the robot visible at the bottom of the frame for "unarmed". | new |
| [C-066](#c-066) | 🟡 | robot 39.7 s | logic | "We laughed until we cried": Nora and Tyler stand in Grandma's hall at 2:10 in the morning in their day clothes (Nora in a jean jacket with a yellow shirt), the officers have gone, nobody wipes a tear, and Nora was not there in the story told so far. | Make it the next morning at the table in pyjamas, or show Nora in a coat over a nightdress arriving by car; add tears on the cheeks, a hand wiping the eye, Grandma's dry look. | new |
| [C-070](#c-070) | 🟡 | robot 40.0 s | place | "Last winter": the film shows a green hill, a vase of flowers and a sunny window (10.5 s) and not one coat, snow or breath of cold. At 44 to 54 s the sweater joke depends on cold. | Dark blue window with snow falling outside, a scarf on the hook, frost at the panes, a radiator. | new |
| [C-049](#c-049) | 🟡 | thursday 16.5 s | body | The boy (16.2 to 17.2 s) has a head as big as an adult's with a spiky hairdo and a very thin neck, about a third of the head's width, and his hands rest open and flat at belt height without holding the chair. In the dining shot (17.3 s) he is half the husband's height but has the same head size. | Give the child a shorter, thicker neck, shoulders closer to the ears, round cheeks and a lower body size (about 0.6); let him move (heel rock, a look at the plates). | new |

## C-003

![C-003](marked/C-003.jpg)

**বুক থেকে হাত বেরিয়েছে** ঘুমানোর কথা, কিন্তু চোখ খোলা, আর একটা হাত শূন্যে।

- **Seen by:** 2d-animator · **blocker** · body · from: part · new
- **Problem:** Nora's far hand grows out of her chest without an arm. She lies stiff on top of the blanket with her eyes wide open, before the phone rings.
- **Why it hurts:** It is the first picture of the film. It looks like a horror story or a broken doll, and the phone wakes nobody.
- **Fix:** Under the blanket, on her side, eyes shut, one arm under the pillow. On "rang" the eyes open, then the hand goes to the phone.
- **Cause in the code:** src/character/, action "lie": the standing body is turned by 90 degrees; expression at frame 0 is neutral with open eyes
- **Done when:** A still at 1 s shows a sleeping person, with two arms that can be followed from shoulder to hand.

## C-007

![C-007](marked/C-007.jpg)

**নোরা বিছানায় শুয়ে নেই, শূন্যে ভাসছে** প্রথম ছবিতেই শরীর বিছানা ছোঁয় না, কাত হয়ে হাওয়ায়।

- **Seen by:** senior-animator · **blocker** · body · from: part · new
- **Problem:** In the very first picture Nora does not lie in the bed. Her whole body is held in the air at a slant, feet higher than her head, with the mattress under her legs only and nothing under her chest. She stays like this for the whole 6 seconds of the bedroom.
- **Why it hurts:** It is the opening picture and it shows a floating or broken doll. The viewer laughs or thinks the film is a ghost story, before the phone has rung.
- **Fix:** Draw the lying body flat on the mattress: the back and the head on the pillow, the body sunk 10 to 15 px into the blanket, the blanket drawn over her legs, one shoulder lower than the other. Add a breathing move of the chest (1 px) while she sleeps.
- **Cause in the code:** src/character/actions.ts, branch "lie" (line ~250) and src/character/pose.ts: the standing body is rotated and not sunk into the bed. The same pose is wrong in film-robot at 15.2 s, so it is the part, not the script.
- **Done when:** A still at 1 s and at 4 s shows a person whose back, hips and calves touch the mattress along their whole length, with the head in the pillow.
- **Also at:** 0.3, 4.0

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

## C-062

![C-062](marked/C-062.jpg)

**দাদীও বিছানার ওপর ভাসছে** আবার সেই একই ভাসমান শোয়ার ভঙ্গি, একই ভুল।

- **Seen by:** senior-animator · **blocker** · body · from: part · new
- **Problem:** Grandma "sat up in bed" is preceded by a shot in which she lies with her body slanted and floating above the blanket, one hand up like a wave, legs in the air (15.2 and 16.3 s). It is the same broken lying pose as Nora at the start of film-basement.
- **Why it hurts:** The bed scene of the film's main event (the night fright) starts with a floating woman, which laughs at the wrong moment.
- **Fix:** Same repair as C-007: a flat body in the mattress, blanket pulled up to the chest, one hand under the cheek, head on the pillow; then a clear move: the head turns to the sound, the elbow props, the body rises.
- **Cause in the code:** src/character/actions.ts "lie" (same as C-007).
- **Done when:** A still at 15.2 s shows a person whose back touches the bed.
- **Also at:** 16.3

## C-040

![C-040](marked/C-040.jpg)

**গাড়ির কথা বলে, ছবিতে হেঁটে যায়** "গাড়ি পার্ক করল" বলা হয়, অথচ কোথাও গাড়িই নেই।

- **Seen by:** viewer · **blocker** · story · from: directing · new
- **Problem:** The voice says "He did not drive to the office. He parked outside a small blue house", but the film shows the husband walking along a shopping street (BOOKS, BAKERY, FLOWERS) from 3.0 s to 7.5 s and walking onto the porch of the blue house. No car is visible in any of the shots from 3.0 to 12.0 s.
- **Why it hurts:** The sentence and the picture say different things, and the sentence "he did not drive" is not shown either. A stranger asks "but he walks?".
- **Fix:** Add: his car pulls out of the driveway (0 to 3 s), Nora follows in her car, a car parks at a kerb with a blue house behind it; he gets out and walks the last 10 m. Or change the text: "He did not go to the office. He walked to a small blue house".
- **Cause in the code:** src/film/scripts/thursday.ts scenes "street" and "house" (start W("parked",-6)): the husband only has walk actions; sfx car-door plays at W("parked",-2) but no car prop or car set is used anywhere in the script.
- **Done when:** A strip between 3 and 8 s shows a parked car and the husband stepping out of it.

## C-044

![C-044](marked/C-044.jpg)

**মহিলা ভূতের মতো ফুটে ওঠে** দরজা নিজে নিজে খোলে, পেছনে কেউ নেই। তারপর মহিলা হাওয়া থেকে উদয় হয়।

- **Seen by:** director · **blocker** · story · from: directing · new
- **Problem:** "The woman opened the door": the door swings open at 22.76 s with nobody behind it, the doorway is empty at 22.87 s, and at 22.99 s the woman fades in, half transparent, in front of the open door. Nobody opened it.
- **Why it hurts:** The woman appears out of nowhere next to Nora. The tense moment of a stranger opening the door is cut away.
- **Fix:** She is behind the door from the start and her hand is on the inner knob: as the door swings, she is uncovered. She stays inside the frame, the light behind her; only then a reverse over Nora's shoulder.
- **Cause in the code:** src/film/scripts/thursday.ts scene "door": jess has showFrom W("opened",12), and Film.tsx fades people in over 3 frames. The same trick is used in basement.ts (jessWet, tylerWet) and robot.ts (rosaPj).
- **Done when:** A strip of 22.3 to 23.1 s shows a hand on the door and a woman who is solid in every frame.
- **Also at:** 21.8

## C-008

![C-008](marked/C-008.jpg)

**ফোনটা ফোন বলে চেনা যায় না** জ্বলজ্বলে একটা চৌকো জিনিস, ফোনের মতো কিছু নেই।

- **Seen by:** viewer · **major** · prop · from: directing · new
- **Problem:** The phone insert (3.7 to 4.7 s) shows a faint blue-white rectangle standing on the bedside table beside the lamp. It has no screen, no name, no buzzing arm of light, and it is only a few pixels bright at phone size. The viewer cannot tell it is a phone.
- **Why it hurts:** The voice says "my phone rang at two in the morning" and the picture has to show it: a phone that lights up and shakes. Now it is a glowing block.
- **Fix:** Make the insert a phone lying flat on the table: dark glass, a bright screen with a name ("Jess") and a green button, the whole phone shaking in small jumps on "rang", the lamp and the table lit blue from it. Show Nora's hand reaching in from the left.
- **Cause in the code:** src/film/scripts/basement.ts scene "bedroom", shot at W("phone", -6) uses insert({x:1800,y:735},{zoom:4}); the phone is a set detail in src/scene/sets/bedroom.tsx (not read in detail).
- **Done when:** At 3.7 s somebody who has not heard the voice says "a phone is ringing".

## C-009

![C-009](marked/C-009.jpg)

**আয়না দেখতে প্লেনের জানালার মতো** আয়নায় কিছুই দেখা যায় না, ঘরের জানালা মনে হয়।

- **Seen by:** viewer · **major** · prop · from: part · new
- **Problem:** The mirror above the dresser is a rounded blue rectangle with a thick frame and nothing in it. It looks like an aeroplane window. It reflects neither the room nor Nora, even when she stands beside it.
- **Why it hurts:** A viewer asks what the window is; a mirror that shows nothing breaks the room. It is also the same glass in the grandma's bedroom of film-robot.
- **Fix:** Draw the glass as a pale gradient with one soft diagonal highlight, show a blurred reflection of the opposite wall, and use an oval or square frame that cannot be taken for a window.
- **Cause in the code:** src/scene/sets/bedroom.tsx, the "dresser with a mirror" (line ~80).
- **Done when:** A viewer asked "what is this on the wall?" says "mirror".
- **Also at:** 0.0

## C-005

![C-005](marked/C-005.jpg)

**চাবি হাতের সমান বড়** চাবি কেউ ধরে নেই, খোলা হাতের নিচে ঝুলছে।

- **Seen by:** senior-animator · **major** · hands · from: between-parts · new
- **Problem:** The key is as long as her forearm and hangs below an open palm. No finger holds it.
- **Why it hurts:** The hand and the key do not belong together, so the picture looks pasted.
- **Fix:** A key of finger length on a ring, between thumb and first finger, or a fist with the key ring around a finger. Then show it in an insert.
- **Cause in the code:** src/film/props.tsx, key: fixed size; src/hands/: no hand shape for holding a ring
- **Done when:** The key is at most as long as the palm, and a finger passes through the ring.

## C-011

![C-011](marked/C-011.jpg)

**জেস সিটে হঠাৎ উদয় হয়** "গাড়িতে উঠল" বলা হয়, কিন্তু দরজা খোলে না। খালি সিটে জেস ভূতের মতো ফুটে ওঠে।

- **Seen by:** director · **major** · story · from: directing · new
- **Problem:** The voice says "She got into the car, soaking wet". The seat beside Nora is empty until 8.0 s, then Jess fades in on it within 3 frames, already seated and belted. No door opens, nobody gets in. Nora also goes from standing in her bedroom to the driver seat with no step in between.
- **Why it hurts:** The first big event, Jess getting in, is missing. The viewer is told it and never sees it; the car-door sound plays over a picture without a door.
- **Fix:** Add 2 seconds before the wide shot: the car outside the house in the rain, the passenger door opens, Jess drops in, shakes her wet sleeve, the door closes; Nora looks at her. Cut the bedroom to the street with the keys in the hand.
- **Cause in the code:** src/film/scripts/basement.ts scenes "keys" and "car-wet": showFrom: W("got") only makes Jess appear; the sfx car-door at W("into") has no picture.
- **Done when:** A strip from 6 to 10 s shows the door, Jess entering, then the belt.
- **Also at:** 7.84, 8.4

## C-012

![C-012](marked/C-012.jpg)

**জেস ভিজে নেই, শুকনো দেখায়** "ভিজে চুপচুপে" বলা হয়, কিন্তু চুল আর জামা প্রায় শুকনো।

- **Seen by:** director · **major** · acting · from: part · new
- **Problem:** Jess is called "soaking wet" and cannot be told from a dry person: her hair is smooth, shiny and light brown, her cardigan only a little darker, no wet strands, no dripping, no shiver. One drop sits on her cheek.
- **Why it hurts:** The one fact the voice gives about her state is not on the screen, so the silent, wet, frightened Jess of the story is just a tidy woman looking at the camera.
- **Fix:** Wet look: hair darker (#4b2f1a), clumped into strands that stick to the cheek and neck, drops running from the ends onto the shoulders, shiny wet cloth with dark patches, a puddle on the seat, a small shiver of the shoulders on every second beat.
- **Cause in the code:** src/film/scripts/basement.ts JESS_WET: only changes hair colour and top colour; the hair mesh and cloth shaders have no wet state (src/hair/engine.tsx).
- **Done when:** A frame of Jess at 9 s looks wet to a stranger with the sound off.
- **Also at:** 10.0, 14.0, 18.3

## C-026

![C-026](marked/C-026.jpg)

**ওয়াইপার মুখের ওপর দিয়ে যায়** গাড়ির ভেতরে বসা জেসের নাকের ওপর দিয়ে ওয়াইপার চলে যায়।

- **Seen by:** viewer · **major** · light · from: part · new
- **Problem:** A black wiper arm sweeps across the inside of the car and over Jess's face and nose (9.3 to 9.9 s; it touches her nose at 9.86 s), and again over her arm at 13.25 and 18.3 s. A wiper is outside the glass; the people sit behind the camera side of it.
- **Why it hurts:** The wipers are drawn on the dashboard side but in front of the people, so it seems that she is stabbed by a pole.
- **Fix:** Draw the wipers behind the windshield glass layer, above the dash line and behind the people, or hide them when a person is in the frame.
- **Cause in the code:** src/scene/sets/car.tsx the wiper block (lines ~37-50) and the draw order of the front layer in src/scene/Stage.tsx.
- **Done when:** No black bar overlaps a face or torso.
- **Also at:** 9.4, 9.86, 13.25, 18.3

## C-013

![C-013](marked/C-013.jpg)

**মুখের ওপর বৃষ্টির ফোঁটা** নাকের ওপর আর গালের পাশে কাচের বুদবুদ, যেন লেন্সে ময়লা।

- **Seen by:** 2d-animator · **major** · light · from: part · new
- **Problem:** Raindrops are drawn on top of the faces inside the car: a glass bubble sits on the bridge of Nora's nose (12.0 to 12.7 s and 15.9 s) and another beside Jess's cheek and ear (9.2, 11.0, 14.0, 18.3 s). In the diner the drops hang on thin vertical threads like Christmas baubles.
- **Why it hurts:** It looks like a dirty lens or a sticker on the face. People do not have rain on their noses inside a car.
- **Fix:** Draw the car rain only on the glass layer behind the faces (windshield, side windows), never above people; make a drop a short streak with a bright rim that slides and leaves a trail, not a bubble on a thread.
- **Cause in the code:** src/scene/sets/car.tsx lines ~150-156 GlassDrops on REAR/LEFT/RIGHT glass and the draw order in src/scene/Stage.tsx; src/scene/draw.tsx GlassDrops (the thread).
- **Done when:** At 12 s nothing round and glassy is on Nora's face.
- **Also at:** 9.2, 14.0, 15.9, 26.0

## C-010

![C-010](marked/C-010.jpg)

**গাড়িতে হঠাৎ গরম কফির কাপ** মাঝরাতে কেউ কফি কেনেনি, তবু ড্যাশবোর্ডে ধোঁয়া ওঠা কাপ।

- **Seen by:** viewer · **major** · prop · from: part · new
- **Problem:** A takeaway coffee cup with steam stands on the dashboard of the car from the first car shot (7.8 s) until 19.5 s, while Nora has just got up from bed and nobody has bought anything. Its steam never stops.
- **Why it hurts:** The viewer wonders where the hot coffee came from at two in the morning, and the later "she ordered two coffees" loses its surprise. It is also steaming a moment after she got up.
- **Fix:** Take the cup out of the car set for this film (a set switch "dashCup: 0"), or let Nora drink from it in a shot and say nothing. Keep the cup for the diner.
- **Cause in the code:** src/scene/sets/car.tsx line ~311: "a takeaway cup on the dash, sunglasses, a bit of life" is always drawn.
- **Done when:** No cup is visible in any car frame between 7 and 20 s.
- **Also at:** 7.9, 12.0, 13.3, 15.9

## C-017

![C-017](marked/C-017.jpg)

**ঘড়ির কাঁটা পাগলের মতো ঘোরে** রাত দুইটার গল্প, ঘড়িতে সাতটা, দু সেকেন্ডে সাড়ে চারটা।

- **Seen by:** director · **major** · prop · from: part · new
- **Problem:** The diner clock shows about seven o'clock at 20.4 s and about half past four at 22.4 s: the hands run through hours in two seconds. In the story it is two in the morning plus ten minutes.
- **Why it hurts:** A viewer who glances at the clock sees a time that contradicts the voice and sees time racing. Clocks are the first thing checked in "what time is it".
- **Fix:** Set the clock to a fixed 2:20 and let only the second hand tick, or remove the clock from this set.
- **Cause in the code:** src/scene/sets/diner.tsx "the clock hand" (slow life); the minute and hour hand speeds are far too high.
- **Done when:** Frames at 20.4 s and at 58 s show the same hour hand at about 2:20.
- **Also at:** 22.4

## C-027

![C-027](marked/C-027.jpg)

**হাত শূন্যে ভাসে** টেবিলে বসেও কারো হাত টেবিল বা কাপ ছোঁয় না।

- **Seen by:** 2d-animator · **major** · hands · from: part · new
- **Problem:** In the diner no hand ever touches the table, a cup or the lap: both women hold their hands in the air with the palms up or turned, at the table edge (20.4, 26.0, 52.0, 53.9 s). The fingers are long, evenly spread rods and the wrists are bent as if the hands are floating on their own.
- **Why it hurts:** People who sit at a table put their hands on it. Floating hands are the strongest sign of a doll.
- **Fix:** In the sit action for a table scene: forearms resting on the table edge, hands loosely closed, fingers curved around a cup; a second pose: one hand on the cup handle, one in the lap.
- **Cause in the code:** src/character/actions.ts action "sit" has only a lap pose; src/hands has no pose for resting on a table.
- **Done when:** Every diner frame shows both hands either on the table, on a cup or in the lap.
- **Also at:** 20.4, 26.0, 53.9

## C-002

![C-002](marked/C-002.jpg)

**অর্ডারের আগেই কফি** কফি চাওয়ার আগেই দুই কাপ টেবিলে। কেউ এনে দেয় না।

- **Seen by:** director · **major** · logic · from: between-parts · new
- **Problem:** Two steaming coffees stand on the table while the voice says they stopped at the diner. She orders them only two seconds later, and nobody ever brings anything.
- **Why it hurts:** The joke is the third cup. If cups are simply there, a third one means nothing.
- **Fix:** Empty table at first. Someone serves two cups on "two coffees", and a third is put down on "third", in an insert.
- **Cause in the code:** src/scene/sets/diner.tsx draws two cups as part of the set; it has no state for them
- **Done when:** No cup is visible before the word "coffees", and the third arrives in a hand.

## C-015

![C-015](marked/C-015.jpg)

**কপাল খুব বড়, চুল পিছনে সরে গেছে** প্রতিটা ক্লোজ-আপে সিঁথির কাছে ন্যাড়া ত্রিকোণ কপাল।

- **Seen by:** 2d-animator · **major** · hair · from: part · new
- **Problem:** The hair does not cover the forehead: a wide bare triangle of skin shows between the two halves of the parting, so Jess looks as if her hairline had receded and Nora has a stripe of forehead at the parting. It is the same in every close-up of both women (10.0, 14.0, 24.0, 29.6, 41.8, 57.2 s).
- **Why it hurts:** In every close-up the face looks bald at the front and the eyes sit too low. It is the most repeated drawing fault of the film.
- **Fix:** Bring the hairline down by about 25 % of the forehead, make the parting a thin dark line, and let the hair come down in a soft fringe over the sides of the forehead.
- **Cause in the code:** src/hair/engine.tsx (the inner edge "b", the hairline) for the designs JESS and NORA in src/shared.
- **Done when:** A close-up at 29.6 s shows hair that touches the brows' line on both sides and only a thin parting line.
- **Also at:** 10.0, 14.0, 24.0, 41.8, 57.2

## C-020

![C-020](marked/C-020.jpg)

**টাইলার মূর্তির মতো দাঁড়িয়ে** বৃষ্টিতে দাঁড়ানো টাইলার একটুও নড়ে না, শুধু একবার চোখ ফেলে।

- **Seen by:** senior-animator · **major** · acting · from: part · new
- **Problem:** Tyler stands outside in the rain from 34.0 to 36.7 s with one hand on his hip and does not change at all: the pose of 34.0 s is the pose of 35.4 s, no breath, no weight shift, no head movement; only one blink at 34.9 s.
- **Why it hurts:** The big reveal (the man was outside the whole time) is carried by a cut-out that looks like a shop dummy, so the moment has no feeling and no menace.
- **Fix:** Eyes open, slow breathing, a shift of weight, drops of water coming from his hair, a look at the window at "angry", the chin down at "suitcase".
- **Cause in the code:** src/film/scripts/basement.ts scene "window": tylerWet "stand" with sad 0.48; the eyes close when the blink hits at the cut.
- **Done when:** A strip at 0.25 s steps over 34 to 36.7 s shows the shoulders, head or hips of Tyler changing at least three times.

## C-019

![C-019](marked/C-019.jpg)

**টাইলার স্যুটকেস ধরে নেই** স্যুটকেসটা ঝুলছে, কোনো হাত হ্যান্ডেল ধরেনি।

- **Seen by:** 2d-animator · **major** · hands · from: part · new
- **Problem:** Tyler "was holding a suitcase" but no hand holds it. The case hangs in front of his thighs, one hand lies flat on its front side and the other hangs down on the left of his leg, there is no handle in a fist.
- **Why it hurts:** It is the hold of an object said in the voice. The case looks glued to him, and again nobody carries anything.
- **Fix:** One hand closes around a handle on top of the case, the arm taut and the shoulder lower on that side; the case swings a little and hangs with its bottom 5 cm above the ground; the other arm hangs free.
- **Cause in the code:** src/film/scripts/basement.ts scene "window": held: [{prop:"suitcase"}]; src/film/props.tsx suitcase has no handle anchor; src/hands has no grip for a handle.
- **Done when:** A still shows four fingers wrapped around a handle and the thumb on the other side.

## C-021

![C-021](marked/C-021.jpg)

**জেস ঝাপসা ভূতের মতো** টাইলারের দৃশ্যে জেস গলে যাওয়া দাগের মতো দেখায়।

- **Seen by:** viewer · **major** · camera · from: engine · new
- **Problem:** At 36.7 s the film pulls focus on Tyler and Jess becomes a pale, shapeless blur in the corner of the picture. She looks like a ghost or a rendering error.
- **Why it hurts:** The viewer sees the blur before Tyler. The soft focus is meant as depth, but a face that melts away is read as a mistake.
- **Fix:** Use a light blur (2 to 3 px) or none; keep Jess's outline sharp and darken or crop her rather than blur her.
- **Cause in the code:** src/film/scripts/basement.ts scene "window": soft: ["nora","jessWet"] in the shot at W("holding").
- **Done when:** At 36.8 s Jess's eye and hair edge can be seen.

## C-022

![C-022](marked/C-022.jpg)

**কফির দিকে তাকায় না** "আমি কফির দিকে তাকালাম" বলা হয়, কিন্তু চোখ ক্যামেরার দিকে।

- **Seen by:** director · **major** · acting · from: directing · new
- **Problem:** "I looked at my coffee": at 44.1 s Nora looks left with an angry face, at 45.9 s straight into the lens, and at 46.0 s the lids drop. She never looks down at the cup, which is at the lower right of the picture. The cup itself is only a corner of a saucer at the edge.
- **Why it hurts:** The voice describes a look at the coffee and gives the viewer nothing to see. The moment of shock after "living in your basement" is not played at all.
- **Fix:** Cut to the cup in the foreground with Nora's face behind it; her eyes go down to the cup on "coffee", the hand takes the cup, the steam wobbles with one breath. Before that, 1 s of silent shock (mouth half open, eyes wide) after "since March".
- **Cause in the code:** src/film/scripts/basement.ts scene "coffee": gaze to y 0.9, x 0.4, but the shot is closeUp("nora",{tight:true}) in which the cup is out of the frame.
- **Done when:** In the 12-frame strip of 44 to 47 s the eyes go to a cup that is in the frame.
- **Also at:** 44.1, 46.0

## C-024

![C-024](marked/C-024.jpg)

**গায়েব পনির আছেই দেখা যায়** "পনির হারিয়ে গেছে" বলা হয়, ছবিতে পনির পুরোটাই আছে।

- **Seen by:** viewer · **major** · place · from: directing · new
- **Problem:** For "all that missing cheese" the film cuts to a bright white kitchen counter with a whole wedge of cheese, a knife and crumbs on a board. The cheese is there; nothing is missing. The cut from the dark blue night to this pale, flat picture is also a jump in style.
- **Why it hurts:** The viewer reads "somebody is cutting cheese", the opposite of the sentence. The joke needs an absence: an empty shelf, a torn wrapper.
- **Fix:** Open fridge at night, a shelf with only an empty wrapper and a knife, a dim light from the fridge; or a plate with crumbs. Keep the night palette.
- **Cause in the code:** src/film/scripts/basement.ts scene "thought-cheese": prop cheese x1290 y596 over the kitchen set in "memory" mood; src/film/props.tsx Cheese draws the wedge and a wrapper.
- **Done when:** The picture shows a place where a cheese has clearly been taken away.
- **Also at:** 47.5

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

## C-023

![C-023](marked/C-023.jpg)

**শেষ ছবিতে হাসির জায়গাই নেই** "ভাড়া দিতে হবে" বলা হয়, কিন্তু টাইলার কোথাও নেই।

- **Seen by:** director · **major** · story · from: directing · new
- **Problem:** The last 3.5 seconds (55.6 to 59.8 s) show only Nora's face in a close-up, the same one as seven times before. Tyler, Jess and the empty third seat are never in the picture, so the joke "But he's paying rent" has nothing to land on. Jess's planned shocked reaction is not on screen.
- **Why it hurts:** The only laugh of the film is carried by the voice. The final picture is not the best picture.
- **Fix:** Wide shot at "Fine": Tyler's hand opens the diner door behind Nora, he sits where the third cup stands, Jess breathes out; then a close-up of Nora's dry half-smile at "rent."
- **Cause in the code:** src/film/scripts/basement.ts scene "push": shots medium/insert/closeUp/pushIn(closeUp nora); tylerWet has hideFrom: W("Nora,") and never returns.
- **Done when:** Somebody who sees the last three pictures says "Tyler sits down with them".

## C-025

![C-025](marked/C-025.jpg)

**ঠোঁটের নড়া কথার সাথে মেলে না** "পেয়িং" বলার সময় ঠোঁট প্রায় বন্ধ, কণ্ঠ চলছে।

- **Seen by:** 2d-animator · **major** · sync · from: engine · new
- **Problem:** The mouth is nearly closed for 0.4 s in the middle of a word: 57.4 to 57.8 s ("he's paying", the p and the ay are the loudest part) and 12.14 to 12.5 s ("Tyler"). The cue file holds one shape B (nearly shut) for these 400 ms.
- **Why it hurts:** It is the line that has to land: the voice says the loudest syllable while the lips are shut. Viewers feel it as a badly dubbed film.
- **Fix:** Rebuild the cue track so that no vowel gets B; give "paying" the shapes B-C-D-B and "Tyler" the shapes C-D-B-A; cap any shape at 150 ms; close the lips only on p b m.
- **Cause in the code:** public/audio/basement.cues.json (scripts/cues.mjs output): cue (57.4, 57.8, "B") and (12.19, 12.57, "B").
- **Done when:** A strip at 0.1 s steps over 57.2-58.1 shows a different mouth for each syllable.
- **Also at:** 12.3

## C-060

![C-060](marked/C-060.jpg)

**শুরুর দৃশ্য আর কথা মেলে না** পুলিশের কথা বলা হয়, ছবিতে রাতে দরজায় দাদী একা।

- **Seen by:** viewer · **major** · story · from: directing · new
- **Problem:** For the sentence "Last winter, my grandmother called the police on a vacuum cleaner" the first 2.3 seconds show Grandma at her open front door at night. There is no police, no vacuum, no cold, and the rest of the film then goes back to a sunny day.
- **Why it hurts:** The opening promises a police story and contradicts the next shot. A viewer cannot tell if the door scene is now, before or after.
- **Fix:** Open with the finished joke: Grandma in the doorway with the slipper, two officers on the porch, the robot at their feet, and let the voice carry us back; or open on the title object (the robot) and show the police later.
- **Cause in the code:** src/film/scripts/robot.ts scene "police" (the first scene, state doorOpen 1, police 1): the night door picture is used as the opening.
- **Done when:** The first shot shows what the first sentence says.

## C-061

![C-061](marked/C-061.jpg)

**শুধু টাইলারের পা, মুখ নেই** উপহার দেওয়ার দৃশ্যে ৩ সেকেন্ড মাথা ছাড়া দুটো পা।

- **Seen by:** director · **major** · staging · from: directing · new
- **Problem:** The gift is shown by Tyler's legs alone: three shots (7.0, 8.2 and 9.3 s, about 3.5 s) show his trousers and white shoes from the waist down beside the robot on the rug. He stands unmoving in all three. Nobody gives anything to Grandma; at 4.7 s he held the robot against his hip.
- **Why it hurts:** "It was a gift from my brother Tyler" is shown by a headless pair of legs. It is not funny, not warm and not clear.
- **Fix:** Tyler (full figure, smiling) puts the round robot on the floor in front of Grandma, bends, presses the button; the blue eyes light up; Grandma looks down with doubt. Face and robot in the same frame.
- **Cause in the code:** src/film/scripts/robot.ts scene "gift": the shot is framed at the waist of Tyler (src/film/framing.ts).
- **Done when:** In the gift scene we see Tyler's face and a hand putting the robot down.
- **Also at:** 7.0, 9.3

## C-063

![C-063](marked/C-063.jpg)

**রান্নাঘরের কথা, ছবিতে বসার ঘর** ঘটনা রান্নাঘরে, কিন্তু ছবিতে অন্য ঘর আর রোবট কোণে।

- **Seen by:** viewer · **major** · place · from: directing · new
- **Problem:** "At two in the morning she heard something moving in the kitchen": 12.8 to 14.5 s show a dark living-room corner with a table and a plant, the robot at the edge of the picture, and not a kitchen (no sink, no fridge). At 24.5 s the robot is in the bedroom corner instead.
- **Why it hurts:** The place in the sentence is not the place in the picture, and the robot seems to be everywhere in the house.
- **Fix:** A kitchen at night: the fridge light, a counter, the robot gliding across tiles in the middle of the frame, its blue eyes. Keep the robot in the kitchen set for the whole night sequence.
- **Cause in the code:** src/film/scripts/robot.ts scene "dark-hall" (set hallway, W("At",-6)): there is no kitchen set; the robot prop is at the border of the frame.
- **Done when:** A stranger says "kitchen" when he sees the picture.
- **Also at:** 24.5

## C-071

![C-071](marked/C-071.jpg)

**চপ্পল মুখের সামনে ধরা** দাদী চপ্পল দিয়ে নিজের নাক-মুখ ঢেকে রেখেছেন, কেন বোঝা যায় না।

- **Seen by:** viewer · **major** · prop · from: between-parts · new
- **Problem:** At 18.1 to 19.6 s the pink slipper that Grandma "grabbed" is held upright in front of her mouth and nose, like a fan or a face mask; only her eyes show above it. The hand that holds it is below the slipper, under her chin, and the sole faces the camera.
- **Why it hurts:** She is about to throw it at a burglar. A woman who hides behind her slipper looks like a joke the film did not intend, and the viewer cannot read what the slipper is for.
- **Fix:** Hold the slipper by the heel in the right hand, arm raised beside the head with the toe pointing forward (a throwing pose), or down at the hip while she looks at the door. Never in front of the face. Put the held-prop anchor of slipperUp at the hand, not at the chin.
- **Cause in the code:** src/film/scripts/robot.ts scene with held slipperUp (W("grabbed",12) to W("picked",6), close-up rosaPj); anchor of the prop "slipperUp" in src/character/Character.tsx / src/film/props.tsx and the "hold" pose of the close-up.
- **Done when:** A still at 18.4 s shows Grandma's whole face and a slipper in a hand beside the head.
- **Also at:** 18.1, 19.0, 19.6

## C-074

![C-074](marked/C-074.jpg)

**ফোন তোলার কথা, ছবিতে শুধু বাতি** "ফোন তুলল" বলা হয়, কিন্তু ছবিতে ফোনও নেই, হাতও নেই।

- **Seen by:** director · **major** · story · from: directing · new
- **Problem:** "Picked up the phone": the picture shows a lamp on a bedside table. There is no phone, no hand and no Grandma. In the next shot the phone is already at her ear.
- **Why it hurts:** The voice names a thing and an action, and the picture shows neither.
- **Fix:** The phone lies on the table, lit by the lamp. Grandma's hand comes in from the left, closes around it and lifts it out of the picture.
- **Cause in the code:** src/film/scripts/robot.ts: insert of the bedside table without the phone as a prop and without the hand action.
- **Done when:** A sheet of 19 to 20.5 s shows the phone, the hand on it, and the empty table.

## C-064

![C-064](marked/C-064.jpg)

**ফিসফিস বলে, মুখ হাঁ করে চেঁচায়** ফোনে ফিসফিসের সময় মুখ আর চোখ বড় করে খোলা, ফোন ধরা হাত নেই।

- **Seen by:** senior-animator · **major** · acting · from: part · new
- **Problem:** She is whispering ("there is a man in my house, and he is humming", 21.0 to 24.0 s) but her mouth is wide open and her eyes wide (22.2 s), with the phone held flat against the cheek at an angle (20.7 to 23.3 s) and no fingers around it.
- **Why it hurts:** A whisper is small and held close to the phone. A wide mouth reads as a scream, and a phone with no hand is a floating prop.
- **Fix:** Her hand around the phone, the phone upright against ear and mouth, the shoulder up, the mouth small and sideways, the eyes on the door; glance toward the sound on "humming".
- **Cause in the code:** src/film/scripts/robot.ts scene "arm" (W("grabbed",-4)) with quote rosaPj W("there",0,2) to W("humming."): fear expression with a large mouth; the phone is a held prop without a hand grip.
- **Done when:** The fingers wrap the phone and the mouth is smaller than in the speaking of a normal voice.
- **Also at:** 21.0, 23.3

## C-075

![C-075](marked/C-075.jpg)

**চপ্পল দাদীর শরীরের সমান** পায়ের চপ্পল ছোট, হাতেরটা বিশাল। আঙুল দিয়ে ধরাও নেই।

- **Seen by:** 2d-animator · **major** · prop · from: between-parts · new
- **Problem:** The slipper is as long as Grandma's whole upper body, and much larger than the slippers on her feet (31.5 s). It stands upright on an open palm; no finger holds it. "Grandma pointed at the kitchen", but she points at nothing.
- **Why it hurts:** It looks like a surfboard. The joke of the small weapon is gone, and the viewer wonders what the pink thing is.
- **Fix:** The same size as the slippers on her feet, about as long as her face. The fist closes around the heel, the toe points where she points: to the kitchen.
- **Cause in the code:** src/film/props.tsx slipper and slipperUp: drawn for the camera, not for the hand; no common scale with the shoes of src/character/.
- **Done when:** At 28.5 s the slipper is as long as her face and lies in a closed hand that points out of the picture.
- **Also at:** 18.4, 30.0, 37.4

## C-072

![C-072](marked/C-072.jpg)

**বুটের নিচে রোবট** রোবট 'ধাক্কা' দেয় না, বুটের নিচে ঢুকে থাকে।

- **Seen by:** 2d-animator · **major** · staging · from: part · new
- **Problem:** At 32.9 to 33.5 s the officer's black boot overlaps the robot: the toe of the boot is drawn over the grey rim of the robot and the robot's shadow runs under the boot. The robot does not squash, tilt or stop, and the boot does not lift. At 36.5 s the boot stands in the same place.
- **Why it hurts:** The line is "the robot bumped into his boot". The picture shows a boot standing on top of a machine, so the bump is not seen and the officer seems to step on it.
- **Fix:** Place the robot beside the boot with a gap of one finger, then let it travel one step into the boot, stop, give a small bounce back (4 frames) and let the boot rock a few pixels. Draw the robot in front of the boot or clearly beside it, with its own shadow.
- **Cause in the code:** src/film/scripts/robot.ts scene "bump": prop robot x position equals the boot x of the officer; the layer order of props and legs.
- **Done when:** A strip over 32.5 to 33.8 s shows a gap, a touch and a rebound; the robot is never under the boot.
- **Also at:** 32.9, 33.5, 36.5

## C-073

![C-073](marked/C-073.jpg)

**হাসিতে দাদীর থুতনি নেই** হাসার সময় দাদীর মাথা গলা থেকে খুলে যাওয়ার মতো লাগে।

- **Seen by:** 2d-animator · **major** · face · from: engine · new
- **Problem:** Grandma's laugh (39.2 s): the lower jaw and chin are cut away: the open mouth sits on the outline of the face, the chin line is missing and the head looks like a mask sliding off a thin neck stalk. The head is also tilted so far that it leaves the shoulders.
- **Why it hurts:** The laughing face is the happy end of the film, and it looks painful and slightly horrifying.
- **Fix:** For the laugh shape, move the jaw down as a separate piece that is still inside the head outline, draw the chin below the mouth, and cap the head tilt at about 12 degrees so the neck stays connected to the collar.
- **Cause in the code:** src/character/Character.tsx (mouth shape and jaw for expression "laugh", very old head); src/character/actions.ts "laugh" (head tilt).
- **Done when:** A still at 39.2 s shows a closed chin line under the open mouth and a neck that meets the collar.

## C-067

![C-067](marked/C-067.jpg)

**রোবটের সোয়েটার চেনা যায় না** সোয়েটার বলা হয়, ছবিতে সোনালি থালার মতো একটা জিনিস।

- **Seen by:** viewer · **major** · prop · from: part · new
- **Problem:** The robot "wearing a tiny knitted sweater" looks like a golden saucer with two handles. The sleeves stick out stiffly like taps, no wool or knit can be seen, and it stays small and far from the camera for all of 44.3 to 54.8 s.
- **Why it hurts:** The joke of the whole film is an object that cannot be read.
- **Fix:** Close-up of the round robot with a real knit: rib at the bottom, a cable pattern, two sleeve holes that the wheels stick out of, a button; Grandma's hand straightens it.
- **Cause in the code:** src/film/scripts/robot.ts scenes "morning" and "why" (hallway, day): the robot prop variant with a sweater is a flat ring in src/film/props.tsx; the shot is a wide.
- **Done when:** At 44.3 s one can say "a knitted sweater".
- **Also at:** 48.0, 54.0

## C-069

![C-069](marked/C-069.jpg)

**কথার সময় কেউ নড়ে না** দাদী আর নোরা প্রায় একই ছবিতে আটকে, শুধু ঠোঁট নড়ে।

- **Seen by:** senior-animator · **major** · acting · from: part · new
- **Problem:** Grandma, 47.8 to 50.2 s, has three nearly identical frames (heavy half-closed lids, the same palm-up hand), and Nora at 42.0 and 43.2 s is in the same pose with only the mouth moving. The palm-up hand is the one gesture of both women in all three films.
- **Why it hurts:** Nobody breathes, looks away or reacts; the dialogue is a talking head slide show.
- **Fix:** One new move per sentence: a shrug, a look at the robot, a head tilt, a hand on the armchair, a blink pattern; listener reactions in the cut-away.
- **Cause in the code:** src/film/scripts/robot.ts scenes "why" and "tender": quotes by rosa and few gaze or expression keys.
- **Done when:** In every second of 42 to 52 s something about the pose changes.
- **Also at:** 42.0, 43.2, 47.8

## C-068

![C-068](marked/C-068.jpg)

**শেষ ছবিটা স্থির আর ছোট** শেষ লাইন হাসির, কিন্তু শেষ ছবিতে কিছুই ঘটে না।

- **Seen by:** director · **major** · story · from: directing · new
- **Problem:** The last picture (53.7 to 54.8 s) is the robot far away on the rug, unchanged; the closing line "And he works so hard" has no picture of Grandma's face or the robot's eyes.
- **Why it hurts:** The last image of a comedy should be the best joke; here the film ends with a still picture in which nothing happens.
- **Fix:** Cut to the robot with the sweater doing its work: it bumps the wall, turns, goes on; Grandma's soft look from the armchair; hold 1 s.
- **Cause in the code:** src/film/scripts/robot.ts scene "tender": last shot is a wide of the rug.
- **Done when:** The last frame is a close-up with the robot and Grandma's look.

## C-050

![C-050](marked/C-050.jpg)

**শুরুটা দুজন মূর্তির মতো দাঁড়িয়ে** "দেরিতে ফিরি" বলার মতো কোনো দৃশ্য নেই।

- **Seen by:** director · **major** · acting · from: directing · new
- **Problem:** The opening (0 to 3 s) shows Nora and the husband standing a metre apart in the middle of the room, each in a stiff pose with the arms in front. Nobody talks, looks at the other or leaves. In the next picture Nora's close-up looks off to the right with a frown.
- **Why it hurts:** The line "my husband says he works late every Thursday" needs a husband who says it: a goodbye, a coat, a kiss on the cheek, a glance at the clock.
- **Fix:** Husband takes a coat from the hook and kisses her on the cheek, says it with a smile; Nora smiles and glances at the clock; the door closes; her smile drops. 3 shots, 5 seconds.
- **Cause in the code:** src/film/scripts/thursday.ts scene "home": two stand actions, no walk and no gesture.
- **Done when:** In the first 3 seconds the husband does something that can be named (leaving).
- **Also at:** 1.5

## C-048

![C-048](marked/C-048.jpg)

**চাবি বের করা দেখা যায় না** হাত ফ্রেমের নিচে কাটা পড়ে, চাবি বোঝা যায় না।

- **Seen by:** viewer · **major** · hands · from: directing · new
- **Problem:** "Took out a key": in the close shot (9.5 to 10.4 s) his hand hangs down and then leaves the picture; there is no key. At 10.5 s he suddenly holds a key as long as his forearm, away from the lock, and the door is already open.
- **Why it hurts:** The sentence asks for an object the viewer never sees; the same fault as the key of the basement film.
- **Fix:** Cut-in on the hand: the key between thumb and forefinger, turning in the lock, the lock clicking; frame it so the hand is in the middle of the picture.
- **Cause in the code:** src/film/scripts/thursday.ts scene "house": the key is a held prop and the shot is a tight profile in which the hand is below the frame.
- **Done when:** At 9.0 s a key in a hand is visible in the lock.

## C-043

![C-043](marked/C-043.jpg)

**হাসি নয়, মনে হয় চিৎকার** স্বামী ১.৫ সেকেন্ড হাঁ করে স্থির, হাসি জমে গেছে।

- **Seen by:** senior-animator · **major** · acting · from: part · new
- **Problem:** "Laughing the way he used to laugh with me": from 18.6 to 20.3 s the husband holds one wide-open mouth with half-closed eyes, and nothing moves: six frames in a row are the same picture. It reads as a shout, not a happy laugh.
- **Why it hurts:** The warm, painful memory of the story is shown as a frozen scream.
- **Fix:** A real laugh: the head goes back 3 degrees and forward again, shoulders bounce at 6 Hz, the mouth opens and closes with the beat, the eyes squeeze shut on each peak, the child looks up at him.
- **Cause in the code:** src/film/scripts/thursday.ts scene "dining": sam expression "laugh" from W("laughing",-4) to W("me.",-6) with no motion keys, only the fixed laugh mouth.
- **Done when:** A 12-frame strip of 18 to 20 s shows 3 or more different mouth sizes and the shoulders moving.
- **Also at:** 18.7, 20.2

## C-047

![C-047](marked/C-047.jpg)

**দরজায় কড়া নাড়ার মতো লাগে না** নোরা হাতল ছুঁয়ে হাত নাড়ে, দরজায় আঘাত নেই।

- **Seen by:** senior-animator · **major** · motion · from: part · new
- **Problem:** "So I knocked": Nora lifts a fist to the height of the door knob and moves it a few centimetres near the knob (21.6 to 22.6 s). She does not touch the panel, her arm does not swing back, and there is no body move.
- **Why it hurts:** It looks like she is trying to turn the knob or checking her watch. A knock has a back-swing, a hit and a stop.
- **Fix:** Raise the forearm to head height, swing 3 times toward the panel with a hit on each (a 2 px shake of the door), the shoulder follows; hold the last pose while the door opens.
- **Cause in the code:** src/film/scripts/thursday.ts scene "door": action "knock" at W("knocked",-6); the arm goes to knob height beside the knob, the door has no hit reaction (src/character/actions.ts "knock").
- **Done when:** A strip shows 3 distinct hits on the wood.

## C-045

![C-045](marked/C-045.jpg)

**দুজনেরই মুখ খোলা, কে বলছে বোঝা যায় না** মহিলা কথা বলছে, নোরারও মুখ হাঁ করা।

- **Seen by:** viewer · **major** · sync · from: part · new
- **Problem:** The woman says "You must be Nora" (25.45 to 26.5 s). Nora, who only listens, has her mouth wide open from 24.4 to 26.2 s, while the woman's lips hardly move until the word "Nora". The viewer sees the wrong person speak.
- **Why it hurts:** The viewer cannot tell who speaks. It looks like both women are speaking at once; the reaction is read as a speech.
- **Fix:** A listener keeps the mouth closed: put Nora's surprise in the eyes and brows (eyes wide, brows up) and a small breath; no mouth shapes unless her own quote is on.
- **Cause in the code:** src/film/scripts/thursday.ts scene "door": Nora has expression "surprise" from W("smiled",8) and "worry" at W("Nora,",10); the expression mouth is drawn while the woman speaks (listen is not set to false).
- **Done when:** In a strip of 24 to 27 s only the speaker's mouth changes shape.
- **Also at:** 24.0

## C-046

![C-046](marked/C-046.jpg)

**হাতের জট, কার হাত বোঝা যায় না** তিনজনের হাত এক লাইনে জমে আছে।

- **Seen by:** 2d-animator · **major** · hands · from: part · new
- **Problem:** In the three-shot (27.0 and 28.5 s) the three people's hands form one pile at waist height: five flat hands pointing sideways in a row, the woman's two hands crossing in front of the husband's two. It is not clear whose hand is whose or what they are doing.
- **Why it hurts:** The hands carry the argument of the scene (the woman is explaining, the husband is hiding), but they read as a mess.
- **Fix:** One clear gesture per person: the woman's open hand toward Nora, the husband's hand rubbing his neck or one hand in a pocket, Nora's fists. Place the hands apart so that each can be followed from the shoulder.
- **Cause in the code:** src/film/scripts/thursday.ts scene "reveal": all three use the same "talk" gesture and stand shoulder to shoulder at nearly the same y.
- **Done when:** In the three-shot each of the hands can be traced to a different shoulder.
- **Also at:** 27.0

## C-028

![C-028](marked/C-028.jpg)

**ক্লোজ-আপে বাকি ঘরটা হারিয়ে যায়** প্রতিটা ক্লোজ-আপে একই বিশাল লাল গাড়ি, টেবিল নেই।

- **Seen by:** viewer · **minor** · camera · from: directing · new
- **Problem:** The diner close-ups put a person in front of a huge, blurred red or blue car, with the window sill running behind her chest. There is no table, no booth back and no sense of where the other person is.
- **Why it hurts:** Every close-up in the diner has the same room: the viewer loses the space and the shots feel like one picture with different faces. (This is the cause side of C-006.)
- **Fix:** Show the table edge, the cup, the other person's shoulder in front (over-the-shoulder shots), and shrink the cars to a small size behind the glass.
- **Cause in the code:** src/scene/sets/diner.tsx car scale in the window; src/film/shots.ts closeUp() with toward.
- **Done when:** Each close-up shows an object that says where the other person is.

## C-016

![C-016](marked/C-016.jpg)

**দোকানের সাইনবোর্ড উল্টো লেখা** জানালায় EAT আর COFFEE উল্টো করে লেখা।

- **Seen by:** 2d-animator · **minor** · text · from: part · new
- **Problem:** The sign "EAT COFFEE · PIE" in the diner window is written backwards (the E of EAT is reversed, "COFFEE · PIE" is mirror writing).
- **Why it hurts:** It tells the viewer that the picture is flipped or sloppy; mirror writing is one of the first things people notice.
- **Fix:** The text is meant to be read from the street, but the viewer is inside, so mirror writing is right physically - then make it larger and put it where it is seen from outside only, or draw it in plain order (reading from inside) and leave the street side out.
- **Cause in the code:** src/scene/sets/diner.tsx line ~145: the group has transform scale(-1 1) on purpose.
- **Done when:** The lettering reads correctly left-to-right at 32 s.
- **Also at:** 20.4, 34.0

## C-065

![C-065](marked/C-065.jpg)

**হাসির লাইনের সময় ভুল ছবি** 'নিরস্ত্র' কথাটার আগেই ছবি রোবট থেকে সরে যায়।

- **Seen by:** director · **minor** · camera · from: directing · new
- **Problem:** The film's last joke "I believe he is unarmed" (36.5 to 37.85 s) is shown over a shot of the officer's legs and the robot at his boot only until 37.0 s; at 37.4 s the picture cuts to Grandma's blank face, so the word "unarmed" (37.27 s) lands on a reaction that has nothing to do with it. The officer's mouth is on screen only for "Ma'am" (34.7 s).
- **Why it hurts:** The robot at the boot is the picture that makes the line funny, and it leaves the screen about 0.3 s before the word it belongs to.
- **Fix:** Hold the legs-and-robot picture until 37.9 s, then cut to Grandma at 38.0 s; or cut back to the officer in profile on "he is", with the robot visible at the bottom of the frame for "unarmed".
- **Cause in the code:** src/film/scripts/robot.ts scene "bump": the cut to Grandma is timed at W("is",0) instead of after W("unarmed.",1).
- **Done when:** At the word "unarmed" the robot and the boot are on screen.
- **Also at:** 34.7

## C-066

![C-066](marked/C-066.jpg)

**রাত দুটোয় দিনের কাপড়ে নোরা** "হাসতে হাসতে কেঁদে ফেললাম" — কান্না নেই, পোশাকও মেলে না।

- **Seen by:** viewer · **minor** · logic · from: directing · new
- **Problem:** "We laughed until we cried": Nora and Tyler stand in Grandma's hall at 2:10 in the morning in their day clothes (Nora in a jean jacket with a yellow shirt), the officers have gone, nobody wipes a tear, and Nora was not there in the story told so far.
- **Why it hurts:** The viewer wonders where they came from and why they are dressed. There are no tears, so "until we cried" is not shown.
- **Fix:** Make it the next morning at the table in pyjamas, or show Nora in a coat over a nightdress arriving by car; add tears on the cheeks, a hand wiping the eye, Grandma's dry look.
- **Cause in the code:** src/film/scripts/robot.ts scene "laugh" (set hallway, mood night): nora and tyler with default day outfits.
- **Done when:** The clothes and the clock fit the hour, and a tear is visible.
- **Also at:** 38.5

## C-070

![C-070](marked/C-070.jpg)

**শীতের কথা, ছবিতে গ্রীষ্ম** "শীতকাল" বলা হয়, জানালায় সবুজ পাহাড় আর ফুল।

- **Seen by:** viewer · **minor** · place · from: part · new
- **Problem:** "Last winter": the film shows a green hill, a vase of flowers and a sunny window (10.5 s) and not one coat, snow or breath of cold. At 44 to 54 s the sweater joke depends on cold.
- **Why it hurts:** The weather contradicts the first sentence and the last one ("It gets cold at night").
- **Fix:** Dark blue window with snow falling outside, a scarf on the hook, frost at the panes, a radiator.
- **Cause in the code:** src/film/scripts/robot.ts scene "robot-intro" and "gift" use set livingRoom with mood "day"; the set has a green window and flowers.
- **Done when:** Frame at 10.5 s shows snow or bare trees.
- **Also at:** 10.5

## C-049

![C-049](marked/C-049.jpg)

**ছেলেটির গলা সরু নলের মতো** বাচ্চার মাথা বড়, গলা সরু ডাণ্ডার মতো লম্বা।

- **Seen by:** 2d-animator · **minor** · body · from: part · new
- **Problem:** The boy (16.2 to 17.2 s) has a head as big as an adult's with a spiky hairdo and a very thin neck, about a third of the head's width, and his hands rest open and flat at belt height without holding the chair. In the dining shot (17.3 s) he is half the husband's height but has the same head size.
- **Why it hurts:** The child looks like a puppet with a head put on a pole.
- **Fix:** Give the child a shorter, thicker neck, shoulders closer to the ears, round cheeks and a lower body size (about 0.6); let him move (heel rock, a look at the plates).
- **Cause in the code:** src/character/proportions.ts child and teen build; src/shared design of the boy.
- **Done when:** A still of the boy shows a neck as short as the chin's height.
- **Also at:** 17.3
