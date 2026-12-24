// The film's one clock and the things every shot shares. Nothing here belongs to one shot.
//   Film.S.A1 = [start, end]        film seconds; every cut on a beat (80 BPM, 0.75 s, 18 frames)
//   Film.twos(t)                    the time of the current drawing (12 a second): people, flames
//   Film.plate(g, env, key, fn, o)  a still layer, painted once: o = { box: [x, y, w, h], res }
//   Film.hold(g, env, key, box, fn) a figure painted once per drawing: key must carry its time
//   Film.snow(g, t, env, o)         the snow in the air: o = { n, wind, fall, near, avoid: [[x, y, rx, ry]], warm: [[x, y, r]] }
//   Film.storm(t)                   how hard it blows, 1 (the start) … 0.1 (the end)
//   Film.lantern(g, x, y, r, k)     the glow of a lamp on what is round it (additive)
//   Film.pool(g, x, y, r, k)        its pool on the snow
//   Film.finish(g, env, mood)       the last pass (bloom, vignette, tooth). scene.js calls it, shots never do
(function (root) {
    const P = PaintedLight, W = 1600, H = 900, TAU = Math.PI * 2, BEAT = 0.75;
    const S = {
        A1: [0, 4.5], A2: [4.5, 9], A3: [9, 12],
        B1: [12, 15.75], B2: [15.75, 20.25], B3: [20.25, 24], B4: [24, 28.5],
        C1: [28.5, 31.5], C2: [31.5, 34.5], C3: [34.5, 39], C4: [39, 42],
        D1: [42, 45.75], D2: [45.75, 50.25], D3: [50.25, 54], D4: [54, 57.75],
        E1: [57.75, 63], E2: [63, 69], E3: [69, 75],
    };
    const MOOD = { A2: 'hut', A3: 'hut', D1: 'lights', D2: 'lights', D3: 'lights', D4: 'lights', E2: 'hall' };
    const twos = (t) => Math.floor(t * 12 + 1e-6) / 12;
    const flick = (t, ph = 0) => 1 + 0.05 * Math.sin(twos(t) * 23 + ph) + 0.04 * Math.sin(twos(t) * 37 + 1 + ph * 2.3);
    const storm = (t) => Ease.lerp(1, 0.1, Ease.inOut(Ease.seg(t, 39, 60)));

    function plate(g, env, key, fn, o = {}) { const b = o.box ?? [0, 0, W, H]; Motion.sprite('plate:' + key, { x: b[0], y: b[1], w: b[2], h: b[3] }, env.k * (o.res ?? 1), fn).draw(g); }

    // one canvas a slot (the part of the key before '@'), painted again only when its key changes
    const slots = {};
    function hold(g, env, key, box, fn, res = 1) {
        const id = key.split('@')[0], m = g.getTransform(), k = Math.max(0.25, Math.hypot(m.a, m.b)) * res, s = slots[id] ??= { c: document.createElement('canvas') };
        const full = key + '|' + k.toFixed(4) + '|' + box.join(), w = Math.ceil(box[2] * k), h = Math.ceil(box[3] * k);
        if (s.key !== full) { s.c.width = w; s.c.height = h; const c = s.c.getContext('2d'); c.scale(k, k); c.translate(-box[0], -box[1]); fn(c); s.key = full; }
        g.drawImage(s.c, box[0], box[1], w / k, h / k);
    }

    const fields = {};
    function snow(g, t, env, o = {}) {
        const n = o.n ?? 300, wind = o.wind ?? 1, fall = o.fall ?? 1, seed = o.seed ?? 'flakes', big = o.near ?? 9;
        const F = fields[seed + n] ??= (() => { const r = Motion.rng(seed); return Array.from({ length: n }, (_, i) => { const d = r() ** 1.7; return { x: r() * W, y: r() * H, d, s: 0.8 + d * 2.6, v: 60 + d * 230, w: -(70 + d * 260), p: r() * TAU, i }; }); })();
        g.save();
        for (const f of F) {
            const x = (((f.x + f.w * wind * t + 14 * Math.sin(t * 1.7 + f.p)) % (W + 80)) + W + 80) % (W + 80) - 40, y = (((f.y + f.v * fall * t) % (H + 40)) + H + 40) % (H + 40) - 20;
            if ((o.avoid ?? []).some(([ax, ay, rx, ry]) => Math.hypot((x - ax) / rx, (y - ay) / ry) < 1)) continue;
            let warm = 0; for (const [wx, wy, r] of o.warm ?? []) warm = Math.max(warm, 1 - Math.hypot(x - wx, y - wy) / r);
            const near = f.i < big; g.globalAlpha = near ? 0.16 : 0.35 + 0.45 * f.d; g.fillStyle = P.mix('#a9d6f0', '#ffd79a', Math.max(0, warm));
            if (near) { const G = g.createRadialGradient(x, y, 0, x, y, 13); G.addColorStop(0, '#cfe9f8'); G.addColorStop(0.5, '#cfe9f8aa'); G.addColorStop(1, '#cfe9f800'); g.fillStyle = G; g.fillRect(x - 13, y - 13, 26, 26); }
            else { g.beginPath(); g.ellipse(x, y, f.s * 0.62 * (1 + f.d * 0.7 * Math.min(1, Math.abs(wind))), f.s * 0.55, -0.75 * Math.sign(wind || 1), 0, TAU); g.fill(); }
        }
        g.restore();
    }

    const lantern = (g, x, y, r, k = 1) => { P.glow(g, x, y, r, '#ff9a3c', 0.55 * k); P.glow(g, x, y, r * 0.42, '#ffd08a', 0.5 * k); };
    const pool = (g, x, y, r, k = 1) => P.glow(g, x, y, r, '#ffa050', 0.42 * k, 0.2);

    // bloom from the picture itself, a vignette, the tooth of the paint
    const LOOK = {
        night: { v: ['#ffffff', '#c9d6e6', '#5d7391'], foot: '#5f86ad', bloom: 0.3 },
        lights: { v: ['#ffffff', '#dbe3ec', '#7d90ab'], foot: '#c3ccd6', bloom: 0.34 },       // the night with gold low in the frame: a blue foot would turn it khaki
        hut: { v: ['#ffffff', '#ecd9c4', '#8a6a58'], foot: '#c49a7c', bloom: 0.26 },
        hall: { v: ['#ffffff', '#f2e0c8', '#a07a5c'], foot: '#d2ab86', bloom: 0.28 },
    };
    function finish(g, env, mood = 'night') {
        const L = LOOK[mood], [w, h] = env.px, bw = Math.ceil(w / 4), bh = Math.ceil(h / 4), q = P.scratch('bloom', bw, bh);
        q.filter = `brightness(0.8) contrast(2.1) blur(${7 * env.k / 2}px)`; q.drawImage(g.canvas, 0, 0, w, h, 0, 0, bw, bh); q.filter = 'none';
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = L.bloom; g.drawImage(q.canvas, 0, 0, bw, bh, 0, 0, w, h);
        g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; const G = g.createRadialGradient(w * 0.55, h * 0.46, h * 0.35, w * 0.55, h * 0.46, h * 1.08); G.addColorStop(0, L.v[0]); G.addColorStop(0.6, L.v[1]); G.addColorStop(1, L.v[2]); g.fillStyle = G; g.fillRect(0, 0, w, h);
        const F = g.createLinearGradient(0, h * 0.74, 0, h); F.addColorStop(0, '#ffffff'); F.addColorStop(1, L.foot); g.fillStyle = F; g.fillRect(0, h * 0.74, w, h * 0.26);
        g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.08; g.fillStyle = g.createPattern(P.tooth(1.25 * env.k), 'repeat'); g.fillRect(0, 0, w, h);
        g.restore();
    }
    const at = (t) => { for (const k in S) if (t < S[k][1] - 1e-6) return k; return 'E3'; };
    root.Film = { S, BEAT, W, H, MOOD, at, twos, flick, storm, plate, hold, snow, lantern, pool, finish };
    root.Shots = root.Shots ?? {};      // Shots.A1 = (g, t, env) => …   t is the FILM's second
})(window);
