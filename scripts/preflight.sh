#!/usr/bin/env bash
# Checks committed work before a push. Usage: scripts/preflight.sh <1|2|3> [--draft]
# --draft skips the checks that only matter for a finished task.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
source scripts/lib.sh
need_agent "${1:-}"; agent="$1"; draft="${2:-}"

fail=0
bad() { echo "FAIL: $*" >&2; fail=1; }

git fetch -q origin main 2>/dev/null || echo "WARNING: could not reach GitHub; checking against the last known main." >&2
base="$(git merge-base origin/main HEAD)"
branch="$(git branch --show-current)"
[[ "$branch" =~ ^agent-$agent/round-[0-9]+$ ]] || bad "branch is '$branch'; expected agent-$agent/round-<R>"

owned=()
while read -r folder; do owned+=("$folder"); done < <(owned_folders "$agent")

count=0
while IFS= read -r -d '' file; do
  count=$((count + 1))
  ok=0
  for folder in "${owned[@]}"; do [[ "$file" == "$folder"* ]] && ok=1; done
  [[ $ok == 1 ]] || bad "$file is outside your folders (see OWNERS)"
  if size="$(git cat-file -s "HEAD:$file" 2>/dev/null)" && (( size > 5000000 )); then
    bad "$file is larger than 5 MB"
  fi
done < <(git diff --name-only --no-renames -z "$base" HEAD)

# Search every commit: a secret deleted later is still public in the history.
if git log -p --format='%B' "$base..HEAD" | has_token; then
  bad "a GitHub token is in your commits; do not push. Recreate the branch without it"
fi

if [[ "$draft" != "--draft" ]]; then
  dir="reports/agent-$agent/round-${branch##*-}"
  (( count > 0 )) || bad "no committed changes"
  [[ -z "$(git status --porcelain)" ]] || bad "there are unsaved files; run scripts/save.sh or remove them"
  [[ -f "$dir/REPORT.md" ]] || bad "missing $dir/REPORT.md"
  while IFS= read -r -d '' json; do
    python3 -m json.tool "$json" >/dev/null 2>&1 || bad "$json is not valid JSON"
  done < <(find "$dir" -name '*.json' -print0 2>/dev/null)

  # The user judges the work by watching it.
  if (( ${branch##*-} >= 3 )); then
    for f in showreel.json showreel.mp4; do
      [[ -f "$dir/$f" ]] || bad "missing $dir/$f; see AGENTS.md, section 5"
    done
  fi
  if clips="$(du -cb "$dir"/clips/*.mp4 2>/dev/null | tail -1 | cut -f1)" && (( ${clips:-0} > 10000000 )); then
    bad "the clips are larger than 10 MB together"
  fi

  if ! git diff --quiet "$base" HEAD -- src; then
    for folder in "${owned[@]}"; do
      [[ "$folder" == src/* && -d "$folder" ]] || continue
      [[ "$folder" == src/film/ ]] && continue  # puts the parts together, so it may import them all
      others="$(printf '%s\n' character face scene | grep -vx "$(basename "$folder")" | paste -sd'|')"
      # demos and tests may use the real parts of others
      if grep -rnE --exclude=demos.tsx --exclude='*.test.ts' --exclude='*.test.tsx' "from ['\"](\.\./)+($others)" "$folder"; then bad "import from ../shared only, not from another agent's folder"; fi
    done
    [[ -d node_modules ]] || npm ci
    npm run -s check || bad "npm run check failed"
  fi
fi

[[ $fail == 0 ]] || exit 1
echo "Checks passed ($count files)."
