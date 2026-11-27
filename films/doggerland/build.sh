#!/bin/sh
# Rebuild "Doggerland" from source. Needs the Lemo-Opuscar library (LIB), ffmpeg 7+, and the voice files in voice/.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/home/user/lemo-opuscar}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
[ -f "$HERE/assets/height.bin" ] || "$LIB/.venv/bin/python" -I "$HERE/tools/fetch.py" "$HERE"
for f in "$HERE"/voice/L*.mp3; do ffmpeg -y -v error -i "$f" -ar 48000 -ac 1 "${f%.mp3}.wav"; done
cd "$LIB"
"$LIB/.venv/bin/python" "$HERE/music/score.py"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/doggerland.mp4" 24 1
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_en.srt"
node core/render/still.mjs "$HERE" 22 --size 1080x1920 --q nosubs=1 --prefix po_ --out "$HERE/out" && cp "$HERE/out/po_22.jpg" "$HERE/poster.jpg"
