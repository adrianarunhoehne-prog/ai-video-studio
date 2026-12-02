#!/usr/bin/env bash
# GTA: MEANWHILE… Ep.001 – builds all derived media from the raw capture (never committed).
# Input : public/gameplay/meanwhile-001.mp4 (release "gameplay"; 1288x748 photo-mode capture, VFR ~56fps)
# Output: public/gameplay/mw001/*.mp4|png  (square 1920² masters, slow-mo clips, stills, cut-outs)
# Cut list (source seconds) – every event below is real, verified frame by frame (see analysis.md):
#   hook_live   9.00–9.27  1.0x   shaka, victim on ground, man in suit
#   storyA      4.00–6.80  1.0x   selfie walk (fight is outside the left-focused crop)
#   reveal      5.95–6.62  0.5x   bent-over victim, attacker in cap approaches
#   faceoff     3.29–3.62  0.33x  camera flipped: fist fight, white tee vs cap
#   punch       6.62–7.10  0.33x  punch lands at 6.80
#   down        9.30–10.47 1.0x   victim lies on the ground, man in suit stands over him
#   finale     12.55–15.06 1.0x   victim on ground + her grimace, photo flash at 15.0
set -euo pipefail
cd "$(dirname "$0")/../../../.."
SRC=public/gameplay/meanwhile-001.mp4; OUT=public/gameplay/mw001; mkdir -p "$OUT"
[[ -f "$SRC" ]] || bash scripts/fetch-gameplay.sh
CROP="crop=724:724:282:24"           # photo-mode viewport (UI menu + blurred margins removed)
LOOK="scale=1920:1920:flags=lanczos,hqdn3d=1.2:1.2:4:4,unsharp=7:7:0.9:5:5:0.0,format=yuv420p"
ENC=(-c:v libx264 -preset medium -crf 15 -profile:v high -pix_fmt yuv420p -an -movflags +faststart)
seg(){ # name start end speed
  local n=$1 s=$2 e=$3 sp=$4
  if [[ "$sp" == "1" ]]; then
    ffmpeg -v error -y -ss "$s" -to "$e" -i "$SRC" -vf "$CROP,fps=30,$LOOK" "${ENC[@]}" "$OUT/$n.mp4"
  else  # real 60fps frames, slowed, motion-interpolated to 30fps output
    ffmpeg -v error -y -ss "$s" -to "$e" -i "$SRC" -vf "$CROP,fps=60,setpts=PTS/$sp,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,$LOOK" "${ENC[@]}" "$OUT/$n.mp4"
  fi
  printf "%-10s %s frames\n" "$n" "$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$OUT/$n.mp4")"
}
seg hook_live 9.00 9.30 1
seg storyA    4.00 6.84 1
seg reveal    5.95 6.62 0.5
seg faceoff   3.29 3.62 0.33
seg punch     6.62 7.10 0.33
seg down      9.30 10.47 1
seg finale   12.55 15.10 1
# NOTE: ffmpeg writes gAMA/cHRM chunks (BT.709 gamma 0.51) into PNGs → Chrome renders them too dark.
# Strip them so stills match the video frames exactly.
still(){ ffmpeg -v error -y -ss "$2" -i "$SRC" -frames:v 1 -vf "$CROP,$LOOK" "$OUT/$1.png" && mogrify -strip "$OUT/$1.png"; }
still freeze 9.27; still pol1 2.35; still pol2 4.45; still pol3 5.65
# first frame of hook_live (loop tail must match frame 0 exactly)
ffmpeg -v error -y -i "$OUT/hook_live.mp4" -frames:v 1 "$OUT/hook0.png" && mogrify -strip "$OUT/hook0.png"
PY=python3; [[ -x /opt/studio-venv/bin/python ]] && PY=/opt/studio-venv/bin/python
$PY tools/segment.py "$OUT/freeze.png" "$OUT/freeze"
# original game audio (NPC shouts) for the Meanwhile part, as separate stems
ffmpeg -v error -y -ss 5.95 -to 6.62 -i "$SRC" -vn -ac 2 -af "asetrate=44100*0.5,aresample=48000" "$OUT/game_reveal_slow.wav"
ffmpeg -v error -y -ss 6.62 -to 7.10 -i "$SRC" -vn -ac 2 -af "asetrate=44100*0.33,aresample=48000" "$OUT/game_punch_slow.wav"
ls -la "$OUT"
