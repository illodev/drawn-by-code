// i-ran · cast · Akane's close-up as a traced cel. Global: AkaneCel.
// Depends on styles/cel-anime/cel.js, trace.js, film.js and cast/cels/akane-close.js.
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
    const seen = new Map();
    const printed = (c) => {
        if (typeof CelFilm === 'undefined' || !CelFilm.paint) return c;
        if (!seen.has(c)) seen.set(c, CelFilm.paint(c, LOOK, { hue: 1 }));
        return seen.get(c);
    };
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
    /** A point of the drawing (its pixels) on the screen, for a frame `o` that close() returned. */
    const point = (o, p) => [o.x + (p[0] - o.at[0]) * o.s, o.y + (p[1] - o.at[1]) * o.s];
    /** An eye as measured: { x, y, rx, ry, pupil, lights } (lights and pupil from its centre). */
    const eye = (nm) => { const E = CelTrace.get(NAME).eyes[nm]; return { x: E.x, y: E.y, rx: E.rx, ry: E.ry, ...EYES[nm] }; };
    const paint = (c) => printed(c);

    return { close, ready, point, eye, paint, C, NAME };
})();
