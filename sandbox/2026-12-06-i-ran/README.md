# Aurora · Luz de fuga

An alternate cut of **I Ran (So Far Away)** by A Flock of Seagulls. Riku runs away from Akane, then runs with her. The photo booth leaves a record of the night on an empty train seat.

![Nine frames rendered from the animated scenes](render/luz-de-fuga.jpg)

## Play the cut

The main [scene.js](scene.js) runs the full 106-shot film without review labels. The picture runs for 7,304 frames at 24 fps and preserves the 4:3 composition. The older `render/i-ran.mp4` is the silent round 35 reference.

From the repository root, with Node, Chromium and FFmpeg installed, run

```sh
npm ci
P=sandbox/2026-12-06-i-ran
node "$P/tools/check-cut.mjs"
node engine/render.mjs "$P/scene.js" --size 1440 --out "$P/out/luz-de-fuga.mp4"
```

For sound, put a local copy of the 304.32-second recording at `$P/private/song.mp3` before rendering, or pass `--audio /path/to/recording.mp3`. The timing in [song.js](song.js) follows this recording. The picture renders without the song or reference images. Keep private assets and exports out of Git.

Use `npm run preview` to open the player. Select [dev/introb](dev/introb/scene.js) for shot numbers. For a short render of the run under the aurora, use

```sh
node engine/render.mjs "$P/scene.js" --size 960 --from 173 --to 184.54 --out "$P/out/chase.mp4"
```

## Where to look

| Time | Change |
| --- | --- |
| 01:45 | Akane moves through the profile drawings before meeting Riku's eyes. |
| 02:02 | A new side view follows the push-off, the swing of the knee and the opposing arm. The painted shop windows pass behind him. |
| 02:18 | Riku lifts the drink from his knee. The elbow stays by the knee as the wrist turns the same can that landed in the tray. |
| 02:53 | The camera and runner travel in the same direction along the riverbank. The stride carries across the five changes of setting. |
| 03:19 | Four exposures are taken after their flashes. The print and its reappearance on the train share those drawings. |
| 04:05 | Akane and Riku run hand in hand with alternating landings. The two profiles share one grip. |
| 04:28 | A pair of laughing close-ups leads into the white exposure. |
| 04:40 | Morning light crosses the train seat, ticket and photo strip. The strip can be rendered directly, even on a seek from the first frame. |

[check-cut.mjs](tools/check-cut.mjs) loads the production scripts in Node. It checks every frame for gaps, overlapping shots within a segment, pencil tests and mismatches with the player. It also checks the stride during stance and the dependencies of the numbered work print. Run it without installing the browser dependencies.

The character work is concentrated in these sequences. The opening walk and the frontal shots retain the earlier character rigs. The original [brief](brief.md) and [round-by-round notes](review.md) describe the earlier versions.
