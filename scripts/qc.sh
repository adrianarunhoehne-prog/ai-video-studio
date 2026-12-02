#!/usr/bin/env bash
# Technical quality control for a rendered MP4. Exit code != 0 if a hard check fails.
# Usage: bash scripts/qc.sh renders/file.mp4 [expected_seconds]
set -uo pipefail
F="$1"; EXP="${2:-}"; FAIL=0
REPORT_DIR="quality-control/reports"; mkdir -p "$REPORT_DIR"
NAME=$(basename "${F%.*}"); REPORT="$REPORT_DIR/${NAME}.qc.txt"
ok(){ echo "  [OK]   $*"; }; bad(){ echo "  [FAIL] $*"; FAIL=1; }; warn(){ echo "  [WARN] $*"; }
{
echo "QC REPORT  $F  ($(date -u +%FT%TZ))"
[[ -s "$F" ]] || { bad "file missing/empty"; exit 1; }
p(){ ffprobe -v error -select_streams "$1" -show_entries "stream=$2" -of default=nw=1:nk=1 "$F" | head -1; }
W=$(p v:0 width); H=$(p v:0 height); C=$(p v:0 codec_name); PF=$(p v:0 pix_fmt); FR=$(p v:0 r_frame_rate)
AC=$(p a:0 codec_name); AR=$(p a:0 sample_rate)
DUR=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$F")
SIZE=$(du -h "$F" | cut -f1); BR=$(ffprobe -v error -show_entries format=bit_rate -of default=nw=1:nk=1 "$F")
NF=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of default=nw=1:nk=1 "$F")
echo "  size=$SIZE bitrate=$((BR/1000))kbps duration=${DUR}s frames=$NF"
[[ "$W"x"$H" == "1080x1920" ]] && ok "resolution 1080x1920" || bad "resolution ${W}x${H}"
[[ "$C" == "h264" ]] && ok "codec h264" || bad "codec $C"
[[ "$PF" == "yuv420p" ]] && ok "pix_fmt yuv420p" || bad "pix_fmt $PF"
[[ "$FR" == "30/1" ]] && ok "fps 30" || bad "fps $FR"
[[ "$AC" == "aac" ]] && ok "audio aac ${AR}Hz" || warn "audio: ${AC:-none}"
if [[ -n "$EXP" ]]; then awk "BEGIN{exit !( ($DUR-$EXP)^2 < 0.04 )}" && ok "duration ≈ ${EXP}s" || bad "duration $DUR != $EXP"; fi
head -c 64 "$F" | grep -q moov && ok "faststart (moov at front)" || { ffprobe -v trace "$F" 2>&1 | grep -m1 -o "type:'moov'" >/dev/null; warn "faststart not verified"; }
# Decode the whole file – catches corrupt frames.
ERR=$(ffmpeg -v error -i "$F" -f null - 2>&1 | head -5)
[[ -z "$ERR" ]] && ok "full decode without errors" || bad "decode errors: $ERR"
# Black / frozen frame detection
BLACK=$(ffmpeg -v info -i "$F" -vf "blackdetect=d=0.5:pix_th=0.05" -an -f null - 2>&1 | grep -c black_start || true)
[[ "$BLACK" == "0" ]] && ok "no black segments ≥0.5s" || warn "$BLACK black segment(s) ≥0.5s"
FREEZE=$(ffmpeg -v info -i "$F" -vf "freezedetect=n=0.003:d=1" -an -f null - 2>&1 | grep -c freeze_start || true)
[[ "$FREEZE" == "0" ]] && ok "no frozen segments ≥1s" || warn "$FREEZE frozen segment(s) ≥1s"
if [[ -n "$AC" ]]; then
  LN=$(ffmpeg -v info -i "$F" -af loudnorm=print_format=summary -f null - 2>&1 | grep -E "Input Integrated|Input True Peak" | tr -s ' ')
  echo "  loudness: $(echo $LN)"
  TP=$(echo "$LN" | grep "True Peak" | grep -oE -- '[-+]?[0-9.]+' | head -1)
  awk "BEGIN{exit !($TP <= -0.5)}" 2>/dev/null && ok "true peak ≤ -0.5 dBTP" || warn "true peak $TP dBTP (target ≤ -1)"
fi
echo "RESULT: $([[ $FAIL == 0 ]] && echo PASS || echo FAIL)"
} | tee "$REPORT"
grep -q "RESULT: PASS" "$REPORT"
