#!/bin/sh
# Rebuild "Great Zimbabwe" from source. Needs the Lemo-Opuscar library (LIB), ffmpeg and the voice files in voice/
# (regenerate: python3 -I tools/tts_elevenlabs.py lines.json voice — ElevenLabs, key injected by the session proxy;
#  then tools/trim.py voice/, tools/timeline.py, tools/words.py).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/home/user/lemo-opuscar}; export LIB
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/music/score.py"
"$LIB/.venv/bin/python" "$HERE/mix.py"
"$LIB/.venv/bin/python" "$HERE/tools/subs.py"
node "$HERE/tools/video_png.mjs" "$HERE" --fps 30 --workers 6 --out "$HERE/out/video.mp4"
sh "$HERE/tools/mux.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/great-zimbabwe.mp4" 30 1
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_en.srt"
node core/render/still.mjs "$HERE" 46.8 --size 1080x1920 --q subs=0 --prefix po_ --out "$HERE/out" && cp "$HERE/out/po_46.8.jpg" "$HERE/poster.jpg"
