// i-ran · the avenue's people, as cels seen small and far: Mob. Needs Cel, CelPaint, CelFilm.
//
// They are the crowd of a background, never closer than about 150 units tall: seen from behind
// going home, or coming up the avenue far away. Each is drawn in metres from the point between
// its feet (x to the right on screen, y up), s logical units to the metre, in a handful of
// flat pieces with the trace line thinned to the figure's size; a face is hair and skin.
// Nobody holds anything towards the camera: hands are a nub of skin at the end of a sleeve.
//
//   Mob.mother(g, x, y, s, ph, e)   a woman with her shopping basket, a child at her hand
//   Mob.granny(g, x, y, s, ph, e)   an old woman with her stick and a cloth bag
//   Mob.clerk(g, x, y, s, ph, e)    a man in a suit coming towards us, a briefcase at his side
//   Mob.cat(g, x, y, s, o)          a cat sitting, seen from behind: o = { tail, up (it looks up), e }
// ph: the walk's phase in cycles (two steps to a cycle), given on twos by the shot.
// e: the light on them, 0 (dusk under the roof) … 1 (the lamps are on).
const Mob = (() => {
    const P = CelPaint, pc = (c) => P.C(CelFilm.paint(c));
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const pt = (X, Y, k) => (k === undefined ? [X, Y] : [X, Y, k]);
    const C = {
        skin: pc('#ffc3b8'), hair: pc('#6a5068'), hairLit: pc('#93748c'), cardigan: pc('#f8e0cf'), cardiganSh: pc('#dfbcc0'), skirt: pc('#8a8fcc'), skirtSh: pc('#6d70b0'),
        sock: pc('#fff3ea'), shoe: pc('#96606a'), sole: pc('#e6c9c2'), basket: pc('#e2b57c'), basketSh: pc('#c08f68'), leek: pc('#93d08d'), leekPale: pc('#f3f6dc'), paper: pc('#f3e9dc'),
        hat: pc('#ffdc62'), hatSh: pc('#eeb850'), smock: pc('#abd6f4'), smockSh: pc('#86b2de'), bag: pc('#ffd24f'),
        grey: pc('#d6cde2'), greySh: pc('#b4a8c8'), mauve: pc('#bb96c8'), mauveSh: pc('#9a78b0'), monpe: pc('#63629c'), monpeSh: pc('#504e86'), cart: pc('#e0666a'), cartSh: pc('#b94c5c'), metal: pc('#cfd3e2'),
        suit: pc('#7484ad'), suitSh: pc('#5a6894'), shirt: pc('#fbf3ee'), tie: pc('#c85a6a'), case: pc('#8a6258'),
        fur: pc('#f2bb84'), furSh: pc('#d79a70'), furPale: pc('#fff0de'),
    };
    const DUSK = pc('#736ba8'), LAMP = pc('#fff0cf');
    // a cel paint under the avenue's light
    const lit = (c, e) => P.css(P.mix(P.mix(P.mul(c, 0.6), DUSK, 0.36), P.mix(P.mul(c, 0.95), LAMP, 0.08), clamp(e)));
    // the line for a figure h units tall on screen: thinner than the cast's, and a shade of the
    // dusk in it while the lamps are off (set by each figure before it draws)
    let INKC = Cel.INK;
    const ink = (e) => { INKC = P.css(P.mix(P.C(Cel.INK), pc('#6f6496'), 0.42 - 0.3 * clamp(e))); };
    const pen = (h) => ({ w: clamp(h * 0.0125, 0.9, 1.9), color: INKC }), fine = (h) => ({ w: clamp(h * 0.009, 0.7, 1.3), color: INKC });
    // its shadow on the paving: the lamps make it; at dusk it is a smudge
    function shadow(g, x, y, s, w, e) {
        P.glow(g, x, y + 0.01 * s, w * s, 0.075 * s, pc('#4a4478'), 0.22 + 0.2 * e, 'multiply');
    }
    // The walk, from the phase: a the left leg's swing (1 forward … −1 back), bob the body's
    // height (highest as the legs pass, lowest as a foot lands), sway the hips' drift over the
    // leg that carries.
    const step = (ph) => ({ a: Math.sin(6.2832 * ph), bob: 0.022 * Math.cos(12.5664 * ph), sway: 0.016 * Math.cos(6.2832 * ph) });
    // One lower leg and its shoe seen from behind by someone walking away: the forward foot is
    // further off (a little higher on the paving), the rear one is lifting and shows its sole.
    // cx: the leg's middle, top: where it comes out of the clothes, f: 1 forward … −1 back.
    function calf(g, at, h, e, cx, top, f, w, col, o = {}) {
        const fwd = Math.max(0, f), back = Math.max(0, -f), foot = 0.045 * fwd + 0.1 * back, sh = o.shoe ?? C.shoe;
        const shoe = [[cx - w * 0.95, foot + 0.085, 1], [cx + w * 0.95, foot + 0.085, 1], [cx + w * 1.05, foot + 0.02], [cx, foot - 0.012], [cx - w * 1.05, foot + 0.02]].map(at);
        Cel.piece(g, { shape: [[cx - w * 1.25, top, 1], [cx + w * 1.25, top, 1], [cx + w * 1.15, top * 0.6 + foot * 0.4], [cx + w * 0.72, foot + 0.07, 1], [cx - w * 0.72, foot + 0.07, 1], [cx - w * 1.15, top * 0.6 + foot * 0.4]].map(at), fill: lit(col, e), line: pen(h), seed: 'cf' + cx });
        if (o.sock) Cel.piece(g, { shape: [[cx - w * 0.9, foot + 0.2, 1], [cx + w * 0.9, foot + 0.2, 1], [cx + w * 0.74, foot + 0.07, 1], [cx - w * 0.74, foot + 0.07, 1]].map(at), fill: lit(C.sock, e), line: fine(h), seed: 'sk' + cx });
        Cel.piece(g, { shape: shoe, fill: lit(sh, e), line: pen(h), seed: 'sh' + cx, shade: back > 0.25 ? [[[[cx - w * 0.7, foot + 0.07], [cx + w * 0.7, foot + 0.07], [cx + w * 0.8, foot + 0.02], [cx, foot - 0.004], [cx - w * 0.8, foot + 0.02]].map(at), lit(C.sole, e)]] : [] });
    }

    // ------------------------------------------------------------------ mother and child
    function child(g, x, y, s, ph, e, hand) {
        ink(e);
        const { a, bob, sway } = step(ph), b = bob * 1.3, at = ([px, py, k]) => pt(x + (px + sway) * s, y - (py + (py > 0.2 ? b : 0)) * s, k), h = 1.05 * s;
        shadow(g, x, y, s, 0.2, e);
        for (const k of a > 0 ? [-1, 1] : [1, -1]) calf(g, at, h, e, k * 0.058, 0.4, k < 0 ? a : -a, 0.03, C.skin, { sock: true });
        // the smock, the bag across the back, the arm that swings
        const sw = -0.02 * a;
        Cel.piece(g, {
            shape: [[-0.115, 0.79], [-0.05, 0.83], [0.05, 0.83], [0.115, 0.79], [0.135, 0.6], [0.175 + sw, 0.4, 1], [0.06 + sw, 0.375], [-0.06 + sw, 0.38], [-0.175 + sw, 0.4, 1], [-0.135, 0.6]].map(at), fill: lit(C.smock, e), line: pen(h), seed: 'sm',
            shade: [[[[-0.2, 0.84], [-0.03, 0.84], [-0.06, 0.6], [-0.04 + sw, 0.36], [-0.2, 0.36]].map(at), lit(C.smockSh, e)]],
        });
        Cel.line(g, [[-0.11, 0.8], [0.02, 0.62], [0.1, 0.52]].map(at), { ...fine(h), color: lit(C.hatSh, e), seed: 'st' });
        Cel.piece(g, { shape: [[0.05, 0.56, 1], [0.165, 0.56, 1], [0.175, 0.44], [0.11, 0.42], [0.045, 0.44]].map(at), fill: lit(C.bag, e), line: pen(h), seed: 'bg' });
        const ah = 0.03 * a;
        Cel.piece(g, { shape: [[0.1, 0.8], [0.14, 0.77], [0.165, 0.6 + ah], [0.17, 0.52 + ah, 1], [0.13, 0.52 + ah, 1], [0.115, 0.62 + ah]].map(at), fill: lit(C.smock, e), line: pen(h), seed: 'ar' });
        Cel.piece(g, { shape: Cel.ellipse(...at([0.15, 0.5 + ah]), 0.022 * s, 0.026 * s, 0, 8), fill: lit(C.skin, e), line: fine(h), seed: 'hd' });
        // the arm held up to its mother's hand
        if (hand) Cel.piece(g, { shape: [at([-0.1, 0.8]), at([-0.135, 0.78]), [hand[0] + 0.02 * s, hand[1] + 0.03 * s], [hand[0] + 0.04 * s, hand[1] - 0.01 * s], at([-0.1, 0.72])], fill: lit(C.smock, e), line: pen(h), seed: 'au' });
        // the head: a tuft of hair at the nape, the hat over it
        Cel.piece(g, { shape: Cel.ellipse(...at([0, 0.9]), 0.088 * s, 0.085 * s, 0, 12), fill: lit(C.hair, e), line: pen(h), seed: 'ch' });
        Cel.piece(g, { shape: [[-0.14, 0.925], [-0.1, 0.99], [-0.05, 1.045], [0.05, 1.045], [0.1, 0.99], [0.14, 0.925], [0.07, 0.905], [-0.07, 0.905]].map(at), fill: lit(C.hat, e), line: pen(h), seed: 'ht', shade: [[[[-0.16, 0.955], [0.16, 0.955], [0.16, 0.89], [-0.16, 0.89]].map(at), lit(C.hatSh, e)]] });
        Cel.line(g, [[-0.098, 0.957], [0, 0.945], [0.098, 0.957]].map(at), { ...fine(h), seed: 'hb' });
    }
    function mother(g, x, y, s, ph, e) {
        const { a, bob, sway } = step(ph), at = ([px, py, k]) => pt(x + (px + sway * (py > 0.3 ? 1 : 0)) * s, y - (py + (py > 0.2 ? bob : 0)) * s, k), h = 1.58 * s;
        const hand = at([0.3, 0.8]);
        child(g, x + 0.46 * s, y - 0.004 * s, s, ph * 1.5 + 0.3, e, hand);
        ink(e);
        shadow(g, x, y, s, 0.3, e);
        for (const k of a > 0 ? [-1, 1] : [1, -1]) calf(g, at, h, e, k * 0.072, 0.42, k < 0 ? a : -a, 0.036, C.skin, { sock: true });
        // the skirt swings against the step
        const sw = -0.04 * a;
        Cel.piece(g, {
            shape: [[-0.175, 0.88, 1], [0.175, 0.88, 1], [0.215, 0.62], [0.255 + sw, 0.4, 1], [0.1 + sw, 0.365], [-0.1 + sw, 0.372], [-0.255 + sw, 0.4, 1], [-0.215, 0.62]].map(at), fill: lit(C.skirt, e), line: pen(h), seed: 'sk',
            shade: [[[[-0.3, 0.9], [-0.07, 0.9], [-0.1, 0.62], [-0.06 + sw, 0.35], [-0.3, 0.35]].map(at), lit(C.skirtSh, e)], [[[0.09, 0.8], [0.13, 0.6], [0.17 + sw, 0.39], [0.11 + sw, 0.37], [0.08, 0.6]].map(at), lit(C.skirtSh, e)]],
        });
        for (const [x0, x1] of [[-0.04, -0.01], [0.13, 0.2]]) Cel.line(g, [[x0, 0.82], [(x0 + x1) / 2, 0.6], [x1 + sw, 0.4]].map(at), { ...fine(h), seed: 'fd' + x0 });
        // the basket on her left forearm: leeks and a parcel in it
        const tilt = 0.035 * a, bk = ([px, py, k]) => at([-0.21 + (px + 0.21) * Math.cos(tilt) - (py - 1.0) * Math.sin(tilt), 1.0 + (px + 0.21) * Math.sin(tilt) + (py - 1.0) * Math.cos(tilt), k]);
        for (const [x0, x1, x2, w] of [[-0.35, -0.44, -0.54, 0.022], [-0.3, -0.36, -0.4, 0.02]]) {
            Cel.piece(g, { shape: [[x0 - w, 0.95, 1], [x0 + w, 0.95, 1], [x1 + w, 1.1], [x2 + w * 1.6, 1.3, 1], [x2 - w * 0.6, 1.33, 1], [x1 - w, 1.1]].map(bk), fill: lit(C.leek, e), line: fine(h), seed: 'lk' + x0, shade: [[[[x0 - 0.05, 0.9], [x0 + 0.05, 0.9], [x1 + 0.05, 1.1], [x1 - 0.05, 1.1]].map(bk), lit(C.leekPale, e)]] });
        }
        Cel.piece(g, { shape: [[-0.3, 0.97, 1], [-0.22, 0.97, 1], [-0.215, 1.06], [-0.26, 1.085], [-0.305, 1.06]].map(bk), fill: lit(C.paper, e), line: fine(h), seed: 'pp' });
        Cel.piece(g, {
            shape: [[-0.46, 0.975, 1], [-0.2, 0.975, 1], [-0.215, 0.76], [-0.33, 0.735], [-0.445, 0.76]].map(bk), fill: lit(C.basket, e), line: pen(h), seed: 'bk',
            shade: [[[[-0.5, 0.86], [-0.15, 0.86], [-0.15, 0.7], [-0.5, 0.7]].map(bk), lit(C.basketSh, e)]],
            inside: (gg) => { for (const v of [0.93, 0.89, 0.82, 0.78]) Cel.line(gg, [[-0.46, v], [-0.33, v - 0.012], [-0.2, v]].map(bk), { ...fine(h), color: lit(C.basketSh, e - 0.3), seed: 'wv' + v }); },
        });
        Cel.line(g, [[-0.44, 0.975], [-0.36, 1.06], [-0.25, 1.03]].map(bk), { ...pen(h), color: lit(C.basketSh, e - 0.2), seed: 'hn' });
        // the cardigan
        Cel.piece(g, {
            shape: [[-0.19, 1.3], [-0.075, 1.365], [0.075, 1.365], [0.19, 1.3], [0.185, 1.12], [0.162, 1.0], [0.195, 0.845, 1], [-0.195, 0.845, 1], [-0.162, 1.0], [-0.185, 1.12]].map(at), fill: lit(C.cardigan, e), line: pen(h), seed: 'cd',
            shade: [[[[-0.25, 1.4], [-0.06, 1.4], [-0.09, 1.1], [-0.05, 0.8], [-0.25, 0.8]].map(at), lit(C.cardiganSh, e)], [[[-0.2, 0.9], [0.2, 0.9], [0.2, 0.83], [-0.2, 0.83]].map(at), lit(C.cardiganSh, e)]],
        });
        Cel.line(g, [[0.0, 1.33], [0.004, 1.1], [0.0, 0.9]].map(at), { ...fine(h), color: lit(C.cardiganSh, e - 0.3), seed: 'sp' });
        // her left arm, bent to carry; her right, down to the child's hand
        Cel.piece(g, { shape: [[-0.17, 1.31], [-0.215, 1.27], [-0.25, 1.1], [-0.245, 1.0], [-0.2, 0.975, 1], [-0.17, 1.02], [-0.168, 1.15]].map(at), fill: lit(C.cardigan, e), line: pen(h), seed: 'al', shade: [[[[-0.3, 1.3], [-0.21, 1.3], [-0.22, 0.95], [-0.3, 0.95]].map(at), lit(C.cardiganSh, e)]] });
        Cel.piece(g, { shape: [at([0.165, 1.31]), at([0.215, 1.275]), at([0.265, 1.02]), [hand[0] + 0.03 * s, hand[1] - 0.05 * s, 1], [hand[0] - 0.02 * s, hand[1] - 0.04 * s, 1], at([0.205, 1.0]), at([0.168, 1.15])], fill: lit(C.cardigan, e), line: pen(h), seed: 'ar' });
        Cel.piece(g, { shape: Cel.ellipse(hand[0] + 0.012 * s, hand[1] - 0.012 * s, 0.03 * s, 0.036 * s, 0.3, 8), fill: lit(C.skin, e), line: fine(h), seed: 'hd' });
        Cel.piece(g, { shape: [[-0.045, 1.43, 1], [0.045, 1.43, 1], [0.055, 1.355, 1], [-0.055, 1.355, 1]].map(at), fill: lit(C.skin, e), line: fine(h), seed: 'nk' });
        // her hair: a bob to the nape, a clip, the light across the back of the head
        Cel.piece(g, {
            shape: [[-0.126, 1.5], [-0.1, 1.615], [0, 1.655], [0.1, 1.615], [0.128, 1.5], [0.122, 1.43], [0.085, 1.385, 1], [0.03, 1.402], [-0.02, 1.384, 1], [-0.075, 1.4], [-0.118, 1.39, 1], [-0.126, 1.44]].map(at), fill: lit(C.hair, e), line: pen(h), seed: 'hr',
            shade: [[[[-0.1, 1.56], [-0.03, 1.59], [0.05, 1.585], [0.1, 1.55], [0.05, 1.565], [-0.03, 1.57]].map(at), lit(C.hairLit, e)]],
        });
        for (const [x0, x1] of [[-0.05, -0.06], [0.03, 0.035]]) Cel.line(g, [[x0, 1.52], [x1, 1.4]].map(at), { ...fine(h), color: lit(C.hairLit, e - 0.2), seed: 'hs' + x0 });
        Cel.piece(g, { shape: [[0.06, 1.46, 1], [0.105, 1.47, 1], [0.105, 1.445, 1], [0.06, 1.437, 1]].map(at), fill: lit(C.tie, e), line: false });
    }

    // ------------------------------------------------------------------ the old woman with her stick
    function granny(g, x, y, s, ph, e) {
        ink(e);
        const { a, bob, sway } = step(ph), at = ([px, py, k]) => pt(x + (px + sway * 0.7) * s, y - (py + (py > 0.2 ? bob * 0.6 : 0)) * s, k), h = 1.4 * s, fx = ([px, py, k]) => pt(x + px * s, y - py * s, k);
        shadow(g, x, y, s, 0.3, e);
        // the stick goes down ahead of her right foot and stays there while she comes up to it
        const reach = 0.5 + 0.5 * Math.cos(6.2832 * ph);
        Cel.line(g, [at([0.235, 0.86]), fx([0.27 + 0.02 * reach, 0.03 + 0.05 * reach])], { ...pen(h), color: lit(C.case, e), seed: 'stk' });
        for (const k of a > 0 ? [-1, 1] : [1, -1]) calf(g, at, h, e, k * 0.075, 0.52, (k < 0 ? a : -a) * 0.55, 0.05, C.monpe, { shoe: C.monpeSh });
        // a cloth bag at her left hand
        const sw = 0.012 * a;
        Cel.line(g, [[-0.235, 0.86], [-0.25 + sw, 0.72]].map(at), { ...fine(h), seed: 'bs' });
        Cel.piece(g, { shape: [[-0.33 + sw, 0.72, 1], [-0.17 + sw, 0.72, 1], [-0.155 + sw, 0.5], [-0.25 + sw, 0.46], [-0.345 + sw, 0.5]].map(at), fill: lit(C.cart, e), line: pen(h), seed: 'gbag', shade: [[[[-0.4, 0.6], [-0.1, 0.6], [-0.1, 0.4], [-0.4, 0.4]].map(at), lit(C.cartSh, e)]] });
        // a round back in a cardigan over an apron's hem, the arms hanging forward
        Cel.piece(g, { shape: [[-0.19, 0.66, 1], [0.19, 0.66, 1], [0.2, 0.5, 1], [-0.2, 0.5, 1]].map(at), fill: lit(C.paper, e), line: pen(h), seed: 'gap' });
        Cel.piece(g, {
            shape: [[-0.2, 1.1], [-0.13, 1.22], [0, 1.25], [0.13, 1.22], [0.2, 1.1], [0.215, 0.9], [0.2, 0.62, 1], [-0.2, 0.62, 1], [-0.215, 0.9]].map(at), fill: lit(C.mauve, e), line: pen(h), seed: 'gb',
            shade: [[[[-0.26, 1.3], [-0.07, 1.3], [-0.1, 0.95], [-0.06, 0.58], [-0.26, 0.58]].map(at), lit(C.mauveSh, e)], [[[-0.22, 0.7], [0.22, 0.7], [0.22, 0.6], [-0.22, 0.6]].map(at), lit(C.mauveSh, e)]],
        });
        for (const k of [-1, 1]) {
            Cel.piece(g, { shape: [[k * 0.185, 1.13], [k * 0.235, 1.08], [k * 0.255, 0.95], [k * 0.25, 0.87, 1], [k * 0.205, 0.87, 1], [k * 0.2, 1.0]].map(at), fill: lit(k < 0 ? C.mauveSh : C.mauve, e), line: pen(h), seed: 'ga' + k });
            Cel.piece(g, { shape: Cel.ellipse(...at([k * 0.232, 0.85]), 0.026 * s, 0.03 * s, 0, 8), fill: lit(C.skin, e), line: fine(h), seed: 'gh' + k });
        }
        // a grey head sunk between the shoulders, the hair in a knot
        Cel.piece(g, { shape: Cel.ellipse(...at([0, 1.265]), 0.1 * s, 0.098 * s, 0, 12), fill: lit(C.grey, e), line: pen(h), seed: 'gh', shade: [[Cel.ellipse(...at([-0.05, 1.23]), 0.09 * s, 0.09 * s, 0, 10), lit(C.greySh, e)]] });
        Cel.piece(g, { shape: Cel.ellipse(...at([0.005, 1.365]), 0.045 * s, 0.038 * s, 0, 10), fill: lit(C.grey, e), line: pen(h), seed: 'gk' });
        Cel.line(g, [[-0.04, 1.31], [0, 1.33], [0.045, 1.31]].map(at), { ...fine(h), color: lit(C.greySh, e - 0.3), seed: 'gl' });
    }

    // ------------------------------------------------------------------ a man in a suit, coming towards us
    function clerk(g, x, y, s, ph, e) {
        const { a, bob, sway } = step(ph), at = ([px, py, k]) => pt(x + (px + sway) * s, y - (py + (py > 0.2 ? bob : 0)) * s, k), h = 1.7 * s;
        ink(e);
        shadow(g, x, y, s, 0.28, e);
        // towards us the forward foot is the nearer one: lower on the paving and whole
        for (const k of a > 0 ? [1, -1] : [-1, 1]) {
            const f = k < 0 ? a : -a, foot = -0.03 * Math.max(0, f) + 0.05 * Math.max(0, -f), cx = k * 0.08;
            Cel.piece(g, { shape: [[cx - 0.07, 0.9, 1], [cx + 0.07, 0.9, 1], [cx + 0.055, 0.45], [cx + 0.045, foot + 0.06, 1], [cx - 0.045, foot + 0.06, 1], [cx - 0.055, 0.45]].map(at), fill: lit(f < 0 ? C.suitSh : C.suit, e), line: pen(h), seed: 'tr' + k });
            Cel.piece(g, { shape: [[cx - 0.048, foot + 0.07, 1], [cx + 0.048, foot + 0.07, 1], [cx + 0.055, foot + 0.01], [cx, foot - 0.02], [cx - 0.055, foot + 0.01]].map(at), fill: lit(C.case, e), line: fine(h), seed: 'cs' + k });
        }
        const sw = 0.03 * a;
        Cel.piece(g, { shape: [[0.21, 0.98, 1], [0.34, 0.98, 1], [0.34, 0.74, 1], [0.21, 0.74, 1]].map(([px, py, k]) => at([px, py + sw * 0.6, k])), fill: lit(C.case, e), line: pen(h), seed: 'bc' });
        Cel.piece(g, {
            shape: [[-0.215, 1.42], [-0.08, 1.48], [0.08, 1.48], [0.215, 1.42], [0.21, 1.15], [0.19, 0.86, 1], [-0.19, 0.86, 1], [-0.21, 1.15]].map(at), fill: lit(C.suit, e), line: pen(h), seed: 'jk',
            shade: [[[[0.07, 1.5], [0.26, 1.5], [0.26, 0.8], [0.1, 0.8], [0.12, 1.1]].map(at), lit(C.suitSh, e)], [[[-0.045, 1.48], [0.045, 1.48], [0, 1.2]].map(at), lit(C.shirt, e)], [[[-0.014, 1.45], [0.014, 1.45], [0.02, 1.26], [0, 1.22], [-0.02, 1.26]].map(at), lit(C.tie, e)]],
        });
        for (const k of [-1, 1]) {
            const dy = (k < 0 ? -1 : 1) * sw;
            Cel.piece(g, { shape: [[k * 0.2, 1.42], [k * 0.25, 1.38], [k * 0.27, 1.1 + dy], [k * 0.265, 0.99 + dy, 1], [k * 0.215, 0.99 + dy, 1], [k * 0.205, 1.15]].map(at), fill: lit(k > 0 ? C.suitSh : C.suit, e), line: pen(h), seed: 'sl' + k });
            Cel.piece(g, { shape: Cel.ellipse(...at([k * 0.24, 0.955 + dy]), 0.03 * s, 0.036 * s, 0, 8), fill: lit(C.skin, e), line: fine(h), seed: 'hn' + k });
        }
        // the head: a face with no features at this size, the hair parted
        Cel.piece(g, { shape: [[-0.095, 1.6], [-0.1, 1.52], [-0.06, 1.455], [0, 1.44], [0.06, 1.455], [0.1, 1.52], [0.095, 1.6]].map(at), fill: lit(C.skin, e), line: pen(h), seed: 'fc' });
        Cel.piece(g, { shape: [[-0.112, 1.56, 1], [-0.105, 1.66], [0, 1.705], [0.105, 1.66], [0.112, 1.56, 1], [0.085, 1.615], [0.02, 1.625], [-0.03, 1.6, 1], [-0.085, 1.625]].map(at), fill: lit(C.hair, e), line: pen(h), seed: 'hh' });
    }

    // ------------------------------------------------------------------ a cat, sitting, from behind
    function cat(g, x, y, s, o = {}) {
        const e = o.e ?? 0, up = o.up ?? 0, tail = o.tail ?? 0, at = ([px, py, k]) => pt(x + px * s, y - py * s, k), h = 0.36 * s;
        ink(e);
        const ln = { w: clamp(h * 0.026, 0.9, 1.8), color: INKC };
        // the tail lies on the paving and its tip lifts
        Cel.piece(g, { shape: [[0.07, 0.04, 1], [0.16, 0.012], [0.25, 0.018], [0.3 + 0.01 * tail, 0.05 + 0.05 * tail], [0.285 + 0.02 * tail, 0.085 + 0.07 * tail], [0.265, 0.05 + 0.03 * tail], [0.2, 0.045], [0.1, 0.07, 1]].map(at), fill: lit(C.fur, e), line: ln, seed: 'tl', shade: [[[[0.26, 0.0], [0.34, 0.0], [0.34, 0.2], [0.262, 0.2]].map(at), lit(C.furSh, e)]] });
        Cel.piece(g, {
            shape: [[-0.1, 0.0, 1], [0.1, 0.0, 1], [0.118, 0.08], [0.09, 0.19], [0.055, 0.25], [-0.055, 0.25], [-0.09, 0.19], [-0.118, 0.08]].map(at), fill: lit(C.fur, e), line: ln, seed: 'bd',
            shade: [[[[-0.14, 0.3], [-0.03, 0.3], [-0.05, 0.12], [-0.02, -0.02], [-0.14, -0.02]].map(at), lit(C.furSh, e)], ...[0.07, 0.12, 0.17].map((v) => [[[-0.02, v + 0.012], [0.11, v + 0.02], [0.11, v], [-0.02, v - 0.004]].map(at), lit(C.furSh, e)])],
        });
        const hy = 0.285 + 0.018 * up;
        for (const k of [-1, 1]) Cel.piece(g, { shape: [[k * 0.03, hy + 0.05, 1], [k * 0.068, hy + 0.118 + 0.01 * up, 1], [k * 0.088, hy + 0.035, 1]].map(at), fill: lit(k < 0 ? C.furSh : C.fur, e), line: ln, seed: 'er' + k });
        Cel.piece(g, { shape: Cel.ellipse(...at([0, hy]), 0.085 * s, 0.07 * s, 0, 12), fill: lit(C.fur, e), line: ln, seed: 'hd', shade: [[Cel.ellipse(...at([-0.05, hy - 0.01]), 0.06 * s, 0.07 * s, 0, 10), lit(C.furSh, e)]] });
    }
    return { mother, granny, clerk, cat, C, lit };
})();
