// i-ran · verse 3 (bars 133–149, 219.04–245.42 s): she goes, he follows. Staged in brief.md
// («Verse 3, staged»). The beam comes down on her at first light; his hand on her cheek; she goes
// clear from the edges in, into motes that rise up the beam; his hand closes on light; he steps
// into the beam and leaves the ground; her hand comes down and takes his; they float up the
// column, the town falling away; they look at each other and she starts to run on the air.
//
// This file is the block: its cuts (from Song.B and the cue words), the clocks the figures and the
// sky's events act on, and the order of the layers. The places are sets/town.js's at first light;
// the sky's events are sets/skyev.js's (SkyEv); the figures are cast/akanefig.js's and
// cast/rikufig.js's. A shot whose place, events or figures are not drawn yet is left out (the film
// shows the leader there): the film never shows a stand-in.
(() => {
    const B = Song.B, twos = Song.twos, word = Song.word;
    const beat = (B(137) - B(133)) / 16;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const G = (name) => { try { return eval(`typeof ${name} !== 'undefined' ? ${name} : null`); } catch (e) { return null; } };
    const fn = (obj, key) => { const o = G(obj); return o && typeof o[key] === 'function' ? o[key].bind(o) : null; };
    const view = (obj, v) => { const o = G(obj); return !!o && !!o.VIEWS && !!o.VIEWS[v]; };
    const camOf = (c, y0 = 0) => {
        const f = (x, y, z) => { const p = c.pt ? c.pt([x, y + y0, z]) : c.P({ x, y: y + y0, z }); return c.pt ? [p[0], p[1], c.scaleAt([x, y + y0, z])] : [p.x, p.y, p.s]; };
        f.eye = c.eye; f.fwd = c.fwd; f.y0 = y0; return f;
    };

    // ------------------------------------------------------------------ the clocks
    const HAND = word('hand'), FACE = word('face'), VAN = word('vanishing'), HAND2 = word('hand-2'), AGAIN = word('again'), FLOAT = word('floating'), LIGHT2 = word('light-2');
    const T134 = B(134), T135 = B(135), T138 = B(138), T139 = B(139), T141 = B(141), T142 = B(142), T143 = B(143), T145 = B(145), T147 = B(147), T148 = B(148), T149 = B(149);
    // how far she has gone: 0 whole … 1 gone (her face last; the figures read `fade` and draw
    // themselves clear from the edges in), from the cue word to bar 138
    const fadeAt = (t) => smooth(VAN, T138 - beat, twos(t, VAN));
    // the sky's events as SkyEv takes them (the beam down on the downbeat, brighter on light-2)
    function events(t) {
        const tt = twos(t);
        return {
            cloud: { k: 1, glow: 1, to: 0 },
            beam: smooth(B(133), B(133) + beat * 1.5, tt) * (1 + 0.35 * smooth(LIGHT2, LIGHT2 + beat, tt)),
            dawn: 1, aurora: 0, t: tt, hour: 'dawn',
            landed: B(133) + beat * 1.5,   // the column touches the ground (its landing ring)
            fade: fadeAt(t),
            rise: Math.max(0, tt - FLOAT) * 0.9 + Math.max(0, tt - LIGHT2) * 0.8,   // metres a second up the column, faster after light-2
        };
    }
    // the set at first light with the sky's layer (the round cloud over her, through SkyEv.sky)
    const town = (g, env, v, t, o = {}) => { const ev = events(t); return Town.back(g, env, v, t, SkyEv.sky(env, v, t, ev, { dawn: 1, events: ev, ...o })); };
    // the column round the figures: its far half and pool, the figures, its near half
    function column(g, env, c, t, o, figs) {
        const ev = events(t);
        SkyEv.beam(g, env, c, t, ev, { ...o, part: 'back' });
        if (figs) figs(g);
        SkyEv.beam(g, env, c, t, ev, { ...o, part: 'front' });
    }
    // a figure's light: the set's at first light, the beam's over it (SkyEv.beamLight takes the
    // set's colour as its base); x, z on the ground, y the height of its ground
    const lightAt = (v, x, z, y, t) => {
        const ev = events(t), base = Town.under ? (col, k) => Town.under(v, col, x, z, y, t, k, { dawn: 1 }) : (col) => CelPaint.C(col);
        const beamL = SkyEv.beamLight?.(Town.cam(v), ev, [x, y, z]);
        return beamL ? (col, k) => beamL(col, k, base(col, k)) : base;
    };
    // inside the column, looking up it (the close shots in the air): the light itself, warm white at
    // the core and paler to the frame's sides, with motes rising through it (on the frame, no camera)
    function inBeam(g, env, t, ev) {
        if (SkyEv.inBeam) return SkyEv.inBeam(g, env, t, ev);
        const W = 1440, H = 1080, gr = g.createLinearGradient(0, 0, W, 0);
        gr.addColorStop(0, CelPaint.css ? CelPaint.css(CelPaint.C('#e9d6c4')) : '#e9d6c4');
        gr.addColorStop(0.5, CelPaint.css ? CelPaint.css(CelPaint.C('#fff4e4')) : '#fff4e4');
        gr.addColorStop(1, CelPaint.css ? CelPaint.css(CelPaint.C('#e4d2c6')) : '#e4d2c6');
        g.fillStyle = gr;
        g.fillRect(0, 0, W, H);
        const h = (i, n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
        SkyEv.motes(g, null, t, { from: (i) => [W * (0.15 + 0.7 * h(i, 1)), H * (0.8 + 0.3 * h(i, 2))], t0: B(143), rate: 26, life: 3, unit: 260, size: 0.014 });
    }
    function pair(g, v, t, oa = {}, or = {}) {
        const c = Town.cam(v), m = Town.VIEWS[v].marks ?? {}, A = m.akane ?? [5.5, -185.2, 2.05], R = m.riku ?? [6.3, -185.6, 2.05];
        const ev = events(t);
        RikuFig.stand(g, camOf(c, R[2] ?? 0), R[0], R[1], lightAt(v, R[0], R[1], R[2] ?? 0, t), { t, camera: c, psi: Math.atan2(A[0] - R[0], A[1] - R[1]), ...or });
        AkaneFig.draw(g, camOf(c, A[2] ?? 0), A[0], A[1], lightAt(v, A[0], A[1], A[2] ?? 0, t), { view: v, t, lift: ev.beam, fade: ev.fade, phones: 0, ...oa });
    }

    // ------------------------------------------------------------------ 133–134: the beam
    function beamDown(g, t, env) {
        const v = 'groundDawn', c = Town.cam(v), m = Town.VIEWS[v].marks ?? {}, ev = events(t);
        town(g, env, v, t);
        SkyEv.glow?.(g, env, v, t, ev);
        column(g, env, c, t, {}, (gg) => pair(gg, v, t, {}, { reach: smooth(HAND, HAND + beat * 1.5, twos(t, HAND)) }));
        Town.fore?.(g, env, v, t, { dawn: 1 });
    }
    // ------------------------------------------------------------------ 134–138: the hand, she fades
    // One close two-shot, side-on: his palm to her cheek on `face`; from `vanishing` she goes clear,
    // the dawn through her, motes of her rising; a slow push-in over the whole of it.
    function twoShot(g, t, env) {
        const v = 'twoDawn', ev = events(t), push = 1 + 0.06 * smooth(T134, T138, t);
        g.save();
        g.translate(720, 430); g.scale(push, push); g.translate(-720, -430);
        town(g, env, v, t, { life: false });
        SkyEv.beam(g, env, Town.cam(v), t, ev, { part: 'back' });
        const touch = smooth(FACE - beat, FACE, twos(t, T134));
        RikuFig.closeTwo(g, env, t, { hand: touch, light: lightAt(v, 0, 0, 0, t) });
        AkaneFig.closeTwo(g, env, t, { lean: smooth(FACE, FACE + beat, twos(t, FACE)), eyes: 1 - smooth(FACE, FACE + beat * 0.5, twos(t, FACE)), fade: ev.fade, light: lightAt(v, 0, 0, 0, t) });
        SkyEv.beam(g, env, Town.cam(v), t, ev, { part: 'front' });
        g.restore();
    }
    // ------------------------------------------------------------------ 138–139: light in his hand
    function handLight(g, t, env) {
        const v = 'handDawn', ev = events(t), close = smooth(T138 + beat, T138 + beat * 3, twos(t, T138));
        town(g, env, v, t, { life: false });
        RikuFig.handLight(g, env, t, { close, light: lightAt(v, 0, 0, 0, t) });
    }
    // ------------------------------------------------------------------ 139–141: alone
    function alone(g, t, env) {
        const v = 'upBeam', c = Town.cam(v), m = Town.VIEWS[v].marks ?? {}, ev = events(t);
        town(g, env, v, t);
        SkyEv.glow?.(g, env, v, t, ev);
        const R = m.riku ?? [0, 0, 0], h = (i, n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
        // the last of her climbing to the cloud: motes from low in the column, round it and up
        const from = (i) => [R[0] + (h(i, 1) - 0.5) * 0.8, (R[2] ?? 0) + 0.3 + 1.6 * h(i, 2), R[1] + (h(i, 3) - 0.5) * 0.8];
        const mo = { from, t0: T139, rate: 30, life: 3.2, axis: [R[0], R[1]], top: 40 };
        column(g, env, c, t, {}, (gg) => {
            SkyEv.motes(gg, c, t, { ...mo, part: 'back' });
            RikuFig.stand(gg, camOf(c, R[2] ?? 0), R[0], R[1], lightAt(v, R[0], R[1], R[2] ?? 0, t), { t, camera: c, lookUp: 1, psi: m.rikuPsi ?? 0 });
            SkyEv.motes(gg, c, t, { ...mo, part: 'front' });
        });
        Town.fore?.(g, env, v, t, { dawn: 1 });
    }
    // ------------------------------------------------------------------ 141–143: again, off the ground
    function again(g, t, env) {
        const v = 'side', c = Town.cam(v), m = Town.VIEWS[v].marks ?? {}, ev = events(t);
        town(g, env, v, t);
        // he reaches into the light and steps in: inside the column's two halves
        column(g, env, c, t, {}, (gg) => RikuFig.stand(gg, camOf(c, m.riku?.[2] ?? 0), m.riku?.[0] ?? 0, m.riku?.[1] ?? 0, lightAt(v, 0, 0, 0, t), { t, camera: c, reachUp: smooth(HAND2 - beat * 0.5, HAND2 + beat * 0.5, twos(t, T141)), step: smooth(AGAIN - beat * 0.5, AGAIN, twos(t, T141)), psi: m.rikuPsi ?? 0 }));
        Town.fore?.(g, env, v, t, { dawn: 1 });
    }
    function offGround(g, t, env) {
        const v = 'feetDawn', c = Town.cam(v), ev = events(t);
        town(g, env, v, t, { lift: smooth(T142, T143, t) });
        SkyEv.beam(g, env, c, t, ev, {});
        RikuFig.feetLift(g, c, t, { at: T142 + beat, light: lightAt(v, 0, 0, 0, t) });
    }
    // ------------------------------------------------------------------ 143–145: her hand
    function herHand(g, t, env) {
        const ev = events(t), k = smooth(FLOAT - beat, FLOAT, twos(t, T143));
        inBeam(g, env, t, ev);
        AkaneFig.handDown(g, env, t, { k, light: (col) => CelPaint.C(col) });
        RikuFig.handUp(g, env, t, { k, clasp: k });
    }
    // ------------------------------------------------------------------ 145–147: floating
    function floating(g, t, env) {
        const v = 'fall', ev = events(t), rise = ev.rise;
        const c = Town.back(g, env, v, t, { dawn: 1, events: ev, rise }) ?? Town.cam(v);
        SkyEv.beam(g, env, c, t, ev, {});
        const turn = (twos(t, T145) - T145) * 0.35;
        RikuFig.float(g, c, t, { rise, turn, hand: 'akane', light: lightAt(v, 0, 0, 0, t) });
        AkaneFig.float(g, c, t, { rise, turn, hand: 'riku', light: lightAt(v, 0, 0, 0, t) });
    }
    // ------------------------------------------------------------------ 147–149: the look
    function look(g, t, env) {
        const ev = events(t), push = smooth(T148, T149, t);
        inBeam(g, env, t, ev);
        RikuFig.airTwo(g, env, t, { look: 1, light: (col) => CelPaint.C(col) });
        // her figure returns where her pushing foot is on the frame ({ foot: [x, y, px a metre] });
        // the ring of light spreads there, level, from bar 148's pickup
        const r = AkaneFig.airTwo(g, env, t, { look: 1, grin: smooth(T148 - beat, T148, twos(t, T147)), step: push });
        if (t >= T148) SkyEv.ring(g, null, r?.foot ?? [760, 980, 240], T148, t);
    }

    const has = (...fs) => fs.every(([o, k]) => !!fn(o, k));
    const ready = {
        beamDown: () => view('Town', 'groundDawn') && has(['SkyEv', 'beam'], ['RikuFig', 'stand'], ['AkaneFig', 'draw']),
        twoShot: () => view('Town', 'twoDawn') && has(['SkyEv', 'beam'], ['RikuFig', 'closeTwo'], ['AkaneFig', 'closeTwo']),
        handLight: () => view('Town', 'handDawn') && has(['RikuFig', 'handLight'], ['SkyEv', 'motes']),
        alone: () => view('Town', 'upBeam') && has(['SkyEv', 'beam'], ['RikuFig', 'stand']),
        again: () => view('Town', 'side') && has(['SkyEv', 'beam'], ['RikuFig', 'stand']),
        offGround: () => view('Town', 'feetDawn') && has(['SkyEv', 'beam'], ['RikuFig', 'feetLift']),
        herHand: () => has(['SkyEv', 'motes'], ['AkaneFig', 'handDown'], ['RikuFig', 'handUp']),
        floating: () => view('Town', 'fall') && has(['SkyEv', 'beam'], ['RikuFig', 'float'], ['AkaneFig', 'float']),
        look: () => has(['SkyEv', 'motes'], ['SkyEv', 'ring'], ['RikuFig', 'airTwo'], ['AkaneFig', 'airTwo']),
    };
    const SHOTS = [
        [B(133), T134, 'The beam', beamDown, ready.beamDown],
        [T134, T138, 'She fades', twoShot, ready.twoShot],
        [T138, T139, 'Light in his hand', handLight, ready.handLight],
        [T139, T141, 'Alone', alone, ready.alone],
        [T141, T142, 'Again', again, ready.again],
        [T142, T143, 'Off the ground', offGround, ready.offGround],
        [T143, T145, 'Her hand', herHand, ready.herHand],
        [T145, T147, 'Floating', floating, ready.floating],
        [T147, T149, 'The look', look, ready.look],
    ].filter((s) => { try { return s[4](); } catch (e) { return false; } });
    Seg.verse3 = {
        from: B(133), to: T149,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
            if (s) s[3](g, t, env);
            else Stage.leader.draw(g, t, env);
        },
        post: () => ({}),
        dev: { events, fadeAt, ready },
    };
})();
