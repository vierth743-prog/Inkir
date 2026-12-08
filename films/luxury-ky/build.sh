#!/bin/sh
# Rebuild «Кымбатчылык» (Kyrgyz, 16:9). Needs the Lemo-Opuscar library (LIB), ffmpeg, and the ElevenLabs clips in voice/
# (regenerate: python3 script.py && python3 -I tools/tts.py lines.json voice — the API key is injected by the session proxy).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/home/user/lemo-opuscar}; export LIB
cd "$HERE"
"$LIB/.venv/bin/python" tools/trim.py voice/
"$LIB/.venv/bin/python" tools/timeline.py
"$LIB/.venv/bin/python" tools/subs.py
cd "$LIB"
node core/render/events.mjs "$HERE"
"$LIB/.venv/bin/python" "$HERE/music/score.py"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/full.mp4" 30 2
ffmpeg -v error -y -i "$HERE/out/full.mp4" -c:v libx264 -preset slow -b:v 1.6M -maxrate 3.2M -bufsize 6M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$HERE/kymbatchylyk.mp4"
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_ky.srt"
node core/render/still.mjs "$HERE" 13 --q subs=0 --out "$HERE/out/still" --prefix poster_ && cp "$HERE/out/still/poster_13.jpg" "$HERE/poster.jpg"
