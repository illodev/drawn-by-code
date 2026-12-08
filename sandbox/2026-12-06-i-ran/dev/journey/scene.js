// i-ran · dev · the journey's worlds (sets/journey.js): the places chorus 2's run passes through,
// two seconds each on the run's side camera with a Mob stand-in for Riku running through them at
// 4.9 m/s (on twos, kept in the middle of the frame), Akane's stand-in where she stands (rice, sea),
// then the pier's two stills: postcard 2 with his stand-in where he kneels, and the solo's opening
// ('pierClose') with the two stand-ins where they kneel and crouch. The run is smeared as chorus 1's
// road is (Journey.back's o.run, its default). The film's print finish. dev/journey/nox.js is the same
// without sets/crossing.js (the night's fallback: the lit paintings as they are).
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/journey/scene.js --at 1,3,5,7,9,11 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    const WORLDS = ['dawn', 'rice', 'sea', 'mountain'];
    // which side of a figure takes the second tone (Mob's shade: the screen side away from the light)
    const SHADE = { dawn: -1, rice: 1, sea: 1, mountain: -1 };
    function run(g, env, t, world, t0) {
        const L0 = Journey.LINE, tt = Song.twos(t, t0), d = L0.speed * (tt - t0), z = L0.z0 + d;
        const c = Journey.back(g, env, world, t, { z });
        const m = Journey.MARKS[world] ?? {};
        // her stand-in where she waits (behind his line: drawn before him)
        if (m.akane) Mob.draw(g, camOf(c), 'girl', m.akane[0], m.akane[1], Journey.light(world, m.akane[0], m.akane[1], 1, t), { psi: -Math.PI / 2, shade: SHADE[world] });
        Mob.draw(g, camOf(c), 'riku', L0.x, z, Journey.light(world, L0.x, z, 1, t), { psi: 0, run: true, ph: d / 4, stride: 4.0, shade: SHADE[world], phones: false, walkman: false });
        Journey.fore(g, env, world, t, { z });
    }
    function pier(g, env, t, view) {
        const c = Journey.back(g, env, view, t);
        const m = Journey.MARKS[view];
        // (she first: on the far side of him from this camera? both are side-on in pierClose: the nearer last)
        const figs = [];
        if (m?.riku) figs.push(['riku', m.riku]);
        if (m?.akane) figs.push(['girl', m.akane]);
        figs.sort((a, b) => c.depth([b[1][0], 0.6, b[1][1]]) - c.depth([a[1][0], 0.6, a[1][1]]));
        for (const [who, p] of figs) Mob.draw(g, camOf(c), who, p[0], p[1], Journey.light(view, p[0], p[1], 0.5, t), { psi: p[2] ?? m.psi ?? 0, shade: -1, phones: false, walkman: false });
        Journey.fore(g, env, view, t);
        // (the round cloud's mark: a ring where the sky's agent puts it)
        if (env.mark !== false && m?.sky) { g.save(); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.arc(m.sky[0], m.sky[1], 60, 0, Math.PI * 2); g.stroke(); g.restore(); }
    }
    Motion.scene({
        fps: 24, duration: 12, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js',
            { src: DIR + 'sets/crossing.js', optional: true }, DIR + 'sets/journey.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const i = Math.min(5, Math.floor(t / 2)), w = i < 4 ? WORLDS[i] : i === 4 ? 'pier' : 'pierClose';
            if (!Journey.WORLDS.includes(w)) { g.fillStyle = '#555'; g.fillRect(0, 0, 1440, 1080); return; }
            if (i >= 4) pier(g, env, t, w);
            else run(g, env, t, w, i * 2);
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
