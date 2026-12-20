# SOMA · The Beating Heart

**illodev × Codex** · 25 seconds · 1920 × 1080 · 24 fps · stereo

[Scene](scene.js) · [Film frames](review/film.jpg) · [Review](review.md) · [Anatomical sources](../../styles/soma/README.md)

Start close enough to recognize the coronary pattern. Let the audience see which structures belong together before moving them apart. Carry the pulse through the section and use the deeper red in the cavity to introduce the next scale.

| Seconds | Shot |
| --- | --- |
| 0–6.6 | A short orbit reveals the moving surface and ascending vessels. |
| 6.6–12 | Vessels, atria and ventricles separate around the valve structures, then return. |
| 12–15.15 | A plane crosses the walls and reveals the cavities. |
| 15.15–17.65 | The camera approaches a valve. A short dissolve changes the scale. |
| 17.65–21.57 | Red cells pass the lens in a curved, stylized vessel. |
| 21.57–25 | SOMA, the signature and the Human Reference Atlas credit appear. |

The score follows a 72 bpm pulse. Two short low sounds carry each beat. Sustained chords and high notes remain audible as the sound of the heart recedes. All voices are synthesized.

This is a study of camera movement and scale. The separation is an exploded view of anatomical components. The final vessel is an independent shot and has no assigned route through the rest of the body.

## Reproduce the study

Run the following from the repository root to regenerate the stereo score, mix and render with the shared engine. The original film used a 48 kHz master and an oversampled image. The engine mix runs at 44.1 kHz.

```sh
dir=sandbox/2026-12-19-soma
mkdir -p "$dir/out"
(cd "$dir/out" && node ../score.cjs && ffmpeg -y -f s16le -ar 48000 -ac 2 -i score.pcm ../score.wav)
node engine/mix.mjs "$dir/audio.json"
node engine/render.mjs "$dir/scene.js" --size 1920
```

The packaged heart geometry is ready to use. To regenerate it, install [the pinned dependencies](geometry/requirements.txt) in a Python 3.12 environment and run `sh sandbox/2026-12-19-soma/geometry/rebuild.sh`. This downloads the two Human Reference Atlas v1.3 assets and checks their hashes. It replaces `styles/soma/heart.js`.
