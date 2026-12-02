#!/usr/bin/env bash
# Render a single frame as PNG for fast visual checks. Usage: bash scripts/still.sh <Comp> <frame> [out.png]
set -euo pipefail
COMP="$1"; FRAME="$2"; OUT="${3:-renders/stills/${COMP}-${FRAME}.png}"; mkdir -p "$(dirname "$OUT")"
B=(); CAND=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell 2>/dev/null | head -1 || true)
[[ -n "${REMOTION_BROWSER:-$CAND}" ]] && B=(--browser-executable="${REMOTION_BROWSER:-$CAND}")
npx remotion still src/index.ts "$COMP" "$OUT" --frame="$FRAME" "${B[@]}" --log=error
echo "STILL: $OUT"
