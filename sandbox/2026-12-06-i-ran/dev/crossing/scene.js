// i-ran · dev · bars 47–57: the green light coming down over the roofs, the level crossing and
// its train, night over the crossing, the road to the store and the store's front
// (sets/crossing.js), each shot on its own time in the film, with a Mob stand-in for Riku at
// x −0.6 where he will be. The train's and the doors' light is laid on the stand-in the way the
// lead can lay it on his figure (Crossing.trainLight / doorLight / alarmLight, by screen x).
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/crossing/scene.js --at 78,80.5,81.5,83,85.5,88.5,92,94.2 --size 1440
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/crossing/scene.js --from 82.5 --to 84.13 --size 1440 --out sandbox/2026-12-06-i-ran/dev/crossing/out/train.mp4
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const B = (n, k) => Song.B(n, k), SPEED = 0.62 * 147.7 / 60, RX = -0.6;
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    const lerp = (a, b, u) => a + (b - a) * u, clamp = (u) => Math.max(0, Math.min(1, u));
    // Riku's place and heading in each shot (on twos), and how far he has walked (for the stride)
    const where = (view, t) => {
        const tt = Song.twos(t);
        if (view === 'roofs') { const d = (tt - B(47)) * SPEED; return { x: RX, z: -93 - d, psi: Math.PI, d }; }
        if (view === 'crossing') { const d = Math.min(1.8, (tt - B(49)) * SPEED); return { x: RX, z: -112.8 - d, psi: Math.PI, d, still: d >= 1.8 }; }
        if (view === 'night') { const d = Math.max(0, (tt - (B(51) + 1.0)) * SPEED); return { x: RX, z: -114.6 - d, psi: Math.PI, d, still: d <= 0 }; }
        if (view === 'road') { const d = (tt - B(53)) * SPEED; return { x: RX, z: -124.5 - d, psi: Math.PI, d }; }
        // the front: he comes along the store's pavement to the doors and stops before them
        const a = [-4.2, -203.6], b = [-8.15, -205.2], len = Math.hypot(b[0] - a[0], b[1] - a[1]), d = clamp((tt - (B(55) + 0.6)) * SPEED / len) * len, u = d / len;
        return { x: lerp(a[0], b[0], u), z: lerp(a[1], b[1], u), psi: u < 1 ? Math.atan2(b[0] - a[0], b[1] - a[1]) : Math.PI, d, still: u >= 1 };
    };
    // the stand-in, drawn straight on the frame (its floor shadow multiplies the road); the
    // train's, the doors' and the alarm's light is laid over the figure only, through a mask of it
    let mask = null, lay = null;
    const canvasLike = (cv, old) => { if (old && old.width === cv.width && old.height === cv.height) return old; const n = document.createElement('canvas'); n.width = cv.width; n.height = cv.height; return n; };
    function riku(g, env, view, t, o) {
        const c = Crossing.cam(view), w = where(view, t), L = (col, k) => Crossing.under(view, col, w.x, w.z, t, k);
        const pose = w.still ? { psi: w.psi, shade: 1 } : { psi: w.psi, ph: w.d / 1.24, stride: 1.24, shade: 1 };
        Mob.draw(g, camOf(c), 'riku', w.x, w.z, L, pose);
        const p = c.P({ x: w.x, y: 0.9, z: w.z }), half = 0.5 * p.s, o2 = { ...o, riku: [w.x, w.z] }, strips = [];
        for (let X = p.x - half; X < p.x + half; X += 6) {
            for (const f of [Crossing.trainLight, Crossing.doorLight, Crossing.alarmLight]) {
                const l = f(view, X + 3, t, o2);
                if (l.k > 0.01) strips.push([X, l]);
            }
        }
        if (!strips.length) return;
        const cv = g.canvas;
        mask = canvasLike(cv, mask);
        lay = canvasLike(cv, lay);
        const mg = mask.getContext('2d'), yg = lay.getContext('2d');
        for (const q of [mg, yg]) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, cv.width, cv.height); q.setTransform(g.getTransform()); }
        Mob.draw(mg, camOf(c), 'riku', w.x, w.z, L, pose);
        for (const [X, l] of strips) { yg.fillStyle = `rgba(${l.col[0]},${l.col[1]},${l.col[2]},${(0.45 * l.k).toFixed(3)})`; yg.fillRect(X, 0, 6, 1080); }
        yg.setTransform(1, 0, 0, 1, 0, 0);
        yg.globalCompositeOperation = 'destination-in';
        yg.drawImage(mask, 0, 0);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(lay, 0, 0);
        g.restore();
    }
    const SHOTS = () => [[B(47), B(49), 'roofs'], [B(49), B(51), 'crossing'], [B(51), B(53), 'night'], [B(53), B(55), 'road'], [B(55), B(57) + 1.5, 'front']];
    Motion.scene({
        fps: 24, duration: 96, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            window.CROSSING_HIST = 1;
            Cel.begin(g, env);
            const s = SHOTS().find(([a, b]) => t >= a && t < b);
            if (!s) { g.fillStyle = '#222'; g.fillRect(0, 0, 1440, 1080); return; }
            const view = s[2], o = { ...(globalThis.DEV_O ?? {}) };
            Crossing.back(g, env, view, t, o);
            riku(g, env, view, t, o);
            Crossing.fore(g, env, view, t, o);
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
