#!/usr/bin/env bash
# Runs every test file (src/**/*.test.ts, *.test.tsx). Usage: npm test
cd "$(git rev-parse --show-toplevel)" || exit 1
failed=0
while IFS= read -r file; do
  if out="$(npx tsx "$file" 2>&1)"; then echo "ok    $file"; else echo "FAIL  $file"; echo "$out" | tail -20; failed=1; fi
done < <(find src -name '*.test.ts' -o -name '*.test.tsx' | sort)
exit $failed
