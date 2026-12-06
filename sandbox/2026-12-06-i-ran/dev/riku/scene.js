// dev sheet: Riku alone, no finish. One drawing a second:
//   0 calm, in the film's close-up (600, 556, scale 3.3)      1 struck (awe, jolt, blush, sweat, shock)
//   2 the medium close-up                                     3 tiny: the reflection in her pupil
//   4 noticing (awe 0.45: the lips part)                      5 the hold after the hit (jolt 0.25, rings)
//   6 the eyes very close, with detail                        7 the lids: half shut and shut
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku/scene.js --at 0.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5 --size 1440
Motion.scene({
    fps: 24, duration: 8, logical: [1440, 1080],
    uses: ['styles/cel-anime/cel.js', 'sandbox/2026-12-06-i-ran/cast/riku.js'],
    draw(g, t, env) {
        Cel.begin(g, env);
        g.fillStyle = '#d6cfc0';
        g.fillRect(0, 0, env.W, env.H);
        if (t < 1) Riku.close(g, 600, 556, 3.3, { lightT: t });
        else if (t < 2) Riku.close(g, 600, 556, 3.3, { lightT: t, awe: 1, blush: 1, sweat: 0.6, jolt: 1, shock: 1 });
        else if (t < 3) Riku.close(g, 640, 470, 2.1, { lightT: t });
        else if (t < 4) {
            // As segments/gaze.js uses him: inside a pupil about 230 × 400, at half strength, at
            // scale 0.62 sinking and turning to 0.36 (top row, on the pupil's paint); and the same
            // three drawings at full strength on the sheet's ground (bottom row), to judge the
            // silhouette and the eyes on their own.
            for (const [i, [s, rot, dy]] of [[0.62, -0.12, 40], [0.5, -0.36, 62], [0.36, -0.62, 100]].entries()) {
                for (const row of [0, 1]) {
                    const cx = 250 + i * 470, cy = 275 + row * 530, pupil = Cel.ellipse(cx, cy, 115, 200, 0, 16);
                    Cel.piece(g, {
                        shape: pupil, fill: row ? '#d6cfc0' : '#38200f', seed: 'pp' + i,
                        inside: (gg) => {
                            gg.save();
                            gg.globalAlpha = row ? 1 : 0.5;
                            gg.translate(cx + 11, cy + dy);
                            gg.rotate(rot);
                            Riku.close(gg, 0, 0, s, { awe: 1, lightT: t, blush: 1 });
                            gg.restore();
                        },
                    });
                }
            }
        } else if (t < 5) Riku.close(g, 600, 556, 3.3, { lightT: t, awe: 0.45 });
        else if (t < 6) Riku.close(g, 600, 556, 3.3, { lightT: t, awe: 1, blush: 1, sweat: 0.9, jolt: 0.25, rings: 1, ringT: 0.4 });
        else if (t < 7) Riku.close(g, 720 - 15 * 7.6, 540 - 4 * 7.6, 7.6, { lightT: t, detail: 1 });
        else {
            Riku.close(g, 330, 470, 2.1, { lightT: t, open: 0.45 });
            Riku.close(g, 1010, 470, 2.1, { lightT: t, open: 0 });
        }
    },
});
