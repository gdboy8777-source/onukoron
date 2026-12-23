#!/usr/bin/env bash
# Downloads the reference video to work/reference.mp4 (ignored by Git) and verifies it.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
id="1P58L3IdYn6X2D-9CP17naQ6ovRB2EyhJ"
md5="0dab21667e864389771f4e55f9f3fa98"
file="work/reference.mp4"
mkdir -p work

verify() { [[ -f "$file" ]] && python3 -c 'import hashlib,sys
h=hashlib.md5()
with open(sys.argv[1],"rb") as f:
    for b in iter(lambda:f.read(1<<20),b""): h.update(b)
sys.exit(h.hexdigest()!=sys.argv[2])' "$file" "$md5"; }

if ! verify; then
  curl -fL --retry 3 -o "$file" "https://drive.usercontent.google.com/download?id=$id&export=download&confirm=t" || true
fi
if ! verify; then
  echo "Direct download failed; trying gdown."
  rm -f "$file"
  python3 -m pip install -q gdown && python3 -m gdown "$id" -O "$file" || true
fi
verify || { echo "FAILED: could not download the video. Write this in PROGRESS.md and tell the user." >&2; exit 1; }
echo "Ready: $file"
