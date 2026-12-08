// i-ran · dev · the greengrocer's hand check (outro, bars 170–173): his left hand on the near side
// wall of the crate at its rim, as Avenue.grocerGrip's HOLD gives it (cast/hand3.js), held still.
// The grip follows a photograph (Pexels 13834295, «Man Carrying a Red Plastic Crate», by Anibal
// Pabon, seen from his right side and mirrored; kept in private/refs/, out of the repo): the hand
// hooked over the rim at the crate's back end, the fingers pressed together and curled down the
// wall's outer face, the thumb inside. Seen from the shot's side (the rig 'adawn' looks −x at him,
// a little above the rim), from in front of him (the thumb's side) and from inside the crate; and the hand
// once he has let go, from the shot's side. The crate: 0.40 × 0.52 × 0.22, open.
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
            const P = CelPaint, G = Avenue.grocerGrip(), C = G.CRATE, H = G.HOLD;
            g.fillStyle = '#efe6d8'; g.fillRect(0, 0, 1440, 1080);
            // the crate in the wall's frame: he faces −z, the near (+x, his left) wall's outer face at
            // x = 0, the rim at y = 0, the back end at z = l/2; his left shoulder as in the carry
            // (0.365 over the rim, his middle 0.18 behind the crate's back end)
            const x0 = -C.w, x1 = 0, y0 = -C.h, y1 = 0, z0 = -C.l / 2, z1 = C.l / 2, T = 0.006;
            const shoulder = [-C.w / 2 + 0.19, 0.365, z1 + 0.18], zk = z1 - H.back;
            const arm = (hold) => Hand3.place({ shoulder, wrist: [hold.at[0], hold.at[1], zk + hold.at[2]], u: hold.u, w: hold.w, pose: hold.pose, side: 'left', upper: G.B.upper, fore: G.B.fore, size: G.B.size, swivel: [0.45, -1, 0.05] });
            // the crate's walls and floor as solids the hand can go behind
            const slab = (c, h) => ({ c, ax: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], h });
            const walls = [slab([-T / 2, y0 / 2, 0], [T / 2, C.h / 2, C.l / 2]), slab([x0 + T / 2, y0 / 2, 0], [T / 2, C.h / 2, C.l / 2]), slab([x0 / 2, y0 / 2, z0 + T / 2], [C.w / 2, C.h / 2, T / 2]), slab([x0 / 2, y0 / 2, z1 - T / 2], [C.w / 2, C.h / 2, T / 2]), slab([x0 / 2, y0 + T / 2, 0], [C.w / 2, T / 2, C.l / 2])];
            const views = [
                [['the grip, from the shot\'s side', '(+x, a little above the rim)'], [0.9, 0.06, zk], H.grip],
                [['the grip, from in front of him (−z):', 'the thumb\'s side'], [0.3, 0.14, -0.5], H.grip],
                [['the grip, from inside the crate:', 'the thumb on the inner face'], [-0.32, 0.3, zk - 0.3], H.grip],
                [['let go (bar 172),', 'from the shot\'s side'], [0.9, 0.06, zk], H.free],
            ];
            views.forEach(([label, eye, hold], i) => {
                const cx = 180 + i * 360, cy = 470, c = P.camera({ eye, target: [-0.03, -0.02, zk], level: false, f: 1500, cx, cy });
                g.save(); g.beginPath(); g.rect(i * 360 + 5, 60, 350, 840); g.clip();
                // the crate's faces, the far ones first (card), then the hand over them, behind the walls where they are in front of it
                const faces = [[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]];
                const mid = (f) => f.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4, s[2] + p[2] / 4], [0, 0, 0]);
                faces.sort((a, b) => c.depth(mid(b)) - c.depth(mid(a)));
                for (const f of faces) { P.path(g, c.poly(f)); g.fillStyle = '#e2b98c'; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#7a5a44'; g.stroke(); }
                const V = Hand3.view(c), L = (k) => P.css(P.mix(G.SKIN, k < 0 ? P.C('#8a5a5a') : P.C('#fff4ea'), Math.abs(k) * 0.3));
                // (inked as the film inks it, Avenue's inkHand: one contour round the hand, its lines inside)
                const o = { fill: L(0.2), shade: L(-0.8), ink: '#5a4048', seed: 'hc' + i, light: V.dir([0.12, 0.45, 1]), behind: walls.map(V.box) };
                G.inkHand(g, Hand3.drawing(V.arm({ ...arm(hold), bare: 0.12 }), V.cam, o), o, false);
                g.restore();
                g.fillStyle = '#3d3a44'; g.font = '20px Hand'; label.forEach((l, k) => g.fillText(l, i * 360 + 14, 940 + k * 24));
            });
            g.fillStyle = '#3d3a44'; g.font = '26px Hand';
            g.fillText('the greengrocer\'s left hand · hooked over the rim at the back end, fingers pressed together down the outside, thumb inside (Pexels 13834295, mirrored)', 20, 40);
        },
    });
})();
