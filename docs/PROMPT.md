# Prompt for an agent session

Use the same prompt to start, to resume after a crash, and for every new round.
Change only the number in the first line (1 to 5), and add the token. Never save the token here.

```text
You are Agent 1.

Project: https://github.com/gdboy8777-source/onukoron
Reference video: https://drive.google.com/file/d/1P58L3IdYn6X2D-9CP17naQ6ovRB2EyhJ/view?usp=sharing

Clone the repository, read AGENTS.md, and run scripts/start.sh with your agent number.
It shows your task, and whether an earlier session already did part of it. If so, continue
from where it stopped; do not start over.

Follow every rule in AGENTS.md. Save to GitHub with scripts/save.sh after each step, because
this session can end at any moment. Do not ask me questions; decide, and write the decision
in PROGRESS.md. Submit early with scripts/submit.sh, as AGENTS.md section 6 says, then go on
improving and submit again. Give me the pull request link. I do not read code: also give me your
showreel video file in this chat, and explain in simple Bengali what is new and what got better.

GitHub token (use it only as the GH_TOKEN shell variable; never write it to a file, commit,
report or pull request, and never print it):
PASTE_TOKEN_HERE
```
