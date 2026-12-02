#!/usr/bin/env bash
# Fails if tracked files are too large or look like secrets. Runs in CI (guard.yml) and before commits.
set -euo pipefail
FAIL=0; MAX_MB=${MAX_MB:-15}
while IFS= read -r f; do
  [[ -f "$f" ]] || continue
  s=$(stat -c %s "$f")
  if (( s > MAX_MB*1024*1024 )); then echo "TOO LARGE (>${MAX_MB}MB): $f"; FAIL=1; fi
  case "$f" in *.mp4|*.mov|*.MOV|*.mkv|*.MP4) echo "VIDEO FILE TRACKED (use Releases): $f"; FAIL=1;; esac
done < <(git ls-files)
if git ls-files -z | xargs -0 grep -lIE '(sk-[A-Za-z0-9]{32,}|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36}|xox[baprs]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----)' 2>/dev/null | grep -v '^scripts/guard.sh$'; then
  echo "POSSIBLE SECRET in files above"; FAIL=1
fi
[[ $FAIL == 0 ]] && echo "guard: OK" || exit 1
