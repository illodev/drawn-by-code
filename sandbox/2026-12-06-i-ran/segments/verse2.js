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
    // a figure's light at (x, z, height y): the set's night, and the beam's light over it when the
    // column is down (SkyEv.beamLight takes the set's colour as its base)
    const lightAt = (view, x, z, y, t, ev) => {
        const base = (col, k) => {
            if (typeof Town !== 'undefined' && Town.under) return Town.under(view, col, x, z, y, t, k, ev);
            if (typeof Crossing !== 'undefined' && Crossing.nightCol) return Crossing.nightCol(CelPaint.C(col));
            return CelPaint.C(col);
        };
        const S = typeof SkyEv !== 'undefined' ? SkyEv : null;
        if (!S || !ev || !(ev.beam > 0 || ev.cloud?.to > 0)) return base;
        const bl = S.beamLight(Town.cam(view), ev, [x, y ?? 0, z]);
        return (col, k) => bl(col, k, base(col, k));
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
            landed: BEAM[1],   // the second the column touches the ground (its landing ring)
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
        if (typeof RikuFig !== 'undefined' && RikuFig.stand) return RikuFig.stand(g, cam, xx, zz, L, { psi, t, phones: false, walkman: false, step: back, camera: c, ...o });
        Mob.draw(g, cam, 'riku', xx, zz, L, { psi, shade: 1 });
    }

    // ------------------------------------------------------------------ a view with the sky's events
    // The order sets/skyev.js asks for: the set with the sky's layer (the aurora and the round cloud
    // through SkyEv.sky's between), the pool and the column's far half, the figures, the column's
    // near half, what stands in front. Without SkyEv the set draws the events itself (o.events).
    const SE = () => (typeof SkyEv !== 'undefined' ? SkyEv : null);
    function town(g, env, view, t, o = {}, figs) {
        const ev = events(t), S = SE(), c = Town.cam(view);
        Town.back(g, env, view, t, S ? S.sky(env, view, t, ev, { events: ev, ...o }) : { events: ev, ...o });
        const beamOn = !!S && (ev.beam > 0 || ev.cloud.to > 0);
        if (beamOn) S.beam(g, env, c, t, ev, { part: 'back' });
        if (figs) figs(g, c, ev);
        if (beamOn) S.beam(g, env, c, t, ev, { part: 'front' });
        if (Town.fore) Town.fore(g, env, view, t, { events: ev });
        return c;
    }
    // ------------------------------------------------------------------ bars 89–91: the cloud
    function cloud(g, t, env) {
        town(g, env, 'ground', t, { t0: T89, dur: T91 - T89 }, (gg) => { akane(gg, 'ground', t); riku(gg, 'ground', t); });
    }
    // ------------------------------------------------------------------ bars 91–94: the beam
    function beamShot(g, t, env) {
        town(g, env, 'ground2', t, { t0: T91, dur: T94 - T91 }, (gg) => akane(gg, 'ground2', t));
    }
    // A close-up's background: the wide's set (no figures) seen through a longer lens from the same
    // side, so what stands behind the figure stays behind them (her column of light behind her
    // head): the set drawn into a scratch canvas, the point above `mark` at height hy put at `to`,
    // magnified s times and out of focus (blur in logical px). The window is kept inside the set's
    // frame so no empty edge comes in.
    let SOFT = null;
    function softBack(g, env, view, t, o, mark, hy, to, s, px) {
        const k = env.k, W = Math.round(1440 * k), H = Math.round(1080 * k);
        if (!SOFT) SOFT = document.createElement('canvas');
        if (SOFT.width !== W || SOFT.height !== H) { SOFT.width = W; SOFT.height = H; }
        const sg = SOFT.getContext('2d');
        sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, W, H); sg.setTransform(k, 0, 0, k, 0, 0);
        town(sg, env, view, t, o);
        const c = Town.cam(view), [x, z, y] = V(view).marks[mark], p = camOf(c, y)(x, hy, z);
        const sx = clamp(p[0], to[0] / s, 1440 - (1440 - to[0]) / s), sy = clamp(p[1], to[1] / s, 1080 - (1080 - to[1]) / s);
        g.save();
        g.filter = `blur(${(px * k).toFixed(1)}px)`;
        g.translate(to[0], to[1]); g.scale(s, s); g.translate(-sx, -sy);
        g.drawImage(SOFT, 0, 0, 1440, 1080);
        g.restore();
    }
    // ------------------------------------------------------------------ bars 94–96: her face in the light
    // Her close-up lit from above, eyes closed; they open towards him (camera left) on bar 95. The
    // column she stands in is behind her head, out of focus (her face is at 880, 415).
    function herFace(g, t, env) {
        AkaneFig.face(g, env, t, { light: 'beam', events: events(t), open: B(95), back: (gg) => softBack(gg, env, 'ground2', t, { life: false }, 'akane', 1.45, [880, 415], 2.4, 10) });
    }
    // ------------------------------------------------------------------ bars 96–97: his face
    // Close on him from low down the bank, lit by her from below, his hair blown back
    // (cast/rikuclose.js; RikuFig.face is intro B's walking face and is not used here). Behind him,
    // out of focus, the night sky over the bank.
    function hisFace(g, t, env) {
        RikuFig.faceLit(g, env, t, { events: events(t), back: (gg) => softBack(gg, env, 'ground', t, { life: false }, 'riku', 3.6, [640, 300], 2.2, 12) });
    }
    // ------------------------------------------------------------------ bars 97–99: nearer
    // Low behind him on the bank: the cloud glides his way, its light's edge comes up the grass to
    // his trainers on the cue word, he steps back.
    function nearer(g, t, env) {
        town(g, env, 'slope', t, { t0: T97, dur: T99 - T97 }, (gg) => riku(gg, 'slope', t));
    }
    // ------------------------------------------------------------------ bars 99–102: the aurora
    // The widest painting of the film, high over the river upstream; the two of them tiny on the
    // ground. The curtains open on the cue word.
    function wide(g, t, env) {
        town(g, env, 'wide', t, { t0: T99, dur: T102 - T99 }, (gg) => { akane(gg, 'wide', t); riku(gg, 'wide', t); });
    }
    // ------------------------------------------------------------------ bars 102–104: reflections
    // The aurora in the river (bar 102); in the windows of the last train crossing the red bridge
    // (bar 103's first half); in his eyes (its second half, held to bar 104).
    const EYES = T103 + 2 * beat;
    function river(g, t, env) {
        const ev = events(t);
        town(g, env, 'river', t, { t0: T102, dur: T103 - T102 });
        SE()?.auroraRefl(g, env, 'river', t, ev.aurora);
    }
    function trainShot(g, t, env) {
        const u = (twos(t) - T103) / (EYES - T103), x = lerp(-30, 50, u), ev = events(t);
        town(g, env, 'viaduct', t, { t0: T103, dur: EYES - T103, train: x });
        SE()?.windows(g, env, 'viaduct', t, ev.aurora, x);
    }
    // (an extreme close-up of his eyes, the aurora's curtains mirrored in them: cast/rikuclose.js)
    function hisEyes(g, t, env) { RikuFig.eyesClose(g, env, t, { events: events(t), mirror: 'aurora' }); }
    // ------------------------------------------------------------------ bar 104: the pivot
    // Low at his feet: his trainer turns in the dust on the downbeat, and he is off (chorus 2).
    function pivot(g, t, env) {
        Town.back(g, env, 'feet', t, { t0: T104, dur: T105 - T104, events: events(t) });
        if (typeof RikuFig !== 'undefined' && RikuFig.pivot) RikuFig.pivot(g, Town.cam('feet'), t, { at: T104 + beat, camera: Town.cam('feet'), lightAt: (x, z, y) => lightAt('feet', x, z, y, t, events(t)) });
    }

    // (the figures are top-level consts, not properties of window: look them up by name)
    const fig = (name, fn) => () => { const F = name === 'AkaneFig' ? (typeof AkaneFig !== 'undefined' ? AkaneFig : null) : (typeof RikuFig !== 'undefined' ? RikuFig : null); return !!F && typeof F[fn] === 'function'; };
    const SHOTS = [
        [T89, T91, 'The cloud', cloud, () => has('ground')],
        [T91, T94, 'The beam', beamShot, () => has('ground2')],
        [T94, T96, 'Her face in the light', herFace, () => has('ground2') && fig('AkaneFig', 'face')()],
        [T96, T97, 'His face', hisFace, () => has('ground') && fig('RikuFig', 'faceLit')()],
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
