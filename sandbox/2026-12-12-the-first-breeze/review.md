# Review · The First Breeze · v4

## The first three versions

The first version established the chase and the whale. For the second, the director supplied two paintings to guide the palette and the level of detail. The next review called out the silhouette and anatomy of the little runner, the movement of the water and the cuts that separated the chase from the reveal.

Version three put the meadow on the whale’s back. The camera can now follow the seed over the edge of the grass and down to the eye in the same coordinate system. The run and landing are broken down below.

## Round four

The director liked the continuous shot and pointed out two problems. The cherry looked rough as the camera passed under it, and the falls on the whale and the islands seemed to stop in empty air. These frames compare the two revisions at 6.92 and 20.58 seconds, with v3 above v4.

![Cherry and waterfalls at the same two frames in both versions](review/comparison.jpg)

### The close pass under the cherry

At 6.9 seconds the camera passes within sight of the forks of the tree. The old crown shared a low-resolution painting with the stone and shrubs. At that magnification the branches showed rounded joints and a single bright stripe. The new cherry has a dedicated painting with tapered limbs, curved grain, lenticels, a branch scar, patches of moss and distinct flower sprays. The low twigs move with a delay from base to tip. A second filtered version keeps the small bright petals stable on the pullback. This crop is taken from frame 166.

![The low fork and hanging sprays](review/cherry.jpg)

### How the water moves

The short falls in the previous cut lost opacity above the foreground clouds. An initial longer version had overly parallel edges and caught the wind as soon as the streams left the grass. The final trajectories start with a mostly vertical drop. The wind gradually pulls the falls on the whale towards its tail. Rock faces, grass, cloud banks and the current frame boundary determine where the streams disappear.

A translucent sheet gives the water its base colour. Ripples follow the release time of the water above them. Narrow light streaks stretch in free fall and small patches of foam lose droplets to either side. Each distant crag has its own moving water over the painted rock. The distant islands have weaker crosswind than the whale.

The first strip shows four views of the island at 0.25-second intervals from 1.00 s. The second follows the main stream in front of the whale's flipper at 0.125-second intervals from 20.25 s.

![Distant island falls](review/falls.jpg)

![The stream crosses the near flipper](review/curtain.jpg)

## Continuity

The timing of the 22.5-second shot and score is preserved. The camera tracks the sloping turf, tips over its edge with the seed and pulls back from the same eye. The upper branches and water use time in that same shot. Frames 120–131 show the repeating running stride. Frames 204–215 show the two front paws catching the landing and the hind legs tucking forward.

![Running under the cherry](review/stride.jpg)

![Touchdown](review/landing.jpg)

## Render path

The 960 × 540 pass runs the repository's `core.js`, player script and `review.mjs` checks. Chromium was unavailable here, so a Node VM and a Skia Canvas 2D adapter provided the page and canvas hooks. The timings in [the automatic report](review/auto.md) reflect this setup. The 1920 × 1080 export calls the same drawing function via `core.js` with Skia, including four temporal samples during fast camera travel. FFmpeg encodes the frames and stereo mix. Antialiasing and gradients can differ in Chromium.

## Final checks

The automatic review reported no warnings. Frames 108, 297 and 539 matched when redrawn after seeking. The 1080p master and the 720p preview both decode to 540 frames at 24 fps with stereo sound. Regenerating the mix from `score.mjs` reproduced the original WAV byte for byte. The tracking script and the music mix are byte-for-byte identical to v3. The largest change in mean absolute brightness between adjacent thumbnails occurs during the fast pass under the cherry, between frames 167 and 168.

![Single camera trajectory](review/sheet.jpg)
