#!/bin/sh
# Rebuild "Poverty Point" from source. Needs the Lemo-Opuscar library (LIB), ffmpeg 7+, uv, and the voice files in voice/.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/home/user/lemo-opuscar}; export LIB
[ -d "$HERE/raw/.venv" ] || { uv venv -q "$HERE/raw/.venv"; uv pip install -q --python "$HERE/raw/.venv/bin/python" laspy lazrs numpy scipy pillow; }
PY="$HERE/raw/.venv/bin/python"
[ -f "$HERE/raw/ept/selection.json" ] || "$PY" -I "$HERE/tools/fetch_ept.py" "$HERE/raw/ept" 9 LA_NortheastDOTD_2_2017 -91.4205,-91.3985,32.6265,32.6455
[ -f "$HERE/raw/work/dtm.npy" ] || "$PY" -I "$HERE/tools/prep.py"
[ -f "$HERE/assets/points.bin" ] || "$PY" -I "$HERE/tools/build.py"
for f in "$HERE"/voice/L*.mp3; do ffmpeg -y -v error -i "$f" -ar 48000 -ac 1 "${f%.mp3}.wav"; done
cd "$LIB"
"$LIB/.venv/bin/python" "$HERE/music/score.py"
node core/render/events.mjs "$HERE" --size 1080x1920
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 4 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/poverty-point.mp4" 24 0
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/subs.json" "$HERE/subtitles_en.srt"
