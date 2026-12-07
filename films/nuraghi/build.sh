#!/bin/sh
# Rebuild "The Nuraghi" from source. Needs the Lemo-Opuscar library (LIB), ffmpeg 7+, the voice files in voice/
# (regenerate: python3 -I tools/tts_elevenlabs.py lines.json voice — ElevenLabs, key injected by the session proxy) and fonts (tools/fonts.sh).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/home/user/lemo-opuscar}; export LIB
sh "$HERE/tools/fonts.sh"
for f in "$HERE"/voice/L*.mp3; do ffmpeg -y -v error -i "$f" -ar 48000 -ac 1 "${f%.mp3}.wav"; done
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/music/score.py"
"$LIB/.venv/bin/python" "$HERE/mix.py"
"$LIB/.venv/bin/python" "$HERE/tools/subs.py"
node "$HERE/tools/video_png.mjs" "$HERE" --fps 24 --workers 4 --out "$HERE/out/video.mp4"
sh "$HERE/tools/mux.sh" "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/nuraghi.mp4" 24 0
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_en.srt"
node core/render/still.mjs "$HERE" 50.5 --size 1080x1920 --q subs=0 --prefix po_ --out "$HERE/out" && cp "$HERE/out/po_50.5.jpg" "$HERE/poster.jpg"
