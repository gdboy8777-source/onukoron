# Sync table of film-robot (round 5)

Measured by `npx tsx src/film/robot.test.ts --table`: the offset of every picture from the start of its word, in frames at 60 fps (negative = earlier). Allowed: -6 to +3.

| What | Word | plus (frames) | Result |
|---|---|---|---|
| scene police shot 1 | "vacuum" | -4 | ok |
| scene robot-intro start | end of "vacuum" | 3 | ok |
| scene gift start | "It" | 0 | ok |
| scene gift shot 1 | "Tyler." | 0 | ok |
| scene gift shot 2 | "little" | -6 | ok |
| scene gift shot 3 | "Nobody" | -6 | ok |
| scene dark-hall start | "At" | -6 | ok |
| scene wake start | "heard" | -6 | ok |
| scene wake shot 1 | "sat" | 0 | ok |
| scene arm start | "grabbed" | -4 | ok |
| scene arm shot 1 | "slipper," | -4 | ok |
| scene arm shot 2 | "picked" | -4 | ok |
| scene arm shot 3 | "phone," | -4 | ok |
| scene arm shot 4 | "and" | 0 | ok |
| scene arm shot 5 | "he" | 0 | ok |
| scene arm quote 0 from | "there" #2 | 0 | ok |
| scene arm quote 0 to | end of "humming." | 0 | ok |
| scene officers start | "Ten" | 0 | ok |
| scene officers shot 1 | "two" #2 | 0 | ok |
| scene officers shot 2 | "front" | 0 | ok |
| scene hall-point start | "Grandma" #2 | -6 | ok |
| scene hall-point shot 1 | "pointed" | 0 | ok |
| scene hall-point shot 2 | "kitchen." #2 | 0 | ok |
| scene hall-point shot 3 | "One" | 0 | ok |
| scene bump start | "robot." #2 | 0 | ok |
| scene bump shot 1 | "bumped" | 0 | ok |
| scene bump shot 2 | "boot." | 0 | ok |
| scene bump shot 3 | "Ma'am," | 0 | ok |
| scene bump quote 0 from | "Ma'am," | 0 | ok |
| scene bump quote 0 to | end of "Ma'am," | 0 | ok |
| scene bump quote 1 from | "I" | 0 | ok |
| scene bump quote 1 to | end of "unarmed." | 0 | ok |
| scene laugh start | "We" | 0 | ok |
| scene laugh shot 1 | "until" | 0 | ok |
| scene laugh shot 2 | "cried." | 0 | ok |
| scene morning start | "But" | 0 | ok |
| scene morning shot 1 | "wearing" | 0 | ok |
| scene why start | "I" #3 | 0 | ok |
| scene why shot 1 | "She" #4 | 0 | ok |
| scene tender start | "It" #3 | 0 | ok |
| scene tender shot 1 | "she" #5 | 0 | ok |
| scene tender shot 2 | "And" #3 | 0 | ok |
| scene tender shot 3 | "hard." | -6 | ok |
| scene tender quote 0 from | "It" #3 | 0 | ok |
| scene tender quote 0 to | end of "night," | 0 | ok |
| scene tender quote 1 from | "And" #3 | 0 | ok |
| scene tender quote 1 to | end of "hard." | 0 | ok |
| sound 1 sfx/vacuum.wav | "cleans" | -6 | ok |
| sound 2 sfx/night.wav | "At" | -6 | ok |
| sound 3 sfx/vacuum.wav | "At" | -6 | ok |
| sound 4 sfx/creak.wav | "sat" | 0 | ok |
| sound 5 sfx/rustle.wav | "grabbed" | 0 | ok |
| sound 6 sfx/phone.wav | "picked" | 0 | ok |
| sound 7 sfx/vacuum.wav | "he" | 0 | ok |
| sound 8 sfx/siren.wav | "Ten" | 0 | ok |
| sound 9 sfx/doorbell.wav | "door." | 0 | ok |
| sound 10 sfx/door-open.wav | "front" | 0 | ok |
| sound 11 sfx/vacuum.wav | "robot." #2 | 0 | ok |
| sound 12 sfx/bump.wav | "bumped" | 0 | ok |
| sound 13 sfx/vacuum.wav | "found" | 0 | ok |
| sound 14 sfx/room.wav | "But" | 0 | ok |
