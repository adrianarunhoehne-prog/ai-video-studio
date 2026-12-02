#!/usr/bin/env bash
# Self-test of the toolchain. Prints OK/MISSING per tool and network reachability of key hosts.
cd "$(dirname "$0")/.."
chk(){ if eval "$2" >/dev/null 2>&1; then echo "  [OK]      $1"; else echo "  [MISSING] $1"; fi; }
echo "Tools:"
chk "node $(node -v 2>/dev/null)" "node -v"
chk "npm" "npm -v"
chk "remotion $(node -p "require('./node_modules/remotion/package.json').version" 2>/dev/null)" "test -d node_modules/remotion"
chk "typescript" "npx tsc -v"
chk "ffmpeg/ffprobe + libx264" "ffmpeg -hide_banner -encoders | grep -q libx264"
chk "chromium headless shell" "ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell"
chk "python venv" "/opt/studio-venv/bin/python -V"
chk "faster-whisper (pkg)" "/opt/studio-venv/bin/python -c 'import faster_whisper'"
chk "piper-tts (pkg)" "/opt/studio-venv/bin/python -c 'import piper'"
chk "librosa" "/opt/studio-venv/bin/python -c 'import librosa'"
chk "sox" "sox --version"
chk "espeak-ng" "espeak-ng --version"
chk "imagemagick" "convert -version"
chk "jq" "jq --version"
echo "Network:"
for h in registry.npmjs.org pypi.org huggingface.co remotion.media api.github.com; do
  c=$(curl -s -o /dev/null -w "%{http_code}" --max-time 8 "https://$h" || true)
  [[ "$c" =~ ^(2|3|4)[0-9][0-9]$ && "$c" != "403" ]] && echo "  [OK]      $h ($c)" || echo "  [BLOCKED] $h ($c)"
done
echo "Resources: $(nproc) CPU, $(free -g | awk '/Mem/{print $2}') GB RAM, $(df -h . | awk 'NR==2{print $4}') free disk"
