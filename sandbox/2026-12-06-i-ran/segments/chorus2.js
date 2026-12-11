// i-ran · chorus 2 (bars 105–113, 173.00–186.21 s): he runs on, and the world changes behind
// him. Staged in brief.md («Chorus 2, staged»): under the aurora on the crest path, his shadow in
// three colours; then one run that never stops while the world behind it is swapped on every bar
// line (the avenue by night, the river at dawn, the rice fields at noon, the sea road at sunset,
// a mountain road at night), he more worn in each, the round cloud at the same place in
// each open sky, she twice in the picture holding his walkman out; on the band's second stop a painted
// still: he on his knees at the end of a pier, the cloud right above him.
//
// This file is the block: its cuts (on bar lines, from Song.B), the run's one clock across the
// cuts, the wear, the three shadows and the still. The places are sets/journey.js's (and
// shopfronts.js's night strip, town.js's crest path); the figures are theirs. A shot whose place is
// not painted yet is left out (the film shows the leader there); a figure not drawn yet stands in
// as the crowd kit's (Mob), for the lead's stills only.
//
// Needs Cel, CelPaint, Song, Seg/Stage, Mob; Journey, Town, Shopfronts, Stride, RikuFig, AkaneFig when they are in.
(() => {
    const B = Song.B, twos = Song.twos;
    const T105 = B(105), T107 = B(107), T112 = B(112), T113 = B(113);
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const beat = (B(109) - B(105)) / 16, RSTRIDE = 2.0, RUN = RSTRIDE / beat;
    const camOf = (c) => {
        const f = (x, y, z) => { const p = c.pt ? c.pt([x, y, z]) : c.P({ x, y, z }); return c.pt ? [p[0], p[1], c.scaleAt([x, y, z])] : [p.x, p.y, p.s]; };
        f.eye = c.eye; f.fwd = c.fwd; return f;
    };
    const J = () => (typeof Journey !== 'undefined' ? Journey : null);

    // ------------------------------------------------------------------ the run's one clock
    // One run from bar 105 to bar 112: the legs' phase and the distance never jump at a cut (the
    // figure goes on unbroken; only the world behind him is swapped)
    function runAt(t) {
        const d = (t - T105) * RUN;
        return { d, ph: d / (2 * RSTRIDE) };
    }
    // the worlds, one a bar, and how worn he is in each (cumulative)
    const WORLDS = [
        { from: B(107), to: B(108), world: 'avenue' },
        { from: B(108), to: B(109), world: 'dawn', wear: { untucked: 1 } },
        { from: B(109), to: B(110), world: 'rice', wear: { untucked: 1, dust: 1, sweat: 1 }, akane: true },
        { from: B(110), to: B(111), world: 'sea', wear: { untucked: 1, dust: 1, sweat: 1, torn: 1 }, akane: true },
        { from: B(111), to: B(112), world: 'mountain', wear: { untucked: 1, dust: 1, sweat: 1, torn: 1, lace: 1, hairWild: 1 } },
    ];

    // Akane where a world marks her, holding the walkman out to him as he passes
    function akane(g, c, m, L, t) {
        if (typeof AkaneFig !== 'undefined' && AkaneFig.draw) return AkaneFig.draw(g, camOf(c), m[0], m[1], L, { view: 'journey', t, hold: 'walkman', holdOut: 1, camera: c });
        Mob.draw(g, camOf(c), 'girl', m[0], m[1], L, { psi: m[2] ?? Math.PI / 2, shade: 1 });
    }
    // the round cloud, small, always at the same place on the frame (upper right): the sky's events'
    function roundCloud(g, env, t, world) {
        if (typeof SkyEv !== 'undefined' && SkyEv.round) SkyEv.round(g, env, 1160, 168, t, { world, size: 1 });
    }

    // ------------------------------------------------------------------ bars 105–107: under the aurora
    // The crest path side-on, the aurora over the roofs; his shadow falls three ways on the path,
    // one for each light, each its own colour: the aurora's green and magenta and the lamps' white.
    // A shadow is his figure drawn again, flattened onto the ground about his feet away from its
    // light, tinted and laid on with multiply.
    // The lights' directions come from the sky's events (SkyEv.auroraLight: the curtains' green and
    // magenta, where they hang at that moment) and the lamp at the path's edge; SkyEv.shadowShear
    // turns each into the flattening about his feet. Each shadow is tinted the colour of what still
    // lights it: where the green is blocked the magenta and the lamp remain, and so on.
    const SKY = () => (typeof SkyEv !== 'undefined' ? SkyEv : null);
    const SHADE = { green: 'rgba(118,52,112,0.5)', magenta: 'rgba(38,112,90,0.5)', lamp: 'rgba(34,38,72,0.6)' };
    const LAMP = [0.18, 0.92, -0.34];   // from his feet towards the lamp: high, a little ahead and behind
    const FALLBACK = [{ dir: [-1.05, 0.22], col: SHADE.green }, { dir: [0.85, 0.26], col: SHADE.magenta }, { dir: [0.12, 0.34], col: SHADE.lamp }];
    function shadowSet(c, foot3, t) {
        const S = SKY();
        if (!S || !S.auroraLight || !S.shadowShear) return FALLBACK;
        const A = S.auroraLight(t, 1), out = [];
        for (const l of A.lights) out.push({ dir: S.shadowShear(c, foot3, l.dir), col: SHADE[l.name] ?? SHADE.lamp, a: Math.min(1, l.a / 0.3) });
        out.push({ dir: S.shadowShear(c, foot3, LAMP), col: SHADE.lamp, a: 1 });
        return out;
    }
    let shCv = null;
    function shadows(g, drawFig, foot, set = FALLBACK) {
        const cv = g.canvas, m = g.getTransform();
        if (!shCv || shCv.width !== cv.width) { shCv = document.createElement('canvas'); shCv.width = cv.width; shCv.height = cv.height; }
        const e = shCv.getContext('2d');
        for (const S of set) {
            e.setTransform(1, 0, 0, 1, 0, 0);
            e.globalCompositeOperation = 'source-over';
            e.clearRect(0, 0, cv.width, cv.height);
            // flatten about the feet: x' = x + dir.x·(foot.y − y), y' = foot.y + dir.y·(y − foot.y)
            e.setTransform(m);
            e.transform(1, 0, -S.dir[0], S.dir[1], S.dir[0] * foot[1], foot[1] * (1 - S.dir[1]));
            drawFig(e);
            e.setTransform(1, 0, 0, 1, 0, 0);
            e.globalCompositeOperation = 'source-in';
            e.fillStyle = S.col;
            e.fillRect(0, 0, cv.width, cv.height);
            g.save();
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.globalCompositeOperation = 'multiply';
            g.globalAlpha = S.a ?? 1;
            g.filter = 'blur(1.2px)';
            g.drawImage(shCv, 0, 0);
            g.restore();
        }
    }
    function aurora(g, t, env) {
        const w = runAt(t), T = Town, v = 'crest', S = SKY(), ev = { aurora: 1, t: twos(t) };
        const o = { t0: T105, dur: T107 - T105, z: w.d, run: true, events: ev };
        const c = T.back(g, env, v, t, S ? S.sky(env, v, t, ev, o) : o) ?? T.cam(v);
        if (S && S.auroraWash) S.auroraWash(g, v, t, 1);
        const m = T.VIEWS[v].marks ?? {}, line = m.run ?? [-27.6, 0], x = line[0], z = line[1] + m.dir * w.d, y0 = T.VIEWS[v].marks?.y ?? 7.5;
        const cam = (xx, yy, zz) => camOf(c)(xx, yy + y0, zz);
        // The crest camera faces the opposite bank. Its z decreases as it
        // tracks him. Moving in +z instead left the frame after one second.
        const foot = cam(x, 0, z);
        const drawRunner = e => Stride.street(e, foot, w.ph, 'crest', 0, false);
        shadows(g, drawRunner, foot, shadowSet(c, [x, y0, z], t));
        drawRunner(g);
        if (T.fore) T.fore(g, env, v, t, { z: w.d, run: true });
    }

    // ------------------------------------------------------------------ bars 107–112: the world changes
    function world(g, t, env) {
        const W0 = WORLDS.find((w) => t >= w.from - 1e-6 && t < w.to - 1e-6) ?? WORLDS[WORLDS.length - 1];
        const w = runAt(t), dz = (t - W0.from) * RUN;
        if (W0.world === 'avenue') {
            Shopfronts.back(g, env, dz, true);
            Stride.street(g, [720, 1000, 410], w.ph, W0.world, clamp(w.d / 56));
            Shopfronts.fore(g, dz);
            return;
        }
        // the round cloud goes between the world's far part (sky, ground, distance) and its near one
        const c = J().back(g, env, W0.world, t, { z: dz, d: w.d, between: (gg) => roundCloud(gg, env, t, W0.world) }) ?? J().cam(W0.world, dz);
        // the journey's camera z is his own z (a bar runs z 0…8.2); she stands at her world's mark as he passes
        const M = J()?.MARKS?.[W0.world] ?? {}, x = J()?.LINE?.x ?? -0.6, z = dz;
        if (W0.akane && M.akane) akane(g, c, M.akane, J().light(W0.world, M.akane[0], M.akane[1], 0, t), t);
        const foot = camOf(c)(x, 0, z);
        Stride.street(g, foot, w.ph, W0.world, clamp(w.d / 56));
        if (J().fore) J().fore(g, env, W0.world, t, { z: dz });
    }

    // ------------------------------------------------------------------ bar 112: postcard 2
    // The band's second stop: on his knees at the end of the pier, spent, his hands on the boards,
    // the round cloud right above him, its glow on the boards and the black water. Painted once
    // (the harmony, as postcard 1), held with a slow push-in, the cloud's glow breathing on twos.
    function postcard(g, t, env) {
        const W = 1440, H = 1080, u = (t - T112) / (T113 - T112), zm = 1 + 0.02 * u, tw = Math.floor((twos(t, T112) - T112) * 12);
        const sp = Motion.sprite('i-ran/chorus2/postcard', { x: 0, y: 0, w: W, h: H }, env.k ?? 1, (gg) => {
            const c = J().back(gg, env, 'pier', T112, {}) ?? J().cam('pier'), m = J().MARKS?.pier?.riku ?? [0, 0];
            const L = J().light('pier', m[0], m[1], 0, T112), draw = (e) => {
                if (typeof RikuFig !== 'undefined' && RikuFig.kneel) RikuFig.kneel(e, camOf(c), m[0], m[1], L, { psi: m[2] ?? 0, camera: c, hands: 'boards', wear: WORLDS[4].wear });
                else Mob.draw(e, camOf(c), 'riku', m[0], m[1], L, { psi: m[2] ?? 0, shade: 1 });
            };
            const H1 = Seg.chorus1?.dev?.harmony;
            if (H1) H1(gg, draw); else draw(gg);
            if (J().fore) J().fore(gg, env, 'pier', T112, {});
            CelPaint.gouache(gg, 1);
        });
        g.save();
        g.translate(W * 0.5, H * 0.35);
        g.scale(zm, zm);
        g.translate(-W * 0.5, -H * 0.35);
        sp.draw(g);
        if (typeof SkyEv !== 'undefined' && SkyEv.round) SkyEv.round(g, env, W * 0.5, H * 0.16, t, { world: 'pier', size: 2.4, glow: 0.85 + 0.15 * Math.sin(tw * 1.3) });
        g.restore();
    }

    const has = (o, k) => !!o && !!(o.VIEWS ?? o.WORLDS ?? {})[k];
    const SHOTS = [
        [T105, T107, 'Under the aurora', aurora, () => typeof Town !== 'undefined' && !!Town.VIEWS.crest],
        [T107, T112, 'The world changes', world, () => !!J() && typeof Shopfronts !== 'undefined'],
        [T112, T113, 'Postcard 2', postcard, () => !!J() && !!J().cam],
    ].filter((s) => { try { return s[4](); } catch (e) { return false; } });
    Seg.chorus2 = {
        from: T105, to: T113,
        shots: SHOTS.flatMap(([a, b, name, draw]) => draw === world
            ? WORLDS.map(w => [w.from, w.to, 'Run · ' + w.world]) : [[a, b, name]]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
            if (s) s[3](g, t, env);
            else Stage.leader.draw(g, t, env);
        },
        post: () => ({}),
        dev: { runAt, WORLDS, shadows },
    };
})();
