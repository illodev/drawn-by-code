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
        [B(32), B(33), 'side', (g, env, t) => walkRoad(g, env, t)],
        // bars 33–39 and 40–49: the walk's pan down the station road (bars 45 and 47 are other shots: here the walk goes on)
        [B(33), B(39), 'pan', (g, env, t) => walkRoad(g, env, t)],
        // bar 39: the station clock's insert
        [B(39), B(40), 'clock', (g, env, t) => Road.back(g, env, 'clock', t)],
        [B(40), B(43), 'pan', (g, env, t) => walkRoad(g, env, t)],
        // bar 43: up the road from the crossing, the lamps going out in a row towards us
        [B(43), B(44), 'lamps', (g, env, t) => {
            const c = Road.back(g, env, 'lamps', t), z = Road.Z(t);
            riku(g, camOf(c), RX, z, Math.PI, Song.twos(t) * SPEED, Road.light(RX, z, 1, t));
        }],
        [B(44), B(49), 'pan', (g, env, t) => walkRoad(g, env, t)],
        // bar 31: the trainers' insert, the paving from 0.3 m up
        [B(31), B(32), 'low', (g, env, t) => {
            const zc = Avenue.sideZ(t), c = Avenue.sideBack(g, env, 'low', t, { z: zc, layer: 'back' });
            riku(g, camOf(c), RX, zc, Math.PI + 0.12, Song.twos(t) * SPEED, avL(RX, zc));
        }],
    ];
    function walkRoad(g, env, t) {
        const zc = Road.Z(t), c = Road.back(g, env, 'pan', t);
        riku(g, camOf(c), RX, zc, Math.PI + 0.12, Song.twos(t) * SPEED, zc > -0.4 ? avL(RX, zc) : Road.light(RX, zc, 1, t));
        Road.fore(g, env, 'pan', t);
    }
    // the walk: what is behind him, him (a stand-in, on twos, kept in the middle), what is in front
    function walkAv(g, env, t) {
        const zc = Avenue.sideZ(t), c = Avenue.sideBack(g, env, 'side', t, { z: zc, layer: 'back' });
        riku(g, camOf(c), RX, zc, Math.PI + 0.12, Song.twos(t) * SPEED, avL(RX, zc));
        Avenue.sideBack(g, env, 'side', t, { z: zc, layer: 'fore' });
    }
    globalThis.DBG_MODE = 2; Motion.scene({
        fps: 24, duration: 90, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            shots = shots ?? list();
            const s = shots.find(([a, b]) => t >= a && t < b);
            if (!s) { g.fillStyle = '#222'; g.fillRect(0, 0, 1440, 1080); return; }
            try { const m = (globalThis.DBG_MODE ?? 0); if (m === 1) { Sky.back(g, env, { name: 'x', yaw: 120, f: 1150, cy: 1040 }, t); return; } if (m === 2) { const c = Road.cam('clock'); Road.paint(g, c, 0, { noHands: true }); return; } s[3](g, env, t); } catch (e) { console.log('ERR', e.stack); }
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
