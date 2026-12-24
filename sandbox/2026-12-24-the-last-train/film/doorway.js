// C4 · 39–42 s · the girl in her doorway, close. Set: set/village.js (doorway…). She: cast/girl.js.
//
// EXPOSURE (drawing n = 12 a second; film second = 39 + n / 12)
//   n  0  39.00  chin up, mouth shut: the lamp, high on the right. She is measuring whoever carries it.
//   n  2  39.17  a blink, and the eyes climb from the lamp to the face above it
//   n  6  39.50  the eyes leave the face and go past it, far right: it is dark over there. What is there?
//   n  7–9       the chin comes down after the eyes, the head goes a little further round
//   n 11  39.92  she understands: brows, a breath in (the milk tooth). Her hand has already left.
//   n 13         the mitten comes in from below, open
//   n 14  40.17  the eyes go to her lantern (left); the head has not moved yet
//   n 15  40.25  the mitten closes on the bail                                         · tin on iron
//   n 16  40.33  off the nail; the head goes round, eyes shut, by the bottom of an arc
//   n 17  40.42  she has it in front of her, lifted a finger more than it needs: the anticipation
//   n 18  40.50  one shake, down: it LIGHTS (it only lights if you shake it); she flinches, eyes shut   · spark
//   n 19–22      the flame grows, goes too far (21), comes back; the light climbs chin → cheeks → lids → fringe
//   n 23  40.92  the eyes go back to the keeper, the head has not moved yet
//   n 24–26      the head goes round again
//   n 27  41.25  chin forward: decided. n 29–30 «well?» (brows, the tooth)
//   n 32  41.67  she gathers herself: a hand's breadth back
//   n 33–35      and goes, to the right, lantern after her. Cut on the move (D1).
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
    // the middle of her fist, in the picture (it carries the lantern's ring)
    const fist = (n) => track(n, [[11, [600, 1040]], [12, [575, 930]], [13, [510, 560]], [14, [432, 276]], [15, RING], [16, [406, 230]], [17, [HELD[0] - 4, HELD[1] - 34]], [18, [HELD[0] + 2, HELD[1] + 24]], [19, [HELD[0], HELD[1] - 8]], [20, HELD], [31, [HELD[0] + 2, HELD[1] + 4]], [32, [HELD[0] - 10, HELD[1] + 14]], [33, [HELD[0] + 26, HELD[1] + 6]], [34, [HELD[0] + 138, HELD[1] - 4]], [35, [HELD[0] + 340, HELD[1] + 6]]]);
    const swing = (n) => step(n, [[0, 0], [15, 0.02], [16, 0.1], [17, -0.09], [18, 0.05], [19, -0.05], [20, 0.03], [21, -0.015], [22, 0], [32, -0.03], [33, 0.07], [34, 0.15], [35, 0.2]]);
    const goX = (n) => track(n, [[31, 0], [32, -10], [33, 24], [34, 92], [35, 196]]);

    function pose(n) {
        const lit = clamp(flame(n)), x = goX(n), [fx, fy] = fist(n), a = track(n, [[12, 4.4], [13, 4.25], [15, 3.75], [16, 4.05], [17, 4.45], [32, 4.45], [35, 4.75]]);
        const mid = [(fx - X - x) / U, (fy - Y) / U], at = [mid[0] - 74 * Math.cos(a), mid[1] - 74 * Math.sin(a)], took = n >= 15;   // (the lantern itself: tin(), in front of her forearm)
        const breath = 1.6 * Math.sin(n * 0.5), lean = track(n, [[5, 0], [9, 9], [11, 5], [12, -3], [15, -24], [17, -16], [23, -14], [27, 10], [31, 13], [32, -6], [33, 30], [34, 66], [35, 98]]), rise = track(n, [[10, 0], [12, -9], [15, -16], [17, 0], [18, 6], [20, 0], [27, -4], [30, -7], [32, 8], [33, 4], [35, 0]]);
        const turn = step(n, [[0, 1], [8, 1.1], [9, 1.16], [13, 1.1], [15, 0.74], [16, -0.72], [17, -0.94], [18, -1], [24, -0.72], [25, 0.74], [26, 1], [27, 1.06]]);
        return {
            fist: { at, a, mid, took }, child: true, t: n / 12, armK: n >= 13 && n < 17 ? 1.27 : 1, room: true, waist: [-12 + lean * 0.3, -540], neck: [30 + lean, -816 + rise + breath], bulge: 5,
            near: { at, s: -1, kind: n < 12 || took ? 'fist' : 'flat', fy: -1, rot: a, abs: 1, burn: n >= 18 },
            far: { at: [98, -444], s: 1, kind: 'fist' }, glow: n === 18 ? 0.55 : clamp(flame(n) * 0.95), glowAt: [mid[0], mid[1] + 84 * LS / U],
            L: Figure.light({ to: [0.8, -0.6], w: track(n, [[17, 1], [21, 0.62], [23, 0.62], [27, 0.8]]) }),
            head: {
                turn, up: track(n, [[0, 0.82], [6, 0.84], [9, 0.34], [11, 0.28], [12, 0.42], [14, 0.34], [16, 0], [17, 0.02], [18, -0.06], [20, 0.04], [23, 0.06], [25, 0.1], [27, 0.86], [29, 0.72], [30, 0.84], [31, 0.74], [32, 0.58], [35, 0.5]]),
                rot: track(n, [[0, -0.05], [9, 0.01], [12, -0.03], [14, -0.02], [16, 0.04], [17, 0.02], [18, 0.06], [19, 0.02], [24, 0.03], [27, 0.02], [30, -0.03], [32, -0.06], [33, 0.03], [35, 0.09]]),
                look: step(n, [[0, [2.3, -1.5]], [2, [2.1, -2.2]], [3, [1.8, -2.7]], [6, [3, -0.5]], [8, [3, -0.1]], [14, [-4.6, -1.5]], [16, [1.6, 0.4]], [17, [2.1, 1.1]], [20, [2.2, 0.9]], [23, [-4.2, -1.8]], [24, [-1, -1]], [25, [2.2, -1.4]], [26, [2, -2.2]], [33, [2.6, -0.8]]]),
                blink: step(n, [[0, 0], [2, 0.95], [3, 0.3], [4, 0], [16, 1], [17, 0.1], [18, 0.95], [19, 0.35], [20, 0], [24, 1], [25, 0.3], [26, 0], [32, 0.06], [33, 0]]),
                brow: track(n, [[0, 0], [6, -1], [8, 1], [10, 1], [12, -7], [14, -5], [16, 1], [18, 2], [20, -4], [23, -2], [25, 1], [27, 2], [28, 2], [29, -4], [30, -5], [32, 2]]),
                knit: track(n, [[0, 0.35], [6, 0.35], [9, 0.6], [10, 0.6], [12, -0.75], [14, -0.4], [16, 0.4], [19, 0.1], [23, 0.1], [27, 0.85], [28, 0.85], [30, 0.2], [32, 0.85]]),
                wide: track(n, [[0, 0], [6, 0.35], [10, 0.35], [12, 1], [14, 0.7], [16, 0], [20, 0.6], [23, 0.2], [27, 0], [29, 0.4], [31, 0.1]]),
                mouth: step(n, [[0, 'shut'], [11, 'o'], [14, 'shut'], [29, 'o'], [31, 'shut']]), near: track(n, [[23, 1], [27, 0.35]]), climb: step(n, [[0, 0], [18, 0.12], [19, 0.36], [20, 0.68], [21, 1]]),
                tail: step(n, [[0, 0], [8, -0.12], [9, 0.08], [10, 0], [15, 0.25], [16, 0.5], [17, 0.62], [18, -0.35], [19, 0.18], [20, -0.08], [21, 0], [24, 0.4], [25, -0.45], [26, -0.6], [27, 0.3], [28, -0.14], [29, 0], [32, -0.2], [33, 0.35], [34, 0.6], [35, 0.7]]), wind: track(n, [[31, 0.12], [35, 0.8]]),
            },
        };
    }

    // the lantern in her fist: in front of the wrist and the sleeve, behind the fingers that hold the ring
    const FINGERS = [[56, -50, 1], [82, -46], [102, -30], [110, -6], [106, 20], [90, 38], [58, 46, 1], [50, 24], [47, 0], [49, -26]];
    function tin(c, n, p) {
        const { at, a, mid } = p.fist, C = Math.cos(a) * 1.02, Q = Math.sin(a) * 1.02, F = FINGERS.map(([x, y, k]) => [at[0] + x * C + y * Q, at[1] + x * Q - y * C, k]), out = new Path2D(), body = () => { c.translate(...mid); c.rotate(swing(n)); c.scale(LS / U, LS / U); c.translate(-1, -2); };
        c.save(); c.scale(0.575, 0.575); out.rect(-1500, -2200, 3000, 2600); out.addPath(P.shape(F)); c.clip(out, 'evenodd');
        // it darkens the sleeve behind it, until it is lit
        c.save(); body(); c.globalCompositeOperation = 'source-atop'; c.filter = `blur(${5 * Math.hypot(c.getTransform().a, c.getTransform().b)}px)`; c.globalAlpha = 0.6 * (1 - 0.75 * clamp(flame(n))); c.fillStyle = '#1a0d10'; c.fill(P.shape([[-24, 16], [28, 16], [38, 60], [36, 124], [-24, 124]])); c.restore();
        body(); Tin.draw(c, clamp(flame(n)), 1 + (flame(n) - 1) * 0.6); c.restore();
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
            if (n < 15) V.lantern(g, 0, { swing: 0.012 * Math.sin(Film.twos(t) * 2.6) });
            const p = pose(n);
            Film.hold(g, env, 'c4-girl@' + n, [250, -20, 1400, 960], (c) => { c.translate(X + goX(n), Y); c.scale(S, S); Girl.pose(c, p, 'lit'); if (p.fist.took) tin(c, n, p); }, 1.045 / z);
            if (n === 18) spark(g, lamp);
            if (lit) { const y = lamp[1] + 80 * LS; glow(g, lamp[0], y, 330, '#ff9a3c', 0.2 * lit * fl); glow(g, lamp[0], y, 120, '#ffd890', 0.34 * lit * fl); }
        });
        Film.snow(g, t, env, { n: 70, near: 4, wind: 0.55, fall: 0.8, seed: 'sill', avoid: [[830, 500, 330, 420]], warm: [[lamp[0], lamp[1] + 190, lit ? 420 : 1], [1500, 200, 700]] });
    };
    // the one drawing of the spark: short strokes out of the wick
    function spark(g, [x, y]) { const c = [x + 1, y + 78 * LS], r = Motion.rng('spark'); glow(g, c[0], c[1], 210, '#ff9a34', 0.75); glow(g, c[0], c[1], 74, '#fff0bc', 1); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + 0.4 * r(), l = 26 + 46 * r(), d = [Math.cos(a), Math.sin(a) * 0.9]; P.line(g, [[c[0] + d[0] * 13, c[1] + d[1] * 13], [c[0] + d[0] * (13 + l * 0.5), c[1] + d[1] * (13 + l * 0.5) + 1], [c[0] + d[0] * (13 + l), c[1] + d[1] * (13 + l) + 4]], 5.4, i % 3 ? '#fff0c0' : '#ffb44e', 1, 0.3, 0.05); } }
})(window);
