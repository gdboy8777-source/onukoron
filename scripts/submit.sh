#!/usr/bin/env bash
# Checks, pushes and opens a pull request. Usage: GH_TOKEN=... scripts/submit.sh <1|2|3> "Title"
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
agent="${1:-}"
title="${2:-}"
[[ -n "$agent" && -n "$title" ]] || { echo "Usage: $0 <1|2|3> \"Title\"" >&2; exit 2; }
: "${GH_TOKEN:?Set GH_TOKEN to the token from your prompt}"
export GH_TOKEN

bash scripts/preflight.sh "$agent"

repo="gdboy8777-source/onukoron"
api="${GITHUB_API:-https://api.github.com}"
branch="$(git branch --show-current)"
round="${branch##*-}"

# The helper reads the token from the environment, so it is never saved in .git/config.
git -c credential.helper= \
    -c credential.helper='!f() { echo username=x-access-token; echo "password=$GH_TOKEN"; }; f' \
    push origin "HEAD:refs/heads/$branch"

AGENT="$agent" ROUND="$round" TITLE="$title" BRANCH="$branch" API="$api" REPO="$repo" python3 - <<'PY'
import json, os, sys, urllib.error, urllib.request
e = os.environ
url = f"{e['API']}/repos/{e['REPO']}/pulls"

def call(url, data=None):
    req = urllib.request.Request(url, data=json.dumps(data).encode() if data else None, headers={
        "Authorization": f"Bearer {e['GH_TOKEN']}",
        "Accept": "application/vnd.github+json",
        "User-Agent": "onukoron-submit",
    })
    with urllib.request.urlopen(req, timeout=30) as res:
        return json.load(res)

try:
    owner = e["REPO"].split("/")[0]
    existing = call(f"{url}?state=open&head={owner}:{e['BRANCH']}")
    if existing:
        print("Updated pull request:", existing[0]["html_url"])
    else:
        with open(f"reports/agent-{e['AGENT']}/round-{e['ROUND']}.md", encoding="utf-8") as f:
            body = f.read()[:60000]
        pr = call(url, {"title": f"[Agent {e['AGENT']}, round {e['ROUND']}] {e['TITLE']}",
                        "head": e["BRANCH"], "base": "main", "body": body})
        print("Opened pull request:", pr["html_url"])
except OSError as err:  # includes HTTPError, URLError and timeouts
    detail = err.read().decode()[:300] if isinstance(err, urllib.error.HTTPError) else ""
    print(f"Branch was pushed, but the pull request failed: {err} {detail}", file=sys.stderr)
    print(f"Open it by hand: https://github.com/{e['REPO']}/compare/main...{e['BRANCH']}?expand=1", file=sys.stderr)
    sys.exit(1)
PY
