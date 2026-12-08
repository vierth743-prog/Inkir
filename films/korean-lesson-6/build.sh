#!/bin/sh
# Rebuild "Learn Korean Alphabet | Hangul Part 5 – Final Consonants" (Lesson 6). Needs the Lemo-Opuscar library (LIB), ffmpeg 7+, and the
# ElevenLabs clips in voice/ (regenerate: python3 -I script.py && $LIB/.venv/bin/python tools/ko_batch.py lines.json voice && python3 -I tools/tts.py lines.json voice — key injected by the session proxy).
# film.js is assembled from parts/: cat parts/head.js parts/geo.js parts/kit.js parts/cons.js parts/scenes.js parts/tail.js parts/ev.js > film.js
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/home/user/lemo-opuscar}; export LIB
cd "$HERE" && cat parts/head.js parts/geo.js parts/kit.js parts/cons.js parts/scenes.js parts/tail.js parts/ev.js > film.js
"$LIB/.venv/bin/python" tools/trim.py voice/
"$LIB/.venv/bin/python" tools/timeline.py
cd "$LIB"
node core/render/events.mjs "$HERE"
"$LIB/.venv/bin/python" "$HERE/music/score.py"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/full.mp4" 30 1
ffmpeg -v error -y -i "$HERE/out/full.mp4" -c:v libx264 -preset slow -b:v 1.1M -maxrate 2.2M -bufsize 4M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$HERE/korean-lesson-6.mp4"
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_en.srt"
