#!/bin/sh
# The last train · the whole soundtrack: music.wav + sound.wav → mix.wav, 75.000 s, 48 kHz stereo, 24 bit.
#   sh sandbox/2026-12-24-the-last-train/sound.sh            everything (about a minute and a half)
#   sh sandbox/2026-12-24-the-last-train/sound.sh mix        only the mix, from the .wav files that are there
# Two static gains and nothing that rides the level: the dynamics are the score's. The limiter works at 192 kHz and is a net
# (it should not touch anything: see the peak that ebur128 prints).
set -e
cd "$(dirname "$0")"
MUSIC_DB=-1.9 SOUND_DB=-2.1
if [ "$1" != mix ]; then node music.mjs; node sound.mjs; fi
ffmpeg -v error -y -i music.wav -i sound.wav -filter_complex "[0:a]volume=${MUSIC_DB}dB[m];[1:a]volume=${SOUND_DB}dB[s];[m][s]amix=inputs=2:normalize=0:duration=longest,aresample=192000,alimiter=limit=0.83:attack=2:release=80:level=false:latency=1,aresample=48000,apad,atrim=end_sample=3600000[o]" -map "[o]" -ar 48000 -ac 2 -c:a pcm_s24le mix.wav
ffmpeg -hide_banner -nostats -i mix.wav -af ebur128=peak=true -f null - 2>&1 | tail -n 14 | grep -E " I:| LRA:|Peak:"
