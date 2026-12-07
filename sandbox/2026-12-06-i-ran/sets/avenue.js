// i-ran · the covered avenue («カモメ ギンザ»), painted as a 1990s anime background. Global: Avenue.
// Needs CelPaint, CelFilm and sets/sky.js (Sky) loaded first.
//
// One plan in metres seen by named cameras, as sets/town.js is. The manner is the town's:
// opaque paint that drifts, edges ruled by hand, many small things each its own painting, in
// the same pastel family (nothing grey, nothing black). Colours are written as they land on
// screen (pc) and then pass through the avenue's light (see `light` in paintView).
//
// THE PLAN (x across the avenue, positive to the right as we walk in; y up from the paving;
// z along it from the mouth we come in by):
//   the avenue is 7.2 m wide (x = ±3.6) and 61.5 m long, to its far mouth at z = END, which
//     opens on a street and the dusk sky
//   the roof: steel arches every 4.5 m from z = 3 (lattice ribs springing at 6.2 m, crown at
//     8.4 m) on slim columns just inside the fronts, a gutter beam along each eave, purlins,
//     and translucent panels between them: by day the avenue's light comes through them
//   the lamps: at every arch, on each side, a bracket off the column with a pair of globes
//   the sides: a row of two-storey shop houses, each 4 to 4.8 m wide (SHOPS): an open or
//     glazed front under a fascia sign at 2.7…3.4 m, the family's floor above it up to the
//     eave, and the signs that stand out from the wall over the paving (they face whoever
//     walks the avenue, so from down its length they are what is seen)
//
// THE LIGHT: every view is painted twice, as it is at dusk with nothing switched on (the
// light is what comes through the roof and out of the open shops) and as it is in the
// evening with the signs and the roof's lamps lit. Whatever can be switched on is a UNIT:
// its outline, its colour and where it is. Avenue.back shows a unit that is on by laying the
// evening painting through the unit's outline, with its halo and its smear on the paving
// drawn live; the lamps bring the evening painting in bay by bay.
//
// THE VIEWS: 'down' (from a standing eye a little left of the middle, straight down the
// avenue to its far mouth).
const Avenue = (() => {
    const P = CelPaint, W = 1440, H = 1080;
    const { clamp, lerp, mix, mul, tone, css } = P, pc = Sky.pc;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

    // ------------------------------------------------------------------ the plan
    const HALF = 3.6, EAVE = 6.2, APEX = 8.4, RAD = 4.045, CTR = APEX - RAD, BAY = 4.5, Z0 = 3, NB = 13, END = Z0 + NB * BAY;
    const FASCIA = [2.7, 3.4], COL = 0.09;   // the fascia band's height; a column's half width
    const roofY = (x) => CTR + Math.sqrt(Math.max(0, RAD * RAD - x * x));
    const ribZ = (i) => Z0 + i * BAY;
    const VIEWS = { down: { eye: [-0.7, 1.5, 0], f: 1150, cx: 690, cy: 610 } };
    const T = {
        walls: ['#f3d9cf', '#ecd3b8', '#d6dbd3', '#e6d9e6', '#f2e4d6', '#d3c8dc', '#e9c6b6', '#c9a79f', '#a9c3bd'].map(pc),
        tile: pc('#ecd8d2'), tile2: pc('#dcbcc2'), band: pc('#c88f8c'), joint: pc('#b79aa6'),
        steel: pc('#bcd9cb'), steelDark: pc('#7f9c9a'), rust: pc('#b47a6c'),
        panel: pc('#b8b1e4'), panelOld: pc('#cdbfd0'), panelEve: pc('#d9c5d0'),
        glass: pc('#a7a4d0'), frame: pc('#efe4ea'), ink: pc('#57527f'), deep: pc('#453f6e'),
        inside: pc('#ffe9bd'), insideDeep: pc('#f6c98f'), shutter: pc('#cfc6d8'),
        dusk: pc('#736ba8'), lamp: pc('#fff0cf'), hazeDusk: pc('#c9a9c9'), hazeEve: pc('#f3cfc0'),
        globe: pc('#e9e2ee'), globeOn: pc('#fffbe9'),
        red: pc('#f0625a'), pink: pc('#ff86b4'), yellow: pc('#ffd964'), white: pc('#fff6e2'), green: pc('#72dcae'), blue: pc('#74b4f6'),
        orange: pc('#ff9d52'), navy: pc('#3e3d7c'), violet: pc('#a488e0'), cream: pc('#f6e7c8'), lantern: pc('#f2564a'),
    };
    // The row on each side, from the mouth we come in by: w its width; wall (an index of
    // T.walls); name: what its fascia says, fb/ff the fascia's ground and letters, flit: the
    // fascia is a lightbox; shut: its shutter is down; signs: what stands out over the paving
    //   { t: its text (read downwards), u: where along the front (0 near … 1 far), y: its foot,
    //     h, w: its size, bg, fg, shape: 'box' | 'round' | 'lantern' | 'neon' }
    const ROWS = {
        L: [
            { kind: 'grocer', w: 4.6, wall: 1, name: 'ヤサイ クダモノ', fb: 'cream', ff: 'green', signs: [] },
            { kind: 'books', w: 4.2, wall: 3, name: '本 ザッシ', fb: 'white', ff: 'navy', flit: true, signs: [{ t: '本', u: 0.55, y: 3.7, h: 1.0, w: 0.95, bg: 'blue', fg: 'white', shape: 'box' }] },
            { kind: 'cafe', w: 4.4, wall: 7, name: 'コーヒー ケーキ', fb: 'navy', ff: 'cream', signs: [{ t: 'コーヒー', u: 0.3, y: 3.1, h: 2.3, w: 0.62, bg: 'orange', fg: 'white', shape: 'box' }] },
            { kind: 'fish', w: 4.2, wall: 2, name: 'サカナ', fb: 'white', ff: 'blue', flit: true, signs: [{ t: 'サカナ', u: 0.6, y: 3.6, h: 1.9, w: 0.66, bg: 'white', fg: 'blue', shape: 'box' }] },
            { kind: 'drugs', w: 4.4, wall: 0, name: 'クスリ', fb: 'white', ff: 'red', flit: true, signs: [{ t: 'クスリ', u: 0.35, y: 2.95, h: 2.1, w: 0.7, bg: 'red', fg: 'white', shape: 'box' }, { t: 'ケショウ', u: 0.8, y: 4.3, h: 1.5, w: 0.5, bg: 'pink', fg: 'white', shape: 'box' }] },
            { kind: 'toys', w: 4.2, wall: 4, name: 'オモチャ', fb: 'yellow', ff: 'red', flit: true, signs: [{ t: 'オモチャ', u: 0.5, y: 3.3, h: 2.4, w: 0.64, bg: 'yellow', fg: 'red', shape: 'box' }] },
            { kind: 'barber', w: 4.5, wall: 5, name: 'トコヤ', fb: 'white', ff: 'navy', signs: [{ t: 'パーマ', u: 0.7, y: 3.9, h: 1.7, w: 0.6, bg: 'pink', fg: 'white', shape: 'box' }] },
            { kind: 'cleaner', w: 4.0, wall: 6, name: 'クリーニング', fb: 'white', ff: 'blue', flit: true, signs: [{ t: 'クリーニング', u: 0.4, y: 3.0, h: 2.8, w: 0.5, bg: 'white', fg: 'blue', shape: 'box' }] },
            { kind: 'tea', w: 4.4, wall: 8, name: 'オチャ', fb: 'green', ff: 'cream', signs: [{ t: 'タバコ', u: 0.25, y: 3.4, h: 1.5, w: 0.56, bg: 'red', fg: 'white', shape: 'box' }, { t: 'オチャ', u: 0.75, y: 4.2, h: 1.4, w: 0.62, bg: 'green', fg: 'white', shape: 'box' }] },
            { kind: 'flowers', w: 4.2, wall: 3, name: 'ハナ', fb: 'pink', ff: 'white', flit: true, signs: [{ t: 'ハナ', u: 0.5, y: 3.2, h: 1.6, w: 0.7, bg: 'pink', fg: 'white', shape: 'box' }] },
            { kind: 'bakery', w: 4.6, wall: 1, name: 'パン', fb: 'orange', ff: 'white', flit: true, signs: [{ t: 'パン', u: 0.4, y: 3.8, h: 1.5, w: 0.7, bg: 'orange', fg: 'white', shape: 'box' }] },
            { kind: 'liquor', w: 4.3, wall: 0, name: 'サケ', fb: 'navy', ff: 'yellow', signs: [{ t: 'サケ', u: 0.5, y: 3.0, h: 1.8, w: 0.66, bg: 'yellow', fg: 'navy', shape: 'box' }] },
            { kind: 'soba', w: 8, wall: 4, name: 'ソバ', fb: 'cream', ff: 'navy', signs: [{ t: 'ソバ', u: 0.3, y: 3.4, h: 1.3, w: 0.6, bg: 'lantern', fg: 'white', shape: 'lantern' }] },
        ],
        R: [
            { kind: 'closed', w: 5.1, wall: 5, name: '', shut: true, signs: [] },
            { kind: 'video', w: 4.8, wall: 3, name: 'レンタル ビデオ', fb: 'white', ff: 'pink', flit: true, signs: [{ t: 'ビデオ', u: 0.62, y: 3.15, h: 2.5, w: 0.8, bg: 'navy', fg: 'pink', shape: 'neon' }] },
            { kind: 'tv', w: 4.2, wall: 2, name: 'デンキ', fb: 'yellow', ff: 'blue', flit: true, signs: [{ t: 'テレビ', u: 0.35, y: 3.5, h: 2.0, w: 0.66, bg: 'white', fg: 'blue', shape: 'box' }] },
            { kind: 'butcher', w: 4.4, wall: 0, name: 'ニク コロッケ', fb: 'red', ff: 'white', flit: true, signs: [{ t: 'コロッケ', u: 0.3, y: 3.0, h: 2.2, w: 0.6, bg: 'yellow', fg: 'red', shape: 'box' }, { t: 'ニク', u: 0.75, y: 4.4, h: 1.2, w: 0.9, bg: 'red', fg: 'white', shape: 'round' }] },
            { kind: 'camera', w: 4.0, wall: 6, name: 'カメラ', fb: 'yellow', ff: 'navy', flit: true, signs: [{ t: 'カメラ', u: 0.5, y: 3.3, h: 2.0, w: 0.66, bg: 'yellow', fg: 'navy', shape: 'box' }] },
            { kind: 'game', w: 4.5, wall: 5, name: 'ゲーム', fb: 'violet', ff: 'yellow', flit: true, signs: [{ t: 'ゲーム', u: 0.4, y: 3.6, h: 2.0, w: 0.7, bg: 'violet', fg: 'yellow', shape: 'box' }] },
            { kind: 'clock', w: 4.5, wall: 4, name: 'トケイ メガネ', fb: 'white', ff: 'navy', signs: [{ t: 'メガネ', u: 0.3, y: 3.0, h: 1.9, w: 0.6, bg: 'white', fg: 'navy', shape: 'box' }, { t: 'トケイ', u: 0.78, y: 4.2, h: 1.5, w: 0.56, bg: 'green', fg: 'white', shape: 'box' }] },
            { kind: 'shoes', w: 4.2, wall: 1, name: 'クツ', fb: 'cream', ff: 'red', signs: [{ t: 'クツ', u: 0.5, y: 3.5, h: 1.5, w: 0.7, bg: 'white', fg: 'red', shape: 'box' }] },
            { kind: 'records', w: 4.4, wall: 8, name: 'レコード', fb: 'navy', ff: 'yellow', flit: true, signs: [{ t: 'レコード', u: 0.45, y: 3.1, h: 2.4, w: 0.6, bg: 'blue', fg: 'white', shape: 'box' }] },
            { kind: 'ramen', w: 4.2, wall: 7, name: 'ラーメン', fb: 'red', ff: 'white', signs: [{ t: 'ラーメン', u: 0.3, y: 3.0, h: 1.6, w: 0.62, bg: 'lantern', fg: 'white', shape: 'lantern' }, { t: 'ギョーザ', u: 0.7, y: 4.0, h: 1.9, w: 0.56, bg: 'red', fg: 'yellow', shape: 'box' }] },
            { kind: 'snack', w: 4.4, wall: 3, name: 'スナック', fb: 'violet', ff: 'white', flit: true, signs: [{ t: 'スナック', u: 0.5, y: 3.4, h: 2.2, w: 0.6, bg: 'violet', fg: 'white', shape: 'box' }] },
            { kind: 'yakitori', w: 4.3, wall: 0, name: 'ヤキトリ', fb: 'cream', ff: 'red', signs: [{ t: 'ヤキトリ', u: 0.4, y: 3.0, h: 1.7, w: 0.62, bg: 'lantern', fg: 'white', shape: 'lantern' }] },
            { kind: 'sushi', w: 8, wall: 2, name: 'スシ', fb: 'white', ff: 'navy', flit: true, signs: [{ t: 'スシ', u: 0.3, y: 3.6, h: 1.5, w: 0.7, bg: 'white', fg: 'navy', shape: 'box' }] },
        ],
    };
    const SHOPS = [];
    for (const [key, side, start] of [['L', -1, 2.0], ['R', 1, 2.5]]) {
        let z = start;
        ROWS[key].forEach((s, i) => {
            const z1 = i === ROWS[key].length - 1 ? END : Math.min(END, z + s.w);
            SHOPS.push({ ...s, side, i, id: key + i, z0: z, z1 });
            z = z1;
        });
    }

    // ------------------------------------------------------------------ cameras and helpers
    const cams = {};
    function cam(view) {
        if (!cams[view]) {
            const v = VIEWS[view];
            const c = P.camera({ eye: v.eye, target: [v.eye[0], v.eye[1], v.eye[2] + 1], f: v.f, cx: v.cx, cy: v.cy });
            c.view = { name: view, ...v };
            c.units = [];   // what can be switched on: { id, kind, z, polys, c: [x, y], r, col }
            c.lamps = [];   // the roof's lamps: { bay, side, z, x, y, r }
            c.live = [];    // small life the painting asks for: { z, draw(g, t, s) }, s = { sign(id), lamp(bay), eve }
            cams[view] = c;
        }
        return cams[view];
    }
    function boxed(pts, m = 500) {
        let out = pts;
        for (const [ax, k, sg] of [[0, -m, 1], [0, W + m, -1], [1, -m, 1], [1, H + m, -1]]) {
            const inp = out, n = inp.length;
            out = [];
            for (let i = 0; i < n; i++) {
                const a = inp[i], b = inp[(i + 1) % n], ia = (a[ax] - k) * sg >= 0, ib = (b[ax] - k) * sg >= 0;
                if (ia) out.push(a);
                if (ia !== ib) { const t = (k - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
            }
            if (out.length < 3) return [];
        }
        return out;
    }
    const area = (g, pts, col, o) => P.area(g, boxed(pts), col, o);
    const grade = (g, pts, a, b, cols, o) => P.grade(g, boxed(pts), a, b, cols, o);
    const poly = (g, pts, col, a = 1) => {
        pts = boxed(pts);
        if (pts.length < 3) return;
        P.path(g, pts);
        g.fillStyle = css(col, a);
        g.fill();
    };
    const rule = (g, a, b, col, w, o) => { if (Math.abs(a[0]) + Math.abs(a[1]) + Math.abs(b[0]) + Math.abs(b[1]) < 3e4) P.rule(g, a, b, col, w, o); };
    const rect = (q, u0, u1, v0, v1) => [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)];
    const mid = (a, b, u = 0.5) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    // A stretch of a side's wall as a map: u runs from its left end on screen to its right
    // (so lettering laid along u reads the right way on both sides), v up; out: metres off the wall.
    const wallQ = (c, side, z0, z1, y0, y1, out = 0) => {
        const x = side * (HALF - out), a = side < 0 ? z0 : z1, b = side < 0 ? z1 : z0;
        return (u, v) => c.pt([x, y0 + (y1 - y0) * v, a + (b - a) * u]);
    };
    // a plane that faces down the avenue (towards us) at depth z
    const faceQ = (c, x0, x1, y0, y1, z) => (u, v) => c.pt([x0 + (x1 - x0) * u, y0 + (y1 - y0) * v, z]);
    // a cell for P.letter on a map: its top-left corner at (u, v), cw wide and ch high (in u, v)
    const cellOn = (q, u, v, cw, ch) => { const o = q(u, v), e = q(u + cw, v), d = q(u, v - ch); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; };
    const centre = (pts) => { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; };

    // ------------------------------------------------------------------ painting a view
    function paintView(g, view, L) {
        const c = cam(view), eve = L === 1, r0 = P.rng('avenue');
        if (!eve) { c.units = []; c.lamps = []; c.live = []; }
        const sAt = (z) => c.F / Math.max(0.5, z - c.eye[2]);          // logical units a metre at depth z
        // The avenue's light on a paint. k: how the surface takes it (−1 turned away or under
        // something … 1 facing it). At dusk the light is the roof's: dim, lilac, from above; in
        // the evening the lamps': warm, and nearly the paint's own colour.
        const light = (col, z, k = 0) => {
            const far = 1 - Math.exp(-Math.max(0, z) / 80);
            return eve ? mix(mix(mul(col, 0.8 + 0.14 * k), T.lamp, 0.1 + 0.05 * k), T.hazeEve, 0.36 * far)
                : mix(mix(mul(col, 0.52 + 0.12 * k), T.dusk, 0.4 - 0.06 * k), T.hazeDusk, 0.6 * far);
        };
        const glowing = (col, z) => mix(col, eve ? T.hazeEve : T.hazeDusk, 0.25 * (1 - Math.exp(-z / 120)));   // what gives light of its own
        const unit = (u) => { if (!eve) c.units.push(u); };
        const items = [];
        const put = (z, draw, first = 0) => items.push({ z, draw, first });

        mouth(g, c, { eve, light, glowing, sAt });
        floor(g, c, { eve, light, glowing, sAt });
        roof(g, c, { eve, light, glowing, sAt });
        for (const s of SHOPS) {
            put(s.z1, () => house(g, c, s, { eve, light, glowing, sAt, unit }), 1);
            for (const [k, sg] of s.signs.entries()) { const zs = lerp(s.z0, s.z1, sg.u); put(zs, () => sign(g, c, s, sg, k, zs, { eve, light, glowing, sAt, unit })); }
        }
        for (let i = 0; i <= NB; i++) for (const side of [-1, 1]) put(ribZ(i) + 0.01, () => column(g, c, i, side, { eve, light, glowing, sAt }));
        items.sort((a, b) => b.z - a.z || b.first - a.first);
        for (const it of items) it.draw();
        if (!eve) c.units.sort((a, b) => b.z - a.z);
    }

    // The far mouth: the street beyond and the dusk over it.
    function mouth(g, c, S) {
        const q = faceQ(c, -HALF, HALF, 0, APEX, END), az = Sky.SUN - 6, n = 14;
        const arch = [q(0, 0), q(1, 0)];
        for (let i = 0; i <= n; i++) { const x = HALF - (2 * HALF * i) / n; arch.push(c.pt([x, roofY(x), END])); }
        const sky = [0, 3, 7, 13, 21].map((el) => Sky.at(az, el));
        P.grade(g, arch, q(0.5, 0.12), q(0.5, 1), sky, { seed: 'av/mouth', flat: true });
        g.save();
        P.path(g, arch);
        g.clip();
        // the street outside: a house across it, a pole and its wires, the road
        const far = pc('#a391c4');
        poly(g, rect(q, 0, 1, 0, 0.17), mix(far, pc('#d8b6c6'), 0.5));
        poly(g, [q(0, 0.17), q(0, 0.5), q(0.16, 0.56), q(0.3, 0.5), q(0.3, 0.17)], far);
        poly(g, [q(0.66, 0.17), q(0.66, 0.42), q(1, 0.42), q(1, 0.17)], mix(far, pc('#b8a0cc'), 0.4));
        rule(g, q(0.56, 0.1), q(0.56, 0.78), mix(far, T.deep, 0.5), 2.2);
        for (const v of [0.7, 0.66, 0.6]) rule(g, q(0, v + 0.05), q(1, v - 0.03), mix(far, T.deep, 0.4), 0.8, { alpha: 0.8 });
        P.glow(g, ...q(0.45, 0.2), 90, 60, pc('#ffe6c8'), 0.5, 'source-over');
        g.restore();
    }

    // The paving: square tiles in two tones, a band of darker ones along each side and across
    // at every arch, and the mouth's light lying on it.
    function floor(g, c, S) {
        const zn = 1.3, f = (x, z) => c.pt([x, 0, z]);
        const quad = (x0, x1, z0, z1) => [f(x0, z0), f(x1, z0), f(x1, z1), f(x0, z1)];
        grade(g, quad(-HALF, HALF, zn, END), f(0, zn), f(0, END), [S.light(T.tile, 3, 0.2), S.light(T.tile, 14, 0.3), S.light(T.tile, 40, 0.5), S.light(T.tile, 60, 0.8)], { seed: 'av/floor', drift: 0.02 });
        // the bands
        for (const side of [-1, 1]) for (let i = 0; i < NB; i++) { const z0 = Math.max(zn, ribZ(i) - BAY), z1 = ribZ(i); poly(g, quad(side * 2.4, side * 3.0, z0, z1), S.light(T.band, (z0 + z1) / 2, 0.2), 0.8); }
        for (let i = 0; i <= NB; i++) poly(g, quad(-3.0, 3.0, ribZ(i) - 0.3, ribZ(i) + 0.3), S.light(T.band, ribZ(i), 0.2), 0.7);
        // every other tile a shade pinker, as far as tiles can be told apart
        for (let z = 1.8; z < 30; z += 0.6) for (let x = -2.4; x < 2.39; x += 0.6) {
            if ((Math.round(z / 0.6) + Math.round((x + 2.4) / 0.6)) % 2) continue;
            const zz = z + 0.3;
            if (Math.abs(((zz - Z0) / BAY + 0.5) % 1 - 0.5) * BAY < 0.3) continue;
            poly(g, quad(x, x + 0.6, z, z + 0.6), S.light(T.tile2, zz, 0.3), 0.55 * (1 - smooth(18, 30, z)));
        }
        // the joints
        const jc = (z) => S.light(T.joint, z, 0);
        for (let x = -3.6; x <= 3.61; x += 0.6) rule(g, f(x, zn), f(x, 34), jc(10), 1.1, { alpha: 0.5, dry: 0.3, seed: x });
        for (let z = 1.8; z < 34; z += 0.6) rule(g, f(-HALF, z), f(HALF, z), jc(z), clamp(S.sAt(z) * 0.012, 0.5, 1.6), { alpha: 0.5 * (1 - smooth(20, 34, z)), dry: 0.3, seed: z });
        // the mouth's light on the paving: a long smear towards us
        const m = f(0, END), n = f(0, 9);
        P.veil(g, [f(-1.4, END), f(1.4, END), f(2.6, 6), f(-2.6, 6)], m, n, pc('#ffe3d0'), S.eve ? 0.35 : 0.6, 0);
    }

    // The roof: panels between the purlins, the purlins, then the lattice arches from the far one.
    const SEG = 10;
    const arcPt = (j, k = 0) => { const a = Math.asin(HALF / RAD) * (2 * j / SEG - 1), R = RAD - k; return [R * Math.sin(a), CTR + R * Math.cos(a)]; };
    function roof(g, c, S) {
        const zn = 6;
        for (let i = NB - 1; i >= -1; i--) {
            const z0 = Math.max(zn, ribZ(i)), z1 = ribZ(i + 1), zm = (z0 + z1) / 2;
            if (z1 <= zn) continue;
            for (let j = 0; j < SEG; j++) {
                const [xa, ya] = arcPt(j), [xb, yb] = arcPt(j + 1), r = P.rng('av/panel' + i + '/' + j), old = r() < 0.16, up = 1 - Math.abs(j + 0.5 - SEG / 2) / (SEG / 2);
                // the panel is the dusk sky seen through milky plastic; the lamps warm it a little from below
                const day = mix(tone(old ? mix(T.panel, T.panelOld, 0.6) : T.panel, (r() - 0.5) * 0.05 + 0.03 * up), pc('#f3cfd6'), 0.5 * (1 - Math.exp(-zm / 60)));
                const col = S.eve ? mix(day, T.lamp, 0.16 * (1 - up) + 0.06) : day;
                area(g, [c.pt([xa, ya, z0]), c.pt([xb, yb, z0]), c.pt([xb, yb, z1]), c.pt([xa, ya, z1])], col, { seed: 'av/pn' + i + '/' + j, drift: 0.015, streak: 0.5, wob: 0.3 });
            }
        }
        const steel = (z, k) => (S.eve ? S.light(mix(T.steelDark, T.steel, 0.45), z, k) : mix(S.light(T.steelDark, z, k - 0.4), T.deep, 0.35));
        for (let j = 0; j <= SEG; j++) { const [x, y] = arcPt(j), s = c.seg([x, y, zn], [x, y, END]); if (s) rule(g, s[0], s[1], steel(20, 0), j === 0 || j === SEG ? 5 : 2.4, { alpha: 0.95, dry: 0.05, seed: j }); }
        for (let i = NB; i >= 0; i--) {
            const z = ribZ(i), s = S.sAt(z), w = clamp(s * 0.09, 1.2, 12), col = steel(z, 0.2), under = steel(z, -0.5);
            if (c.pt([HALF, EAVE, z])[1] < -40) continue;   // the whole arch is above the frame
            const outer = [], inner = [];
            for (let j = 0; j <= SEG * 2; j++) { outer.push(c.pt([...arcPt(j / 2), z])); inner.push(c.pt([...arcPt(j / 2, 0.5), z])); }
            if (s > 14) for (let j = 0; j < SEG * 2; j++) rule(g, j % 2 ? outer[j] : inner[j], j % 2 ? inner[j + 1] : outer[j + 1], under, w * 0.42, { alpha: 0.9, dry: 0.05, seed: i * 50 + j });
            P.stroke(g, outer, w, col, { t0: 1, t1: 1, seed: i });
            P.stroke(g, inner, w * 0.8, under, { t0: 1, t1: 1, seed: i + 100 });
        }
    }

    // A column under an arch with the lamps' bracket and its pair of globes.
    function column(g, c, i, side, S) {
        const z = ribZ(i), s = S.sAt(z), x = side * (HALF - 0.16);
        if (z < 4) return;
        const q = faceQ(c, x - COL, x + COL, 0, EAVE, z), col = S.light(T.steel, z, 0.1);
        area(g, rect(q, 0, 1, 0, 1), col, { seed: 'av/col' + i + side, flat: s < 30, streak: 0.4, wob: 0.3 });
        poly(g, rect(q, side < 0 ? 0.62 : 0, side < 0 ? 1 : 0.38, 0, 1), S.light(T.steelDark, z, -0.3), 0.55);
        poly(g, rect(q, -0.25, 1.25, 0, 0.35 / EAVE), S.light(T.steelDark, z, -0.2));           // its foot
        if (s > 30) poly(g, rect(q, 0, 1, 0.35 / EAVE, 0.75 / EAVE), S.light(T.rust, z, 0), 0.4);   // rust above it
        // the bracket and the globes
        const by = 5.05, reach = 0.8, lx = side * (HALF - 0.16 - reach), w = clamp(s * 0.05, 1, 6), st = S.light(T.steelDark, z, -0.2);
        rule(g, c.pt([x, by, z]), c.pt([lx - side * 0.26, by, z]), st, w, { dry: 0 });
        rule(g, c.pt([x, by - 0.5, z]), c.pt([lx + side * 0.2, by, z]), st, w * 0.7, { dry: 0 });
        for (const dx of [-0.24, 0.24]) {
            const p = c.pt([lx + dx, by - 0.34, z]), r = 0.19 * s;
            rule(g, c.pt([lx + dx, by, z]), [p[0], p[1] - r], st, w * 0.6, { dry: 0 });
            if (S.eve) P.glow(g, p[0], p[1], r * 3.2, r * 3.2, T.lamp, 0.55, 'screen');
            P.path(g, P.oval(p[0], p[1], r, r * 1.04, 16));
            g.fillStyle = css(S.eve ? S.glowing(T.globeOn, z) : S.light(T.globe, z, 0.5));
            g.fill();
            if (!S.eve && r > 4) { P.path(g, P.oval(p[0] - r * 0.25, p[1] - r * 0.3, r * 0.42, r * 0.34, 10)); g.fillStyle = css(S.light(T.white, z, 0.8), 0.6); g.fill(); }
            if (r > 3) poly(g, [[p[0] - r * 0.4, p[1] - r * 0.92], [p[0] + r * 0.4, p[1] - r * 0.92], [p[0] + r * 0.3, p[1] - r * 1.2], [p[0] - r * 0.3, p[1] - r * 1.2]], st);
            if (!S.eve) c.lamps.push({ bay: i, side, z, x: p[0], y: p[1], r });
        }
    }

    // One shop house: its front at the paving, the fascia over it, the family's floor above.
    function house(g, c, s, S) {
        const zm = (s.z0 + s.z1) / 2, sc = S.sAt(zm), len = s.z1 - s.z0, wall = T.walls[s.wall % T.walls.length], key = 'av/' + s.id;
        const r = P.rng(key), q = wallQ(c, s.side, s.z0, s.z1, 0, EAVE), V = 1 / EAVE, U = 1 / len;
        area(g, rect(q, 0, 1, 0, 1), S.light(wall, zm, 0), { seed: key, drift: 0.022, wob: 0.5 });
        // the front: a shutter, or the shop open on its lit inside between two piers
        const top = FASCIA[0] * V, pier = 0.28 * U;
        if (s.shut) {
            area(g, rect(q, pier, 1 - pier, 0, top), S.light(T.shutter, zm, -0.1), { seed: key + '/sh', drift: 0.015, streak: 0.3 });
            for (let y = 0.12; y < FASCIA[0]; y += 0.11) rule(g, q(pier, y * V), q(1 - pier, y * V), S.light(T.joint, zm, -0.3), clamp(sc * 0.008, 0.5, 1.4), { alpha: 0.6, seed: y });
        } else {
            const a = q(0.5, top), b = q(0.5, 0);
            grade(g, rect(q, pier, 1 - pier, 0, top), a, b, [S.glowing(T.inside, zm), S.glowing(mix(T.inside, T.insideDeep, 0.5), zm), S.glowing(T.insideDeep, zm)], { seed: key + '/in', drift: 0.02 });
            if (!S.eve) {   // its light on the paving
                const x0 = s.side * HALF, x1 = s.side * (HALF - 2.3), f = (x, z) => c.pt([x, 0, z]);
                P.veil(g, [f(x0, s.z0 + 0.2), f(x0, s.z1 - 0.2), f(x1, s.z1 + 0.3), f(x1, s.z0 - 0.3)], f(x0, zm), f(x1, zm), T.inside, 0.42, 0);
            }
        }
        // the fascia: a box sign along the front
        const fq = wallQ(c, s.side, s.z0 + 0.1, s.z1 - 0.1, FASCIA[0], FASCIA[1], 0.14), fpts = rect(fq, 0, 1, 0, 1), lit = s.flit && S.eve;
        const fb = T[s.fb ?? 'cream'], ff = T[s.ff ?? 'navy'];
        poly(g, rect(wallQ(c, s.side, s.z0 + 0.1, s.z1 - 0.1, FASCIA[0] - 0.05, FASCIA[0], 0.14), 0, 1, 0, 1), S.light(T.deep, zm, -0.4), 0.7);
        if (lit) grade(g, fpts, fq(0.5, 1), fq(0.5, 0), [S.glowing(mix(fb, T.white, 0.25), zm), S.glowing(fb, zm), S.glowing(mix(fb, T.white, 0.2), zm)], { seed: key + '/f', flat: sc < 40 });
        else area(g, fpts, S.light(s.flit ? mix(fb, T.shutter, 0.3) : fb, zm, 0.15), { seed: key + '/f', flat: sc < 40, drift: 0.02, streak: 0.5 });
        if (s.name && sc > 9) {
            // each glyph in its own cell: along a wall seen this steeply one cell says nothing of the next
            const chars = [...s.name], adv = [];
            let n = 0;
            for (const chr of chars) { adv.push(n); n += chr === ' ' ? 0.5 : 1.08; }
            const ch = 0.62, cw = Math.min(0.5 * U, 0.84 / n), u0 = 0.5 - (n * cw) / 2;
            P.letter(g, s.name, (i) => cellOn(fq, u0 + adv[i] * cw, 0.5 + ch / 2, cw * 0.96, ch), { col: lit ? S.glowing(ff, zm) : S.light(ff, zm, 0), w: clamp(sc * 0.035, 0.9, 6), seed: key });
        }
        if (s.flit) S.unit({ id: s.id + '/fascia', kind: 'box', z: zm, polys: [fpts], c: centre(fpts), r: 0.45 * sc, len: len * sc * 0.25, col: css(fb), shop: s.id });
        rule(g, fq(0, 1), fq(1, 1), S.light(T.frame, zm, 0.5), clamp(sc * 0.012, 0.6, 2), { alpha: 0.8 });
        // the floor above: two windows, one of them perhaps lit
        const n = len > 4.3 ? 2 : 1 + (r() < 0.5 ? 1 : 0);
        for (let k = 0; k < n; k++) {
            const u0 = (k + 0.2 + r() * 0.08) / n, u1 = (k + 0.8 - r() * 0.08) / n, v0 = (4.1 + r() * 0.2) * V, v1 = 5.45 * V, on = r() < 0.36;
            poly(g, rect(q, u0 - 0.012, u1 + 0.012, v0 - 0.012, v1 + 0.012), S.light(T.frame, zm, 0.3));
            poly(g, rect(q, u0, u1, v0, v1), on ? S.glowing(mix(T.insideDeep, T.inside, 0.5), zm) : S.light(T.glass, zm, -0.2));
            rule(g, q((u0 + u1) / 2, v0), q((u0 + u1) / 2, v1), S.light(T.frame, zm, 0.3), clamp(sc * 0.02, 0.7, 3));
            poly(g, rect(q, u0 - 0.03, u1 + 0.03, v0 - 0.02, v0 - 0.005), S.light(T.frame, zm, 0.6));
        }
        // the party wall's line and the eave's shade
        rule(g, q(s.side < 0 ? 1 : 0, 0), q(s.side < 0 ? 1 : 0, 1), S.light(T.ink, zm, -0.2), clamp(sc * 0.012, 0.6, 2), { alpha: 0.5 });
        P.veil(g, rect(q, 0, 1, 1 - 0.9 * V, 1), q(0.5, 1), q(0.5, 1 - 0.9 * V), S.light(T.deep, zm, -0.5), 0.4, 0);
    }

    // A sign standing out from the wall over the paving: it faces down the avenue.
    function sign(g, c, s, sg, k, zs, S) {
        const sc = S.sAt(zs), x1 = s.side * (HALF - 0.16), x0 = x1 - s.side * sg.w, xa = Math.min(x0, x1), xb = Math.max(x0, x1), th = 0.16;
        const q = faceQ(c, xa, xb, sg.y, sg.y + sg.h, zs), bg = T[sg.bg], fg = T[sg.fg], id = s.id + '/s' + k, chars = [...sg.t], n = chars.length;
        const st = S.light(T.steelDark, zs, -0.2), bw = clamp(sc * 0.035, 0.8, 4);
        // its arms to the wall
        for (const v of [0.12, 0.88]) rule(g, c.pt([s.side * HALF, sg.y + sg.h * v, zs]), c.pt([x1, sg.y + sg.h * v, zs]), st, bw, { dry: 0 });
        const face = sg.shape === 'round' || sg.shape === 'lantern' ? P.oval(...mid(q(0, 0), q(1, 1)), Math.abs(q(1, 0)[0] - q(0, 0)[0]) / 2, Math.abs(q(0, 1)[1] - q(0, 0)[1]) / 2, 22) : rect(q, 0, 1, 0, 1);
        // the edge that looks at the middle of the avenue
        const xe = s.side > 0 ? xa : xb, edge = [c.pt([xe, sg.y, zs]), c.pt([xe, sg.y + sg.h, zs]), c.pt([xe, sg.y + sg.h, zs + th]), c.pt([xe, sg.y, zs + th])];
        if (sg.shape === 'box' || sg.shape === 'neon') poly(g, edge, S.eve && sg.shape === 'box' ? S.glowing(mix(bg, T.deep, 0.35), zs) : S.light(mix(bg, T.deep, 0.5), zs, -0.3));
        const on = S.eve;
        if (sg.shape === 'neon') {
            // a dark board with the letters in tube: unlit, the glass is pale
            area(g, face, S.light(bg, zs, -0.1), { seed: id, flat: sc < 30, drift: 0.02 });
            const ch = 0.92 / n, cw = Math.min(0.8, ch * (sg.h / sg.w) * 0.92), cells = chars.map((_, i) => cellOn(q, 0.5 - cw / 2, 0.96 - i * ch, cw, ch * 0.9));
            chars.forEach((chr, i) => {
                const cell = cells[i], lw = clamp(sc * 0.03, 1, 7);
                if (on) { g.save(); g.globalCompositeOperation = 'screen'; P.letter(g, chr, cell, { col: fg, w: lw * 3.2, alpha: 0.35, seed: id + i }); g.restore(); }
                P.letter(g, chr, cell, { col: on ? S.glowing(mix(fg, T.white, 0.25), zs) : S.light(mix(fg, T.shutter, 0.6), zs, 0.2), w: lw, seed: id + i });
                if (on) P.letter(g, chr, cell, { col: T.white, w: lw * 0.35, alpha: 0.9, seed: id + i });
                const pts = [cell.o, [cell.o[0] + cell.u[0], cell.o[1] + cell.u[1]], [cell.o[0] + cell.u[0] + cell.v[0], cell.o[1] + cell.u[1] + cell.v[1]], [cell.o[0] + cell.v[0], cell.o[1] + cell.v[1]]];
                S.unit({ id: id + '/' + i, kind: 'neon', z: zs - 0.001 * i, polys: [pts], c: centre(pts), r: sg.w * sc * 0.6, col: css(fg), shop: s.id, last: s.kind === 'video' });
            });
            return;
        }
        if (sg.shape === 'lantern') {
            const [cx, cy] = centre(face), rx = Math.abs(q(1, 0)[0] - q(0, 0)[0]) / 2, ry = Math.abs(q(0, 1)[1] - q(0, 0)[1]) / 2;
            if (on) grade(g, face, [cx, cy - ry], [cx, cy + ry], [S.glowing(mix(bg, T.orange, 0.3), zs), S.glowing(mix(bg, T.yellow, 0.45), zs), S.glowing(bg, zs)], { seed: id, flat: true });
            else area(g, face, S.light(mul(bg, 0.8), zs, 0), { seed: id, flat: sc < 30 });
            for (let b = 1; b < 7; b++) { const v = b / 7, hw = Math.sqrt(1 - (2 * v - 1) ** 2); rule(g, [cx - rx * hw, cy - ry + 2 * ry * v], [cx + rx * hw, cy - ry + 2 * ry * v], S.light(T.deep, zs, 0), clamp(sc * 0.006, 0.4, 1.2), { alpha: on ? 0.25 : 0.4 }); }
            for (const v of [0, 1]) poly(g, [[cx - rx * 0.5, cy - ry + 2 * ry * v - ry * 0.07], [cx + rx * 0.5, cy - ry + 2 * ry * v - ry * 0.07], [cx + rx * 0.5, cy - ry + 2 * ry * v + ry * 0.07], [cx - rx * 0.5, cy - ry + 2 * ry * v + ry * 0.07]], S.light(T.deep, zs, -0.2));
        } else if (on) {
            // a lightbox: milky plastic with its tubes showing as brighter bands
            grade(g, face, q(0, 0.5), q(1, 0.5), [S.glowing(bg, zs), S.glowing(mix(bg, T.white, 0.35), zs), S.glowing(bg, zs), S.glowing(mix(bg, T.white, 0.3), zs), S.glowing(bg, zs)], { seed: id, flat: sc < 40, streak: 0.4 });
        } else area(g, face, S.light(mix(bg, T.shutter, 0.35), zs, 0.1), { seed: id, flat: sc < 30, drift: 0.02, streak: 0.5 });
        // its lettering, down the face
        const ch = Math.min(0.9 / n, 0.84 * (sg.w / sg.h)), cw = Math.min(0.84, ch * (sg.h / sg.w)), top = 0.5 + (n * ch) / 2;
        if (sc > 7) chars.forEach((chr, i) => P.letter(g, chr, cellOn(q, 0.5 - cw / 2, top - i * ch, cw, ch * 0.92), { col: on ? S.glowing(fg, zs) : S.light(mix(fg, T.shutter, 0.2), zs, 0), w: clamp(sg.w * cw * sc * 0.12, 0.9, 9), seed: id + i }));
        if (sg.shape === 'box') { const fr = S.light(T.frame, zs, on ? 0.6 : 0.2), w = clamp(sc * 0.014, 0.6, 2.4); for (const [a, b] of [[q(0, 0), q(1, 0)], [q(1, 0), q(1, 1)], [q(1, 1), q(0, 1)], [q(0, 1), q(0, 0)]]) rule(g, a, b, fr, w, { alpha: 0.9 }); }
        S.unit({ id, kind: sg.shape, z: zs, polys: sg.shape === 'box' ? [face, edge] : [face], c: centre(face), r: Math.max(sg.w, sg.h * 0.5) * sc * 0.6, col: css(sg.shape === 'lantern' ? T.orange : bg), shop: s.id });
    }

    // ------------------------------------------------------------------ the view on screen
    let spare = null;
    /**
     * The avenue at t. o:
     *   sign(unit) → 0…1   how far each unit is on at this drawing (default: all off)
     *   lamp(bay)  → 0…1   how far each arch's lamps are on (default: all off)
     *   lit: 1             everything on (the evening painting), whatever sign and lamp say
     *   life: false        the painting alone
     * What the painting asks to be drawn live (c.live) gets s = { sign(unit), on(unit id), lamp(bay), eve (0…1) }.
     */
    function back(g, env, view, t = 0, o = {}) {
        const c = cam(view), box = { x: 0, y: 0, w: W, h: H };
        const sp = (L) => Motion.sprite('avenue/' + view + '/' + L, box, env.k, (gg) => paintView(gg, view, L));
        const A = sp(0), B = sp(1);
        const sOn = o.lit ? () => 1 : o.sign ?? (() => 0), lOn = o.lit ? () => 1 : o.lamp ?? (() => 0);
        const bays = Array.from({ length: NB + 1 }, (_, i) => lOn(i)), eve = bays.reduce((a, b) => a + b, 0) / bays.length, all = bays.every((v) => v >= 1);
        if (all) B.draw(g);
        else {
            A.draw(g);
            // the units that are on: the evening painting through their outlines
            const lv = new Map();
            for (const u of c.units) { const v = sOn(u); if (v > 0.01) { const k = Math.round(v * 20) / 20; if (!lv.has(k)) lv.set(k, []); lv.get(k).push(u); } }
            for (const [v, us] of lv) {
                g.save();
                g.beginPath();
                for (const u of us) for (const p of u.polys) { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); }
                g.clip();
                g.globalAlpha = v;
                B.draw(g);
                g.restore();
            }
            // the lamps that are on: the evening painting round each lit bay, the far ones inside the near ones
            if (eve > 0) {
                const cv = g.canvas;
                if (!spare) spare = document.createElement('canvas');
                if (spare.width !== cv.width || spare.height !== cv.height) { spare.width = cv.width; spare.height = cv.height; }
                const m = spare.getContext('2d');
                m.setTransform(1, 0, 0, 1, 0, 0);
                m.globalCompositeOperation = 'source-over';
                m.clearRect(0, 0, spare.width, spare.height);
                m.setTransform(g.getTransform());
                for (let i = 0; i <= NB; i++) {
                    if (bays[i] <= 0.01) continue;
                    const z0 = Math.max(0.9, ribZ(i) - BAY * 0.75), z1 = ribZ(i) + BAY * 0.75, e = (z) => { const s = c.F / z, ctr = c.pt([0, 3.6, z]); return [ctr[0], ctr[1], 5.6 * s, 6.2 * s]; };
                    const [x, y, rx, ry] = e(z0), [x2, y2, rx2, ry2] = e(z1);
                    m.save();
                    m.beginPath();
                    m.ellipse(x, y, rx, ry, 0, 0, 6.2832);
                    if (i < NB) m.ellipse(x2, y2, rx2 * 0.8, ry2 * 0.8, 0, 0, 6.2832);
                    m.fillStyle = `rgba(255,255,255,${bays[i]})`;
                    m.fill('evenodd');
                    m.restore();
                }
                m.globalCompositeOperation = 'source-in';
                B.draw(m);
                m.globalCompositeOperation = 'source-over';
                g.save();
                g.setTransform(1, 0, 0, 1, 0, 0);
                g.filter = 'none';
                g.drawImage(spare, 0, 0);
                g.restore();
            }
        }
        if (o.life === false) return;
        // each unit's halo, and its smear on the paving under it
        const byId = new Map(c.units.map((u) => [u.id, u]));
        const st = { sign: sOn, on: (id) => (byId.has(id) ? sOn(byId.get(id)) : 0), lamp: (i) => bays[i] ?? 0, eve };
        const fl = [c.pt([-2.3, 0, 1.3]), c.pt([2.3, 0, 1.3]), c.pt([2.3, 0, END]), c.pt([-2.3, 0, END])];
        for (const pass of [0, 1]) {
            g.save();
            if (pass) { P.path(g, fl); g.clip(); }
            for (const u of c.units) {
                const v = sOn(u);
                if (v <= 0.01) continue;
                const k = v * lerp(1, 0.55, eve);
                if (!pass) P.glow(g, u.c[0], u.c[1], u.r * 2.4 + (u.len ?? 0), u.r * 2.4, u.col, 0.42 * k, 'screen');
                else { const fy = 2 * c.pt([0, 0, u.z])[1] - u.c[1]; P.glow(g, u.c[0], fy, u.r * 1.1 + (u.len ?? 0) * 0.6, u.r * 4.2, u.col, 0.3 * k, 'screen'); }
            }
            g.restore();
        }
        for (const l of c.live) l.draw(g, t, st);
    }
    /** The view's units, the farthest first (the dusk painting is made if it has not been yet). */
    function units(env, view) {
        Motion.sprite('avenue/' + view + '/0', { x: 0, y: 0, w: W, h: H }, env.k, (gg) => paintView(gg, view, 0));
        return cam(view).units;
    }
    /** Where a point of the avenue is on screen: → { x, y, s (logical units a metre), depth }. */
    const at = (view, x, z, y = 0) => cam(view).P({ x, y, z });
    return { VIEWS, SHOPS, HALF, EAVE, APEX, BAY, END, NB, ribZ, T, cam, back, units, at };
})();
