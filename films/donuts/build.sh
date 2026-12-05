#!/bin/sh
# Rebuild "Homemade Glazed Donuts" (16:9 recipe) (vertical Short). Needs Lemo-Opuscar (LIB), ffmpeg 7+, the ElevenLabs clips in voice/
# (regenerate: python3 -I script.py && python3 -I tools/tts.py lines.json voice — key injected by the session proxy).
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/home/user/lemo-opuscar}; export LIB
for f in "$HERE"/voice/*.mp3; do ffmpeg -y -v error -i "$f" -af "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse" -ar 48000 -ac 1 "${f%.mp3}.wav"; done
cd "$HERE" && "$LIB/.venv/bin/python" tools/timeline.py
cd "$LIB"
node core/render/events.mjs "$HERE"
"$LIB/.venv/bin/python" "$HERE/music/score.py"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/donuts.mp4" 24 1
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_en.srt"
