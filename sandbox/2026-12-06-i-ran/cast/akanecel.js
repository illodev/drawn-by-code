// i-ran · cast · Akane's traced cels: her close-up (close), her with the box (box) and her at
// the carriage's window (window). Global: AkaneCel.
// Depends on styles/cel-anime/cel.js, trace.js, film.js and cast/cels/akane-close.js, akane-box.js,
// akane-window.js.
//
// The drawing is traced (engine/trace.py) from the target still the user supplied for «Her
// eyes»: hair, face, lashes, whites, collar. The still carries a cross-filter's rays and a glow
// over both eyes, which are effects the film adds itself (CelFilm.sparkle), so the irises'
// tones are not traced: each is set from measurements read under a grid (engine/reference.mjs
// grid, 4×), in the drawing's pixels from the iris's centre.
const AkaneCel = (() => {
    const NAME = 'akane-close', LOOK = 'print';
    const lerp = (a, b, u) => a + (b - a) * u;
    // the irises' paints, sampled on the still
    const C = { top: '#613315', pupil: '#3c291a', ring: '#8b4c1d', mid: '#ba661e', amber: '#de882d', fibre: '#b4671d', light: '#f7c6a2' };
    // Each eye: where the dark of the top ends (at the iris's two edges and at the pupil's two
    // sides), the pupil with the pale ring round it, the amber crescent, and the three lights.
    const EYES = {
        eyeL: {
            top: [[-60, -2], [-28, 25], [31.75, 17.5], [60, 0]],
            pupil: { x: 1.75, y: -3, rx: 29, ry: 68.5 },
            amber: { x: 4, y: 87.5, rx: 37.5, ry: 41 },
            lights: [{ x: -28.25, y: -62.5, rx: 24.5, ry: 40 }, { x: -40.25, y: 11.75, rx: 5.75, ry: 9 }, { x: 29.75, y: 55.5, rx: 9.5, ry: 16.25 }],
        },
        eyeR: {
            top: [[-82, 0], [-46, 27], [42.75, 22], [82, -5]],
            pupil: { x: -1.65, y: -2.5, rx: 42, ry: 70 },
            amber: { x: -2.25, y: 92.5, rx: 53.75, ry: 42.5 },
            lights: [{ x: -36, y: -63.75, rx: 31.25, ry: 42.5 }, { x: -60.5, y: 13.25, rx: 7, ry: 10 }, { x: 34, y: 64.5, rx: 13, ry: 17.5 }],
        },
    };
    // Each still's own white (its lightest flat paint, measured): what the film's finish is asked
    // to land on is the still's colour for a coloured paint, and the look's white for that one.
    const WHITE = { 'akane-close': '#f9d1ae', 'akane-box': '#edd9c6' };
    const seen = new Map();
    const printer = (name) => (c) => {
        if (typeof CelFilm === 'undefined' || !CelFilm.paint) return c;
        const k = name + c;
        if (!seen.has(k)) seen.set(k, CelFilm.paint(c, LOOK, { hue: 1, white: WHITE[name] }));
        return seen.get(k);
    };
    // One character, one set of paints: the two stills disagree on her hair and her dress (the
    // close-up's hair is orange; the medium shot's, like every other reference's, is auburn), and
    // the shots cut one to the other. The close-up takes the medium shot's paints, tone for tone.
    const SAME = { '#a7441f': '#7f331f', '#67301c': '#53291c', '#552d1c': '#45231a', '#ee854c': '#c35f39', '#cb693a': '#a14a2d', '#a5b993': '#79ae8e', '#6e8970': '#589479', '#3b6956': '#276657' };
    const printClose = printer('akane-close'), printed = (c) => printClose(SAME[c] ?? c);
    const ready = () => typeof CelTrace !== 'undefined' && !!CelTrace.get(NAME);

    let set = false;
    function setup() {
        if (set) return;
        set = true;
        for (const [nm, M] of Object.entries(EYES)) {
            const P = M.pupil, [a, b, c, d] = M.top, up = -P.ry - 80;
            // the iris's fibres: short strokes fanning down from the pupil over the amber
            const r = Motion.rng('fibres' + nm), lines = [];
            for (let i = 0; i < 15; i++) {
                const th = -1.05 + (2.1 * (i + 0.5 + (r() - 0.5) * 0.5)) / 15, sn = Math.sin(th), cs = Math.cos(th);
                const r0 = 1.07 + r() * 0.05, r1 = r0 + 0.2 + r() * 0.22;
                lines.push({ c: C.fibre, p: [[P.x + sn * P.rx * r0, P.y + cs * P.ry * r0], [P.x + sn * P.rx * (r1 + 0.1 * Math.abs(sn)), P.y + cs * P.ry * r1]] });
            }
            CelTrace.iris(NAME, nm, {
                base: C.mid, lines,
                shapes: [
                    { c: C.amber, o: Cel.ellipse(M.amber.x, M.amber.y, M.amber.rx, M.amber.ry, 0, 14) },
                    { c: C.top, o: [[a[0], a[1], 1], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 2], [b[0], b[1], 1], [(b[0] + c[0]) / 2, Math.max(b[1], c[1]) + 6], [c[0], c[1], 1], [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2 + 2], [d[0], d[1], 1], [d[0], up, 1], [a[0], up, 1]] },
                    { c: C.ring, o: Cel.ellipse(P.x, P.y, P.rx + 2.4, P.ry + 2.4, 0, 16) },
                    { c: C.pupil, o: Cel.ellipse(P.x, P.y, P.rx, P.ry, 0, 16) },
                    ...M.lights.map((l) => ({ c: C.light, l: 1, o: Cel.ellipse(l.x, l.y, l.rx, l.ry, 0, 12) })),
                ],
            });
        }
    }

    // ---- the close-up's lids
    // The close-up is one traced drawing with its eyes open. An upper lid is that drawing's own
    // lash, moved: squeezed towards the lower lid as it comes down, the skin laid wherever it
    // has passed, and turned over along the lower lid when the eye is shut. What is painted
    // for a lid stays inside the face and the eye: her fringe hangs in front of both.
    const HAIR_PAINTS = new Set(['#a7441f', '#67301c', '#552d1c', '#ee854c', '#cb693a']);
    const LASH = '#3e2b1c', SKIN = '#f0aa83', LASH_WEIGHT = 34, SHUT = -0.35;
    const boxOf = (pts) => pts.reduce((b, q) => [Math.min(b[0], q[0]), Math.min(b[1], q[1]), Math.max(b[2], q[0]), Math.max(b[3], q[1])], [Infinity, Infinity, -Infinity, -Infinity]);
    let lidOf = null;
    function lidParts(d) {
        if (lidOf) return lidOf;
        const face = d.regions.find((r) => !r.u && !r.g && d.cols[r.c] === SKIN);
        lidOf = { face, eyes: {} };
        for (const nm of ['eyeL', 'eyeR']) {
            const E = d.eyes[nm], own = d.regions.filter((r) => r.g === nm);
            const whites = own.filter((r) => r.c === E.white), wb = boxOf(whites.flatMap((r) => r.P));
            // the lid's paints: the lash, and what lies on the white under it (its shade)
            const parts = own.filter((r) => r.c !== E.white && !HAIR_PAINTS.has(d.cols[r.c]) && (d.cols[r.c] === LASH || (r.box[0] > wb[0] - 4 && r.box[2] < wb[2] + 4)));
            const lash = parts.filter((r) => d.cols[r.c] === LASH);
            const top = Math.min(...lash.flatMap((r) => r.P).filter((q) => Math.abs(q[0] - E.x) < E.rx * 0.5).map((q) => q[1]));
            // the eye's own lines: not a strand of the fringe's (hair on one side of it). `low`:
            // the lower lid's lashes, which stay; `crease`: skin on both sides, above the lash
            const lines = new Map();
            d.lines.forEach((l) => {
                if (l.g !== nm) return;
                const P = l.P, side = CelTrace.sides(NAME, l).map((r) => r && d.cols[r.c]);
                if (side.some((c) => HAIR_PAINTS.has(c))) return;
                const y0 = Math.min(...P.map((q) => q[1]));
                lines.set(l, y0 > E.y + E.ry * 0.45 ? 'low' : side.every((c) => c === SKIN) ? 'crease' : 'lash');
            });
            lidOf.eyes[nm] = { E, whites, parts, lash, lines, row: wb[3] - 3, H: wb[3] - 3 - top, under: d.regions.filter((r) => r.u && r.box[0] < E.x && r.box[2] > E.x && r.box[1] < E.y && r.box[3] > E.y) };
        }
        return lidOf;
    }
    // where a point of an eye's lid goes when the lid is at v (1: as traced … 0: on the lower
    // lid; under 0 it is turned over and lies along the lower lid)
    const lidMove = (K, v) => {
        const off = v < 0 ? v * K.H - 6 : 0;
        return (x, y, drop = 0) => [x, K.row + off + drop + (y - K.row) * v];
    };
    function lids(g, d, v, pr, wp) {
        const M = lidParts(d), at = wp ?? ((x, y) => [x, y]);
        const ring = (P, mv, drop) => { P.forEach((q, i) => { const a = mv(q[0], q[1], drop), b = at(a[0], a[1]); if (i) g.lineTo(b[0], b[1]); else g.moveTo(b[0], b[1]); }); g.closePath(); };
        g.save();
        g.beginPath();
        for (const r of [M.face, ...M.eyes.eyeL.under, ...M.eyes.eyeR.under]) if (r) ring(r.P, (x, y) => [x, y], 0);
        g.clip();
        for (const K of Object.values(M.eyes)) {
            const lay = (list, mv, col, drop = 0) => { for (const r of list) { g.beginPath(); ring(r.P, mv, drop); g.fillStyle = col ?? pr(d.cols[r.c]); g.fill(); } };
            if (v > 0) {
                // the lid's skin: everywhere the lash passes on its way down
                const n = Math.ceil(((1 - v) * K.H) / 2);
                for (let i = 0; i <= n; i++) lay(K.lash, lidMove(K, 1 - ((1 - v) * i) / n), pr(SKIN));
            }
            // (the lash keeps half of its weight at least: thinner, it is laid again a pixel on at a time)
            const mv = lidMove(K, v), more = Math.max(0, LASH_WEIGHT * (0.5 - Math.abs(v))), dir = v < 0 ? -1 : 1;
            if (v > 0) lay(K.parts.filter((r) => !K.lash.includes(r) && d.cols[r.c] !== SKIN), mv, null, more);
            for (let j = 0; j < more; j++) lay(K.lash, mv, null, dir * j);
            lay(K.lash, mv, null, dir * more);
        }
        g.restore();
    }

    /**
     * The close-up from in front, head and shoulders. st:
     *   x, y, s, at  the drawing's point `at` (default its top left) lands on (x, y), scaled by s
     *                (default: the still's own framing on the film's 1440 × 1080)
     *   open 0..1    the lids (1: as traced); look [dx, dy]: the irises turned, in the drawing's pixels
     *   lid          the upper lids as drawings of their own: 1 as traced, under 1 lowered towards
     *                the lower lids (0: on them), under 0 the eyes shut, the lashes turned over
     *                along the lower lids (AkaneCel.SHUT: at rest)
     *   lightT       the eyes' lights shimmer; rings, ringT: the rings of the hypnosis
     *   blush 0..1   the cheeks' hatching (default 1, as traced)
     *   tint         (hex) => colour: a light of the scene over her paints
     *   warp         (x, y) => [x, y], as CelTrace.draw takes it (her hair lifting): zero over the face
     *   phones       { light, sway }: his headphones on her (the cup on her left ear, the band, the lead)
     * Returns the frame it drew in ({ x, y, s, at }), for what the shot lays over it.
     */
    function close(g, st = {}) {
        const d = CelTrace.get(NAME);
        if (!d) return null;
        setup();
        const o = { x: st.x ?? 0, y: st.y ?? 0, s: st.s ?? 1080 / d.h, at: st.at ?? [0, 0] };
        const open = st.open ?? 1, blush = st.blush ?? 1, v = st.lid ?? 1, pr = st.tint ? (c) => st.tint(printed(c)) : printed;
        // a lid lowers towards the lower lid: the eye's part is squeezed from above
        const eye = (nm) => { const E = d.eyes[nm]; return { about: [E.x, E.y + E.ry], sy: 0.72 + 0.28 * open }; };
        const base = { ...o, paint: pr, seed: 'akanecel', warp: st.warp };
        const eyeSt = { look: st.look, lightT: st.lightT, rings: st.rings ?? 0, ringT: st.ringT ?? 0 };
        const worn = () => { if (st.phones) phonesOn(g, d, base, st.phones, pr); return o; };
        if (v >= 1) {
            CelTrace.draw(g, NAME, { ...base, group: { eyeL: eye('eyeL'), eyeR: eye('eyeR'), blush: blush > 0 ? { alpha: blush } : { skip: 1 } }, eye: eyeSt });
            return worn();
        }
        const M = lidParts(d), K = (it) => M.eyes[it.g], kind = (l) => K(l)?.lines.get(l);
        CelTrace.draw(g, NAME, {
            ...base, group: { blush: blush > 0 ? { alpha: blush } : { skip: 1 } }, eye: eyeSt,
            only: (it) => {
                if (it.eye) return v > 0;
                if (it.p) { const k = kind(it); return !k || (k === 'low' && v > 0); }
                const k = K(it);
                return !k || !(k.parts.includes(it) || (v <= 0 && k.whites.includes(it)));
            },
            between: (gg) => lids(gg, d, v, pr, st.warp),
        });
        // the lash's own lines (its spikes, its ends) go with it; the crease above it too, until the lid is half down
        const mvs = { eyeL: lidMove(M.eyes.eyeL, v), eyeR: lidMove(M.eyes.eyeR, v) }, mid = (M.eyes.eyeL.E.x + M.eyes.eyeR.E.x) / 2;
        CelTrace.draw(g, NAME, {
            ...base, only: (it) => !!it.p && (kind(it) === 'lash' || (kind(it) === 'crease' && v > 0.5)),
            warp: (x, y) => { const q = mvs[x < mid ? 'eyeL' : 'eyeR'](x, y); return st.warp ? st.warp(q[0], q[1]) : q; },
        });
        return worn();
    }
    // ---- his headphones on her, in the close-up
    // She wears them from the pier to first light, and the still has none. Her head is turned a
    // quarter to screen left, so of the pair there is her left ear's cup (the other is behind her
    // head and her hair), seen from in front and a little from outside: the foam's edge against
    // her ear, the black housing, its back turned to us as a narrow ellipse; the steel band up
    // from its joint, under her cloud clip (which is pinned over it, as on the model sheet) and
    // over her hair out of the frame's top; the lead hanging from the cup. Measured on the still:
    // her ear is 125 × 255 (x 1170…1295, y 490…745), the clip x 1160…1338, y 268…392; the cup is
    // the reference's (cast/cels/riku-window.js: a housing 0.26 of the head's width) on that ear,
    // the lobe showing under it. Drawn in the still's pixels, in the model sheet's paints.
    const CUP = { x: 1232, y: 606, R: 116, Rf: 106, sin: 0.47, cos: 0.883, foam: 30, deep: 76 };
    const BAND = { x: 914, y: 600, a: 365, b: 720, from: 0.172, to: 1.02, w0: 24, w1: 18 };
    const CLIP_BOX = [1150, 250, 1350, 405], CLIP_PAINTS = new Set(['#f6c19a', '#bc7d66']);
    let clipOf = null;
    function clipParts(d) {
        if (clipOf) return clipOf;
        const inBox = (b) => b[0] >= CLIP_BOX[0] && b[1] >= CLIP_BOX[1] && b[2] <= CLIP_BOX[2] && b[3] <= CLIP_BOX[3];
        clipOf = new Set(d.regions.filter((r) => CLIP_PAINTS.has(d.cols[r.c]) && inBox(r.box)));
        for (const l of d.lines) if (inBox(boxOf(l.P)) && CelTrace.sides(NAME, l).some((r) => r && clipOf.has(r))) clipOf.add(l);
        return clipOf;
    }
    function phonesClose(g, lit, wp, hairShade, sway) {
        const K = CUP, PI = Math.PI, col = (c, k = 0.3) => lit(PHONES[c], k);
        const W = (pts) => pts.map((q) => [...wp(q[0], q[1]), ...q.slice(2)]);
        // a cross-section of the cup `dp` out from her ear along its axis, of radius r: seen from
        // in front it is an ellipse, and a is the angle round it (0 its nearest point, at screen
        // left; PI/2 its top)
        const arc = (dp, r, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [K.x + dp * K.cos - r * K.sin * Math.cos(a), K.y - r * Math.sin(a), i === 0 || i === n ? 1 : 0]; });
        const wall = (d0, d1, r) => [...arc(d0, r, PI / 2, -PI / 2), ...arc(d1, r, -PI / 2, PI / 2)];
        // the band: the arc from the cup's joint over her head, a tube that thins as it goes away
        const bandAt = (u) => { const th = lerp(BAND.from, BAND.to, u); return [BAND.x + BAND.a * Math.cos(th), BAND.y - BAND.b * Math.sin(th)]; };
        const N = 22, mid = [], lft = [], rgt = [], core = [];
        for (let i = 0; i <= N; i++) {
            const u = i / N, p = bandAt(u), q = bandAt(Math.min(1, u + 0.01)), q0 = bandAt(Math.max(0, u - 0.01));
            const tx = q[0] - q0[0], ty = q[1] - q0[1], n = Math.hypot(tx, ty) || 1, nx = -ty / n, ny = tx / n, w = lerp(BAND.w0, BAND.w1, u) / 2;
            mid.push(p); lft.push([p[0] + nx * w, p[1] + ny * w]); rgt.push([p[0] - nx * w, p[1] - ny * w]); core.push([p[0] - nx * w * 0.25, p[1] - ny * w * 0.25]);
        }
        const ends = (pts) => pts.map((q, i) => [q[0], q[1], i === 0 || i === pts.length - 1 ? 1 : 0]);
        // where the band presses her hair: a line of the hair's shade along its inner side
        Cel.fill(g, W([...ends(lft.map((q, i) => [q[0] - 5, q[1] + 3])), ...ends([...mid].reverse())]), hairShade);
        Cel.piece(g, { shape: W([...ends(lft), ...ends([...rgt].reverse())]), fill: col('band', 0.2), seed: 'akc-band', line: { w: Cel.FINE }, shade: [[W([...ends(core), ...ends([...rgt].reverse())]), col('bandShade', 0.5)]] });
        // the lead, from under the cup down past her shoulder: it swings a little, its top held
        const lx = K.x + (K.foam + 26) * K.cos, ly = K.y + K.R - 6, lead = [];
        for (let i = 0; i <= 8; i++) { const u = i / 8, y = lerp(ly, 1100, u); lead.push([lx - 4 - 16 * Math.sin(u * 2.2) + sway * u * u, y]); }
        Cel.line(g, W(lead), { w: 4.5, color: col('shellLight', 0.3), taper: [0, 0], tip: 1, seed: 'akc-lead' });
        // the foam against her ear, the housing, and its back
        Cel.piece(g, { shape: W(wall(0, K.foam + 4, K.Rf)), fill: col('foam', 0.2), seed: 'akc-foam', line: { w: Cel.FINE }, shade: [[W([...arc(0, K.Rf, -0.1, -PI / 2, 8), ...arc(K.foam + 4, K.Rf, -PI / 2, -0.25, 8)]), col('foamShade', 0.4)], [W([...arc(6, K.Rf - 5, 1.2, 0.5, 6), ...arc(13, K.Rf - 5, 0.5, 1.2, 6)]), col('foamLight', 0.2)]] });
        Cel.piece(g, { shape: W(wall(K.foam, K.deep, K.R)), fill: col('shell', 0.3), seed: 'akc-shell', line: { w: Cel.LINE }, shade: [[W([...arc(K.foam + 7, K.R - 5, 1.3, 0.35, 8), ...arc(K.foam + 13, K.R - 5, 0.35, 1.3, 8)]), col('shellLight', 0.2)]] });
        const back = (k, n = 20) => Cel.ellipse(K.x + K.deep * K.cos, K.y, K.R * K.sin * k, K.R * k, 0, n);
        Cel.piece(g, { shape: W(back(1)), fill: col('shell', 0.3), seed: 'akc-back', line: { w: Cel.LINE }, shade: [[W(Cel.ellipse(K.x + K.deep * K.cos - 14, K.y - 44, 7, 30, 0.12, 10)), col('shellLight', 0.2)]] });
        Cel.line(g, W(back(0.62, 16)), { w: Cel.FINE, color: col('shellLight', 0.2), closed: true, seed: 'akc-ring' });
        // the joint the band goes into, on top of the housing
        const jx = K.x + ((K.foam + K.deep) / 2) * K.cos, jy = K.y - K.R;
        Cel.piece(g, { shape: W([[jx - 17, jy + 7, 1], [jx - 13, jy - 24, 1], [jx + 13, jy - 26, 1], [jx + 18, jy + 7, 1]]), fill: col('shell', 0.3), seed: 'akc-joint', line: { w: Cel.FINE }, shade: [[W([[jx - 11, jy + 4, 1], [jx - 8, jy - 20, 1], [jx - 3, jy - 20, 1], [jx - 5, jy + 4, 1]]), col('shellLight', 0.2)]] });
    }
    // st.phones: { light: (hex, k) => colour (the set's light on them), sway: the lead's swing in px }
    function phonesOn(g, d, base, ph, pr) {
        g.save();
        CelTrace.frame(g, d, base);
        phonesClose(g, ph.light ?? ((c) => c), base.warp ?? ((x, y) => [x, y]), pr('#552d1c'), ph.sway ?? 0);
        g.restore();
        const clip = clipParts(d);
        CelTrace.draw(g, NAME, { ...base, only: (it) => clip.has(it) });
    }
    /**
     * Akane from the waist up, holding the box of dried strawberries, as the target still of
     * «The gust» has her (cast/cels/akane-box.js). The hand and the box are one held cel with the
     * figure, as the era would have it. st:
     *   x, y, s, at, open, look, lightT, blush   as close() takes them
     *   shut   the eyes closed (the flinch): the lids as one lash line each, the whites as skin
     *   hair   { amt (0…64), phase }: the gust, from screen left. A traced cel is one drawing, so
     *          the gust is (1) locks of the same paints that lift out from behind the hair's lee
     *          side and the arm, drawn behind the cel, and (2) a field that bellies the lee side
     *          out, presses the windward side in and bends the stray hair on top, and is zero
     *          over the face, the body and the box
     */
    const BOX = 'akane-box';
    const HAIR = { base: '#7f331f', shade: '#53291c' };
    const boxReady = () => typeof CelTrace !== 'undefined' && !!CelTrace.get(BOX);
    const smooth = (v) => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
    const dark = (c) => parseInt(c.slice(1, 3), 16) + parseInt(c.slice(3, 5), 16) + parseInt(c.slice(5, 7), 16) < 200;
    const gustField = (k, ph) => (x, y) => {
        let dx = 0, dy = 0;
        if (x > 1085 && y > 380 && y < 665) {   // the lee side, between the ear and the sleeve
            const v = (y - 380) / 285, w = smooth((x - 1085) / 85) * Math.sin(Math.PI * v);
            dx += 24 * k * w * (0.8 + 0.2 * Math.sin(ph - v * 3));
            dy -= 5 * k * w;
        }
        if (x < 770 && y > 250 && y < 660) {    // the windward side, pressed towards the cheek
            const v = (y - 250) / 410, w = smooth((770 - x) / 95) * Math.sin(Math.PI * v);
            dx += 13 * k * w * (0.85 + 0.15 * Math.sin(ph + 1 - v * 3));
        }
        if (y < 100 && x > 925 && x < 1015) {   // the stray hair on top
            const v = smooth((100 - y) / 55);
            dx += 15 * k * v * (0.7 + 0.3 * Math.sin(ph));
            dy += 6 * k * v * v;
        }
        return [x + dx, y + dy];
    };
    // A lock that lifts in the gust: [root x, root y, half width, length, the angle its tip
    // streams at]. Hair this long does not stand out straight: a lock leaves the mass going
    // down, turns out with the wind and lifts at the tip, wide at the root and pointed, and the
    // locks overlap. At rest they hang behind the hair (or the arm), so they are drawn only
    // while the gust lasts, and their roots never leave cover.
    const LOCKS = [
        [1150, 505, 8, 165, -0.34], [1156, 630, 9, 185, 0.3],                                    // two wisps
        [1190, 1010, 25, 185, 0.24], [1196, 940, 30, 215, 0.04],                                 // from behind the arm
        [1144, 590, 31, 220, 0.18], [1138, 522, 37, 250, -0.06], [1128, 456, 30, 200, -0.24],   // the lee side
    ];
    function locks(g, k, ph, pr) {
        const N = 6, out = smooth(k * 1.15);
        LOCKS.forEach(([rx, ry, hw0, L, a1], i) => {
            const a0 = Math.PI / 2 + (0.95 - Math.PI / 2) * out, aT = Math.PI / 2 + (a1 - Math.PI / 2) * out + 0.1 * Math.sin(ph + i * 1.9) * k;
            const len = L * (0.45 + 0.55 * k), hw = hw0 * (0.55 + 0.45 * k);
            // the middle line, turning from the root's angle to the tip's, with the flutter's wave
            const mid = [[rx, ry, a0]];
            for (let j = 1; j <= N; j++) {
                const u = j / N, th = a0 + (aT - a0) * smooth(u * 0.9 + 0.1), q = mid[j - 1];
                mid.push([q[0] + Math.cos(th) * len / N, q[1] + Math.sin(th) * len / N, th]);
            }
            const at = (j, side, f = 1) => {
                const [x, y, th] = mid[j], u = j / N, w = hw * (1 - Math.pow(u, 1.5)) * f + 5 * Math.sin(ph - u * 3 + i) * k * u * (side === 0 ? 1 : 0);
                return [x - Math.sin(th) * w * side + -Math.sin(th) * 5 * Math.sin(ph - u * 3 + i) * k * u, y + Math.cos(th) * w * side + Math.cos(th) * 5 * Math.sin(ph - u * 3 + i) * k * u];
            };
            const tip = [...at(N, 0), 1], shape = [], under = [];
            for (let j = 0; j < N; j++) shape.push(at(j, -1));
            shape.push(tip);
            for (let j = N - 1; j >= 0; j--) shape.push(at(j, 1));
            // the shade: the lock's under side, a third of its width
            for (let j = 0; j < N; j++) under.push(at(j, 1, 0.3));
            under.push(tip);
            for (let j = N - 1; j >= 0; j--) under.push(at(j, 1));
            Cel.piece(g, { shape, fill: pr(HAIR.base), shade: hw0 > 12 ? [[under, pr(HAIR.shade)]] : [], seed: 'akanelock' + i });
        });
    }
    // The shut eyes are the still's own upper lashes, turned over and laid where the lids meet:
    // [the lash's top, where it lands] for each eye.
    const LIDS = { eyeL: [365, 433], eyeR: [350, 424] };
    const SEEDS = [[862.5, 851, 0.3], [869.5, 853, 0.1], [880, 858, -0.25], [864.5, 866, 0.2], [872.5, 871, -0.3], [886.5, 875, -0.3], [877.5, 884, 0]];
    function box(g, st = {}) {
        const d = CelTrace.get(BOX);
        if (!d) return null;
        // (the still is a little wider than the film's frame: by default it is centred on it)
        const s = st.s ?? 1080 / d.h, o = { x: st.x ?? (st.at ? 0 : (1440 - d.w * s) / 2), y: st.y ?? 0, s, at: st.at ?? [0, 0], rot: st.rot };
        const open = st.open ?? 1, blush = st.blush ?? 1, shut = !!st.shut, pr = printer(BOX);
        const k = Math.min(1, Math.max(0, (st.hair?.amt ?? 0) / 64)), ph = st.hair?.phase ?? 0;
        const eye = (nm) => { const E = d.eyes[nm]; return { about: [E.x, E.y + E.ry], sy: 0.3 + 0.7 * open }; };
        const isEye = (it) => it.g === 'eyeL' || it.g === 'eyeR', skip = { skip: 1 };
        if (k > 0) {
            g.save();
            CelTrace.frame(g, d, o);
            locks(g, k, ph, pr);
            g.restore();
        }
        CelTrace.draw(g, BOX, {
            ...o, seed: 'akanebox', paint: pr,
            warp: k > 0 ? gustField(k, ph) : undefined,
            // (the skin runs under the eyes: an eye left out is a shut eye's lid)
            group: { eyeL: shut ? skip : eye('eyeL'), eyeR: shut ? skip : eye('eyeR'), blush: blush > 0 ? { alpha: blush } : skip },
            eye: { look: st.look, lightT: st.lightT },
            // Over the paints, under the line: the box's two labels set in type where the still
            // has them (measured on it: the tracing does not keep letters this small, so they
            // are blanked in its recipe) and the strawberry's seeds.
            between: (gg) => {
                if (typeof CelPaint !== 'undefined') {
                    CelPaint.letter(gg, 'イチゴ', { o: [842, 762], u: [36, -2.9], v: [1.6, 36] }, { col: pr('#ebc0a9'), w: 5, seed: 'akanebox-a', gap: 0.1, jitter: 0.01 });
                    CelPaint.letter(gg, 'ドライフルーツ', { o: [847, 911], u: [13, -0.55], v: [0.5, 20] }, { col: pr('#3e1d08'), w: 2.7, seed: 'akanebox-b', gap: 0.075, jitter: 0.008 });
                }
                gg.fillStyle = pr('#f3c9b0');
                for (const [x, y, r] of SEEDS) {
                    gg.beginPath();
                    gg.ellipse(x, y, 1.3, 2.7, r, 0, Math.PI * 2);
                    gg.fill();
                }
            },
        });
        if (shut) {
            const lid = (nm) => ({ about: [d.eyes[nm].x, LIDS[nm][0]], sy: -0.45, dy: LIDS[nm][1] - LIDS[nm][0] });
            // (the lash and the lines above the eye's middle: dark paints and ink only)
            const upper = (it) => {
                if (!isEye(it) || it.eye) return false;
                const pts = it.P, E = d.eyes[it.g];
                if (it.bottom == null) it.bottom = Math.max(...pts.map((q) => q[1]));
                if (it.e) return !it.c && it.bottom < E.y - E.ry * 0.25;
                return it.bottom < E.y + 2 && dark(d.cols[it.c]);
            };
            CelTrace.draw(g, BOX, { ...o, seed: 'akanebox', paint: pr, only: upper, group: { eyeL: lid('eyeL'), eyeR: lid('eyeR') } });
        }
        return o;
    }
    /**
     * The end of her turn («She turns»), landing on the cel: n = 0… counts the drawings from the
     * one in which she first faces us. Her hair, which trailed the turn, comes round over her
     * face and shoulder (the veil: locks over the cel), swings back and streams out behind as it
     * settles (the gust's locks); she arrives leaning into the turn with her eyes shut, straightens
     * and reads the box. Same placing as gaze.js's gust.
     */
    const ARRIVE = [
        { dx: -30, dy: 26, rot: -0.035, k: 1, shut: 1, veil: 1 },
        { dx: -13, dy: 12, rot: -0.015, k: 1, shut: 1, veil: 0.5 },
        { dx: -4, dy: 4, rot: -0.005, k: 0.84, shut: 1 },
        { k: 0.52, open: 0.5 }, { k: 0.26 }, { k: 0.1 }, { k: 0 },
    ];
    const PLACE = { at: [736.5, 534], x: 720, y: 544, s: 1.035 };
    // the veil's locks: [root x, root y, half width, length, the root's angle, the tip's]
    // (three wide locks that overlap into one sheet of hair across her cheek and shoulder, not
    // a row of bands across the face)
    const VEIL = [[1165, 450, 50, 430, 1.95, 2.55], [1150, 330, 60, 470, 2.05, 2.75], [1135, 250, 46, 400, 2.2, 3.0]];
    function veil(g, f, ph, pr) {
        const N = 7;
        VEIL.forEach(([rx, ry, hw, L, a0f, a1f], i) => {
            // (swinging back: shorter, and falling towards straight down)
            const a0 = Math.PI / 2 + (a0f - Math.PI / 2) * f, a1 = Math.PI / 2 + (a1f - Math.PI / 2) * f, len = L * (0.45 + 0.55 * f);
            const mid = [[rx, ry, a0]];
            for (let j = 1; j <= N; j++) {
                const u = j / N, th = a0 + (a1 - a0) * smooth(u), q = mid[j - 1];
                mid.push([q[0] + Math.cos(th) * len / N, q[1] + Math.sin(th) * len / N, th]);
            }
            const at = (j, side, w0 = 1) => { const [x, y, th] = mid[j], u = j / N, w = hw * (1 - Math.pow(u, 1.6)) * w0 * side + 4 * Math.sin(ph + i * 1.7 - u * 3) * u; return [x - Math.sin(th) * w, y + Math.cos(th) * w]; };
            const tip = [mid[N][0], mid[N][1], 1], shape = [], under = [];
            for (let j = 0; j < N; j++) shape.push(at(j, -1));
            shape.push(tip);
            for (let j = N - 1; j >= 0; j--) shape.push(at(j, 1));
            for (let j = 0; j < N; j++) under.push(at(j, -1, 0.3));
            under.push(tip);
            for (let j = N - 1; j >= 0; j--) under.push(at(j, -1));
            // (no line across the root: the lock grows out of the hair it lies on)
            Cel.piece(g, { shape, fill: pr(HAIR.base), shade: [[under, pr(HAIR.shade)]], line: false });
            Cel.line(g, shape.slice(1, -1), { seed: 'akaneveil' + i });
        });
    }
    function arrive(g, n, t = 0) {
        const d = CelTrace.get(BOX), A = ARRIVE[Math.max(0, Math.min(ARRIVE.length - 1, n))], ph = 1.2 + n * 0.9;
        const o = box(g, { ...PLACE, x: PLACE.x + (A.dx ?? 0), y: PLACE.y + (A.dy ?? 0), rot: A.rot, open: A.open ?? 0.8, look: [1.5, 7], shut: !!A.shut, hair: { amt: 64 * A.k, phase: ph }, lightT: t });
        if (A.veil) {
            g.save();
            CelTrace.frame(g, d, { ...o, rot: A.rot });
            veil(g, A.veil, ph, printer(BOX));
            g.restore();
        }
        return o;
    }
    /** A point of the drawing (its pixels) on the screen, for a frame `o` that close() returned. */
    const point = (o, p) => [o.x + (p[0] - o.at[0]) * o.s, o.y + (p[1] - o.at[1]) * o.s];
    /** An eye as measured: { x, y, rx, ry, pupil, lights } (lights and pupil from its centre). */
    const eye = (nm) => { const E = CelTrace.get(NAME).eyes[nm]; return { x: E.x, y: E.y, rx: E.rx, ry: E.ry, ...EYES[nm] }; };
    const paint = (c) => printed(c);

    // ---- kneeling at the carriage's window («The last train»)
    // Traced from the target still of that shot (read three times enlarged: she is small in
    // it), whole, from behind: the hair with its strands and lights, both hands flat on the
    // glass with every finger, the puffed sleeves and their cuffs, the dress with its folds,
    // the calves, the shoes with their soles. The carriage's camera has the still's lens
    // (sets/night.js), so the cel goes where the still has it and kneels on the film's bench.
    const WINDOW = 'akane-window';
    WHITE[WINDOW] = '#eec79b';   // (her cuffs)
    const windowReady = () => typeof CelTrace !== 'undefined' && !!CelTrace.get(WINDOW);
    // The car's roll through her, as a field over the still's pixels: her knees stay on the
    // cushion and her hands on the glass (the field is nothing round them, the arms give), her
    // body leans a little about her knees, and the ends of her hair swing after it.
    const KNEES = 955, TOP = 367, HANDS = [[362, 520], [570, 530]], HAND_BOXES = [[330, 470, 400, 560], [530, 480, 620, 570]];
    const rolled = (lean, hair) => (x, y) => {
        if (y >= KNEES) return [x, y];
        let hold = 1;
        for (const [hx, hy] of HANDS) hold *= smooth((Math.hypot(x - hx, y - hy) - 42) / 70);
        const u = smooth((KNEES - y) / (KNEES - TOP));
        // (the hair hangs from the crown down her back to y 610, between x 388 and 516)
        const ends = smooth((y - 500) / 110) * smooth((x - 380) / 22) * smooth((524 - x) / 22) * smooth((660 - y) / 40);
        return [x + (lean * (KNEES - y) * (0.3 + 0.7 * u) + hair * ends) * hold, y];
    };
    // His headphones on her head, from behind (she wears them from the pier to first light): the
    // steel band over the crown, and at each ear the pad's foam between the hair and the dark
    // shell. The model sheet's paints (cast/akanesolo.js's PH), in the still's pixels: her head
    // is 144 wide at the ears (x 377…521 at y 440–470) and its crown is at y 367.
    const PHONES = { foam: '#f08c3a', foamShade: '#c9642a', foamLight: '#f9b168', shell: '#3a3a44', shellLight: '#6f7180', band: '#b9bcc6', bandShade: '#7c8090' };
    const EAR = { y: 462, l: 379, r: 520, mid: 449.5 };
    function phones(g, lit, wp) {
        const col = (c, k = 0.3) => lit(PHONES[c], k);
        const arc = (rx, ry, a0, a1, n = 18) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return wp(EAR.mid + rx * Math.cos(a), EAR.y + ry * Math.sin(a)); });
        // the band: a thin steel strip from cup to cup, lying on the hair a little inside its outline
        const A0 = Math.PI * 1.07, A1 = Math.PI * 1.93, out = arc(69, 91, A0, A1), inn = arc(64.5, 86.5, A1, A0);
        Cel.piece(g, { shape: [...out, ...inn], fill: col('band', 0.2), seed: 'akwin-band', line: { w: Cel.FINE }, shade: [[[...arc(69, 91, Math.PI * 1.5, A1, 9), ...arc(64.5, 86.5, A1, Math.PI * 1.5, 9)], col('bandShade', 0.5)]] });
        for (const sd of [-1, 1]) {
            const cx = sd < 0 ? EAR.l : EAR.r, E = (x, y, rx, ry, n = 14) => Cel.ellipse(x, y, rx, ry, 0, n).map((q) => [...wp(q[0], q[1]), ...q.slice(2)]);
            // the shell's back, outside; the foam between it and her hair
            Cel.piece(g, { shape: E(cx + sd * 4.5, EAR.y, 6.5, 13.5), fill: col('shell', 0.3), seed: 'akwin-shell' + sd, line: { w: Cel.FINE }, shade: [] });
            Cel.fill(g, E(cx + sd * 6.2, EAR.y - 3, 1.8, 6, 8), col('shellLight', 0.2));
            Cel.piece(g, { shape: E(cx - sd * 2.2, EAR.y, 5.6, 11.5), fill: col('foam', 0.2), seed: 'akwin-foam' + sd, line: { w: Cel.FINE }, shade: [[E(cx - sd * 4.4, EAR.y + 2, 3, 9, 10), col('foamShade', 0.4)]] });
        }
    }
    /**
     * Kneeling on the bench from behind, her hands on the glass. st:
     *   x, y, s   where the still's top left goes and its scale (default: the still's own
     *             framing on the film's 1440 × 1080)
     *   lean      the car's roll through her, radians; hair: her hair's ends swung, in pixels
     *   phones    his headphones on her head; light: (colour, k) => css, the set's light for them
     *   tint      (hex) => colour: a light of the scene over her paints (a lamp going by)
     *   shadow    a colour: only her silhouette, flat (her cast shadow, laid by the shot)
     */
    function atWindow(g, st = {}) {
        const d = CelTrace.get(WINDOW);
        if (!d) return;
        const field = st.lean || st.hair ? rolled(st.lean ?? 0, st.hair ?? 0) : null;
        const o = { x: st.x ?? 0, y: st.y ?? 0, s: st.s ?? 1440 / d.w, seed: 'akanewindow', warp: field };
        if (st.shadow) return CelTrace.draw(g, WINDOW, { ...o, paint: () => st.shadow, lines: false });
        const pr = printer(WINDOW), tint = st.tint;
        // (between two fingers the still's line swells where the glass's dark shows through: drawn
        // at that ratio the gaps fill fingers five pixels wide, so a hand's lines stop at a little over one)
        const inHand = (l) => l.hand ?? (l.hand = HAND_BOXES.some((b) => l.p.every((q) => q[0] >= b[0] && q[0] <= b[2] && q[1] >= b[1] && q[1] <= b[3])));
        CelTrace.draw(g, WINDOW, { ...o, paint: tint ? (c) => tint(pr(c)) : pr, weight: (l, usual) => (inHand(l) ? Math.min(1.2, usual) : usual) });
        if (st.phones) {
            g.save();
            CelTrace.frame(g, d, o);
            phones(g, st.light ?? ((c) => c), field ?? ((x, y) => [x, y]));
            g.restore();
        }
    }

    return { close, ready, box, boxReady, arrive, PLACE, point, eye, paint, C, NAME, SHUT, window: atWindow, windowReady };
})();
