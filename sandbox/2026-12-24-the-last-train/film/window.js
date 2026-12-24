// B3 · two carriage windows from the snow, 20.25–24. The lamp goes by outside, and those inside find out one by one.
//
// EXPOSURE (people on twos; the lamp, the camera and the snow on ones. OLD MAN = couple1, HIS WIFE = couple2)
//   20.25  warm shapes. The old man dozes sitting up; his wife sleeps beside him, her hat on; the violinist sleeps over a violin case;
//          the child, the only one awake, has given up: chin low, eyes on the sill
//   20.67  the lamp's light comes in at the first window, from the left
//   20.83  the old man's lids tighten; 20.92 a slit; 21.0–21.25 the head lifts and turns to it: «what is that?»
//   21.25–22.0 his eyes go with it, left to right; the head after them
//   21.08  the child's eyes catch it, still far; 21.17 the head comes up, a hand leaves the sill
//   21.42  the mitten is on the glass (CONTACT); 21.42–21.69 THE FIRST RUB, small and quick
//   21.75  the hand slips aside and there is an eye in the hole (THE NOTE); it hunts, left, then finds the lamp at 21.89
//   21.96–22.33 TWO WIDE RUBS, the whole arm; 22.33–22.54 the hand slides off and rests on the glass, forgotten
//   22.33  the face is in the hole, and stays there to the cut (1.67 s). The lamp stops, 22.37. He squints at it
//   22.54  a blink; 22.62 the eyes WIDE, up from the lamp to whoever carries it; 22.95 the corners of the mouth: somebody has come
//   23.12  the eyes to the violinist, 23.2–23.38 the head after them, up; he calls: 23.46 and 23.62 the mitten PATS the glass
//   22.04  the squeak of the glass wakes the violinist: one lid, then the other, half open; 23.29 a blink at the call, the eyes open,
//          23.42–23.79 leans in over the child's hood; 23.78 sees her: the mouth open
//   23.70  the child is looking at her again, smiling: two faces at the glass at the cut
//   22.17  the old man looks at his wife; 22.33 a nudge; 22.58 her eyes open, 22.75–22.97 the head comes up
//   the push to the child 21.3–23.5; under it a slow drift from cut to cut
// DEPTH: compartment · violinist / the old man · child / his wife · the lamp's light on them · curtain, steam, frost ·
//   the iron wall · the lamp's light on it · snow in the air · the trunk at our shoulder
(function (root) {
    const P = PaintedLight, F = Figure, { lerp, clamp } = F.u, S = root.Shots;
    const EASE = { io: (x) => x * x * (3 - 2 * x), out: (x) => 1 - (1 - x) ** 3, in: (x) => x * x, lin: (x) => x, step: () => 0 };
    // a track: [[second, value, ease of the way INTO it], …]; a value is a number, a point or a word
    const track = (t, K) => {
        if (t <= K[0][0]) return K[0][1];
        for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, v] = K[i - 1], [b, w, e = 'io'] = K[i]; if (typeof v === 'string') return v; const u = EASE[e]((t - a) / (b - a)); return Array.isArray(v) ? v.map((x, j) => lerp(x, w[j], u)) : lerp(v, w, u); }
        return K[K.length - 1][1];
    };
    const B = Carriage.BODY, HOLE = Carriage.HOLE, BOX = [-292, -772, 584, 796], near = (x, q) => Math.round(x / q) * q;
    const LOW = 30, UP = LOW / (B.s * Passengers.child.D.s);        // the child's knees are bent, so that brows and eyes are both in the hole; what touches the glass stays where it was

    // where the lamp is (scene x): she walks, she sees the hole, she stops
    const lampX = (t) => track(t, [[19.85, -640], [20.25, -330, 'lin'], [21.85, 820, 'lin'], [22.37, 1006, 'out'], [24, 1022, 'lin']]) + 7 * Math.sin((t - 20.25) * 8.4) * clamp((22.35 - t) / 0.4);
    // how much of the hole there is, 0..1
    const wiped = (t) => track(t, [[21.42, 0], [21.69, 0.24, 'io'], [21.96, 0.24], [22.33, 0.76, 'io'], [24, 0.8, 'out']]);

    // ---- who does what ------------------------------------------------------------------------
    const sit = (o) => ({ ...F.act.sit(), t: 0.4, ...o }), breath = (t, ph, sp = 1.7) => near(Math.sin(t * sp + ph), 0.34);
    const WHO = {
        man: { id: 'couple1', x: -244, y: B.sit.couple1, pose(t) {
            const b = breath(t, 0), nudge = track(t, [[22.29, 0], [22.37, 1, 'out'], [22.55, 0.25]]);
            return sit({ neck: [track(t, [[20.95, 34], [21.25, 18], [21.95, 26], [22.25, 34], [23.25, 34]]) + 26 * nudge, track(t, [[20.95, -706], [21.25, -718], [23.25, -716]]) - 2.4 * b + 5 * nudge],
                head: { cap: false, rot: track(t, [[20.92, 0.17], [21, 0.19], [21.25, -0.08, 'out'], [21.95, 0.02], [22.17, 0.02], [22.37, 0.17], [22.85, 0.12]]), look: track(t, [[20.85, [0, 4]], [20.92, [-5, 2], 'step'], [21.25, [-5, 1]], [21.95, [4, 0]], [22.17, [4, 1]], [22.21, [4, 6], 'step'], [22.85, [4, 6]], [22.95, [5, 1]]]),
                    blink: track(t, [[20.75, 0.92], [20.83, 1, 'step'], [20.92, 0.72, 'step'], [21.08, 0.42], [21.25, 0.3], [21.67, 0.3], [21.75, 1, 'step'], [21.83, 0.25, 'step'], [23.25, 0.25]]), brow: track(t, [[20.75, 1], [20.85, 3], [21.25, -2], [23.25, -2]]), mouth: track(t, [[20.25, 'shut'], [22.65, 'smile']]) } }); } },
        wife: { id: 'couple2', x: 184, y: B.sit.couple2, flip: true, pose(t) {
            const b = breath(t, 1.3, 1.5), up = track(t, [[22.67, 0], [22.97, 1, 'out']]), n = track(t, [[22.33, 0], [22.37, 1, 'out'], [22.55, 0.2]]);
            return sit({ neck: [lerp(40, 14, up) - 12 * n, lerp(-702, -716, up) - 2 * b], head: { rot: lerp(0.3, 0.02, up) - 0.05 * n, look: track(t, [[22.55, [0, 4]], [22.85, [1, 2]], [22.95, [-5, 0], 'step']]), blink: track(t, [[22.5, 1], [22.58, 0.8, 'step'], [22.75, 0.5], [22.85, 1, 'step'], [22.95, 0.3, 'step'], [23.25, 0.2]]), brow: track(t, [[22.55, 1], [22.85, -2]]), mouth: 'shut' } }); } },
        fiddler: { id: 'violinist', x: 226, y: B.sit.violinist, flip: true, off: 1, far: 0.4, pose(t) {
            const b = breath(t, 2.6, 1.6), k = track(t, [[23.42, 0], [23.79, 1, 'io'], [24, 1.08]]), up = track(t, [[22.13, 0], [22.5, 1, 'io']]);
            return sit({ case: true, waist: [-20 + 16 * k, -400], neck: [lerp(8, 14, up) + 27 * k, lerp(-700, -724, up) - 8 * k - 2.2 * b], head: { cap: false, hat: false, rot: lerp(0.24, -0.04, up) + 0.1 * k, look: track(t, [[22.05, [0, 5]], [22.21, [5, 3]], [23.3, [5, 4]], [23.38, [5, 5]], [23.7, [5, 5]], [23.78, [1.5, 1.5], 'step']]), blink: track(t, [[21.95, 1], [22.04, 0.82, 'step'], [22.15, 0.6, 'step'], [22.21, 1, 'step'], [22.29, 0.5, 'step'], [22.7, 0.42], [23.21, 0.42], [23.29, 1, 'step'], [23.38, 0, 'step'], [23.7, 0], [23.78, -0.7, 'step']]), brow: track(t, [[22.05, 2], [22.35, -2], [23.29, -2], [23.42, -6]]), mouth: track(t, [[20.25, 'shut'], [23.78, 'o']]) } }); } },
        child: { id: 'child', x: HOLE.x - 65, y: B.seat + LOW, pose(t) {
            const at = [Carriage.wipeAt()[0], Carriage.wipeAt()[1] - UP], a = wiped(t), r = 20 + 46 * a, k = a * 18.85 - 1.2, on = [at[0] + r * Math.cos(k), at[1] + r * 0.8 * Math.sin(k)], sill = [210, -640], aside = [at[0] + 112, at[1] + 176], off = track(t, [[23.29, 0], [23.38, 1, 'out'], [23.46, 0, 'in'], [23.54, 0.8, 'out'], [23.62, 0, 'in']]), rest = [236 + 5 * off, -868 - UP - 17 * off];
            const way = track(t, [[21.17, 0], [21.42, 1, 'out'], [21.69, 1], [21.75, 2, 'out'], [21.89, 2.06], [21.96, 1], [22.31, 1], [22.54, 3, 'io'], [24, 3]]);
            // 0 the sill · 1 on the glass, rubbing · 2 aside · 3 at rest
            const hand = t < 21.55 ? [lerp(sill[0], on[0], way) + 30 * Math.sin(Math.PI * way), lerp(sill[1], on[1], way)] : t < 21.96 ? F.u.lp(on, aside, way - 1) : F.u.lp(on, rest, (way - 1) / 2), up = track(t, [[21.08, 0], [21.33, 1, 'out']]), still = clamp((t - 22.31) / 0.23), w = Passengers.wipe(0);
            const peek = track(t, [[21.67, 0], [21.75, 1, 'out'], [21.91, 1], [22.04, 0]]), oh = track(t, [[22.33, 0], [22.45, -0.6], [22.54, -0.6], [22.62, 1.3, 'out'], [22.85, 1], [23.1, 1], [23.3, 0.3]]), tell = track(t, [[23.12, 0], [23.38, 1, 'io'], [23.62, 1], [23.79, 0.45, 'io']]), hop = track(t, [[23.38, 0], [23.46, 1, 'out'], [23.54, 0], [23.62, 0.8, 'out'], [23.71, 0]]), b = breath(t, 4, 2.2);
            return { ...w, t: 0.4, horse: false, neck: [lerp(24, 42, up) + 8 * still - 4 * peek + 20 * tell, lerp(-926, -946, up) - 9 * oh - 9 * hop - 2 * b], near: { ...w.near, at: hand, rot: -1.5708 + 0.22 * Math.cos(k) * (1 - still) + 0.3 * still + 0.5 * clamp(way - 1) * (t < 21.96 ? 1 : 0) },
                head: { rot: lerp(0.2, -0.05, up) + 0.05 * still - 0.13 * tell, look: track(t, [[21.04, [1, 6]], [21.08, [-5, 2], 'step'], [21.55, [-3, 1]], [21.75, [-5, 0]], [21.85, [-5, 0]], [21.89, [0, 3], 'step'], [22.42, [0.5, 3]], [22.54, [0.5, 3]], [22.62, [0.5, -1.5], 'step'], [23.05, [0.5, -1.5]], [23.12, [6, -3], 'step'], [23.66, [6, -4]], [23.7, [1, -1], 'step']]),
                    blink: track(t, [[20.95, 0.45], [21.08, 0.1, 'step'], [22.29, 0.05], [22.37, 0.42, 'step'], [22.5, 0.42], [22.54, 1, 'step'], [22.62, 0, 'step'], [23.66, 0], [23.7, 0.9, 'step'], [23.78, 0, 'step']]), brow: track(t, [[21.05, 2], [21.35, -1], [22.29, -1], [22.37, 2, 'step'], [22.54, 2], [22.62, -8, 'step'], [23.1, -6], [23.38, -8], [24, -7]]), mouth: track(t, [[20.25, 'shut'], [22.62, 'o'], [22.95, 'smile'], [23.38, 'o'], [23.66, 'smile']]), shade: track(t, [[21.25, 1], [21.75, 0.3]]), front: track(t, [[21.25, 0], [21.85, 0.5], [22.42, 0.8]]) } }; } },
    };

    // the light on somebody at x (scene): the lamp of the compartment behind and over him, then hers from the snow
    function light(t, x, far = 1) {
        const dx = lampX(t) - x, q = near(far * Math.exp(-((dx / 460) ** 2)), 0.125 * far);
        return F.light({ to: [lerp(0.25, near(clamp(dx / 130, -1, 1), 0.2), q), lerp(-1, 0.3, q)], w: lerp(0.95, 1.2, q), cool: 0 });
    }
    // a drawing is painted again only when its pose or its light changes; the camera moves over it
    const slots = {};
    function drawn(g, name, t, i, env) {
        const W = WHO[name], u = Film.twos(t + (W.off ?? 0) / 24) - (W.off ?? 0) / 24, m = Carriage.place(i), sx = m.e + m.a * W.x, p = W.pose(u), L = light(u, sx, W.far), k = env.k * 1.4, key = JSON.stringify([p, L.d, L.w, k], (_, v) => (typeof v === 'number' ? Math.round(v * 500) / 500 : v)), s = slots[name] ??= { c: document.createElement('canvas') };
        if (s.key !== key) {
            s.c.width = Math.ceil(BOX[2] * k); s.c.height = Math.ceil(BOX[3] * k); const c = s.c.getContext('2d'); c.scale(k, k); c.translate(-BOX[0], -BOX[1]);
            c.translate(W.x, W.y); c.scale(W.flip ? -B.s : B.s, B.s); Passengers[W.id].pose(c, { ...p, L: W.flip ? F.flip(L) : L }, 'lit'); s.key = key; s.p = p; s.palm = W.id === 'child' ? Passengers.lastPalm : null; s.W = W;
        }
        g.drawImage(s.c, BOX[0], BOX[1], s.c.width / k, s.c.height / k); s.put = [s.c.width / k, s.c.height / k];
    }
    // What touches the glass has an edge of its own behind the steam; and through the hole the air is clear: the child is
    // laid once more over the lamp's haze, only where his mitten is flat on the glass and where he has wiped
    function clear(g, t) {
        const s = slots.child, a = track(t, [[21.35, 0], [21.42, 1, 'in'], [21.67, 1], [21.73, 0], [21.93, 0], [21.98, 1], [23.29, 1], [23.38, 0.25], [23.46, 1, 'in'], [23.54, 0.35], [23.62, 1, 'in'], [24, 1]]), w = wiped(t), k = s.c.width / s.put[0], q = B.s * Passengers.child.D.s;
        const lay = (al, mask, s = slots.child, m = Carriage.place(1)) => { const c = P.scratch('window:clear', s.c.width, s.c.height); c.setTransform(k, 0, 0, k, -BOX[0] * k, -BOX[1] * k); mask(c); c.filter = 'none'; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.drawImage(s.c, 0, 0); g.save(); g.transform(m.a, m.b, m.c, m.d, m.e, m.f); g.globalAlpha *= al; g.drawImage(c.canvas, 0, 0, s.c.width, s.c.height, BOX[0], BOX[1], ...s.put); g.restore(); };
        for (const n of ['man', 'wife']) { const o = slots[n], W = WHO[n], f = B.s * Passengers[W.id].D.s, x = W.x + (o.p.neck[0] + 30) * (W.flip ? -f : f), y = W.y + (o.p.neck[1] - 70) * f; lay(0.5, (c) => { const G = c.createRadialGradient(x, y, 40, x, y, 100); G.addColorStop(0, '#000'); G.addColorStop(1, '#0000'); c.fillStyle = G; c.fillRect(...BOX); }, o, Carriage.place(0)); }
        if (t < 21.35) return;
        if (w > 0) lay(0.7, (c) => { const R = 66 + 50 * w, y = HOLE.y - 16, G = c.createRadialGradient(HOLE.x, y, R * 0.62, HOLE.x, y, R); G.addColorStop(0, '#000'); G.addColorStop(1, '#0000'); c.fillStyle = G; c.fillRect(...BOX); });
        // and the sleeve that brings it: clear at the cuff, lost in the steam towards the elbow
        if (a > 0) lay(0.72 * a, (c) => {
            const D = Passengers.child.D, p = s.p, Q = F.spine(p.waist, p.neck, p.bulge ?? -4), A = Q.pt(D.shN), W = p.near.at, E = F.ik(A, W, D.arm.l[0], D.arm.l[1], p.near.s ?? 1)[0], e = F.u.lp(E, A, 0.12), G = c.createLinearGradient(...W, ...e);
            c.translate(s.W.x, s.W.y); c.scale(q, q); G.addColorStop(0, '#000d'); G.addColorStop(0.55, '#0009'); G.addColorStop(1, '#0000'); c.filter = `blur(${1.2 * k}px)`; c.strokeStyle = G; c.lineWidth = 2 * D.arm.w[1] - 4; c.beginPath(); c.moveTo(...W); c.lineTo(...E); c.stroke();
        });
        if (a > 0) lay(0.72 * a, (c) => { c.translate(s.W.x, s.W.y); c.scale(q, q); c.filter = `blur(${1.2 * k}px)`; c.fillStyle = '#000'; for (const z of s.palm) c.fill(P.shape(z)); });
    }

    S.B3 = (g, t, env) => {
        // the camera goes to the child as he begins to wipe (21.3 → 23.5) and is still moving a little at both cuts
        const u = clamp((t - 20.25) / 3.75), go = Ease.inOut(clamp((t - 21.3) / 2.2)), z = 1 + 0.055 * u + 0.4 * go, lx = lampX(t), C = [1010 + 70 * go, 500 + 16 * go], fl = Film.flick(t);
        const people = (i, names) => (c) => {
            for (const n of names) drawn(c, n, t, i, env);
            const p = Carriage.place(i).inverse().transformPoint(new DOMPoint(lx, 640));       // her light comes in through the glass
            c.save(); c.globalCompositeOperation = 'soft-light'; P.glow(c, p.x, p.y, 430, '#ffd9a0', 0.5 * fl); c.restore(); P.glow(c, p.x, p.y + 60, 300, '#ff9a3c', 0.07 * fl);
        };
        g.save(); g.translate(...C); g.scale(z, z); g.translate(-C[0], -C[1]);
        Carriage.window(g, 0, { people: people(0, ['man', 'wife']), light: Carriage.breathe(t, 0) });
        Carriage.window(g, 1, { people: people(1, ['fiddler', 'child']), wipe: wiped(t), light: Carriage.breathe(t, 1) });
        Carriage.wall(g); Carriage.lampPass(g, lx, fl); clear(g, t);
        g.restore();
        Film.snow(g, t, env, { n: 130, near: 5, wind: 0.45, fall: 0.7, seed: 'b3', avoid: [[1085, 520, 150, 140]], warm: [[lx, 640, 420], [450, 500, 330], [1120, 500, 330]] });
        const f = 1 + 0.11 * u + 0.6 * go; g.save(); g.translate(...C); g.scale(f, f); g.translate(-C[0] - 14 * u, -C[1]); Carriage.front3(g); g.restore();
    };
    S.B3.lampX = lampX; S.B3.wiped = wiped; S.B3.WHO = WHO;       // for dev/window: who does what, without the glass
})(window);
