// i-ran · dev · Riku: #05's figure (cast/rikufig.js) through the shop's wall view with its focal
// length multiplied, the screen centred on a place of him: the detail at 3× (or more) as the
// drawing itself makes it, not an enlargement of the 1:1 frame. Second k is ZOOM[k].
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-arm3/zoom.js --at 0.5,1.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    // [what, zoom, the place in the shop's metres centred on the screen]
    const ZOOM = [['pocket', 3, [0.16, 0.9, 3.8]], ['seat', 2, [0.27, 0.82, 3.84]], ['back', 2, [0.27, 1.22, 3.86]], ['head', 3, [0.25, 1.52, 3.9]]];
    Motion.scene({
        fps: 24, duration: ZOOM.length, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/videoshop.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
            DIR + 'segments/seg.js',
        ],
        draw(g, t, env) {
            Cel.begin(g, env);
            const P = CelPaint, k = Math.min(ZOOM.length - 1, Math.floor(t)), [, Z, c] = ZOOM[k], W0 = VideoShop.VIEWS.wall;
            const f = W0.f * Z, dz = c[2] - W0.eye[2], cx = 720 - (f * (c[0] - W0.eye[0])) / dz, cy = 540 + (f * (c[1] - W0.eye[1])) / dz;
            const view = { ...W0, f, cx, cy }, C = P.camera({ eye: view.eye, target: [view.eye[0], view.eye[1], view.eye[2] + 1], level: true, f, cx, cy });
            const cam = (x, y, z) => { const q = C.P({ x, y, z }); return [q.x, q.y, q.s]; };
            cam.eye = view.eye;
            g.fillStyle = '#d8c7a8'; g.fillRect(0, 0, 1440, 1080);
            const L = (col, kk) => VideoShop.under(col, kk, { x: 0.27 });
            RikuFig.draw(g, cam, 0.27, 3.9, L, { psi: -0.06, feet: [[-0.1, 0], [0.11, 0.02]], on: 0.75, tilt: -0.05, turn: -0.2, shade: 1, camera: view });
        },
    });
})();
