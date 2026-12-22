// Who lives in the town. Each one is a silhouette first: a pure solid nobody else has, with the
// face set in it. Teal is Tris's alone, and red too.
(() => {
    const ball = (s, q, H, rx, ry, rz, e = 1) => (q === 0 ? s.box(rx * 1.7, ry * 1.7, rz * 1.7) : s.superq(rx, ry, rz, e, e, H.seg, H.ring, { phase: q === 1 ? 0.5 : 0 }));
    const ring = (s, H, pts, y = 0) => s.at([0, y, 0], [0, 0, 0], () => s.lathe(pts, H.seg, { phase: 0.5 }));
    // set in the skin, never through it: whoever has sold their back is seen from inside
    const nose = (col, rx, ry, rz, y = -0.1) => (s, q, H) => s.color(col).at([0, y, q ? rz * 0.12 : rz * 0.9], [0, 0, 0], () => (q ? s.superq(rx, ry, rz * 1.2, 1, 1, H.seg, H.ring, { half: 1 }) : s.box(rx * 1.7, ry * 1.7, rz * 1.7)));
    const INK = '#2f2440', LIP = '#5a2b3a', CREAM = '#f3e3c3';

    // ── the porters: the same brow, the same cream band, four solids ──
    // QUOIN, the lead: a cone standing on its point, all shoulders, the finest hands in town
    // his loose triangle is on the left shoulder, on the bevel under the flat top (level 1)
    Folk.define('quoin', { chip: ['body', 48],
        hip: 0.5, body: [[0.17, 0], [0.2, 0.05], [0.24, 0.16], [0.4, 0.62], [0.5, 0.98], [0.53, 1.12], [0.5, 1.2], [0, 1.22]], bodyColors: ['#46365f', '#46365f', CREAM, '#a85a3c', '#a85a3c', '#a85a3c', '#bd6b49'], deep: 0.74,
        shoulder: [0.46, 0.92, 0], arm: [0.46, 0.46, 0.1], leg: 0.1, hipX: 0.1, stanceX: 0.2, handScale: 1.2, skin: '#b96a47', sleeve: '#a85a3c', trousers: '#46365f', shoe: INK, shoeScale: 1.2,
        face: 0.88, eye: { x: 0.125, y: 0.02, r: 0.075 }, brow: { w: 0.125, t: 0.06, color: INK }, mouth: { y: -0.215, w: 0.12, color: LIP }, nose: nose('#8f4630', 0.075, 0.07, 0.1),
        extra: (s, q, H) => { s.color(CREAM); ring(s, H, [[0.34, -0.07], [0.375, -0.04], [0.4, 0.03], [0.365, 0.05]], 0.5); },
    });
    // PLINTH: a low wide drum
    Folk.define('plinth', {
        hip: 0.42, body: [[0.5, 0], [0.56, 0.04], [0.56, 0.2], [0.52, 0.26], [0.52, 0.66], [0.58, 0.72], [0.58, 0.8], [0, 0.82]], bodyColors: ['#46365f', '#46365f', CREAM, '#6f7f9c', '#6f7f9c', '#8293b0', '#94a4bf'], deep: 0.8,
        shoulder: [0.54, 0.56, 0], arm: [0.38, 0.4, 0.1], leg: 0.11, hipX: 0.24, stanceX: 0.3, handScale: 1.1, skin: '#8293b0', sleeve: '#6f7f9c', trousers: '#46365f', shoe: INK, shoeScale: 1.15,
        face: 0.5, eye: { x: 0.14, y: 0.02, r: 0.07 }, brow: { w: 0.12, t: 0.055, color: INK }, mouth: { y: -0.17, w: 0.14, color: LIP }, nose: nose('#56658a', 0.1, 0.055, 0.09, -0.07),
    });
    // SHIM: a thin wedge, point up, that leans on whatever there is
    Folk.define('shim', {
        hip: 0.54, body: [[0.31, 0], [0.32, 0.04], [0.3, 0.16], [0.23, 0.56], [0.155, 0.98], [0.13, 1.14], [0.1, 1.18], [0, 1.19]], bodyColors: ['#46365f', '#46365f', CREAM, '#7d8a45', '#7d8a45', '#8e9c52', '#8e9c52'], deep: 0.72,
        shoulder: [0.22, 0.66, 0], arm: [0.46, 0.46, 0.075], leg: 0.085, hipX: 0.15, stanceX: 0.19, handScale: 1.05, skin: '#93a157', sleeve: '#7d8a45', trousers: '#46365f', shoe: INK, shoeScale: 1.1,
        face: 0.9, eye: { x: 0.075, y: 0.03, r: 0.06 }, brow: { w: 0.085, t: 0.045, color: INK }, mouth: { y: -0.24, w: 0.085, color: LIP }, nose: nose('#66733a', 0.045, 0.1, 0.09, -0.1),
    });
    // LUG: half a ball, the flat side up: loads rest on her by themselves
    Folk.define('lug', {
        hip: 0.4, body: [[0.12, 0], [0.3, 0.05], [0.46, 0.17], [0.57, 0.36], [0.62, 0.58], [0.62, 0.7], [0.58, 0.74], [0, 0.75]], bodyColors: ['#46365f', '#46365f', CREAM, '#c08a3e', '#c08a3e', '#d39c4a', '#e0ae60'], deep: 0.84,
        shoulder: [0.57, 0.5, 0], arm: [0.38, 0.4, 0.09], leg: 0.1, hipX: 0.13, stanceX: 0.2, handScale: 1.1, skin: '#d39c4a', sleeve: '#c08a3e', trousers: '#46365f', shoe: INK, shoeScale: 1.1,
        face: 0.5, eye: { x: 0.16, y: 0.02, r: 0.075 }, brow: { w: 0.12, t: 0.05, color: INK }, mouth: { y: -0.15, w: 0.1, color: LIP }, nose: nose('#97682a', 0.06, 0.06, 0.08, -0.07),
    });

    // ── the trades ──
    // BAP, the baker: a ball, with two cheeks that are balls too, and a bun for a hat
    const cheek = (d) => (s, q, H) => s.color('#ea8f86').at([d * 0.3, 0.72, q ? 0.53 : 0.54], [0, d * 0.5, 0], () => (q ? s.superq(0.13, 0.12, 0.1, 1, 1, H.seg, H.ring, { half: 1 }) : s.box(0.22, 0.2, 0.08)));
    Folk.define('bap', {
        hip: 0.4, body: [[0.1, 0], [0.34, 0.06], [0.52, 0.2], [0.62, 0.42], [0.64, 0.58], [0.6, 0.78], [0.48, 0.98], [0.28, 1.12], [0, 1.18]], bodyColors: ['#fff4dc', '#fff4dc', '#fff4dc', '#fff4dc', '#eeb49a', '#eeb49a', '#eeb49a', '#eeb49a'], deep: 0.95, gloss: 0.3,
        shoulder: [0.6, 0.6, 0], arm: [0.3, 0.32, 0.1], leg: 0.1, hipX: 0.16, stanceX: 0.2, handScale: 0.95, skin: '#f0b9a0', sleeve: '#fff4dc', trousers: '#c98f6b', shoe: '#7a4a3a',
        face: 0.78, eye: { x: 0.12, y: 0.07, r: 0.062 }, brow: { y: 0.012, w: 0.07, t: 0.03, color: '#a5623f' }, mouth: { y: -0.13, w: 0.11, color: '#9c3f45' }, nose: nose('#e58f7d', 0.07, 0.06, 0.07, -0.03),
        // two round cheeks, his left one is where Taper lays hers; and the bun
        cheekL: cheek(1), cheekR: cheek(-1), hat: (s, q, H) => s.color('#d99a55').at([0, 1.2, 0], [0, 0, 0], () => ball(s, q, H, 0.2, 0.13, 0.2, 0.9)),
    });
    // TAPER, the lamplighter: a turned spindle twice anyone's height, lit at the top like a lamp
    Folk.define('taper', {
        hip: 0.78, body: [[0.1, 0], [0.2, 0.08], [0.23, 0.2], [0.13, 0.42], [0.11, 0.8], [0.17, 1.02], [0.12, 1.2], [0.17, 1.34], [0.235, 1.52], [0.25, 1.72], [0.2, 1.92], [0.08, 2.04], [0, 2.1]], bodyColors: ['#38294f', '#38294f', '#4b3768', '#4b3768', '#4b3768', '#c9a24a', '#c9a24a', '#ffe08a', '#ffe08a', '#ffe08a', '#38294f', '#38294f'], deep: 1, gloss: 0.4,
        shoulder: [0.14, 1.06, 0], arm: [0.52, 0.52, 0.055], leg: 0.06, hipX: 0.08, stanceX: 0.12, handScale: 0.9, skin: '#ffe9ad', sleeve: '#4b3768', trousers: '#38294f', shoe: '#2a1f3c', shoeScale: 0.95,
        face: 1.68, eye: { x: 0.085, y: 0.02, r: 0.05 }, brow: { y: 0.01, w: 0.06, t: 0.022, color: '#38294f' }, mouth: { y: -0.12, w: 0.06, t: 0.014, color: LIP }, nose: nose('#f0b74a', 0.03, 0.09, 0.07, -0.05),
    });

    // ── the promenade: eight turnings from the same lathe ──
    const walker = (name, body, cols, { nose: snout, ...o }) => { const h = body[body.length - 1][1]; Folk.define(name, { hip: 0.46, body, bodyColors: body.slice(1).map((_, i) => cols[i % cols.length]), deep: 0.92, gloss: 0.3, arm: [0.34, 0.36, 0.06], leg: 0.07, hipX: 0.11, stanceX: 0.15, handScale: 0.85, trousers: cols[1], shoe: INK, sleeve: cols[0], skin: o.skin, brow: { w: 0.06, t: 0.026, color: INK }, eye: { x: 0.085, r: 0.05 }, mouth: { y: -0.13, w: 0.07, t: 0.015, color: LIP }, nose: nose(snout, 0.04, 0.045, 0.055, -0.05), face: h * 0.72, shoulder: [0.3, h * 0.55, 0], ...o }); };
    walker('top', [[0.06, 0], [0.2, 0.1], [0.46, 0.4], [0.52, 0.56], [0.46, 0.7], [0.2, 0.86], [0.14, 0.98], [0.1, 1.12], [0, 1.16]], ['#d9728a', '#8c3f63', '#f3e3c3'], { skin: '#eab09a', nose: '#c95a74', face: 0.55, shoulder: [0.5, 0.52, 0] });
    walker('bell', [[0.5, 0], [0.52, 0.06], [0.4, 0.2], [0.33, 0.5], [0.3, 0.86], [0.2, 1.06], [0.09, 1.12], [0.1, 1.24], [0, 1.28]], ['#e0a93f', '#a8702a'], { skin: '#f0c98a', nose: '#c98a2c', face: 0.76, shoulder: [0.31, 0.6, 0], hipX: 0.16, stanceX: 0.2 });
    walker('pear', [[0.14, 0], [0.42, 0.12], [0.5, 0.34], [0.42, 0.58], [0.26, 0.84], [0.22, 1.08], [0.14, 1.24], [0, 1.28]], ['#9a8fc4', '#5d4f8e'], { skin: '#c9b8dd', nose: '#7d6fb0', face: 0.96, shoulder: [0.36, 0.62, 0], eye: { x: 0.08, r: 0.046 }, mouth: { y: -0.15, w: 0.075, t: 0.015, color: LIP } });
    walker('bobbin', [[0.36, 0], [0.4, 0.04], [0.4, 0.16], [0.22, 0.24], [0.21, 0.92], [0.38, 1.0], [0.38, 1.12], [0.3, 1.16], [0, 1.18]], ['#dd9a6b', '#dd9a6b', '#f3e3c3', '#e9cfa0'], { skin: '#efc6a0', nose: '#c97f52', trousers: '#8a5a4a', sleeve: '#dd9a6b', face: 0.68, shoulder: [0.23, 0.5, 0], eye: { x: 0.08, r: 0.048 } });
    walker('egg', [[0.12, 0], [0.34, 0.1], [0.46, 0.34], [0.47, 0.54], [0.4, 0.82], [0.26, 1.04], [0.12, 1.14], [0, 1.17]], ['#f6ead2', '#d8c19a'], { skin: '#f3d9bd', nose: '#d9a287', trousers: '#8a7a9c', face: 0.7, shoulder: [0.45, 0.5, 0] });
    walker('jug', [[0.24, 0], [0.32, 0.05], [0.46, 0.3], [0.47, 0.5], [0.32, 0.76], [0.23, 0.92], [0.27, 1.1], [0.33, 1.2], [0.24, 1.2], [0, 1.1]], ['#7086b8', '#4c5f92'], { skin: '#a9b8dc', nose: '#4c5f92', trousers: '#46365f', face: 0.52, shoulder: [0.45, 0.46, 0] });
    walker('skittle', [[0.2, 0], [0.32, 0.18], [0.34, 0.42], [0.24, 0.72], [0.15, 0.9], [0.23, 1.06], [0.26, 1.2], [0.2, 1.36], [0, 1.44]], ['#efe1c4', '#c98f6b', '#efe1c4', '#efe1c4', '#b0486a', '#efe1c4'], { skin: '#f0d2b4', nose: '#d08a72', trousers: '#7d4f73', face: 1.18, shoulder: [0.27, 0.62, 0], eye: { x: 0.085, r: 0.046 }, mouth: { y: -0.11, w: 0.06, t: 0.014, color: LIP } });
    walker('drum', [[0.4, 0], [0.44, 0.03], [0.44, 0.14], [0.4, 0.18], [0.4, 0.74], [0.44, 0.78], [0.44, 0.9], [0.4, 0.93], [0, 0.94]], ['#8c3f63', '#8c3f63', '#8c3f63', '#efc27a', '#8c3f63', '#8c3f63', '#8c3f63', '#f3e3c3'], { skin: '#e8b184', nose: '#b56a4c', trousers: '#46365f', face: 0.52, shoulder: [0.41, 0.42, 0], hipX: 0.18, stanceX: 0.22 });
    Folk.PORTERS = ['quoin', 'plinth', 'shim', 'lug']; Folk.WALKERS = ['top', 'bell', 'pear', 'bobbin', 'egg', 'jug', 'skittle', 'drum'];
})();
