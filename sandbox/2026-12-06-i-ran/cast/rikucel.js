// i-ran · cast · Riku's traced cels: his close-up, his back at the shelves, him on the
// carriage's bench and his eyes over the magazine. Global: RikuCel.
// Depends on styles/cel-anime/cel.js, trace.js, film.js and cast/cels/riku-close.js, riku-back.js,
// riku-seat.js, riku-window.js.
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
    const NAME = 'riku-close', LOOK = 'cel';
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
        // (st.tint: (hex) => colour, a light of the scene over his paints)
        const paint = st.tint ? (c, it) => st.tint(printed(c), it) : printed;
        CelTrace.draw(g, NAME, {
            ...o, paint, seed: 'rikucel',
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

    // ---- close at the magazine rack, his eyes over the page («The second look»)
    // Traced from the target still of him at the store's window: the head whole, the neck, the
    // sweater's collar and shoulders, the headphones round his neck. The still is the shot's
    // own framing, so the cel goes where the still has it and the set's camera is the one
    // that was moved (Konbini's 'eyes' view). It is one held drawing, and as in the genre's
    // held close-up only his eyes move: the irises go down to the page and the upper lids
    // come down over them, then up again to her.
    const WIN = 'riku-window', seenWin = new Map();
    // The hair's strokes of light and the irises' upper halves are navy on the still's black,
    // lighter than it in every channel. The print's black stands higher than their red and
    // green, so painted as measured only their blue would rise above it and they would read
    // violet: a navy keeps four fifths of its step above the black instead (as the strokes on
    // his back do), from the still's black to the black the print gives it, both measured.
    const STILL_BLACK = [14, 14, 15], PRINT_BLACK = [40, 42, 32];
    const stepped = (c) => {
        const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
        if (!(v[2] > v[0] + 12 && Math.max(...v) < 90)) return c;
        return '#' + v.map((u, i) => Math.round(PRINT_BLACK[i] + 0.8 * (u - STILL_BLACK[i])).toString(16).padStart(2, '0')).join('');
    };
    const printedWin = (c) => {
        if (typeof CelFilm === 'undefined' || !CelFilm.paint) return c;
        if (!seenWin.has(c)) seenWin.set(c, CelFilm.paint(stepped(c), LOOK, { hue: 1, white: '#ecd3bb' }));   // (this still's own white: the eyes')
        return seenWin.get(c);
    };
    const windowReady = () => typeof CelTrace !== 'undefined' && !!CelTrace.get(WIN);
    // An upper lid is hinged at the eye's two corners: `row` is the corners' row on the still
    // and `lid` how far the lid's middle comes down when the eye is on the page, as a share of
    // the lash's height over that row. `skin`: the paint above the lash, which follows it down.
    const LIDS = { eyeL: { row: 497, lid: 0.5 }, eyeR: { row: 495, lid: 0.5 }, skin: '#eea175', look: [3, 15] };
    const isLid = (d, r) => r.g && LIDS[r.g] && d.eyes[r.g] && r.c !== d.eyes[r.g].white;
    // (a tick of the traced ink that lies wholly under where the lid comes down: the edge of the
    // lash's shade on the white, which goes when the lid covers it)
    const underLid = (d, l) => {
        const E = l.g && LIDS[l.g] && d.eyes[l.g];
        return !!E && l.p.every((q) => Math.abs(q[0] - E.x) < E.rx * 0.9 && q[1] < LIDS[l.g].row - 20 && q[1] > E.y - E.ry * 1.05);
    };
    function lids(g, d, down) {
        for (const nm of ['eyeL', 'eyeR']) {
            const K = LIDS[nm], parts = d.regions.filter((r) => isLid(d, r)).filter((r) => r.g === nm), sy = 1 - K.lid * down;
            // the lash and its shade squeezed towards the corners' row, `drop` further down
            const lay = (k, col, drop = 0) => {
                g.save();
                g.translate(0, K.row + drop);
                g.scale(1, k);
                g.translate(0, -K.row);
                for (const r of parts) {
                    g.beginPath();
                    r.P.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
                    g.closePath();
                    g.fillStyle = col ?? printedWin(d.cols[r.c]);
                    g.fill();
                }
                g.restore();
            };
            // the lid's skin: everywhere the lash passes on its way down
            const n = Math.ceil((1 - sy) * 90 / 2);
            for (let i = 0; i <= n; i++) lay(1 - ((1 - sy) * i) / n, printedWin(LIDS.skin));
            // (squeezed, the lash would thin with the lid: laid twice it keeps the weight the still gives it)
            lay(sy);
            lay(sy, null, 5 * (1 - sy) / K.lid);
        }
    }
    // The headphones' band, from each cup up to the neck: its two greys, and the lines that
    // part them from the set (a line with the neck's skin on one side is the neck's own outline
    // and stays). Left out where he does not wear them: the walkman is hers from the store's
    // doors to the solo, and a framing that ends above the collar shows nothing else of them.
    const BAND = new Set(['#979088', '#54524f']);
    let bandOf = null;
    function band(d) {
        if (bandOf) return bandOf;
        bandOf = new Set(d.regions.filter((r) => BAND.has(d.cols[r.c])));
        for (const l of d.lines) {
            const sd = CelTrace.sides(WIN, l);
            if (sd.some((r) => bandOf.has(r)) && !sd.some((r) => r && d.cols[r.c] === LIDS.skin)) bandOf.add(l);
        }
        return bandOf;
    }
    // ---- the same drawing walking with the headphones on (intro B, «His face»)
    // His eyes shut: the white, the iris and the eye's own lines left out (the skin is under
    // them), and the upper lash turned over along the lower lid, its ends up at the corners and
    // its middle down where the lids meet (a calm shut eye, not a squeezed one). Squeezed to
    // two thirds it would thin, so it is laid twice.
    const SHUT = { v: -0.64, drop: 8, again: 3 };
    const dark = (c) => Math.max(parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)) < 70;
    function shutLids(g, d, pr) {
        for (const nm of ['eyeL', 'eyeR']) {
            const K = LIDS[nm], lash = d.regions.filter((r) => r.g === nm && isLid(d, r) && dark(d.cols[r.c]));
            for (const dy of [0, SHUT.again]) {
                g.save();
                g.translate(0, K.row + SHUT.drop + dy);
                g.scale(1, SHUT.v);
                g.translate(0, -K.row);
                for (const r of lash) {
                    g.beginPath();
                    r.P.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
                    g.closePath();
                    g.fillStyle = pr(d.cols[r.c], r);
                    g.fill();
                }
                g.restore();
            }
        }
    }
    // a small shut smile where the still's mouth is a little open (its box: 645…702, 670…722)
    const SMILE = [[643, 690], [660, 700], [683, 701], [703, 689]];
    // The headphones on his ears (cast/phonescel.js), in the paints of the pair the still has
    // round his neck. His head is turned a quarter to screen right, so it is his right ear's cup
    // that is seen (his ear: x 318…395, y 495…640; the cup is the still's own size, 184 across).
    // The band goes up over his hair and under it near the crown: the locks it goes under are
    // laid over its end in the hair's black.
    const CUP = { x: 352, y: 566, R: 92, Rf: 84, sin: 0.5, cos: 0.866, foam: 24, deep: 62, side: -1 };
    const BAND_ON = { x: 551, y: 566, a: 236, b: 448, from: 0.266, to: 1.02, w0: 19, w1: 15 };
    const PHONE_PAINTS = { foam: '#c1541e', foamShade: '#9e3c14', foamLight: '#c1541e', shell: '#54524f', shellLight: '#979088', band: '#979088', bandShade: '#54524f' };
    const HAIR = '#0e0e0f', TUFTS = [[[402, 218, 1], [430, 142, 1], [444, 176, 1], [462, 150, 1], [456, 216, 1]]];
    function phonesOn(g, d, o, pr, ph) {
        if (typeof PhonesCel === 'undefined') return;
        const wp = o.warp ?? ((x, y) => [x, y]);
        g.save();
        CelTrace.frame(g, d, o);
        PhonesCel.draw(g, { cup: CUP, band: BAND_ON, lead: ph.lead ?? 940 }, { paints: PHONE_PAINTS, light: (c) => pr(c), warp: o.warp, sway: ph.sway, seed: 'rkw-' });
        for (const tf of TUFTS) Cel.fill(g, tf.map((q) => [...wp(q[0], q[1]), ...q.slice(2)]), pr(HAIR));
        g.restore();
    }
    /**
     * The close-up at the rack, three quarters, facing right. st:
     *   x, y, s, at  the drawing's point `at` (default its top left) lands on (x, y), scaled by s
     *              (default: the still's own framing on the film's 1440 × 1080)
     *   up 0..1    his eyes: 0 on the page (irises down, lids lowered), 1 on her (the still's drawing)
     *   wide 0..1  the eyes open a little further, from the lower lids (the look that holds). The
     *              irises open with them: shrunk about their own middles they would leave the
     *              lash, and a sliver of white would show over each
     *   look       [dx, dy]: the irises turned, in the drawing's pixels (with up: 1)
     *   lightT     the eyes' lights shimmer
     *   tint       (hex, item) => colour: a light of the scene over his paints (item: the region,
     *              or the iris's tone, it is asked for)
     *   warp       (x, y) => [x, y], as CelTrace.draw takes it (his hair in a gust): zero over the face
     *   phones     false: without the headphones' band (for a framing that ends above the collar);
     *              { on: true, sway, lead }: worn, the cup on his right ear, the band over his hair,
     *              the lead down to the row `lead` (the pair round his neck is out of such a frame)
     *   shut       his eyes shut; mouth: 'smile', a small shut smile in place of the still's mouth
     *   rot        the whole drawing turned about `at`, radians (a nod)
     *   over       (g, { nm, cx, cy, rx, ry }) => {}: what each iris gives back, painted inside it
     */
    function windowClose(g, st = {}) {
        const d = CelTrace.get(WIN);
        if (!d) return;
        const up = Math.min(1, Math.max(0, st.up ?? 1)), down = 1 - up, wide = down > 0 ? 0 : st.wide ?? 0;
        const paint = st.tint ? (c, it) => st.tint(printedWin(c), it) : printedWin;
        const o = { x: st.x ?? 0, y: st.y ?? 0, s: st.s ?? 1080 / d.h, at: st.at, rot: st.rot, seed: 'rikuwin', paint, warp: st.warp };
        const eye = (nm) => { const E = d.eyes[nm]; return { about: [E.x, E.y + E.ry], sx: 1 + 0.02 * wide, sy: 1 + 0.05 * wide }; };
        const worn = st.phones && st.phones.on ? st.phones : null, smile = st.mouth === 'smile';
        const off = st.phones === false || worn ? band(d) : null;
        // (with the lids down, the lash and its shade are painted by `lids`, lowered; shut, by `shutLids`)
        const lidded = st.shut ? (it) => !(it.g && LIDS[it.g]) : down > 0 ? (it) => (it.eye ? true : it.p ? !underLid(d, it) : !isLid(d, it)) : null;
        const group = wide > 0 && !st.shut ? { eyeL: eye('eyeL'), eyeR: eye('eyeR') } : {};
        if (smile) group.mouth = { skip: 1 };
        CelTrace.draw(g, WIN, {
            ...o, group,
            eye: { look: down > 0 ? [LIDS.look[0] * down, LIDS.look[1] * down] : st.look ?? [0, 0], lightT: st.lightT, line: 2.2, over: st.over },
            only: lidded || off ? (it) => (!lidded || lidded(it)) && !(off && off.has(it)) : null,
            between: st.shut || smile || down > 0 ? (gg) => {
                if (st.shut) shutLids(gg, d, paint); else if (down > 0) lids(gg, d, down);
                if (smile) Cel.line(gg, SMILE, { w: Cel.LINE / (o.s || 1), seed: 'rkw-smile' });
            } : null,
        });
        if (worn) phonesOn(g, d, o, paint, worn);
    }

    return { close, ready, back, backReady, seat, seatReady, window: windowClose, windowReady, NAME };
})();
