// i-ran · cast · the pair hand in hand above the clouds, from the front, traced. Global: PairCel.
// Depends on styles/cel-anime/cel.js, trace.js, film.js and cast/cels/pair-air.js.
//
// One drawing of both (their hands are one clasp), traced (engine/trace.py) from the target
// still the user supplied for «Through the aurora», read three times enlarged: her hair with
// its strands and loose ends, both faces, the collar, the puffed sleeves, the dress with its
// folds and its rim of light, his tee with the gull, his trousers, the clasp, both fists, her
// sandals, his shoes. The view's camera has the still's lens (sets/air.js, VIEWS.aurora), so
// the cel goes where the still has it and both stand on the film's ground.
//
// What the trace leaves to this file, measured on the still's pixels: her open mouth (twelve
// pixels by seven, no line under it) and her hair clip, both blanked in the cel's recipe.
const PairCel = (() => {
    const NAME = 'pair-air', LOOK = 'cel';
    const smooth = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
    const ready = () => typeof CelTrace !== 'undefined' && !!CelTrace.get(NAME);
    // (the strokes of light on his black hair are lines of their own colours, a little over the
    // black: lifted so the print's black does not swallow them, as on his other cels)
    const stroke = (c) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return Math.max(...v) < 0x40 && Math.max(...v) - Math.min(...v) < 16 && Math.max(...v) > 0x2a ? '#' + v.map((u) => Math.round(u * 1.22 + 6).toString(16).padStart(2, '0')).join('') : c; };
    const seen = new Map();
    const printed = (c, it) => {
        if (typeof CelFilm === 'undefined' || !CelFilm.paint) return c;
        const k = it && it.p ? stroke(c) : c;
        if (!seen.has(k)) seen.set(k, CelFilm.paint(k, LOOK, { hue: 1, white: '#f0d9bd' }));   // (this still's own white: the whites of his eyes)
        return seen.get(k);
    };

    // ---- the leap, as a field over the still's pixels
    // Each of them goes up and comes down whole (she on the left of the clasp, he on its right;
    // across the clasp the two heights blend, and the arms give). What hangs comes after: the
    // ends of her hair, her skirt's hem (which opens as it lifts), his tee's hem, his hair.
    const CLASP = [690, 745];
    const leap = (st) => {
        const upA = st.upA ?? 0, upR = st.upR ?? 0, hairA = st.hairA ?? 0, hemA = st.hemA ?? 0, teeR = st.teeR ?? 0, hairR = st.hairR ?? 0;
        return (x, y) => {
            const wr = smooth((x - CLASP[0]) / (CLASP[1] - CLASP[0])), wa = 1 - wr;
            let dx = 0, dy = -(upA * wa + upR * wr);
            if (wa > 0) {
                // (the long lock over her shoulder, x 580…650, down to y 565; the hem at y 800, her legs under it)
                const lock = smooth((x - 578) / 14) * smooth((652 - x) / 14) * smooth((y - 410) / 130) * smooth((600 - y) / 30);
                const hem = smooth((y - 650) / 160) * smooth((880 - y) / 50);
                dy += wa * (hairA * lock + hemA * hem);
                dx += wa * (Math.max(0, -hemA) * 0.5 * hem * (x - 565)) / 130;
            }
            if (wr > 0) {
                const tee = smooth((y - 480) / 110) * smooth((640 - y) / 35), top = smooth((300 - y) / 60);
                dy += wr * (teeR * tee + hairR * top);
            }
            return [x + dx, y + dy];
        };
    };

    // ---- her mouth, from the pixels' own values (the still's box 538…556 × 398…412)
    // An open smile: the upper lip's line from corner to corner (dark at the corners), the red
    // inside under it with the tongue's lighter patch low on the right, no line under it, and the
    // small mark under the lower lip. open: 1 as on the still, 0 the lips together.
    const MOUTH = { top: 401.2, l: 541, r: 552, red: '#b8584c', tongue: '#cb6c5c', line: '#4a1f14', mark: '#8e552d' };
    function mouth(g, pr, open, dx, dy) {
        const k = Math.max(0.12, open), Y = (y) => MOUTH.top + (y - MOUTH.top) * k + dy, X = (x) => x + dx;
        const inside = [[X(541.2), Y(401.2), 1], [X(551.8), Y(401.2), 1], [X(550.6), Y(405.6)], [X(547.2), Y(407.9)], [X(543.8), Y(406.4)]];
        if (k > 0.3) {
            Cel.fill(g, inside, pr(MOUTH.red));
            Cel.within(g, inside, () => Cel.fill(g, Cel.ellipse(X(547.4), Y(406), 2.5, 1.5 * k, 0, 10), pr(MOUTH.tongue)));
            Cel.line(g, [[X(541.3), Y(401.3)], [X(542.4), Y(404)], [X(543.7), Y(406.3)]], { w: Cel.LINE * 0.45, color: pr(MOUTH.line), press: 0, taper: [0, 0.5], seed: 'pair-mouth-l' });
            Cel.line(g, [[X(551.8), Y(401.3)], [X(551.3), Y(403.6)], [X(550.5), Y(405.5)]], { w: Cel.LINE * 0.45, color: pr(MOUTH.line), press: 0, taper: [0, 0.5], seed: 'pair-mouth-r' });
        }
        // (closed, the line curls up at its corners: the smile stays)
        const lift = (1 - k) * 1.2;
        Cel.line(g, [[X(540.6), MOUTH.top + dy - lift], [X(543.5), MOUTH.top + dy + 0.1], [X(546.5), MOUTH.top + dy + 0.25 * (1 - k)], [X(549.5), MOUTH.top + dy + 0.1], [X(552.3), MOUTH.top + dy - lift]], { w: Cel.LINE * 0.5, color: pr(MOUTH.line), press: 0, taper: [0.1, 0.1], tip: 0.6, seed: 'pair-mouth-t' });
        Cel.line(g, [[X(545.2), 410.2 + dy], [X(546.5), 410.5 + dy], [X(547.7), 410.2 + dy]], { w: Cel.LINE * 0.5, color: pr(MOUTH.mark), press: 0, seed: 'pair-mouth-m' });
    }
    // ---- her hair clip (the still's box 586…608 × 354…367): a small cream bar with a lumpy top,
    // its lower edge in shade, the dark of the hair under it
    const CLIP = { cream: '#d2b086', shade: '#a2835e', under: '#3a2018' };
    function clip(g, pr, dx, dy) {
        const at = (pts) => pts.map((q) => [q[0] + dx, q[1] + dy, q[2]]);
        const bar = at([[588.2, 359], [588.8, 357], [590.5, 356.2], [593, 355.4], [595.5, 356.3], [598, 356.5], [600.5, 355.9], [603, 356.6], [604.8, 358.5], [604.6, 361], [603, 362], [596, 362.2], [590, 362], [588.6, 361]]);
        Cel.piece(g, { shape: bar, fill: pr(CLIP.cream), shade: [[at([[588, 360.5, 1], [605, 360.3, 1], [605, 363, 1], [588, 363, 1]]), pr(CLIP.shade)]], line: false, seed: 'pair-clip' });
        Cel.line(g, at([[589, 362.5], [596, 362.8], [604.4, 362.4]]), { w: Cel.LINE * 0.55, color: pr(CLIP.under), press: 0, seed: 'pair-clip-u' });
    }

    // The lines between fingers, a pixel wide and lighter than the outline: too faint for the
    // tracer's ink, so they are laid by hand from the still's rows (her right fist's three
    // fingers; on the clasp, the three fingers of the hand that lies over the other). A little
    // darker and wider than the still has them: at its own value a line of one pixel is gone
    // under the film's grain.
    const CREASES = [
        { p: [[495.2, 664.2], [496.2, 666.4], [498.6, 671.4]], c: '#5a2c10', w: 0.62 },
        { p: [[499.4, 664.4], [501, 668], [503, 672], [504.6, 675.4]], c: '#5a2c10', w: 0.62 },
        { p: [[504, 665], [506, 668], [507.4, 671.5], [508, 675.6]], c: '#5a2c10', w: 0.62 },
        { p: [[705, 578], [708.5, 582], [712, 586]], c: '#5a2c10', w: 0.6 },
        { p: [[708.4, 576.6], [711, 579.6], [713.4, 582.6]], c: '#633319', w: 0.55 },
        { p: [[710.2, 574.2], [713, 576.8], [716, 579.6]], c: '#633319', w: 0.55 },
    ];
    function creases(g, pr, at) {
        CREASES.forEach((k, i) => Cel.line(g, k.p.map((q) => at(q[0], q[1])), { w: Cel.LINE * k.w, color: pr(k.c), press: 0, seed: 'pair-crease' + i }));
    }

    // Faces of 90 pixels: their lines keep the widths they were traced with, between a hair's and
    // a lash's (at the kit's one weight the eyes fill with ink). Hands and feet: between two
    // fingers the still's line swells, so a hand's lines stop at a little over one.
    const FACES = [[505, 350, 590, 420], [795, 285, 878, 345]];
    const HANDS = [[668, 545, 752, 612], [478, 625, 540, 690], [903, 575, 958, 632], [525, 990, 590, 1056], [566, 850, 604, 886]];
    const within = (l, b) => l.p.every((q) => q[0] >= b[0] && q[0] <= b[2] && q[1] >= b[1] && q[1] <= b[3]);
    const inFace = (l) => l.face ?? (l.face = FACES.some((b) => within(l, b)));
    const inHand = (l) => l.hand ?? (l.hand = HANDS.some((b) => within(l, b)));
    const HER = ['aEyeL', 'aEyeR'], HIS = ['rEyeL', 'rEyeR'];

    const RIM = { '#f7e29f': '#8fa885', '#e4bf59': '#e7ac7c' };
    const lumOf = (c) => 0.3 * parseInt(c.slice(1, 3), 16) + 0.59 * parseInt(c.slice(3, 5), 16) + 0.11 * parseInt(c.slice(5, 7), 16);
    const unrim = (c, it) => (it && it.e ? (lumOf(c) > 105 ? '#4a3329' : c) : RIM[c] ?? c);

    /**
     * The two of them, hand in hand, coming at the camera. st:
     *   x, y, s      where the still's top left goes and its scale (default: the still's own
     *                framing on the film's 1440 × 1080)
     *   upA, upR     how far each is off the ground, in the still's pixels (a leap's height)
     *   hairA, hemA  her hair's ends and her skirt's hem against her body (negative: lifted)
     *   teeR, hairR  his tee's hem and his hair, the same
     *   blinkA, blinkR  0…1, the lids coming down
     *   mouth        her mouth: 1 open as on the still, 0 closed
     *   lookA, lookR [dx, dy] their irises turned, in the still's pixels; lightT: the lights' shimmer
     *   tint         (hex, item) => colour: a light of the scene over their paints (a curtain going by);
     *                item.e is set on a traced line of colour, which a wash of light should leave dark
     *   rim          false: without the still's rim of light (see below)
     *   shadow       a colour: only their silhouette, flat
     */
    function air(g, st = {}) {
        const d = CelTrace.get(NAME);
        if (!d) return;
        const moving = ['upA', 'upR', 'hairA', 'hemA', 'teeR', 'hairR'].some((k) => st[k]);
        const field = moving ? leap(st) : null, at = (x, y) => (field ? field(x, y) : [x, y]);
        const o = { x: st.x ?? 0, y: st.y ?? 0, s: st.s ?? 1440 / d.w, seed: 'pairair', warp: field };
        const skip = Object.fromEntries([...HER, ...HIS].map((nm) => [nm, { skip: 1 }]));
        if (st.shadow) return CelTrace.draw(g, NAME, { ...o, paint: () => st.shadow, lines: false, group: skip });
        // (st.rim === false: away from the still's own light. The still's two walk on a ring of light
        // and its glow rims them: pale paints along her dress's edge and his arm, pale lines round
        // their outline. On a dark street those read as a light edge round each of them, so there
        // the rim's paints take the paint beside them and its pale lines the line's brown.)
        const flat = st.rim === false ? (c, it) => printed(unrim(c, it), it) : printed;
        const tint = st.tint, pr = tint ? (c, it) => tint(flat(c, it), it) : flat;   // (it.e: a line)
        // (a lid comes down on the lower one: the eye's part is squeezed from above; each eye rides
        // its head's leap as one piece)
        const lid = (nm, b) => { const E = d.eyes[nm]; return { about: [E.x, E.y + E.ry], sy: 1 - 0.84 * Math.min(1, b ?? 0), ride: 1 }; };
        const group = {}, eyes = {};
        for (const nm of HER) { group[nm] = lid(nm, st.blinkA); eyes[nm] = { look: st.lookA }; }
        for (const nm of HIS) { group[nm] = lid(nm, st.blinkR); eyes[nm] = { look: st.lookR }; }
        CelTrace.draw(g, NAME, {
            ...o, paint: pr, group, eyes,
            eye: { lightT: st.lightT, line: 0.55 },
            // (st.weight: the line's weight times this, for a drawing enlarged: the paints are traced up to
            // the still's line, and a line kept thin on a drawing twice the size leaves a pale gap beside it)
            weight: (l, usual) => (st.weight ?? 1) * (inFace(l) ? Math.min(1.15, Math.max(0.42, l.w / d.lineW)) : inHand(l) ? Math.min(1.15, usual) : usual),
            between: (gg) => {
                const m = at(546, 404), c = at(596, 359);
                mouth(gg, pr, st.mouth ?? 1, m[0] - 546, m[1] - 404);
                clip(gg, pr, c[0] - 596, c[1] - 359);
                creases(gg, pr, at);
            },
        });
    }

    return { air, ready, NAME };
})();
