// i-ran · dev · Riku and Akane together at the arcade (cast/pairnight.js): the crane game (bars
// 119–121, 196.04–199.29 s) and the photo booth (bars 121–123, 199.29–202.58 s) as the film has
// them (segments/solo.js), and past the film's end the pages that try a change the film does not
// have yet:
//   305–309  the booth's four poses with the marks swapped (Riku on the left, Akane on the right:
//            neither drawing mirrored), each held a second
//   309–313  the crane game with Riku drawn before her (he stands behind her) and the crane's layout
//            as proposed (LAYOUT, and the set's static shaft and ball left out), at film time
//            196.2 + (t − 309)
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/pair-night/scene.js --at 196.5,199.33 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const B = (n, k) => Song.B(n, k);
    // the booth with the marks given (as segments/solo.js's boothFrame)
    function booth(g, env, t, pose, marks) {
        const v = 'booth', c = Night.cam(v), m = marks ?? Night.VIEWS[v].marks;
        const camOf = (x, y, z) => { const p = c.pt([x, y, z]); return [p[0], p[1], c.scaleAt([x, y, z])]; };
        camOf.eye = c.eye; camOf.fwd = c.fwd;
        const between = (gg) => {
            RikuFig.booth(gg, camOf, m.riku[0], m.riku[2], (col) => col, { pose, t, camera: c, seat: m.riku[1] });
            AkaneFig.booth(gg, camOf, m.akane[0], m.akane[2], (col) => col, { pose, t, phones: 1, camera: c, seat: m.akane[1] });
        };
        Night.back(g, env, v, t, { between, pose });
        Night.fore(g, env, v, t, { pose });
    }
    // the crane game, Riku before her. With LAYOUT, the set's crane as proposed to the lead (her
    // face 10 cm to +x, the stick moved to −0.26 and the drop button to where the stick was, so the
    // stick and his hand on it stand clear of her left arm): Night.CRANE's own arrays changed in
    // place for the page, and put back after it.
    const LAYOUT = { face: [0.1, 1.3, -0.02], mouth: [0.1, 1.255, 0], stick: [-0.26, 0.9, -0.18], button: [-0.12, 0.9, -0.15] };
    // The set's painting of the panel also loses its own static shaft and ball (only the rubber
    // boot stays), as proposed to the lead: RikuFig.joystick draws the stick that leans. Here the
    // set's two rules after the boot and its ball's two dabs are skipped while the page paints.
    function withLayout(fn) {
        const CR = Night.CRANE, keep = {}, P = CelPaint, dab = P.dab, rule = P.rule;
        let skip = 0;
        for (const k in LAYOUT) { keep[k] = CR[k].slice(); CR[k].splice(0, 3, ...LAYOUT[k]); }
        P.dab = function (...a) { const o = a[a.length - 1]; if (o && (o.seed === 'ball' || o.seed === 'ballhi')) return; if (o && o.seed === 'boot2') skip = 2; return dab.apply(this, a); };
        P.rule = function (...a) { if (skip > 0) { skip--; return; } return rule.apply(this, a); };
        try { return fn(); } finally { for (const k in keep) CR[k].splice(0, 3, ...keep[k]); P.dab = dab; P.rule = rule; }
    }
    function crane(g, env, t) {
        const v = 'crane', c = Night.cam(v), CR = Night.CRANE, T = (n) => Song.B(n), beat = (B(117) - B(113)) / 16;
        const u = Math.max(0, Math.min(1, (Song.twos(t, T(119)) - T(120)) / beat)), laugh = u * u * (3 - 2 * u);
        const between = (gg) => {
            RikuFig.joystick(gg, c, t, { at: [CR.stick[0], CR.knob, CR.stick[2]] });
            AkaneFig.pressed(gg, c, t, { at: CR.face, laugh, phones: 1 });
        };
        Night.back(g, env, v, t, { between });
        Night.fore(g, env, v, t, {});
        if (DEBUG) for (const [p, col] of [[CR.stick, '#00ffff'], [[CR.stick[0], CR.knob, CR.stick[2]], '#ff00ff']]) { const q = c.pt(p); g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); g.arc(q[0], q[1], 8, 0, 7); g.stroke(); }
    }
    const DEBUG = false;
    function dev(g, t, env) {
        if (t < 309) {
            const k = Math.min(3, Math.floor(t - 305)), b = Night.VIEWS.booth.marks;
            return booth(g, env, B(121, k) + 0.3, k, { riku: [-0.2, b.riku[1], b.riku[2]], akane: [0.2, b.akane[1], b.akane[2]] });
        }
        return withLayout(() => crane(g, env, 196.2 + (t - 309)));
    }
    Motion.scene({
        fps: 24, duration: 313, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/rikuarms.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'sets/videoshop.js', DIR + 'sets/journey.js', DIR + 'sets/night.js', DIR + 'sets/skyev.js', DIR + 'sets/air.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js', DIR + 'cast/akanefig.js', DIR + 'cast/pairnight.js',
            DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js', DIR + 'segments/gaze.js',
            DIR + 'segments/open.js', DIR + 'segments/shop.js', DIR + 'segments/b1-intro-a.js', DIR + 'segments/counter.js', DIR + 'segments/street.js', DIR + 'segments/introb.js', DIR + 'segments/verse1.js', DIR + 'segments/chorus1.js', DIR + 'segments/link.js', DIR + 'segments/verse2.js', DIR + 'segments/chorus2.js', DIR + 'segments/solo.js', DIR + 'segments/verse3.js', DIR + 'segments/chorus3.js', DIR + 'segments/outro.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }, { family: 'Titan One', src: 'fonts/TitanOne-latin.woff2' }],
        setup() {
            const film = Board.film();
            if (Board.state) Board.state.label = false;
            this.shots = film.list;
            return { film };
        },
        draw(g, t, env) {
            Cel.begin(g, env);
            if (t >= 305) return dev(g, t, env);
            env.state.film.segAt(t).draw(g, t, env);
        },
        post(ctx, t, env) {
            if (t >= 305) return CelFilm.post(ctx, t, env, { look: 'print' });
            const film = env.state.film, seg = film.segAt(t);
            if (!seg.board) CelFilm.post(ctx, t, env, { look: 'print', ...seg.post(t) });
            Board.label(ctx, t, env, film.shotAt(t));
        },
    });
})();
