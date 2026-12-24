#!/usr/bin/env bash
# Starts OR resumes an agent's current task. Usage: scripts/start.sh <1-7>
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
source scripts/lib.sh
need_agent "${1:-}"; agent="$1"

git config user.name "agent-$agent"
git config user.email "agent-$agent@users.noreply.github.com"
# Pushes with videos can hang without a larger buffer.
git config http.postBuffer 52428800
git config http.version HTTP/1.1
git fetch -q --prune origin

task="$(git show "origin/main:docs/tasks/agent-$agent.md")"
status="$(field Status <<<"$task")"
round="$(field Round <<<"$task")"
[[ "$round" =~ ^[0-9]+$ ]] || { echo "STOP: the task file has no round number. Tell the user to ask the manager." >&2; exit 1; }
branch="agent-$agent/round-$round"
dir="reports/agent-$agent/round-$round"

case "$status" in
  READY|"CHANGES REQUESTED") ;;
  *) echo "STOP: task status is '$status'. There is nothing for you to do. Tell the user to ask the manager."; exit 3 ;;
esac

mode="RESUMED"
if git show-ref -q --verify "refs/heads/$branch"; then
  git switch -q "$branch"
  if git show-ref -q --verify "refs/remotes/origin/$branch"; then
    git merge -q --no-edit "origin/$branch" || { git merge --abort || true; echo "STOP: local and GitHub copies of $branch conflict." >&2; exit 1; }
  fi
elif git show-ref -q --verify "refs/remotes/origin/$branch"; then
  git switch -q -c "$branch" --track "origin/$branch"
else
  git switch -q -c "$branch" --no-track origin/main
  mode="NEW"
fi

# Bring in the latest rules and task text.
if ! git merge -q --no-edit origin/main; then
  git merge --abort || true
  echo "WARNING: could not merge main; continuing on the branch as it is." >&2
fi

if [[ ! -f "$dir/PROGRESS.md" ]]; then
  mkdir -p "$dir"
  sed -e "s/<N>/$agent/g" -e "s/<R>/$round/g" reports/PROGRESS_TEMPLATE.md > "$dir/PROGRESS.md"
fi

state="$(field State < "$dir/PROGRESS.md")"
# Submitted early, with open steps: a new session goes on and updates the same pull request.
if [[ "$state" == SUBMITTED* && "$status" == "READY" ]] && ! grep -q '^- \[[ ~]\]' "$dir/PROGRESS.md"; then
  echo "STOP: this task is already submitted and waits for the manager. Tell the user to ask the manager to review it."
  exit 3
fi

echo "=================================================="
echo "$mode: agent $agent, round $round, branch $branch"
echo "Your task:     docs/tasks/agent-$agent.md   (status: $status)"
echo "Your progress: $dir/PROGRESS.md"
echo "=================================================="
if [[ "$mode" == "RESUMED" ]]; then
  echo "An earlier session worked on this. Do NOT start over. Its saved commits:"
  git log --oneline --no-merges origin/main..HEAD | head -20
  echo; cat "$dir/PROGRESS.md"
fi
if [[ "$status" == "CHANGES REQUESTED" ]]; then
  echo; echo "The manager wants changes:"; sed -n '/^## Manager review/,$p' "docs/tasks/agent-$agent.md"
fi
echo
echo "Next: read the task, update PROGRESS.md, then run: bash scripts/save.sh $agent \"what you did\""
