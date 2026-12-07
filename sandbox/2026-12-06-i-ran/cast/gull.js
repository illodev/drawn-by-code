// i-ran · the gulls of the river's mouth, as cels. Global: Gull. Needs Cel and CelFilm.
//
// Traits kept from the real bird (a medium gull): the wings are long, narrow and pointed and
// bend at the wrist, so that from in front they make a shallow M and from below a bow swept
// back at the tips; the tips are black; the back is grey and everything else white; it soars
// in circles on fixed wings, banked into the turn, and beats only now and then; when it calls
// it throws the head forward with the bill wide open.
//
// A flying gull is a model (a body turned on a lathe, a tail, two wings of two panels each)
// turned by its heading, its climb and its bank and seen from as far below as it stands over
// the camera's eye line, so that a bird wheeling shows another drawing at every point of its
// circle: animate it by passing times on twos. Sizes are in logical units for one body length
// (the wingspan is about 2.4 of them). Its flight sheet: dev/gull.
const Gull = (() => {
    const pc = (c) => c;   // the paints as they are: the print finish ages them (see Sky.pc)
    const C = { foot: pc('#f2a48e'), white: pc('#ffeee6'), shade: pc('#dac4c8'), grey: pc('#a8b4c6'), greyShade: pc('#8999af'), tip: pc('#39485d'), beak: pc('#f6c873'), red: pc('#e8695c'), mouth: pc('#a84a5c'), line: pc('#566477'), feather: pc('#95a2b6') };
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    // One wing from above, as (span, chord): the leading edge out to the wrist, which juts forward,
    // the hand swept back to a point, and the trailing edge back to the body. Up to span 0.5 it is
    // the arm's panel, past it the hand's.
    const WING = [[0, 0.12, 1], [0.24, 0.168], [0.46, 0.205], [0.57, 0.2], [0.77, 0.125], [0.99, -0.02], [1.2, -0.235, 1], [1.07, -0.2, 1], [1.02, -0.228, 1], [0.91, -0.182, 1], [0.85, -0.203, 1], [0.67, -0.155], [0.48, -0.16], [0.25, -0.2], [0, -0.2, 1]];
    const TIP = [[0.92, 0.04, 1], [0.99, -0.02], [1.2, -0.235, 1], [1.07, -0.2, 1], [1.02, -0.228, 1], [0.91, -0.182, 1], [0.84, -0.2, 1]];
    const REAR = [[0, -0.105, 1], [0.3, -0.1], [0.6, -0.07], [0.86, -0.1, 1], [0.86, -0.3, 1], [0, -0.3, 1]];   // the flight feathers' band
    const EDGE = [[0, -0.178, 1], [0.3, -0.176], [0.6, -0.134], [0.84, -0.17, 1], [0.84, -0.3, 1], [0, -0.3, 1]];   // their white ends, seen from above
    // The body as a lathe, from the root of the tail to the forehead: [along, radius, lift].
    const LATHE = [[-0.44, 0.02, 0], [-0.34, 0.055, 0], [-0.2, 0.09, 0], [-0.04, 0.115, 0], [0.1, 0.122, 0.002], [0.22, 0.104, 0.008], [0.3, 0.078, 0.018], [0.35, 0.063, 0.028], [0.4, 0.075, 0.034], [0.445, 0.066, 0.034], [0.48, 0.034, 0.03]];
    const BALLS = [];
    for (let i = 0; i < LATHE.length - 1; i++) for (let k = 0; k < 3; k++) { const a = LATHE[i], b = LATHE[i + 1], u = k / 3; BALLS.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]); }
    BALLS.push(LATHE[LATHE.length - 1]);

    /**
     * A gull in flight at (x, y). o:
     *   heading   radians: 0 flies to the right of the frame, π/2 away from us, π to the left
     *   bank      radians: the roll about its own axis (positive drops the wing on its right)
     *   pitch     radians: the nose above its line of flight (a climb)
     *   elev      radians: how far below it we stand (0: level with it, 0.9: well under it, negative: above it)
     *   flap      radians: the arm above the level (Gull.beat gives flap and wrist for a time)
     *   wrist     radians: the hand against the level
     *   cry       0…1: the bill open
     * Under 60 units it is painted without a line, as a far cel is.
     */
    function fly(g, x, y, size, o = {}) {
        const ps = o.heading ?? 0, be = o.bank ?? 0, pi = o.pitch ?? 0, ev = o.elev ?? 0.45, fl = o.flap ?? 0.1, wr = o.wrist ?? fl - 0.22;
        const ch = Math.cos(ps), sh = Math.sin(ps), cb = Math.cos(be), sb = Math.sin(be), ce = Math.cos(ev), se = Math.sin(ev), cp = Math.cos(pi), sp = Math.sin(pi);
        // its own frame (x forward, y up, z to its right) → [right, up, depth] on screen
        const rot = (q) => {
            const p = [q[0] * cp - q[1] * sp, q[0] * sp + q[1] * cp, q[2]];
            const y1 = p[1] * cb - p[2] * sb, z1 = p[1] * sb + p[2] * cb, X = p[0] * ch - z1 * sh, Z = p[0] * sh + z1 * ch;
            return [X, y1 * ce - Z * se, y1 * se + Z * ce];
        };
        const pr = (p, corner) => { const q = rot(p); return [x + q[0] * size, y - q[1] * size, corner]; };
        const lw = size < 60 ? 0 : clamp(size * 0.02, 1.3, Cel.LINE), fine = clamp(size * 0.012, 0.9, Cel.FINE), detail = size >= 80;
        const ink = (w) => (lw ? { w, color: C.line } : false);
        const wing = (sg) => {
            const S = [0.07, 0.045, sg * 0.06], W = [S[0], S[1] + 0.5 * Math.sin(fl), S[2] + sg * 0.5 * Math.cos(fl)];
            const at = ([sp, c, k]) => (sp <= 0.5 ? pr([S[0] + c, S[1] + sp * Math.sin(fl), S[2] + sg * sp * Math.cos(fl)], k) : pr([W[0] + c, W[1] + (sp - 0.5) * Math.sin(wr), W[2] + sg * (sp - 0.5) * Math.cos(wr)], k));
            const upper = rot([0, Math.cos(fl), -sg * Math.sin(fl)])[2] < 0;   // the side of the wing that looks at us
            const depth = rot([S[0], S[1] + 0.35 * Math.sin(fl), sg * 0.4 * Math.cos(fl)])[2];
            return { at, upper, depth, sg };
        };
        const wings = [wing(1), wing(-1)].sort((a, b) => b.depth - a.depth);
        const drawWing = (w, far) => {
            // from above: the grey mantle with the feathers' white ends; from below: white, the
            // flight feathers a tone down; the far wing a tone down again; black tips either way
            const fill = w.upper ? C.grey : far ? C.shade : C.white, band = w.upper ? [EDGE.map(w.at), C.white] : [REAR.map(w.at), far ? C.grey : C.shade];
            // seen on edge a wing is still as thick as its bones: a stroke along its leading edge
            Cel.line(g, WING.slice(0, 7).map(w.at), { w: Math.max(1.2, size * 0.034), color: fill, taper: [0.9, 0.25], seed: 'ge' + w.sg });
            Cel.piece(g, { shape: WING.map(w.at), fill, line: ink(lw), seed: 'gw' + w.sg, shade: size >= 26 ? [band, [TIP.map(w.at), C.tip]] : [[TIP.map(w.at), C.tip]] });
            if (!detail) return;
            // a few of the flight feathers, parted at their ends
            for (let i = 0; i < 4; i++) Cel.line(g, [w.at([0.12 + i * 0.1, -0.2 + i * 0.01]), w.at([0.105 + i * 0.1, -0.11])], { w: fine, color: C.feather, taper: [0.05, 0.6], seed: 'gs' + i });
            for (let i = 0; i < 3; i++) Cel.line(g, [w.at([0.66 + i * 0.085, -0.158 - i * 0.012]), w.at([0.615 + i * 0.07, -0.05 - i * 0.012])], { w: fine, color: C.feather, taper: [0.05, 0.6], seed: 'gp' + i });
        };
        // the outline of a run of the lathe, whichever way it is turned: the hull of its balls, read
        // along rays from the middle of the run
        const hull = (i0, i1, grow = 0, n = 44) => {
            const bs = BALLS.slice(i0, i1 + 1).map(([a, r, l]) => { const q = rot([a, l, 0]); return [q[0], q[1], r + grow]; });
            const c = bs[Math.floor(bs.length * 0.45)], pts = [];
            for (let i = 0; i < n; i++) {
                const t = (i / n) * 6.2832, ux = Math.cos(t), uy = Math.sin(t);
                let far = 0;
                for (const b of bs) {
                    const dx = b[0] - c[0], dy = b[1] - c[1], pb = dx * ux + dy * uy, disc = pb * pb - (dx * dx + dy * dy - b[2] * b[2]);
                    if (disc >= 0) far = Math.max(far, pb + Math.sqrt(disc));
                }
                pts.push([x + (c[0] + ux * far) * size, y - (c[1] + uy * far) * size]);
            }
            return pts;
        };
        const mid = rot([0, 0, 0]), body = hull(0, BALLS.length - 1);
        const upv = rot([0, 1, 0]), under = upv[2];   // how far its underside looks at us: -1 from above, 0 level with it, 1 from below
        for (const w of wings) if (w.depth > mid[2] + 0.02) drawWing(w, true);
        Cel.piece(g, { shape: [[-0.3, 0.015, 0.07], [-0.57, 0, 0.135], [-0.61, 0, 0.05], [-0.61, 0, -0.05], [-0.57, 0, -0.135], [-0.3, 0.015, -0.07]].map((p, i) => pr(p, i === 1 || i === 4 ? 1 : 0)), fill: under > 0.3 && size >= 26 ? C.shade : C.white, line: ink(lw), seed: 'gt' });
        // the bill: two mandibles that part when it calls, with the red spot of the lower one
        const hb = pr([0.455, 0.028, 0]), tp = pr([0.615, 0.0, 0]), ax = [tp[0] - hb[0], tp[1] - hb[1]], al = Math.hypot(ax[0], ax[1]) || 1, nx = -ax[1] / al, ny = ax[0] / al, bw = 0.03 * size, open = (o.cry ?? 0) * 0.3;
        const jaw = (sg, a) => { const c = Math.cos(a * sg), s = Math.sin(a * sg), tx = hb[0] + ax[0] * c - ax[1] * s, ty = hb[1] + ax[0] * s + ax[1] * c; return [[hb[0] + nx * bw * sg, hb[1] + ny * bw * sg, 1], [tx, ty, 1], [hb[0] - ax[0] * 0.2, hb[1] - ax[1] * 0.2, 1]]; };
        if (open > 0.02 && size > 40) Cel.fill(g, [[hb[0], hb[1], 1], [lerp2(hb, jaw(1, open * 0.5)[1], 0.72)[0], lerp2(hb, jaw(1, open * 0.5)[1], 0.72)[1], 1], [lerp2(hb, jaw(-1, open)[1], 0.72)[0], lerp2(hb, jaw(-1, open)[1], 0.72)[1], 1]], C.mouth);
        const lower = jaw(-1, open);
        Cel.piece(g, { shape: lower, fill: C.beak, line: ink(fine), seed: 'gj', shade: detail ? [[Cel.ellipse(lower[0][0] * 0.4 + lower[1][0] * 0.6, lower[0][1] * 0.4 + lower[1][1] * 0.6, size * 0.014, size * 0.011, 0, 6), C.red]] : [] });
        Cel.piece(g, { shape: jaw(1, open * 0.5), fill: C.beak, line: ink(fine), seed: 'gk' });
        // body, neck and head in one skin: white, its shade on the side away from the sky (the light
        // is the body's own outline moved up and forward), and the grey mantle on its back: all of
        // the back from above, the upper half from the side, nothing from below
        const sd = rot([0.25, 0.5, 0]), up = (pts) => pts.map((p) => [p[0] + sd[0] * 0.17 * size, p[1] - sd[1] * 0.17 * size - 0.028 * size]);
        const off = Math.max(0, 0.12 + 0.33 * under), mantle = under < 0.36 ? hull(2, 18, 0.004).map((p) => [p[0] + upv[0] * off * size, p[1] - upv[1] * off * size]) : null;
        Cel.piece(g, { shape: body, fill: size >= 26 ? C.shade : C.white, line: ink(lw), seed: 'gb', shade: [...(size >= 26 ? [[up(body), C.white]] : []), ...(mantle ? [[mantle, C.grey]] : [])] });
        // its feet, tucked back under the tail
        if (size >= 60 && under > 0.05) for (const sg of [1, -1]) Cel.piece(g, { shape: [[-0.27, -0.082, 1], [-0.37, -0.076, 0], [-0.47, -0.046, 1], [-0.37, -0.04, 0]].map(([a, b, k]) => pr([a, b, sg * 0.036], k)), fill: C.foot, line: ink(fine), seed: 'gf' + sg });
        if (size >= 46) { const e = [1, -1].map((sg) => rot([0.418, 0.052, sg * 0.064])).sort((a, b) => a[2] - b[2])[0]; Cel.fill(g, Cel.ellipse(x + e[0] * size, y - e[1] * size, Math.max(1.1, size * 0.015), Math.max(1.2, size * 0.017), 0, 8), Cel.INK); }
        for (const w of wings) if (w.depth <= mid[2] + 0.02) drawWing(w, false);
    }
    /**
     * The wings at t: beats of `amp` radians, `rate` a second; amp 0 is the glide. The upstroke
     * takes the longer part of the beat, with the hand folded under the arm; the downstroke is
     * quick, the hand a little behind the arm. → { flap, wrist, up } (up: -1 wings down … 1 up)
     */
    function beat(t, amp = 0.65, rate = 2.6, phase = 0) {
        const u = (((t * rate + phase / 6.2832) % 1) + 1) % 1, UP = 0.58, k = u < UP ? u / UP : (u - UP) / (1 - UP);
        const up = u < UP ? -Math.cos(Math.PI * k) : Math.cos(Math.PI * k), fold = u < UP ? Math.sin(Math.PI * k) : -0.3 * Math.sin(Math.PI * k), flap = 0.1 + amp * up;
        return { flap, wrist: flap - 0.22 - amp * 0.75 * fold, up };
    }

    // A gull standing, seen from the side: (x, y) its feet, size its length, dir 1 looks right.
    const SIT = {
        body: [[-0.5, 0.42, 1], [-0.2, 0.5], [0.1, 0.52], [0.3, 0.46], [0.36, 0.3], [0.22, 0.16], [-0.05, 0.13], [-0.3, 0.25]],
        wing: [[-0.5, 0.42, 1], [-0.15, 0.5], [0.16, 0.46], [0.08, 0.31], [-0.22, 0.3]],
        tip: [[-0.5, 0.42, 1], [-0.3, 0.44], [-0.33, 0.33, 1]],
        beak: [[0.43, 0.645, 1], [0.6, 0.59, 1], [0.43, 0.58, 1]],
    };
    function sit(g, x, y, size, dir = 1) {
        const at = (p) => [x + p[0] * size * dir, y - p[1] * size, p[2]], lw = size < 22 ? 0 : clamp(size * 0.04, 1, Cel.LINE), ln = lw ? { w: lw } : false;
        if (size > 12) for (const lx of [0.02, 0.11]) Cel.line(g, [at([lx, 0.17]), at([lx, 0])], { w: Math.max(0.9, size * 0.03), color: C.red, seed: 'sl' + lx });
        Cel.piece(g, { shape: SIT.body.map(at), fill: C.white, line: ln, seed: 'sb', shade: [[SIT.wing.map(at), C.grey], [SIT.tip.map(at), C.tip]] });
        Cel.piece(g, { shape: SIT.beak.map(at), fill: C.beak, line: lw ? { w: lw * 0.7 } : false, seed: 'sk' });
        Cel.piece(g, { shape: Cel.ellipse(x + 0.33 * size * dir, y - 0.62 * size, 0.125 * size, 0.115 * size, 0, 10), fill: C.white, line: ln, seed: 'sh' });
        if (size > 16) Cel.fill(g, Cel.ellipse(x + 0.37 * size * dir, y - 0.64 * size, Math.max(1, size * 0.022), Math.max(1, size * 0.026), 0, 8), Cel.INK);
    }
    return { fly, beat, sit, C };
})();
