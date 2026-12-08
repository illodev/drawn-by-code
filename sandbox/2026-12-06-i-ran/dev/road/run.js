// i-ran · dev · chorus 1, bar 75: the road at speed. He runs back up the station road from the
// store towards the crossing, screen-left (towards +z), at about 6 m/s on twos, seen by the walk's
// camera (Avenue's rig 'side', here 'run': the stretch past the crossing) at night, the far layers
// smeared along the run. A Mob stand-in runs where he will be (his real run is another agent's).
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/road/run.js --at 123.6,124.0,124.4,124.8,125.1 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const B = (n, k) => Song.B(n, k), RX = -0.6;
    // bar 75: from z −185 to −175 in the bar, on twos (the camera keeps him in the middle)
    const Z0 = -185, Z1 = -175;
    const zAt = (t) => { const tt = Song.twos(t, B(75)); return Z0 + ((Z1 - Z0) * (tt - B(75))) / (B(76) - B(75)); };
    const speed = () => (Z1 - Z0) / (B(76) - B(75));
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    Motion.scene({
        fps: 24, duration: 140, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            if (!window.__logged) { window.__logged = 1; console.log('LOTS ' + JSON.stringify(Crossing.PLAN.LOTS.filter((L) => L.s > 0).map((L) => [L.kind, L.z0.toFixed(1), L.z1.toFixed(1), L.floors, L.back?.toFixed(1), L.name, L.shut, L.gate?.toFixed(1), L.hedge, L.pine?.toFixed(1)]))); console.log('POLES ' + JSON.stringify(Crossing.PLAN.POLES.map((p) => [p.z, !!p.lamp]))); }
            const SPEED = speed(), z = zAt(t), o = { z, run: SPEED };
            const c = Road.back(g, env, 'pan', t, o);
            // the stand-in: Mob's riku with a runner's stride, his left side to us, on twos
            const tt = Song.twos(t, B(75));
            Mob.draw(g, camOf(c), 'riku', RX, z, Road.light(RX, z, 1.5, t), { psi: 0.12, ph: (tt * SPEED) / 2.2, stride: 2.2, shade: -1, bounce: 1.4, swing: 1.6 });
            Road.fore(g, env, 'pan', t, o);
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
