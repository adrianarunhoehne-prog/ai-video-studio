#!/usr/bin/env bash
# Idempotent environment setup for a fresh Claude Code cloud container (or any Ubuntu box).
set -euo pipefail
cd "$(dirname "$0")/.."
need=(); for b in ffmpeg sox espeak-ng mediainfo convert jq; do command -v $b >/dev/null || need+=($b); done
if (( ${#need[@]} )); then
  echo "Installing system packages (missing: ${need[*]})"
  (apt-get update -q && DEBIAN_FRONTEND=noninteractive apt-get install -y -q ffmpeg sox libsox-fmt-mp3 espeak-ng mediainfo imagemagick jq fonts-noto-color-emoji) >/tmp/studio-apt.log 2>&1 || { echo "apt failed – see /tmp/studio-apt.log"; }
fi
[[ -d node_modules/remotion ]] || npm ci --no-audit --no-fund
if [[ ! -x /opt/studio-venv/bin/python ]]; then python3 -m venv /opt/studio-venv; fi
/opt/studio-venv/bin/pip install -q -r tools/requirements.txt 2>&1 | grep -v notice || true
[[ -f public/audio/sfx/drone.wav ]] || bash scripts/generate-sfx.sh
echo "setup done"
