#!/usr/bin/env bash
# For an episode JSON: if it has "voiceoverScript", generate the voiceover (Piper; espeak fallback)
# and captions (Whisper word timestamps; script-timing fallback) at the paths named in the JSON.
# Usage: bash scripts/prepare-audio.sh projects/<p>/episodes/<ep>.json
set -euo pipefail
J="$1"; PY="${PYTHON:-python3}"; [[ -x /opt/studio-venv/bin/python ]] && PY=/opt/studio-venv/bin/python
SCRIPT=$(jq -r '.voiceoverScript // empty' "$J"); VO=$(jq -r '.voiceover // empty' "$J"); CAP=$(jq -r '.captionsFile // empty' "$J")
[[ -z "$SCRIPT" ]] && { echo "no voiceoverScript in $J – skipping audio prep"; exit 0; }
[[ -z "$VO" ]] && { echo "voiceoverScript set but no 'voiceover' path"; exit 1; }
BASE="public/${VO%.wav}"
if [[ ! -f "public/$VO" ]]; then
  $PY tools/tts.py "$SCRIPT" "$BASE" --engine "${TTS_ENGINE:-piper}" || { echo "Piper failed → espeak fallback"; $PY tools/tts.py "$SCRIPT" "$BASE" --engine espeak; }
fi
if [[ -n "$CAP" ]]; then
  $PY tools/transcribe.py "public/$VO" "public/$CAP" --lang "${LANG_CODE:-de}" --script "$SCRIPT" || { echo "Whisper failed → script timing captions"; $PY tools/script_captions.py "$BASE.segments.json" "public/$CAP"; }
fi
