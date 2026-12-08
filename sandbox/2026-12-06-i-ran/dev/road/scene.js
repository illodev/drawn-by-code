// i-ran · dev · intro B's painted backgrounds from the title to dusk on the station road
// (sets/avenue.js's 'title', 'side' and 'low' views, sets/road.js), each shot on its own time
// in the film, with a Mob stand-in for Riku (Mob 'riku', walking) where he will be. The lead's
// cels, credits and lettering are not here.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/road/scene.js --at 45,49,50.8,52.4,54 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const B = (n, k) => Song.B(n, k), SPEED = 0.62 * 147.7 / 60, RX = -0.6;   // he walks at x −0.6 towards −z
    // a set's camera as the figures want it
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    const riku = (g, cam, x, z, psi, dist, L) => Mob.draw(g, cam, 'riku', x, z, L, { psi, ph: dist / 1.24, stride: 1.24, shade: 1 });
    const avL = (x, z, y = 1) => (col, k) => Avenue.under(col, 1, x, z, y, k);
    const lerp = (a, b, u) => a + (b - a) * u;
    let shots = null;
    const list = () => [
        // bars 25–29: the title, from the road outside the mouth; Riku walks out from the video shop towards us
        [B(25), B(29), 'title', (g, env, t) => {
            Avenue.back(g, env, 'title', t, { lit: 1 });
            const tt = Song.twos(t, B(25)), d = (tt - B(25)) * SPEED, z = 9.4 - d, x = lerp(2.2, RX, Math.min(1, d / 5));
            riku(g, camOf(Avenue.cam('title')), x, z, Math.PI, d, avL(x, z));
        }],
        // bars 29–31 and 32: the walk out of the avenue, seen from his right (the rig 'side')
        [B(29), B(31), 'side', (g, env, t) => walkAv(g, env, t)],
        [B(32), B(33), 'side', (g, env, t) => walkAv(g, env, t)],
        // bar 31: the trainers' insert, the paving from 0.3 m up
        [B(31), B(32), 'low', (g, env, t) => {
            const zc = Avenue.sideZ(t), c = Avenue.sideBack(g, env, 'low', t, { z: zc, layer: 'back' });
            riku(g, camOf(c), RX, zc, Math.PI + 0.12, Song.twos(t) * SPEED, avL(RX, zc));
        }],
    ];
    // the walk: what is behind him, him (a stand-in, on twos, kept in the middle), what is in front
    function walkAv(g, env, t) {
        const zc = Avenue.sideZ(t), c = Avenue.sideBack(g, env, 'side', t, { z: zc, layer: 'back' });
        riku(g, camOf(c), RX, zc, Math.PI + 0.12, Song.twos(t) * SPEED, avL(RX, zc));
        Avenue.sideBack(g, env, 'side', t, { z: zc, layer: 'fore' });
    }
    Motion.scene({
        fps: 24, duration: 90, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            shots = shots ?? list();
            const s = shots.find(([a, b]) => t >= a && t < b);
            if (!s) { g.fillStyle = '#222'; g.fillRect(0, 0, 1440, 1080); return; }
            s[3](g, env, t);
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
