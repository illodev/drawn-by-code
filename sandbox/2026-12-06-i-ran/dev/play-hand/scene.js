// i-ran · dev · the hand of «PLAY» (#09): his right hand comes down onto the walkman's PLAY key,
// over the shot's camera (cast/walkman.js). Each second a different way of pressing, to choose
// the one that is natural from his body and reads from this camera:
//   0–1  the index from above, the elbow back
//   1–2  the index from above, the elbow out
//   2–3  the thumb, the hand on the side of his hip
//   3–4  the index from above, the palm towards his hip, the back of the hand to us, the
//        elbow out (the frame lowered so the hand is whole)
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/play-hand/scene.js --at 0.5,1.5,2.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 4, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'cast/hand3.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js', DIR + 'sets/sky.js', DIR + 'sets/avenue.js', DIR + 'cast/walkman.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            const W = Walkman, R = W.RIKU, st = W.state(t, 9), fr = W.hip(g, env, t, st).frame;
            const sh = Mob.shoulders('riku', R.x, R.z, W.POSE)[1], B = Mob.BUILD.riku, k = W.key('play', 0, fr);
            const KEY = { index: [10, 22, 14, 2], middle: [46, 70, 36, 0], ring: [52, 76, 38, -3], little: [58, 78, 38, -7], thumb: { out: 22, down: 22, nail: [0, 0.82, 0.57], bend: [12, 16] } };
            const i = Math.floor(t);
            let arm;
            if (i === 0) arm = Hand3.reach({ shoulder: sh, to: k.top, pose: KEY, upper: B.upper, fore: B.fore, size: 0.97, swivel: [0.2, -0.3, -1], roll: 10, ext: -30 });
            else if (i === 1) arm = Hand3.reach({ shoulder: sh, to: k.top, pose: KEY, upper: B.upper, fore: B.fore, size: 0.97, swivel: [1, -0.3, -0.2], roll: 10, ext: -30 });
            else if (i === 2) arm = Hand3.reach({ shoulder: sh, to: k.top, tip: 'thumb', pose: Hand3.POSES.open, upper: B.upper, fore: B.fore, size: 0.97, swivel: [0.4, -1, -0.3], roll: 80, ext: 10 });
            else {
                // right hand, palm towards his hip (−x), fingers down: its thumb is to the front (+z)
                const u = [0, -1, 0.18], w = [1, 0.05, 0], pad = Hand3.local(KEY, 0.97).pads.index;
                const uu = (() => { const l = Math.hypot(...u); return u.map((x) => x / l); })(), vv = [uu[1] * w[2] - uu[2] * w[1], uu[2] * w[0] - uu[0] * w[2], uu[0] * w[1] - uu[1] * w[0]];
                const wn = [vv[1] * uu[2] - vv[2] * uu[1], vv[2] * uu[0] - vv[0] * uu[2], vv[0] * uu[1] - vv[1] * uu[0]];
                const wrist = [0, 1, 2].map((j) => k.top[j] - (uu[j] * pad[0] + vv[j] * pad[1] + wn[j] * pad[2]));
                arm = Hand3.place({ shoulder: sh, wrist, u, w, pose: KEY, side: 'right', upper: B.upper, fore: B.fore, size: 0.97, swivel: [1, 0.1, -0.35] });
            }
            const V = Hand3.view(W.cam()), L = (c, kk) => P.css(W.LIGHT(P.C(c), kk));
            const P = CelPaint;
            Hand3.draw(g, V.arm({ ...arm, bare: 0.12 }), V.cam, { fill: P.css(W.LIGHT(P.C(Riku.C.skin), 0.3)), shade: P.css(W.LIGHT(P.C(Riku.C.skinShade), 0.3)), nail: P.css(W.LIGHT(P.C('#f9e7e2'), 0.5)), seed: 'ph', light: V.dir([0.6, 0.65, -0.45]) });
            g.fillStyle = '#000'; g.font = '28px monospace'; g.fillText(['index, elbow back', 'index, elbow out', 'thumb', 'index, palm in, elbow out'][i] + ' · elbow ' + arm.elbow.map((v) => v.toFixed(2)).join(','), 30, 1050);
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
