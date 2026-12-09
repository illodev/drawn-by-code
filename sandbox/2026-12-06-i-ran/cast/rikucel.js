// i-ran · cast · Riku's close-up as a traced cel. Global: RikuCel.
// Depends on styles/cel-anime/cel.js, trace.js, film.js and cast/cels/riku-close.js.
//
// The drawing is traced (engine/trace.py) from the target still the user supplied for this shot:
// its paints, its shade shapes, its hair lights and its ink are that still's, measured, and the
// kit inks them with its own pencil. Its colours are the still's, which is a finished frame, so
// each is painted with the colour that lands on it under the film's finish (CelFilm.paint).
//
// It is one drawing, moved the way limited animation moves a held cel: the eyes and the mouth are
// named parts that open, the irises shrink and fill with rings, the blush fades in, the whole cel
// jumps for two drawings at a start, and the genre's marks (a bead of sweat, three ticks) are
// drawn over it.
const RikuCel = (() => {
    const NAME = 'riku-close', LOOK = 'print';
    const C = { blush: '#e58a6d', sweat: '#cfe9f4', sweatShade: '#8fc0d8', sweatLine: '#3f6f8c' };
    const seen = new Map();
    const printed = (c) => {
        if (typeof CelFilm === 'undefined' || !CelFilm.paint) return c;
        if (!seen.has(c)) seen.set(c, CelFilm.paint(c, LOOK, { hue: 1, white: '#ebbd91' }));   // (the still's own white, measured)
        return seen.get(c);
    };
    const ready = () => typeof CelTrace !== 'undefined' && !!CelTrace.get(NAME);
    const seg = (x0, y0, x1, y1, bow = 0) => [[x0, y0], [(x0 + x1) / 2 - (y1 - y0) * bow, (y0 + y1) / 2 + (x1 - x0) * bow], [x1, y1]];

    /**
     * The close-up in three quarters, facing right, down to the chest. st:
     *   x, y, s      where the drawing's top left goes and its scale (default: the still's own
     *                framing on the film's 1440 × 1080)
     *   awe 0..1     the eyes open further, the irises shrink, the mouth opens
     *   jolt 0..1    the whole cel jumps (a start)
     *   blush 0..1   the cheeks' hatching and its soft patch
     *   sweat 0..1   the bead of sweat on his hair, sliding down
     *   shock 0..1   the three ticks by his head
     *   rings, ringT the rings of the hypnosis in his irises; lightT: the eyes' lights shimmer
     *   look [dx, dy] the irises turned, in the drawing's pixels
     */
    function close(g, st = {}) {
        const d = CelTrace.get(NAME);
        if (!d) return;
        const awe = st.awe ?? 0, jolt = st.jolt ?? 0, blush = Math.min(1, st.blush ?? 0);
        const s0 = st.s ?? 1080 / d.h, s = s0 * (1 + 0.012 * jolt);
        // (the jump is about his collar, so the shoulders stay in the frame's bottom edge)
        const o = { x: (st.x ?? 0) - 600 * (s - s0), y: (st.y ?? 0) - 9 * jolt * s0 - 700 * (s - s0), s };
        // an eye opens upwards from its lower lid
        const eye = (nm) => { const E = d.eyes[nm]; return { about: [E.x, E.y + E.ry], sx: 1 + 0.025 * awe, sy: 1 + 0.06 * awe }; };
        CelTrace.draw(g, NAME, {
            ...o, paint: printed, seed: 'rikucel',
            group: {
                eyeL: eye('eyeL'), eyeR: eye('eyeR'),
                mouth: { about: [661, 598], sx: 0.9 + 0.3 * awe, sy: 0.72 + 0.7 * awe },
                blush: blush > 0 ? { alpha: blush } : { skip: 1 },
            },
            eye: { wide: awe, rings: st.rings ?? 0, ringT: st.ringT ?? 0, lightT: st.lightT, look: st.look },
            between: blush > 0 ? (g2) => {
                g2.save();
                g2.globalAlpha *= 0.42 * blush;
                Cel.fill(g2, Cel.ellipse(553, 519, 36, 15, -0.06, 12), printed(C.blush));
                Cel.fill(g2, Cel.ellipse(731, 508, 21, 12, 0.05, 12), printed(C.blush));
                g2.restore();
            } : null,
        });
        const sw = st.sweat ?? 0, sh = st.shock ?? 0;
        if (!(sw > 0) && !(sh > 0)) return;
        g.save();
        CelTrace.frame(g, d, o);
        if (sw > 0) {
            // the genre's bead of sweat: a big drop on the hair at the back of his head, sliding
            // down, and a small one that follows it
            const u = Math.min(1, sw), x = 352 - 9 * u, y = 262 + 66 * u, k = 4.6;
            const drop = (x, y, k, seed) => {
                Cel.piece(g, {
                    shape: [[x, y - 13 * k, 1], [x + 5 * k, y - 3 * k], [x + 5.5 * k, y + 3 * k], [x, y + 7 * k], [x - 5.5 * k, y + 3 * k], [x - 5 * k, y - 3 * k]], fill: C.sweat, seed, line: { w: Cel.FINE, color: C.sweatLine },
                    shade: [[[[x - 6 * k, y + 1.5 * k], [x, y + 3.6 * k], [x + 6 * k, y + 0.5 * k], [x + 6 * k, y + 9 * k], [x - 6 * k, y + 9 * k]], C.sweatShade]],
                });
                Cel.fill(g, Cel.ellipse(x - 1.7 * k, y - 1.2 * k, 1.25 * k, 2.7 * k, 0.2, 8), '#ffffff');
                if (k > 3) Cel.fill(g, Cel.ellipse(x + 2.2 * k, y + 3.6 * k, 0.6 * k, 0.8 * k, 0, 6), '#ffffff');
            };
            drop(x, y, k, 'sw');
            drop(x + 30, y - 66, k * 0.42, 'sw2');
        }
        if (sh > 0) {
            // the genre's mark for a start: three small ticks radiating by the head
            const u = Math.min(1, sh), cx = 668, cy = 318;
            for (const [i, [a, r0, len, bow]] of [[-0.2, 236, 44, 0.04], [-0.52, 250, 66, -0.03], [-0.86, 252, 40, 0.05]].entries()) {
                const c = Math.cos(a), sn = Math.sin(a), r1 = r0 + len * (0.45 + 0.55 * u);
                Cel.line(g, seg(cx + c * r0, cy + sn * r0, cx + c * r1, cy + sn * r1, bow), { wLocal: Math.max(Cel.local(g, Cel.LINE), 4), seed: 'sk' + i, taper: [0.2, 0.7], tip: 0.1, press: 0 });
            }
        }
        g.restore();
    }

    return { close, ready, NAME };
})();
