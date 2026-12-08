// i-ran · verse 2 (bars 89–105, 146.67–173.00 s): the sky answers. Staged in brief.md («Verse 2,
// staged»): she stands in the middle of the riverside baseball ground with his walkman; the small
// round cloud stops above her and lights up from inside; a column of light comes down onto her;
// her face in the light, his face lit by her; the cloud glides his way and he steps back from its
// light; the aurora opens over the town; it is in the river, in the last train's windows, in his
// eyes; his trainer turns in the dust and he is off.
//
// This file is the block: its cuts (on bar lines, from Song.B), the cue words' times (Song.word:
// cue labels only) and the marks in time. The place is sets/town.js's night (views ground,
// ground2, and the ones still to come: slope, wide, river, viaduct, feet); the sky's events (the
// cloud's stop and glow, the beam, the aurora and its reflections) are drawn by the set from
// o.events; the figures are theirs (cast/akanefig.js, cast/rikufig.js). A shot whose view is not
// painted yet is left out (the film shows the leader there); a figure not drawn yet stands in as
// the crowd kit's (Mob), for the lead's stills only.
//
// Needs Cel, CelPaint, Song, Seg/Stage, Town, Mob; AkaneFig, RikuFig when they are in.
(() => {
    const B = Song.B, twos = Song.twos, word = Song.word;
    const T89 = B(89), T91 = B(91), T94 = B(94), T96 = B(96), T97 = B(97), T99 = B(99), T102 = B(102), T103 = B(103), T104 = B(104), T105 = B(105);
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
    const has = (view) => typeof Town !== 'undefined' && !!(Town.VIEWS ?? {})[view];
    const V = (view) => Town.VIEWS[view];
    const beat = (B(93) - B(89)) / 16;
    const camOf = (c, y0 = 0) => {
        const f = (x, y, z) => { const p = c.pt ? c.pt([x, y + y0, z]) : c.P({ x, y: y + y0, z }); return c.pt ? [p[0], p[1], c.scaleAt([x, y + y0, z])] : [p.x, p.y, p.s]; };
        f.eye = c.eye; f.fwd = c.fwd; f.y0 = y0; return f;
    };
    const lightAt = (view, x, z, y, t, ev) => (col, k) => {
        if (typeof Town !== 'undefined' && Town.under) return Town.under(view, col, x, z, y, t, k, ev);
        if (typeof Crossing !== 'undefined' && Crossing.nightCol) return Crossing.nightCol(CelPaint.C(col));
        return CelPaint.C(col);
    };

    // ------------------------------------------------------------------ the sky's events in time
    // One state for the whole block (every view draws the same sky at the same t):
    //   cloud.k     0…1, where the round cloud is on its glide to her (1: right above her)
    //   cloud.glow  0…1, its light from inside
    //   cloud.to    0…1, its later glide towards him (bars 97–99)
    //   beam        0…1, the column of light coming down (and its motes rising)
    //   aurora      0…1, the curtains opening (and their slow wave after)
    const STOP = word('head'), GLOW = [STOP + beat, T91], BEAM = [word('beam'), word('beam') + 3 * beat];
    const NEAR = [T97, word('nearer') + beat], AUR = [word('aurora'), word('aurora') + 2 * 4 * beat];
    function events(t) {
        const tt = twos(t);
        return {
            cloud: { k: ease((tt - T89) / (STOP - T89)), glow: ease((tt - GLOW[0]) / (GLOW[1] - GLOW[0])), to: ease((tt - NEAR[0]) / (NEAR[1] - NEAR[0])) },
            beam: ease((tt - BEAM[0]) / (BEAM[1] - BEAM[0])) * (1 - ease((tt - NEAR[0]) / (NEAR[1] - NEAR[0])) * 0.6),
            aurora: ease((tt - AUR[0]) / (AUR[1] - AUR[0])),
            t: tt,
        };
    }

    // ------------------------------------------------------------------ the figures
    // Akane in the middle of the ground (marks.akane), the walkman held in both hands; the beam
    // lifts her hair and skirt (o.lift 0…1)
    function akane(g, view, t, o = {}) {
        const c = Town.cam(view), m = V(view).marks, [x, z, y] = m.akane, cam = camOf(c, y), ev = events(t);
        const L = lightAt(view, x, z, y, t, ev);
        if (typeof AkaneFig !== 'undefined' && AkaneFig.draw) return AkaneFig.draw(g, cam, x, z, L, { view, t, walkman: true, lift: ev.beam, psi: o.psi ?? -2.3, ...o });
        Mob.draw(g, cam, 'girl', x, z, L, { psi: o.psi ?? -2.3, shade: 1 });
    }
    // Riku at the top of the bank's slope (marks.riku), facing her; on 'nearer' he steps back
    function riku(g, view, t, o = {}) {
        const c = Town.cam(view), m = V(view).marks, [x, z, y] = m.riku, cam = camOf(c, y), ev = events(t);
        const back = ease((twos(t) - (word('nearer') + 0.5 * beat)) / beat) * 0.7;
        const psi = o.psi ?? Math.atan2(m.akane[0] - x, m.akane[1] - z), xx = x - Math.sin(psi) * back, zz = z - Math.cos(psi) * back;
        const L = lightAt(view, xx, zz, y, t, ev);
        if (typeof RikuFig !== 'undefined' && RikuFig.stand) return RikuFig.stand(g, cam, xx, zz, L, { psi, t, phones: false, walkman: false, step: back, ...o });
        Mob.draw(g, cam, 'riku', xx, zz, L, { psi, shade: 1 });
    }

    // ------------------------------------------------------------------ bars 89–91: the cloud
    function cloud(g, t, env) {
        Town.back(g, env, 'ground', t, { t0: T89, dur: T91 - T89, events: events(t) });
        akane(g, 'ground', t);
        riku(g, 'ground', t);
        if (Town.fore) Town.fore(g, env, 'ground', t, { events: events(t) });
    }
    // ------------------------------------------------------------------ bars 91–94: the beam
    function beamShot(g, t, env) {
        Town.back(g, env, 'ground2', t, { t0: T91, dur: T94 - T91, events: events(t) });
        akane(g, 'ground2', t);
        if (Town.fore) Town.fore(g, env, 'ground2', t, { events: events(t) });
    }
    // ------------------------------------------------------------------ bars 94–96: her face in the light
    // Her close-up lit from above, eyes closed; they open towards him (camera left) on bar 95.
    function herFace(g, t, env) {
        AkaneFig.face(g, env, t, { light: 'beam', events: events(t), open: B(95), back: (gg) => Town.back(gg, env, 'ground2', t, { events: events(t), life: false }) });
    }
    // ------------------------------------------------------------------ bars 96–97: his face
    function hisFace(g, t, env) {
        RikuFig.face(g, env, t, { light: 'below', events: events(t), wind: 1, back: (gg) => Town.back(gg, env, 'ground', t, { events: events(t), life: false }) });
    }
    // ------------------------------------------------------------------ bars 97–99: nearer
    // Low behind him on the bank: the cloud glides his way, its light's edge comes up the grass to
    // his trainers on the cue word, he steps back.
    function nearer(g, t, env) {
        Town.back(g, env, 'slope', t, { t0: T97, dur: T99 - T97, events: events(t) });
        riku(g, 'slope', t);
        if (Town.fore) Town.fore(g, env, 'slope', t, { events: events(t) });
    }
    // ------------------------------------------------------------------ bars 99–102: the aurora
    // The widest painting of the film, high over the river upstream; the two of them tiny on the
    // ground. The curtains open on the cue word.
    function wide(g, t, env) {
        Town.back(g, env, 'wide', t, { t0: T99, dur: T102 - T99, events: events(t) });
        akane(g, 'wide', t);
        riku(g, 'wide', t);
        if (Town.fore) Town.fore(g, env, 'wide', t, { events: events(t) });
    }
    // ------------------------------------------------------------------ bars 102–104: reflections
    // The aurora in the river (bar 102); in the windows of the last train crossing the red bridge
    // (bar 103's first half); in his eyes (its second half, held to bar 104).
    const EYES = T103 + 2 * beat;
    function river(g, t, env) { Town.back(g, env, 'river', t, { t0: T102, dur: T103 - T102, events: events(t) }); }
    function trainShot(g, t, env) {
        const u = (twos(t) - T103) / (EYES - T103);
        Town.back(g, env, 'viaduct', t, { t0: T103, dur: EYES - T103, events: events(t), train: lerp(-30, 50, u) });
    }
    function hisEyes(g, t, env) { RikuFig.eyesClose(g, env, t, { events: events(t), mirror: 'aurora' }); }
    // ------------------------------------------------------------------ bar 104: the pivot
    // Low at his feet: his trainer turns in the dust on the downbeat, and he is off (chorus 2).
    function pivot(g, t, env) {
        Town.back(g, env, 'feet', t, { t0: T104, dur: T105 - T104, events: events(t) });
        if (typeof RikuFig !== 'undefined' && RikuFig.pivot) RikuFig.pivot(g, Town.cam('feet'), t, { at: T104 + beat, lightAt: (x, z, y) => lightAt('feet', x, z, y, t, events(t)) });
    }

    // (the figures are top-level consts, not properties of window: look them up by name)
    const fig = (name, fn) => () => { const F = name === 'AkaneFig' ? (typeof AkaneFig !== 'undefined' ? AkaneFig : null) : (typeof RikuFig !== 'undefined' ? RikuFig : null); return !!F && typeof F[fn] === 'function'; };
    const SHOTS = [
        [T89, T91, 'The cloud', cloud, () => has('ground')],
        [T91, T94, 'The beam', beamShot, () => has('ground2')],
        [T94, T96, 'Her face in the light', herFace, () => has('ground2') && fig('AkaneFig', 'face')()],
        [T96, T97, 'His face', hisFace, () => has('ground') && fig('RikuFig', 'face')()],
        [T97, T99, 'Nearer', nearer, () => has('slope')],
        [T99, T102, 'The aurora', wide, () => has('wide')],
        [T102, T103, 'In the river', river, () => has('river')],
        [T103, EYES, 'In the train', trainShot, () => has('viaduct')],
        [EYES, T104, 'In his eyes', hisEyes, () => fig('RikuFig', 'eyesClose')()],
        [T104, T105, 'The pivot', pivot, () => has('feet')],
    ].filter((s) => { try { return s[4](); } catch (e) { return false; } });
    Seg.verse2 = {
        from: T89, to: T105,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
            if (s) s[3](g, t, env);
            else Stage.leader.draw(g, t, env);
        },
        post: () => ({}),
        dev: { events, STOP, GLOW, BEAM, NEAR, AUR, EYES },
    };
})();
