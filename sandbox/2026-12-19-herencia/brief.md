# Del otro lado · Herencia

**illodev × Codex** · [Lightfield](../../styles/lightfield/) · 84 s · 24 fps · stereo

[Watch Herencia](https://illodev.github.io/drawn-by-code/#film/herencia) · [Scene](scene.js) · [Score](score.mjs) · [Review](review.md)

![From the spinning disk through the dark to its echo in a new sky](render/strip.jpg)

## Brief

Fall into a rotating black hole and look back at the universe we are leaving.
Let the stars themselves stretch into threads. Once the last one goes out,
imagine two spacetimes exchanging energy. Give the new universe one thing
the viewer can recognise from the old one, its spin.

Tell the story with light and sound. The only lettering is the signature
**illodev × Codex** in Lora Medium, set in the warm and cool colours of the
two fields. It fades with the sky.

| Seconds | Action |
| --- | --- |
| 0–11.48 | The disk rolls past as the camera turns to face the exterior sky. |
| 11.48–26 | The camera crosses the outer horizon. The sky bends around the edge of the frame. |
| 26–33 | Two streams cross as the camera approaches the inner horizon. A beam narrows to a point. |
| 33–43.75 | The stars lengthen into threads. The camera falls between them and the exposure drops. |
| 43.75–45.5 | Black and silence for 42 frames. |
| 45.5–57.5 | Copper and blue exchange seven pulses. |
| 57.5–66 | The two surfaces fold around each other. |
| 66–74 | Distances grow throughout the volume. |
| 74–84 | One spiral tilts into the opening disk’s orientation. The first three notes return. The signature appears at 80 s. |

## Where the fiction begins

The first 26 seconds trace light backwards from a freely falling camera in a
Kerr spacetime. The dimensionless spin is 0.84. We chose the camera angle,
lens and pace of the descent. The light on the rim comes from sources in the
sky and disk. The horizon itself emits no light in the scene.

At 26 s the camera enters a local model of mass inflation, adapted from
[McMaken and Hamilton (2021)](https://arxiv.org/abs/2102.10402), equations
6, 7, 42, 45 and 48. [The matching code](inflation.js) carries the camera
and photon momenta into that model. Colour and exposure bring the compressed
light into the range of a screen. This is an illustration of one model of
the interior. The camera stops following it before the ideal inner horizon.

At 33 s the last image of the sky supplies the starting points for the
filaments. From here on the film is speculative. The exchange between
spacetimes and the inheritance of spin are inventions for this piece.
The spirals make the rotation visible as distances grow.

## Reproduce the film

Run from the repository root with Node.js, Chrome, WebGL 2 with floating
point textures, and FFmpeg. The [score](score.mjs) synthesises both channels
locally. There are no recorded samples or external media to download.

```bash
npm ci
S=sandbox/2026-12-19-herencia
node "$S/score.mjs"
node "$S/check.mjs"
node "$S/horizon.mjs"
node "$S/match.mjs"
node "$S/verify.mjs"
MOTION_GPU=1 node engine/review.mjs "$S/scene.js" --cell 384 --cols 4
node engine/render.mjs "$S/scene.js" --gpu --size 2560 --frames --jpg
bash "$S/encode.sh"
```

The master is 2560 × 1080. Use `bash "$S/preview.sh"` for a smaller encode.
On NVIDIA hardware, `bash "$S/segments.sh"` can produce both sizes in seven
resumable segments. Give it a fresh output directory after editing the film
to avoid reusing frames from a previous cut. The web edition is a 1536 × 648
H.264 encode of the signed master with its original stereo AAC track.
