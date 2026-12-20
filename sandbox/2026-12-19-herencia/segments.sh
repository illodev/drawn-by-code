#!/bin/bash
set -eu
# Encode a pair of 12-second segments per step. Resume only the same render.
# Use a separate working directory when changing an edit.
S="$(cd "$(dirname "$0")" && pwd)"
cd "$S"
cache="${1:-out/hcuts}"
mkdir -p "$cache"
for i in 0 1 2 3 4 5 6;do
 f="$cache/cut$i"
 if test -s "$f.mp4" && test -s "$f-p.mp4"; then continue; fi
 date
 echo "Frames from $((288*i))"
 ffmpeg -y -hide_banner -loglevel error -framerate 24 -threads 4 -start_number $((288*i)) -i "$S/out/frames/f_%04d.jpg" -filter_complex_threads 3 \
    -filter_complex '[0:v]scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p,split=2[hi][pre];[pre]scale=1536:648:flags=lanczos[lo]' \
    -map '[hi]' -an -frames:v 288 -colorspace bt709 -color_trc bt709 -color_primaries bt709 -color_range tv -c:v h264_nvenc -preset p6 -tune hq -rc constqp -qp 18 -bf 3 -g 120 -profile:v high "$f-part.mp4" \
    -map '[lo]' -an -frames:v 288 -colorspace bt709 -color_trc bt709 -color_primaries bt709 -color_range tv -c:v h264_nvenc -preset p6 -tune hq -rc constqp -qp 21 -bf 3 -g 120 -profile:v high "$f-p-part.mp4"
 for a in '' -p; do
    test "$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of default=nk=1:nw=1 "$f$a-part.mp4")" = 288
    mv "$f$a-part.mp4" "$f$a.mp4"
 done
done
for a in -p '';do
 name=Herencia-final
 if test "$a" = -p;then name=Herencia-final-1536;fi
 for i in 0 1 2 3 4 5 6; do echo "file 'cut$i$a.mp4'"; done > "$cache/list$a.txt"
 ffmpeg -y -v error -f concat -safe 0 -i "$cache/list$a.txt" -i "$S/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart -metadata title="Del otro lado · Herencia" -metadata artist="illodev × Codex" -metadata album="Drawn by Code" "$cache/$name.mp4"
 mv "$cache/$name.mp4" "out/$name.mp4"
 date
done
