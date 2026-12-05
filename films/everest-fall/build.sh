#!/bin/sh
# Rebuild "What if you fell off Everest?" (English vertical Short, Lemo-Opuscar Risograph Print). Needs Lemo-Opuscar (LIB), ffmpeg 7+, the ElevenLabs
# clips in voice/ (regenerate: python3 -I script.py && python3 -I tools/tts.py lines.json voice — key injected by the session proxy).
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/home/user/lemo-opuscar}; export LIB
cd "$HERE" && "$LIB/.venv/bin/python" tools/trim.py voice/ && "$LIB/.venv/bin/python" tools/timeline.py
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/music/score.py"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node "$HERE/tools/video_png.mjs" "$HERE" --fps 24 --workers 4 --out "$HERE/out/video.mp4"
sh "$HERE/tools/mux.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/everest-fall.mp4" 24 0
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_en.srt"
