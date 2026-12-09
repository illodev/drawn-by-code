// i-ran · cast · Akane's traced cels: her close-up (close) and her with the box (box). Global: AkaneCel.
// Depends on styles/cel-anime/cel.js, trace.js, film.js and cast/cels/akane-close.js, akane-box.js.
//
// The drawing is traced (engine/trace.py) from the target still the user supplied for «Her
// eyes»: hair, face, lashes, whites, collar. The still carries a cross-filter's rays and a glow
// over both eyes, which are effects the film adds itself (CelFilm.sparkle), so the irises'
// tones are not traced: each is set from measurements read under a grid (engine/reference.mjs
// grid, 4×), in the drawing's pixels from the iris's centre.
const AkaneCel = (() => {
    const NAME = 'akane-close', LOOK = 'print';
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

    /**
     * The close-up from in front, head and shoulders. st:
     *   x, y, s, at  the drawing's point `at` (default its top left) lands on (x, y), scaled by s
     *                (default: the still's own framing on the film's 1440 × 1080)
     *   open 0..1    the lids (1: as traced); look [dx, dy]: the irises turned, in the drawing's pixels
     *   lightT       the eyes' lights shimmer; rings, ringT: the rings of the hypnosis
     *   blush 0..1   the cheeks' hatching (default 1, as traced)
     * Returns the frame it drew in ({ x, y, s, at }), for what the shot lays over it.
     */
    function close(g, st = {}) {
        const d = CelTrace.get(NAME);
        if (!d) return null;
        setup();
        const o = { x: st.x ?? 0, y: st.y ?? 0, s: st.s ?? 1080 / d.h, at: st.at ?? [0, 0] };
        const open = st.open ?? 1, blush = st.blush ?? 1;
        // a lid lowers towards the lower lid: the eye's part is squeezed from above
        const eye = (nm) => { const E = d.eyes[nm]; return { about: [E.x, E.y + E.ry], sy: 0.72 + 0.28 * open }; };
        CelTrace.draw(g, NAME, {
            ...o, paint: printed, seed: 'akanecel',
            group: { eyeL: eye('eyeL'), eyeR: eye('eyeR'), blush: blush > 0 ? { alpha: blush } : { skip: 1 } },
            eye: { look: st.look, lightT: st.lightT, rings: st.rings ?? 0, ringT: st.ringT ?? 0 },
        });
        return o;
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

    return { close, ready, box, boxReady, arrive, PLACE, point, eye, paint, C, NAME };
})();
