#!/bin/sh
# Rebuild "Raqs at Sunset" (Lemo-Opuscar Silhouette Rhythm, vertical). Needs Lemo-Opuscar (LIB) and ffmpeg 7+.
# Fonts (gitignored): copy InterTight.ttf and Jost.ttf from ../everest-fall/fonts and DejaVuSans-Bold.ttf into fonts/.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/home/user/lemo-opuscar}; export LIB
cd "$LIB"
"$LIB/.venv/bin/python" "$HERE/music/score.py"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh "$HERE/mux.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/raqs-sunset.mp4" 30 1
