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
REPORT="${PIPELINE_REPORT:-/dev/null}"
if [[ ! -f "public/$VO" ]]; then
  if $PY tools/tts.py "$SCRIPT" "$BASE" --engine "${TTS_ENGINE:-piper}"; then echo "voiceover: ${TTS_ENGINE:-piper} OK" >> "$REPORT"
  else echo "Piper failed → espeak fallback"; $PY tools/tts.py "$SCRIPT" "$BASE" --engine espeak; echo "voiceover: espeak FALLBACK" >> "$REPORT"; fi
else echo "voiceover: existing file public/$VO" >> "$REPORT"; fi
[[ -f "$BASE.segments.json" ]] && echo "voiceover engine (segments.json): $(jq -r .engine "$BASE.segments.json") $(jq -r .durationMs "$BASE.segments.json")ms" >> "$REPORT"
if [[ -n "$CAP" ]]; then
  if $PY tools/transcribe.py "public/$VO" "public/$CAP" --lang "${LANG_CODE:-de}" --script "$SCRIPT"; then echo "captions: whisper ${WHISPER_MODEL:-small} + script alignment OK ($(jq length "public/$CAP") words)" >> "$REPORT"
  else echo "Whisper failed → script timing captions"; $PY tools/script_captions.py "$BASE.segments.json" "public/$CAP"; echo "captions: script-timing FALLBACK" >> "$REPORT"; fi
fi
