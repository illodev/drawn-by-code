// The animatic's kit: the film as a storyboard reel, shot by shot. Global: Board.
// Needs Cel (its path helpers only), Stage, Song, Seg.
//
// Manner: graphite line on storyboard paper, three flat tones, and the few colours the story
// turns on (the green of her light, the orange of his headphones, her auburn hair and tawny
// eyes, the magenta the aurora adds). Every board is drawn in the film's own frame
// (1440 × 1080), so a board's staging is its shot's staging.
//
// Figures are rough but jointed: bones of fixed length set by angles, so a limb is short only
// when a pose says it points at the camera (k), an elbow only bends forwards and a knee only
// backwards. Hands are mitts here on purpose: every grip is drawn for real on the hand check
// sheet (skill «hands») before its shot is.
//
//   Board.seg(name, [[barFrom, barTo, 'Shot name', (g, t, env, s) => {…}], …])
//       registers Seg[name]; a time is a bar, [bar, beat] or { s: seconds } (where the song has
//       no beat); s = { u (0…1), a, b, dt (seconds into the shot) }
//   Board.fig(g, who, pose)     'riku' | 'akane' | 'extra'; see fig() for the pose; Board.reach
//                               gives the arm's angles for a hand on a point, Board.stride a walk or a run
//   Board.shape / stroke / rect / disc / text / wash / arrow / ticks, Board.cloud, Board.gull,
//   Board.sky / dusk / tone, Board.cam (a camera on the board), Board.postcard (a painted still), Board.C
//   Board.film()                every registered segment in order, the shots numbered through the
//                               film: { segAt(t), shotAt(t), list } (scene.js and the dev scenes)
//   Board.label(ctx, t, env, shot)   the burnt-in label (the scene's post calls it last)
// Places and props more than one stretch needs are in places.js (Place).
const Board = (() => {
    const { W, H, clamp, ease } = Stage;
    const C = {
        paper: '#ece6d8', pencil: '#3a3944', white: '#faf7ee', t1: '#d8d1c2', t2: '#aaa398', t3: '#5c5963', night: '#33324a',
        skin: '#f7f1e5', hairR: '#444250', hairA: '#b8806a', dress: '#f4f7f0',
        green: '#5fd8a4', orange: '#ee8a3e', magenta: '#e58fc6', tawny: '#d99a3c', red: '#e0564a',
    };
    const add = (p, d, k = 1) => [p[0] + d[0] * k, p[1] + d[1] * k];
    const lerp = (a, b, u) => a + (b - a) * u;

    // --- drawing -----------------------------------------------------------------------------
    // spec: [x, y] smooth / [x, y, 1] corner (the cel kit's). o: fill, line (false: none), w, closed
    function shape(g, spec, o = {}) {
        const closed = o.closed ?? true;
        Cel.trace(g, Cel.path(spec, closed), closed);
        if (o.fill) { g.fillStyle = o.fill; g.fill(); }
        if (o.line !== false) {
            g.strokeStyle = o.line ?? C.pencil;
            g.lineWidth = o.w ?? 3;
            g.lineJoin = g.lineCap = 'round';
            g.stroke();
        }
    }
    const stroke = (g, spec, o = {}) => shape(g, spec, { closed: false, ...o });
    const rect = (g, x, y, w, h, o = {}) => shape(g, [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]], o);
    const disc = (g, x, y, rx, ry = rx, o = {}) => shape(g, Cel.ellipse(x, y, rx, ry, o.rot ?? 0, 14), o);
    const paper = (g, color = C.paper) => { g.fillStyle = color; g.fillRect(-200, -200, W + 400, H + 400); };
    // Lettering. The scene loads 'Hand' and 'Anton' (fonts/); Japanese falls back to the system's
    // gothic, which is enough for an animatic (the film's own lettering comes with the final).
    const FONT = { hand: '"Hand", "IPAGothic", sans-serif', title: '"Anton", "IPAGothic", sans-serif', jp: '"IPAGothic", sans-serif', mono: 'monospace' };
    /** Text. o: fill, font ('hand' | 'title' | 'jp' | 'mono'), align, rot, line (an outline's colour), w, vertical (one character under another). */
    function text(g, str, x, y, size, o = {}) {
        g.save();
        g.translate(x, y);
        if (o.rot) g.rotate(o.rot);
        g.font = `${size}px ${FONT[o.font ?? 'hand']}`;
        g.textAlign = o.align ?? 'center';
        g.textBaseline = 'middle';
        g.lineJoin = 'round';
        const put = (s, yy) => {
            if (o.line) { g.strokeStyle = o.line; g.lineWidth = o.w ?? size * 0.14; g.strokeText(s, 0, yy); }
            g.fillStyle = o.fill ?? C.pencil;
            g.fillText(s, 0, yy);
        };
        if (o.vertical) [...str].forEach((ch, i) => put(ch, i * size * 1.05));
        else put(str, 0);
        g.restore();
    }
    /** A flat wash over everything drawn so far: night (multiply, the default), a flash ('screen'), a fade ('source-over'). */
    function wash(g, color, a, mode = 'multiply') {
        if (a <= 0) return;
        g.save();
        g.globalAlpha = Math.min(1, a);
        g.globalCompositeOperation = mode;
        g.fillStyle = color;
        g.fillRect(-2000, -2000, W + 4000, H + 4000);
        g.restore();
    }
    /** A storyboard arrow (a camera move, a direction of travel). */
    function arrow(g, a, b, o = {}) {
        const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1, u = [d[0] / l, d[1] / l], n = [-u[1], u[0]], s = o.s ?? 26;
        stroke(g, [a, b], { line: o.line ?? C.t3, w: o.w ?? 5 });
        stroke(g, [[b[0] - u[0] * s + n[0] * s * 0.5, b[1] - u[1] * s + n[1] * s * 0.5, 1], [b[0], b[1], 1], [b[0] - u[0] * s - n[0] * s * 0.5, b[1] - u[1] * s - n[1] * s * 0.5, 1]], { line: o.line ?? C.t3, w: o.w ?? 5 });
    }
    /** A colour between two: tone('#rrggbb', '#rrggbb', 0…1). */
    function tone(a, b, u) {
        const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), x = h(a), y = h(b);
        return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * clamp(u)).toString(16).padStart(2, '0')).join('');
    }
    /** The sky as the evening goes: pastel bands from the top of the frame to y1. k: 0 dusk … 1 night. */
    const DUSK = ['#aab1d2', '#cfc3dc', '#f1d4cb', '#f8e8d3'];
    function dusk(g, k = 0, y1 = H) {
        DUSK.forEach((c, i) => {
            const y = i ? y1 * [0, 0.34, 0.62, 0.84][i] : -2000;
            g.fillStyle = tone(c, C.night, k * (1 - 0.12 * i));
            g.fillRect(-2000, y, W + 4000, y1 - y + 1);
        });
    }
    /** Impact ticks round a point: n short strokes from radius r outwards, the first at angle a0. */
    function ticks(g, x, y, r, n = 5, a0 = 0, o = {}) {
        for (let i = 0; i < n; i++) {
            const a = a0 + i * 2 * Math.PI / n;
            stroke(g, [[x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(a) * r * 1.7, y + Math.sin(a) * r * 1.7]], { w: o.w ?? 4, line: o.line });
        }
    }
    /** The board under a camera: a zoom z about (cx, cy), then a slide of (dx, dy). */
    const cam = (g, z, cx, cy, fn, dx = 0, dy = 0) => Stage.camera(g, z, cx, cy, dx, dy, fn);
    /** A painted still (the «postcards» the band's stops freeze on): fn draws the whole frame; it is shown as a card with a white border lying on the board. */
    function postcard(g, fn, o = {}) {
        const m = o.margin ?? 84, k = (W - 2 * m) / W, y0 = (H - 50 - H * k) / 2;
        paper(g, C.t2);
        g.save();
        g.translate(W / 2, H / 2);
        g.rotate(o.rot ?? -0.014);
        g.translate(-W / 2, -H / 2);
        rect(g, m - 24, y0 - 24, W * k + 48, H * k + 48, { fill: C.white, w: 3 });
        g.save();
        g.beginPath();
        g.rect(m, y0, W * k, H * k);
        g.clip();
        g.translate(m, y0);
        g.scale(k, k);
        fn();
        g.restore();
        rect(g, m, y0, W * k, H * k, { w: 3 });
        g.restore();
    }
    /** A sky: flat bands from top to bottom, [[y, colour], …] (y: where the band starts). */
    function sky(g, bands) {
        bands.forEach(([y, col], i) => { g.fillStyle = col; g.fillRect(-200, y, W + 400, (bands[i + 1]?.[0] ?? H + 200) - y + 1); });
    }
    /** A cloud of round lobes. o: fill, line, lit (0…1: lit from inside in green). */
    function cloud(g, x, y, r, o = {}) {
        const sp = [[-1.5, 0.3, 1], [-1.45, -0.2], [-0.95, -0.55], [-0.5, -0.5], [-0.1, -0.95], [0.5, -0.8], [0.8, -0.35], [1.3, -0.4], [1.55, 0.05], [1.4, 0.3, 1]].map(([a, b, c]) => [x + a * r, y + b * r, c]);
        if (o.lit) { g.globalAlpha = 0.35 * o.lit; disc(g, x, y, r * 2.3, r * 1.5, { fill: C.green, line: false }); g.globalAlpha = 1; }
        shape(g, sp, { fill: o.fill ?? C.white, line: o.line, w: o.w });
        if (o.lit) { g.globalAlpha = 0.5 * o.lit; shape(g, sp, { fill: C.green, line: false }); g.globalAlpha = 1; }
    }
    /** A gull seen from the side or from below. flap −1 (wings down) … 1 (up); dir ±1; o.cry: ticks at its beak. */
    function gull(g, x, y, s, flap = 0, dir = 1, o = {}) {
        const wy = -flap * 0.55, P = (a, b, c) => [x + a * s * dir, y + b * s, c];
        shape(g, [P(-0.2, 0, 1), P(-0.75, wy * 0.8 - 0.25), P(-1.5, wy - 0.05, 1), P(-0.8, wy * 0.5 + 0.02), P(-0.15, 0.16, 1)], { fill: C.white, w: o.w ?? 2.5 });
        shape(g, [P(0.1, 0, 1), P(0.6, wy * 0.8 - 0.3), P(1.35, wy - 0.12, 1), P(0.7, wy * 0.5), P(0.1, 0.16, 1)], { fill: C.white, w: o.w ?? 2.5 });
        shape(g, [P(-0.55, 0.06, 1), P(-0.2, -0.1), P(0.3, -0.1), P(0.52, 0.0), P(0.74, 0.04, 1), P(0.5, 0.1), P(0.2, 0.2), P(-0.2, 0.18)], { fill: C.white, w: o.w ?? 2.5 });
        if (o.cry) for (const a of [-0.5, 0, 0.5]) stroke(g, [P(0.9, 0.04 + a * 0.12), P(1.15, 0.04 + a * 0.4)], { w: 2 });
    }

    // --- the figures -------------------------------------------------------------------------
    // Bone lengths in heads. Standing, the hips are STAND heads above the ground.
    const L = { torso: 2.05, neck: 0.2, arm: 1.12, fore: 1.0, hand: 0.42, thigh: 1.62, shin: 1.62 };
    const STAND = 3.36;
    // a limb's segment: a soft-ended tube from a to b
    function tube(g, a, b, wa, wb, fill) {
        const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1, u = [d[0] / l, d[1] / l], n = [-u[1], u[0]];
        shape(g, [add(a, n, wa / 2), add(b, n, wb / 2), add(b, u, wb * 0.45), add(b, n, -wb / 2), add(a, n, -wa / 2), add(a, u, -wa * 0.4)], { fill });
    }
    // heads, in head-heights from the head's centre; x is the way the face looks
    const FACE = {
        side: [[-0.42, -0.08], [-0.3, -0.4], [0, -0.5], [0.3, -0.4], [0.44, -0.1], [0.45, 0.1], [0.51, 0.2, 1], [0.44, 0.25], [0.4, 0.38], [0.24, 0.52, 1], [-0.02, 0.44], [-0.3, 0.32]],
        front: [[-0.45, -0.1], [-0.32, -0.42], [0, -0.52], [0.32, -0.42], [0.45, -0.1], [0.43, 0.16], [0.27, 0.42], [0, 0.54, 1], [-0.27, 0.42], [-0.43, 0.16]],
    };
    const HAIR = {
        riku: {
            side: [[0.42, -0.16], [0.52, -0.38, 1], [0.3, -0.44], [0.34, -0.68, 1], [0.08, -0.56], [0.0, -0.78, 1], [-0.2, -0.56], [-0.4, -0.68, 1], [-0.46, -0.4], [-0.64, -0.34, 1], [-0.5, -0.12], [-0.62, 0.1, 1],
                [-0.44, 0.14], [-0.4, 0.32, 1], [-0.26, 0.12], [-0.1, -0.05], [0.1, -0.2, 1], [0.2, -0.0, 1], [0.28, -0.2], [0.37, -0.04, 1]],
            front: [[-0.5, 0.08], [-0.56, -0.2], [-0.68, -0.36, 1], [-0.44, -0.42], [-0.42, -0.68, 1], [-0.2, -0.58], [-0.06, -0.82, 1], [0.1, -0.6], [0.34, -0.74, 1], [0.4, -0.46], [0.68, -0.4, 1], [0.54, -0.2], [0.5, 0.08],
                [0.42, -0.12], [0.3, 0.05, 1], [0.2, -0.18], [0.06, 0.03, 1], [-0.06, -0.18], [-0.2, 0.05, 1], [-0.3, -0.16], [-0.42, 0.02, 1]],
            back: [[-0.5, 0.2], [-0.56, -0.2], [-0.68, -0.36, 1], [-0.44, -0.42], [-0.42, -0.68, 1], [-0.2, -0.58], [-0.06, -0.82, 1], [0.1, -0.6], [0.34, -0.74, 1], [0.4, -0.46], [0.68, -0.4, 1], [0.54, -0.2], [0.5, 0.2],
                [0.36, 0.42, 1], [0.2, 0.3], [0.06, 0.48, 1], [-0.1, 0.3], [-0.3, 0.44, 1], [-0.4, 0.26]],
        },
        akane: {
            side: [[0.46, -0.02], [0.49, -0.3], [0.3, -0.53], [0, -0.61], [-0.34, -0.5], [-0.53, -0.2], [-0.55, 0.2], [-0.46, 0.5], [-0.3, 0.3], [-0.16, 0.0], [0.0, -0.14], [0.1, 0.07, 1], [0.18, -0.14], [0.26, 0.09, 1],
                [0.34, -0.12], [0.4, 0.07, 1]],
            front: [[-0.52, 0.3], [-0.57, -0.2], [-0.36, -0.53], [0, -0.63], [0.36, -0.53], [0.57, -0.2], [0.52, 0.3], [0.44, 0.0], [0.36, -0.12], [0.3, 0.09, 1], [0.2, -0.12], [0.1, 0.11, 1], [0, -0.12], [-0.1, 0.11, 1],
                [-0.2, -0.12], [-0.3, 0.09, 1], [-0.36, -0.12], [-0.44, 0.0]],
            back: [[-0.52, 0.5], [-0.57, -0.2], [-0.36, -0.53], [0, -0.63], [0.36, -0.53], [0.57, -0.2], [0.52, 0.5]],
        },
        extra: {
            side: [[0.44, -0.14], [0.4, -0.42], [0.1, -0.58], [-0.3, -0.5], [-0.5, -0.2], [-0.48, 0.2], [-0.3, 0.1], [-0.1, -0.1], [0.2, -0.2]],
            front: [[-0.48, 0.0], [-0.5, -0.3], [-0.2, -0.58], [0.2, -0.58], [0.5, -0.3], [0.48, 0.0], [0.3, -0.2], [0, -0.26], [-0.3, -0.2]],
            back: [[-0.48, 0.3], [-0.5, -0.3], [-0.2, -0.58], [0.2, -0.58], [0.5, -0.3], [0.48, 0.3], [0, 0.4]],
        },
    };
    /**
     * A rough figure. p:
     *   x, y     the middle of the hips; h: one head's height (the figure stands 6.7 h tall;
     *            Board.STAND * h from the hips down to the ground)
     *   face     1: looks to screen-right, −1: to the left (side view; a lean goes that way)
     *   view     'side' (default) | 'front' | 'back'
     *   lean     the torso's angle from upright (radians, + forwards / to screen-right when front)
     *   nod      the head's own tilt (+ down / forwards)
     *   arms     [[upper, fore, k?], [upper, fore, k?]]: angles from hanging straight down, + is
     *            forwards (side view: the near arm first) or outwards (front/back: the
     *            screen-right arm first); k < 1 foreshortens it
     *   legs     [[thigh, shin, k?, toe?], …] the same way (toe: + points the toes down)
     *   eyes     'open' | 'wide' | 'half' | 'shut'; gaze [x, y] (−1…1); mouth 'soft' | 'open' |
     *            'smile' | 'gasp'; brow 0 | 'up' | 'worry'; blush, sweat (0…1)
     *   hair     akane: how far her long hair streams out behind (0 hangs … 1.5); skirt: its sway
     *   phones   the orange headphones: 'neck' | 'ears' | 'none' (riku: 'neck' by default; anyone
     *            else: 'none'); walkman: riku's, on his belt (default true)
     *   crop     only the head and shoulders are wanted (a close-up): skips the legs
     * Returns its joints { hip, sh, head, hands: [w0, w1], feet: [a0, a1], elbows, knees }.
     */
    function fig(g, who, p) {
        const h = p.h, f = p.face ?? 1, view = p.view ?? 'side', wide = view !== 'side';
        const lean = p.lean ?? 0, up = [(wide ? 1 : f) * Math.sin(lean), -Math.cos(lean)], n = [-up[1], up[0]];
        const hip = [p.x, p.y], sh = add(hip, up, L.torso * h);
        const dirOf = (a, sg) => [sg * Math.sin(a), Math.cos(a)];
        const sgn = (i) => (wide ? (i === 0 ? 1 : -1) : f);
        const lat = (i, half) => (wide ? (i === 0 ? 1 : -1) * half : (i === 0 ? -f : f) * half * 0.2);
        const girl = who === 'akane', boy = who === 'riku';
        const cloth = boy ? C.t2 : girl ? C.dress : C.t1, legFill = boy ? C.t1 : girl ? C.skin : C.t2;

        const arms = (p.arms ?? [[0.08, 0.3], [-0.06, 0.1]]).map(([a1, a2r, k = 1], i) => {
            const a2 = wide ? a2r : Math.max(a1, a2r), sg = sgn(i);
            const s0 = add(add(sh, n, lat(i, 0.66 * h)), up, -0.16 * h);
            const e = add(s0, dirOf(a1, sg), L.arm * h * k), w = add(e, dirOf(a2, sg), L.fore * h * k);
            return { s0, e, w, tip: add(w, dirOf(a2, sg), L.hand * h * k), d: dirOf(a2, sg) };
        });
        const legs = (p.legs ?? [[0.04, 0.0], [-0.04, -0.04]]).map(([a1, a2r, k = 1, toe = 0], i) => {
            const a2 = wide ? a2r : Math.min(a1, a2r), sg = sgn(i);
            const h0 = add(hip, n, lat(i, 0.3 * h));
            const kn = add(h0, dirOf(a1, sg), L.thigh * h * k), an = add(kn, dirOf(a2, sg), L.shin * h * k);
            return { h0, kn, an, toe, a2 };
        });
        const drawArm = (i) => {
            const A = arms[i];
            if (girl) disc(g, A.s0[0], A.s0[1] + 0.08 * h, 0.3 * h, 0.3 * h, { fill: C.dress });
            tube(g, A.s0, A.e, 0.3 * h, 0.24 * h, C.skin);
            tube(g, A.e, A.w, 0.24 * h, 0.17 * h, C.skin);
            if (boy || who === 'extra') tube(g, A.s0, add(A.s0, [A.e[0] - A.s0[0], A.e[1] - A.s0[1]], 0.5), 0.36 * h, 0.34 * h, cloth);
            // the hand: a mitt (see the note at the top)
            const d = A.d, m = [-d[1], d[0]];
            shape(g, [add(A.w, m, 0.09 * h), add(add(A.w, d, 0.2 * h), m, 0.14 * h), add(A.w, d, L.hand * h), add(add(A.w, d, 0.2 * h), m, -0.14 * h), add(A.w, m, -0.09 * h)], { fill: C.skin });
        };
        const drawLeg = (i) => {
            const G = legs[i];
            tube(g, G.h0, G.kn, (boy ? 0.5 : 0.44) * h, (boy ? 0.4 : 0.32) * h, legFill);
            tube(g, G.kn, G.an, (boy ? 0.4 : 0.31) * h, (boy ? 0.32 : 0.19) * h, legFill);
            if (wide) return shape(g, [[G.an[0] - 0.2 * h, G.an[1] + 0.16 * h, 1], [G.an[0] - 0.17 * h, G.an[1] - 0.06 * h], [G.an[0] + 0.17 * h, G.an[1] - 0.06 * h], [G.an[0] + 0.2 * h, G.an[1] + 0.16 * h, 1]], { fill: C.white });
            const c = Math.cos(G.toe * f), s = Math.sin(G.toe * f), R = ([x, y, k]) => [G.an[0] + (x * c - y * s) * h * f, G.an[1] + (x * s * f + y * c) * h, k];
            shape(g, [R([-0.2, 0.12, 1]), R([-0.19, -0.1]), R([0.1, -0.12]), R([0.5, 0.0]), R([0.64, 0.1]), R([0.6, 0.14, 1])], { fill: C.white });
        };
        // her long hair, hanging or streaming out behind her
        const longHair = (hc) => {
            const s = p.hair ?? 0;
            if (wide) {
                const sp = [[-0.56, -0.1], [-0.72, 1.0], [-0.66, 2.2], [-0.5, 2.95, 1], [-0.3, 2.5], [-0.1, 3.0, 1], [0.1, 2.5], [0.35, 2.95, 1], [0.6, 2.3], [0.72, 1.0], [0.56, -0.1]];
                return shape(g, sp.map(([a, b, c]) => [hc[0] + (a + s * 0.5 * (b / 3) ** 2) * h, hc[1] + b * h * (1 - 0.12 * s), c]), { fill: C.hairA });
            }
            const d = [-f * Math.sin(s), Math.cos(s)], m = [-f * Math.cos(s), -Math.sin(s)], base = [hc[0] - f * 0.26 * h, hc[1] + 0.05 * h];
            const M = (a, b, c) => [base[0] + (d[0] * a + m[0] * b) * h, base[1] + (d[1] * a + m[1] * b) * h, c];
            shape(g, [M(-0.3, 0.3), M(0.6, 0.48), M(1.6, 0.5), M(2.5, 0.42), M(3.05, 0.3, 1), M(2.6, 0.12), M(2.95, -0.02, 1), M(2.5, -0.14), M(2.7, -0.3, 1), M(1.8, -0.34), M(0.8, -0.3), M(0.1, -0.28)], { fill: C.hairA });
        };
        const hc = add(sh, [(wide ? 1 : f) * Math.sin(lean + (p.nod ?? 0) * 0.6), -Math.cos(lean + (p.nod ?? 0) * 0.6)], (L.neck + 0.5) * h);
        const torso = () => {
            const T = (t, s) => add(add(hip, up, t * L.torso * h), n, s * h), a = wide ? 0.72 : 0.36, c = wide ? 0.66 : 0.4, w = wide ? 0.5 : 0.3, q = wide ? 0.56 : 0.34;
            shape(g, [T(1.03, -a * 0.5), T(0.97, -a), T(0.7, -c), T(0.3, -w), T(0, -q), T(-0.08, 0), T(0, q), T(0.3, w), T(0.7, c), T(0.97, a), T(1.03, a * 0.5)], { fill: cloth });
            if (boy && (p.walkman ?? true) && view !== 'back') rect(g, hip[0] + (wide ? 0.34 : -f * 0.12) * h, hip[1] - 0.3 * h, 0.34 * h, 0.46 * h, { fill: C.t3 });
        };
        const skirt = () => {
            if (!girl) return;
            const sw = (p.skirt ?? 0) * h * (wide ? 1 : -f), half = (wide ? 1.0 : 0.72) * h, T = (t, s) => add(add(hip, up, t * L.torso * h), n, s * h), w = wide ? 0.52 : 0.32;
            shape(g, [T(0.36, -w), [hip[0] - half * 0.8 + sw * 0.4, hip[1] + 0.7 * h], [hip[0] - half + sw, hip[1] + 1.5 * h, 1], [hip[0] + sw, hip[1] + 1.58 * h], [hip[0] + half + sw, hip[1] + 1.5 * h, 1],
                [hip[0] + half * 0.8 + sw * 0.4, hip[1] + 0.7 * h], T(0.36, w)], { fill: C.dress });
        };
        const head = () => {
            tube(g, add(sh, up, -0.05 * h), add(hc, up, 0.3 * h), 0.24 * h, 0.2 * h, C.skin);
            const rot = (wide ? 1 : f) * ((p.nod ?? 0) + lean * 0.3), cr = Math.cos(rot), sr = Math.sin(rot), fx = wide ? 1 : f;
            const M = ([x, y, k]) => { const X = x * fx * h, Y = y * h; return [hc[0] + X * cr - Y * sr, hc[1] + X * sr + Y * cr, k]; };
            const hair = HAIR[who] ?? HAIR.extra, hcol = boy ? C.hairR : girl ? C.hairA : C.t3;
            if (view === 'back') {
                shape(g, FACE.front.map(M), { fill: C.skin });
                shape(g, hair.back.map(M), { fill: hcol });
                if ((p.phones ?? (boy ? 'neck' : 'none')) === 'ears') {
                    stroke(g, [M([-0.52, 0.05]), M([-0.4, -0.55]), M([0, -0.74]), M([0.4, -0.55]), M([0.52, 0.05])], { line: C.orange, w: 0.07 * h });
                    for (const sx of [-1, 1]) disc(g, ...M([sx * 0.5, 0.05]).slice(0, 2), 0.13 * h, 0.2 * h, { fill: C.orange });
                }
                return;
            }
            const side = view === 'side';
            shape(g, (side ? FACE.side : FACE.front).map(M), { fill: C.skin });
            // the features
            const gz = p.gaze ?? [0, 0], ex = side ? [0.25] : [-0.21, 0.21], er = side ? 0.065 : 0.095, eyes = p.eyes ?? 'open';
            for (const x of ex) {
                const [cx, cy] = M([x, 0.09]), wideE = eyes === 'wide' ? 1.25 : 1, ry = (eyes === 'half' ? 0.075 : 0.135) * h * wideE, rx = er * h * wideE;
                if (eyes === 'shut') { stroke(g, [M([x - er * 1.1, 0.1]), M([x, 0.16]), M([x + er * 1.1, 0.1])], { w: Math.max(2.5, h * 0.022) }); continue; }
                disc(g, cx, cy, rx, ry, { fill: C.white, rot, w: Math.max(2.5, h * 0.02) });
                const ix = cx + gz[0] * rx * 0.35 * fx, iy = cy + gz[1] * ry * 0.3, k = eyes === 'wide' ? 0.62 : 0.8;
                disc(g, ix, iy, rx * k, ry * k, { fill: girl ? C.tawny : C.t3, line: false, rot });
                disc(g, ix, iy, rx * k * 0.45, ry * k * 0.5, { fill: C.pencil, line: false, rot });
                disc(g, ix - rx * 0.25, iy - ry * 0.35, rx * 0.28, ry * 0.24, { fill: C.white, line: false });
                stroke(g, [M([x - er * 1.25, 0.0]), M([x, -0.07]), M([x + er * 1.25, 0.0])], { w: Math.max(3, h * 0.035) });
            }
            const by = p.brow === 'up' ? -0.2 : -0.13, wr = p.brow === 'worry' ? 0.05 : 0;
            for (const x of ex) stroke(g, [M([x - 0.09, by + (x < 0 || side ? wr : -wr)]), M([x + 0.09, by + (x < 0 && !side ? -wr : wr) - (side ? wr * 2 : 0)])], { w: Math.max(2.5, h * 0.025) });
            const mx = side ? 0.3 : 0, mo = p.mouth ?? 'soft';
            if (mo === 'soft') stroke(g, [M([mx - 0.06, 0.36]), M([mx + 0.05, 0.37])], { w: 2.5 });
            else if (mo === 'smile') stroke(g, [M([mx - 0.09, 0.33]), M([mx, 0.39]), M([mx + 0.09, 0.33])], { w: 2.5 });
            else disc(g, ...M([mx, 0.37]).slice(0, 2), (mo === 'gasp' ? 0.07 : 0.045) * h, (mo === 'gasp' ? 0.085 : 0.04) * h, { fill: C.t3, w: 2 });
            if (!side) stroke(g, [M([0.0, 0.22]), M([0.03, 0.27])], { w: 2 });
            if (p.blush) for (const x of side ? [0.2] : [-0.3, 0.3]) for (const k of [-1, 0, 1]) stroke(g, [M([x + k * 0.045 - 0.02, 0.27]), M([x + k * 0.045 + 0.02, 0.22])], { line: C.magenta, w: Math.max(2, h * 0.02) });
            if (p.sweat) { const [sx, sy] = M([side ? -0.1 : 0.5, -0.2 + 0.3 * p.sweat]); shape(g, [[sx, sy - 0.12 * h, 1], [sx + 0.06 * h, sy + 0.03 * h], [sx, sy + 0.08 * h], [sx - 0.06 * h, sy + 0.03 * h]], { fill: C.white, w: 2 }); }
            shape(g, (side ? hair.side : hair.front).map(M), { fill: hcol });
            if (girl) shape(g, [[-0.34, -0.1], [-0.36, -0.2], [-0.27, -0.24], [-0.2, -0.3], [-0.1, -0.24], [-0.06, -0.14], [-0.2, -0.1]].map(([x, y]) => M([side ? x + 0.2 : x + 0.75, y + 0.02])), { fill: C.white, w: 2 });
            {
                const ph = p.phones ?? (boy ? 'neck' : 'none');
                if (ph === 'ears') {
                    stroke(g, side ? [M([-0.12, 0.05]), M([-0.2, -0.45]), M([-0.02, -0.66])] : [M([-0.52, 0.05]), M([-0.4, -0.55]), M([0, -0.74]), M([0.4, -0.55]), M([0.52, 0.05])], { line: C.orange, w: 0.07 * h });
                    for (const x of side ? [-0.1] : [-0.52, 0.52]) disc(g, ...M([x, 0.08]).slice(0, 2), (side ? 0.2 : 0.12) * h, 0.22 * h, { fill: C.orange });
                } else if (ph === 'neck') {
                    const b = add(sh, up, 0.1 * h);
                    stroke(g, [[b[0] - 0.36 * h, b[1] - 0.12 * h], [b[0] - 0.2 * h, b[1] + 0.16 * h], [b[0] + 0.2 * h, b[1] + 0.16 * h], [b[0] + 0.36 * h, b[1] - 0.12 * h]], { line: C.orange, w: 0.07 * h });
                    for (const x of [-0.38, 0.38]) disc(g, b[0] + x * h, b[1] - 0.08 * h, 0.13 * h, 0.2 * h, { fill: C.orange });
                }
            }
        };

        if (girl && view !== 'back') longHair(hc);
        if (view === 'side') {
            drawArm(1);
            if (!p.crop) drawLeg(1);
            torso();
            if (!p.crop) drawLeg(0);
            skirt();
            head();
            drawArm(0);
        } else {
            if (!p.crop) { drawLeg(1); drawLeg(0); }
            torso();
            skirt();
            drawArm(1);
            drawArm(0);
            head();
            if (girl && view === 'back') longHair(hc);
        }
        return { hip, sh, head: hc, hands: arms.map((a) => a.w), tips: arms.map((a) => a.tip), elbows: arms.map((a) => a.e), feet: legs.map((l) => l.an), knees: legs.map((l) => l.kn) };
    }
    /**
     * The angles that put a hand on a point: Board.reach(pose, i, [x, y]) → [upper, fore] for
     * pose.arms[i]. Side view: the elbow stays behind the hand (it only bends forwards). Front
     * and back views: the elbow goes out (elbow: −1 for in). A point out of reach gets a straight arm.
     * k < 1: the arm is foreshortened (it comes towards the camera, as when the hands go up to the
     * head seen from the front); the result then carries k as the pose expects it.
     */
    function reach(p, i, T, elbow, k = 1) {
        const h = p.h, f = p.face ?? 1, wide = (p.view ?? 'side') !== 'side', lean = p.lean ?? 0;
        const up = [(wide ? 1 : f) * Math.sin(lean), -Math.cos(lean)], n = [-up[1], up[0]], sg = wide ? (i === 0 ? 1 : -1) : f;
        const sh = add([p.x, p.y], up, L.torso * h), s0 = add(add(sh, n, wide ? sg * 0.66 * h : (i === 0 ? -f : f) * 0.132 * h), up, -0.16 * h);
        const l1 = L.arm * h * k, l2 = (L.fore + L.hand * 0.6) * h * k, dx = (T[0] - s0[0]) * sg, dy = T[1] - s0[1];
        const d = Math.min(l1 + l2 - 1e-3, Math.max(Math.abs(l1 - l2) + 1e-3, Math.hypot(dx, dy))), base = Math.atan2(dx, dy);
        const A = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)), K = Math.PI - Math.acos((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2));
        const e = elbow ?? (wide ? 1 : -1);
        return [base + e * A, base + e * A - e * K, k];
    }
    /** A walk or a run in profile: the limbs' angles at phase ph (one cycle = two steps). run: 0 walk … 1 sprint. */
    function stride(ph, run = 0) {
        const s = Math.sin(ph * Math.PI * 2), c = Math.cos(ph * Math.PI * 2), A = lerp(0.42, 0.95, run), K = lerp(0.5, 1.5, run);
        const leg = (sn, cs) => [sn * A + 0.05 * run, sn * A - K * (0.25 + 0.75 * Math.max(0, -cs)) * (0.35 + 0.65 * run) - (run ? 0.1 : 0), 1, Math.max(0, -cs) * 0.5 * run];
        const arm = (sn) => [-sn * lerp(0.35, 0.9, run), -sn * lerp(0.35, 0.9, run) + lerp(0.25, 1.5, run)];
        return { legs: [leg(s, c), leg(-s, -c)], arms: [arm(s), arm(-s)], bob: Math.abs(c) * lerp(0.04, 0.12, run), lean: lerp(0.03, 0.3, run) };
    }

    // --- the label and the segments ----------------------------------------------------------
    const state = { label: true };
    function label(ctx, t, env, shot) {
        if (!state.label || !shot) return;
        ctx.save();
        ctx.setTransform(env.k, 0, 0, env.k, 0, 0);
        ctx.fillStyle = 'rgba(22,20,28,0.8)';
        ctx.fillRect(0, H - 50, W, 50);
        ctx.textBaseline = 'middle';
        ctx.font = '600 28px monospace';
        ctx.fillStyle = '#f2ead8';
        ctx.fillText('#' + String(shot.n).padStart(2, '0') + '  ' + shot.name, 26, H - 24);
        ctx.font = '24px monospace';
        ctx.fillStyle = '#bdb4a4';
        ctx.textAlign = 'right';
        ctx.fillText(`${Song.sectionAt(t)} · bar ${Math.floor(Song.barAt(t))} · ${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`, W - 26, H - 24);
        ctx.restore();
    }
    function seg(name, list) {
        const at = (x) => (x?.s != null ? Song.snap(x.s) : Array.isArray(x) ? Song.B(x[0], x[1]) : Math.max(0, Song.B(x)));
        const shots = list.map(([a, b, nm, fn]) => ({ a: at(a), b: at(b), name: nm, fn }));
        const find = (t) => shots.find((s) => t >= s.a - 1e-6 && t < s.b - 1e-6) ?? shots[shots.length - 1];
        Seg[name] = {
            from: shots[0].a, to: shots[shots.length - 1].b, board: true, at: find,
            shots: shots.map((s) => [s.a, s.b, s.name]),
            draw(g, t, env) {
                const s = find(t);
                paper(g);
                s.fn(g, t, env, { u: clamp((t - s.a) / (s.b - s.a)), a: s.a, b: s.b, dt: t - s.a });
            },
            post: () => ({}),
        };
        return Seg[name];
    }
    /**
     * The film as it stands: every registered segment in order, black leader in the gaps, the
     * shots numbered through. A second belongs to the segment that starts last among those
     * that hold it, so a finished stretch sits inside the animatic of its section.
     */
    function film() {
        const segs = Object.values(Seg).sort((p, q) => p.from - q.from);
        // a real shot loaded after the board's takes its place: the board's shot with the same span drops out of the list
        const all = segs.flatMap((s) => s.shots.map(([a, b, name]) => ({ a, b, name })));
        const shots = all.filter((s, i) => !all.some((o, j) => j > i && Math.abs(o.a - s.a) < 1e-6 && Math.abs(o.b - s.b) < 1e-6)).sort((p, q) => p.a - q.a);
        shots.forEach((s, i) => { s.n = i + 1; });
        return {
            segs, shots, list: shots.map((s) => [s.a, s.b, s.name]),
            segAt: (t) => segs.filter((s) => t >= s.from - 1e-6 && t < s.to - 1e-6).pop() ?? Stage.leader,
            shotAt: (t) => shots.filter((s) => t >= s.a - 1e-6 && t < s.b - 1e-6).pop(),
        };
    }
    return { C, W, H, STAND, L, FONT, add, lerp, clamp, ease, tone, shape, stroke, rect, disc, text, wash, arrow, ticks, cam, postcard, paper, sky, dusk, cloud, gull, fig, reach, stride, tube, label, seg, film, state };
})();
