#!/usr/bin/env bash
# Video analysis for editing decisions: technical info, scene cuts, keyframe thumbnails,
# contact sheet, motion/loudness profile. Claude reads the contact sheet + report to plan edits.
# Usage: bash scripts/analyze-gameplay.sh <video> [out_dir]   (default: projects/_analysis/<name>)
set -euo pipefail
IN="$1"; NAME=$(basename "${IN%.*}"); OUT="${2:-projects/_analysis/$NAME}"; mkdir -p "$OUT/thumbs"
REPORT="$OUT/analysis.md"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
INFO=$(ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate,pix_fmt,color_transfer -of default=nw=1 "$IN" | tr '\n' ' ')
# Scene changes (threshold 0.30) with timestamps
ffmpeg -v info -i "$IN" -vf "select='gt(scene,0.30)',showinfo" -an -f null - 2>&1 | grep -oE 'pts_time:[0-9.]+' | cut -d: -f2 > "$OUT/scenes.txt" || true
NS=$(wc -l < "$OUT/scenes.txt")
# One thumbnail every N seconds (≈ 12 per clip) + contact sheet
STEP=$(awk "BEGIN{s=$DUR/12; if(s<1)s=1; printf \"%.2f\", s}")
ffmpeg -v error -y -i "$IN" -vf "fps=1/$STEP,scale=480:-2,drawtext=text='%{pts\\:hms}':x=10:y=10:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6" "$OUT/thumbs/t_%03d.jpg"
ffmpeg -v error -y -i "$IN" -vf "fps=1/$STEP,scale=320:-2,tile=4x3:padding=4" -frames:v 1 "$OUT/contact-sheet.jpg"
# Audio loudness per second → find loud moments (explosions, action)
ffmpeg -v info -i "$IN" -af "ebur128=metadata=1,ametadata=print:key=lavfi.r128.M" -vn -f null - 2>&1 | \
  awk '/pts_time/{split($0,a,"pts_time:");t=int(a[2])} /lavfi.r128.M=/{split($0,b,"=");if(b[2]>m[t]||m[t]=="")m[t]=b[2]} END{for(k in m)print k, m[k]}' | sort -n > "$OUT/loudness.txt" || true
TOP=$(sort -k2 -nr "$OUT/loudness.txt" 2>/dev/null | head -5 | awk '{printf "%ss(%s LUFS) ", $1, $2}')
{
  echo "# Analyse: $NAME"; echo
  echo "- Datei: \`$IN\`"; echo "- Dauer: ${DUR}s"; echo "- Video: $INFO"
  echo "- Szenenwechsel (>0.30): $NS → \`scenes.txt\`"
  echo "- Lauteste Momente (Action-Kandidaten): $TOP"
  echo "- Kontaktabzug: \`contact-sheet.jpg\` · Einzelbilder: \`thumbs/\`"
  echo; echo "## Schnittideen (von Claude nach Sichtung ergänzen)"; echo "- Hook-Kandidat: lautester Moment / stärkster Szenenwechsel in den ersten Sekunden"
} > "$REPORT"
cat "$REPORT"
