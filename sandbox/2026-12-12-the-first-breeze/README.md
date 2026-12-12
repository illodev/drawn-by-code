# The First Breeze

[![Brizna follows a golden seed across a meadow on the back of a flying whale](render/the-first-breeze.gif)](render/the-first-breeze.mp4)

[Watch with sound](render/the-first-breeze.mp4) · [Six frames](render/strip.jpg) · [How the shot changed](review.md)

Brizna chases a golden seed to the edge of a meadow. As the seed falls, the camera follows it over the edge and a vast amber eye opens. A single 22.5-second shot connects the meadow, the eye and the flying whale. JavaScript draws every frame and synthesises the score and sound effects.

The [Painted Fantasy kit](../../styles/painted-fantasy/) supplies the brushes, creature, vegetation and falling water.

## Render at 1080p

The repository includes the entire film at 1280 × 720 and 24 fps. To render at 1920 × 1080, start at the repository root with the usual Node, Playwright, Chromium and FFmpeg setup.

```sh
scene=sandbox/2026-12-12-the-first-breeze
node "$scene/score.mjs"
node engine/review.mjs "$scene/scene.js" --every 0.96
node engine/render.mjs "$scene/scene.js" --size 1920 --crf 18 --out "$scene/out/the-first-breeze.mp4"
```

Run the first command before rendering with sound. It writes the stereo mix to the ignored file `mix.wav`. For the interactive canvas preview, run `npm run preview` and open [the player](http://127.0.0.1:5173/engine/player.html?scene=sandbox/2026-12-12-the-first-breeze/scene.js). Use the MP4 to hear the final mix.

| File | Responsibility |
|---|---|
| `scene.js` | One continuous shot and its drawing dependencies |
| [`paint.js`](../../styles/painted-fantasy/paint.js) | Canvas brushes, seeded noise, grain, static plates |
| `air.js` | Sky washes, moons, cloud volumes, directional lighting and cast shadows |
| [`valley.js`](../../styles/painted-fantasy/valley.js) | Forested islands, distant hills, branches, leaves and flowers |
| `ridge.js` | Continuous meadow, surface sampling, grass, contact shadows and wind |
| [`water.js`](../../styles/painted-fantasy/water.js) | Waterfall trajectories, stream filaments, foam, droplets, spray and the mossy lip |
| [`pip.js`](../../styles/painted-fantasy/pip.js) | Brizna’s leaf ears, fur, expression, paw trajectories and windblown seed |
| `sakura.js` | Curved wood grain, moss, flowering sprays, moving branch tips and leaves |
| `carrier.js` | Whale, iris reflections, moving fins and flukes, placement of the grove and stream origins |
| `shots.js` | Running and landing, camera trajectory, seed, airborne petals, kite fish and shutter |
| `score.mjs` | Stereo synthesis with no external samples or packages |
| `brief.md`, `review.md`, `review/` | Creative brief, review notes and contact sheet |

Frames 24, 166, 323 and 494 show the distant falls, the close pass under the cherry, the nearest waterfall beside the eye and the wide reveal. To inspect these frames with the repository renderer, run the following command at the repository root.

```sh
node engine/render.mjs sandbox/2026-12-12-the-first-breeze/scene.js --size 1920 --at 1,6.916667,13.458333,20.583333
```

The film has a 1600 × 900 logical canvas, 540 frames at 24 fps and a 48 kHz stereo score. The sky, ground, foliage and pigment are computed on demand and cached. The first draw and first access to new sections of meadow take longer than subsequent frames.

## Camera and movement

The scene has one continuous timeline. The whale is the reference frame for the camera, flowers, eye and subject. `Ridge.X(q)` and `Ridge.Y(x)` turn distance run into a position on the sloping turf. `Breeze.run(t)` evaluates the pose. `Breeze.camera(t, pose)` returns the camera position, magnification and angle. All time arguments are in seconds.

Fast tracking uses four temporal samples at logical width 1600 and above. Each subframe draws the geometry at a slightly different time and contributes one quarter of the result. Smaller previews and the automatic review use one sample per frame. Use a full-size render to inspect the moving grass and the final exposure.

The scene uses only the engine and Canvas for visuals. The JPEGs under `review/` are output samples. The renderer never reads them.

## Painting and water

The large cherry tree is drawn once at 8.9 samples per world unit. Each bough has a tapered centreline. The renderer follows its normal to lay down the two contours, grain marks and broken patches of light. For distant views the program filters this painting at a lower resolution. The hanging blossom tips bend independently over the cached crown. Edit the primary forks and the arrangement of blossom clusters in `Sakura`'s `paint` function.

`Carrier.flow` sets the four sources on the whale. Each entry contains an x position on the ridge, a half width, a wind coefficient and a stable seed. `Valley.rock` places three smaller sources on each island. `Water.cascade` evaluates height from time in free fall and horizontal displacement from a delayed crosswind. The computed stream extends past the frame. Hills and the lower cloud layer occlude the moving water according to their position. The water is a stylised particle and ribbon simulation.

The single shot, running cycle and audio timing are the same as v3. To review details frame by frame, the stills under `review/` include the cherry tree, an island, the large curtain of water, the stride and the landing.
