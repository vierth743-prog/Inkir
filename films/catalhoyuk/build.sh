#!/bin/sh
# Rebuild "Çatalhöyük". Needs the Lemo-Opuscar library (LIB), ffmpeg 7+, and the voice files in voice/.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/home/user/lemo-opuscar}; export LIB
for f in "$HERE"/voice/L*.mp3; do ffmpeg -y -v error -i "$f" -ar 48000 -ac 1 "${f%.mp3}.wav"; done
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/music/score.py"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/full.mp4" 24 0
ffmpeg -v error -y -i "$HERE/out/full.mp4" -c:v libx264 -preset slow -b:v 7M -maxrate 10M -bufsize 14M -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/catalhoyuk.mp4"
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_en.srt"
