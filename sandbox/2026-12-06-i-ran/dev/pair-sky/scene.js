// i-ran · dev · verse 3's two figures (cast/pairsky.js) on the film's clock, shot by shot as
// segments/verse3.js cuts them, each on its set (Town at first light, SkyEv's beam), with the
// changes this file proposes to the block and the town marked PROPOSED:
//   - 'twoDawn' and 'handDawn' moved in to where the figures are (Town.VIEWS, set before any camera
//     is made; ?town=1 in the URL, or TOWN = true, keeps the town's own);
//   - every figure lit where it stands (lightAt at its own mark, not at the plan's origin).
// The shots in the air ('Her hand', 'The look') stand on the block's inBeam, copied here.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/pair-sky/scene.js --at 221.5,224,226.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const TOWN = false;
    Motion.scene({
        fps: 24, duration: 304.5, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/skyev.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js', DIR + 'cast/akanefig.js', DIR + 'cast/pairsky.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }, { family: 'Titan One', src: 'fonts/TitanOne-latin.woff2' }],
        audio: { mix: 'private/song.mp3' },
        setup() {
            const keep = TOWN || (typeof location !== 'undefined' && /town=1/.test(location.search));
            if (!keep) {
                // PROPOSED for sets/town.js: the close two-shot 1.6 m from them, square to the line
                // between them, its eye a little under hers; the hand's insert from under his hand
                const M = PairSky.marks(), a = -18 * Math.PI / 180, fw = [Math.sin(a), 0, Math.cos(a)];
                const mid = [(M.A[0] + M.RC[0]) / 2, (M.A[2] + M.RC[2]) / 2];
                Object.assign(Town.VIEWS.twoDawn, { eye: [mid[0] - fw[0] * 1.6, M.y0 + 1.45, mid[1] - fw[2] * 1.6], f: 1700, cy: 420 });
                const H = PairSky.handPlace ? PairSky.handPlace() : null;
                if (H) Object.assign(Town.VIEWS.handDawn, { eye: H.eye, yaw: H.yaw, pitch: H.pitch, f: H.f, marks: { ...Town.VIEWS.handDawn.marks, hand: H.mark } });
            }
            return {};
        },
        draw(g, t, env) {
            Cel.begin(g, env);
            const S = shots().find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
            if (!S) { g.fillStyle = '#111'; g.fillRect(0, 0, 1440, 1080); return; }
            S[3](g, t, env);
            g.save(); g.fillStyle = 'rgba(255,255,255,0.85)'; g.font = '26px Hand'; g.fillText(`${S[2]} · ${t.toFixed(2)} s`, 24, 40); g.restore();
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
    // ------------------------------------------------------------------ the block's shots (verse3.js), lit in place
    const B = (n) => Song.B(n), twos = (t, a) => Song.twos(t, a), word = (w) => Song.word(w);
    const beat = () => (B(137) - B(133)) / 16;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const fadeAt = (t) => smooth(word('vanishing'), B(138) - beat(), twos(t, word('vanishing')));
    function events(t) {
        const tt = twos(t), LIGHT2 = word('light-2'), FLOAT = word('floating');
        return {
            cloud: { k: 1, glow: 1, to: 0 },
            beam: smooth(B(133), B(133) + beat() * 1.5, tt) * (1 + 0.35 * smooth(LIGHT2, LIGHT2 + beat(), tt)),
            dawn: 1, aurora: 0, t: tt, hour: 'dawn', landed: B(133) + beat() * 1.5, fade: fadeAt(t),
            rise: Math.max(0, tt - FLOAT) * 0.9 + Math.max(0, tt - LIGHT2) * 0.8,
        };
    }
    const town = (g, env, v, t, o = {}) => { const ev = events(t); return Town.back(g, env, v, t, SkyEv.sky(env, v, t, ev, { dawn: 1, events: ev, ...o })); };
    // PROPOSED: a figure's light at its own mark ([x, z, y] as the town's marks)
    const lightAt = (v, m, t) => PairSky.lightAt(v, m[0], m[1], m[2] ?? 0, t, events(t));
    function inBeam(g, env, t, ev) {
        const W = 1440, H = 1080, gr = g.createLinearGradient(0, 0, W, 0);
        gr.addColorStop(0, CelPaint.css(CelPaint.C('#e9d6c4')));
        gr.addColorStop(0.5, CelPaint.css(CelPaint.C('#fff4e4')));
        gr.addColorStop(1, CelPaint.css(CelPaint.C('#e4d2c6')));
        g.fillStyle = gr;
        g.fillRect(0, 0, W, H);
        const h = (i, n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
        SkyEv.motes(g, null, t, { from: (i) => [W * (0.15 + 0.7 * h(i, 1)), H * (0.8 + 0.3 * h(i, 2))], t0: B(143), rate: 26, life: 3, unit: 260, size: 0.014 });
    }
    const has = (o, k) => typeof o[k] === 'function';
    function twoShot(g, t, env) {
        const v = 'twoDawn', ev = events(t), T134 = B(134), T138 = B(138), FACE = word('face'), push = 1 + 0.06 * smooth(T134, T138, t);
        const m = Town.VIEWS[v].marks, M = PairSky.marks();
        g.save();
        g.translate(720, 430); g.scale(push, push); g.translate(-720, -430);
        town(g, env, v, t, { life: false });
        SkyEv.beam(g, env, Town.cam(v), t, ev, { part: 'back' });
        const touch = smooth(FACE - beat(), FACE, twos(t, T134));
        RikuFig.closeTwo(g, env, t, { hand: touch, light: lightAt(v, [M.RC[0], M.RC[2], M.y0], t) });
        AkaneFig.closeTwo(g, env, t, { hand: touch, lean: smooth(FACE, FACE + beat(), twos(t, FACE)), eyes: 1 - smooth(FACE, FACE + beat() * 0.5, twos(t, FACE)), fade: ev.fade, fadeAt, light: lightAt(v, m.akane, t) });
        SkyEv.beam(g, env, Town.cam(v), t, ev, { part: 'front' });
        g.restore();
    }
    function handLight(g, t, env) {
        const v = 'handDawn', T138 = B(138), close = smooth(T138 + beat(), T138 + beat() * 3, twos(t, T138)), M = PairSky.marks();
        town(g, env, v, t, { life: false });
        RikuFig.handLight(g, env, t, { close, light: lightAt(v, [M.RC[0], M.RC[2], M.y0], t) });
    }
    function offGround(g, t, env) {
        const v = 'feetDawn', c = Town.cam(v), ev = events(t), m = Town.VIEWS[v].marks;
        town(g, env, v, t, { lift: smooth(B(142), B(143), t) });
        SkyEv.beam(g, env, c, t, ev, {});
        RikuFig.feetLift(g, c, t, { at: B(142) + beat(), light: lightAt(v, m.riku, t) });
    }
    function herHand(g, t, env) {
        const ev = events(t), k = smooth(word('floating') - beat(), word('floating'), twos(t, B(143)));
        inBeam(g, env, t, ev);
        // (the block's order: hers first; RikuFig.handUp draws the clasp over both. PROPOSED: no
        // flat light, the column's own: PairSky.inLight, the default)
        AkaneFig.handDown(g, env, t, { k });
        RikuFig.handUp(g, env, t, { k, clasp: k });
    }
    function floating(g, t, env) {
        const v = 'fall', ev = events(t), rise = ev.rise;
        const c = Town.back(g, env, v, t, { dawn: 1, events: ev, rise }) ?? Town.cam(v);
        SkyEv.beam(g, env, c, t, ev, {});
        const turn = (twos(t, B(145)) - B(145)) * 0.35, m = Town.VIEWS[v].marks;
        RikuFig.float(g, c, t, { rise, turn, hand: 'akane', light: lightAt(v, m.riku, t) });
        AkaneFig.float(g, c, t, { rise, turn, hand: 'riku', light: lightAt(v, m.akane, t) });
    }
    function look(g, t, env) {
        const ev = events(t), T147 = B(147), T148 = B(148), T149 = B(149), push = smooth(T148, T149, t);
        inBeam(g, env, t, ev);
        RikuFig.airTwo(g, env, t, { look: 1 });
        const r = AkaneFig.airTwo(g, env, t, { look: 1, grin: smooth(T148 - beat(), T148, twos(t, T147)), step: push });
        if (t >= T148) SkyEv.ring(g, null, r?.foot ?? [760, 980, 240], T148, t);
    }
    let SH = null;
    const shots = () => SH ?? (SH = [
        [B(134), B(138), 'She fades', twoShot, () => has(RikuFig, 'closeTwo')],
        [B(138), B(139), 'Light in his hand', handLight, () => has(RikuFig, 'handLight')],
        [B(142), B(143), 'Off the ground', offGround, () => has(RikuFig, 'feetLift')],
        [B(143), B(145), 'Her hand', herHand, () => has(AkaneFig, 'handDown')],
        [B(145), B(147), 'Floating', floating, () => has(AkaneFig, 'float')],
        [B(147), B(149), 'The look', look, () => has(AkaneFig, 'airTwo')],
    ].filter((s) => s[4]()));
})();
