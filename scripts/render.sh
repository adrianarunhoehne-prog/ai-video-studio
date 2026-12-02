#!/usr/bin/env bash
# Render a composition to a social-ready MP4 (1080x1920, 30fps, H.264, yuv420p, AAC).
# Usage: bash scripts/render.sh <CompositionId> [output.mp4] [--props=path.json] [extra remotion flags]
set -euo pipefail
COMP="${1:-TestCinematic}"; shift || true
OUT="${1:-renders/${COMP}-$(date +%Y%m%d-%H%M%S).mp4}"
[[ "${OUT}" == --* ]] && OUT="renders/${COMP}-$(date +%Y%m%d-%H%M%S).mp4" || shift || true
mkdir -p "$(dirname "$OUT")"

# Cloud container: use the preinstalled headless Chromium (remotion.media is blocked there).
if [[ -z "${REMOTION_BROWSER:-}" ]]; then
  CAND=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell 2>/dev/null | head -1 || true)
  [[ -n "$CAND" ]] && export REMOTION_BROWSER="$CAND"
fi
BROWSER_FLAG=()
[[ -n "${REMOTION_BROWSER:-}" ]] && BROWSER_FLAG=(--browser-executable="$REMOTION_BROWSER") && echo "Using browser: $REMOTION_BROWSER"

npx remotion render src/index.ts "$COMP" "$OUT" \
  --codec=h264 --pixel-format=yuv420p --crf=18 --audio-codec=aac --audio-bitrate=320k \
  --x264-preset=slow --color-space=bt709 --concurrency="${REMOTION_CONCURRENCY:-100%}" "${BROWSER_FLAG[@]}" "$@"

# Finalize: guarantee broadcast-range yuv420p + BT.709 tags + faststart (instant playback on iPhone/web).
TMP="${OUT%.mp4}.final.mp4"
PF=$(ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt -of default=nw=1:nk=1 "$OUT")
if [[ "$PF" != "yuv420p" ]]; then
  echo "Converting $PF -> yuv420p (limited range, BT.709)"
  ffmpeg -v error -y -i "$OUT" -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p" \
    -c:v libx264 -preset slow -crf 17 -profile:v high -level 4.2 \
    -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -c:a copy -movflags +faststart "$TMP"
else
  ffmpeg -v error -y -i "$OUT" -c copy -movflags +faststart "$TMP"
fi
mv "$TMP" "$OUT"

# Loudness mastering for social platforms: -14 LUFS integrated, -1 dBTP (MASTER=0 to skip).
if [[ "${MASTER:-1}" == "1" ]] && ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "$OUT" | grep -q .; then
  M=$(ffmpeg -hide_banner -i "$OUT" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
  g(){ echo "$M" | grep "\"$1\"" | grep -oE -- '-?[0-9.]+'; }
  ffmpeg -v error -y -i "$OUT" -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" \
    -c:a aac -b:a 320k -movflags +faststart "$TMP" && mv "$TMP" "$OUT" && echo "Mastered audio to -14 LUFS"
fi
echo "RENDERED: $OUT"
bash "$(dirname "$0")/qc.sh" "$OUT" || true
