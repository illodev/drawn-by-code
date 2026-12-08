// i-ran · dev · the greengrocer's hand check (outro, bars 170–173): his left hand pinching the
// near side wall of the crate at its rim (Avenue.grocerGrip: pose RIM, cast/hand3.js), held still
// and seen from three sides: from the shot's side (the back of the hand: the rig 'adawn' looks −x
// at him), from in front of him (the thumb's side) and from above. The crate: 0.40 × 0.52 × 0.22.
// The shot's frames with their crops are the other half of the check (dev/road/dawn.js, { grocer: true }).
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/road/handcheck.js --at 0.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 1, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }],
        draw(g, t, env) {
            const P = CelPaint, G = Avenue.grocerGrip(), C = G.CRATE;
            g.fillStyle = '#efe6d8'; g.fillRect(0, 0, 1440, 1080);
            // the crate in his own frame turned to the world's: he faces −z, his left (+x) wall's outer face at x = 0, the rim at y = 0
            const x0 = -C.w, x1 = 0, y0 = -C.h, y1 = 0, z0 = -C.l / 2, z1 = C.l / 2;
            const wrist = [0.021, 0.035, 0.03], shoulder = [-C.w / 2 + 0.16, 0.42, 0.4];
            const arm = Hand3.place({ shoulder, wrist, u: [0, -1, 0.12], w: [1, 0, 0], pose: G.RIM, side: 'left', upper: G.B.upper, fore: G.B.fore, size: G.B.size, swivel: [0.45, -1, 0.05] });
            const views = [
                ['from the shot\'s side (+x): the back of the hand', [0.75, 0.02, 0.03]],
                ['from in front of him (−z): the thumb\'s side', [0.32, 0.12, -0.7]],
                ['from above, a little outside', [0.3, 0.75, 0.1]],
            ];
            views.forEach(([label, eye], i) => {
                const cx = 240 + i * 480, cy = 470, c = P.camera({ eye, target: [-0.03, -0.06, 0.03], level: false, f: 1500, cx, cy });
                g.save(); g.beginPath(); g.rect(i * 480 + 6, 60, 468, 840); g.clip();
                // the crate's faces that look at this camera, the far ones first (card), then its edges
                const faces = [[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]];
                faces.sort((a, b) => c.depth(b.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4, s[2] + p[2] / 4], [0, 0, 0])) - c.depth(a.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4, s[2] + p[2] / 4], [0, 0, 0])));
                for (const f of faces) { const pts = c.poly(f); P.path(g, pts); g.fillStyle = '#e2b98c'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#7a5a44'; g.stroke(); }
                const V = Hand3.view(c), wall = { c: [-0.003, y0 / 2, 0], ax: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], h: [0.004, C.h / 2, C.l / 2] };
                const L = (k) => P.css(P.mix(G.SKIN, k < 0 ? P.C('#8a5a5a') : P.C('#fff4ea'), Math.abs(k) * 0.3));
                Hand3.draw(g, V.arm({ ...arm, bare: 0.12 }), V.cam, { fill: L(0.2), shade: L(-0.8), ink: '#5a4048', seed: 'hc' + i, light: V.dir([0.12, 0.45, 1]), behind: [V.box(wall)] });
                g.restore();
                g.fillStyle = '#3d3a44'; g.font = '22px Hand'; g.fillText(label, i * 480 + 20, 940);
            });
            g.fillStyle = '#3d3a44'; g.font = '28px Hand';
            g.fillText('the greengrocer\'s left hand · pose RIM: four fingers down the wall\'s outside, the thumb over the rim inside (hidden by the wall)', 20, 40);
        },
    });
})();
