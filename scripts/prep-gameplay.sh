#!/usr/bin/env bash
# Converts PS5 / iPhone captures (HEVC, VFR, 60fps, HDR, 4K) into a clean edit proxy:
# H.264 High, constant 30 fps, SDR BT.709, max 1920 px, AAC 48k, faststart.
# Usage: bash scripts/prep-gameplay.sh input.(mp4|mov|webm) output.proxy.mp4
set -euo pipefail
IN="$1"; OUT="$2"
TRC=$(ffprobe -v error -select_streams v:0 -show_entries stream=color_transfer -of csv=p=0 "$IN" || true)
VF="fps=30,scale='if(gt(iw,ih),min(1920,iw),-2)':'if(gt(iw,ih),-2,min(1920,ih))':flags=lanczos"
if [[ "$TRC" == "smpte2084" || "$TRC" == "arib-std-b67" ]]; then
  echo "HDR source detected ($TRC) → tonemapping to SDR"
  VF="zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,$VF"
fi
ffmpeg -v error -stats -y -i "$IN" -vf "$VF,format=yuv420p" -c:v libx264 -preset medium -crf 18 -profile:v high \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT"
echo "PROXY: $OUT"
