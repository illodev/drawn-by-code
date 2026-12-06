// Cel anime style kit: the drawing side of a 1990s TV anime. A thin, dark, slightly warm trace
// line of one weight at every shot size (cels were inked at one paper size whatever the framing),
// each stroke pressed and lifted; flat cel colours with one hard-edged shade tone (and
// sometimes one light) painted inside the outline; eyes built the way the genre builds them.
// Global: Cel. Depends on engine/core.js. Painted backgrounds are in paint.js (CelPaint), the
// film and video finish in film.js (CelFilm).
//
// Drawings are authored as control points: [x, y] is a smooth point, [x, y, 1] a corner. A
// character in a pose is one authored drawing (a file per drawing, every contour placed); it
// moves by changing drawing on twos or threes, never by being slid or bent as a block.
const Cel = (() => {
    const INK = '#33262b'; // the trace line: a warm near-black, never #000
    const LINE = 2.6; // contour, logical units in a 1080-high frame
    const FINE = 1.9; // inner lines: folds, strands, creases
    let K = 1; // px per logical unit of the frame being drawn
    let OPT = 1; // optical zoom of the camera: a zoom in a shot scales the line with the artwork

    /** Call once at the top of draw(): the line's weight is kept in screen terms from here. */
    function begin(g, env) {
        K = env.k;
        OPT = 1;
    }
    /** A camera move inside a shot (a rostrum zoom) enlarges the line with the cel. */
    function optical(z) {
        OPT = z;
    }
    // a logical width in the current transform's local units
    function local(g, w) {
        const m = g.getTransform();
        return (w * K * OPT) / (Math.hypot(m.a, m.b) || 1);
    }

    // drawings change on twos (12 a second) or threes (8); each event keeps its own clock
    const twos = (t, t0 = 0) => t0 + Math.floor((t - t0) * 12 + 1e-6) / 12;
    const threes = (t, t0 = 0) => t0 + Math.floor((t - t0) * 8 + 1e-6) / 8;

    // --- paths -----------------------------------------------------------------------------
    // Centripetal Catmull-Rom through the points (no loops or overshoot where points bunch up).
    function span(p0, p1, p2, p3, out, last) {
        const d = (a, b) => Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]), 0.5) || 1e-4;
        const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
        const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
        const m = Math.max(5, Math.min(40, Math.ceil(len / 3.5)));
        for (let k = 0; k < m + (last ? 1 : 0); k++) {
            const t = t1 + ((t2 - t1) * k) / m;
            const l = (a, b, ta, tb) => [(a[0] * (tb - t) + b[0] * (t - ta)) / (tb - ta), (a[1] * (tb - t) + b[1] * (t - ta)) / (tb - ta)];
            const a1 = l(p0, p1, t0, t1), a2 = l(p1, p2, t1, t2), a3 = l(p2, p3, t2, t3);
            const b1 = l(a1, a2, t0, t2), b2 = l(a2, a3, t1, t3);
            out.push(l(b1, b2, t1, t2));
        }
    }
    function smooth(pts, closed) {
        const n = pts.length;
        if (n < 3) return pts.map((p) => [p[0], p[1]]);
        const out = [];
        const refl = (a, b) => [2 * a[0] - b[0], 2 * a[1] - b[1]];
        const at = (i) => {
            if (closed) return pts[((i % n) + n) % n];
            if (i < 0) return refl(pts[0], pts[1]);
            if (i >= n) return refl(pts[n - 1], pts[n - 2]);
            return pts[i];
        };
        const spans = closed ? n : n - 1;
        for (let i = 0; i < spans; i++) span(at(i - 1), at(i), at(i + 1), at(i + 2), out, !closed && i === spans - 1);
        return out;
    }
    /** The runs of a spec between its corners, each a dense polyline. */
    function runs(spec, closed = false) {
        const n = spec.length;
        const corners = [];
        for (let i = 0; i < n; i++) if (spec[i][2]) corners.push(i);
        if (!corners.length) {
            const c = smooth(spec, closed);
            return [closed ? [...c, c[0]] : c];
        }
        const out = [];
        if (closed) {
            for (let c = 0; c < corners.length; c++) {
                const a = corners[c], b = corners[(c + 1) % corners.length];
                const run = [];
                for (let i = a, k = 0; k <= n; i = (i + 1) % n, k++) {
                    run.push(spec[i]);
                    if (i === b && run.length > 1) break;
                }
                out.push(smooth(run, false));
            }
        } else {
            let a = 0;
            for (const c of [...corners, n - 1]) {
                if (c > a) out.push(smooth(spec.slice(a, c + 1), false));
                a = c;
            }
        }
        return out;
    }
    /** The whole spec as one dense polyline. */
    function path(spec, closed = false) {
        const out = [];
        for (const r of runs(spec, closed)) {
            if (out.length) r.shift();
            out.push(...r);
        }
        if (closed && out.length > 1) out.pop();
        return out;
    }
    function trace(g, pts, closed = true) {
        g.beginPath();
        g.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
        if (closed) g.closePath();
    }
    /** Two specs with the same number of points, blended (lids, hair between two drawings). */
    const mix = (a, b, u) => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * u, p[1] + (b[i][1] - p[1]) * u, p[2]]);
    /** A spec moved: offset, then scaled about a point. */
    const move = (spec, dx = 0, dy = 0, s = 1, cx = 0, cy = 0) => spec.map((p) => [cx + (p[0] - cx) * s + dx, cy + (p[1] - cy) * s + dy, p[2]]);

    // --- the line --------------------------------------------------------------------------
    // One stroke of the pencil: a ribbon that starts thin, takes its weight and lifts off thin,
    // with a slow breath of pressure along it. Seeded by the stroke, so a held drawing is still.
    function stroke(g, pts, o = {}) {
        const { color = INK, taper = [0.14, 0.2], tip = 0.28, press = 0.1, seed = 's', profile = null } = o;
        const w = o.wLocal ?? local(g, o.w ?? LINE); // wLocal: a width in the drawing's own units (it grows with the drawing)
        if (pts.length < 2) return;
        // A straight run arrives as its two ends, and the width is set point by point: with no
        // points between them the whole stroke would be as thin as its tips. Give it some.
        if (pts.length < 7) {
            let len = 0;
            for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
            const out = [pts[0]];
            for (let i = 1; i < pts.length; i++) {
                const a = pts[i - 1], b = pts[i], m = Math.max(1, Math.ceil((8 * Math.hypot(b[0] - a[0], b[1] - a[1])) / (len || 1)));
                for (let j = 1; j <= m; j++) out.push([a[0] + ((b[0] - a[0]) * j) / m, a[1] + ((b[1] - a[1]) * j) / m]);
            }
            pts = out;
        }
        const n = pts.length;
        const s = [0];
        for (let i = 1; i < n; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const L = s[n - 1] || 1;
        const L0 = Math.min(taper[0] * L, w * 14), L1 = Math.min(taper[1] * L, w * 18);
        const left = [], right = [];
        for (let i = 0; i < n; i++) {
            const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
            let tx = b[0] - a[0], ty = b[1] - a[1];
            const tl = Math.hypot(tx, ty) || 1;
            tx /= tl;
            ty /= tl;
            const u = s[i] / L;
            let k = 1;
            if (L0 > 0 && s[i] < L0) k = tip + (1 - tip) * Math.sin(((s[i] / L0) * Math.PI) / 2);
            if (L1 > 0 && L - s[i] < L1) k = Math.min(k, tip + (1 - tip) * Math.sin((((L - s[i]) / L1) * Math.PI) / 2));
            if (press) k *= 1 + press * Motion.noise1(seed, s[i] / (w * 22));
            if (profile) k *= profile(u);
            const h = (w * k) / 2;
            left.push([pts[i][0] - ty * h, pts[i][1] + tx * h]);
            right.push([pts[i][0] + ty * h, pts[i][1] - tx * h]);
        }
        g.beginPath();
        g.moveTo(left[0][0], left[0][1]);
        for (let i = 1; i < n; i++) g.lineTo(left[i][0], left[i][1]);
        for (let i = n - 1; i >= 0; i--) g.lineTo(right[i][0], right[i][1]);
        g.closePath();
        g.fillStyle = color;
        g.fill();
    }
    /**
     * A line through control points. o: w (logical width, default LINE), color, taper [in, out]
     * as fractions of its length, tip (width at the very ends, 0..1), press, seed, closed,
     * profile(u) → a width multiplier along it (lashes, brows).
     * Every run between two corners is its own stroke, as a hand inks it.
     */
    function line(g, spec, o = {}) {
        const rs = runs(spec, o.closed);
        rs.forEach((r, i) => stroke(g, r, { ...o, seed: (o.seed ?? 'l') + i, taper: o.taper ?? (rs.length > 1 || o.closed ? [0.06, 0.06] : [0.14, 0.2]), tip: o.tip ?? (rs.length > 1 || o.closed ? 0.6 : 0.28) }));
    }
    /** A flat fill of a closed spec. */
    function fill(g, spec, color) {
        trace(g, path(spec, true));
        g.fillStyle = color;
        g.fill();
    }
    /**
     * A piece of cel: a closed outline with its paint. o:
     *   shape   the closed spec
     *   fill    the flat colour
     *   shade   [[spec, colour], …] hard-edged tones painted inside the outline (shade first,
     *           lights after: they are just colours)
     *   inside  (g) => {} anything else painted clipped to the piece
     *   line    false for no contour, or { w, color, … } (default: the ink, LINE)
     *   seed
     */
    function piece(g, o) {
        const pts = path(o.shape, true);
        trace(g, pts);
        g.fillStyle = o.fill;
        g.fill();
        if ((o.shade && o.shade.length) || o.inside) {
            g.save();
            trace(g, pts);
            g.clip();
            for (const [spec, color] of o.shade ?? []) fill(g, spec, color);
            if (o.inside) o.inside(g);
            g.restore();
        }
        if (o.line !== false) line(g, o.shape, { closed: true, seed: o.seed ?? 'p', ...(o.line ?? {}) });
    }
    /** Clip to a closed spec while fn paints. */
    function within(g, spec, fn) {
        g.save();
        trace(g, path(spec, true));
        g.clip();
        fn(g);
        g.restore();
    }
    const ellipse = (cx, cy, rx, ry = rx, rot = 0, n = 12) => {
        const out = [];
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
            out.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
        }
        return out;
    };

    /** The point at fraction u of a dense polyline, with its unit normal: [x, y, nx, ny]. */
    function along(pts, u) {
        const s = [0];
        for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const d = Math.max(0, Math.min(1, u)) * s[s.length - 1];
        let i = 1;
        while (i < pts.length - 1 && s[i] < d) i++;
        const a = pts[i - 1], b = pts[i], f = (d - s[i - 1]) / (s[i] - s[i - 1] || 1);
        const tl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, -(b[1] - a[1]) / tl, (b[0] - a[0]) / tl];
    }
    // --- eyes ------------------------------------------------------------------------------
    // The genre's eye, authored per view. E:
    //   upper, lower   the lids' edges from the inner corner to the outer (open eye)
    //   shut           the upper lid closed: same number of points as `upper`
    //   iris           { x, y, rx, ry, rot }   pupil { rx, ry } (fractions of the iris)
    //   col            { white, whiteShade, iris, irisDark, irisLight, pupil, ring }
    //   lights         [{ x, y, rx, ry, rot }] white highlights, relative to the iris centre
    //   lash           profile(u) of the upper lash's weight (multiples of LINE)
    //   flicks         [[spec]] lashes at the outer corner
    //   crease, brow   specs; browW profile
    // state: open 0..1 (the upper lid between `shut` and `upper`), look [dx, dy] (iris offset),
    //   wide (iris and pupil shrink a little: surprise), lightT (seconds: the lights shimmer),
    //   rings (0..1: hypnotic rings drawn in the iris), ringT
    function eye(g, E, st = {}) {
        const open = st.open ?? 1, look = st.look ?? [0, 0];
        const upper = open >= 1 ? E.upper : mix(E.shut, E.upper, Math.max(0, open));
        const C = E.col;
        if (open > 0.12) {
            const lowerRev = [...E.lower].reverse();
            const hole = [...upper.map((p) => [p[0], p[1]]), ...lowerRev.slice(1, -1).map((p) => [p[0], p[1]])];
            hole[0][2] = 1;
            hole[upper.length - 1][2] = 1;
            // the white, with the lid's shadow across its top
            fill(g, hole, C.white);
            within(g, hole, () => {
                if (E.shadow ?? 7) {
                    const sh = upper.map((p) => [p[0], p[1] + (E.shadow ?? 7)]);
                    fill(g, [...upper.map((p) => [p[0], p[1] - 30]), ...sh.reverse()], C.whiteShade);
                }
                const I = E.iris, k = st.wide ? 1 - 0.1 * st.wide : 1;
                const ix = I.x + look[0], iy = I.y + look[1];
                const irisSpec = ellipse(ix, iy, I.rx * k, I.ry * k, I.rot ?? 0, 14);
                fill(g, irisSpec, C.iris);
                within(g, irisSpec, () => {
                    // dark from the top (the lid's shadow), a lighter crescent along the bottom
                    fill(g, ellipse(ix, iy - I.ry * 0.62 * k, I.rx * 1.25 * k, I.ry * 0.95 * k, I.rot ?? 0, 14), C.irisDark);
                    fill(g, ellipse(ix + I.rx * 0.05, iy + I.ry * 0.66 * k, I.rx * 0.78 * k, I.ry * 0.36 * k, I.rot ?? 0, 12), C.irisLight);
                    if (st.rings) {
                        // the rings of the hypnosis: bands that travel outwards from the pupil
                        const n = 5;
                        for (let i = n; i >= 0; i--) {
                            const ph = (i + ((st.ringT ?? 0) % 1)) / n;
                            if (ph <= 0.2) continue;
                            g.globalAlpha = Math.min(1, st.rings) * (1 - Math.abs(ph - 0.6));
                            line(g, ellipse(ix, iy, I.rx * ph * k, I.ry * ph * k, I.rot ?? 0, 14), { closed: true, color: i % 2 ? C.irisLight : C.ring ?? C.irisDark, w: FINE * 1.3, press: 0 });
                        }
                        g.globalAlpha = 1;
                    }
                    const P = E.pupil ?? { rx: 0.42, ry: 0.5 }, pk = st.wide ? 1 - 0.3 * st.wide : 1;
                    if (st.detail) {
                        // an extreme close-up shows the iris's fibres fanning out from the pupil
                        // (dark above, in the lid's shadow; the iris's own colour over the light
                        // crescent below) and a pale ring round the pupil
                        const r = Motion.rng('iris' + I.x), N = 38;
                        for (let i = 0; i < N; i++) {
                            const a = (i / N) * Math.PI * 2 + (r() - 0.5) * 0.1, c = Math.cos(a), sn = Math.sin(a);
                            const r0 = 0.5 + r() * 0.1, r1 = 0.78 + r() * 0.17;
                            g.globalAlpha = sn < 0.2 ? 0.4 : 0.75;
                            line(g, [[ix + c * I.rx * k * r0, iy + sn * I.ry * k * r0], [ix + c * I.rx * k * r1, iy + sn * I.ry * k * r1]], { w: FINE * 0.75, color: sn < 0.2 ? C.pupil : C.iris, press: 0, taper: [0.3, 0.5], tip: 0.2, seed: 'ir' + i });
                        }
                        g.globalAlpha = 1;
                        line(g, ellipse(ix, iy + I.ry * 0.02, I.rx * (P.rx + 0.08) * k * pk, I.ry * (P.ry + 0.08) * k * pk, I.rot ?? 0, 14), { closed: true, w: FINE * 1.3, color: C.irisLight, press: 0, seed: 'pr' });
                    }
                    fill(g, ellipse(ix, iy + I.ry * 0.02, I.rx * P.rx * k * pk, I.ry * P.ry * k * pk, I.rot ?? 0, 12), C.pupil);
                });
                line(g, irisSpec, { closed: true, w: st.detail ? FINE * 1.8 : FINE, color: C.ring ?? INK, press: 0, seed: 'iris' });
                // the lights: they belong to the eye's surface, so they stay while the iris turns a little
                (E.lights ?? []).forEach((h, i) => {
                    const tw = st.lightT == null ? 1 : 1 + 0.07 * Math.sin(twos(st.lightT) * 9 + i * 2.1);
                    fill(g, ellipse(ix + h.x, iy + h.y, h.rx * tw, h.ry * tw, h.rot ?? 0, 10), h.color ?? '#ffffff');
                });
            });
            if (E.lowerLine) line(g, E.lowerLine, { w: FINE, seed: 'lo', taper: [0.3, 0.25], tip: 0.2 });
        }
        // the upper lash: the heaviest line of the face
        // (lashW: its greatest thickness in the eye's own units, so a close-up's lash is as heavy as the drawing is big)
        line(g, upper, { w: LINE, wLocal: E.lashW ? Math.max(local(g, LINE * 1.3), E.lashW) : undefined, profile: E.lash ?? ((u) => 2.4), seed: 'lash', taper: [0.1, 0.06], tip: 0.35, press: 0.05 });
        if (open > 0.5) for (const f of E.flicks ?? []) line(g, f, { w: LINE, wLocal: E.flickW ? Math.max(local(g, FINE), E.flickW) : undefined, profile: (u) => 1.5 * (1 - u * 0.75), taper: [0, 0.4], tip: 0.2, seed: 'fl' });
        if (st.detail && open > 0.5) {
            // the lashes, one by one: teeth along the outer part of the upper lid, ticks under the lower
            const I = E.iris, up = path(upper), lo = path(E.lower);
            const out = (q) => ((q[0] - I.x) * q[2] + (q[1] - I.y) * q[3] < 0 ? [q[0], q[1], -q[2], -q[3]] : q);
            const dir = Math.sign(upper[upper.length - 1][0] - upper[0][0]); // which way the outer corner lies
            for (const [u, h] of E.lashTeeth ?? [[0.5, 5], [0.62, 7], [0.73, 9], [0.83, 9], [0.92, 7]]) {
                const [x, y, nx, ny] = out(along(up, u));
                fill(g, [[x - dir * 3.2, y + ny * 0.5, 1], [x + nx * h + dir * h * 0.55, y + ny * h, 1], [x + dir * 3.2, y + ny * 0.5, 1]], INK);
            }
            for (const u of [0.58, 0.7, 0.82]) {
                const [x, y, nx, ny] = out(along(lo, u));
                line(g, [[x, y], [x + nx * 4.5 + dir * 2, y + ny * 4.5]], { w: FINE, taper: [0, 0.5], tip: 0.2, seed: 'll' + u });
            }
        }
        if (open <= 0.12) for (const f of E.shutLashes ?? []) line(g, f, { w: FINE, taper: [0, 0.5], tip: 0.2, seed: 'sl' });
        if (E.crease && open > 0.35) line(g, open >= 1 ? E.crease : move(E.crease, 0, (1 - open) * 6), { w: FINE, seed: 'cr', taper: [0.3, 0.3], tip: 0.2 });
        if (E.brow && !st.noBrow) line(g, st.brow ? move(E.brow, st.brow[0], st.brow[1]) : E.brow, { w: LINE, profile: E.browW ?? ((u) => 1.25), seed: 'brow', taper: [0.12, 0.3], tip: 0.3 });
    }

    /** The genre's blush: a few short slanted pencil strokes on the cheek. */
    function blush(g, x, y, o = {}) {
        const { n = 3, len = 13, gap = 8, slant = 0.45, color = '#e98f8f', w = FINE, wLocal } = o;
        for (let i = 0; i < n; i++) {
            const bx = x + (i - (n - 1) / 2) * gap;
            line(g, [[bx + len * slant * 0.5, y - len * 0.5], [bx - len * slant * 0.5, y + len * 0.5]], { color, w, wLocal, taper: [0.3, 0.3], tip: 0.3, seed: 'bl' + i });
        }
    }

    return { INK, LINE, FINE, begin, optical, local, twos, threes, smooth, runs, path, trace, mix, move, stroke, line, fill, piece, within, ellipse, along, eye, blush };
})();
