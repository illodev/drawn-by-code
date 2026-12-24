#!/bin/sh
# dev/shot.sh <scene> <times> <size>: stills, printing only errors
cd "$(dirname "$0")/../../.." && node engine/render.mjs "$1" --at "$2" --size "${3:-1600}" 2>&1 | grep -viE "^GL:|\.png$|^done" | head -20
