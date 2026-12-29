#!/bin/sh
# Usage from the project root: sh sandbox/2026-12-19-i-ran/preview.sh [path-to-local-mp3]
set -eu
scene=$(dirname "$0")
master="$scene/out/the-levant-post-silent.mp4"
song=${1:-"$scene/private/song.mp3"}
mkdir -p "$scene/out"
# A drawing can change without changing the cut list in scene.js.
for src in "$scene"/*.js styles/painted-fantasy/paint.js engine/core.js; do
    if [ ! -s "$master" ] || [ "$src" -nt "$master" ]; then
        node engine/render.mjs "$scene/scene.js" --size 1920 --crf 16 --out "$master"
        break
    fi
done
ffmpeg -loglevel error -y -i "$master" -i "$song" \
    -map 0:v:0 -map 1:a:0 -map_metadata -1 \
    -af 'aresample=48000,atrim=start_sample=1854000,asetpts=PTS-STARTPTS,apad=whole_len=12752000,atrim=end_sample=12752000,afade=t=in:st=0:d=0.16' \
    -c:v copy -c:a aac -b:a 256k -movflags +faststart "$scene/out/the-levant-post.mp4"
