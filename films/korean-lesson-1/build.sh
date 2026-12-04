#!/bin/sh
# Rebuild "Learn Korean From Zero — Lesson 1". Needs the Lemo-Opuscar library (LIB), ffmpeg 7+, and the voice files in voice/
# (regenerate them with: python3 -I script.py && python3 -I tools/tts.py lines.json voice — needs the ElevenLabs key in the session proxy).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/home/user/lemo-opuscar}; export LIB
for f in "$HERE"/voice/*.mp3; do ffmpeg -y -v error -i "$f" -af "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse" -ar 48000 -ac 1 "${f%.mp3}.wav"; done
cd "$HERE" && python3 -I tools/timeline.py
cd "$LIB"
"$LIB/.venv/bin/python" "$HERE/music/score.py"
node core/render/events.mjs "$HERE"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/full.mp4" 24 2
ffmpeg -v error -y -i "$HERE/out/full.mp4" -c:v libx264 -preset slow -b:v 1.4M -maxrate 2.5M -bufsize 4M -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/korean-lesson-1.mp4"
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_en.srt"
