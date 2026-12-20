#!/bin/bash
# Render the frames and score first. This file only runs the colour conversion and encode.
set -eu
cd "$(dirname "$0")"
target="${1:-out/Herencia-final.mp4}"
ffmpeg -v error -y -framerate 24 -threads 3 -i 'out/frames/f_%04d.jpg' -i mix.wav \
    -filter_threads 2 -vf 'scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p' \
    -colorspace bt709 -color_trc bt709 -color_primaries bt709 -color_range tv \
    -c:v libx264 -threads 5 -crf 18 -preset fast -x264-params 'aq-mode=3:aq-strength=0.83' \
    -c:a aac -b:a 256k -movflags +faststart -metadata title="Del otro lado · Herencia" -metadata artist="illodev × Codex" -metadata album="Drawn by Code" "$target"
