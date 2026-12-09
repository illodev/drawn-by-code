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
//   CelTrace.regionAt(name, x, y)                 the region painted last at a point (null: the background)
//   CelTrace.sides(name, line, dist)              the regions on both sides of a traced line, at three points of it
const CelTrace = (() => {
    const sheets = {};

    function add(name, d) {
        // dense outlines once, in the drawing's own coordinates
        for (const r of d.regions) {
            r.P = Cel.path(r.o, true);
            r.H = (r.h ?? []).map((h) => Cel.path(h, true));
            r.box = r.P.reduce((q, v) => [Math.min(q[0], v[0]), Math.min(q[1], v[1]), Math.max(q[2], v[0]), Math.max(q[3], v[1])], [Infinity, Infinity, -Infinity, -Infinity]);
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
    const inRing = (P, x, y) => {
        let c = false;
        for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
        return c;
    };
    /** The region painted last at a point of the drawing (null: the background shows there). */
    function regionAt(name, x, y) {
        let hit = null;
        for (const r of sheets[name]?.regions ?? []) if (x >= r.box[0] && x <= r.box[2] && y >= r.box[1] && y <= r.box[3] && inRing(r.P, x, y) && !r.H.some((h) => inRing(h, x, y))) hit = r;
        return hit;
    }
    /**
     * The regions on the two sides of a traced line, at three points along it, `dist` from it:
     * six of them (null: the background). What a line belongs to is told by what it parts:
     * a strand of hair over an eye has hair on one side, a lid's crease skin on both.
     */
    function sides(name, l, dist = 4) {
        const P = l.P, out = [];
        for (const f of [0.25, 0.5, 0.75]) {
            const i = Math.round(f * (P.length - 1)), a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
            const nx = (-(b[1] - a[1]) / n) * dist, ny = ((b[0] - a[0]) / n) * dist;
            out.push(regionAt(name, P[i][0] + nx, P[i][1] + ny), regionAt(name, P[i][0] - nx, P[i][1] - ny));
        }
        return out;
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
     *   group   { name: { dx, dy, sx, sy, about, rot, alpha, skip, ride } }: a named part moved, faded or left out
     *   paint   (css, region) => css: every paint through a light, or one paint changed
     *   ink     the line's colour (default Cel.INK); lines: false leaves the ink out
     *   weight  (line, usual) => the line's weight as a factor of Cel.LINE (usual: the kit's own
     *           answer, 1, or its ratio for a heavy line). A face a few pixels tall in a wide shot
     *           keeps the widths its lines were traced with: at one weight its eye fills with ink
     *   only    (item) => bool: paint just these regions and lines
     *   eye     { look: [dx, dy], wide, rings, ringT, lightT, line, over } for every traced iris (as Cel.eye's
     *           state; line: its outline's weight as a factor of Cel.FINE; over: (g, { nm, cx, cy, rx, ry }) => {}
     *           painted inside the iris over its tones and under its lights, a reflection); eyes: { name: {…} } for one of them
     *   between (g) => {}: drawn over the paints and under the ink, in the drawing's coordinates
     *           (a blush's soft patch, a light on a cheek)
     *   warp    (x, y) => [x, y]: every point of the paints and of the lines moved, in the drawing's
     *           coordinates (hair in a gust, cloth that lifts). It must be continuous and leave
     *           still whatever it does not mean to move: the paints tile the drawing, so a field
     *           that jumps opens a gap between two of them. An iris is not warped: keep the field
     *           at zero over an eye, or give its group `ride` (with `about`) when the field
     *           carries the whole head: the part then rides the field as one piece, moved by
     *           what the field does at `about`, its iris with it
     *   seed    the pencil's seed (two drawings of one figure on screen at once)
     */
    function draw(g, name, o = {}) {
        const d = sheets[name];
        if (!d) return;
        const G = o.group ?? {}, tone = o.paint ?? ((c) => c), seed = o.seed ?? name;
        const wp = o.warp ? (pts) => pts.map((q) => o.warp(q[0], q[1])) : (pts) => pts, still = (pts) => pts;
        // a part that rides the field whole: moved by what the field does at its `about`
        const ride = (m) => {
            if (!o.warp || !m || !m.ride) return m;
            const [ax, ay] = m.about ?? [0, 0], q = o.warp(ax, ay);
            return { ...m, dx: (m.dx ?? 0) + q[0] - ax, dy: (m.dy ?? 0) + q[1] - ay };
        };
        const part = Object.fromEntries(Object.entries(G).map(([nm, m]) => [nm, ride(m)]));
        g.save();
        frame(g, d, o);
        for (const r of d.regions) {
            if (o.only && !o.only(r)) continue;
            const at = r.g && G[r.g]?.ride ? still : wp;
            moved(g, r.g && part[r.g], () => {
                g.beginPath();
                ring(g, at(r.P));
                for (const h of r.H) ring(g, at(h));
                g.fillStyle = tone(d.cols[r.c], r);
                g.fill('evenodd');
            });
        }
        for (const [nm, E] of Object.entries(d.eyes ?? {})) {
            if (o.only && !o.only({ g: nm, eye: 1 })) continue;
            moved(g, part[nm], () => paintIris(g, d, nm, E, { ...o.eye, ...o.eyes?.[nm] }, tone, o.ink ?? Cel.INK, seed));
        }
        if (o.between) o.between(g);
        if (o.lines !== false) {
            const ink = o.ink ?? Cel.INK;
            d.lines.forEach((l, i) => {
                if (o.only && !o.only(l)) return;
                const at = l.g && G[l.g]?.ride ? still : wp;
                moved(g, l.g && part[l.g], () => {
                    // a line much heavier than the drawing's usual one keeps its weight (a lid, a brow)
                    const heavy = Math.min(3, Math.max(1, l.w / d.lineW)), usual = heavy > 1.35 ? heavy : 1;
                    Cel.stroke(g, at(l.P), { w: Cel.LINE * (o.weight ? o.weight(l, usual) : usual), color: l.c ? tone(l.c, l) : ink, taper: [l.e[0] ? 0.3 : 0, l.e[1] ? 0.3 : 0], tip: 0.25, press: 0.08, seed: seed + i });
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
            // what the eye gives back (a sky mirrored in it): over the tones, under the lights
            if (st.over) st.over(g, { nm, cx, cy, rx: E.rx * k, ry: E.ry * k });
        });
        Cel.line(g, el, { closed: true, w: Cel.FINE * (st.line ?? 1), color: ink, press: 0, seed: seed + nm });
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

    return { add, get, box, draw, clip, frame, iris, regionAt, sides };
})();
