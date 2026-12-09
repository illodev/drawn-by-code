// Cel anime style kit: drawings traced from a reference by engine/trace.py. Global: CelTrace.
// Depends on cel.js.
//
// A traced drawing is what the kit's hand-authored drawings are (closed specs of flat paint and
// lines through control points), measured on a still instead of placed by eye: its paints are
// filled flat, biggest first, and its ink is drawn by the kit's own pencil (Cel.stroke) at the
// kit's weight, so a traced figure sits in a shot with the same line as everything else. The
// drawing's coordinates are the reference's pixels.
//
// An iris is traced apart (trace.py --eye) as its own small drawing round its centre: the tones
// inside an ellipse, and the lights. It is painted over the eye's white and clipped to it, so
// it can turn (look), shrink (wide), shimmer (lightT) and fill with rings without a redraw.
//
//   CelTrace.add(name, data)                      a drawing file registers itself
//   CelTrace.draw(g, name, o)                     paint it
//   CelTrace.get(name)                            its data (w, h, cols, regions, lines)
//   CelTrace.box(name, group)                     the bounds of a named group: [x0, y0, x1, y1]
//   CelTrace.clip(g, name, pick, fn, o)           fn painted inside the regions pick(r) chooses
//   CelTrace.iris(name, eye, spec)                an iris's tones set by hand, from measurements
const CelTrace = (() => {
    const sheets = {};

    function add(name, d) {
        // dense outlines once, in the drawing's own coordinates
        for (const r of d.regions) {
            r.P = Cel.path(r.o, true);
            r.H = (r.h ?? []).map((h) => Cel.path(h, true));
        }
        for (const l of d.lines) l.P = Cel.path(l.p, false);
        for (const E of Object.values(d.eyes ?? {})) prep(E);
        const ws = d.lines.map((l) => l.w).sort((a, b) => a - b);
        d.lineW = ws[Math.floor(ws.length / 2)] || 3; // the reference's usual line, to tell a heavy one
        sheets[name] = d;
    }
    const get = (name) => sheets[name];
    // an iris's shapes as dense outlines round their own middles, and its darkest and lightest tones
    function prep(E) {
        for (const sh of E.shapes) {
            sh.P = Cel.path(sh.o, true);
            sh.m = [sh.P.reduce((a, p) => a + p[0], 0) / sh.P.length, sh.P.reduce((a, p) => a + p[1], 0) / sh.P.length];
        }
        const tones = E.shapes.filter((sh) => !sh.l).map((sh) => sh.c).concat(E.base).sort((a, b) => lum(a) - lum(b));
        E.dark = tones[0];
        E.light = tones[tones.length - 1];
    }
    /**
     * An iris's inside set by hand: { base, shapes: [{ c, o, l }], lines: [{ c, p, w }] }, in the
     * iris's own coordinates (from its centre; l: a light). For a still whose eyes carry an effect
     * the tracer cannot tell from the paint (a cross-filter's rays, a glow): the ellipse, the
     * white and the lashes stay traced, and the tones are measured under a grid like the ellipse.
     */
    function iris(name, eye, spec) {
        const E = sheets[name]?.eyes?.[eye];
        if (!E) return;
        Object.assign(E, spec);
        prep(E);
    }
    const lum = (c) => parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.59 + parseInt(c.slice(5, 7), 16) * 0.11;

    function box(name, group) {
        const d = sheets[name];
        let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
        const grow = (pts) => { for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } };
        for (const r of d.regions) if (r.g === group) grow(r.o);
        for (const l of d.lines) if (l.g === group) grow(l.p);
        return [x0, y0, x1, y1];
    }

    const ring = (g, pts) => {
        g.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
        g.closePath();
    };
    // the drawing's frame: o.at (a point of the drawing, default its top left) lands on (o.x, o.y)
    function frame(g, d, o) {
        const s = o.s ?? 1, at = o.at ?? [0, 0];
        g.translate(o.x ?? 0, o.y ?? 0);
        if (o.rot) g.rotate(o.rot);
        g.scale(o.flip ? -s : s, s);
        g.translate(-at[0], -at[1]);
    }
    // a group's own move: { dx, dy, sx, sy, about: [x, y], rot, alpha, skip }
    function moved(g, m, fn) {
        if (!m) return fn();
        if (m.skip) return;
        g.save();
        if (m.alpha != null) g.globalAlpha *= m.alpha;
        const [ax, ay] = m.about ?? [0, 0];
        g.translate(ax + (m.dx ?? 0), ay + (m.dy ?? 0));
        if (m.rot) g.rotate(m.rot);
        g.scale(m.sx ?? 1, m.sy ?? 1);
        g.translate(-ax, -ay);
        fn();
        g.restore();
    }

    /**
     * Paint a traced drawing. o:
     *   x, y, s, at, rot, flip   where it goes: the drawing's point `at` lands on (x, y), scaled by s
     *   group   { name: { dx, dy, sx, sy, about, rot, alpha, skip } }: a named part moved, faded or left out
     *   paint   (css, region) => css: every paint through a light, or one paint changed
     *   ink     the line's colour (default Cel.INK); lines: false leaves the ink out
     *   only    (item) => bool: paint just these regions and lines
     *   eye     { look: [dx, dy], wide, rings, ringT, lightT } for every traced iris (as Cel.eye's state);
     *           eyes: { name: {…} } for one of them
     *   between (g) => {}: drawn over the paints and under the ink, in the drawing's coordinates
     *           (a blush's soft patch, a light on a cheek)
     *   warp    (x, y) => [x, y]: every point of the paints and of the lines moved, in the drawing's
     *           coordinates (hair in a gust, cloth that lifts). It must be continuous and leave
     *           still whatever it does not mean to move: the paints tile the drawing, so a field
     *           that jumps opens a gap between two of them. Named groups and irises are not warped
     *           twice: keep the field at zero over them
     *   seed    the pencil's seed (two drawings of one figure on screen at once)
     */
    function draw(g, name, o = {}) {
        const d = sheets[name];
        if (!d) return;
        const G = o.group ?? {}, tone = o.paint ?? ((c) => c), seed = o.seed ?? name;
        const wp = o.warp ? (pts) => pts.map((q) => o.warp(q[0], q[1])) : (pts) => pts;
        g.save();
        frame(g, d, o);
        for (const r of d.regions) {
            if (o.only && !o.only(r)) continue;
            moved(g, r.g && G[r.g], () => {
                g.beginPath();
                ring(g, wp(r.P));
                for (const h of r.H) ring(g, wp(h));
                g.fillStyle = tone(d.cols[r.c], r);
                g.fill('evenodd');
            });
        }
        for (const [nm, E] of Object.entries(d.eyes ?? {})) {
            if (o.only && !o.only({ g: nm, eye: 1 })) continue;
            moved(g, G[nm], () => paintIris(g, d, nm, E, { ...o.eye, ...o.eyes?.[nm] }, tone, o.ink ?? Cel.INK, seed));
        }
        if (o.between) o.between(g);
        if (o.lines !== false) {
            const ink = o.ink ?? Cel.INK;
            d.lines.forEach((l, i) => {
                if (o.only && !o.only(l)) return;
                moved(g, l.g && G[l.g], () => {
                    // a line much heavier than the drawing's usual one keeps its weight (a lid, a brow)
                    const heavy = Math.min(3, Math.max(1, l.w / d.lineW));
                    Cel.stroke(g, wp(l.P), { w: Cel.LINE * (heavy > 1.35 ? heavy : 1), color: l.c ? tone(l.c, l) : ink, taper: [l.e[0] ? 0.3 : 0, l.e[1] ? 0.3 : 0], tip: 0.25, press: 0.08, seed: seed + i });
                });
            });
        }
        g.restore();
    }

    // A traced iris, inside its eye's white: the ground tone, the traced tones, the rings of the
    // hypnosis (as Cel.eye draws them), its outline, and the lights on top.
    function paintIris(g, d, nm, E, st, tone, ink, seed) {
        const look = st.look ?? [0, 0], k = st.wide ? 1 - 0.1 * st.wide : 1;
        const cx = E.x + look[0], cy = E.y + look[1];
        const shape = (sh, z) => {
            g.beginPath();
            g.moveTo(cx + sh.m[0] * k + (sh.P[0][0] - sh.m[0]) * z, cy + sh.m[1] * k + (sh.P[0][1] - sh.m[1]) * z);
            for (let i = 1; i < sh.P.length; i++) g.lineTo(cx + sh.m[0] * k + (sh.P[i][0] - sh.m[0]) * z, cy + sh.m[1] * k + (sh.P[i][1] - sh.m[1]) * z);
            g.closePath();
            g.fillStyle = tone(sh.c, sh);
            g.fill();
        };
        g.save();
        g.beginPath();
        for (const r of d.regions) if (r.g === nm && r.c === E.white) ring(g, r.P);
        g.clip();
        const el = Cel.ellipse(cx, cy, E.rx * k, E.ry * k, 0, 16);
        Cel.fill(g, el, tone(E.base, E));
        Cel.within(g, el, () => {
            for (const sh of E.shapes) if (!sh.l) shape(sh, k);
            (E.lines ?? []).forEach((l, i) => Cel.line(g, l.p.map((q) => [cx + q[0] * k, cy + q[1] * k, q[2]]), { w: Cel.FINE * (l.w ?? 0.8), color: tone(l.c, l), press: 0, taper: [0.2, 0.5], tip: 0.2, seed: seed + nm + 'f' + i }));
            if (st.rings) {
                const n = 5;
                for (let i = n; i >= 0; i--) {
                    const ph = (i + ((st.ringT ?? 0) % 1)) / n;
                    if (ph <= 0.2) continue;
                    g.globalAlpha = Math.min(1, st.rings) * (1 - Math.abs(ph - 0.6));
                    Cel.line(g, Cel.ellipse(cx, cy, E.rx * ph * k, E.ry * ph * k, 0, 14), { closed: true, color: tone(i % 2 ? E.light : E.dark, E), w: Cel.FINE * 1.3, press: 0, seed: seed + nm + 'r' + i });
                }
                g.globalAlpha = 1;
            }
        });
        Cel.line(g, el, { closed: true, w: Cel.FINE, color: ink, press: 0, seed: seed + nm });
        // the lights belong to the eye's surface: they shimmer on twos and stay put while the iris shrinks
        E.shapes.forEach((sh, i) => {
            if (sh.l) shape(sh, k * (st.lightT == null ? 1 : 1 + 0.07 * Math.sin(Cel.twos(st.lightT) * 9 + i * 2.1)));
        });
        g.restore();
    }

    /** fn(g) painted inside the regions pick(region) chooses, in the drawing's coordinates. */
    function clip(g, name, pick, fn, o = {}) {
        const d = sheets[name];
        if (!d) return;
        g.save();
        frame(g, d, o);
        g.beginPath();
        for (const r of d.regions) if (pick(r)) ring(g, r.P);
        g.clip();
        fn(g);
        g.restore();
    }

    return { add, get, box, draw, clip, frame, iris };
})();
