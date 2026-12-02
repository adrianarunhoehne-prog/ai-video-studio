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
# REST only (gh release download uses GraphQL, which Claude Code sessions block).
# The asset endpoint with Accept: octet-stream also works for private repositories.
REPO="${GITHUB_REPOSITORY:-$(gh repo view --json nameWithOwner -q .nameWithOwner 2>/dev/null || git remote get-url origin | sed -E 's#.*github.com[:/]##; s#\.git$##')}"
gh api "repos/$REPO/releases/tags/$TAG" --jq '.assets[] | "\(.id)\t\(.name)"' | while IFS=$'\t' read -r ID NAME; do
  SAFE=$(echo "$NAME" | tr ' ' '-')
  if [[ -s "$DEST/$SAFE" ]]; then echo "exists: $SAFE"; continue; fi
  echo "downloading $NAME → $DEST/$SAFE"
  gh api -H "Accept: application/octet-stream" "repos/$REPO/releases/assets/$ID" > "$DEST/$SAFE.part" && mv "$DEST/$SAFE.part" "$DEST/$SAFE"
done
ls -la "$DEST"
# Normalize every new clip to an edit-friendly proxy (H.264, CFR 30fps, ≤1080p tall side 1920).
for f in "$DEST"/*; do
  case "$f" in *.proxy.mp4|*/README.md) continue;; esac
  p="${f%.*}.proxy.mp4"; [[ -f "$p" ]] && continue
  bash "$(dirname "$0")/prep-gameplay.sh" "$f" "$p"
done
