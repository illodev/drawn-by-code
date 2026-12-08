// i-ran · dev · Riku from behind (cast/rikuback.js) in the film's own shots, without touching
// the film's out/: second k of this scene is the film at TIMES[k]. The video shop's wide cut
// (#05) is drawn as segments/shop.js draws it, but with the figure's own head and walkman (the
// line that has the crowd kit draw them over him is left out, as the report asks the lead).
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-back2/scene.js --at 0.5,1.5,2.5,3.5,4.5,5.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const TIMES = [25.5, 34.54, 34.92, 35.29, 35.58, 36.25, 26.9, 35.08];
    Motion.scene({
        fps: 24, duration: TIMES.length, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/videoshop.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
            DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js', DIR + 'segments/gaze.js',
            DIR + 'segments/open.js', DIR + 'segments/shop.js', DIR + 'segments/b1-intro-a.js', DIR + 'segments/counter.js', DIR + 'segments/street.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        setup() { return { film: Board.film() }; },
        draw(g, t, env) {
            Cel.begin(g, env);
            RikuBack.draw = RikuFig.draw;          // the film's door shot, with this figure in the old one's place
            const k = Math.min(TIMES.length - 1, Math.floor(t)), T = TIMES[k];
            if (T < 27) { wall(g, T, env); return; }
            env.state.film.segAt(T).draw(g, T, env);
        },
        post(ctx, t, env) { const T = TIMES[Math.min(TIMES.length - 1, Math.floor(t))]; CelFilm.post(ctx, T, env, { look: 'print', ...env.state.film.segAt(T).post(T) }); },
    });
    // segments/shop.js's wall cut, Riku only from his own drawing (its other parts as there)
    function wall(g, t, env) {
        const I = Song.INTRO, T0 = I.shimmer2, P = CelPaint, { clamp, ease } = Stage, lerp = (a, b, u) => a + (b - a) * u;
        const twos = (tt, at = 0) => at + Math.floor((tt - at) * 12 + 1e-6) / 12;
        const camOf = (view) => { const c = (x, y, z) => { const p = VideoShop.at(view, x, y, z); return [p.x, p.y, p.s]; }; c.eye = VideoShop.VIEWS[view].eye; return c; };
        const raised = (cam, y0) => { const c = (x, y, z) => cam(x, y + y0, z); c.eye = [cam.eye[0], cam.eye[1] - y0, cam.eye[2]]; return c; };
        const lightAt = (pass, x, gain = 1) => (col, k) => { const c = VideoShop.under(col, k, { x }); return pass == null ? c : P.mix(c, VideoShop.under(col, k, { pass, x }), gain); };
        const RIKU = { x: 0.27, z: 3.9 }, LIGHT = [-0.8, 0.45, -0.4];
        const standing = (tt) => { const u = ease(clamp((twos(tt, T0) - T0 - 0.7) / 1.5)); return { psi: -0.06, feet: [[-0.1, 0], [0.11, 0.02]], on: lerp(0.75, -0.7, u), tilt: lerp(-0.05, -0.15, u), turn: -0.2, shade: 1 }; };
        const skin = (L) => ({ fill: P.css(L(P.C(Riku.C.skin), 0.3)), shade: P.css(L(P.C(Riku.C.skin), -0.9)), nail: P.css(L(P.C('#f9e7e2'), 0.5)) });
        const IN = 0.15, OUT = 2.45, td = twos(t, T0) - T0, seen = td >= IN - 1e-6 && td < OUT - 1e-6, pass = seen ? clamp((td - IN) / (OUT - IN)) : null;
        VideoShop.back(g, env, 'wall', t, { pass });
        const cam = camOf('wall'), S = { ...VideoShop.sill, x: -1.03 };
        Mob.cat(g, raised(cam, S.y), S.x, S.z, lightAt(pass, S.x, 0.25), { coat: 'calico', size: 0.88, psi: 0, look: 0, up: 0, ear: 0, tail: 0, side: 1, shade: 1 });
        const tt = twos(t, T0), arm = Seg.shop.armAt(tt), L = lightAt(pass, RIKU.x, 0.35);
        Hand3.draw(g, arm, VideoShop.VIEWS.wall, { ...skin(L), seed: 'rw', light: LIGHT });
        RikuFig.draw(g, cam, RIKU.x, RIKU.z, L, { ...standing(t), arm: { e: arm.elbow, w: arm.wrist } });
    }
})();
