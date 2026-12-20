#!/bin/sh
# Rebuild from the two pinned Human Reference Atlas v1.3 assets.
set -eu
cd "$(dirname "$0")"
base=https://cdn.humanatlas.io/digital-objects/ref-organ
if [ ! -f heart.glb ]; then curl -fLsS --retry 2 "$base/heart-female/v1.3/assets/3d-vh-f-heart.glb" -o heart.glb ; fi
if [ ! -f veins.glb ]; then curl -fLsS --retry 2 "$base/blood-vasculature-female/v1.3/assets/3d-vh-f-blood-vasculature.glb" -o veins.glb ; fi
sha256sum -c assets.sha256
build=$(mktemp -d "$PWD/build.XXXXXXXX")
trap 'rm -rf "$build"' EXIT
cp ./*.py "$build/"
ln -s "$PWD/heart.glb" "$PWD/veins.glb" "$build/"
target="$PWD/../../../styles/soma/heart.js"
cd "$build"
for step in build refine field extra pack grow; do
  python "$step.py"
done
(
  printf "globalThis.SomaHeart='"
  cat geo.b64
  printf '!'
  cat lines.b64
  printf "';\n"
) > heart.js
mv heart.js "$target"
