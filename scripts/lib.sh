# Shared helpers. Source this file; do not run it.
REPO="gdboy8777-source/onukoron"

need_agent() { [[ "${1:-}" =~ ^[1-7]$ ]] || { echo "The first argument must be your agent number: 1 to 5, 6 for the critic, or 7 for the finisher" >&2; exit 2; }; }

# Reads "Key: value" from a task or progress file on stdin.
field() { sed -n "s/^$1: *//p" | head -1 | tr -d '\140\r' | sed 's/ *$//'; }

# Succeeds if the text on stdin contains a GitHub token.
has_token() {
  local text; text="$(cat)"
  grep -aEq 'github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{30,}' <<<"$text" && return 0
  [[ -n "${GH_TOKEN:-}" ]] && grep -aFq -- "$GH_TOKEN" <<<"$text"
}

owned_folders() { git show origin/main:OWNERS | awk -v a="$1" '$1 == a {print $2}'; }

# Pushes the current branch. The token comes from the environment and is never saved.
push_branch() {
  : "${GH_TOKEN:?Set GH_TOKEN to the token from your prompt}"
  export GH_TOKEN
  git -c credential.helper= \
      -c credential.helper='!f() { echo username=x-access-token; echo "password=$GH_TOKEN"; }; f' \
      push -q origin "HEAD:refs/heads/$(git branch --show-current)"
}

set_state() { sed -i.bak "s/^State: .*/State: $2/" "$1" && rm -f "$1.bak"; }
