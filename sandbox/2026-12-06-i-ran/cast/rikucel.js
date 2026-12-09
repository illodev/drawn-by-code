// i-ran · cast · Riku's traced cels: his close-up, his back at the shelves and him on the
// carriage's bench. Global: RikuCel.
// Depends on styles/cel-anime/cel.js, trace.js, film.js and cast/cels/riku-close.js, riku-back.js,
// riku-seat.js.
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

    // ---- from behind, at the shelves («The video shop»)
    // Traced from the target still of that shot, whole: his hair as the still has it against
    // the tapes (and by hand where it crosses the shelves' shadows, which are as black as it
    // is), the tee with its shade and folds, both arms, the hand at the row, the walkman on
    // his belt, the jeans to the knees. The still is the film's own frame redrawn, so the cel
    // goes where the still has it and stands on the film's set as it stands on the still's.
    const BACK = 'riku-back', seenBack = new Map();
    // (the still's black, L* 11.6, is deeper than the film's print goes, L* 17.7: the strokes of
    // light in his hair, L* 23 on the still, keep their step above the black instead of sinking into it)
    const LIFTED = { '#373027': '#433b30' };
    const printedBack = (c) => {
        if (typeof CelFilm === 'undefined' || !CelFilm.paint) return c;
        if (!seenBack.has(c)) seenBack.set(c, CelFilm.paint(LIFTED[c] ?? c, LOOK, { hue: 1, white: '#fdcf9d' }));   // (this still's own white, measured)
        return seenBack.get(c);
    };
    const backReady = () => typeof CelTrace !== 'undefined' && !!CelTrace.get(BACK);
    const smooth = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
    // His weight on one leg, as a field over the still's pixels (CelTrace's `warp`). From
    // behind, a weight shift is the pelvis going over the standing foot and tipping (that hip
    // up), the shoulders tipping the other way, and the head leaning after it. Each is a
    // smooth share of the height, so paints and ink bend together; and the field is nothing
    // round the hand at the row, which stays on its spine while the arm gives.
    //   w     −1 (his weight on his left leg, the screen's left) … 1 (on his right)
    //   lean  his head's lean about the nape, in radians (negative: to his left)
    const HAND = [987, 610], NAPE = [822, 534], MID = 835, HIPS = 830, FEET = 1500;
    const stance = (w, lean) => (x, y) => {
        const hold = smooth((Math.hypot(x - HAND[0], y - HAND[1]) - 28) / 55);
        const share = y >= HIPS ? (FEET - y) / (FEET - HIPS) : 0.7 + 0.3 * smooth((y - 560) / 270);
        const dx = 11 * w * share, dy = (-0.06 * smooth((y - 690) / 110) + 0.03 * (1 - smooth((y - 620) / 90))) * w * (x - MID);
        let X = x + dx * hold, Y = y + dy * hold;
        const k = lean * smooth((548 - y) / 40);
        if (k) {
            const ax = NAPE[0] + 7.7 * w, c = Math.cos(k), sn = Math.sin(k), px = X - ax, py = Y - NAPE[1];
            X = ax + px * c - py * sn;
            Y = NAPE[1] + px * sn + py * c;
        }
        return [X, Y];
    };
    /**
     * His back at the shelves, down to the knees. st:
     *   x, y, s   where the still's top left goes and its scale (default: the still's own
     *             framing on the film's 1440 × 1080, which is the shop's wall view)
     *   weight    −1…1, lean: see `stance` (default: the still's own pose)
     *   tint      (hex) => colour: a light of the scene over his paints (the green light going by)
     */
    function back(g, st = {}) {
        const d = CelTrace.get(BACK);
        if (!d) return;
        const w = st.weight ?? 0, lean = st.lean ?? 0, tint = st.tint;
        CelTrace.draw(g, BACK, {
            x: st.x ?? 0, y: st.y ?? 0, s: st.s ?? 1080 / d.h, seed: 'rikuback',
            paint: tint ? (c) => tint(printedBack(c)) : printedBack,
            warp: w || lean ? stance(w, lean) : null,
        });
    }

    // ---- on the carriage's bench («The last train»)
    // Traced from the target still of that shot (read three times enlarged: he is small in it),
    // whole: his face turned to her in three quarters with its iris apart, the hair with its
    // strokes of light, the tee with its gull and folds, both arms, the two hands on his
    // thighs with their fingers and nails, the belt, the jeans to the frame's bottom. The
    // carriage's camera has the still's lens (sets/night.js), so the cel goes where the still
    // has it and sits on the film's bench as it sits on the still's.
    const SEAT = 'riku-seat', seenSeat = new Map();
    // (the hair's strokes of light are lines of their own colours, L* 19–23 over a black of L* 13:
    // like the back view's they are lifted so the print's black does not swallow them)
    const stroke = (c) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return Math.max(...v) < 0x40 && Math.max(...v) - Math.min(...v) < 16 && Math.max(...v) > 0x2a ? '#' + v.map((u) => Math.round(u * 1.22 + 6).toString(16).padStart(2, '0')).join('') : c; };
    const printedSeat = (c, it) => {
        if (typeof CelFilm === 'undefined' || !CelFilm.paint) return c;
        const k = it && it.p ? stroke(c) : c;
        if (!seenSeat.has(k)) seenSeat.set(k, CelFilm.paint(k, LOOK, { hue: 1, white: '#f4cc9c' }));   // (this still's own white: the gull on his tee)
        return seenSeat.get(k);
    };
    const seatReady = () => typeof CelTrace !== 'undefined' && !!CelTrace.get(SEAT);
    // The car's roll through a seated body, as a field over the still's pixels: his hips stay on
    // the cushion and everything above them leans a little about them, more the higher it is;
    // the hands lie on his thighs, below the hips' line, and stay.
    const HIPS_SEAT = 960, CROWN_SEAT = 506;
    const rolled = (lean) => (x, y) => { const u = smooth((HIPS_SEAT - y) / (HIPS_SEAT - CROWN_SEAT)); return [x + lean * (HIPS_SEAT - y) * (0.35 + 0.65 * u), y]; };
    /**
     * Sitting on the bench, turned to the window in three quarters, his hands on his thighs. st:
     *   x, y, s   where the still's top left goes and its scale (default: the still's own
     *             framing on the film's 1440 × 1080)
     *   lean      the car's roll through him, radians (his upper body about his hips)
     *   blink     0…1, the lids coming down
     *   look      [dx, dy] the iris turned, in the still's pixels
     *   tint      (hex) => colour: a light of the scene over his paints (a lamp going by)
     *   shadow    a colour: only his silhouette, flat (his cast shadow, laid by the shot)
     */
    // His face is 60 pixels wide in this shot. Its lines keep the widths they were traced with
    // (at the kit's one weight the eye fills with ink), between a hair's and a lash's.
    const FACE = [786, 566, 852, 640];
    const within = (l, b) => l.p.every((q) => q[0] >= b[0] && q[0] <= b[2] && q[1] >= b[1] && q[1] <= b[3]);
    const inFace = (l) => l.face ?? (l.face = within(l, FACE));
    // (between two fingers the still's line swells where the seat's dark shows through: drawn at
    // that ratio the gaps fill fingers six pixels wide, so a hand's lines stop at a little over one)
    const HANDS_SEAT = [[640, 890, 740, 1010], [760, 930, 890, 1050]];
    const inHand = (l) => l.hand ?? (l.hand = HANDS_SEAT.some((b) => within(l, b)));
    // His far eye, five pixels wide on the still: read pixel by pixel under a grid (its patch is
    // left as skin in the cel's recipe). The white's sliver on the near side, the iris edge-on
    // (dark above, the grey of its lower third), the lash over it.
    const FAR = { x: 797.9, y: 597.6, rx: 2.2, ry: 6.4, white: [800.5, 596.3, 1.25, 4.8], low: [798.3, 601.4, 1.5, 2.3], lash: [[795.6, 591.9], [798, 590.7], [801.8, 591.8]], lid: [[795.4, 599.6], [798.4, 601], [801.8, 599.8]] };
    function seat(g, st = {}) {
        const d = CelTrace.get(SEAT);
        if (!d) return;
        const field = st.lean ? rolled(st.lean) : null;
        const o = { x: st.x ?? 0, y: st.y ?? 0, s: st.s ?? 1440 / d.w, seed: 'rikuseat', warp: field };
        if (st.shadow) return CelTrace.draw(g, SEAT, { ...o, paint: () => st.shadow, lines: false, group: { eye: { skip: 1 } } });
        const E = d.eyes.eye, tint = st.tint, blink = Math.min(1, st.blink ?? 0), pr = tint ? (c, it) => tint(printedSeat(c, it)) : printedSeat;
        CelTrace.draw(g, SEAT, {
            ...o, paint: pr,
            // (the lid comes down on the lower one: the eye's part is squeezed from above; the eye
            // rides the car's roll with the head, as one piece)
            group: { eye: { about: [E.x, E.y + E.ry], sy: 1 - 0.82 * blink, ride: 1 } },
            eye: { look: st.look, lightT: st.lightT, line: 0.5 },
            weight: (l, usual) => (inFace(l) ? Math.min(1.2, Math.max(0.42, l.w / d.lineW)) : inHand(l) ? Math.min(1.2, usual) : usual),
            between: (gg) => {
                const [fx, fy] = field ? field(FAR.x, FAR.y) : [FAR.x, FAR.y], dx = fx - FAR.x, dy = fy - FAR.y, at = (pts) => pts.map((q) => [q[0] + dx, q[1] + dy]);
                if (blink > 0.5) return Cel.line(gg, at(FAR.lid), { w: Cel.LINE * 0.5, seed: 'rikuseat-lid', press: 0 });
                const sy = 1 - 0.82 * blink, base = FAR.y + FAR.ry, sq = (y) => base + (y - base) * sy;
                Cel.fill(gg, Cel.ellipse(FAR.white[0] + dx, sq(FAR.white[1]) + dy, FAR.white[2], FAR.white[3] * sy, 0, 10), pr(d.cols[E.white]));
                Cel.fill(gg, Cel.ellipse(FAR.x + dx, sq(FAR.y) + dy, FAR.rx, FAR.ry * sy, 0, 12), pr(E.dark));
                Cel.fill(gg, Cel.ellipse(FAR.low[0] + dx, sq(FAR.low[1]) + dy, FAR.low[2], FAR.low[3] * sy, 0, 8), pr('#8e8a74'));
                Cel.line(gg, at(FAR.lash).map((q) => [q[0], sq(q[1] - dy) + dy]), { w: Cel.LINE * 0.6, seed: 'rikuseat-lash', press: 0 });
            },
        });
    }

    return { close, ready, back, backReady, seat, seatReady, NAME };
})();
