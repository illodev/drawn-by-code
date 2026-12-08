// i-ran · dev · the air (sets/air.js): chorus 3's places, one page a view, then the pages that
// run (the slides at running speed, the walkman's fall). The two of them are stood in as the
// crowd's figures (cast/mob.js) on their marks, running in place where the lead's block puts
// them (Air.VIEWS[v].marks.run = [x, z, y], drawn through Air.cam(v) with their feet at y).
//
//   0–1    roofs        (bars 149–151) at the shot's start      1–2   roofs, 16 m on (bar 151)
//   2–3    roofs, the slip's smear (bar 153.5, o.blur)
//   3–4    wires        (151–153) before they pass               4–5   wires, the sparrows bursting off
//   5–6    avenue       (154–155) the walkman's fall, early      6–7   the fall, landing
//   7–8    aurora       (155–157)
//   8–9    cloudtops    (157–159)                                9–10  cloudtops, 12 m on, the kicks
//   10–11  coast        (159–161)
//   11–12  curve        (161–163) at the push-in's start        12–13 curve, pushed in
//   13–14  morning      (164–165, the white's sky)               14–15 morning, the outro's rise and its cloud
//   15–16  aurora without SkyEv's curtains (to judge the sky under them)
//   16–17  morning at the outro's last shot's start (rise 0: the roofs and the wires)
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/air/scene.js --at 0.5,1.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const B = (n, k = 0) => Song.B(n, k);
    const twos = (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12;
    const beat = () => (B(153) - B(149)) / 16;
    // the crowd's figures as markers, running in place on the view's mark (she half a step ahead)
    function pair(g, v, t, o = {}) {
        if (typeof Mob === 'undefined') return;
        const c = Air.cam(v), m = Air.VIEWS[v].marks.run, x = m[0], z = m[1], y = m[2] ?? 0;
        const f = (X, Y, Z) => { const q = c.P({ x: X, y: Y + y, z: Z }); return [q.x, q.y, q.s]; };
        f.eye = [c.eye[0], c.eye[1] - y, c.eye[2]];
        f.fwd = c.fwd;
        const ph = ((twos(t) - B(149)) / beat()) / 2, psi = o.psi ?? 0;
        Mob.draw(g, f, 'girl', x - 0.5, z + 0.35, Air.light(v, x, y, z, t), { psi, run: { ph: ph + 0.25, stride: 4 }, shade: 1 });
        Mob.draw(g, f, 'riku', x, z, Air.light(v, x, y, z, t), { psi, run: { ph, stride: 4 }, shade: 1 });
    }
    // the pages: [view, bar the clock reads, run (m) or null for the view's own, extra o]
    const PAGES = [
        ['roofs', 149.2, 0.5], ['roofs', 151, 16], ['roofs', 153.5, 36, { blur: 1, figs: false }],
        ['wires', 151.2, null], ['wires', 152.3, null],
        ['avenue', 154.15, null], ['avenue', 154.9, null],
        ['aurora', 155.6, null, { psi: Math.PI }],
        ['cloudtops', 157.2, 'lead'], ['cloudtops', 158.4, 'lead'],
        ['coast', 159.5, null],
        ['curve', 161.2, null, { push: 0.05 }], ['curve', 162.8, null, { push: 0.95 }],
        ['morning', 164.6, null], ['morning', 183, null, { rise: 1, cloud: { away: 0.4 }, figs: false }],
        ['aurora', 155.6, null, { psi: Math.PI, noEv: true }],
        ['morning', 181.05, null, { rise: 0, cloud: { away: 0 }, figs: false }],
    ];
    const RAW = false;   // (true: the painting without the film's finish, to judge the paint)
    Motion.scene({
        fps: 24, duration: PAGES.length, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'sets/skyev.js', DIR + 'sets/air.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        shots: PAGES.map((p, i) => [i, i + 1, p[0] + ' ' + p[1]]),
        draw(g, t, env) {
            const i = Math.min(PAGES.length - 1, Math.floor(t)), [v, bar, run, extra = {}] = PAGES[i];
            if (!Air.VIEWS[v]) { g.fillStyle = '#333'; g.fillRect(0, 0, 1440, 1080); return; }
            const tt = B(bar) + (t - i) * 0.5, o = { ...extra };
            if (run === 'lead') o.z = Air.SPEED * (tt - B(149));   // (the lead's clock: runAt(t).d)
            else if (run !== null) o.z = run + Air.SPEED * (tt - B(bar));
            const figs = extra.figs !== false && v !== 'avenue' && v !== 'morning';
            const between = (gg) => {
                // (the aurora's curtains are sets/skyev.js's, drawn with this view's lens)
                if (v === 'aurora' && !extra.noEv && typeof SkyEv !== 'undefined') SkyEv.inside(gg, env, tt, 1 - (tt - B(155)) / (B(157) - B(155)), { ...Air.VIEWS.aurora.ins, t0: B(155) });
                if (figs) pair(gg, v, tt, extra);
            };
            Air.back(g, env, v, tt, { ...o, between });
            Air.fore(g, env, v, tt, o);
            if (v === 'avenue') {   // the walkman's fall: a stand-in (the lead draws it with cast/walkman.js)
                const f = Air.fall(tt);
                if (f) {
                    g.save(); g.translate(f.x, f.y); g.rotate(f.rot);
                    g.fillStyle = '#d0d4da'; g.fillRect(-0.055 * f.s, -0.04 * f.s, 0.11 * f.s, 0.08 * f.s);
                    g.fillStyle = '#e8792e'; g.beginPath(); g.arc(f.lead[0], f.lead[1], Math.max(1, 0.05 * f.s), 0, 6.283); g.fill();
                    g.restore();
                }
            }
        },
        post(ctx, t, env) { if (!RAW) CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
