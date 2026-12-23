#!/bin/sh
# out/frames + out/mix.wav → a film. sh encode.sh OUT.mp4 [frames dir] [crf] [first frame] [frames]
cd "$(dirname "$0")" || exit 1
D=${2:-out/frames}; A=${4:-0}; N=${5:-960}
ffmpeg -y -v error -framerate 24 -start_number "$A" -i "$D/%04d.jpg" -ss "$(awk "BEGIN{print $A/24}")" -i out/mix.wav -frames:v "$N" -t "$(awk "BEGIN{print $N/24}")" \
  -vf "scale=in_range=pc:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p" -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:v libx264 -preset slow -crf "${3:-15}" -c:a aac -b:a 256k -movflags +faststart "$1"
ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames,duration -of csv=p=0 "$1"
