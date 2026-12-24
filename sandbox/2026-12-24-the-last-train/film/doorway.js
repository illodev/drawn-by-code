// C4 · 39–42 s · the girl in her doorway, close. Set: set/village.js (doorway…). She: cast/girl.js.
//
// EXPOSURE (drawing n = 12 a second; film second = 39 + n / 12)
//   Her lantern hangs there burning very low: a point of amber behind the glass. She turns it up herself, with the brass wheel on its foot.
//   SURPRISE   n  0  39.00  chin up, eyes wide on whoever carries the lamp, high on the right; the lips have parted
//              n  2         a blink (one drawing), and the eyes climb from the lamp to the face: wider, brows up, a little back
//   SHE SEES   n  7  39.58  the eyes go where the keeper points: far right, the wood. The head has not moved yet
//              n  8–10      the chin comes down after them, the head goes a little further round
//              n  9  39.75  the brows climb in the middle and draw together. n 10–11 she swallows. n 12 a breath in
//   DECIDES    n 13  40.08  a nod with the chin (its bottom); her hand has already left
//              n 14  40.17  up from the nod, the eyes go to her lantern (left); the mitten comes in from below, in line with her sleeve
//              n 15  40.25  the head follows, from the front; the mitten closes on the bail                · tin on iron
//              n 16  40.33  off the nail, straight up; the head has gone round (three quarters left)      · the ring leaves the nail
//              n 17  40.42  the arm folds, the lantern half way down, after it the head; her other hand comes up to meet it
//              n 18  40.50  the thumb is on the wheel and turns it: the flame stirs; her eyes are on her thumb · the wheel, the flame
//   THE LIGHT  n 19–22      the wheel goes round, the flame grows with it, too far (21), the thumb takes it back a little (22);
//                           the light climbs chin → cheeks → lids → fringe; eyes wide on it
//              n 23  40.92  the hand leaves the wheel, downwards. The smile starts, lips together. The eyes go back to the keeper, the head has not moved yet
//              n 24–27      the head goes round again: three quarters, front, three quarters, there
//              n 28–31      up at the keeper, the flame in her eyes: ready. n 30 the chin goes up a little more
//              n 32  41.67  she gathers herself: a hand's breadth back
//              n 33–35      and goes, to the right, lantern after her. Cut on the move (D1).
//
// DEPTH, back to front: the room out of focus (one at the table turns round when the tin rings, n 16) · its candles · the frame
// of the door · the nail · her lantern while it hangs, then she, with it in her hand · its light · snow.
// CAMERA: one slow push, already moving at 39, still moving at 42.
(function (root) {
    const P = PaintedLight, { glow } = P, { lerp, clamp } = Figure.u, ease = (k) => k * k * (3 - 2 * k);
    const X = 772, Y = 1912, S = 2.28, U = S * 0.575;                                   // her feet, her scale; U: scene units in a unit of her pose
    const LS = 2.43, RING = [381.6, 216], HELD = [448, 486];                            // the top of the ring: on the nail, and in front of her
    // a channel: [[n, v], …]; between two keys it eases, before and after it stays
    const track = (n, K) => { let i = K.findIndex(([m]) => m > n); if (i < 0) return K[K.length - 1][1]; if (!i) return K[0][1]; const [a, u] = K[i - 1], [b, v] = K[i], k = ease((n - a) / (b - a)); return Array.isArray(u) ? u.map((x, j) => lerp(x, v[j], k)) : lerp(u, v, k); };
    const step = (n, K) => K.reduce((v, [m, w]) => (n >= m ? w : v), K[0][1]);
    const FLAME = { 18: 0.3, 19: 0.4, 20: 0.75, 21: 1.3, 22: 0.9 };
    const flame = (n) => (n < 18 ? 0 : FLAME[n] ?? 1);
    // the middle of her fist, in the picture (it carries the lantern's ring), and what the wrist bends: the arm behind it is solved (Girl.grip)
    const fist = (n) => track(n, [[11, [612, 1050]], [12, [566, 880]], [13, [482, 610]], [14, [410, 312]], [15, RING], [16, [390, 184]], [17, [432, 352]], [18, [HELD[0] + 2, HELD[1] + 12]], [19, [HELD[0], HELD[1] - 3]], [20, HELD], [31, [HELD[0] + 2, HELD[1] + 4]], [32, [HELD[0] - 10, HELD[1] + 14]], [33, [HELD[0] + 26, HELD[1] + 6]], [34, [HELD[0] + 138, HELD[1] - 4]], [35, [HELD[0] + 340, HELD[1] + 6]]]);
    const BEND = [[12, 0.1], [13, -0.12], [14, -0.22], [15, -0.3], [16, -0.2], [17, -0.3], [18, -0.42], [20, -0.4], [32, -0.36], [34, 0], [35, -0.08]], REACH = [[12, 1], [13, 1.1], [14, 1.22], [15, 1.27], [16, 1.27], [17, 1.13], [18, 1]];
    const swing = (n) => step(n, [[0, 0], [15, 0.02], [16, 0.08], [17, -0.12], [18, 0.03], [19, -0.012], [20, 0], [23, 0.012], [24, -0.008], [25, 0], [32, -0.03], [33, 0.07], [34, 0.15], [35, 0.2]]);
    // the other hand on the wheel of the lantern (WHEEL, in Tin's units): how far it still is, in the picture, and what the thumb has turned
    const WHEEL = [33, 101], OFF = [[16, [84, 250]], [17, [40, 92]], [18, [0, 0]], [22, [0, 0]], [23, [24, 58]], [24, [66, 186]]];     // before 18: from where the wheel is going to be
    const turnOf = (n) => step(n, [[0, 0], [19, 0.42], [20, 0.86], [21, 1.22], [22, 1]]), thumb = (n) => 'pinch' + step(n, [[0, 'Open'], [18, 0], [19, 1], [20, 2], [21, 3], [22, 2], [23, 'Open']]);
    const goX = (n) => track(n, [[31, 0], [32, -10], [33, 24], [34, 92], [35, 196]]);

    function pose(n) {
        const lit = clamp(flame(n)), x = goX(n), [fx, fy] = fist(n), mid = [(fx - X - x) / U, (fy - Y) / U], took = n >= 15;   // (the lantern itself: tin(), in front of her forearm)
        const breath = 1.6 * Math.sin(n * 0.5), lean = track(n, [[1, 0], [3, -9], [6, -6], [9, 9], [11, 7], [13, 4], [15, -24], [17, -18], [23, -14], [27, 6], [31, 9], [32, -8], [33, 30], [34, 66], [35, 98]]), rise = track(n, [[1, 0], [3, -8], [6, -5], [9, 0], [11, 5], [12, -7], [13, 3], [15, -16], [16, -18], [18, 7], [20, 0], [27, -6], [31, -9], [32, 8], [33, 4], [35, 0]]);
        const p = {
            child: true, t: n / 12, armK: track(n, REACH), room: true, waist: [-12 + lean * 0.3, -540], neck: [30 + lean, -816 + rise + breath], bulge: 5,
            near: { s: -1, kind: n < 13 || took ? 'fist' : 'flat', fy: -1, burn: n >= 18 }, farOver: n > 16 && n < 25,
            far: n > 16 && n < 25 ? { s: -1, kind: thumb(n), fy: -1 } : { at: [98, -444], s: 1, kind: 'fist' }, glow: clamp(flame(n) * 0.95), glowAt: [mid[0], mid[1] + 84 * LS / U],
            L: Figure.light({ to: [0.8, -0.6], w: track(n, [[17, 1], [21, 0.62], [23, 0.62], [27, 0.8]]) }),
            head: {
                turn: step(n, [[0, 1], [8, 1.08], [9, 1.16], [13, 1.08], [14, 0.78], [15, 0.5], [16, -0.76], [17, -0.95], [18, -1], [24, -0.76], [25, 0.5], [26, 0.78], [27, 1], [28, 1.04]]),
                up: track(n, [[0, 0.82], [2, 0.8], [4, 0.94], [7, 0.86], [10, 0.34], [11, 0.3], [12, 0.44], [13, -0.06], [14, 0.24], [15, 0.2], [17, 0.02], [18, -0.08], [20, 0.06], [23, 0.1], [25, 0.3], [28, 0.84], [31, 0.94], [32, 0.7], [35, 0.55]]),
                rot: track(n, [[0, -0.05], [3, -0.08], [6, -0.06], [9, 0.02], [12, -0.02], [13, 0.07], [14, 0], [16, 0.04], [17, 0.02], [18, 0.06], [19, 0.02], [24, 0.03], [27, -0.01], [31, -0.05], [32, -0.06], [33, 0.03], [35, 0.09]]),
                look: step(n, [[0, [2.2, -1.7]], [2, [2, -2.2]], [3, [1.8, -2.7]], [7, [3, -0.9]], [8, [3, -0.4]], [9, [3, -0.2]], [13, [2.6, 0.6]], [14, [-4.4, -1.6]], [15, [-3, -1.6]], [16, [1.8, -0.4]], [17, [2.1, 1.2]], [18, [2.1, 2.2]], [20, [2.2, 1.2]], [23, [-4, -1.4]], [24, [-2.4, -1.4]], [25, [2, -1.4]], [26, [2.4, -1.8]], [27, [2.1, -2.3]], [33, [2.6, -1.2]]]),
                blink: step(n, [[0, 0], [2, 1], [3, 0]]),
                brow: track(n, [[0, -4], [2, -4], [3, -9], [6, -8], [9, -5], [12, -6], [13, 0], [14, -4], [16, -3], [18, 1], [20, -8], [23, -6], [27, -6], [30, -7], [32, -3], [35, -4]]),
                knit: track(n, [[0, -0.2], [6, -0.25], [8, -0.8], [9, -1], [12, -1], [13, -0.3], [14, -0.35], [18, 0], [20, -0.3], [24, -0.2], [31, -0.25], [32, 0.05], [35, 0]]),
                wide: track(n, [[0, 0.6], [2, 0.6], [3, 1], [6, 0.95], [9, 0.6], [12, 0.75], [13, 0.2], [14, 0.4], [17, 0.3], [19, 0.7], [20, 1], [23, 0.8], [27, 0.75], [31, 0.8], [32, 0.4], [35, 0.5]]),
                mouth: step(n, [[0, 'ah'], [10, 'press'], [12, 'ah'], [13, 'set'], [18, 'press'], [19, 'ah'], [23, 'brave']]), gape: step(n, [[0, 0.35], [3, 0.95], [5, 0.75], [7, 0.55], [9, 0.3], [12, 0.45], [19, 0.6], [21, 0.4]]),
                near: track(n, [[23, 1], [27, 0.45]]), climb: step(n, [[0, 0], [18, 0.12], [19, 0.36], [20, 0.68], [21, 1]]),
                tail: step(n, [[0, 0], [3, 0.12], [4, -0.05], [5, 0], [8, -0.12], [9, 0.08], [10, 0], [13, -0.25], [14, 0.2], [15, 0.4], [16, 0.55], [17, 0.5], [18, -0.35], [19, 0.18], [20, -0.08], [21, 0], [24, 0.4], [25, -0.3], [26, -0.6], [27, 0.3], [28, -0.14], [29, 0], [32, -0.2], [33, 0.35], [34, 0.6], [35, 0.7]]), wind: track(n, [[31, 0.12], [35, 0.8]]),
            },
        };
        Object.assign(p.near, Girl.grip(p, 'near', mid, track(n, BEND)));
        // the wheel, in the units of the pose, and the hand that has it between the thumb and the pouch
        if (p.farOver) { const m = Math.max(n, 18), w = swing(m), k = LS / U, [hx, hy] = fist(m), wx = (WHEEL[0] - 1) * k, wy = (WHEEL[1] - 2) * k, [ox, oy] = track(n, OFF), W0 = [(hx - X - x) / U + wx * Math.cos(w) - wy * Math.sin(w) + ox / U, (hy - Y) / U + wx * Math.sin(w) + wy * Math.cos(w) + oy / U]; Object.assign(p.far, pinched(p, W0)); }
        return { ...p, fist: { at: p.near.at, a: p.near.rot, mid, took } };
    }

    // the wrist that puts Girl.PINCH on a point, the hand bent back 0.42 from the forearm: the elbow stays low, in front of her
    function pinched(p, W0) { const [px, py] = Girl.PINCH.map((v) => v * 1.02); let r = -2.2, at; for (let i = 0; i < 60; i++) { at = [W0[0] - px * Math.cos(r) - py * Math.sin(r), W0[1] - px * Math.sin(r) + py * Math.cos(r)]; const sh = Figure.spine(p.waist, p.neck, p.bulge).pt(Girl.D.shF), [E, W] = Figure.ik(sh, at, 216 * p.armK, 204 * p.armK, -1), f = Math.atan2(W[1] - E[1], W[0] - E[0]), d = f - 0.42 - r; r += 0.35 * Math.atan2(Math.sin(d), Math.cos(d)); } return { at, rot: r, abs: 1 }; }

    // what C4 adds to Tin (its units): the burner in place of the stub, the flame turned down, and the wheel on the foot
    const PANES = [[[-21, 51, 1], [1.6, 57, 1], [1.6, 103, 1], [-20.4, 97, 1]], [[6.6, 57, 1], [25, 51, 1], [24, 97, 1], [6.4, 103, 1]]], LOW = { 18: 1.3, 19: 1.9 };
    function low(c, n, br = 1) {
        const lit = clamp(flame(n)), k = LOW[n] ?? 0.8, brass = (a, b) => P.mix(a, b, lit), px = Math.hypot(c.getTransform().a, c.getTransform().b);
        c.save(); const cl = new Path2D(); for (const q of PANES) cl.addPath(P.shape(q)); c.clip(cl);
        if (lit < 0.7) { glow(c, -1.4, 80, 24 * k, '#ff9a3c', 0.62 * br); glow(c, -1.4, 80, 10 * k, '#ffd08a', 0.6 * br); }
        P.form(c, [[-9, 103, 1], [-8, 93], [-5.4, 89, 1], [2.8, 89, 1], [5.6, 93], [6.6, 103, 1]], { fill: brass('#6a4a1e', '#a8691f'), grain: 0.1, layers: [{ edge: [4, 0], blur: 2, color: brass('#33230f', '#6a3c12'), a: 0.8 }, { edge: [0, 3], blur: 1.4, color: brass('#c98a35', '#ffd78a'), a: 0.9 }, { edge: [-0.8, -0.4], blur: 0.3, color: '#ffe0a0', a: 0.7 }] });
        P.form(c, [[-3.6, 90, 1], [-3.4, 85.4, 1], [0.8, 85.2, 1], [1, 90, 1]], { fill: brass('#8a6428', '#c98a35'), grain: 0, layers: [{ edge: [-0.8, -0.6], blur: 0.3, color: '#ffe0a0', a: 0.8 }] });
        if (lit < 0.7) { c.save(); c.translate(-1.3, 85.6); c.scale(0.8 + 0.2 * k, k); P.form(c, [[0.2, -9.4, 1], [2, -5.2], [2.3, -2.2], [0, 0.6], [-2.3, -2.2], [-1.8, -5.2]], { fill: '#ff9e2e', grain: 0, layers: [{ mass: [[0.1, -6.4], [1.2, -3.2], [0, -0.6], [-1.2, -3.2]], blur: 0.5, color: '#fff0b8' }] }); c.restore(); }
        c.restore();
        // the one touch of it on the tin: the edge of the middle post
        if (lit < 0.7) P.line(c, [[2.2, 74], [2.1, 82], [2, 92]], 0.9, '#ffb65a', 0.75 * br * (1 - lit), 0.5, 0.5);
        wheel(c, turnOf(n), lit, px);
    }
    // the little brass wheel on the corner of the foot: milled, with a slot across its face, so that one sees it go round
    function wheel(c, a, lit) {
        const [x, y] = WHEEL, up = P.mix('#8a6a34', '#d9962f', lit), E = (r, w = 0) => Array.from({ length: 12 }, (_, i) => [x + w + 0.86 * r * Math.cos(i / 12 * 6.2832), y + r * Math.sin(i / 12 * 6.2832)]);
        P.form(c, [[x - 9, y - 2.4, 1], [x, y - 2.4, 1], [x, y + 2.6, 1], [x - 9, y + 2.6, 1]], { fill: '#4a3517', grain: 0.1, layers: [{ edge: [0, -1.4], blur: 0.5, color: up, a: 0.8 }] });
        P.form(c, E(9, -2.2), { fill: '#3a2810', grain: 0.1, layers: [{ edge: [2, -1], blur: 1, color: up, a: 0.5 }] });
        P.form(c, E(9), { fill: P.mix('#7c5a28', '#a8691f', lit), grain: 0.14, dot: 0.5, layers: [{ edge: [-4, -3], blur: 2.4, color: '#3a2810', a: 0.7 }, { edge: [3, 3], blur: 2, color: up, a: 0.9 }, { edge: [0.9, 0.8], blur: 0.3, color: '#ffe6a8', a: 0.9 }] });
        for (let i = 0; i < 16; i++) { const q = -a + i / 16 * 6.2832, u = [0.86 * Math.cos(q), Math.sin(q)]; P.line(c, [[x + u[0] * 6.7, y + u[1] * 6.7], [x + u[0] * 9.1, y + u[1] * 9.1]], 1.15, '#2a1b0a', 0.85, 0.5, 0.5); }
        P.form(c, E(4.6), { fill: P.mix('#a07838', '#e0a040', lit), grain: 0, layers: [{ edge: [-1.4, -1], blur: 0.8, color: '#5a3f1a', a: 0.7 }, { edge: [0.7, 0.6], blur: 0.3, color: '#fff0c0', a: 0.8 }] });
        const s = [0.86 * Math.cos(-a - 0.9), Math.sin(-a - 0.9)]; P.line(c, [[x - s[0] * 3.4, y - s[1] * 3.4], [x + s[0] * 3.4, y + s[1] * 3.4]], 1.5, '#2a1b0a', 0.95, 0.5, 0.5);
    }

    // the lantern in her fist: in front of the wrist and the sleeve, behind the fingers that hold the ring
    const FINGERS = [[56, -50, 1], [82, -46], [102, -30], [110, -6], [106, 20], [90, 38], [58, 46, 1], [50, 24], [47, 0], [49, -26]];
    function tin(c, n, p) {
        const { at, a, mid } = p.fist, C = Math.cos(a) * 1.02, Q = Math.sin(a) * 1.02, F = FINGERS.map(([x, y, k]) => [at[0] + x * C + y * Q, at[1] + x * Q - y * C, k]), T = p.farOver ? Figure.MITT[p.far.kind].thumb.map(([x, y, k]) => { const c1 = Math.cos(p.far.rot) * 1.02, s1 = Math.sin(p.far.rot) * 1.02; return [p.far.at[0] + x * c1 + y * s1, p.far.at[1] + x * s1 - y * c1, k]; }) : null, out = new Path2D(), body = () => { c.translate(...mid); c.rotate(swing(n)); c.scale(LS / U, LS / U); c.translate(-1, -2); };
        c.save(); c.scale(0.575, 0.575); out.rect(-1500, -2200, 3000, 2600); out.addPath(P.shape(F)); if (T) out.addPath(P.shape(T)); c.clip(out, 'evenodd');                      // her fingers over the ring, her thumb over the wheel
        // it darkens the sleeve behind it, until it is lit
        c.save(); body(); c.globalCompositeOperation = 'source-atop'; c.filter = `blur(${5 * Math.hypot(c.getTransform().a, c.getTransform().b)}px)`; c.globalAlpha = 0.6 * (1 - 0.75 * clamp(flame(n))); c.fillStyle = '#1a0d10'; c.fill(P.shape([[-24, 16], [28, 16], [38, 60], [36, 124], [-24, 124]])); c.restore();
        c.save(); body(); Tin.draw(c, clamp(flame(n)), 1 + (flame(n) - 1) * 0.6); low(c, n); c.restore();
        if (T) { c.globalCompositeOperation = 'source-atop'; c.filter = `blur(${5 * Math.hypot(c.getTransform().a, c.getTransform().b)}px)`; c.globalAlpha = 0.6; c.fillStyle = '#1a0d10'; c.fill(P.shape(T.map(([x, y, k]) => [x - 5, y + 9, k]))); }
        c.restore();
        c.save(); c.scale(0.575, 0.575); P.line(c, [F[9], F[8], F[7], F[6]].map(([x, y]) => [x, y]), 3.4, '#2e2026', 0.75, 0.5, 0.2); c.restore();
    }

    // who sits with his back to us, at the right of the table: at the ring of the tin he looks round, into the candles
    function turned(g, env, k) {
        if (k <= 0) return;
        g.save(); g.globalAlpha *= k;
        Film.plate(g, env, 'c4-turned', (c) => {
            const s = 1.2, p = (a, b, q) => [1226 + a * s, 600 + b * s, q], f = (pts, col) => { c.fillStyle = col; c.fill(P.shape(pts)); };
            c.filter = `blur(${15 * env.k}px)`; const o = document.createElement('canvas'); o.width = 400; o.height = 400; const q = o.getContext('2d'), G = c; q.translate(-1040, -430);
            const h = (pts, col) => { q.fillStyle = col; q.fill(P.shape(pts)); };
            h([p(-60, 10, 1), p(-54, -40), p(-22, -72), p(28, -70), p(58, -26), p(52, 34, 1), p(20, 60), p(-22, 64)], '#2a1109');
            h([p(-52, -26, 1), p(-20, -34), p(2, -10), p(6, 26), p(-10, 56), p(-32, 60), p(-50, 34), p(-60, 8)], '#d88c54'); h([p(-52, -26, 1), p(-36, -30), p(-38, 10), p(-30, 56), p(-48, 38), p(-62, 8)], '#ffcf92');
            G.drawImage(o, 1040, 430); c.filter = 'none';
        }, { box: [1040, 430, 400, 400], res: 0.5 });
        g.restore();
    }

    root.Shots.C4 = (g, t, env) => {
        const V = Village, n = Math.max(0, Math.min(35, Math.round((Film.twos(t) - 39) * 12))), z = 1 + 0.045 * (t - 39) / 3, zoom = (k, fn) => { g.save(); g.translate(830, 520); g.scale(k, k); g.translate(-830, -520); fn(); g.restore(); };
        const lit = flame(n), fl = Film.flick(t, 2), [fx, fy] = fist(n), lamp = n < 15 ? RING : [fx, fy];
        g.fillStyle = '#1e0e0a'; g.fillRect(0, 0, 1600, 900);
        zoom(1 + (z - 1) * 0.6, () => { Film.plate(g, env, 'c4-back', (c) => V.doorwayBack(c)); turned(g, env, clamp((n - 15) / 3)); V.doorwayLife(g, t); });
        zoom(z, () => {
            Film.plate(g, env, 'c4-frame', (c) => V.doorway(c), { res: 1.045 }); V.nail(g);
            if (lit) { g.save(); g.translate(...lamp); g.scale(LS / 2, LS / 2); Tin.light(g, 0.85 * lit * fl); g.restore(); }
            if (n < 15) {
                const sw = 0.012 * Math.sin(Film.twos(t) * 2.6), br = 0.9 + 0.1 * Math.sin(Film.twos(t) * 9.7) * Math.sin(Film.twos(t) * 4.1);
                glow(g, RING[0] - 2, RING[1] + 80 * LS, 96, '#c8702c', 0.2 * br); V.lantern(g, 0, { swing: sw });
                g.save(); g.translate(V.NAIL[0] - 4, V.NAIL[1] - 5); g.rotate(sw); g.scale(LS, LS); g.translate(-1, -2); low(g, n, br); g.restore();
            }
            const p = pose(n);
            Film.hold(g, env, 'c4-girl@' + n, [250, -20, 1400, 960], (c) => { c.translate(X + goX(n), Y); c.scale(S, S); Girl.pose(c, p, 'lit'); if (p.fist.took) tin(c, n, p); }, 1.045 / z);
            if (lit) { const y = lamp[1] + 80 * LS; glow(g, lamp[0], y, 330, '#ff9a3c', 0.2 * lit * fl); glow(g, lamp[0], y, 120, '#ffd890', 0.34 * lit * fl); }
        });
        Film.snow(g, t, env, { n: 70, near: 4, wind: 0.55, fall: 0.8, seed: 'sill', avoid: [[830, 500, 330, 420]], warm: [[lamp[0], lamp[1] + 190, lit ? 420 : 1], [1500, 200, 700]] });
    };
})(window);
