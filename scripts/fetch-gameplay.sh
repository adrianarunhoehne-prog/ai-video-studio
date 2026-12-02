#!/usr/bin/env bash
# Downloads raw gameplay into public/gameplay/ (never committed).
#   bash scripts/fetch-gameplay.sh                 → all assets of release "gameplay"
#   bash scripts/fetch-gameplay.sh <tag>           → assets of another release tag
#   bash scripts/fetch-gameplay.sh --url <URL> [name.mp4]  → direct link (Dropbox ?dl=1, etc.)
set -euo pipefail
DEST=public/gameplay; mkdir -p "$DEST"
if [[ "${1:-}" == "--url" ]]; then
  NAME="${3:-$(basename "${2%%\?*}")}"; curl -fL --retry 3 -o "$DEST/$NAME" "$2"; echo "$DEST/$NAME"; exit 0
fi
TAG="${1:-gameplay}"
gh release download "$TAG" --dir "$DEST" --skip-existing
ls -la "$DEST"
# Normalize every new clip to an edit-friendly proxy (H.264, CFR 30fps, ≤1080p tall side 1920).
for f in "$DEST"/*; do
  case "$f" in *.proxy.mp4|*/README.md) continue;; esac
  p="${f%.*}.proxy.mp4"; [[ -f "$p" ]] && continue
  bash "$(dirname "$0")/prep-gameplay.sh" "$f" "$p"
done
