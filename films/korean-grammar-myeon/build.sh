#!/bin/sh
# Rebuild "Korean Grammar: -(으)면 좋겠다". Needs the Lemo-Opuscar library (LIB) and ffmpeg 7+.
# Voice (ElevenLabs, key injected by the session proxy): python3 -I script.py && python3 -I tools/tts.py lines.json voice
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/home/user/lemo-opuscar}; export LIB
cd "$HERE" && cat parts/head.js parts/kit.js parts/scenes.js parts/tail.js > film.js
"$LIB/.venv/bin/python" tools/trim.py voice/
"$LIB/.venv/bin/python" tools/timeline.py
cd "$LIB"
node core/render/events.mjs "$HERE"
"$LIB/.venv/bin/python" "$HERE/music/score.py"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --out "$HERE/out/video.mp4"
sh "$HERE/tools/mux.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/full.mp4" 30 1
ffmpeg -v error -y -i "$HERE/out/full.mp4" -c:v libx264 -preset slow -b:v 1.1M -maxrate 2.2M -bufsize 4M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$HERE/korean-grammar-myeon.mp4"
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_en.srt"
