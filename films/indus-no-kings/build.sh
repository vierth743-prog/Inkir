#!/bin/sh
# Rebuild "The City With No Kings" from source. Needs the Lemo-Opuscar library (LIB), ffmpeg 7+, and the voice files in voice/.
# (The voice was generated once with ElevenLabs; tools/tts_elevenlabs.py regenerates it if the API key is available.)
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/home/user/lemo-opuscar}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
sh "$HERE/tools/fonts.sh"
for f in "$HERE"/voice/L*.mp3; do ffmpeg -y -v error -i "$f" -ar 48000 -ac 1 "${f%.mp3}.wav"; done
cd "$LIB"
"$LIB/.venv/bin/python" "$HERE/music/score.py"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/indus-no-kings.mp4" 24 3
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_en.srt"
node core/render/still.mjs "$HERE" 26.9 --size 1080x1920 --q nosub --prefix po_ --out "$HERE/out" && cp "$HERE/out/po_26.9.jpg" "$HERE/poster.jpg"
