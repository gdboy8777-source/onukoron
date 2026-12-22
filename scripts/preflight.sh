#!/usr/bin/env bash
# Checks an agent's committed work before it is pushed. Usage: scripts/preflight.sh <1|2|3>
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
agent="${1:-}"
[[ "$agent" =~ ^[123]$ ]] || { echo "Usage: $0 <1|2|3>" >&2; exit 2; }

fail=0
bad() { echo "FAIL: $*" >&2; fail=1; }

git fetch -q origin main
base="$(git merge-base origin/main HEAD)"
branch="$(git branch --show-current)"

[[ "$branch" =~ ^agent-$agent/round-[0-9]+$ ]] || bad "branch is '$branch'; expected agent-$agent/round-<R>"
[[ -z "$(git status --porcelain)" ]] || bad "there are uncommitted files; commit or remove them"

owned=()
while read -r who dir; do
  if [[ "$who" == "$agent" ]]; then owned+=("$dir"); fi
done < <(git show origin/main:OWNERS)

count=0
while IFS= read -r -d '' file; do
  count=$((count + 1))
  ok=0
  for dir in "${owned[@]}"; do [[ "$file" == "$dir"* ]] && ok=1; done
  [[ $ok == 1 ]] || bad "$file is outside your folders (see OWNERS)"
  if size="$(git cat-file -s "HEAD:$file" 2>/dev/null)" && (( size > 5000000 )); then
    bad "$file is larger than 5 MB"
  fi
done < <(git diff --name-only --no-renames -z "$base" HEAD)
(( count > 0 )) || bad "no committed changes"

round="${branch##*-}"
[[ -f "reports/agent-$agent/round-$round.md" ]] || bad "missing reports/agent-$agent/round-$round.md"

# Search every commit: a secret deleted later is still public in the history.
history="$(git log -p --format='%B' "$base..HEAD")"
if grep -aEq 'github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{30,}' <<<"$history" ||
   { [[ -n "${GH_TOKEN:-}" ]] && grep -aFq -- "$GH_TOKEN" <<<"$history"; }; then
  bad "a GitHub token is in your commits; do not push. Recreate the branch without it"
fi

[[ $fail == 0 ]] || exit 1
echo "Preflight passed ($count files)."
