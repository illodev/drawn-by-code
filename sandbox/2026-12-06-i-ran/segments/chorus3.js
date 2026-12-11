// i-ran · chorus 3 (bars 149–165, 245.42–271.83 s): they run across the sky. Staged in brief.md
// («Chorus 3, staged»). Hand in hand, screen-left, one step a beat at his pace, on nothing: a ring
// of light under every footfall; she a half step ahead, pulling him. Over the roofs, over the
// wires, the walkman slipping off his belt and falling to the store, through the aurora's last
// curtains, along the cloud tops, over the coast, the curve of the world; he laughs; the white.
//
// This file is the block: its cuts, the run's one clock (the legs never jump at a cut), the
// footfall rings, the walkman's fall. The places are sets/air.js's (Air); the sky's events
// sets/skyev.js's (SkyEv); the figures cast/stride.js's and cast/paircel.js's; the walkman
// cast/walkman.js's. A shot whose place or figures are not drawn yet is left out (the leader).
(() => {
    const B = Song.B, twos = Song.twos;
    const beat = (B(153) - B(149)) / 16, RSTRIDE = 2.0, RUN = RSTRIDE / beat;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const G = (name) => { try { return eval(`typeof ${name} !== 'undefined' ? ${name} : null`); } catch (e) { return null; } };
    const fn = (obj, key) => { const o = G(obj); return o && typeof o[key] === 'function' ? o[key].bind(o) : null; };
    const view = (obj, v) => { const o = G(obj); return !!o && !!o.VIEWS && !!o.VIEWS[v]; };
    const T = (n) => B(n);

    // the run's one clock from bar 149: distance and the legs' phase (the right foot lands on whole numbers)
    function runAt(t) {
        const tt = twos(t, T(149)), d = (t - T(149)) * RUN;
        return { d, ph: d / (2 * RSTRIDE), tt };
    }
    // the footfalls so far (their times): every half cycle, hers a half step before his
    const falls = (t, lead = 0) => {
        const out = [], { tt } = runAt(t);
        for (let k = Math.floor((tt - T(149)) / beat) - 2; k <= Math.floor((tt - T(149)) / beat); k++) if (k >= 0) out.push(T(149) + (k - lead) * beat);
        return out.filter((f) => f <= tt && f >= T(149));
    };
    // the pair in a view of the air: she a half step ahead (lead 0.5 m), hand in hand
    function pair(g, v, t, o = {}) {
        const c = Air.cam(v), m = Air.VIEWS[v].marks ?? {}, line = m.run ?? [0, 0, 20];
        const x = line[0], z = line[1] + (o.dz ?? 0), y = line[2] ?? 0;
        // (the curve's slow push-in zooms the painting about the runners' middle: they go with it)
        const zm = v === 'curve' && Air.VIEWS.curve.zoom ? Air.VIEWS.curve.zoom(t, o) : 1;
        if (zm !== 1) { const mid = c.pt([x, y + 0.8, z]); g.save(); g.translate(mid[0], mid[1]); g.scale(zm, zm); g.translate(-mid[0], -mid[1]); }
        const [u, v0] = c.pt([x, y, z]), scale = c.scaleAt([x, y, z]);
        // Keep clear of the top of the frame on the low-angle lenses.
        const size = scale * 1.74 / 400;
        const margin = Math.max(0, 452 * size + 22 - v0);
        const drift = v === 'cloudtops' ? (0.5 - smooth(T(157), T(159), t)) * 225 : 0;
        for (const lead of [0, 0.5]) {
            for (const f of falls(t, lead)) {
                const px = u + drift + (lead ? -207 : 3) * size;
                const py = v0 + margin - (lead ? 17 : 0) * size;
                SkyEv.ring(g, null, [px + (t - f) * scale * 1.8, py, scale], f, t,
                    { tilt: 0.16, R: lead ? 0.7 : 0.83, life: 0.42, a: 0.72 });
            }
        }
        Stride.pair(g, u + drift, v0 + margin, size, (t - T(149)) / (2 * beat), t < T(153));
        if (zm !== 1) g.restore();
    }
    const air = (v) => (g, t, env, o = {}) => {
        Air.back(g, env, v, t, { z: runAt(t).d, run: RUN, between: (gg) => pair(gg, v, t, o) });
        Air.fore?.(g, env, v, t, { z: runAt(t).d });
    };

    // 153–154: the walkman slips: at his hip side-on, the clip slides off, the lead tugs the phones away
    function slip(g, t, env) {
        const k = smooth(T(153), T(153) + beat * 2, twos(t, T(153)));
        // (the insert's camera is at his right side, the walkman's: he runs to screen right, so
        // hipSlip paints the roofs behind him mirrored to match; it draws them through back)
        RikuFig.hipSlip(g, env, t, { k, ph: runAt(t).ph, back: (gg) => Air.back(gg, env, 'roofs', t, { z: runAt(t).d, run: RUN, blur: 1 }) });
    }
    // 154–155: from above, the walkman tumbling down to the store's forecourt
    function fallFromAbove(g, t, env) {
        Air.back(g, env, 'avenue', t, {
            between: (gg) => {
                const f = Air.fall(t);
                if (f) Walkman.fall(gg, f.x, f.y, f.s, f.rot, { phones: true, lead: f.lead, landed: f.landed, glint: f.glint, t, L: Air.light('avenue', -7.8, 1, -204.6, t) });
            },
        });
        Air.fore?.(g, env, 'avenue', t, {});
    }
    // 155–157: through the aurora, from the front. The curtains (SkyEv.inside) are round them: the
    // far ones behind, the near ones over them; the curtains' light is mixed into their paint
    // (SkyEv.insideLight). Two gulls fall in beside them, one each side, from the shot's third beat.
    function gulls(g, t, at, k) {
        if (typeof Gull === 'undefined' || !at || !(k > 0)) return;
        const s = at.s ?? 120, tt = twos(t, T(155));
        for (const side of [-1, 1]) {
            const w = Gull.beat(tt + (side > 0 ? 0.21 : 0), 0.55, 2.4), drop = (1 - k) * 3.2 * s;
            Gull.fly(g, at.x + side * (1.9 + 0.5 * (1 - k)) * s, at.y - (1.7 + 0.15 * Math.sin(tt * 2.1 + side)) * s - drop, 0.45 * s, { heading: -Math.PI / 2, bank: side * 0.12, elev: 0.15, flap: w.flap, wrist: w.wrist });
        }
    }
    // The pair from the front is one traced drawing (cast/paircel.js), at the still's own place in
    // the frame, over the view's own sky (its horizon across their middles, as the still has it:
    // their heads stand against the night and the curtains). The rings are laid where each foot
    // meets the frame, not where a body of that size would stand: the ground point under her
    // landing foot (row 1040) is 3.67 m from the lens, the one under his (row 875) 5.28 m. (The
    // still's two figures do not share one ground: their feet and heights put its horizon at row
    // 251, its clouds put it at about 500; the picture is the clouds' one.) One drawing is one
    // stride: they come on in leaps, each landing once a beat (hers half a beat before his, as in
    // the run), up and down whole on twos; what hangs comes a drawing late (her hair's ends, her
    // hem, his tee); a ring where each lands.
    const FEET = { akane: [-0.33, 0, 3.67], riku: [0.35, 0, 5.28] }, LEAP = { akane: 15, riku: 12 };
    const hop = (ph) => { const u = ph - Math.floor(ph); return 4 * u * (1 - u); };
    function pairFront(g, v, t, o = {}) {
        const c = Air.cam(v), tt = twos(t, T(149)), ph = (tt - T(149)) / beat, late = 1 / 12 / beat;
        for (const f of falls(t)) SkyEv.ring(g, c, FEET.riku, f, t);
        for (const f of falls(t, 0.5)) SkyEv.ring(g, c, FEET.akane, f, t, { R: 0.8 });
        const upA = LEAP.akane * hop(ph + 0.5), upR = LEAP.riku * hop(ph), wasA = LEAP.akane * hop(ph + 0.5 - late), wasR = LEAP.riku * hop(ph - late);
        // (she blinks once in the shot, he a beat and a half after her; her mouth closes on her blink)
        const td = tt - T(155), blink = (at) => (td >= at && td < at + 1 / 12 ? 1 : td >= at + 1 / 12 && td < at + 2 / 12 ? 0.5 : 0);
        const bA = blink(beat * 3), bR = blink(beat * 4.5);
        PairCel.air(g, {
            upA, upR, hairA: 0.8 * (upA - wasA), hemA: 0.7 * (upA - wasA), teeR: 0.5 * (upR - wasR), hairR: 0.3 * (upR - wasR),
            blinkA: bA, blinkR: bR, mouth: bA ? 0.35 : 1, lightT: tt,
            tint: o.tint ? (hex) => CelPaint.css(o.tint(hex)) : null,
        });
    }
    function aurora(g, t, env) {
        const v = 'aurora', k = 1 - 0.5 * smooth(T(155), T(157), t), t0 = T(155);
        const wl = SkyEv.insideLight ? SkyEv.insideLight(t, k, { t0 }) : null;
        // (the curtains' light on them is a coloured light: it multiplies each paint, so a dark thing
        // stays dark (his black hair must not go green) and the light paints take the mint)
        const tintOf = (cap) => (wl ? (col) => { const w = CelPaint.C(wl.col), a = Math.min(cap, wl.a), c0 = CelPaint.C(col); return c0.map((u, i) => Math.max(0, Math.min(255, u * (1 - a) + u * (w[i] / 255) * a * 1.25))); } : null);
        // (the traced pair takes half of it: its skin is the still's own, lighter and yellower than
        // the rig's, and at the full share a curtain going by left both faces olive for four drawings)
        const tint = tintOf(0.45), tintCel = tintOf(0.2);
        const run = runAt(t);
        Air.back(g, env, v, t, {
            z: run.d, run: RUN,
            between: (gg) => {
                SkyEv.inside(gg, env, t, k, { ...Air.VIEWS.aurora.ins, part: 'back', t0 });
                if (typeof PairCel !== 'undefined' && PairCel.ready?.()) pairFront(gg, v, t, { tint: tintCel });
                else pair(gg, v, t, { psi: Math.PI, tint });
                gulls(gg, t, Air.mark?.(v, t, { z: run.d }), smooth(t0 + beat * 2, t0 + beat * 4, twos(t, t0)));
                SkyEv.inside(gg, env, t, k, { ...Air.VIEWS.aurora.ins, part: 'front', t0 });
            },
        });
        Air.fore?.(g, env, v, t, { z: run.d });
    }
    // 163–164: he laughs, then she does
    function laughs(g, t) {
        Stride.laugh(g, t);
    }
    function white(g, t, env) {
        const k = smooth(T(164), T(165), t);
        if (k < 0.55) laughs(g, t);
        else Air.back(g, env, 'morning', t, {});
        SkyEv.white(g, k, { x: 720 });
    }

    const has = (...fs) => fs.every(([o, k]) => !!fn(o, k));
    const figs = () => typeof Stride !== 'undefined' && has(['SkyEv', 'ring']);
    const SHOTS = [
        [T(149), T(151), 'Over the roofs', air('roofs'), () => view('Air', 'roofs') && figs()],
        [T(151), T(153), 'The wires', air('wires'), () => view('Air', 'wires') && figs()],
        [T(153), T(154), 'The walkman slips', slip, () => view('Air', 'roofs') && has(['RikuFig', 'hipSlip'])],
        [T(154), T(155), 'The avenue from above', fallFromAbove, () => view('Air', 'avenue') && has(['Air', 'fall'], ['Walkman', 'fall'])],
        [T(155), T(157), 'Through the aurora', aurora, () => view('Air', 'aurora') && figs() && has(['SkyEv', 'inside'])],
        [T(157), T(159), 'The cloud tops', air('cloudtops'), () => view('Air', 'cloudtops') && figs()],
        [T(159), T(161), 'The coast', air('coast'), () => view('Air', 'coast') && figs()],
        [T(161), T(163), 'The curve of the world', (g, t, env) => air('curve')(g, t, env, {}), () => view('Air', 'curve') && figs()],
        [T(163), T(164), 'He laughs', laughs, () => true],
        [T(164), T(165), 'White', white, () => view('Air', 'morning') && has(['SkyEv', 'white'])],
    ].filter((s) => { try { return s[4](); } catch (e) { return false; } });
    Seg.chorus3 = {
        from: T(149), to: T(165),
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
            if (s) s[3](g, t, env);
            else Stage.leader.draw(g, t, env);
        },
        post: () => ({}),
        dev: { runAt, falls },
    };
})();
