#!/usr/bin/env bash
# Saves work in progress to GitHub. Usage: scripts/save.sh <1|2|3> "What you did"
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
source scripts/lib.sh
need_agent "${1:-}"; agent="$1"; message="${2:-}"
[[ -n "$message" ]] || { echo "Usage: $0 <1|2|3> \"What you did\"" >&2; exit 2; }

branch="$(git branch --show-current)"
[[ "$branch" =~ ^agent-$agent/round-[0-9]+$ ]] || { echo "You are on '$branch'. Run scripts/start.sh $agent first." >&2; exit 1; }
progress="reports/agent-$agent/round-${branch##*-}/PROGRESS.md"
[[ -f "$progress" ]] || { echo "Missing $progress. Run scripts/start.sh $agent." >&2; exit 1; }
set_state "$progress" "IN PROGRESS"

git reset -q
while read -r folder; do
  if [[ -e "$folder" ]]; then git add -A -- "$folder"; fi
done < <(owned_folders "$agent")

if git diff --cached | has_token; then
  git reset -q
  echo "NOT SAVED: a GitHub token is in your files. Remove it, then save again." >&2
  exit 1
fi
git diff --cached --quiet || git commit -qm "$message"

bash scripts/preflight.sh "$agent" --draft
if ! push_branch; then
  echo "NOT ON GITHUB YET: committed locally, but the push failed. Run this script again soon." >&2
  exit 1
fi
echo "Saved to GitHub: https://github.com/$REPO/tree/$branch"
left="$(git status --porcelain)"
if [[ -n "$left" ]]; then echo "WARNING: these files are outside your folders and were NOT saved:"; echo "$left"; fi
