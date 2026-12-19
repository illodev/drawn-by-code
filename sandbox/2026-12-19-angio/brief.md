# Angio

**illodev × Codex** · 34 seconds · 1920 × 1080 · 24 fps · stereo

[Watch the film](https://illodev.github.io/drawn-by-code/#film/angio) · [Run the style](https://illodev.github.io/drawn-by-code/#style/angio) · [Review](review.md)

![From the first fork to the iris in the title](render/strip.jpg)

## Brief

Build an anatomy style alongside Micrograph and Lightfield. Start with a real
angiogram and a fixed view that can be compared with the source. Then make a
short film that follows a pulse through those same branches.

| Seconds | Action |
| --- | --- |
| 0–7.8 | Light reaches a fork. Fine particles travel along the two paths. |
| 7.8–12 | The camera pulls back to reveal the arcades and the optic disc. |
| 12–16 | The exposure shifts from amber to silver. |
| 16–20.8 | The retinal field narrows into the pupil. |
| 20.8–25.15 | A reflection moves across the iris. |
| 25.15–34 | The iris becomes the O in ANGIO. Drawn by Code and illodev × Codex appear above the source credit. |

The film has one continuous camera move. The [score](score.cjs) starts with
a double pulse at 75 BPM. Oscillators, filtered noise and delays build the stereo mix.

## Reproduce the film

With the repository dependencies, Chrome or Chromium, WebGL 2 and FFmpeg installed,
run these commands from the repository root.

```sh
d=sandbox/2026-12-19-angio
node "$d/score.cjs"
ffmpeg -y -f s16le -ar 48000 -ac 2 -i "$d/out/score.pcm" -af volume=3.1dB "$d/out/mix.wav"
node engine/review.mjs "$d/scene.js"
node engine/render.mjs "$d/scene.js" --gpu --size 1920 --audio "$d/out/mix.wav" --out "$d/out/angio.mp4"
```

The public copy comes from the signed master, encoded at CRF 26 with the stereo track
preserved. The engine uses an intermediate JPEG step, so a fresh encode can differ
slightly from the master. The [kit](../../styles/angio/) also includes the earlier 2D study.

## Source and credits

The retinal map adapts [*Fluorescein angiography* by L. Bacud (2007)](https://commons.wikimedia.org/wiki/File:Fluorescein_angiography.jpg).
We traced 78 guides, fitted the light field and generated the smaller branches. The pulse
timing, colours and transition to the iris are artistic choices. The map, calibration,
film, GIF and derived stills are shared under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
The small lettering uses [Lato by Łukasz Dziedzic](../../fonts/OFL-Lato.txt).
