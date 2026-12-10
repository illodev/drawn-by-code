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
//     opens on a street and the dusk sky (the back of the gate's sign hangs in it)
//   the roof: steel arches every 4.5 m from z = 3 (lattice ribs springing at 6.2 m, crown at
//     8.4 m) on slim columns just inside the fronts, a gutter beam along each eave, purlins,
//     and translucent panels between them: by day the avenue's light comes through them.
//     From the arches hang the association's banners and a clock; on the columns, horn
//     loudspeakers, sprays of plastic blossom and a fire-extinguisher box
//   the lamps: at every arch, on each side, a bracket off the column with a pair of globes
//   the sides: a row of two-storey shop houses, each 4 to 4.8 m wide (ROWS): a front under a
//     fascia sign at 2.7…3.4 m (open on the shop, glazed, or a shutter), the family's floor
//     above it up to the eave, and the signs that stand out from the wall over the paving
//     (they face whoever walks the avenue, so from down its length they are what is seen)
//   in front of the fronts, within 1.4 m of them: stalls, wagons, boards, bicycles, a drinks
//     machine. The paving between x = −2.2 and 2.2 is kept clear: the cast walks there
//
// A shop is laid out in its own frame (E.at(s)): a metres along its front from its near end,
// y up, d metres out from the wall over the paving (negative: inside the shop). What a shop
// is and holds is in DRESS, by kind; the things themselves (a crate of fruit, a rack, a
// bicycle) are small painters that take a place in the plan, never a place on screen, so any
// camera can look at them.
//
// THE LIGHT: every view is painted twice, as it is at dusk with nothing switched on (the
// light is what comes through the roof and out of the open shops) and as it is the same
// evening with the signs and the roof's lamps lit. Whatever can be switched on is a UNIT:
// its outline, its colour and where it is. Avenue.back shows a unit that is on by laying the
// evening painting through the unit's outline, with its halo and its smear on the paving
// drawn live; the lamps bring the evening painting in bay by bay. The insides of the open
// shops are lit in both paintings.
//
// THE VIEWS: 'down' (from a standing eye a little left of the middle, straight down the
// avenue to its far mouth); and three that look across it, for the shots outside the video
// shop: 'out' (from inside the video shop, 2.25 m behind its glass front, across the avenue to
// the far side's fronts: the shop itself is sets/videoshop.js's), 'pave' (a long lens from
// beside Riku on the paving, back across the avenue towards the far side and the mouth we came
// in by: the background of a close-up, painted soft) and 'hip' (straight across at hip height,
// softer still). A view is a camera (eye, target, f, cx, cy; level unless it says level:
// false); depth is the distance along its axis, the painter's order goes by it, and whatever
// is behind the camera, wholly outside the frame or nearer than the view's `near` (what would
// stand between the camera and the cast) is not painted.
const Avenue = (() => {
    const P = CelPaint, W = 1440, H = 1080;
    const { clamp, lerp, mix, mul, tone, css } = P, pc = Sky.pc;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

    // ------------------------------------------------------------------ the plan
    const HALF = 3.6, EAVE = 6.2, APEX = 8.4, RAD = 4.045, CTR = APEX - RAD, BAY = 4.5, Z0 = 3, NB = 13, END = Z0 + NB * BAY;
    const FASCIA = [2.7, 3.4], COL = 0.07;   // the fascia band's height; a column's half width
    const roofY = (x) => CTR + Math.sqrt(Math.max(0, RAD * RAD - x * x));
    const ribZ = (i) => Z0 + i * BAY;
    // near: what is nearer than this along the axis is not painted (it would stand in front of
    // the cast); skip: shops left out (drawn by another set); soft: the background's softness in
    // px at 1440 logical (a long lens focused on the cast), which back(…, { soft }) overrides
    const VIEWS = {
        down: { eye: [-0.7, 1.5, 0], f: 1150, cx: 690, cy: 610 },
        out: { eye: [5.85, 1.28, 8.75], target: [4.85, 1.28, 8.75], f: 1600, cx: 720, cy: 760, near: 2.3, skip: ['R1'] },
        pave: { eye: [3.13, 1.5, 11.13], target: [2.0, 1.45, 10.0], f: 2900, cx: 720, cy: 540, near: 2.0, soft: 8 },
        // (its horizon low in the frame, at 800, and 6 cm back along him: the walkman and the hand that
        // comes down onto it sit left of the centre, whole, his front to the right)
        hip: { eye: [2.75, 0.92, 10.02], target: [1.75, 0.92, 10.02], f: 1800, cx: 720, cy: 800, near: 1.4, soft: 16 },
        // the title shot (intro B, bars 25–29): from the road 6.5 m outside the mouth we come in by,
        // level, down the avenue's length; the gate's sign along the top of the frame, cut by it (the
        // title is stamped over it). out: the view stands outside, so it paints the gate, the corner
        // houses' ends that face the road and the road up to the mouth. (At f 1150 a level camera
        // cannot have both the sign in the frame and the feet of whoever walks out to 6 m from the
        // lens: f 1050 with the horizon at 770 has both.)
        title: { eye: [-0.4, 1.45, -6.5], f: 1050, cx: 720, cy: 770, out: true },
        // the outro's wide (bars 165–168): intro A's camera, the avenue at dawn (see the morning)
        dawn: { eye: [-0.7, 1.5, 0], f: 1150, cx: 690, cy: 610, hour: 'dawn' },
    };
    // (a 1980s–90s paint catalogue: earthy, a little greyed; the arcade's roof a milky
    // fibreglass, shades the paint darker and warm-neutral, never lavender: see videoshop.js)
    const T = {
        walls: ['#eedbc8', '#e6cfb0', '#d3d6c8', '#e0d2c6', '#efe0cc', '#cfc4b8', '#e5c3ac', '#c4a08e', '#a9bfb4'].map(pc),
        // paving: the avenue's floor, worn tile a step darker than the shops, as the genre's floors are (the reference's sits at L* 40)
        tile: pc('#e8d6c6'), tile2: pc('#d4b8a8'), paving: pc('#a2958a'), paving2: pc('#918376'), band: pc('#b98a78'), joint: pc('#a8968c'),
        steel: pc('#b8cfc2'), steelDark: pc('#7a9490'), rust: pc('#a8735e'),
        panel: pc('#c9cfc4'), panelOld: pc('#cfc8bc'), panelNew: pc('#dde0d6'),
        glass: pc('#a3aeb3'), frame: pc('#e9e2d8'), ink: pc('#4a4248'), deep: pc('#3d3a44'),
        inside: pc('#ffe9bd'), insideDeep: pc('#f6c98f'), cool: pc('#e9f0ea'), shutter: pc('#c9c4bc'),
        dusk: pc('#657b99'), lamp: pc('#fff0cf'), shade: pc('#6a5e58'), hazeDusk: pc('#c8b4b0'), hazeEve: pc('#f3cfc0'),
        globe: pc('#ece6de'), globeOn: pc('#fffbe9'),
        red: pc('#e8625a'), pink: pc('#f08cb0'), yellow: pc('#f6d468'), white: pc('#fff6e2'), green: pc('#87ccab'), blue: pc('#78aee8'),
        orange: pc('#ff9d52'), navy: pc('#344358'), violet: pc('#7a93b6'), cream: pc('#f6e7c8'), lantern: pc('#f2564a'),
        wood: pc('#d2a98c'), woodDark: pc('#94705e'), card: pc('#d9b48f'), brass: pc('#ecc86a'), tin: pc('#c4c8cc'),
        foam: pc('#f6f2f4'), ice: pc('#dcedf6'), plastic: pc('#6f9fe2'), crate: pc('#f0cd5c'), tyre: pc('#4c4a50'),
        leaf: pc('#7fb48a'), leafDark: pc('#5b8f7f'), blossom: pc('#f5b8ca'), brick: pc('#b9796f'), tar: pc('#8a8480'),
        paper: pc('#f7efe2'), cloth: ['#f6eef0', '#eabcc8', '#b9c9ea', '#f3dfa6', '#bfe0cf'].map(pc),
    };
    const STOCK = ['#e8696a', '#f2a65a', '#f6d86b', '#9acca2', '#7fb5d0', '#759ac7', '#d599a6', '#f4ede6', '#537092', '#c98f6a'].map(pc);
    // The row on each side, from the mouth we come in by: w its width; wall (an index of
    // T.walls) and make (what the floor above is built of); name: what its fascia says, fb/ff
    // the fascia's ground and letters, flit: the fascia is a lightbox; shut: its shutter is
    // down (its signs stay dark); signs: what stands out over the paving
    //   { t: its text (read downwards), u: where along the front (0 near … 1 far), y: its foot,
    //     h, w: its size, bg, fg, shape: 'box' | 'round' | 'lantern' | 'neon' }
    const ROWS = {
        L: [
            { kind: 'grocer', w: 4.6, wall: 1, make: 'mortar', name: 'ヤサイ クダモノ', fb: 'cream', ff: 'green', signs: [] },
            { kind: 'books', w: 4.2, wall: 3, make: 'tile', name: '本 ザッシ', fb: 'white', ff: 'navy', flit: true, signs: [{ t: '本', u: 0.55, y: 3.7, h: 1.0, w: 0.95, bg: 'blue', fg: 'white', shape: 'box' }] },
            { kind: 'cafe', w: 4.4, wall: 7, make: 'boards', name: 'コーヒー ケーキ', fb: 'navy', ff: 'cream', signs: [{ t: 'コーヒー', u: 0.3, y: 3.1, h: 2.3, w: 0.62, bg: 'orange', fg: 'white', shape: 'box' }] },
            { kind: 'fish', w: 4.2, wall: 2, make: 'siding', name: 'サカナ', fb: 'white', ff: 'blue', flit: true, signs: [{ t: 'サカナ', u: 0.6, y: 3.6, h: 1.9, w: 0.66, bg: 'white', fg: 'blue', shape: 'box' }] },
            { kind: 'drugs', w: 4.4, wall: 0, make: 'mortar', name: 'クスリ', fb: 'white', ff: 'red', flit: true, signs: [{ t: 'クスリ', u: 0.35, y: 2.95, h: 2.1, w: 0.7, bg: 'red', fg: 'white', shape: 'box' }] },
            { kind: 'toys', w: 4.2, wall: 4, make: 'tile', name: 'オモチャ', fb: 'yellow', ff: 'red', signs: [{ t: 'オモチャ', u: 0.5, y: 3.3, h: 2.4, w: 0.64, bg: 'yellow', fg: 'red', shape: 'box' }] },
            { kind: 'barber', w: 4.5, wall: 5, make: 'mortar', name: 'トコヤ', fb: 'white', ff: 'navy', signs: [{ t: 'パーマ', u: 0.7, y: 3.9, h: 1.7, w: 0.6, bg: 'pink', fg: 'white', shape: 'box' }] },
            { kind: 'cleaner', w: 4.0, wall: 6, make: 'siding', name: 'クリーニング', fb: 'white', ff: 'blue', shut: true, signs: [{ t: 'クリーニング', u: 0.4, y: 3.0, h: 2.8, w: 0.5, bg: 'white', fg: 'blue', shape: 'box' }] },
            { kind: 'tea', w: 4.4, wall: 8, make: 'boards', name: '茶 タバコ', fb: 'green', ff: 'cream', signs: [{ t: 'タバコ', u: 0.25, y: 3.4, h: 1.5, w: 0.56, bg: 'red', fg: 'white', shape: 'box' }, { t: '茶', u: 0.75, y: 4.2, h: 0.9, w: 0.8, bg: 'green', fg: 'white', shape: 'round' }] },
            { kind: 'flowers', w: 4.2, wall: 3, make: 'mortar', name: '花', fb: 'pink', ff: 'white', signs: [{ t: '花', u: 0.5, y: 3.2, h: 1.0, w: 0.9, bg: 'pink', fg: 'white', shape: 'box' }] },
            { kind: 'bakery', w: 4.6, wall: 1, make: 'tile', name: 'パン', fb: 'orange', ff: 'white', signs: [{ t: 'パン', u: 0.4, y: 3.8, h: 1.5, w: 0.7, bg: 'orange', fg: 'white', shape: 'box' }] },
            { kind: 'liquor', w: 4.3, wall: 0, make: 'boards', name: '酒 山田屋', fb: 'navy', ff: 'yellow', signs: [{ t: '酒', u: 0.5, y: 3.0, h: 1.0, w: 0.9, bg: 'yellow', fg: 'navy', shape: 'box' }] },
            { kind: 'soba', w: 8, wall: 4, make: 'mortar', name: 'ソバ', fb: 'cream', ff: 'navy', signs: [{ t: 'ソバ', u: 0.3, y: 3.4, h: 1.3, w: 0.6, bg: 'lantern', fg: 'white', shape: 'lantern' }] },
        ],
        R: [
            { kind: 'closed', w: 5.1, wall: 5, make: 'mortar', name: 'カメヤ ブングテン', fb: 'cream', ff: 'navy', shut: true, last: true, signs: [] },
            { kind: 'video', w: 4.8, wall: 3, make: 'tile', name: 'レンタル ビデオ', fb: 'white', ff: 'pink', flit: true, signs: [{ t: 'ビデオ', u: 0.62, y: 3.15, h: 2.5, w: 0.8, bg: 'navy', fg: 'pink', shape: 'neon' }] },
            { kind: 'tv', w: 4.2, wall: 2, make: 'siding', name: 'デンキ', fb: 'yellow', ff: 'blue', flit: true, signs: [{ t: 'テレビ', u: 0.35, y: 3.5, h: 2.0, w: 0.66, bg: 'white', fg: 'blue', shape: 'box' }] },
            { kind: 'butcher', w: 4.4, wall: 0, make: 'mortar', name: '肉 コロッケ', fb: 'red', ff: 'white', flit: true, signs: [{ t: 'コロッケ', u: 0.3, y: 3.0, h: 2.2, w: 0.6, bg: 'yellow', fg: 'red', shape: 'box' }, { t: '肉', u: 0.75, y: 4.4, h: 1.0, w: 0.95, bg: 'red', fg: 'white', shape: 'round' }] },
            { kind: 'camera', w: 4.0, wall: 6, make: 'tile', name: 'カメラ', fb: 'yellow', ff: 'navy', flit: true, signs: [{ t: 'カメラ', u: 0.5, y: 3.3, h: 2.0, w: 0.66, bg: 'yellow', fg: 'navy', shape: 'box' }] },
            { kind: 'game', w: 4.5, wall: 5, make: 'siding', name: 'ゲーム', fb: 'violet', ff: 'yellow', flit: true, signs: [{ t: 'ゲーム', u: 0.4, y: 3.6, h: 2.0, w: 0.7, bg: 'violet', fg: 'yellow', shape: 'box' }] },
            { kind: 'clock', w: 4.5, wall: 4, make: 'mortar', name: 'トケイ メガネ', fb: 'white', ff: 'navy', signs: [{ t: 'メガネ', u: 0.3, y: 3.0, h: 1.9, w: 0.6, bg: 'white', fg: 'navy', shape: 'box' }, { t: 'トケイ', u: 0.78, y: 4.2, h: 1.5, w: 0.56, bg: 'green', fg: 'white', shape: 'box' }] },
            { kind: 'shoes', w: 4.2, wall: 1, make: 'boards', name: 'クツ', fb: 'cream', ff: 'red', shut: true, signs: [{ t: 'クツ', u: 0.5, y: 3.5, h: 1.5, w: 0.7, bg: 'white', fg: 'red', shape: 'box' }] },
            { kind: 'records', w: 4.4, wall: 8, make: 'tile', name: 'レコード', fb: 'navy', ff: 'yellow', signs: [{ t: 'レコード', u: 0.45, y: 3.1, h: 2.4, w: 0.6, bg: 'blue', fg: 'white', shape: 'box' }] },
            { kind: 'ramen', w: 4.2, wall: 7, make: 'boards', name: 'ラーメン', fb: 'red', ff: 'white', signs: [{ t: 'ラーメン', u: 0.3, y: 3.0, h: 1.6, w: 0.62, bg: 'lantern', fg: 'white', shape: 'lantern' }, { t: 'ギョーザ', u: 0.7, y: 4.0, h: 1.9, w: 0.56, bg: 'red', fg: 'yellow', shape: 'box' }] },
            { kind: 'snack', w: 4.4, wall: 3, make: 'mortar', name: 'スナック', fb: 'violet', ff: 'white', signs: [{ t: 'スナック', u: 0.5, y: 3.4, h: 2.2, w: 0.6, bg: 'violet', fg: 'white', shape: 'box' }] },
            { kind: 'yakitori', w: 4.3, wall: 0, make: 'boards', name: 'ヤキトリ', fb: 'cream', ff: 'red', signs: [{ t: 'ヤキトリ', u: 0.4, y: 3.0, h: 1.7, w: 0.62, bg: 'lantern', fg: 'white', shape: 'lantern' }] },
            { kind: 'sushi', w: 8, wall: 2, make: 'mortar', name: 'スシ', fb: 'white', ff: 'navy', signs: [{ t: 'スシ', u: 0.3, y: 3.6, h: 1.5, w: 0.7, bg: 'white', fg: 'navy', shape: 'box' }] },
        ],
    };
    // the stationer's last evening (R0, the title and the walk's views only): the section of his
    // front between a0 and a1 (metres along it from its near end) is still open
    const LAST = { a0: 0.3, a1: 2.4 };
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
    // the frame painted into: the screen, or (for the pieces of a pan, see SIDE) a wider one
    let FW = W, FH = H;
    function cam(view) {
        if (!cams[view]) cams[view] = makeCam(view, VIEWS[view]);
        return cams[view];
    }
    function makeCam(view, v) {
        {
            const c = P.camera({ eye: v.eye, target: v.target ?? [v.eye[0], v.eye[1], v.eye[2] + 1], level: v.level, f: v.f, cx: v.cx, cy: v.cy });
            c.view = { name: view, ...v };
            // a camera that looks down the avenue's length (as 'down' does) sees the shops' back
            // walls edge on and the lamps as rings round its axis; one that looks across sees them square
            c.along = Math.abs(c.fwd[2]) > 0.95;
            // Can anything in a box of the plan show? The part of the box in front of the near
            // plane is tested against each side of the frame (with a margin for strokes and glows).
            const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
            c.shows = (b, m = 60) => {
                const cs = [], pts = [], nr = c.near;
                for (const x of [b[0][0], b[1][0]]) for (const y of [b[0][1], b[1][1]]) for (const z of [b[0][2], b[1][2]]) cs.push(c.cc([x, y, z]));
                for (const p of cs) if (p[2] >= nr) pts.push(p);
                for (const [i, j] of EDGES) { const a = cs[i], e = cs[j]; if ((a[2] >= nr) !== (e[2] >= nr)) { const u = (nr - a[2]) / (e[2] - a[2]); pts.push([a[0] + (e[0] - a[0]) * u, a[1] + (e[1] - a[1]) * u, nr]); } }
                if (!pts.length) return false;
                const l = (c.cx + m) / c.F, r = (FW - c.cx + m) / c.F, u = (c.cy + m) / c.F, d = (FH - c.cy + m) / c.F;
                return !(pts.every((p) => p[0] < -l * p[2]) || pts.every((p) => p[0] > r * p[2]) || pts.every((p) => p[1] > u * p[2]) || pts.every((p) => p[1] < -d * p[2]));
            };
            c.units = [];   // what can be switched on: { id, kind, z, polys, c: [x, y], r, col }
            c.lamps = [];   // the roof's lamps: { bay, side, z, x, y, r }
            c.live = [];    // small life the painting asks for: { z, draw(g, t, s) }, s = { sign(unit), on(id), lamp(bay), eve, tv }
            return c;
        }
    }
    function boxed(pts, m = 500) {
        let out = pts;
        for (const [ax, k, sg] of [[0, -m, 1], [0, FW + m, -1], [1, -m, 1], [1, FH + m, -1]]) {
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
    const within = (g, pts, fn) => { pts = boxed(pts, 900); if (pts.length < 3) return; g.save(); P.path(g, pts); g.clip(); fn(); g.restore(); };

    // ------------------------------------------------------------------ the painter's tools
    // E: what every painter below is handed. Places are points of the plan [x, y, z]; paint is
    // E.L (a surface under the avenue's light), E.I (a surface inside a lit shop) or E.G
    // (something that gives light).
    function tools(g, c, S) {
        const pt = (p) => c.pt(p), eye = c.eye;
        const L = (col, p, k = 0) => S.light(col, p[2], k, p[1], p[0]);
        const I = (col, p, k = 0) => S.inside(col, p[2], k, p[0], p[1]);
        const G = (col, p) => S.glowing(col, p[2], p[0], p[1]);
        const sc = (p) => S.sAt(p[2], p[0], p[1]);
        const wd = (p, m, lo = 0.5, hi = 9) => clamp(m * sc(p), lo, hi);
        const fill = (pts3, col, a = 1) => poly(g, c.poly(pts3), col, a);     // (cut at the near plane)
        const line = (a, b, col, w, o) => { const s = c.seg(a, b); if (s) rule(g, s[0], s[1], col, w, o); };
        const sees = (p, n) => (eye[0] - p[0]) * n[0] + (eye[1] - p[1]) * n[1] + (eye[2] - p[2]) * n[2] > 0;
        const at = (s) => (a, y, d = 0) => [s.side * (HALF - d), y, s.z0 + a];
        // A box between two opposite corners. Each face that looks at the camera is filled (col:
        // a paint, or name → paint) and handed to o.on(name, q, pts, aisle): q its map (u from
        // its left on screen, v up; on the top, v away from −z), aisle: it looks at the avenue's
        // middle. Faces: top, bottom, front (looks at −z), back, west (−x), east.
        function box(a, b, col, o = {}) {
            const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), y0 = Math.min(a[1], b[1]), y1 = Math.max(a[1], b[1]), z0 = Math.min(a[2], b[2]), z1 = Math.max(a[2], b[2]);
            const lit = o.lit ?? L, k0 = o.k ?? 0, mx = (x0 + x1) / 2;
            const faces = [
                ['top', [0, 1, 0], [x0, y1, z0], (u, v) => pt([lerp(x0, x1, u), y1, lerp(z0, z1, v)]), 0.4],
                ['bottom', [0, -1, 0], [x0, y0, z0], (u, v) => pt([lerp(x0, x1, u), y0, lerp(z1, z0, v)]), -0.7],
                ['front', [0, 0, -1], [x0, y0, z0], (u, v) => pt([lerp(x0, x1, u), lerp(y0, y1, v), z0]), 0],
                ['back', [0, 0, 1], [x0, y0, z1], (u, v) => pt([lerp(x1, x0, u), lerp(y0, y1, v), z1]), -0.2],
                ['west', [-1, 0, 0], [x0, y0, z0], (u, v) => pt([x0, lerp(y0, y1, v), lerp(z1, z0, u)]), mx > 0 ? 0.2 : -0.3],
                ['east', [1, 0, 0], [x1, y0, z0], (u, v) => pt([x1, lerp(y0, y1, v), lerp(z0, z1, u)]), mx < 0 ? 0.2 : -0.3],
            ];
            for (const [name, n, p, q, k] of faces) {
                if (!sees(p, n)) continue;
                const pts = rect(q, 0, 1, 0, 1), cc = typeof col === 'function' ? col(name) : col, aisle = (name === 'east' && mx < 0) || (name === 'west' && mx > 0);
                const pm = [name === 'west' ? x0 : name === 'east' ? x1 : mx, name === 'top' ? y1 : name === 'bottom' ? y0 : (y0 + y1) / 2, name === 'front' ? z0 : name === 'back' ? z1 : (z0 + z1) / 2];
                if (cc) (o.brush ? area : poly)(g, pts, lit(cc, pm, k + k0), o.brush ? { seed: o.seed ?? Math.round(pts[0][0] * 7 + pts[0][1] * 3), drift: 0.02, streak: 0.5, wob: 0.4 } : o.alpha ?? 1);
                if (o.on) o.on(name, q, pts, aisle, pm);
            }
        }
        // points of a circle round p in the plane of U and V (two unit directions of the plan)
        const ring = (p, U, V, r, n = 14, a0 = 0, a1 = Math.PI * 2) => Array.from({ length: n + (a1 - a0 < 6.2 ? 1 : 0) }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n, ca = Math.cos(a) * r, sa = Math.sin(a) * r; return [p[0] + U[0] * ca + V[0] * sa, p[1] + U[1] * ca + V[1] * sa, p[2] + U[2] * ca + V[2] * sa]; });
        // An upright round thing (a bucket, a pot, a pole): p the middle of its foot, r0 and r1 its
        // radii at foot and top, h its height. o: top (the paint of its top, seen from above), k, lit
        function cyl(p, r0, r1, h, col, o = {}) {
            const lit = o.lit ?? L, k0 = o.k ?? 0, phi = Math.atan2(p[2] - eye[2], p[0] - eye[0]), n = o.n ?? 12;
            const at2 = (y, r, a0 = 0, a1 = Math.PI * 2, m = n) => ring([p[0], y, p[2]], [1, 0, 0], [0, 0, 1], r, m, a0, a1).map(pt);
            const lo = at2(p[1], r0), hi = at2(p[1] + h, r1), pm = [p[0], p[1] + h / 2, p[2]];
            poly(g, P.hull(lo.concat(hi)), lit(col, pm, k0));
            if (sc(p) * Math.max(r0, r1) > 2.5) {
                const a0 = p[0] < eye[0] ? phi + Math.PI * 0.5 : phi + Math.PI * 1.2, a1 = a0 + Math.PI * 0.3;
                poly(g, at2(p[1], r0, a0, a1, 4).concat(at2(p[1] + h, r1, a0, a1, 4).reverse()), lit(col, pm, k0 - 0.7), 0.6);
            }
            if (eye[1] > p[1] + h) poly(g, hi, lit(o.top ?? col, [p[0], p[1] + h, p[2]], k0 + 0.4));
            else if (o.under) poly(g, lo, lit(o.under, p, k0 - 0.5));
        }
        // a round thing (a fruit, a float, a paper ball): shade below, a light above
        function ball(p, r, col, o = {}) {
            const [x, y] = pt(p), R = r * sc(p), lit = o.lit ?? L, k0 = o.k ?? 0;
            if (R < 0.5 || x < -60 || x > FW + 60 || y > FH + 60) return;
            P.path(g, P.oval(x, y, R, R * (o.squash ?? 1), R > 5 ? 14 : 8));
            g.fillStyle = css(lit(col, p, k0));
            g.fill();
            if (R < 2.4) return;
            const sd = p[0] < eye[0] ? -1 : 1, pts = [];
            for (let i = 0; i <= 8; i++) { const a = 0.35 + (Math.PI * 0.95 * i) / 8; pts.push([x + sd * Math.cos(a) * R, y + Math.sin(a) * R * (o.squash ?? 1)]); }
            for (let i = 8; i >= 0; i--) { const a = 0.35 + (Math.PI * 0.95 * i) / 8; pts.push([x + sd * (Math.cos(a) * R * 0.98 - R * 0.34), y + (Math.sin(a) * R * 0.98 - R * 0.3) * (o.squash ?? 1)]); }
            poly(g, pts, lit(col, p, k0 - 0.75), 0.55);
            if (o.rib && R > 5) for (const a of [-0.9, -0.35, 0.25, 0.8]) P.stroke(g, [[x + Math.sin(a) * R * 0.2, y + R * 0.75], [x + Math.sin(a) * R * 0.62, y + R * 0.1], [x + Math.sin(a) * R * 0.78, y - R * 0.55]], Math.max(0.7, R * 0.07), lit(o.rib, p, k0 + 0.5), { t0: 0.8, t1: 0.2, alpha: 0.75 });
            if (R > 3.6 && o.shine !== false) { P.path(g, P.oval(x - sd * R * 0.3, y - R * 0.36, R * 0.24, R * 0.17, 8)); g.fillStyle = css(lit(T.white, p, 0.6), 0.55); g.fill(); }
        }
        // Lettering on a map, each glyph in its own cell (under this much perspective one cell
        // says nothing of the next). o: u, v (the first cell's top-left), cw, ch (a cell, in the
        // map's units), col, w (the stroke; default from the cell's size), down (read downwards), gap
        function text(q, str, o) {
            const chars = [...str], pos = [];
            let adv = 0;
            for (const ch of chars) { pos.push(adv); adv += ch === ' ' ? 0.5 : 1 + (o.gap ?? 0.08); }
            const c0 = cellOn(q, o.u, o.v, o.cw, o.ch), hpx = Math.hypot(c0.v[0], c0.v[1]), wpx = Math.hypot(c0.u[0], c0.u[1]);
            if (Math.min(hpx, wpx) < (o.min ?? 2.6)) return false;
            P.letter(g, str, (i) => (o.down ? cellOn(q, o.u, o.v - pos[i] * o.ch, o.cw, o.ch * 0.92) : cellOn(q, o.u + pos[i] * o.cw, o.v, o.cw * 0.92, o.ch)), { col: o.col, w: o.w ?? clamp(Math.min(hpx, wpx * 1.2) * (o.bold ?? 0.11), 0.7, 9), seed: o.seed ?? str, alpha: o.alpha });
            return true;
        }
        text.width = (str, gap = 0.08) => [...str].reduce((a, ch) => a + (ch === ' ' ? 0.5 : 1 + gap), 0);
        // a flat patch on a map
        const patch = (q, u0, u1, v0, v1, col, a = 1) => poly(g, rect(q, u0, u1, v0, v1), col, a);
        // a map turned so that its u runs from left to right on screen, whichever side of its plane
        // the camera is on (lettering on a thing that is lettered on both faces)
        const lr = (q) => (q(1, 0.5)[0] < q(0, 0.5)[0] ? (u, v) => q(1 - u, v) : q);
        // things to paint in order, the farthest first (a stable sort: ties keep their order)
        const far = (list, at) => list.map((x, i) => [c.depth(at(x)), i, x]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((e) => e[2]);
        return { g, c, S, pt, eye, L, I, G, sc, wd, fill, line, sees, at, box, ring, cyl, ball, text, patch, lr, far };
    }

    // ------------------------------------------------------------------ the avenue's light
    function lightOf(eve) {
        // The avenue's light on a paint. k: how the surface takes it (−1 turned away or under
        // something … 1 facing it); y: how high it is. At dusk the light is the roof's: dim,
        // lilac, from above, so the upper storeys take more of it than the fronts. In the evening
        // it is the lamps' and the shops': warm and full at the paving, and falling off into
        // violet shade above the lamps and under whatever is in their way.
        // What a lit shop throws on whatever stands on the paving before it (x given): the same lamp
        // in both paintings, and at dusk all the light there is.
        const open = SHOPS.filter((h) => !h.shut);
        const spill = (x, y, z) => {
            const ax = Math.abs(x);
            if (ax > HALF - 0.04 || ax < HALF - 2.3 || y > 2.9) return 0;
            let w = 0;
            for (const h of open) if (h.side * x > 0 && z > h.z0 - 0.4 && z < h.z1 + 0.4) w = Math.max(w, smooth(h.z0 - 0.4, h.z0 + 0.3, z) * (1 - smooth(h.z1 - 0.3, h.z1 + 0.4, z)));
            return w * smooth(HALF - 2.3, HALF - 0.6, ax) * (1 - smooth(1.9, 2.9, y));
        };
        // (d: how far the paint is from the camera, for the haze; looking down the avenue, its z)
        const light = (col, z, k = 0, y = 1.2, x, d = z) => {
            const far = 1 - Math.exp(-Math.max(0, d) / 80), up = smooth(2.8, 6.2, y), sp = x === undefined ? 0 : spill(x, y, z);
            let out;
            if (eve) {
                // lamp light is warm (it takes the blue out of a paint); what it does not reach
                // is the paint darker and a little cool, never a grey over it (and never a lavender: a
        // violet night is a 2010s anime's, not this film's)
                const kk = clamp(k - 0.6 * up, -1.3, 1.2), v = 0.87 + 0.16 * kk;
                const warm = mix([col[0] * v, col[1] * v * 0.95, col[2] * v * 0.87], T.lamp, 0.07 + 0.05 * kk);
                const cold = mix([col[0] * 0.6, col[1] * 0.56, col[2] * 0.66], T.shade, 0.24);
                out = mix(warm, cold, clamp(0.78 * up - 0.45 * Math.min(0, kk), 0, 0.88));
            } else {
                const kk = clamp(k + 0.3 * up, -1.3, 1.2), v = 0.64 + 0.12 * kk;
                out = mix([col[0] * v * 0.86, col[1] * v * 0.85, col[2] * v * 0.98], T.dusk, 0.15 - 0.04 * kk);
            }
            if (sp > 0) { const v = 0.9 + 0.1 * clamp(k, -1, 1); out = mix(out, mix([col[0] * v, col[1] * v * 0.96, col[2] * v * 0.88], T.inside, 0.14), sp * (eve ? 0.3 : 0.62)); }
            return mix(out, eve ? T.hazeEve : T.hazeDusk, (eve ? 0.34 : 0.6) * far);
        };
        return light;
    }
    const LIGHTS = [lightOf(false), lightOf(true)];
    /** A paint under the avenue's light at a place: e 0 (dusk) … 1 (the lamps are on); k how the surface takes it (−1 … 1). */
    const under = (col, e, x, z, y = 1, k = 0) => mix(LIGHTS[0](col, z, k, y, x), LIGHTS[1](col, z, k, y, x), clamp(e));

    // ------------------------------------------------------------------ the avenue at night (chorus 2)
    // Late, every shop shuttered, the stalls taken in; the roof's lamps on but dimmed and every
    // other arch's off (on: the odd arches, so the video shop's front is under one); the drinks
    // machine by the mouth lit as it always is; a window or two lit upstairs. Painted as the
    // station road's night is (road.js's night light: dark, cool, the paint's own colour kept) and
    // graded with it through the crossing's grade, twice: without the lights, and with them (the
    // lamps' warm light on the shutters and pools on the paving, the machine's white), what they
    // add laid over the graded painting as light (Crossing.nightGrade). Its HOUR is 'night'.
    const NTINT = pc('#2e3656'), NLAMP = pc('#efe6c2'), NVEND = pc('#e4f2ee');
    const NIGHT = {
        // the arches whose lamps are on (dimmed): the odd ones
        lamp: (i) => (i % 2 === 1 ? 1 : 0),
        // how strong a lit pair is (dimmed), how far it reaches (m)
        gain: 0.5, reach: 3.6,
        // the drinks machine's front (it lights what is before it): where, how far, how strong
        vend: { p: [2.85, 1.0, 6.05], reach: 1.9, gain: 0.75 },
    };
    // what the lights lay on a place of the plan: { lamp, vend } (0…1)
    function nightGlow(x, y, z) {
        let lamp = 0;
        const R2 = NIGHT.reach * NIGHT.reach;
        for (let i = Math.max(0, Math.floor((z - Z0) / BAY) - 2); i <= Math.min(NB, Math.ceil((z - Z0) / BAY) + 2); i++) {
            if (!NIGHT.lamp(i)) continue;
            for (const side of [-1, 1]) { const dx = x - side * (HALF - 0.96), dy = (y - 4.71) * 0.8, dzz = z - ribZ(i); lamp += Math.exp(-(dx * dx + dy * dy + dzz * dzz) / R2); }
        }
        const V = NIGHT.vend, vx = Math.min(0, x - V.p[0]), vz = z - V.p[2], vy = (y - V.p[1]) * 0.7;
        // (the machine lights the paving and what stands before it, not what is behind its back)
        const vend = x > 3.56 ? 0 : V.gain * Math.exp(-(vx * vx + vy * vy + vz * vz * 0.8) / (V.reach * V.reach));
        return { lamp: clamp(NIGHT.gain * lamp), vend: clamp(vend) };
    }
    // the night's light on a paint (road.js's, without its sky's haze: the roof is over it); with
    // lights, the lamps' and the machine's added
    // (the avenue's paints are warm pastels: through the crossing's grade, which keeps each paint's
    // own colour, and the print's finish they came out mauve beside the station road's blue-grey
    // night. At night each keeps a third of its colour and takes the night asphalt's cool cast,
    // as road.js's ground does; a figure's paints keep theirs: cool false)
    const NCAST = (() => { const a = pc('#5d6168'), y = 0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2]; return a.map((v) => v / y); })();
    const coolN = (col) => { const y = 0.299 * col[0] + 0.587 * col[1] + 0.114 * col[2]; return col.map((v, j) => clamp(y * NCAST[j] + (v - y) * 0.3, 0, 255)); };
    const nightLight = (lights, cool = true) => (col, z, k = 0, y = 1.2, x = 0) => {
        if (cool) col = coolN(col);
        const v = 0.4 + 0.07 * k + 0.05 * clamp(y / 6);
        let out = mix([col[0] * v * 0.82, col[1] * v * 0.88, col[2] * v * 1.12], NTINT, 0.36 - 0.06 * k);
        if (!lights) return out;
        const w = nightGlow(x, y, z);
        if (w.lamp > 0.003) out = mix(out, mix(mul(col, 0.95), NLAMP, 0.22), clamp(w.lamp * (0.7 + 0.3 * k)));
        if (w.vend > 0.003) out = mix(out, mix(col, NVEND, 0.25), clamp(w.vend * (0.75 + 0.25 * k)));
        return out;
    };
    const NLIGHTS = [nightLight(false), nightLight(true)];
    // (a plane as big as a house's front or the paving takes one paint per shape, so the lamps'
    // light would come out as patches: such planes are painted in the hour's light without the
    // lights, and what the lamps lay on them is laid over after as a glow; see house and floor)
    function plainLit(E, fn) {
        const S = E.S, l0 = S.light, l1 = S.lightD, f = HOURS[S.hour].plain ?? HOURS[S.hour].light(false);
        S.light = f; S.lightD = f; S.plain = true;
        try { fn(); } finally { S.light = l0; S.lightD = l1; S.plain = false; }
    }
    // the lit arches' light on a side's fronts between z0 and z1: a soft pool on the wall under each
    // lamp, brightest a little below it (laid with screen, clipped to the front)
    function lampsOnWall(E, side, z0, z1, a = 0.62) {
        const { g, c, S } = E, q = wallQ(c, side, z0, z1, 0, EAVE);
        within(g, rect(q, 0, 1, 0, 1), () => {
            for (let i = 0; i <= NB; i++) {
                if (!S.lampOn(i) || ribZ(i) < z0 - NIGHT.reach || ribZ(i) > z1 + NIGHT.reach) continue;
                const p = [side * HALF, 3.3, ribZ(i)], sc = S.sAt(p[2], p[0], p[1]), [x, y] = c.pt(p);
                P.glow(g, x, y, sc * NIGHT.reach * 0.95, sc * 2.8, NLAMP, a, 'screen');
            }
        });
    }

    // ------------------------------------------------------------------ the avenue at dawn (the outro)
    // The morning after chorus 2's night: every shutter still down but the greengrocer's (L0, up
    // first, his stall half set out), the roof's lamps all still on, going off arch by arch, and the
    // shops waking one after another. The roof's plastic lets in the morning, pale and a little cool.
    // The sun is just up, low, straight down the avenue from its far mouth and a little from the
    // right: its rays come in nearly level (DAWN.ray: per metre they travel towards us, 8 cm to the
    // left and 6 cm down), so they lie on the paving in a long gold tongue (the whole width at the far
    // mouth, a strip under the left row near us), light the left row's fronts at a graze, banded by
    // the shadows of the columns before them (each column's falls 1 to 3 m nearer us), and leave the
    // right row in the cool. Whatever stands in them throws a shadow many metres long towards us.
    // (Intro A's far mouth looks at the sunset; the outro's sun comes in by it all the same: the
    // morning walks in by the door the evening went out of. One constant turns it: DAWN.ray.)
    // A big plane in the sun (a front of the left row, the paving) is painted twice, out of the sun
    // and in it, and the second laid over the first through the sun's shape on it, its shadows cut
    // out (inSun); a small thing takes the sun by where it stands (sunAt).
    const DAWN = {
        ray: [-0.08, -0.06],
        amb: pc('#9eafd2'), gold: pc('#ffcd88'), haze: pc('#f7dbbb'), bounce: pc('#f2c9a0'),
        // open from the first drawing: the greengrocer
        open0: ['L0'],
    };
    const RX = -DAWN.ray[0], RY = -DAWN.ray[1], CX0 = HALF - 0.16 - COL, CX1 = HALF - 0.16 + COL;   // a row's columns' faces, from the middle
    // How much of the sun reaches a place of the plan (0…1): its ray, followed back to the far mouth,
    // must come in under the arch (and the gate's sign hung in it) and inside the right jamb, and miss
    // the columns of both rows on the way.
    function sunAt(x, y, z) {
        const s = Math.max(0, END - z), xm = x + RX * s, ym = y + RY * s;
        let k = (1 - smooth(HALF - 0.04, HALF + 0.04, xm)) * (1 - smooth(-0.1, 0.1, ym - roofY(clamp(xm, -HALF, HALF)) + 0.7));
        if (k <= 0) return 0;
        for (const side of [-1, 1]) {
            // the ray crosses the line of a row's columns (x between xa and xb) from s0 to s1 metres back
            const xa = side < 0 ? -CX1 : CX0, xb = side < 0 ? -CX0 : CX1;
            if (x >= xb) continue;
            const s0 = Math.max(0, (xa - x) / RX), s1 = Math.min(s, (xb - x) / RX);
            if (s1 < s0) continue;
            const za = z + s0, zb = z + s1;
            for (let i = Math.max(0, Math.floor((za - Z0 - COL) / BAY)); i <= Math.min(NB, Math.ceil((zb - Z0 + COL) / BAY)); i++) {
                const zc = ribZ(i), e = Math.min(zb - (zc - COL), (zc + COL) - za);
                if (e > 0 && y < EAVE + 0.5 - RY * (zc - z)) return 0;
            }
        }
        return k;
    }
    // the lamps still on at dawn: what they lay on a place (all the arches; weak against the morning)
    function dawnLamps(x, y, z) {
        let w = 0;
        const R2 = NIGHT.reach * NIGHT.reach;
        for (let i = Math.max(0, Math.floor((z - Z0) / BAY) - 2); i <= Math.min(NB, Math.ceil((z - Z0) / BAY) + 2); i++) for (const side of [-1, 1]) {
            const dx = x - side * (HALF - 0.96), dy = (y - 4.71) * 0.8, dzz = z - ribZ(i);
            w += Math.exp(-(dx * dx + dy * dy + dzz * dzz) / R2);
        }
        return clamp(0.45 * w);
    }
    // the dawn's light on a paint: the roof's pale morning from above, the sun where it reaches (sun
    // 'full': as if it reached everywhere, for the second painting of a plane in the sun; false: none),
    // the lamps with lights, and the morning's air down the avenue's length, gold towards the far mouth
    const dawnLight = (lights, sun = true) => (col, z, k = 0, y = 1.2, x) => {
        const v = 0.78 + 0.08 * k + 0.06 * clamp(y / 6);
        let out = mix([col[0] * v * 0.95, col[1] * v * 0.97, col[2] * v * 1.05], DAWN.amb, 0.2 - 0.03 * k);
        const s = sun === 'full' ? 1 : sun && x !== undefined ? sunAt(x, y, z) : 0;
        if (s > 0) out = mix(out, mix(mul(col, 1.12), DAWN.gold, 0.38), s * clamp(0.72 + 0.1 * k, 0.45, 0.85));
        if (lights) { const w = dawnLamps(x ?? 0, y, z); if (w > 0.003) out = mix(out, mix(mul(col, 1.02), NLAMP, 0.3), 0.32 * w); }
        return mix(out, DAWN.haze, 0.5 * smooth(16, END + 8, z));
    };
    const DLIGHTS = [dawnLight(false), dawnLight(true)];
    // A plane in the sun: paint(E2) paints it on a spare canvas as if the sun reached all of it, and
    // that is laid over what is painted already through the sun's shape (polys, screen polygons),
    // less the shadows cast on it (cuts), their edges a little soft.
    let sunSpare = null, sunMask = null;
    function inSun(E, paint, polys, cuts = []) {
        const { g, c, S } = E, cv = g.canvas, m = g.getTransform();
        if (!polys.length) return;
        const grab = (cvs) => { if (!cvs) cvs = document.createElement('canvas'); if (cvs.width !== cv.width || cvs.height !== cv.height) { cvs.width = cv.width; cvs.height = cv.height; } const x = cvs.getContext('2d', { willReadFrequently: true }); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.filter = 'none'; x.clearRect(0, 0, cvs.width, cvs.height); x.setTransform(m); return [cvs, x]; };
        let o, k;
        [sunSpare, o] = grab(sunSpare);
        const S2 = { ...S, light: HOURS.dawn.sunlit, lightD: HOURS.dawn.sunlit, plain: true };
        paint(Object.assign(tools(o, c, S2), { put: E.put, x0: E.x0, tag: E.tag }));
        [sunMask, k] = grab(sunMask);
        k.fillStyle = '#fff';
        // (the sun's edges: soft by its own size over the metres from what cuts it, a few px)
        k.filter = `blur(${Math.max(0.6, 1.6 * m.a).toFixed(2)}px)`;
        for (const p of polys) { const q = boxed(p, 900); if (q.length > 2) { P.path(k, q); k.fill(); } }
        k.filter = 'none';
        if (cuts.length) {
            k.globalCompositeOperation = 'destination-out';
            k.filter = `blur(${Math.max(0.6, 1.2 * m.a).toFixed(2)}px)`;
            for (const p of cuts) { const q = boxed(p, 900); if (q.length > 2) { P.path(k, q); k.fill(); } }
            k.filter = 'none';
            k.globalCompositeOperation = 'source-over';
        }
        o.setTransform(1, 0, 0, 1, 0, 0);
        o.globalCompositeOperation = 'destination-in';
        o.drawImage(sunMask, 0, 0);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(sunSpare, 0, 0);
        g.restore();
    }
    // the sun's lit stripes on the left row's wall between z0 and z1: between the columns' shadows,
    // each up to where the arch's shadow comes down on it ([[za, zb], …] and ytop(z))
    const wallTop = (z) => { const s = Math.max(0, END - z), xm = -HALF + RX * s; return xm > HALF ? -1 : Math.min(EAVE, roofY(clamp(xm, -HALF, HALF)) - 0.7 - RY * s); };
    function sunStripes(z0, z1) {
        const a = HALF - CX1, b = HALF - CX0, bands = [];
        for (let i = 0; i <= NB; i++) bands.push([ribZ(i) - COL - b / RX, ribZ(i) + COL - a / RX]);
        const out = [];
        let z = z0;
        for (const [ba, bb] of bands) { if (bb <= z) continue; if (ba >= z1) break; if (ba > z) out.push([z, Math.min(ba, z1)]); z = Math.max(z, bb); if (z >= z1) break; }
        if (z < z1) out.push([z, z1]);
        return out;
    }
    function sunOnWall(E, s, D) {
        if (s.side * RX > 0) return;            // the rays go towards −x: only the left row faces them
        const { c } = E, x = s.side * HALF, polys = [];
        for (const [za, zb] of sunStripes(s.z0, s.z1)) {
            const n = Math.max(2, Math.ceil((zb - za) / 0.5)), top = [];
            for (let j = 0; j <= n; j++) { const z = lerp(za, zb, j / n); top.push([x, Math.max(0, wallTop(z)), z]); }
            polys.push(c.poly([[x, -0.05, za], [x, -0.05, zb], ...top.reverse()]));
        }
        inSun(E, (E2) => house(E2, s, D), polys);
    }
    // what the right row takes back from the lit paving and the left row: a warm glow low on its fronts
    function bounceOnWall(E, s, clip = null) {
        if (s.side * RX < 0) return;
        const { g, c } = E, q = wallQ(c, s.side, s.z0, s.z1, 0, EAVE);
        P.veil(g, boxed(clip ?? rect(q, 0, 1, 0, 1)), q(0.5, 0), q(0.5, 0.45), DAWN.bounce, 0.16 * smooth(8, 50, (s.z0 + s.z1) / 2) + 0.06, 0, { op: 'screen' });
    }
    // The hours a view can be painted at besides the dusk and the evening (paintView's o.hour):
    // light(lights) the light on a paint, plain the light of a big plane (see plainLit), glowing what
    // gives light of its own, lamp(arch) whether its lamps are on, shop(s, o) the shop as it is then
    // (shut: its shutter down; woke: it has opened this morning, nothing set out yet)
    const HOURS = {
        night: { light: (lights) => NLIGHTS[lights ? 1 : 0], figure: (lights) => nightLight(lights, false), glowing: (col) => col, lamp: NIGHT.lamp, shop: (s) => ({ ...s, shut: true, last: false, hour: 'night' }) },
        dawn: {
            light: (lights) => DLIGHTS[lights ? 1 : 0], plain: dawnLight(false, false), sunlit: dawnLight(false, 'full'), figure: (lights) => dawnLight(lights),
            glowing: (col, z) => mix(col, DAWN.haze, 0.45 * smooth(16, END + 8, z)), lamp: () => 1,
            shop: (s, o) => { const open = (o.open ?? DAWN.open0).includes(s.id); return { ...s, shut: !open, last: false, hour: 'dawn', woke: open && !DAWN.open0.includes(s.id) }; },
        },
    };

    // ------------------------------------------------------------------ painting a view
    // o (for the pieces of a pan, see SIDE): cam, a camera of its own; sink(items, E), which is
    // handed what is to be painted instead of its being painted (the floor, the mouth and the roof
    // are left out); units, where the units the painters declare go (in either painting)
    // o.hour: 'night' (chorus 2: every shop shut, the lamps dimmed, see NIGHT) or 'dawn' (the outro,
    // see DAWN), each with o.lights: the painting made with its lights (the second of the two the
    // grade lays one over the other); L is then 1
    function paintView(g, view, L, o = {}) {
        const hour = o.hour ?? null;
        const c = o.cam ?? cam(view), eve = L === 1 && !hour, v = c.view;
        if (!eve && !o.cam && (!hour || (!o.lights && !o.only))) { c.units = []; c.lamps = []; c.live = []; }
        // Depth: how far a place of the plan is along the camera's axis. A paint or a size asked
        // for by z alone is taken at x (default the middle) and y: looking down the avenue the
        // depth is z whatever they are.
        const dz = (z, x = 0, y = 1.2) => c.depth([x, y, z]);
        const sAt = (z, x, y) => c.F / Math.max(0.5, dz(z, x, y));          // logical units a metre there
        const lit0 = LIGHTS[eve ? 1 : 0], light = hour ? HOURS[hour].light(o.lights) : (col, z, k = 0, y = 1.2, x, d) => lit0(col, z, k, y, x, d ?? dz(z, x, y));
        const glowing = hour ? HOURS[hour].glowing : (col, z, x, y) => mix(col, eve ? T.hazeEve : T.hazeDusk, 0.25 * (1 - Math.exp(-dz(z, x, y) / 120)));   // what gives light of its own
        // a surface inside an open shop, under the shop's own tubes: the same in both paintings
        const inside = (col, z, k = 0, x, y) => mix(mix(mul(col, 0.9 + 0.12 * k), T.inside, 0.2), eve ? T.hazeEve : T.hazeDusk, 0.3 * (1 - Math.exp(-dz(z, x, y) / 100)));
        const items = [];
        // a unit's depth orders the halos and the switching (the farthest first): its z, at its x
        // lightD: the light on a paint whose x only sets how far it is (no shop's spill reaches it)
        // (at an hour, the light is the same with or without x: there is no shop's spill)
        const lightD = hour ? light : (col, z, k, y = 1.2, x) => light(col, z, k, y, undefined, dz(z, x, y));
        const S = { eve, light, lightD, glowing, inside, sAt, dz, unit: (u) => { if (hour) return; if (o.units) o.units.push({ ...u, d: dz(u.z, u.x ?? E.x0, 1) }); else if (!eve) c.units.push({ ...u, d: dz(u.z, u.x ?? E.x0, 1) }); }, live: (l) => { if (!eve && !o.cam && !hour) c.live.push(l); } };
        // (the hour: which lamps are on, whether this is the painting with the lights)
        // (at dawn the painting without the lights has every lamp off; o.stall(k, tier): which of the
        // greengrocer's crates are out yet; o.only: 'curtains' (the shutters of the shops in o.rolls
        // alone) or 'fronts' (everything that stands before the fronts, the fronts left out))
        if (hour) Object.assign(S, { hour, lights: !!o.lights, lampOn: hour === 'dawn' && !o.lights ? () => 0 : HOURS[hour].lamp, stall: o.stall ?? null, only: o.only ?? null, rolls: o.rolls ?? [] });
        const E = tools(g, c, S);
        // Something to paint at its depth: key is a place of the plan [x, y, z], or its z alone (at
        // E.x0 across: while a shop is dressed, the middle of the band before its front); 1e3 or
        // more: under everything. box [[x0, y0, z0], [x1, y1, z1]], what it covers (default some
        // metres round the key), decides whether the view sees it at all.
        E.x0 = 0;
        E.tag = null;
        const seen = new Map();
        E.put = (key, draw, first = 0, box) => {
            const p = typeof key === 'number' ? [E.x0, 1, key] : key, d = typeof key === 'number' && key >= 1e3 ? key : c.depth(p);
            // (an id that is the same whatever the camera, for the pieces of a pan)
            const id0 = (E.tag ?? '') + '|' + p.map((u) => u.toFixed(3)).join(',') + '|' + first, n = seen.get(id0) ?? 0;
            seen.set(id0, n + 1);
            if (v.near && d < v.near) return;
            if (!c.shows(box ?? [[p[0] - 1.5, 0, p[2] - 1.5], [p[0] + 1.5, Math.max(3.5, p[1] + 1.5), p[2] + 1.5]])) return;
            items.push({ z: d, draw, first, p, box, zkey: typeof key === 'number', x0: E.x0, tag: E.tag, id: id0 + '#' + n });
        };

        // (the floor alone, between two z: a strip of the ground of a pan)
        if (o.floor) { within(g, c.poly([[-HALF - 0.6, 0, o.floor[0]], [HALF + 0.6, 0, o.floor[0]], [HALF + 0.6, 0, o.floor[1]], [-HALF - 0.6, 0, o.floor[1]]]), () => floor(E)); return; }
        if (!o.sink && !o.only) {
            if (c.shows([[-HALF, 0, END], [HALF, APEX, END]])) mouth(E);
            floor(E);
            if (v.out) outside(E);
            if (c.shows([[-HALF, EAVE - 0.35, Z0 - 0.5], [HALF, APEX, END]])) roof(E);
        }
        if ((!c.along || v.out) && o.only !== 'curtains') gates(E);
        for (const s0 of SHOPS) {
            if (v.skip?.includes(s0.id)) continue;
            // (at an hour every shop is shut, as it was left: its stalls in, its shutter down)
            const s = hour ? HOURS[hour].shop(s0, o) : s0;
            // (looking across, a house is what is on its wall, no further out than a washing pole: what
            // stands out over the paving is put on its own; looking down the avenue, as it always was)
            const D = DRESS[s.kind] ?? plain({}), xf = s.side * HALF, xo = s.side * (HALF - (c.along ? 1.6 : 0.5)), xi = s.side * (HALF + 3.6);
            // a house goes under whatever stands before it: at the far end of its front, as the view goes
            const zk = c.depth([xf, 0, s.z1]) >= c.depth([xf, 0, s.z0]) ? s.z1 : s.z0;
            // (at dawn a house's piece is known by its shop: its shutter may roll up, see the morning)
            E.tag = hour === 'dawn' ? 'house/' + s.id : null;
            if (o.only !== 'fronts' && (o.only !== 'curtains' || S.rolls.includes(s.id))) E.put([xf, 0, zk], () => house(E, s, D), 1, [[Math.min(xo, xi), 0, s.z0], [Math.max(xo, xi), EAVE + 0.1, s.z1]]);
            E.tag = null;
            if (o.only === 'curtains') continue;
            E.x0 = s.side * (HALF - 0.7);
            // (a shop that has just opened has nothing set out yet)
            if (D.out && !(hour && (s.shut || s.woke)) && o.only !== 'curtains') D.out(E, s);
            E.x0 = 0;
            E.tag = 'sign';
            for (const [k, sg] of s.signs.entries()) {
                const zs = lerp(s.z0, s.z1, sg.u), xm = s.side * (HALF - 0.16 - sg.w / 2);
                E.put([xm, sg.y + sg.h / 2, zs], () => sign(E, s, sg, k, zs), 0, [[Math.min(xf, xm * 2 - xf), sg.y - 0.2, zs - 0.3], [Math.max(xf, xm * 2 - xf), sg.y + sg.h + 0.6, zs + 0.4]]);
            }
            E.tag = null;
        }
        if (o.only !== 'curtains') {
            for (let i = 0; i <= NB; i++) for (const side of [-1, 1]) {
                const x = side * (HALF - 0.16), xr = side * (HALF - 1.45);
                E.put([x, 2, ribZ(i) + 0.01], () => column(E, i, side), 0, [[Math.min(x, xr) - 0.1, 0, ribZ(i) - 0.25], [Math.max(x, xr) + 0.1, EAVE, ribZ(i) + 0.35]]);
            }
            hangings(E);
            furniture(E);
        }
        if (o.sink) return o.sink(items, E);
        items.sort((a, b) => b.z - a.z || b.first - a.first);
        for (const it of items) it.draw();
        if (!eve) c.units.sort((a, b) => b.d - a.d);
    }

    // ------------------------------------------------------------------ the far mouth
    // The street the avenue gives on, in a few true silhouettes against the dusk (the same in
    // both paintings: the lamps come on within the same minute), and the back of the gate's
    // sign hung in the arch.
    function mouth(E) {
        const { g, c } = E, q = faceQ(c, -HALF, HALF, 0, APEX, END), az = Sky.SUN - 6, n = 14;
        const arch = [q(0, 0), q(1, 0)];
        for (let i = 0; i <= n; i++) { const x = HALF - (2 * HALF * i) / n; arch.push(c.pt([x, roofY(x), END])); }
        // (at dawn: the sky just after sunrise, pale gold low and peach above, the sun itself just behind
        // the right jamb; the street against it, cool and soft, its windows dark, the road taking the glare)
        const dawn = E.S.hour === 'dawn';
        const sky = dawn ? ['#fff3d2', '#fde4b6', '#f7d2ad', '#ecc6b2', '#dcc1bd'].map(pc) : [0, 3, 7, 13, 21].map((el) => Sky.at(az, el));
        P.grade(g, arch, q(0.5, 0.12), q(0.5, 1), sky, { seed: 'av/mouth', flat: true });
        within(g, arch, () => {
            const far = pc(dawn ? '#b2a9b6' : '#869bb8'), near = pc(dawn ? '#9a91a3' : '#708aab'), warm = pc(dawn ? '#fff4d8' : '#ffe6c8'), ink = mix(near, T.deep, 0.55);
            P.glow(g, ...q(dawn ? 0.9 : 0.42, 0.24), dawn ? 120 : 80, 44, warm, dawn ? 0.8 : 0.5, 'source-over');
            // the hill behind the town, the houses across the street under their roofs, a window or two lit
            poly(g, [q(0, 0.2), q(0, 0.37), q(0.2, 0.43), q(0.45, 0.34), q(0.7, 0.41), q(1, 0.35), q(1, 0.2)], mix(far, pc(dawn ? '#e6cdc6' : '#d8b6c6'), 0.55));
            [[-0.02, 0.2, 0.3, 0.37], [0.2, 0.37, 0.25, 0.32], [0.37, 0.53, 0.22, 0.29], [0.62, 0.8, 0.3, 0.38], [0.8, 1.02, 0.25, 0.33]].forEach(([u0, u1, v0, v1], i) => {
                const col = mix(far, near, 0.2 + 0.25 * (i % 3)), r = P.rng('av/mh' + i);
                poly(g, rect(q, u0, u1, 0.15, v0), col);
                poly(g, [q(u0 - 0.015, v0), q(u1 + 0.015, v0), q(u1 - 0.035, v1), q(u0 + 0.035, v1)], mix(col, T.deep, 0.32));
                for (let k = 0; k < 4; k++) { const u = lerp(u0 + 0.03, u1 - 0.06, r()), v = lerp(0.19, v0 - 0.045, r()); if (r() < 0.55) { const w = r() < 0.6; if (!dawn || k === 1) poly(g, rect(q, u, u + 0.032, v, v + 0.026), dawn ? mix(col, warm, 0.5) : w ? warm : pc('#c6e9e2')); } }
            });
            // the road, its kerb and the bars of a crossing
            poly(g, rect(q, 0, 1, 0, 0.16), dawn ? pc('#ead2bd') : mix(far, pc('#d8b6c6'), 0.42));
            poly(g, rect(q, 0, 1, 0.04, 0.1), dawn ? pc('#f6e0c4') : mix(near, pc('#c6a8ae'), 0.35));
            for (let k = 0; k < 7; k++) poly(g, rect(q, 0.2 + k * 0.09, 0.25 + k * 0.09, 0.048, 0.092), pc(dawn ? '#fff4de' : '#f1dfe3'), 0.85);
            // a van parked across the way
            poly(g, [q(0.08, 0.1), q(0.08, 0.2), q(0.115, 0.225), q(0.25, 0.225), q(0.25, 0.1)], pc('#e9dfe6'));
            poly(g, rect(q, 0.12, 0.18, 0.17, 0.212), near, 0.85);
            poly(g, rect(q, 0.08, 0.25, 0.1, 0.125), mix(pc('#e9dfe6'), near, 0.5));
            for (const u of [0.12, 0.215]) { P.path(g, P.oval(...q(u, 0.1), 3.2, 3.2, 8)); g.fillStyle = css(ink); g.fill(); }
            // a pole with its crossarms and transformer, the wires, a street lamp just lit
            rule(g, q(0.57, 0.1), q(0.57, 0.84), ink, 2.1, { dry: 0 });
            rule(g, q(0.515, 0.78), q(0.625, 0.78), ink, 1.3, { dry: 0 });
            rule(g, q(0.535, 0.725), q(0.605, 0.725), ink, 1.1, { dry: 0 });
            poly(g, rect(q, 0.578, 0.606, 0.6, 0.675), ink);
            for (const [v0, v1] of [[0.8, 0.72], [0.745, 0.69], [0.66, 0.6]]) { rule(g, q(0, v0 + 0.05), q(0.57, v0 - 0.02), ink, 0.7, { alpha: 0.8 }); rule(g, q(0.57, v0 - 0.02), q(1, v1 + 0.06), ink, 0.7, { alpha: 0.8 }); }
            rule(g, q(0.88, 0.1), q(0.88, 0.5), ink, 1.2, { dry: 0 });
            rule(g, q(0.88, 0.5), q(0.82, 0.52), ink, 1, { dry: 0 });
            if (!dawn) P.glow(g, ...q(0.82, 0.505), 8, 8, warm, 0.95, 'source-over');
            // the sun, just behind the right jamb: its glare spilling round it into the mouth
            if (dawn) { P.glow(g, ...q(1.08, 0.3), 70, 70, pc('#fffbea'), 0.95, 'screen'); P.glow(g, ...q(1.0, 0.28), 26, 120, pc('#fff3cf'), 0.5, 'screen'); }
        });
        // the back of the gate's sign: a board in a frame of angle iron, hung from the arch by two stays
        const z = END - 0.5, st = mix(pc('#708aab'), T.deep, 0.5), bq = faceQ(c, -2.2, 2.2, 6.1, 7.05, z);
        for (const x of [-1.6, 1.6]) rule(g, c.pt([x, 7.05, z]), c.pt([x, roofY(x), z]), st, 1.4, { dry: 0 });
        poly(g, rect(bq, 0, 1, 0, 1), mix(st, pc('#9badc7'), 0.35));
        for (let k = 0; k <= 8; k++) rule(g, bq(k / 8, 0), bq(k / 8, 1), st, k % 8 ? 0.8 : 1.6, { dry: 0 });
        for (const v of [0, 0.5, 1]) rule(g, bq(0, v), bq(1, v), st, v === 0.5 ? 0.8 : 1.6, { dry: 0 });
    }

    // ------------------------------------------------------------------ the paving
    // Square tiles in two tones with a band of darker ones along each side and across at every
    // arch; in front of each row an apron of cement with the drain under its grating; the wear
    // of feet down the middle; and, the tiles being glazed, what lies on them of the lights.
    function floor(E) {
        if (E.S.hour === 'night' && E.S.lights && !E.S.plain) { plainLit(E, () => floor(E)); return; }
        // (at dawn: out of the sun, then in it through its tongue, the shadows cut out; the lamps' pools, weak)
        if (E.S.hour === 'dawn' && !E.S.plain) {
            const { g, c, S } = E;
            plainLit(E, () => floor(E));
            sunOnGround(E);
            if (S.lights) within(g, c.poly([[-HALF, 0, c.along ? 1.2 : -0.6], [HALF, 0, c.along ? 1.2 : -0.6], [HALF, 0, END], [-HALF, 0, END]]), () => {
                for (let i = 0; i <= NB; i++) for (const side of [-1, 1]) groundGlow(E, [side * 2.64, ribZ(i)], 2.2, 2.0, NLAMP, 0.26);
            });
            return;
        }
        // (looking across, the paving runs out to the mouth we came in by, under the gates; every
        // shape is cut at the near plane, every mark that would be behind the camera is left out)
        const { g, c, S } = E, along = c.along, out = c.view.out, zn = out ? -0.4 : along ? 3.4 : -0.6, z6 = along && !out ? 3.6 : 0, f = (x, z) => c.pt([x, 0, z]);
        const quad = (x0, x1, z0, z1) => c.poly([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]]);
        const fl = (col, z, k = 0.3, x = 0) => S.light(col, z, k, 0, undefined, S.dz(z, x, 0));
        const seen = (x, z) => S.dz(z, x, 0) > 0.6, ln = (x0, z0, x1, z1) => c.seg([x0, 0, z0], [x1, 0, z1]) ?? [[-9e4, 0], [-9e4, 0]];
        if (along) grade(g, quad(-HALF - 0.4, HALF + 0.4, zn, END), f(0, zn), f(0, END), [4, 5.4, 8, 14, 34].map((z, i) => fl(T.paving, z, 0.2 + 0.1 * i)), { seed: 'av/floor', drift: 0.02 });
        else {
            // from the paving at the frame's foot to where it runs under the far fronts
            const pa = c.ground(c.cx, H + 60), pb = c.ground(c.cx, c.cy + (H - c.cy) * 0.3);
            grade(g, quad(-HALF - 0.4, HALF + 0.4, zn, END), c.pt(pa), c.pt(pb), [0, 0.5, 1].map((u, i) => fl(T.paving, lerp(pa[2], pb[2], u), 0.25 + 0.1 * i, lerp(pa[0], pb[0], u))), { seed: 'av/floor', drift: 0.02 });
        }
        // the bands
        for (const side of [-1, 1]) for (let i = 0; i <= NB; i++) { const z0 = Math.max(zn, ribZ(i) - BAY), z1 = ribZ(i); if (z1 > zn) poly(g, quad(side * 2.4, side * 3.0, z0, z1), fl(T.band, (z0 + z1) / 2, 0.2, side * 2.7), 0.8); }
        for (let i = 1; i <= NB; i++) poly(g, quad(-3.0, 3.0, ribZ(i) - 0.3, ribZ(i) + 0.3), fl(T.band, ribZ(i), 0.2), 0.7);
        // every other tile a shade pinker, as far as tiles can be told apart; here and there one relaid in another batch
        const r = P.rng('av/paving');
        for (let z = z6; z < 30; z += 0.6) for (let x = -2.4; x < 2.39; x += 0.6) {
            const odd = (Math.round(z / 0.6) + Math.round((x + 2.4) / 0.6)) % 2, zz = z + 0.3, roll = r();
            if (Math.abs(((zz - Z0) / BAY + 0.5) % 1 - 0.5) * BAY < 0.3) continue;
            if (!odd) poly(g, quad(x, x + 0.6, z, z + 0.6), fl(T.paving2, zz, 0.3, x + 0.3), 0.55 * (1 - smooth(18, 30, S.dz(z, x, 0))));
            if (roll < 0.045 && z < 20) poly(g, quad(x, x + 0.6, z, z + 0.6), fl(roll < 0.02 ? T.cream : T.joint, zz, 0.3, x + 0.3), 0.3);
        }
        // the joints
        const jc = (z, x) => fl(T.joint, z, 0, x);
        if (c.view.rig) {
            // (a rig sees the paving square on and near: the joints a strip at a time, as wide as they are there)
            const za = Math.max(zn, c.eye[2] - 9), zb = c.eye[2] + 9;
            for (let x = -3.0; x <= 3.01; x += 0.6) if (seen(x, c.eye[2])) rule(g, ...ln(x, za, x, zb), jc(c.eye[2], x), clamp(S.sAt(c.eye[2], x, 0) * 0.008, 0.8, 4), { alpha: 0.55, dry: 0.3, seed: x });
            for (let z = Math.ceil(za / 0.6) * 0.6; z < zb; z += 0.6) for (let x = -3.0; x < 2.99; x += 0.6) if (seen(x + 0.6, z)) rule(g, ...ln(x, z, x + 0.6, z), jc(z, x), clamp(S.sAt(z, x + 0.3, 0) * 0.008, 0.6, 4), { alpha: 0.5, dry: 0.3, seed: z * 7 + x });
        } else {
            for (let x = -3.0; x <= 3.01; x += 0.6) rule(g, ...ln(x, zn, x, 34), jc(10, x), along ? 1.1 : clamp(S.sAt(10, x, 0) * 0.006, 0.8, 2.6), { alpha: 0.5, dry: 0.3, seed: x });
            for (let z = z6; z < 34; z += 0.6) rule(g, ...ln(-3.0, z, 3.0, z), jc(z), clamp(S.sAt(z, 0, 0) * 0.012, 0.5, 1.6), { alpha: 0.5 * (1 - smooth(20, 34, S.dz(z, 0, 0))), dry: 0.3, seed: z });
        }
        // the apron along each row, the drain in it, the grating's bars as far as they can be told
        for (const side of [-1, 1]) {
            for (let z = zn; z < END; z += BAY) {
                const z1 = Math.min(END, z + BAY), zm = (z + z1) / 2;
                poly(g, quad(side * 3.0, side * (HALF + 0.4), z, z1), fl(T.shutter, zm, 0.1, side * 3.3));
                poly(g, quad(side * 3.07, side * 3.25, z, z1), fl(T.tar, zm, -0.6, side * 3.16));
            }
            for (let z = zn; z < 22; z += 0.13) if (seen(side * 3.16, z)) rule(g, f(side * 3.07, z), f(side * 3.25, z), fl(T.shutter, z, 0.5, side * 3.16), clamp(S.sAt(z, side * 3.16, 0) * 0.035, 0.5, 5), { alpha: 0.85, dry: 0, over: 0, seed: z });
            for (const x of [3.06, 3.26]) rule(g, ...ln(side * x, zn, side * x, END), fl(T.joint, 12, -0.3, side * x), 1.2, { alpha: 0.7, seed: x });
            rule(g, ...ln(side * 3.0, zn, side * 3.0, END), fl(T.frame, 12, 0.5, side * 3), 1.4, { alpha: 0.6, seed: side });
        }
        // wear: the glaze has gone dull where everyone walks, and the middle is scuffed along its length
        for (let i = 0; i < 54; i++) {
            const x = (r() + r() - 1) * 1.8, z0 = 3.6 + r() * 26, z1 = z0 + 1.5 + r() * 7, x1 = x + (r() - 0.5) * 0.3, col = fl(i % 3 ? T.paper : T.joint, z0, 0.2, x), w = clamp(S.sAt(z0, x, 0) * (0.03 + r() * 0.07), 0.8, 16), a = 0.08 + r() * 0.1;
            rule(g, ...ln(x, z0, x1, z1), col, w, { alpha: a, dry: 0.5, seed: i });
        }
        // stains: what the stalls drip, what a wheel dragged, gum
        for (let i = 0; i < 30; i++) {
            const side = i % 2 ? 1 : -1, x = side * (1.7 + r() * 1.5), z = 4 + r() * r() * 40, rr = 0.1 + r() * 0.32, pts = c.poly(E.ring([x, 0, z], [1, 0, 0], [0, 0, 1.5 + r()], rr, 10)), col = fl(r() < 0.5 ? T.tar : T.rust, z, -0.4, x);
            poly(g, pts, col, 0.09 + r() * 0.12);
        }
        for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 5.6, z = 3.8 + r() * 14, s = S.sAt(z, x, 0), col = fl(r() < 0.6 ? T.paper : T.tar, z, 0, x); if (seen(x, z)) P.dab(g, ...f(x, z), s * 0.05, s * 0.016, 0, col, { alpha: 0.5, seed: i }); }
        // a trench the gas board cut across and made good in cement, its edges tarred
        {
            const z0 = 10.25, z1 = 10.8, tq = quad(-3.0, 0.62, z0, z1);
            area(g, tq, fl(mix(T.shutter, T.paving, 0.35), 10.5, 0.15, -1.2), { seed: 'av/trench', alpha: 0.82, wob: 0.8, drift: 0.02, streak: 0.4 });
            for (const z of [z0, z1]) rule(g, ...ln(-3.0, z, 0.62, z), fl(T.tar, z, -0.3, -1.2), 1.6, { alpha: 0.55, dry: 0.3, wob: 0.6, seed: z });
            rule(g, ...ln(0.62, z0, 0.62, z1), fl(T.tar, z0, -0.3, 0.62), 1.6, { alpha: 0.55, dry: 0.3 });
        }
        // tiles a van cracked: a corner broken off, a shade darker where it has sunk
        for (let i = 0; i < 8; i++) {
            const x = -2.4 + 0.6 * Math.floor(r() * 8), z = 3.6 + 0.6 * Math.floor(r() * 20), sx = r() < 0.5 ? 0 : 1, cx = x + 0.6 * sx, dx = sx ? -1 : 1;
            const a = [cx + dx * (0.22 + 0.3 * r()), z], c2 = [cx, z + 0.2 + 0.3 * r()], b = [(a[0] + c2[0]) / 2 + dx * 0.05, (a[1] + c2[1]) / 2 + 0.04];
            if (!seen(cx, z)) continue;
            poly(g, [f(cx, z), f(...a), f(...b), f(...c2)], fl(T.joint, z, -0.3, cx), 0.22);
            P.stroke(g, [f(...a), f(...b), f(...c2)], clamp(S.sAt(z, cx, 0) * 0.007, 0.6, 1.5), fl(T.joint, z, -0.6, cx), { alpha: 0.7, t0: 0.6, t1: 0.6, seed: i });
        }
        // what falls from the greengrocer's crates
        for (let i = 0; i < 9; i++) { const x = -2.25 + r() * 0.55, z = 4.3 + r() * 2.4, s = S.sAt(z, x, 0), d = s * (0.03 + 0.04 * r()), a = r() * 3; if (seen(x, z)) P.dab(g, ...f(x, z), d, s * 0.012, a, fl(i % 3 ? T.leaf : T.card, z, 0.2, x), { alpha: 0.8, seed: i }); }
        // a manhole: its cast lid in a frame
        if (seen(0.95, 8.3)) {
            const p = [0.95, 0, 8.3], U = [1, 0, 0], V = [0, 0, 1], st = fl(T.steelDark, p[2], 0, p[0]), hi = fl(T.tin, p[2], 0.5, p[0]);
            poly(g, E.ring(p, U, V, 0.4, 20).map(E.pt), fl(T.shutter, p[2], -0.1, p[0]));
            poly(g, E.ring(p, U, V, 0.34, 20).map(E.pt), st);
            for (const rr of [0.34, 0.25, 0.13]) { const pts = E.ring(p, U, V, rr, 20).map(E.pt); for (let k = 0; k < 20; k++) rule(g, pts[k], pts[(k + 1) % 20], hi, 1.1, { alpha: 0.7, over: 0 }); }
            for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; rule(g, f(p[0] + Math.cos(a) * 0.14, p[2] + Math.sin(a) * 0.14), f(p[0] + Math.cos(a) * 0.24, p[2] + Math.sin(a) * 0.24), hi, 1, { alpha: 0.6 }); }
        }
        // what the lights lay on the glaze: the mouth's long smear, each open shop's spill and,
        // in the evening, a pool under every pair of lamps and the far lamps mirrored
        if (along) P.veil(g, [f(-1.4, END), f(1.4, END), f(2.6, 6), f(-2.6, 6)], f(0, END), f(0, 9), S.hour === 'dawn' ? DAWN.gold : pc('#ffe3d0'), S.eve ? 0.32 : S.hour === 'dawn' ? 0.62 : 0.55, 0);
        // (at an hour the shops are as the hour has them: shut, no spill)
        for (const s of SHOPS) if (!s.shut && s.z0 < 44 && !S.hour) {
            const x0 = s.side * (HALF - 0.1), x1 = s.side * (HALF - 2.5), zm = (s.z0 + s.z1) / 2;
            if (!seen(x0, zm) || !seen(x1, zm)) continue;
            // (seen square on, a spill's edges would be ruled: looking across, they are blurred to a glow)
            if (!along) { g.save(); g.filter = `blur(${(clamp(S.sAt(zm, x0, 0) * 0.12, 3, 40) * g.getTransform().a).toFixed(1)}px)`; }
            P.veil(g, boxed(c.poly([[x0, 0, s.z0 + 0.3], [x0, 0, s.z1 - 0.3], [x1, 0, s.z1 + 0.2], [x1, 0, s.z0 - 0.2]])), f(x0, zm), f(x1, zm), T.inside, S.eve ? 0.22 : 0.56, 0);
            if (!along) g.restore();
        }
        if (S.eve && along) within(g, quad(-HALF, HALF, 1.2, END), () => {
            for (let i = NB; i >= 0; i--) for (const side of [-1, 1]) {
                const z = ribZ(i), zd = z - c.eye[2], s = S.sAt(z), [x, y] = f(side * 2.64, z);
                P.glow(g, x, y, 2.7 * s, clamp((1725 * (1 / Math.max(1, zd - 1.8) - 1 / (zd + 1.8))) / 2, 2, 380), T.lamp, 0.4, 'screen');
                const yr = 2 * y - c.pt([0, 4.71, z])[1];
                if (z > 14) P.glow(g, x, yr, 0.34 * s + 3, (yr - y) * 0.6, T.lamp, 0.36, 'screen');
            }
        });
        // (looking across: each pool is the lamps' circle of 1.8 m on the paving, as the camera sees it;
        // at night only the lit arches', wider and dimmer, in the painting with the lights, and the
        // drinks machine's white before it: laid row by row, exactly, see groundGlow)
        const night = S.hour === 'night' && S.lights;
        if (night) within(g, quad(-HALF, HALF, zn, END), () => {
            const V = NIGHT.vend;
            groundGlow(E, [V.p[0] - 0.9, V.p[2]], 1.5, 1.1, NVEND, 0.5);
            for (let i = 0; i <= NB; i++) if (S.lampOn(i)) for (const side of [-1, 1]) groundGlow(E, [side * 2.64, ribZ(i)], 2.6, 2.4, NLAMP, 0.62);
        });
        if (S.eve && !along) within(g, quad(-HALF, HALF, zn, END), () => {
            for (let i = NB; i >= 0; i--) for (const side of [-1, 1]) {
                const ctr = [side * 2.64, 0, ribZ(i)];
                if (!seen(ctr[0], ctr[2]) || !c.shows([[ctr[0] - 1.8, 0, ctr[2] - 1.8], [ctr[0] + 1.8, 0, ctr[2] + 1.8]])) continue;
                const ring = c.poly(E.ring(ctr, [1, 0, 0], [0, 0, 1], 1.8, 16));
                if (ring.length < 3) continue;
                const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]), [x, y] = f(ctr[0], ctr[2]);
                P.glow(g, x, y, (Math.max(...xs) - Math.min(...xs)) / 2, Math.max(2, (Math.max(...ys) - Math.min(...ys)) / 2), T.lamp, 0.4, 'screen');
            }
        });
    }
    // A pool of light on the paving round [x, z]: rx, rz its reach across and along (m), as a
    // gaussian, laid with screen. For a rig's camera (level, looking across) each row of the frame
    // is one x, so the pool is laid row by row, each row a gradient along it: exact, and so the
    // same in two strips of the ground painted from two stations and sheared to one camera (a pool
    // drawn as one ellipse on the screen came apart at the strips' joins). Other cameras: an ellipse.
    const GS = [-2.2, -1.6, -1.1, -0.6, 0, 0.6, 1.1, 1.6, 2.2];
    function groundGlow(E, [x0, z0], rx, rz, col, a) {
        const { g, c } = E, ey = c.eye[1], look = Math.sign(c.fwd[0]);
        if (!c.view.rig || Math.abs(c.fwd[0]) < 0.99) {
            const [x, y] = c.pt([x0, 0, z0]), s = c.F / Math.max(0.5, c.depth([x0, 0, z0]));
            if (c.depth([x0, 0, z0]) > 0.5) P.glow(g, x, y, rz * s, Math.max(2, rx * s * 0.3), col, a, 'screen');
            return;
        }
        g.save();
        g.globalCompositeOperation = 'screen';
        const step = 2;
        for (let v = Math.ceil(c.cy) + 1; v < FH + step; v += step) {
            const d = (c.F * ey) / (v + step / 2 - c.cy), x = c.eye[0] + look * d, k = a * Math.exp(-((x - x0) * (x - x0)) / (rx * rx));
            if (k < 0.004 || d < c.near) continue;
            const u0 = c.pt([x, 0, z0])[0], su = (rz * c.F) / d;
            if (u0 + 2.2 * su < -50 || u0 - 2.2 * su > FW + 50) continue;
            const grd = g.createLinearGradient(u0 - 2.2 * su, 0, u0 + 2.2 * su, 0);
            for (const q of GS) grd.addColorStop((q + 2.2) / 4.4, css(col, k * Math.exp(-q * q)));
            g.fillStyle = grd;
            g.fillRect(u0 - 2.2 * su, v, 4.4 * su, step);
        }
        g.restore();
    }

    // ------------------------------------------------------------------ the roof
    // Panels between the purlins (the dusk seen through milky plastic, dirty along the gutters,
    // some yellowed, one or two replaced), the purlins, the lattice arches from the far one, the
    // gutter beam along each eave with the cables clipped to it.
    // The sun on the paving at dawn: the tongue of it (a floor point is lit where its ray, followed
    // back, comes in inside the right jamb: x < HALF − RX·(END − z)), less the shadows that what stands
    // in it throws towards us (CASTERS: boxes of the plan, each swept along the rays from its foot to
    // as far as its top reaches).
    function casters(E) {
        const out = [];
        // the left row's columns
        for (let i = 0; i <= NB; i++) out.push({ x0: -CX1, x1: -CX0, z0: ribZ(i) - COL, z1: ribZ(i) + COL, h: 6 });
        // the greengrocer's stall, tier by tier, and the board at its near end
        const s = SHOPS.find((h) => h.id === 'L0'), A = (a, d) => [-(HALF - d), s.z0 + a];
        for (const [d0, d1, top] of [[0.12, 0.52, 0.95], [0.52, 0.92, 0.72], [0.92, 1.3, 0.5]]) {
            const p0 = A(2.2, d0), p1 = A(2.2 + 3 * 0.5625 + 0.52, d1);
            out.push({ x0: Math.min(p0[0], p1[0]), x1: Math.max(p0[0], p1[0]), z0: p0[1], z1: p1[1], h: top + 0.08 });
        }
        const b = A(2.2, 0.94);
        out.push({ x0: b[0] - 0.31, x1: b[0] + 0.31, z0: b[1] - 0.15, z1: b[1] - 0.02, h: 0.44 });
        // the handcart: its bed with the crates on it (the wheels' spokes let the sun through: their rims alone)
        out.push({ x0: CART.x - CART.w, x1: CART.x + CART.w, z0: CART.z0, z1: CART.z1, y0: CART.y - 0.04, h: CART.y + 0.44 });
        for (const xw of [CART.x - CART.w - 0.07, CART.x + CART.w + 0.07]) out.push({ x0: xw - 0.02, x1: xw + 0.02, z0: (CART.z0 + CART.z1) / 2 - CART.r, z1: (CART.z0 + CART.z1) / 2 + CART.r, h: 0.1 });
        return out;
    }
    // (what stands raised, its foot at q.y0, throws its shadow from further off)
    const swept = (q) => {
        const pts = [[q.x0, q.z0], [q.x1, q.z0], [q.x1, q.z1], [q.x0, q.z1]], at = (T) => pts.map(([x, z]) => [x - RX * T, z - T]);
        return P.hull(at((q.y0 ?? 0) / RY).concat(at(q.h / RY))).map(([x, z]) => [x, 0, z]);
    };
    function sunOnGround(E) {
        const { c } = E, zn = c.along ? 1.2 : -0.6, xb = (z) => HALF - RX * (END - z);
        if (xb(END) < -HALF) return;
        const za = Math.max(zn, END - (2 * HALF) / RX), tongue = [[-HALF, 0, za], [Math.max(-HALF, xb(za)), 0, za], [HALF, 0, END], [-HALF, 0, END]];
        const cuts = casters(E).map((q) => c.poly(swept(q))).filter((p) => p.length > 2);
        inSun(E, (E2) => floor(E2), [c.poly(tongue)], cuts);
    }

    const SEG = 10;
    const arcPt = (j, k = 0) => { const a = Math.asin(HALF / RAD) * (2 * j / SEG - 1), R = RAD - k; return [R * Math.sin(a), CTR + R * Math.cos(a)]; };
    function roof(E) {
        const { g, c, S } = E, zn = c.view.out ? 0.45 : 6, dirt = mix(T.tar, T.rust, 0.3);
        for (let i = NB - 1; i >= -1; i--) {
            const z0 = Math.max(zn, ribZ(i)), z1 = ribZ(i + 1), zm = (z0 + z1) / 2;
            if (z1 <= zn) continue;
            for (let j = 0; j < SEG; j++) {
                const [xa, ya] = arcPt(j), [xb, yb] = arcPt(j + 1), r = P.rng('av/panel' + i + '/' + j), roll = r(), old = roll < 0.16, fresh = roll > 0.955, up = 1 - Math.abs(j + 0.5 - SEG / 2) / (SEG / 2);
                const day = mix(tone(fresh ? T.panelNew : old ? mix(T.panel, T.panelOld, 0.85) : T.panel, (r() - 0.5) * 0.085 + 0.03 * up), S.hour === 'dawn' ? DAWN.haze : pc('#f3cfd6'), 0.5 * (1 - Math.exp(-zm / 60)));
                // in the evening the lamps outshine the sky behind the plastic: it goes violet, warmed from below near the eaves
                // (at dawn the plastic is lit by the morning sky: pale and cool overhead, gold towards the far mouth)
                const col = S.hour === 'dawn' ? mix(mix(day, pc('#c9d1e2'), 0.4), DAWN.haze, 0.7 * (1 - Math.exp(-zm / 35))) : S.eve ? mix(mix(mix([day[0] * 0.62, day[1] * 0.58, day[2] * 0.8], T.shade, 0.3), T.lamp, 0.22 * (1 - up) * (1 - up)), T.hazeEve, 0.3 * (1 - Math.exp(-zm / 50))) : day;
                const pts = [c.pt([xa, ya, z0]), c.pt([xb, yb, z0]), c.pt([xb, yb, z1]), c.pt([xa, ya, z1])];
                area(g, pts, col, { seed: 'av/pn' + i + '/' + j, drift: 0.015, streak: 0.5, wob: 0.3 });
                if (zm > 40) continue;
                // towards the gutters: the dirt the rain leaves, what it has run down in, the leaves lying on the plastic
                const lowA = j < SEG / 2 ? [pts[0], pts[3]] : [pts[1], pts[2]], lowB = j < SEG / 2 ? [pts[1], pts[2]] : [pts[0], pts[3]], edge = Math.min(j, SEG - 1 - j), sp = S.sAt(zm);
                if (edge < 2) P.veil(g, boxed(pts), mid(...lowA), mid(...lowB), dirt, edge ? 0.2 : 0.5, 0);
                rule(g, lowA[0], lowA[1], dirt, clamp(sp * 0.035, 0.8, 5), { alpha: 0.22, dry: 0.3, seed: i * 17 + j });
                if (!fresh) for (let k = 0; k < 5; k++) { const u = r(), v = 0.3 + r() * 0.7; if (r() < 0.6) rule(g, mid(lowB[0], lowB[1], u), mid(mid(lowB[0], lowB[1], u), mid(lowA[0], lowA[1], u), v), dirt, clamp(sp * 0.03, 0.8, 5), { alpha: 0.16 + 0.16 * r(), dry: 0.4, seed: i * 31 + j * 7 + k }); }
                if (edge < 2 && zm < 30) for (let k = 0; k < (edge ? 3 : 8); k++) { const u = r(), v = r() * r() * 0.5, q0 = mid(mid(lowA[0], lowA[1], u), mid(lowB[0], lowB[1], u), v); P.dab(g, q0[0], q0[1], Math.max(1.4, sp * 0.06), Math.max(1, sp * 0.035), r() * 3, mix(dirt, T.deep, 0.4), { alpha: 0.4, seed: k + j }); }
                if (old && zm < 24) for (let k = 0; k < 5; k++) { const u = r(), v = r(), p = mid(mid(pts[0], pts[3], u), mid(pts[1], pts[2], u), v); P.dab(g, p[0], p[1], S.sAt(zm) * 0.2, S.sAt(zm) * 0.07, r() * 3, dirt, { alpha: 0.12, seed: k }); }
            }
        }
        const steel = (z, k) => (S.eve ? S.light(mix(T.steelDark, T.steel, 0.62), z, k + 0.35, 1.2) : mix(S.light(T.steelDark, z, k - 0.4, 1.2), T.deep, 0.35));
        for (let j = 1; j < SEG; j++) { const [x, y] = arcPt(j), s = c.seg([x, y, zn], [x, y, END]); if (s) rule(g, s[0], s[1], steel(20, 0), 2.4, { alpha: 0.95, dry: 0.05, seed: j }); }
        for (let i = NB; i >= 0; i--) {
            const z = ribZ(i), s = S.sAt(z), w = clamp(s * 0.09, 1.2, 12), col = steel(z, 0.2), under = steel(z, -0.5);
            if (c.pt([HALF, EAVE, z])[1] < -40) continue;   // the whole arch is above the frame
            const outer = [], inner = [];
            for (let j = 0; j <= SEG * 2; j++) { outer.push(c.pt([...arcPt(j / 2), z])); inner.push(c.pt([...arcPt(j / 2, 0.5), z])); }
            if (s > 14) for (let j = 0; j < SEG * 2; j++) rule(g, j % 2 ? outer[j] : inner[j], j % 2 ? inner[j + 1] : outer[j + 1], under, w * 0.42, { alpha: 0.9, dry: 0.05, seed: i * 50 + j });
            P.stroke(g, outer, w, col, { t0: 1, t1: 1, seed: i });
            P.stroke(g, inner, w * 0.8, under, { t0: 1, t1: 1, seed: i + 100 });
            // gusset plates where the arch meets the beam
            if (s > 30) for (const side of [-1, 1]) E.fill([[side * HALF, EAVE - 0.3, z], [side * (HALF - 0.75), EAVE - 0.3, z], [side * (HALF - 0.2), EAVE + 0.55, z], [side * HALF, EAVE + 0.55, z]], under, 0.9);
        }
        // the gutter beams, rust weeping from their joints, and the cables clipped along them
        for (const side of [-1, 1]) {
            const x0 = side * HALF, x1 = side * (HALF - 0.3), y0 = EAVE - 0.3;
            for (let i = NB - 1; i >= 0; i--) {
                const za = Math.max(zn, ribZ(i)), zb = ribZ(i + 1), zm = (za + zb) / 2;
                if (zb <= zn) continue;
                E.fill([[x0, y0, za], [x1, y0, za], [x1, y0, zb], [x0, y0, zb]], steel(zm, -0.6));
                E.fill([[x1, y0, za], [x1, EAVE, za], [x1, EAVE, zb], [x1, y0, zb]], steel(zm, 0.1));
                const sc = S.sAt(zm);
                if (sc > 26) {
                    E.line([x1, EAVE - 0.03, za], [x1, EAVE - 0.03, zb], steel(zm, 0.7), clamp(sc * 0.012, 0.6, 2), { alpha: 0.8 });
                    const r = P.rng('av/beam' + i + side);
                    for (let k = 0; k < 4; k++) { const z = lerp(za, zb, r()); E.line([x1, EAVE - 0.05, z], [x1, y0 + 0.02, z], S.light(T.rust, z, 0, 1.2), clamp(sc * 0.02, 0.7, 3), { alpha: 0.35 + 0.3 * r(), dry: 0.3 }); }
                    // two cables, sagging from clip to clip, and a junction box now and then
                    for (const [dy, w] of [[0.11, 0.016], [0.17, 0.011]]) {
                        const ink = S.eve ? S.light(T.ink, zm, 0, 1.2) : mix(S.light(T.ink, zm, -0.3, 1.2), T.deep, 0.3);
                        for (let k = 0; k < 3; k++) { const a = lerp(za, zb, k / 3), b = lerp(za, zb, (k + 1) / 3), m = (a + b) / 2; E.line([x1 - side * 0.02, EAVE - dy, a], [x1 - side * 0.02, EAVE - dy - 0.035, m], ink, clamp(sc * w, 0.6, 3), { dry: 0, over: 0 }); E.line([x1 - side * 0.02, EAVE - dy - 0.035, m], [x1 - side * 0.02, EAVE - dy, b], ink, clamp(sc * w, 0.6, 3), { dry: 0, over: 0 }); }
                    }
                    if (i % 3 === 1) E.box([x1 - side * 0.09, EAVE - 0.27, zb - 0.6], [x1, EAVE - 0.05, zb - 0.32], T.tin, { k: S.eve ? 0.3 : -0.2 });
                }
            }
        }
    }

    // A column under an arch: an H section on a base plate bolted to the paving, the lamps'
    // bracket and its pair of globes.
    function column(E, i, side) {
        const { g, c, S } = E, z = ribZ(i), x = side * (HALF - 0.16), s = S.sAt(z, x, 2), top = EAVE - 0.3;
        if (z - c.eye[2] < 4 && c.along) return;   // (the first arch's columns are beside the eye at the mouth)
        const L = (col, y, k) => S.lightD(col, z, k, y, x), q = faceQ(c, x - COL, x + COL, 0, top, z);
        for (const [y0, y1] of [[0, 1.6], [1.6, 3.2], [3.2, 4.6], [4.6, top]]) {
            const ym = (y0 + y1) / 2;
            poly(g, rect(q, 0, 1, y0 / top, y1 / top), L(T.steel, ym, 0.25));
            poly(g, rect(q, 0.24, 0.76, y0 / top, y1 / top), L(T.steelDark, ym, -0.1), 0.75);           // the web, set back between the flanges
            poly(g, rect(q, side < 0 ? 0.76 : 0, side < 0 ? 1 : 0.24, y0 / top, y1 / top), L(T.steelDark, ym, -0.4), 0.5);
        }
        // the face that looks at the middle of the avenue
        const xa = x - side * COL;
        E.fill([[xa, 0, z], [xa, top, z], [xa, top, z + 0.14], [xa, 0, z + 0.14]], L(T.steel, 2.5, 0.5));
        if (s > 24) {
            // base plate, stiffeners, bolts; rust creeping up from the foot; a band of the association's paint
            E.box([x - 0.19, 0, z - 0.12], [x + 0.19, 0.03, z + 0.26], T.steelDark, { k: 0.1 });
            for (const sd of [-1, 1]) E.fill([[x + sd * COL, 0.03, z], [x + sd * 0.17, 0.03, z], [x + sd * COL, 0.3, z]], L(T.steelDark, 0.2, -0.2));
            if (s > 60) for (const sd of [-1, 1]) { const p = c.pt([x + sd * 0.15, 0.03, z - 0.08]); P.path(g, P.oval(p[0], p[1] - s * 0.012, s * 0.018, s * 0.012, 8)); g.fillStyle = css(L(T.tin, 0, 0.6)); g.fill(); }
            poly(g, rect(q, 0, 1, 0.03 / top, 0.5 / top), L(T.rust, 0.3, 0), 0.4);
            for (let k = 0; k < 3; k++) rule(g, q(0.2 + 0.3 * k, 0.5 / top), q(0.2 + 0.3 * k, (0.7 + 0.25 * ((i + k) % 3)) / top), L(T.rust, 0.6, 0), clamp(s * 0.02, 0.6, 3), { alpha: 0.4, dry: 0.4 });
            poly(g, rect(q, -0.08, 1.08, 1.05 / top, 1.2 / top), L(i % 2 ? T.pink : T.blue, 1.1, 0.2), 0.85);
            if (!c.along) {
                // seen from across the avenue, the face to the middle carries the band and the rust too
                const sq = (u, v) => c.pt([xa, v * top, z + 0.14 * u]);
                poly(g, rect(sq, 0, 1, 0.03 / top, 0.5 / top), L(T.rust, 0.3, 0.3), 0.4);
                poly(g, rect(sq, -0.08, 1.08, 1.05 / top, 1.2 / top), L(i % 2 ? T.pink : T.blue, 1.1, 0.5), 0.85);
            }
        }
        // the bracket and the globes
        const by = 5.05, reach = 0.8, lx = side * (HALF - 0.16 - reach), w = clamp(s * 0.05, 1, 6), st = L(T.steelDark, by, S.eve ? 0.5 : -0.2);
        rule(g, c.pt([x, by, z]), c.pt([lx - side * 0.26, by, z]), st, w, { dry: 0 });
        rule(g, c.pt([x, by - 0.5, z]), c.pt([lx + side * 0.2, by, z]), st, w * 0.7, { dry: 0 });
        if (s > 40) { const sp = [c.pt([lx - side * 0.26, by, z]), c.pt([lx - side * 0.36, by + 0.06, z]), c.pt([lx - side * 0.34, by + 0.16, z])]; P.stroke(g, sp, w * 0.6, st, { t0: 1, t1: 0.3 }); }   // the curl at its end
        // (at an hour the arch's lamps are on or not by S.lampOn: at night a lit globe is dimmed, warmer, its halo in the painting with the lights)
        const on = S.hour ? S.lampOn(i) > 0 : S.eve;
        for (const dx of [-0.24, 0.24]) {
            const p = c.pt([lx + dx, by - 0.34, z]), r = 0.19 * S.sAt(z, lx + dx, by - 0.34);
            rule(g, c.pt([lx + dx, by, z]), [p[0], p[1] - r], st, w * 0.6, { dry: 0 });
            if (on && (!S.hour || S.lights)) P.glow(g, p[0], p[1], r * 3.2, r * 3.2, S.hour === 'night' ? NLAMP : T.lamp, S.hour === 'night' ? 0.4 : S.hour === 'dawn' ? 0.7 : 0.55, 'screen');
            P.path(g, P.oval(p[0], p[1], r, r * 1.04, r > 18 ? 32 : 16));
            // (a lamp still on in the morning light is a warm white, not a light against the dark)
            g.fillStyle = css(on ? (S.hour === 'night' ? mix(T.globeOn, NLAMP, 0.5) : S.hour === 'dawn' ? pc('#fff1c8') : S.glowing(T.globeOn, z, lx + dx, by)) : L(T.globe, 4.7, 0.5));
            g.fill();
            if (!on && r > 4) {
                poly(g, P.oval(p[0], p[1] + r * 0.42, r * 0.9, r * 0.58, 12).filter((q2) => q2[1] > p[1] + r * 0.2), L(T.glass, 4.7, -0.2), 0.45);
                P.path(g, P.oval(p[0] - r * 0.25, p[1] - r * 0.3, r * 0.42, r * 0.34, 10)); g.fillStyle = css(L(T.white, 4.7, 0.8), 0.6); g.fill();
            }
            if (r > 3) poly(g, [[p[0] - r * 0.4, p[1] - r * 0.92], [p[0] + r * 0.4, p[1] - r * 0.92], [p[0] + r * 0.3, p[1] - r * 1.2], [p[0] - r * 0.3, p[1] - r * 1.2]], st);
            if (!S.eve && !S.lights) c.lamps.push({ bay: i, side, z, x: p[0], y: p[1], r });
        }
    }

    // ------------------------------------------------------------------ what hangs from the roof and the columns
    // The association's cloth banners in pairs from every other arch, a clock under the third,
    // horn loudspeakers, sprays of plastic blossom tied to the columns, a fire-extinguisher box.
    function hangings(E) {
        const { g, c, S } = E;
        for (let i = 2; i <= 12; i += 2) E.put([0, 6.2, ribZ(i) - 0.16], () => {
            const z = ribZ(i) - 0.16, s = S.sAt(z), ink = S.eve ? S.light(T.ink, z, 0.2, 1.2) : mix(S.light(T.ink, z, -0.3, 1.2), T.deep, 0.3);
            E.line([-2.3, 7.42, z], [2.3, 7.42, z], ink, clamp(s * 0.012, 0.5, 1.6), { dry: 0 });
            for (const [sd, str] of [[-1, 'カモメ'], [1, 'ギンザ']]) {
                const x = sd * 1.5, cloth = T.cloth[(i / 2 + (sd > 0 ? 1 : 0)) % 2 ? 1 : 0], lean = 0.05 * sd * ((i / 2) % 2 ? 1 : -1);
                const q = (u, v) => c.pt([x - 0.31 + 0.62 * u + lean * (1 - v), 5.0 + 2.3 * v, z]), pts = rect(q, 0, 1, 0, 1), Lc = (col, v, k = 0) => S.light(col, z, k, 4.2 + v);
                for (const u of [0.1, 0.9]) rule(g, q(u, 1), c.pt([x - 0.31 + 0.62 * u, 7.42, z]), ink, clamp(s * 0.008, 0.5, 1.2), { dry: 0 });
                if (s < 22) { poly(g, pts, Lc(cloth, 1)); poly(g, rect(q, 0.25, 0.75, 0.2, 0.8), Lc(sd < 0 ? T.navy : T.red, 1), 0.6); continue; }
                grade(g, pts, q(0.5, 1), q(0.5, 0), [Lc(cloth, 2, 0.1), Lc(cloth, 1, 0.2), Lc(cloth, 0, 0.35)], { seed: 'av/ban' + i + sd, wob: 0.5, drift: 0.02, streak: 0.5 });
                // the folds it was stored in, its hems, the rod sewn in at the foot
                for (const v of [0.33, 0.66]) rule(g, q(0, v), q(1, v), Lc(mix(cloth, T.shade, 0.5), 1), clamp(s * 0.012, 0.5, 1.6), { alpha: 0.4 });
                poly(g, rect(q, 0, 1, 0.94, 1), Lc(sd < 0 ? T.navy : T.red, 2, 0), 0.9);
                poly(g, rect(q, 0, 1, 0, 0.035), Lc(sd < 0 ? T.navy : T.red, 0, 0), 0.9);
                rule(g, q(-0.06, 0), q(1.06, 0), Lc(T.wood, 0, 0.3), clamp(s * 0.03, 0.8, 3), { dry: 0 });
                // a gull over the name
                const gc = Lc(sd < 0 ? T.navy : T.red, 2, 0), gw = clamp(s * 0.03, 0.8, 3.4);
                P.stroke(g, [q(0.2, 0.83), q(0.36, 0.88), q(0.5, 0.82)], gw, gc, { t0: 0.4, t1: 0.6 });
                P.stroke(g, [q(0.5, 0.82), q(0.64, 0.88), q(0.8, 0.83)], gw, gc, { t0: 0.6, t1: 0.4 });
                E.text(q, str, { u: 0.2, v: 0.76, cw: 0.6, ch: 0.2, down: true, col: gc, bold: 0.13, seed: 'ban' + sd });
                // the evening comes through it from the mouth: its lower edge is a little brighter
                P.veil(g, pts, q(0.5, 0), q(0.5, 0.5), S.light(T.white, z, 0.6, 5), 0.22, 0);
            }
        }, 0, [[-2.4, 4.95, ribZ(i) - 0.3], [2.4, 7.5, ribZ(i)]]);
        // the clock: two faces back to back in a drum, hung under the crown; lit from inside
        E.put([0, 6, ribZ(3) - 0.2], () => {
            const z = ribZ(3) - 0.2, s = S.sAt(z), p = [0, 6.0, z], [x, y] = c.pt(p), R = 0.46 * s, st = S.light(T.steelDark, z, S.eve ? 0.4 : -0.2, 1.2);
            E.line([0, 6.46, z], [0, roofY(0) - 0.5, z], st, clamp(s * 0.04, 1, 4), { dry: 0 });
            E.line([-0.3, roofY(0) - 0.5, z], [0, 6.9, z], st, clamp(s * 0.02, 0.6, 2), { dry: 0 });
            E.line([0.3, roofY(0) - 0.5, z], [0, 6.9, z], st, clamp(s * 0.02, 0.6, 2), { dry: 0 });
            poly(g, P.oval(x + R * 0.07, y, R * 1.12, R * 1.12, 26), S.light(T.steelDark, z, -0.3, 1.2));           // the drum's side
            poly(g, P.oval(x, y, R * 1.1, R * 1.1, 26), S.light(T.steel, z, S.eve ? 0.6 : 0.1, 1.2));
            const face = P.oval(x, y, R * 0.93, R * 0.93, 26);
            poly(g, face, S.eve ? S.glowing(T.globeOn, z) : S.light(T.paper, z, 0.2, 1.2));
            const ink = S.eve ? T.navy : S.light(T.navy, z, 0, 1.2);
            for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6, r0 = k % 3 ? 0.8 : 0.7; rule(g, [x + Math.sin(a) * R * r0, y - Math.cos(a) * R * r0], [x + Math.sin(a) * R * 0.88, y - Math.cos(a) * R * 0.88], ink, clamp(R * (k % 3 ? 0.04 : 0.07), 0.6, 3), { dry: 0, over: 0 }); }
            const hand = (a, len, w) => rule(g, [x - Math.sin(a) * R * 0.12, y + Math.cos(a) * R * 0.12], [x + Math.sin(a) * R * len, y - Math.cos(a) * R * len], ink, clamp(R * w, 0.8, 4), { dry: 0, over: 0, taper: false });
            hand((5.7 / 12) * Math.PI * 2, 0.5, 0.09);   // twenty to six
            hand((40 / 60) * Math.PI * 2, 0.76, 0.06);
            P.path(g, P.oval(x, y, R * 0.07, R * 0.07, 8)); g.fillStyle = css(ink); g.fill();
            S.unit({ id: 'clock', kind: 'clock', z, x: 0, p, polys: [face], c: [x, y], r: R * 1.2, col: css(T.lamp), shop: null });
        }, 0, [[-0.6, 5.4, ribZ(3) - 0.5], [0.6, APEX, ribZ(3) + 0.1]]);
        for (let i = 2; i <= NB; i++) for (const side of [-1, 1]) E.put([side * (HALF - 0.8), 3.8, ribZ(i) - 0.04], () => {
            const z = ribZ(i) - 0.04, x = side * (HALF - 0.16 - COL), s = S.sAt(z, x - side * 0.5, 3.8), r = P.rng('av/spray' + i + side);
            // a spray of plastic blossom wired to the column
            const tw = S.lightD(T.woodDark, z, S.eve ? 0.2 : -0.3, 3.9, x - side * 0.5);
            for (let b = 0; b < 3; b++) {
                const reach = 0.75 + 0.3 * r(), rise = 0.15 + 0.3 * b + 0.1 * r(), pts3 = [];
                for (let k = 0; k <= 6; k++) { const u = k / 6; pts3.push([x - side * reach * u, 3.55 + rise * u + 0.16 * Math.sin(u * Math.PI) * (b - 1), z - 0.05 * u]); }
                if (s > 14) P.stroke(g, pts3.map(E.pt), clamp(s * 0.018, 0.6, 2.4), tw, { t0: 1, t1: 0.3, seed: b + i });
                const n = s > 40 ? 11 : s > 20 ? 6 : 3;
                for (let k = 0; k < n; k++) {
                    const u = 0.25 + 0.75 * r(), j = Math.min(5, Math.floor(u * 6)), p = pts3[j], q3 = [p[0] + (r() - 0.5) * 0.12, p[1] + (r() - 0.5) * 0.14, p[2]], [px, py] = c.pt(q3), d = (0.06 + 0.05 * r()) * s;
                    P.dab(g, px, py, Math.max(1.4, d), Math.max(1.2, d * 0.8), r() * 3, S.lightD(r() < 0.3 ? T.white : r() < 0.5 ? T.pink : T.blossom, z, 0.2 + 0.4 * r(), q3[1], q3[0]), { seed: k + b * 20 + i });
                }
            }
        }, 0, [[side < 0 ? -HALF : HALF - 1.4, 3.3, ribZ(i) - 0.2], [side < 0 ? -HALF + 1.4 : HALF, 4.6, ribZ(i)]]);
        // horn loudspeakers on a few columns: the horn, its driver behind, the yoke that holds it, its cable up the column
        for (const [i, side, y] of [[1, -1, 4.3], [3, 1, 5.62], [6, -1, 5.62]]) E.put([side * (HALF - 0.4), y, ribZ(i) - 0.05], () => {
            const z = ribZ(i) - 0.04, x = side * (HALF - 0.16 - COL), s = S.sAt(z, x - side * 0.3, y), L = (col, k) => S.lightD(col, z, k, Math.min(y, 4.4), x - side * 0.3);
            const p0 = [x - side * 0.12, y, z], D = [-side * 0.45, -0.2, -0.87], U = [0.89 * side, 0, -0.45 * side], V = [0, 1, 0], along = (d) => [p0[0] + D[0] * d, p0[1] + D[1] * d, p0[2] + D[2] * d];
            const m = along(0.36), big = E.ring(m, U, V, 0.2, 18).map(E.pt), small = E.ring(p0, U, V, 0.055, 8).map(E.pt), back = E.ring(along(-0.14), U, V, 0.075, 8).map(E.pt);
            E.line([x + side * COL, y + 0.5, z], [x + side * COL, y, z], L(T.ink, 0), clamp(s * 0.012, 0.5, 1.8), { dry: 0 });
            E.line([x + side * COL, y, z], p0, L(T.steelDark, 0), clamp(s * 0.035, 0.8, 5), { dry: 0 });
            poly(g, P.hull(back.concat(small)), L(T.steelDark, S.eve ? 0.2 : -0.1));
            poly(g, P.hull(big.concat(small)), L(T.tin, S.eve ? 0.3 : 0));
            poly(g, big, L(T.tin, 0.7));
            poly(g, E.ring(m, U, V, 0.165, 16).map(E.pt), L(T.ink, -0.2), 0.85);
            if (s > 60) poly(g, E.ring(along(0.3), U, V, 0.11, 12).map(E.pt), L(T.deep, -0.4), 0.5);
            poly(g, E.ring(along(0.3), U, V, 0.05, 8).map(E.pt), L(T.tin, 0.3));
            if (s > 60) P.stroke(g, E.ring(m, U, V, 0.2, 18, 3.4, 5.4).map(E.pt), clamp(s * 0.012, 0.6, 2), L(T.white, 0.6), { t0: 0.3, t1: 0.3, alpha: 0.8 });
        }, 0, [[side * HALF - 0.8, y - 0.6, ribZ(i) - 0.7], [side * HALF + 0.8, y + 0.6, ribZ(i) + 0.1]]);
        // the fire-extinguisher box on the first column of the left row, its lettering down it
        E.put([-(HALF - 0.16), 1.6, ribZ(1) - 0.22], () => {
            const z = ribZ(1) - 0.22, x = -(HALF - 0.16), y0 = 1.25, y1 = 1.95, pm = [x, 1.6, z];
            // (its lettering on the front, and, seen from across the avenue, on the face to the middle)
            E.box([x - 0.16, y0, z], [x + 0.16, y1, z + 0.2], T.red, { k: 0.1, on: (name, q, pts, aisle) => {
                if (name !== 'front' && !(aisle && !c.along)) return;
                poly(g, rect(q, 0.08, 0.92, 0.05, 0.95), E.L(mix(T.red, T.white, 0.12), pm, 0.3));
                E.text(q, 'ショウカキ', { u: 0.24, v: 0.93, cw: 0.52, ch: 0.172, down: true, col: E.L(T.white, pm, 0.5), bold: 0.14 });
                const h = q(0.86, 0.5); P.dab(g, h[0], h[1], S.sAt(z, x, 1.6) * 0.02, S.sAt(z, x, 1.6) * 0.05, 0, E.L(T.tin, pm, 0.5));
            } });
            E.box([x - 0.19, y1, z - 0.01], [x + 0.19, y1 + 0.04, z + 0.2], T.steelDark, {});
        }, 0, [[-HALF, 1.2, ribZ(1) - 0.3], [-HALF + 0.5, 2.1, ribZ(1)]]);
    }

    // ------------------------------------------------------------------ a shop house
    // A shop's own frame: a metres along its front from its near end, y up, d metres out from
    // the wall over the paving (negative: inside the shop).
    function frameOf(E, s) {
        const A = (a, y, d = 0) => [s.side * (HALF - d), y, s.z0 + a], c = E.c;
        return {
            A, s, len: s.z1 - s.z0, zm: (s.z0 + s.z1) / 2,
            wq: (a0, a1, y0, y1, d = 0) => wallQ(c, s.side, s.z0 + a0, s.z0 + a1, y0, y1, d),              // a map along the front (u from its left on screen)
            fq: (d0, d1, y0, y1, a) => { const x0 = s.side * (HALF - d0), x1 = s.side * (HALF - d1); return faceQ(c, Math.min(x0, x1), Math.max(x0, x1), y0, y1, s.z0 + a); },   // a map across it, facing us
            quad: (a0, a1, y0, y1, d = 0) => [A(a0, y0, d), A(a1, y0, d), A(a1, y1, d), A(a0, y1, d)],     // along the front, upright
            flat: (a0, a1, d0, d1, y = 0) => [A(a0, y, d0), A(a1, y, d0), A(a1, y, d1), A(a0, y, d1)],     // lying flat
            cross: (d0, d1, y0, y1, a) => [A(a, y0, d0), A(a, y0, d1), A(a, y1, d1), A(a, y1, d0)],        // across the front, upright
            box: (a0, a1, d0, d1, y0, y1, col, o) => E.box(A(a0, y0, d0), A(a1, y1, d1), col, o),
        };
    }
    const clipAll = (g, polys, fn) => {
        g.save();
        g.beginPath();
        for (let p of polys) { p = boxed(p, 900); if (p.length < 3) continue; g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); }
        g.clip();
        fn();
        g.restore();
    };

    // Shelves on a map q: n boards between v0 and v1 from u0 to u1, each loaded with a run of
    // things standing on it. o: kind ('spine' | 'box' | 'bottle' | 'tape'), cols, lit(col, k), seed, pitch (px a thing)
    function shelves(E, q, o) {
        const { g } = E, r = P.rng(o.seed ?? 'shelves'), n = o.n, dv = (o.v1 - o.v0) / n, lit = o.lit, px = Math.hypot(q(o.u1, o.v0)[0] - q(o.u0, o.v0)[0], q(o.u1, o.v0)[1] - q(o.u0, o.v0)[1]), cols = o.cols ?? STOCK;
        const m = Math.max(3, Math.min(o.max ?? 46, Math.round(px / (o.pitch ?? 5)))), du = (o.u1 - o.u0) / m;
        for (let i = 0; i < n; i++) {
            const v = o.v0 + i * dv;
            poly(g, rect(q, o.u0, o.u1, v, v + dv), lit(o.back ?? T.insideDeep, -0.4), 0.6);            // the shade between the boards
            let u = o.u0 + du * 0.1;
            while (u < o.u1 - du * 0.6) {
                const w = du * (0.7 + r() * (o.kind === 'box' ? 1.6 : 0.6)), h = dv * (o.kind === 'spine' ? 0.62 + 0.24 * r() : o.kind === 'bottle' ? 0.56 : o.kind === 'tape' ? 0.74 : 0.45 + 0.4 * r()), col = cols[Math.floor(r() * cols.length)], b = v + dv * 0.1;
                if (r() < (o.gap ?? 0.06)) { u += w; continue; }
                poly(g, rect(q, u, Math.min(o.u1, u + w * 0.9), b, b + h), lit(col, 0.1 + 0.3 * r()));
                if ((o.kind === 'box' || o.kind === 'tape') && px / m > 4) poly(g, rect(q, u + w * 0.15, Math.min(o.u1, u + w * 0.72), b + h * 0.3, b + h * 0.7), lit(o.kind === 'tape' ? mix(col, T.white, 0.6) : T.paper, 0.3), 0.8);
                if (o.kind === 'bottle') poly(g, rect(q, u + w * 0.28, u + w * 0.62, b + h, b + h * 1.34), lit(col, 0.3));
                u += w;
            }
            poly(g, rect(q, o.u0, o.u1, v, v + dv * 0.1), lit(o.board ?? T.wood, 0.3));
        }
    }

    // The shop's inside seen through its openings (each a polygon of the plan on the front):
    // its floor, its ceiling with the tubes, and the side wall at its far end, which is what
    // faces whoever looks down the avenue. o: wall, floor, far(R) paints that wall (R.dq(u, v):
    // u from the front into the shop, 0…1 over R.dep metres; R.fq: the same wall with u from its
    // left on screen; R.I: paint under the shop's tubes), in(R) whatever stands inside.
    // A camera that looks across the avenue sees into the shop square on: its back wall (o.back(R),
    // on R.bq(u, v): u along the shop from left to right on screen, v up to the ceiling; by default
    // shelves of the shop's goods) and the end wall that faces it (the near one, from further along,
    // painted as the far one is).
    function room(E, s, F, opens, o = {}) {
        const { g, S, c } = E, A = F.A, dep = o.dep ?? 3.4, ceil = o.ceil ?? 2.74, af = F.len - 0.1, zf = s.z0 + af, a0 = o.a0 ?? 0.1, xr = s.side * (HALF + dep / 2);
        clipAll(g, opens.map((p) => p.map(E.pt)), () => {
            const I = (col, k = 0) => S.inside(col, zf, k, xr, 1.3), wall = o.wall ?? T.cream;
            for (const p of opens) poly(g, p.map(E.pt), I(mix(wall, T.insideDeep, 0.3), -0.2));
            const sc = S.sAt(zf, xr, 1.3), bq = E.lr((u, v) => E.pt(A(lerp(a0, af, u), ceil * v, -dep)));
            const end = (z) => (m0, m1, y0, y1) => { const xa = s.side * (HALF + m0), xb = s.side * (HALF + m1); return E.lr(faceQ(c, Math.min(xa, xb), Math.max(xa, xb), y0, y1, z)); };
            const R = { dep, ceil, af, zf, I, sc, A, F, bq, a0 };
            if (!c.along) {
                grade(g, rect(bq, 0, 1, 0, 1), bq(0.5, 1), bq(0.5, 0), [I(wall, 0.3), I(wall, 0.15), I(mix(wall, T.insideDeep, 0.3), -0.1)], { seed: 'av/back' + s.id, flat: sc < 50, streak: 0.5 });
                (o.back ?? ((R2) => shelves(E, R2.bq, { u0: 0.03, u1: 0.97, v0: 0.04, v1: 0.82, n: o.rows ?? 5, kind: o.stock ?? 'box', cols: o.cols, lit: R2.I, seed: (o.seed ?? s.id) + '/back', pitch: 4.5, max: 70 })))(R, E);
            }
            E.fill([A(a0, 0, 0), A(af, 0, 0), A(af, 0, -dep), A(a0, 0, -dep)], I(o.floor ?? T.card, -0.15));
            E.fill([A(a0, ceil, 0), A(af, ceil, 0), A(af, ceil, -dep), A(a0, ceil, -dep)], I(T.paper, 0.15));
            // each end wall only from inside: the far one (what 'down' sees) while the camera is short of it
            for (const [ae, ze] of [[af, zf], [a0, s.z0 + a0]]) {
                if (ze === zf ? E.eye[2] >= zf : E.eye[2] <= ze) continue;
                const fq = E.lr(F.fq(-dep, 0, 0, ceil, ae)), dq = (u, v) => E.pt(A(ae, ceil * v, -dep * u));
                grade(g, rect(fq, 0, 1, 0, 1), fq(0.5, 1), fq(0.5, 0), [I(wall, 0.45), I(wall, 0.25), I(wall, 0.05), I(mix(wall, T.insideDeep, 0.4), -0.2)], { seed: 'av/room' + s.id, flat: sc < 50, streak: 0.5 });
                if (o.far) o.far({ ...R, fq, dq, sub: end(ze), zf: ze, af: ae }, E);
            }
            for (const a of o.tubes ?? [af - 1.3]) {
                const p0 = E.pt(A(a, ceil - 0.05, -0.35)), p1 = E.pt(A(a, ceil - 0.05, -2.3));
                E.fill([A(a - 0.07, ceil - 0.01, -0.3), A(a + 0.07, ceil - 0.01, -0.3), A(a + 0.07, ceil - 0.01, -2.35), A(a - 0.07, ceil - 0.01, -2.35)], I(T.tin, 0.3));
                P.tube(g, p0, p1, clamp(sc * 0.03, 0.8, 4), { seed: 3, caps: sc > 60 });
            }
            if (o.in) o.in(R, E);
        });
    }

    // A shutter down over a front: its slats, the box it rolls into, the bar at its foot with the
    // locks, a letter slot, and whatever was taped to it.
    function shutter(E, s, F, a0, a1, top, o = {}) {
        const { g, S } = E, A = F.A, pm = A((a0 + a1) / 2, 1.3, 0), sc = E.sc(pm), col = o.col ?? T.shutter;
        const q = F.wq(a0, a1, 0, top);
        area(g, F.quad(a0, a1, 0, top).map(E.pt), E.L(col, pm, -0.1), { seed: 'av/sh' + s.id + a0, drift: 0.018, streak: 0.4, dir: Math.PI / 2 });
        // what the shop had painted on it (o.paint: { text, fg, bg }): a band across the slats with
        // its name, the paint worn along the slats' edges (painted on the slats: they cross it)
        if (o.paint && sc > 12) {
            const pt = o.paint, bq = F.wq(a0 + 0.12, a1 - 0.12, pt.y0 ?? 1.32, pt.y1 ?? 1.98, 0.004), n = E.text.width(pt.text);
            if (pt.bg) area(g, rect(bq, 0, 1, 0, 1), E.L(T[pt.bg], pm, 0), { seed: 'av/shp' + s.id, flat: sc < 40, drift: 0.02, streak: 0.5 });
            const cw = Math.min(0.13, 0.84 / n), ch = 0.66;
            E.text(bq, pt.text, { u: 0.5 - (n * cw) / 2, v: 0.5 + ch / 2, cw, ch, col: E.L(T[pt.fg], pm, 0.1), bold: 0.15, seed: 'av/shp' + s.id, min: 1.5 });
            if (pt.rule) for (const v of [0.06, 0.94]) rule(g, bq(0.02, v), bq(0.98, v), E.L(T[pt.fg], pm, 0), clamp(sc * 0.02, 0.6, 3), { alpha: 0.85, dry: 0.2 });
        }
        const step = sc > 90 ? 0.075 : sc > 40 ? 0.11 : 0.22;
        for (let y = 0.14; y < top; y += step) E.line(A(a0, y, 0), A(a1, y, 0), E.L(T.joint, pm, -0.4), clamp(sc * 0.007, 0.5, 1.5), { alpha: 0.55, seed: y, dry: 0.1 });
        if (sc > 40) {
            for (let y = 0.14 + step / 2; y < top; y += step * 2) E.line(A(a0, y, 0), A(a1, y, 0), E.L(T.white, pm, 0.5), clamp(sc * 0.005, 0.4, 1.2), { alpha: 0.35, seed: y + 7, dry: 0.4 });
            // rust creeping from the guides, the stains of rain, the bar at the foot
            const r = P.rng('av/shr' + s.id);
            for (let k = 0; k < 7; k++) { const a = lerp(a0, a1, r()), y0 = top * (0.3 + 0.7 * r()); E.line(A(a, y0, 0), A(a, y0 - 0.3 - 0.7 * r(), 0), E.L(T.rust, pm, 0), clamp(sc * 0.02, 0.8, 4), { alpha: 0.16 + 0.14 * r(), dry: 0.5 }); }
            E.fill(F.quad(a0, a1, 0, 0.13), E.L(T.tin, pm, 0.1));
            for (const a of [lerp(a0, a1, 0.2), lerp(a0, a1, 0.8)]) E.fill(F.quad(a - 0.05, a + 0.05, 0.035, 0.1), E.L(T.steelDark, pm, -0.3));
        }
        if (o.box !== false) {
            for (const a of [a0, a1]) E.fill(F.quad(a - 0.035, a + 0.035, 0, top), E.L(T.tin, pm, -0.2));     // the guides
            F.box(a0 - 0.08, a1 + 0.08, 0, 0.2, top, top + 0.3, T.tin, { k: -0.1 });                             // the shutter box
        }
        if (o.slot !== false && sc > 40) {
            const a = lerp(a0, a1, o.slotAt ?? 0.3);
            E.fill(F.quad(a - 0.17, a + 0.17, 0.96, 1.1), E.L(T.tin, pm, 0.4));
            E.fill(F.quad(a - 0.13, a + 0.13, 1.01, 1.05), E.L(T.ink, pm, -0.4));
        }
        if (o.notice && sc > 40) {
            // a notice taped up, gone yellow, a corner lifting; its lines of writing
            const a = lerp(a0, a1, o.noticeAt ?? 0.62), nq = F.wq(a - 0.17, a + 0.17, 1.22, 1.72, 0.005), paper = E.L(mix(T.paper, T.yellow, 0.18), pm, 0.4);
            poly(g, [nq(0, 0), nq(1, 0), nq(1, 0.9), nq(0.86, 1), nq(0, 1)], paper);
            poly(g, [nq(1, 0.9), nq(0.86, 1), nq(0.88, 0.9)], E.L(T.card, pm, 0));
            E.text(nq, o.notice, { u: 0.14, v: 0.9, cw: 0.24, ch: 0.2, col: E.L(T.red, pm, 0), bold: 0.13, min: 2 });
            for (let k = 0; k < 4; k++) rule(g, nq(0.12, 0.56 - k * 0.12), nq(k === 3 ? 0.6 : 0.88, 0.56 - k * 0.12), E.L(T.ink, pm, 0), clamp(sc * 0.006, 0.5, 1.3), { alpha: 0.7, dry: 0.3 });
            for (const [u, v] of [[0.08, 0.97], [0.8, 0.99], [0.06, 0.03], [0.94, 0.04]]) { const p = nq(u, v); P.dab(g, p[0], p[1], sc * 0.03, sc * 0.02, 0.5, E.L(T.card, pm, 0.2), { alpha: 0.8 }); }
        }
    }

    // What the floor above is built of
    const MAKE = {
        // mortar: rain has run down from every sill and from the eave, and a patch was made good in another mix
        mortar(E, s, F, r, wall) {
            const { g } = E, pm = F.A(F.len / 2, 4.6, 0), sc = E.sc(pm);
            if (sc < 26) return;
            for (let k = 0; k < 9; k++) { const a = r() * F.len, y0 = EAVE - 0.4 - r() * 1.2; E.line(F.A(a, y0, 0), F.A(a, y0 - 0.5 - r() * 1.3, 0), E.L(mix(wall, T.tar, 0.6), pm, -0.3), clamp(sc * (0.02 + 0.03 * r()), 0.8, 6), { alpha: 0.14 + 0.12 * r(), dry: 0.5, seed: k }); }
            const a = 0.3 + r() * (F.len - 1.6), y = 3.6 + r() * 0.5;
            area(g, F.quad(a, a + 0.7 + r() * 0.5, y, y + 0.45 + r() * 0.3).map(E.pt), E.L(tone(wall, 0.035, -0.02), pm, 0.1), { seed: 'av/patch' + s.id, flat: sc < 60, wob: 0.8, alpha: 0.7 });
            if (sc > 60) { const a2 = r() * F.len * 0.8, pts = [F.A(a2, 5.5, 0), F.A(a2 + 0.12, 5.1, 0), F.A(a2 + 0.05, 4.8, 0), F.A(a2 + 0.2, 4.4, 0)].map(E.pt); P.stroke(g, pts, 1.1, E.L(mix(wall, T.ink, 0.5), pm, -0.3), { alpha: 0.6, t0: 0.3, t1: 0.2 }); }
        },
        // small glazed tiles: courses, and a few tiles of another firing
        tile(E, s, F, r, wall) {
            const { g } = E, pm = F.A(F.len / 2, 4.6, 0), sc = E.sc(pm), step = sc > 90 ? 0.1 : sc > 45 ? 0.2 : 0.4;
            if (sc < 22) return;
            for (let y = FASCIA[1] + step; y < EAVE - 0.3; y += step) E.line(F.A(0, y, 0), F.A(F.len, y, 0), E.L(mix(wall, T.joint, 0.7), pm, -0.2), clamp(sc * 0.006, 0.4, 1.2), { alpha: 0.5, seed: y, dry: 0.2 });
            if (sc > 45) for (let a = 0.2; a < F.len; a += sc > 90 ? 0.2 : 0.4) E.line(F.A(a, FASCIA[1], 0), F.A(a, EAVE - 0.3, 0), E.L(mix(wall, T.joint, 0.7), pm, -0.2), clamp(sc * 0.005, 0.4, 1), { alpha: 0.35, seed: a, dry: 0.3 });
            if (sc > 45) for (let k = 0; k < 26; k++) { const a = Math.floor((r() * F.len) / 0.2) * 0.2, y = FASCIA[1] + Math.floor((r() * (EAVE - 0.4 - FASCIA[1])) / step) * step; E.fill(F.quad(a, a + 0.2, y, y + step), E.L(tone(wall, (r() - 0.5) * 0.09, 0.03), pm, 0.1), 0.6); }
        },
        // weatherboards: each casts a line on the one below; some have been renewed
        boards(E, s, F, r, wall) {
            const pm = F.A(F.len / 2, 4.6, 0), sc = E.sc(pm), step = sc > 45 ? 0.19 : 0.38;
            if (sc < 22) return;
            for (let y = FASCIA[1] + step; y < EAVE - 0.3; y += step) {
                if (sc > 45 && r() < 0.14) E.fill(F.quad(0, F.len, y, y + step), E.L(tone(wall, 0.05, -0.03), pm, 0.2), 0.6);
                E.line(F.A(0, y, 0), F.A(F.len, y, 0), E.L(mix(wall, T.deep, 0.5), pm, -0.5), clamp(sc * 0.012, 0.5, 2.4), { alpha: 0.6, seed: y, dry: 0.15 });
                if (sc > 45) E.line(F.A(0, y - 0.025, 0), F.A(F.len, y - 0.025, 0), E.L(mix(wall, T.white, 0.4), pm, 0.4), clamp(sc * 0.006, 0.4, 1.2), { alpha: 0.45, seed: y + 3, dry: 0.4 });
            }
            if (sc > 45) for (let a = 0.6 + r(); a < F.len; a += 1.1 + r()) E.line(F.A(a, FASCIA[1], 0), F.A(a, EAVE - 0.3, 0), E.L(mix(wall, T.deep, 0.4), pm, -0.3), clamp(sc * 0.008, 0.5, 1.6), { alpha: 0.4, dry: 0.3 });
        },
        // ribbed metal siding: its ribs, and rust at the foot of the sheets
        siding(E, s, F, r, wall) {
            const pm = F.A(F.len / 2, 4.6, 0), sc = E.sc(pm), step = sc > 90 ? 0.11 : sc > 45 ? 0.22 : 0.5;
            if (sc < 22) return;
            for (let a = step; a < F.len; a += step) E.line(F.A(a, FASCIA[1], 0), F.A(a, EAVE - 0.3, 0), E.L(mix(wall, T.deep, 0.45), pm, -0.3), clamp(sc * 0.008, 0.4, 1.8), { alpha: 0.5, seed: a, dry: 0.1 });
            if (sc > 45) {
                E.line(F.A(0, 4.75, 0), F.A(F.len, 4.75, 0), E.L(mix(wall, T.deep, 0.5), pm, -0.4), clamp(sc * 0.012, 0.5, 2), { alpha: 0.6 });
                for (let k = 0; k < 8; k++) { const a = r() * F.len; E.line(F.A(a, 4.75, 0), F.A(a, 4.75 - 0.2 - r() * 0.5, 0), E.L(T.rust, pm, 0), clamp(sc * 0.025, 0.8, 4), { alpha: 0.2 + 0.2 * r(), dry: 0.5 }); }
            }
        },
    };

    // A window of the floor above with whatever the family has out on it. kind: 'sash' (frosted
    // glass), 'lit' (a lamp on behind a curtain), 'futon' (bedding airing over the rail), 'wash'
    // (the day's washing on a pole), 'board' (its storm shutters drawn)
    function upperWindow(E, s, F, a0, a1, y0, y1, kind, r) {
        const { g, S } = E, A = F.A, am = (a0 + a1) / 2, pm = A(am, (y0 + y1) / 2, 0), sc = E.sc(pm), fr = E.L(T.frame, pm, 0.3), w = clamp(sc * 0.02, 0.6, 3.4);
        E.fill(F.quad(a0 - 0.07, a1 + 0.07, y0 - 0.07, y1 + 0.07), fr);
        if (kind === 'board') {
            E.fill(F.quad(a0, a1, y0, y1), E.L(T.wood, pm, 0));
            if (sc > 30) for (let a = a0 + 0.12; a < a1; a += 0.12) E.line(A(a, y0, 0), A(a, y1, 0), E.L(T.woodDark, pm, -0.2), clamp(sc * 0.006, 0.4, 1.2), { alpha: 0.6 });
        } else if (kind === 'lit') {
            const warm = S.glowing(mix(T.insideDeep, T.inside, 0.55), pm[2], pm[0], pm[1]);
            E.fill(F.quad(a0, a1, y0, y1), warm);
            // a curtain half drawn, a plant on the sill inside, the lamp's shade
            const ca = s.side < 0 ? a0 : a1, cb = lerp(ca, s.side < 0 ? a1 : a0, 0.42 + 0.2 * r());
            E.fill(F.quad(Math.min(ca, cb), Math.max(ca, cb), y0, y1), S.glowing(mix(T.cloth[1 + Math.floor(r() * 4)], T.insideDeep, 0.35), pm[2], pm[0], pm[1]), 0.92);
            if (sc > 40) for (let k = 1; k < 4; k++) { const a = lerp(ca, cb, k / 4); E.line(A(a, y0, 0), A(a, y1, 0), S.glowing(mix(T.insideDeep, T.rust, 0.4), pm[2], pm[0], pm[1]), clamp(sc * 0.008, 0.5, 1.6), { alpha: 0.5 }); }
            if (sc > 40) { const a = lerp(cb, s.side < 0 ? a1 : a0, 0.55), p = E.pt(A(a, y0 + 0.24, 0)); P.dab(g, p[0], p[1], sc * 0.1, sc * 0.26, 0, mix(T.leafDark, T.insideDeep, 0.4), { seed: 4 }); E.fill(F.quad(a - 0.06, a + 0.06, y0, y0 + 0.12), mix(T.brick, T.insideDeep, 0.3)); }
        } else {
            // frosted glass below, clear above with the roof's light in it
            E.fill(F.quad(a0, a1, y0, y1), E.L(T.glass, pm, -0.25));
            E.fill(F.quad(a0, a1, y0, lerp(y0, y1, 0.62)), E.L(mix(T.glass, T.frame, 0.5), pm, 0.1), 0.85);
            if (sc > 30) poly(g, [A(lerp(a0, a1, 0.1), y1 - 0.05, 0), A(lerp(a0, a1, 0.34), y1 - 0.05, 0), A(lerp(a0, a1, 0.2), lerp(y0, y1, 0.66), 0), A(lerp(a0, a1, 0.02), lerp(y0, y1, 0.66), 0)].map(E.pt), E.L(T.white, pm, 0.6), 0.3);
        }
        // the sash: a mullion, a transom; the sill; the reveal's shade under the head
        E.line(A(am, y0, 0), A(am, y1, 0), fr, w, { dry: 0 });
        if (kind !== 'board') E.line(A(a0, lerp(y0, y1, 0.62), 0), A(a1, lerp(y0, y1, 0.62), 0), fr, w * 0.7, { dry: 0 });
        E.line(A(a0, y1 - 0.02, 0), A(a1, y1 - 0.02, 0), E.L(T.deep, pm, -0.5), w * 0.9, { alpha: 0.35 });
        F.box(a0 - 0.12, a1 + 0.12, 0, 0.1, y0 - 0.13, y0 - 0.07, T.frame, { k: 0.2 });
        if (sc > 30) E.line(A(am + 0.1, y0 - 0.13, 0), A(am + 0.1, y0 - 0.6 - 0.3 * r(), 0), E.L(T.tar, pm, -0.3), clamp(sc * 0.03, 0.8, 5), { alpha: 0.2, dry: 0.5 });
        // the rail outside it
        const rd = 0.3, ry0 = y0 - 0.1, ry1 = y0 + 0.5, ra0 = a0 - 0.12, ra1 = a1 + 0.12, st = E.L(kind === 'futon' ? T.tin : T.steelDark, pm, S.eve ? 0.2 : -0.1), rw = clamp(sc * 0.014, 0.5, 2.2);
        if (kind !== 'board' || r() < 0.5) {
            for (const y of [ry0, ry1]) { E.line(A(ra0, y, rd), A(ra1, y, rd), st, rw, { dry: 0 }); for (const a of [ra0, ra1]) E.line(A(a, y, 0), A(a, y, rd), st, rw, { dry: 0 }); }
            if (sc > 30) for (let a = ra0; a <= ra1 + 0.01; a += sc > 70 ? 0.13 : 0.3) E.line(A(a, ry0, rd), A(a, ry1, rd), st, rw * 0.7, { dry: 0, over: 0 });
        }
        if (kind === 'futon') {
            // bedding over the rail: its outer half hanging to the street, the fold on top
            const fa0 = a0 + 0.05, fa1 = a1 - 0.2, cloth = T.cloth[1 + Math.floor(r() * 4)], pat = STOCK[Math.floor(r() * 7)];
            E.fill([A(fa0, ry1 + 0.04, 0.02), A(fa1, ry1 + 0.04, 0.02), A(fa1, ry1 + 0.06, rd + 0.05), A(fa0, ry1 + 0.06, rd + 0.05)], E.L(cloth, pm, 0.4));
            const fq = F.wq(fa0, fa1, ry1 - 0.85, ry1 + 0.06, rd + 0.06), pts = rect(fq, 0, 1, 0, 1);
            area(g, pts, E.L(cloth, pm, 0.15), { seed: 'av/futon' + s.id + a0, flat: sc < 50, wob: 0.6, drift: 0.02, streak: 0.4 });
            if (sc > 30) within(g, pts, () => { for (let k = 0; k < 14; k++) { const p = fq(r(), r()); P.dab(g, p[0], p[1], sc * 0.09, sc * 0.09, r() * 3, E.L(pat, pm, 0.2), { alpha: 0.75, seed: k }); } });
            P.veil(g, pts, fq(0.5, 0), fq(0.5, 0.4), E.L(T.shade, pm, -0.4), 0.3, 0);
        }
        if (kind === 'wash') {
            // a pole on two brackets and the day's washing pegged along it
            const py = y1 - 0.12, pd = 0.46;
            for (const a of [a0 - 0.2, a1 + 0.2]) E.line(A(a, py - 0.05, 0), A(a, py, pd + 0.04), st, rw, { dry: 0 });
            E.line(A(a0 - 0.3, py, pd), A(a1 + 0.3, py, pd), E.L(T.leaf, pm, 0.2), rw * 1.3, { dry: 0 });
            let a = a0 - 0.15;
            while (a < a1 - 0.1) {
                const wd = 0.24 + 0.3 * r(), h = 0.3 + 0.45 * r(), cloth = r() < 0.5 ? T.cloth[Math.floor(r() * 5)] : STOCK[Math.floor(r() * 9)], q = F.wq(a, a + wd, py - h, py, pd);
                poly(g, [q(0, 0.04 * r()), q(1, 0.04 * r()), q(1, 1), q(0, 1)], E.L(cloth, pm, 0.2));
                if (h > 0.5 && sc > 40) { poly(g, [q(-0.3, 0.55), q(0, 0.6), q(0, 1), q(-0.3, 0.9)], E.L(cloth, pm, 0)); poly(g, [q(1.3, 0.55), q(1, 0.6), q(1, 1), q(1.3, 0.9)], E.L(cloth, pm, 0)); }   // a shirt's sleeves
                if (sc > 40) rule(g, q(0.5, 0.1), q(0.5, 0.95), E.L(mix(cloth, T.shade, 0.5), pm, -0.2), clamp(sc * 0.008, 0.4, 1.4), { alpha: 0.5 });
                a += wd + 0.06 + 0.1 * r();
            }
        }
    }

    // An air conditioner's outdoor unit on its bracket, piped up into the wall
    function aircon(E, s, F, a, y) {
        const { g } = E, A = F.A, pm = A(a + 0.4, y + 0.26, 0.2), sc = E.sc(pm);
        if (sc < 18) return;
        const st = E.L(T.steelDark, pm, -0.2), w = clamp(sc * 0.016, 0.5, 2.4);
        for (const aa of [a + 0.1, a + 0.7]) { E.line(A(aa, y, 0), A(aa, y, 0.36), st, w, { dry: 0 }); E.line(A(aa, y - 0.3, 0), A(aa, y, 0.3), st, w * 0.8, { dry: 0 }); }
        F.box(a, a + 0.8, 0.03, 0.33, y, y + 0.54, T.cream, { k: 0, on: (name, q, pts, aisle) => {
            if (sc < 40) return;
            if (aisle) {   // the fan behind its grille, the maker's plate
                const ctr = mid(q(0.08, 0.5), q(0.7, 0.5)), ring = E.ring(A(a + 0.33, y + 0.27, 0.33), [0, 1, 0], [0, 0, 1], 0.2, 14).map(E.pt);
                poly(g, ring, E.L(T.ink, pm, -0.3), 0.75);
                for (let k = 0; k < 14; k += 2) rule(g, ring[k], ring[(k + 7) % 14], E.L(T.cream, pm, 0.2), w * 0.5, { alpha: 0.7, over: 0 });
                P.dab(g, ctr[0], ctr[1], sc * 0.08, sc * 0.08, 0, E.L(T.cream, pm, 0.3));
                poly(g, rect(q, s.side < 0 ? 0.8 : 0.06, s.side < 0 ? 0.94 : 0.2, 0.1, 0.9), E.L(T.tin, pm, -0.1), 0.6);
            } else if (name === 'front' || name === 'back') for (let k = 1; k < 6; k++) rule(g, q(0.12, k / 6), q(0.88, k / 6), E.L(T.ink, pm, -0.2), w * 0.5, { alpha: 0.5 });
            else if (name === 'bottom') poly(g, pts, E.L(T.rust, pm, -0.3), 0.25);
        } });
        // its pipe, lagged and taped, up to the hole in the wall; the drain's hose down
        E.line(A(a + 0.72, y + 0.5, 0.06), A(a + 0.72, y + 1.25, 0.03), E.L(T.cream, pm, 0.2), clamp(sc * 0.05, 0.8, 5), { dry: 0 });
        if (sc > 40) for (let k = 0; k < 5; k++) E.line(A(a + 0.69, y + 0.6 + k * 0.14, 0.05), A(a + 0.75, y + 0.63 + k * 0.14, 0.05), E.L(T.card, pm, -0.2), w * 0.5, { alpha: 0.6 });
        E.line(A(a + 0.2, y, 0.08), A(a + 0.2, y - 0.5, 0.02), E.L(T.tin, pm, 0), w * 0.8, { dry: 0, alpha: 0.8 });
        if (sc > 40) E.line(A(a + 0.2, y - 0.5, 0.01), A(a + 0.2, y - 1.1, 0.01), E.L(T.rust, pm, 0), clamp(sc * 0.03, 0.8, 4), { alpha: 0.3, dry: 0.5 });
    }

    // The shutters of the shops that are open by day, as each had them painted: a colour (a paint of T,
    // or one of its own) and its name across the slats (text, fg, bg; rule: a line above and below)
    const SHUTTERS = {
        R1: { col: pc('#b9c4cf'), paint: { text: 'レンタル ビデオ', fg: 'pink', bg: 'navy' } },
        R2: { col: pc('#d6d3c4'), paint: { text: 'タナカ デンキ', fg: 'blue', rule: true } },
        R3: { col: 'shutter', paint: { text: '肉 コロッケ', fg: 'white', bg: 'red' } },
        R4: { col: pc('#d9cfa8'), paint: { text: 'カメラ プリント', fg: 'navy' } },
        R5: { col: pc('#c4bfd0') },
        R6: { col: 'shutter', paint: { text: 'トケイ メガネ', fg: 'navy', rule: true } },
        R8: { col: pc('#c7cdbd') },
        R9: { col: 'shutter', paint: { text: 'ラーメン', fg: 'white', bg: 'red' } },
        L0: { col: pc('#cdd3bc'), paint: { text: 'ヤサイ クダモノ', fg: 'green', rule: true } },
        L1: { col: 'shutter' },
        L2: { col: pc('#d8ccbc'), paint: { text: 'コーヒー', fg: 'navy' } },
        L3: { col: pc('#bfcad2'), paint: { text: 'サカナ', fg: 'blue', rule: true } },
        L4: { col: 'shutter', paint: { text: 'クスリ', fg: 'red' } },
        L5: { col: pc('#e0d4a8') },
        L6: { col: 'shutter', paint: { text: 'トコヤ', fg: 'navy', rule: true } },
        L8: { col: pc('#c9d3c6'), paint: { text: '茶 タバコ', fg: 'green' } },
        L10: { col: pc('#ddcbb2'), paint: { text: 'パン', fg: 'orange' } },
        L11: { col: 'shutter', paint: { text: '酒 山田屋', fg: 'navy' } },
    };

    // One shop house: the wall, its front at the paving (by what the shop is: DRESS), the
    // fascia over it, and the family's floor above with what years have hung on it.
    function house(E, s, D) {
        if (E.S.hour === 'night' && E.S.lights && !E.S.plain) { plainLit(E, () => house(E, s, D)); lampsOnWall(E, s.side, s.z0, s.z1); return; }
        // (at dawn: painted out of the sun, then in it through its stripes on the left row; the right
        // row takes the lit paving's warmth low on its fronts; the lamps' light laid on, weak)
        if (E.S.hour === 'dawn' && !E.S.plain) {
            plainLit(E, () => house(E, s, D));
            sunOnWall(E, s, D);
            bounceOnWall(E, s, E.S.only === 'curtains' ? frameOf(E, s).quad(0.3, s.z1 - s.z0 - 0.3, 0, 2.42).map(E.pt) : null);
            if (E.S.lights) lampsOnWall(E, s.side, s.z0, s.z1, 0.3);
            return;
        }
        if (E.S.only === 'curtains') {
            // (the shutter alone, for a shop whose shutter rolls up: see dawnBack)
            const F = frameOf(E, s), SP = SHUTTERS[s.id] ?? {};
            if (s.shut) shutter(E, s, F, 0.3, F.len - 0.3, 2.42, { notice: D.notice, col: SP.col ? T[SP.col] ?? SP.col : D.shutter, slotAt: D.slotAt, noticeAt: D.noticeAt, paint: SP.paint, box: false });
            return;
        }
        const { g, c, S } = E, F = frameOf(E, s), A = F.A, zm = F.zm, xf = s.side * HALF, sc = S.sAt(zm, xf, 3), len = F.len, wall = T.walls[s.wall % T.walls.length], key = 'av/' + s.id, r = P.rng(key);
        const q = wallQ(c, s.side, s.z0, s.z1, 0, EAVE), pmU = A(len / 2, 4.6, 0), glo = (col) => S.glowing(col, zm, xf, 3);
        grade(g, rect(q, 0, 1, 0, 1), q(0.5, 0), q(0.5, 1), [0.5, 1.8, 3.4, 4.4, 5.3, 6].map((y) => S.lightD(wall, zm, 0, y, xf)), { seed: key, drift: 0.022, wob: 0.5, streak: 0.7, dir: Math.PI / 2 });
        (MAKE[s.make] ?? MAKE.mortar)(E, s, F, r, wall);
        // the front
        if (s.shut && s.last && (c.view.rig || c.view.name === 'title')) {
            // its last evening (intro B): the far section is down with the notice on it, the near
            // one still open on the shop he is emptying, its shutter up in its box (the shutter
            // itself is drawn live: the old man pulls it down in bar 30, see stationerLive)
            E.fill(F.quad(0, len, 0, 0.3), E.L(mix(wall, T.tar, 0.3), A(len / 2, 0.2, 0), -0.2), 0.6);
            shutter(E, s, F, LAST.a1 + 0.15, len - 0.3, 2.42, { notice: D.notice, col: D.shutter, slotAt: 0.5, noticeAt: 0.5 });
            const Dl = { ...D, ...D.last };
            room(E, s, F, [F.quad(LAST.a0, LAST.a1, 0, 2.42)], Dl);
            F.box(LAST.a0 - 0.08, LAST.a1 + 0.08, 0, 0.2, 2.42, 2.72, T.tin, { k: -0.1 });                             // the shutter's box
            E.fill(F.flat(LAST.a0, LAST.a1, 0, 0.12, 0.005), E.L(T.tin, A(1.3, 0.3, 0), 0.2), 0.7);                     // the sill
            if (Dl.out) Dl.out(E, s);
        } else if (s.shut) {
            E.fill(F.quad(0, len, 0, 0.3), E.L(mix(wall, T.tar, 0.3), A(len / 2, 0.2, 0), -0.2), 0.6);
            // (a shop shut for the night: its shutter painted as the shop had it done, SHUTTERS)
            const SP = s.hour ? SHUTTERS[s.id] ?? {} : {};
            shutter(E, s, F, 0.3, len - 0.3, 2.42, { notice: D.notice, col: SP.col ? T[SP.col] ?? SP.col : D.shutter, slotAt: D.slotAt, noticeAt: D.noticeAt, paint: SP.paint });
        } else D.front(E, s, F, D);
        // (a shop open at dawn has just rolled its shutter up into its box: the guides and the box over the opening)
        if (s.hour === 'dawn' && !s.shut) {
            const pm = A(len / 2, 1.3, 0);
            for (const a of [0.3, len - 0.3]) E.fill(F.quad(a - 0.035, a + 0.035, 0, 2.42), E.L(T.tin, pm, -0.2));
            F.box(0.22, len - 0.22, 0, 0.2, 2.42, 2.72, T.tin, { k: -0.1 });
            E.fill(F.quad(0.3, len - 0.3, 2.38, 2.42), E.L(T.tin, pm, 0.1));        // the bottom bar, up under the box
        }
        // the fascia: a box sign along the front, its underside, its near end
        const f0 = 0.1, f1 = len - 0.1, fq = F.wq(f0, f1, FASCIA[0], FASCIA[1], 0.14), fpts = rect(fq, 0, 1, 0, 1), lit = s.flit && S.eve, pf = A(len / 2, 3.05, 0.14);
        const fb = T[s.fb ?? 'cream'], ff = T[s.ff ?? 'navy'];
        E.fill(F.flat(f0, f1, 0, 0.14, FASCIA[0]), E.L(T.deep, pf, -0.6), 0.75);
        // (its end that the camera sees: the near one, looking down the avenue)
        E.fill(F.cross(0, 0.14, FASCIA[0], FASCIA[1], E.eye[2] > s.z0 + f1 ? f1 : f0), lit ? glo(mix(fb, T.deep, 0.3)) : E.L(mix(fb, T.deep, 0.3), pf, -0.1));
        if (lit) grade(g, fpts, fq(0.5, 1), fq(0.5, 0), [glo(mix(fb, T.white, 0.25)), glo(fb), glo(mix(fb, T.white, 0.2))], { seed: key + '/f', flat: sc < 40 });
        else area(g, fpts, E.L(s.flit ? mix(fb, T.shutter, 0.3) : fb, pf, 0.15), { seed: key + '/f', flat: sc < 40, drift: 0.02, streak: 0.5 });
        if (s.name && sc > 9) {
            const n = E.text.width(s.name), ch = 0.62, cw = Math.min(0.5 / len, 0.84 / n);
            E.text(fq, s.name, { u: 0.5 - (n * cw) / 2, v: 0.5 + ch / 2, cw, ch, col: lit ? glo(ff) : E.L(s.shut && s.hour !== 'dawn' ? mix(ff, fb, 0.5) : ff, pf, 0), w: clamp(sc * 0.035, 0.9, 6), seed: key, min: 1.5 });
        }
        if (sc > 30) {
            // the grime a fascia gathers: streaks from its top edge; on a painted board, the paint lifting
            for (let k = 0; k < 6; k++) { const a = lerp(f0, f1, r()); E.line(A(a, FASCIA[1], 0.145), A(a, FASCIA[1] - 0.15 - 0.3 * r(), 0.145), E.L(T.tar, pf, -0.3), clamp(sc * 0.02, 0.7, 3.5), { alpha: lit ? 0.1 : 0.2, dry: 0.5 }); }
            if (s.flit) for (let a = f0 + 1.2; a < f1 - 0.3; a += 1.2) E.line(A(a, FASCIA[0], 0.145), A(a, FASCIA[1], 0.145), E.L(T.frame, pf, lit ? 0.6 : 0), clamp(sc * 0.008, 0.5, 1.6), { alpha: 0.6 });   // the joints of its panels
        }
        if (s.flit) S.unit({ id: s.id + '/fascia', kind: 'box', z: zm, x: xf, p: pf, polys: [fpts], c: centre(fpts), r: 0.45 * sc, len: len * sc * 0.25, col: css(fb), shop: s.id });
        E.line(A(f0, FASCIA[1], 0.14), A(f1, FASCIA[1], 0.14), E.L(T.frame, pf, 0.5), clamp(sc * 0.012, 0.6, 2), { alpha: 0.8 });
        E.line(A(f0, FASCIA[0], 0.14), A(f1, FASCIA[0], 0.14), E.L(T.frame, pf, 0.2), clamp(sc * 0.012, 0.6, 2), { alpha: 0.7 });
        // the floor above: its windows, an air conditioner, the down pipe at the party wall, wires under the eave
        const kinds = D.upper ?? (sc > 26 ? ['sash', 'lit', 'futon', 'sash', 'wash', 'board', 'sash', 'lit'] : ['sash', 'lit', 'sash']), n = len > 4.3 ? 2 : 1 + (r() < 0.5 ? 1 : 0);
        for (let k = 0; k < n; k++) {
            const a0 = ((k + 0.2 + r() * 0.08) / n) * len, a1 = ((k + 0.8 - r() * 0.08) / n) * len, y0 = 4.1 + r() * 0.2;
            const kind = D.upper ? kinds[k % kinds.length] : kinds[Math.floor(r() * kinds.length)];
            // (at night nothing is out to air: where the futon or the washing hung, the storm shutters are drawn or a lamp is on)
            upperWindow(E, s, F, a0, a1, y0, 5.45, s.hour === 'night' ? ({ futon: 'board', wash: 'lit' })[kind] ?? kind : s.hour === 'dawn' ? ({ futon: 'sash', wash: 'board' })[kind] ?? kind : kind, r);
        }
        if (D.old && sc > 30) E.text(F.wq(0.3, len - 0.3, 3.5, 4.0), D.old, { u: 0.08, v: 0.95, cw: Math.min(0.2, 0.8 / E.text.width(D.old)), ch: 0.9, col: E.L(mix(T.navy, wall, 0.45), pmU, 0), alpha: 0.5, bold: 0.12, min: 1.5 });
        if (D.ac !== false) aircon(E, s, F, D.ac ?? (len - 1.25 - r() * 0.4), 3.52);
        const pa = len - 0.1, pw = clamp(sc * 0.085, 0.8, 9);
        E.line(A(pa, EAVE - 0.3, 0.07), A(pa, FASCIA[1], 0.07), E.L(mix(wall, T.tin, 0.6), pmU, -0.15), pw, { dry: 0, wob: 0.2 });
        if (sc > 30) {
            E.line(A(pa - 0.02, EAVE - 0.3, 0.1), A(pa - 0.02, FASCIA[1], 0.1), E.L(T.white, pmU, 0.3), pw * 0.25, { alpha: 0.5, dry: 0.3 });
            for (let y = 3.8; y < EAVE - 0.4; y += 0.9) E.line(A(pa - 0.07, y, 0.07), A(pa + 0.07, y, 0.07), E.L(T.steelDark, pmU, -0.2), pw * 0.5, { dry: 0 });
            const ink = S.eve ? E.L(T.ink, pmU, 0) : mix(E.L(T.ink, pmU, -0.3), T.deep, 0.25);
            for (const [y, sag] of [[5.86, 0.05], [5.78, 0.08]]) for (let k = 0; k < 2; k++) { const a = (len * k) / 2, b = (len * (k + 1)) / 2; E.line(A(a, y, 0.04), A((a + b) / 2, y - sag, 0.04), ink, clamp(sc * 0.008, 0.5, 1.6), { dry: 0, over: 0 }); E.line(A((a + b) / 2, y - sag, 0.04), A(b, y, 0.04), ink, clamp(sc * 0.008, 0.5, 1.6), { dry: 0, over: 0 }); }
            if (D.vent !== false) {   // a kitchen's vent under its cowl, and what it has breathed down the wall
                const a = D.vent ?? 0.5 + r() * 0.6, p = A(a, 3.7, 0.1), [x, y] = E.pt(p);
                E.line(A(a, 3.6, 0.01), A(a, 2.9 + 0.5, 0.01), E.L(T.tar, pmU, -0.3), clamp(sc * 0.06, 1, 8), { alpha: 0.22, dry: 0.4 });
                E.cyl([p[0], 3.62, p[2]], 0.09, 0.11, 0.16, T.tin, { k: 0 });
                P.dab(g, x, y - sc * 0.02, sc * 0.2, sc * 0.1, 0, E.L(T.tin, p, 0.4), { seed: 2 });
            }
        }
        // the party wall's line and the eave's shade
        E.line(A(len, 0, 0), A(len, EAVE, 0), E.L(T.ink, pmU, -0.2), clamp(sc * 0.012, 0.6, 2), { alpha: 0.5 });
        P.veil(g, boxed(rect(q, 0, 1, 1 - 0.9 / EAVE, 1)), q(0.5, 1), q(0.5, 1 - 0.9 / EAVE), S.lightD(T.deep, zm, -0.5, 6, xf), 0.4, 0);
    }

    // The two fronts most shops have. Open: the whole width between two piers gives on the shop.
    // Glazed: a dado, a door at the near end, a show window along the rest.
    // D: wall, floor (the inside's), far(R), in(R), tubes; for glazed: base, dado, door: [a0, a1],
    // win: [a0, a1], sill, head, doorCol (a panelled door of that paint; none: a glass one), window(E, s, F) (what is in it)
    function openFront(E, s, F, D) {
        const { g } = E, A = F.A, top = D.top ?? 2.6, a0 = D.a0 ?? 0.28, a1 = F.len - 0.28, pm = A(F.len / 2, 1.3, 0), sc = E.sc(pm);
        room(E, s, F, [F.quad(a0, a1, 0, top)], D);
        // the lintel's shade inside, the piers' edges, the sill worn in the paving
        P.veil(g, boxed(F.quad(a0, a1, top - 0.5, top).map(E.pt)), E.pt(A(F.len / 2, top, 0)), E.pt(A(F.len / 2, top - 0.5, 0)), E.L(T.deep, pm, -0.5), 0.3, 0);
        for (const a of [a0, a1]) E.line(A(a, 0, 0), A(a, top, 0), E.L(T.frame, pm, 0.4), clamp(sc * 0.014, 0.6, 2.4), { alpha: 0.8 });
        E.line(A(a0, top, 0), A(a1, top, 0), E.L(T.frame, pm, 0.3), clamp(sc * 0.014, 0.6, 2.4), { alpha: 0.8 });
        E.fill(F.flat(a0, a1, 0, 0.12, 0.005), E.L(T.tin, pm, 0.2), 0.7);
    }
    function glazedFront(E, s, F, D) {
        const { g, S } = E, A = F.A, len = F.len, pm = A(len / 2, 1.3, 0), sc = E.sc(pm), door = D.door ?? [0.35, 1.3], win = D.win ?? [1.65, len - 0.4], sill = D.sill ?? 0.8, head = D.head ?? 2.45, base = D.base ?? T.frame;
        area(g, F.quad(0, len, 0, FASCIA[0]).map(E.pt), E.L(base, pm, 0), { seed: 'av/base' + s.id, flat: sc < 50, drift: 0.02, streak: 0.5, dir: Math.PI / 2 });
        if (sc > 40) { const r = P.rng('av/gf' + s.id); for (let k = 0; k < 5; k++) { const a = r() * len; E.line(A(a, FASCIA[0], 0), A(a, FASCIA[0] - 0.3 - 0.5 * r(), 0), E.L(T.tar, pm, -0.3), clamp(sc * 0.025, 0.8, 4), { alpha: 0.15, dry: 0.5 }); } }
        // the dado: tiles to the sill
        const dado = D.dado ?? T.tile2;
        area(g, F.quad(0, len, 0, sill).map(E.pt), E.L(dado, A(len / 2, 0.4, 0), -0.05), { seed: 'av/dado' + s.id, flat: sc < 50, drift: 0.025, streak: 0.4 });
        if (sc > 40) { for (let y = 0.2; y < sill; y += 0.2) E.line(A(0, y, 0), A(len, y, 0), E.L(mix(dado, T.deep, 0.4), pm, -0.3), clamp(sc * 0.006, 0.4, 1.2), { alpha: 0.5 }); for (let a = 0.2; a < len; a += 0.2) E.line(A(a, 0, 0), A(a, sill, 0), E.L(mix(dado, T.deep, 0.4), pm, -0.3), clamp(sc * 0.005, 0.4, 1), { alpha: 0.35 }); }
        E.fill(F.quad(0, len, 0, 0.1), E.L(T.tar, pm, -0.3), 0.3);
        E.line(A(0, sill, 0), A(len, sill, 0), E.L(mix(dado, T.white, 0.55), pm, 0.4), clamp(sc * 0.012, 0.6, 2.2), { alpha: 0.85, dry: 0.1 });
        if (sc > 60) { const r = P.rng('av/scuff' + s.id); for (let k = 0; k < 8; k++) { const a = r() * len; E.line(A(a, 0.12 + 0.2 * r(), 0), A(a + 0.2 + 0.3 * r(), 0.1 + 0.2 * r(), 0), E.L(mix(dado, T.white, 0.5), pm, 0.2), clamp(sc * 0.01, 0.5, 2), { alpha: 0.3, dry: 0.5 }); } }
        const opens = [F.quad(win[0], win[1], sill, head)];
        if (!D.doorCol) opens.push(F.quad(door[0], door[1], 0.02, head));
        room(E, s, F, opens, D);
        const fr = E.L(D.frame ?? T.tin, pm, 0.3), w = clamp(sc * 0.022, 0.7, 3.4);
        // the window: what is in it, the glass's sheen, its frame and bars
        if (D.window) D.window(E, s, F, { win, sill, head, sc, pm });
        const wq = F.wq(win[0], win[1], sill, head);
        if (sc > 26) for (const u of [0.18, 0.62]) poly(g, [wq(u, 1), wq(u + 0.1, 1), wq(u - 0.12, 0), wq(u - 0.22, 0)], E.L(T.white, pm, 0.6), 0.13);
        for (const [a, b] of [[A(win[0], sill, 0), A(win[1], sill, 0)], [A(win[1], sill, 0), A(win[1], head, 0)], [A(win[1], head, 0), A(win[0], head, 0)], [A(win[0], head, 0), A(win[0], sill, 0)]]) E.line(a, b, fr, w, { dry: 0 });
        for (let a = win[0] + (D.bay ?? 1.25); a < win[1] - 0.4; a += D.bay ?? 1.25) E.line(A(a, sill, 0), A(a, head, 0), fr, w * 0.8, { dry: 0 });
        F.box(win[0] - 0.05, win[1] + 0.05, 0, 0.08, sill - 0.07, sill, D.frame ?? T.tin, { k: 0.3 });
        // the door
        const dq = F.wq(door[0], door[1], 0.02, head), hinge = s.side < 0 ? 1 : 0;
        if (D.doorCol) {
            const dc = E.L(D.doorCol, pm, 0.05);
            area(g, rect(dq, 0, 1, 0, 1), dc, { seed: 'av/door' + s.id, flat: sc < 50, drift: 0.02, streak: 0.5, dir: Math.PI / 2 });
            for (const [v0, v1] of [[0.08, 0.42], [0.5, 0.62]]) poly(g, rect(dq, 0.16, 0.84, v0, v1), E.L(D.doorCol, pm, -0.35), 0.5);
            // its little window, lit, with a curtain behind
            poly(g, rect(dq, 0.24, 0.76, 0.68, 0.9), S.glowing(mix(T.insideDeep, T.inside, 0.5), pm[2], pm[0], pm[1]));
            poly(g, rect(dq, 0.24, 0.76, 0.68, 0.76), S.glowing(mix(T.cloth[0], T.insideDeep, 0.3), pm[2], pm[0], pm[1]), 0.9);
            rule(g, dq(0.5, 0.68), dq(0.5, 0.9), dc, w * 0.6, { dry: 0 });
        } else {
            poly(g, [dq(0.55, 1), dq(0.75, 1), dq(0.4, 0), dq(0.2, 0)], E.L(T.white, pm, 0.6), 0.12);
            rule(g, dq(0, 0.14), dq(1, 0.14), fr, w * 1.6, { dry: 0 });
        }
        for (const [a, b] of [[dq(0, 0), dq(0, 1)], [dq(0, 1), dq(1, 1)], [dq(1, 1), dq(1, 0)]]) rule(g, a, b, fr, w, { dry: 0 });
        if (sc > 30) { const hu = hinge ? 0.14 : 0.86; rule(g, dq(hu, 0.4), dq(hu, 0.56), E.L(T.brass, pm, 0.5), w * 1.1, { dry: 0, over: 0 }); }
        E.fill(F.flat(door[0] - 0.05, door[1] + 0.05, 0.02, 0.5, 0.006), E.L(D.mat ?? T.leafDark, pm, -0.2), 0.75);   // the mat
    }

    // ------------------------------------------------------------------ the signs over the paving
    // A sign standing out from the wall over the paving: it faces whoever walks the avenue.
    function sign(E, s, sg, k, zs) {
        const { g, c, S } = E, x1 = s.side * (HALF - 0.16), x0 = x1 - s.side * sg.w, xa = Math.min(x0, x1), xb = Math.max(x0, x1), th = 0.16, ym = sg.y + sg.h / 2, xm = (xa + xb) / 2, sc = S.sAt(zs, xm, ym);
        // it is lettered on both faces: the camera sees the one towards the mouth we come in by or,
        // from further along the avenue, the other, its lettering reading from left to right all the same
        const zf = E.eye[2] > zs + th ? zs + th : zs, q = E.lr(faceQ(c, xa, xb, sg.y, sg.y + sg.h, zf)), bg = T[sg.bg], fg = T[sg.fg], id = s.id + '/s' + k, chars = [...sg.t], n = chars.length;
        const Ls = (col, kk) => S.lightD(col, zs, kk, ym, xm), Gs = (col) => S.glowing(col, zs, xm, ym), on = S.eve && !s.shut;
        const st = Ls(T.steelDark, on ? 0.3 : -0.2), bw = clamp(sc * 0.035, 0.8, 4);
        // its arms to the wall, a stay up to it
        for (const v of [0.12, 0.88]) rule(g, c.pt([s.side * HALF, sg.y + sg.h * v, zf]), c.pt([x1, sg.y + sg.h * v, zf]), st, bw, { dry: 0 });
        if (sc > 30 && sg.shape !== 'lantern') rule(g, c.pt([s.side * HALF, sg.y + sg.h + 0.5, zf]), c.pt([x0 + s.side * sg.w * 0.3, sg.y + sg.h, zf]), st, bw * 0.4, { dry: 0 });
        const round = sg.shape === 'round' || sg.shape === 'lantern';
        const face = round ? P.oval(...mid(q(0, 0), q(1, 1)), Math.abs(q(1, 0)[0] - q(0, 0)[0]) / 2, Math.abs(q(0, 1)[1] - q(0, 0)[1]) / 2, 22) : rect(q, 0, 1, 0, 1);
        // the edge that looks at the middle of the avenue
        const xe = s.side > 0 ? xa : xb, edge = [c.pt([xe, sg.y, zs]), c.pt([xe, sg.y + sg.h, zs]), c.pt([xe, sg.y + sg.h, zs + th]), c.pt([xe, sg.y, zs + th])];
        if (sg.shape === 'box' || sg.shape === 'neon') poly(g, edge, on && sg.shape === 'box' ? Gs(mix(bg, T.deep, 0.35)) : Ls(mix(bg, T.deep, 0.5), -0.3));
        if (sg.shape === 'round') poly(g, P.oval(...mid(q(0, 0), q(1, 1)).map((v, i) => v + (i ? 0 : -s.side * sc * 0.05)), Math.abs(q(1, 0)[0] - q(0, 0)[0]) / 2, Math.abs(q(0, 1)[1] - q(0, 0)[1]) / 2, 22), on ? Gs(mix(bg, T.deep, 0.35)) : Ls(mix(bg, T.deep, 0.5), -0.3));
        if (sg.shape === 'neon') {
            // a dark board with the letters in tube: unlit, the glass is pale
            area(g, face, Ls(bg, -0.1), { seed: id, flat: sc < 30, drift: 0.02 });
            if (sc > 40) { for (const v of [0.02, 0.98]) rule(g, q(0, v), q(1, v), Ls(mix(bg, T.white, 0.3), 0.2), bw * 0.5, { alpha: 0.7 }); for (const [u, v] of [[0.08, 0.04], [0.92, 0.04], [0.08, 0.96], [0.92, 0.96]]) { const p = q(u, v); P.dab(g, p[0], p[1], sc * 0.03, sc * 0.03, 0, Ls(T.tin, 0.4)); } }
            const ch = 0.92 / n, cw = Math.min(0.8, ch * (sg.h / sg.w) * 0.92), cells = chars.map((_, i) => cellOn(q, 0.5 - cw / 2, 0.96 - i * ch, cw, ch * 0.9));
            chars.forEach((chr, i) => {
                const cell = cells[i], lw = clamp(sc * 0.03, 1, 7);
                if (on) { g.save(); g.globalCompositeOperation = 'screen'; P.letter(g, chr, cell, { col: fg, w: lw * 3.2, alpha: 0.35, seed: id + i }); g.restore(); }
                P.letter(g, chr, cell, { col: on ? Gs(mix(fg, T.white, 0.25)) : Ls(mix(fg, T.shutter, 0.6), 0.2), w: lw, seed: id + i });
                if (on) P.letter(g, chr, cell, { col: T.white, w: lw * 0.35, alpha: 0.9, seed: id + i });
                const pts = [cell.o, [cell.o[0] + cell.u[0], cell.o[1] + cell.u[1]], [cell.o[0] + cell.u[0] + cell.v[0], cell.o[1] + cell.u[1] + cell.v[1]], [cell.o[0] + cell.v[0], cell.o[1] + cell.v[1]]];
                S.unit({ id: id + '/' + i, kind: 'neon', z: zs - 0.001 * i, x: xm, p: [xm, ym, zs], polys: [pts], c: centre(pts), r: sg.w * sc * 0.6, col: css(fg), shop: s.id, last: s.kind === 'video' });
            });
            return;
        }
        if (sg.shape === 'lantern') {
            const [cx, cy] = centre(face), rx = Math.abs(q(1, 0)[0] - q(0, 0)[0]) / 2, ry = Math.abs(q(0, 1)[1] - q(0, 0)[1]) / 2;
            if (on) grade(g, face, [cx, cy - ry], [cx, cy + ry], [Gs(mix(bg, T.orange, 0.3)), Gs(mix(bg, T.yellow, 0.45)), Gs(bg)], { seed: id, flat: true });
            else area(g, face, Ls(mul(bg, 0.8), 0), { seed: id, flat: sc < 30 });
            for (let b = 1; b < 7; b++) { const v = b / 7, hw = Math.sqrt(1 - (2 * v - 1) ** 2); rule(g, [cx - rx * hw, cy - ry + 2 * ry * v], [cx + rx * hw, cy - ry + 2 * ry * v], Ls(T.deep, 0), clamp(sc * 0.006, 0.4, 1.2), { alpha: on ? 0.25 : 0.4 }); }
            for (const v of [0, 1]) poly(g, [[cx - rx * 0.5, cy - ry + 2 * ry * v - ry * 0.07], [cx + rx * 0.5, cy - ry + 2 * ry * v - ry * 0.07], [cx + rx * 0.5, cy - ry + 2 * ry * v + ry * 0.07], [cx - rx * 0.5, cy - ry + 2 * ry * v + ry * 0.07]], Ls(T.deep, -0.2));
        } else if (on) {
            // a lightbox: milky plastic with its tubes showing as brighter bands
            grade(g, face, q(0, 0.5), q(1, 0.5), [Gs(bg), Gs(mix(bg, T.white, 0.35)), Gs(bg), Gs(mix(bg, T.white, 0.3)), Gs(bg)], { seed: id, flat: sc < 40, streak: 0.4 });
        } else {
            area(g, face, Ls(mix(bg, T.shutter, s.shut ? 0.55 : 0.35), 0.1), { seed: id, flat: sc < 30, drift: 0.02, streak: 0.5 });
            if (sc > 30) { const r = P.rng(id); for (let b = 0; b < 4; b++) { const u = 0.1 + 0.8 * r(); rule(g, q(u, 1), q(u, 1 - 0.1 - 0.25 * r()), Ls(T.tar, -0.3), clamp(sc * 0.02, 0.7, 3), { alpha: 0.2, dry: 0.5 }); } }   // what rain has run down it
        }
        // its lettering, down the face
        const ch = Math.min(0.9 / n, 0.84 * (sg.w / sg.h)), cw = Math.min(0.84, ch * (sg.h / sg.w)), top = 0.5 + (n * ch) / 2;
        if (sc > 7) chars.forEach((chr, i) => P.letter(g, chr, cellOn(q, 0.5 - cw / 2, top - i * ch, cw, ch * 0.92), { col: on ? Gs(fg) : Ls(mix(fg, T.shutter, s.shut ? 0.45 : 0.2), 0), w: clamp(sg.w * cw * sc * 0.12, 0.9, 9), seed: id + i }));
        if (sg.shape === 'box') { const fr = Ls(T.frame, on ? 0.6 : 0.2), w = clamp(sc * 0.014, 0.6, 2.4); for (const [a, b] of [[q(0, 0), q(1, 0)], [q(1, 0), q(1, 1)], [q(1, 1), q(0, 1)], [q(0, 1), q(0, 0)]]) rule(g, a, b, fr, w, { alpha: 0.9 }); }
        if (!s.shut) S.unit({ id, kind: sg.shape, z: zs, x: xm, p: [xm, ym, zs], polys: sg.shape === 'box' ? [face, edge] : [face], c: centre(face), r: Math.max(sg.w, sg.h * 0.5) * sc * 0.6, col: css(sg.shape === 'lantern' ? T.orange : bg), shop: s.id });
    }

    // ------------------------------------------------------------------ small things of the plan
    // a crate or a carton between two corners: slatted wood, moulded plastic, or card with its tape
    // o.walls: only its walls, no top: painted again after what is in the crate, so that the rim
    // cuts the goods' feet and they sit IN it (contents between the far rim and the near walls)
    function crate(E, a, b, col, kind = 'wood', o = {}) {
        const { g } = E;
        E.box(a, b, o.walls ? (name) => (name === 'top' ? null : col) : col, { ...o, on: (name, q, pts, aisle, pm) => {
            const sc = E.sc(pm), dk = E.L(mix(col, T.deep, 0.5), pm, -0.3);
            if (name === 'top' || name === 'bottom' || sc < 30) return;
            if (kind === 'wood') { for (const v of [0.34, 0.67]) rule(g, q(0, v), q(1, v), dk, clamp(sc * 0.012, 0.5, 2.2), { alpha: 0.7 }); for (const u of [0.05, 0.95]) rule(g, q(u, 0), q(u, 1), dk, clamp(sc * 0.02, 0.5, 3), { alpha: 0.5 }); }
            else if (kind === 'plastic') { for (const [u0, u1] of [[0.12, 0.46], [0.54, 0.88]]) poly(g, rect(q, u0, u1, 0.3, 0.72), dk, 0.55); rule(g, q(0, 0.88), q(1, 0.88), E.L(mix(col, T.white, 0.4), pm, 0.4), clamp(sc * 0.012, 0.5, 2), { alpha: 0.7 }); }
            else if (kind === 'foam') { rule(g, q(0, 0.72), q(1, 0.72), E.L(T.glass, pm, -0.1), clamp(sc * 0.012, 0.5, 2), { alpha: 0.6 }); if (o.mark) poly(g, rect(q, 0.3, 0.7, 0.2, 0.55), E.L(o.mark, pm, 0), 0.5); }
            else { rule(g, q(0.5, 0), q(0.5, 1), E.L(T.paper, pm, 0.3), clamp(sc * 0.03, 0.6, 4), { alpha: 0.5 }); poly(g, rect(q, 0.1, 0.42, 0.3, 0.62), E.L(o.mark ?? T.red, pm, 0), 0.55); if (sc > 60) for (const v of [0.2, 0.12]) rule(g, q(0.55, v), q(0.9, v), E.L(T.ink, pm, 0), clamp(sc * 0.006, 0.4, 1), { alpha: 0.5 }); }
        } });
    }
    // a heap of round things in a crate or on a tray: rows of them, the far ones first. Their
    // middles keep o.inset (default most of a radius) from the edges: nothing hangs out over a wall
    function heap(E, xa, xb, za, zb, y, r, cols, o = {}) {
        const m = o.inset ?? r * 0.75, x0 = xa + Math.sign(xb - xa) * Math.min(m, Math.abs(xb - xa) * 0.35), x1 = xb - Math.sign(xb - xa) * Math.min(m, Math.abs(xb - xa) * 0.35), z0 = za + Math.min(m, (zb - za) * 0.35), z1 = zb - Math.min(m, (zb - za) * 0.35);
        const nx = Math.max(1, Math.round(Math.abs(xb - xa) / (r * 1.9))), nz = Math.max(1, Math.round((zb - za) / (r * 1.9))), rn = P.rng(o.seed ?? xa * 7 + za * 13);
        for (let j = nz - 1; j >= 0; j--) for (let i = 0; i < nx; i++) {
            const col = cols[Math.floor(rn() * cols.length)], rise = (o.pile ?? 0) * r * Math.sin((Math.PI * (i + 0.5)) / nx) * Math.sin((Math.PI * (j + 0.5)) / nz);
            E.ball([lerp(x0, x1, (i + 0.5 + (rn() - 0.5) * 0.3) / nx), y + r * (0.7 + 0.4 * rn()) + rise, lerp(z0, z1, (j + 0.5 + (rn() - 0.5) * 0.3) / nz)], r * (0.9 + 0.2 * rn()), col, o);
        }
    }
    // long things lying side by side across a crate, their heads to the aisle (radishes, leeks, carrots, fish)
    function lying(E, x0, x1, z0, z1, y, n, col, tip, o = {}) {
        const rn = P.rng(o.seed ?? x0 * 5 + z0 * 11);
        for (let i = n - 1; i >= 0; i--) {
            const z = lerp(z0, z1, (i + 0.5) / n), a = [x0, y + 0.02 * rn(), z + (rn() - 0.5) * 0.03], b = [x1, y + 0.02 + 0.03 * rn(), z + (rn() - 0.5) * 0.03], w = E.wd(a, (o.w ?? 0.05) * (0.8 + 0.4 * rn()), 0.7, 14), m = [lerp(x0, x1, o.cut ?? 0.62), b[1], b[2]];
            P.stroke(E.g, [E.pt(a), E.pt(m)], w, E.L(col, a, 0.2 + 0.3 * rn()), { t0: o.t0 ?? 0.5, t1: 0.9, seed: i });
            if (tip) P.stroke(E.g, [E.pt(m), E.pt(b)], w * (o.tipW ?? 1), E.L(tip, b, 0.1 + 0.3 * rn()), { t0: 0.9, t1: o.t1 ?? 0.3, seed: i + 50 });
        }
    }
    // A sheet with lines of lettering on a map q (u from its left on screen, v up). asp: its height
    // over its width; lines: [[text, the line's height as a share of the sheet's, colour name]]
    function sheet(E, q, pm, asp, lines, o = {}) {
        const { g } = E, pts = rect(q, 0, 1, 0, 1), lit = o.lit ?? E.L, sc = E.sc(pm);
        if (o.col !== null) poly(g, pts, lit(o.col ?? T.paper, pm, o.k ?? 0.35));
        if (o.rim) for (let i = 0; i < 4; i++) rule(g, pts[i], pts[(i + 1) % 4], lit(o.rim, pm, 0.1), clamp(sc * 0.012, 0.5, 2.2), { dry: 0 });
        let v = o.v ?? 0.93;
        for (const [str, size, col] of lines) {
            const n = E.text.width(str), cw = Math.min(0.88 / n, size * asp * 0.95), ink = lit(T[col ?? 'navy'], pm, 0);
            if (!E.text(q, str, { u: 0.5 - (n * cw) / 2, v, cw, ch: size, col: ink, bold: o.bold ?? 0.13, min: 2.2 })) rule(g, q(0.18, v - size / 2), q(0.82, v - size / 2), ink, Math.max(0.6, Math.hypot(q(0, 0)[0] - q(0, 1)[0], q(0, 0)[1] - q(0, 1)[1]) * size * 0.35), { alpha: 0.8, dry: 0.2 });
            v -= size * 1.14;
        }
    }
    // A card, perhaps on a stick: p the middle of its foot. It stands in a plane of its own in the
    // plan, never in the picture's: o.turn is how far it is turned from facing down the avenue
    // (0) towards facing the aisle (π/2), so its edges run to that plane's vanishing point.
    function card(E, p, w, h, lines, o = {}) {
        const lean = o.lean ?? 0, t = o.turn ?? 0, sd = p[0] < E.eye[0] ? 1 : -1, wx = Math.cos(t), wz = sd * Math.sin(t), nx = sd * Math.sin(t), nz = -Math.cos(t);
        const q = (u, v) => E.pt([p[0] + w * (u - 0.5) * wx - lean * v * nx, p[1] + h * v, p[2] + w * (u - 0.5) * wz - lean * v * nz]), pm = [p[0], p[1] + h / 2, p[2]];
        if (o.stick) E.line([p[0], p[1] - o.stick, p[2]], p, E.L(T.woodDark, pm, -0.1), E.wd(pm, 0.022, 0.7, 4), { dry: 0 });
        // (seen from behind, its back: plain board, the tape that holds the stick)
        if ((E.eye[0] - pm[0]) * nx + (E.eye[2] - pm[2]) * nz < 0) {
            const pts = rect(q, 0, 1, 0, 1), sc = E.sc(pm);
            poly(E.g, pts, E.L(mix(o.col ?? T.paper, T.card, 0.7), pm, 0.1));
            if (o.rim) for (let i = 0; i < 4; i++) rule(E.g, pts[i], pts[(i + 1) % 4], E.L(o.rim, pm, -0.1), clamp(sc * 0.012, 0.5, 2.2), { dry: 0 });
            if (o.stick) poly(E.g, rect(q, 0.42, 0.58, 0, 0.3), E.L(T.paper, pm, 0.2), 0.7);
            return;
        }
        sheet(E, q, pm, h / w, lines, o);
    }
    // a board standing on the paving on its own two legs, facing whoever comes
    function aBoard(E, p, w, h, lines, o = {}) {
        const pm = [p[0], h / 2, p[2]], sd = p[0] < E.eye[0] ? 1 : -1, xe = p[0] + (sd * w) / 2;
        E.fill([[p[0] - w / 2, 0.003, p[2] - 0.05], [p[0] + w / 2, 0.003, p[2] - 0.05], [p[0] + w / 2, 0.003, p[2] + 0.5], [p[0] - w / 2, 0.003, p[2] + 0.5]], E.L(T.deep, pm, -0.6), 0.2);
        // seen from further along the avenue, its other leaf, lettered the same
        if ((E.eye[1] - h / 2) * 0.22 - (E.eye[2] - p[2] - 0.11) * h < 0) {
            E.fill([[p[0] - w / 2, 0, p[2]], [p[0] + w / 2, 0, p[2]], [p[0] + w / 2, h, p[2] + 0.22], [p[0] - w / 2, h, p[2] + 0.22]], E.L(o.frame ?? T.wood, pm, -0.5));
            E.fill([[xe, 0, p[2] + 0.44], [xe, h, p[2] + 0.22], [xe, 0, p[2]]], E.L(o.frame ?? T.wood, pm, -0.4));
            const qb = E.lr((u, v) => E.pt([p[0] + w * (u - 0.5), h * v, p[2] + 0.44 - 0.22 * v]));
            poly(E.g, rect(qb, 0, 1, 0, 1), E.L(o.frame ?? T.wood, pm, 0.1));
            sheet(E, (u, v) => qb(0.06 + 0.88 * u, 0.1 + 0.86 * v), pm, (h * 0.86) / (w * 0.88), lines, o);
            if (o.pic) o.pic((u, v) => qb(0.06 + 0.88 * u, 0.1 + 0.86 * v), pm);
            return;
        }
        E.fill([[xe, 0, p[2] + 0.44], [xe, h, p[2] + 0.22], [xe, 0, p[2]]], E.L(o.frame ?? T.wood, pm, -0.4));          // between its two leaves
        E.fill([[p[0] - w / 2, 0, p[2] + 0.44], [p[0] + w / 2, 0, p[2] + 0.44], [p[0] + w / 2, h, p[2] + 0.22], [p[0] - w / 2, h, p[2] + 0.22]], E.L(o.frame ?? T.wood, pm, -0.5));
        const q = (u, v) => E.pt([p[0] + w * (u - 0.5), h * v, p[2] + 0.22 * v]);
        poly(E.g, rect(q, 0, 1, 0, 1), E.L(o.frame ?? T.wood, pm, 0.1));
        sheet(E, (u, v) => q(0.06 + 0.88 * u, 0.1 + 0.86 * v), pm, (h * 0.86) / (w * 0.88), lines, o);
        if (o.pic) o.pic((u, v) => q(0.06 + 0.88 * u, 0.1 + 0.86 * v), pm);
    }
    // a banner on a pole, the kind a shop stands at its door: its name down it
    function nobori(E, p, str, bg, fg, o = {}) {
        const h = o.h ?? 2.5, w = o.w ?? 0.46, sd = o.side ?? (p[0] < E.eye[0] ? 1 : -1), pm = [p[0], h * 0.6, p[2]], sc = E.sc(pm), x0 = Math.min(p[0], p[0] + sd * w), q = (u, v) => E.pt([x0 + w * u + 0.03 * Math.sin(v * 5 + p[2]), h - 1.75 + 1.7 * v, p[2]]);
        E.cyl([p[0], 0, p[2]], 0.12, 0.1, 0.12, T.tin, { k: -0.1 });
        E.line([p[0], 0.1, p[2]], [p[0], h, p[2]], E.L(T.frame, pm, 0.3), clamp(sc * 0.025, 0.7, 3), { dry: 0 });
        E.line([p[0], h - 0.04, p[2]], [p[0] + sd * w, h - 0.04, p[2]], E.L(T.frame, pm, 0.3), clamp(sc * 0.018, 0.6, 2.4), { dry: 0 });
        const pts = rect(q, 0, 1, 0, 1);
        if (sc > 30) area(E.g, pts, E.L(bg, pm, 0.2), { seed: 'nob' + str + p[2], wob: 0.7, drift: 0.02, streak: 0.4, dir: Math.PI / 2 }); else poly(E.g, pts, E.L(bg, pm, 0.2));
        const n = [...str].length, ch = Math.min(0.9 / (n * 1.08), 0.27);
        if (!E.text(q, str, { u: 0.14, v: 0.95, cw: 0.72, ch, down: true, col: E.L(fg, pm, 0.2), bold: 0.14, min: 2.4 })) poly(E.g, rect(q, 0.3, 0.7, 0.1, 0.9), E.L(fg, pm, 0.2), 0.7);
        if (sc > 40) for (let k = 0; k < 5; k++) { const v = 0.06 + k * 0.22, a = q(sd > 0 ? 0 : 1, v); P.dab(E.g, a[0], a[1], sc * 0.03, sc * 0.05, 0, E.L(T.white, pm, 0.4)); }
    }
    // a pot with what grows in it
    function pot(E, p, r, h, col, o = {}) {
        E.cyl(p, r * 0.78, r, h, col, { top: T.woodDark });
        const rn = P.rng('pot' + p[0] + p[2]), R = o.r ?? r * 1.7, n = o.n ?? 16, sc = E.sc(p);
        for (let i = 0; i < n; i++) {
            const a = rn() * 6.283, rr = Math.sqrt(rn()) * R, q = [p[0] + Math.cos(a) * rr, p[1] + h + (o.h ?? R) * (0.2 + 0.8 * rn()) * (1 - (rr / R) * 0.5), p[2]], [x, y] = E.pt(q), d = sc * R * (0.34 + 0.3 * rn());
            P.dab(E.g, x, y, Math.max(1.5, d), Math.max(1.3, d * 0.7), rn() * 3, E.L(i % 3 ? o.leaf ?? T.leaf : T.leafDark, q, -0.2 + 0.6 * rn()), { seed: i });
        }
        if (o.bloom) for (let i = 0; i < n * 0.6; i++) { const a = rn() * 6.283, rr = Math.sqrt(rn()) * R, q = [p[0] + Math.cos(a) * rr, p[1] + h + (o.h ?? R) * (0.4 + 0.7 * rn()), p[2]], [x, y] = E.pt(q), d = Math.max(1.4, sc * R * 0.22); P.dab(E.g, x, y, d, d, rn(), E.L(o.bloom[i % o.bloom.length], q, 0.4), { seed: i + 40 }); }
    }
    // A bicycle on its stand: p the ground under its rear hub, phi the way it points in the plan
    // (0: towards +x), col its frame. Drawn in its own plane, so its wheels are true circles there.
    function bicycle(E, p, phi, col, o = {}) {
        const { g } = E, D = [Math.cos(phi), 0, Math.sin(phi)], N = [-D[2], 0, D[0]], r = o.r ?? 0.33, wb = o.wb ?? 1.06, k = r / 0.33;
        const X = (u, v, w = 0) => [p[0] + D[0] * u * k + N[0] * w, v * k, p[2] + D[2] * u * k + N[2] * w], pm = X(0.53, 0.6), sc = E.sc(pm);
        const fr = E.L(col, pm, 0.25), dk = E.L(T.tyre, pm, -0.55), tin = E.L(T.tin, pm, 0.5), leg = E.L(T.steelDark, pm, 0.1), lw = clamp(sc * 0.03 * k, 0.8, 5.5);
        const path = (pts, w, c2) => P.stroke(g, pts.map(E.pt), w, c2, { t0: 1, t1: 1 });
        if (sc < 16) { path([X(-0.3, 0.33), X(1.36, 0.33)], Math.max(1.2, sc * 0.5), dk); return; }
        E.fill([X(-0.3, 0.004, -0.12), X(1.36, 0.004, -0.12), X(1.36, 0.004, 0.22), X(-0.3, 0.004, 0.22)], E.L(T.deep, pm, -0.6), 0.2);   // its shade on the paving
        for (const u of [0, 1.06]) {
            const c0 = X(u, 0.33), tyre = E.ring(c0, D, [0, 1, 0], r, 20).map(E.pt), rim = E.ring(c0, D, [0, 1, 0], r * 0.86, 20).map(E.pt);
            P.stroke(g, tyre.concat([tyre[0]]), lw * 1.5, dk, { t0: 1, t1: 1 });
            if (sc > 40) { P.stroke(g, rim.concat([rim[0]]), lw * 0.4, tin, { t0: 1, t1: 1 }); for (let j = 0; j < 10; j++) rule(g, E.pt(c0), rim[j * 2], tin, lw * 0.16, { alpha: 0.7, over: 0, dry: 0 }); }
            path(E.ring(c0, D, [0, 1, 0], r + 0.035 * k, 10, u ? 0.15 : 0.5, u ? 2.5 : 3.0), lw * 0.8, fr);     // the mudguard
        }
        const bb = X(0.42, 0.29), seat = X(0.27, 0.86), head = X(0.86, 0.9), hb = X(0.9, 0.6), hubR = X(0, 0.33), hubF = X(1.06, 0.33);
        path([hubR, bb], lw, fr); path([hubR, seat], lw * 0.7, fr); path([bb, seat, X(0.25, 0.93)], lw, fr);
        path([hb, X(0.66, 0.42), bb], lw * 1.15, fr);                                                           // the step-through tube
        path([X(0.83, 1.04), head, hb, hubF], lw, fr);                                                          // stem, head, fork
        path([X(0.83, 1.04, -0.26), X(0.8, 1.06), X(0.83, 1.04, 0.26)], lw * 0.8, tin);                         // the bars and their grips
        for (const w of [-0.26, 0.26]) path([X(0.83, 1.04, w), X(0.74, 1.03, w * 1.05)], lw * 1.1, dk);
        E.fill([X(0.08, 0.9, 0.09), X(0.4, 0.95, 0.06), X(0.4, 0.95, -0.06), X(0.08, 0.9, -0.09)], E.L(o.saddle ?? T.tyre, pm, 0.3));
        path([X(0.08, 0.89), X(0.4, 0.94)], lw * 1.8, E.L(o.saddle ?? T.tyre, pm, 0));
        // chain case, a pedal, the stand, the carrier with its spring
        E.fill([X(0, 0.38), X(0.44, 0.36), X(0.5, 0.26), X(0.4, 0.2), X(0, 0.28)], E.L(mix(col, T.tin, 0.5), pm, 0.1));
        path([bb, X(0.52, 0.16)], lw * 0.7, dk); path([X(0.46, 0.15, 0.06), X(0.58, 0.15, 0.06)], lw * 1.2, dk);
        path([hubR, X(-0.12, 0.02, 0.1)], lw * 0.5, leg); path([hubR, X(-0.12, 0.02, -0.1)], lw * 0.5, leg);
        path([X(0.2, 0.72), X(-0.34, 0.72)], lw * 0.7, tin); path([X(-0.3, 0.72), hubR], lw * 0.5, tin);
        if (o.basket !== false) {
            // the basket on the bars: wire, so what is behind shows through it
            const b0 = [0.92, 0.72], b1 = [1.24, 0.98], wire = E.L(T.tin, pm, 0.3);
            if (o.load) {   // a paper bag standing in it, a leek out of its top
                for (const w of [0.12, -0.12]) E.fill([X(0.97, 0.74, w), X(1.2, 0.74, w), X(1.2, 1.1, w), X(0.97, 1.07, w)], E.L(o.load, pm, w > 0 ? -0.3 : 0.1));
                E.fill([X(0.97, 0.74, -0.12), X(0.97, 0.74, 0.12), X(0.97, 1.07, 0.12), X(0.97, 1.07, -0.12)], E.L(o.load, pm, 0.4));
                path([X(0.97, 1.07, -0.12), X(0.97, 1.07, 0.12)], lw * 0.4, E.L(mix(o.load, T.deep, 0.4), pm, -0.2));
                // (met nose first, the bag's other face: its folds, the top rolled over, the shop's mark)
                if ((E.eye[0] - X(1.2, 0)[0]) * D[0] + (E.eye[2] - X(1.2, 0)[2]) * D[2] > 0) {
                    const fq = E.lr((u, v) => E.pt(X(1.2, lerp(0.74, 1.1, v), lerp(-0.12, 0.12, u))));
                    poly(g, rect(fq, 0, 1, 0, 1), E.L(o.load, pm, 0.25));
                    poly(g, rect(fq, 0, 1, 0.88, 1), E.L(mix(o.load, T.paper, 0.3), pm, 0.45));
                    for (const u of [0.18, 0.82]) rule(g, fq(u, 0.04), fq(u, 0.86), E.L(mix(o.load, T.deep, 0.35), pm, -0.2), lw * 0.3, { alpha: 0.6 });
                    poly(g, rect(fq, 0.32, 0.68, 0.32, 0.6), E.L(T.green, pm, 0.1), 0.75);
                    rule(g, fq(0, 0.88), fq(1, 0.88), E.L(mix(o.load, T.deep, 0.4), pm, -0.3), lw * 0.4, { dry: 0 });
                }
                path([X(1.06, 1.0, 0.04), X(1.03, 1.26, 0.06)], lw * 1.3, E.L(T.white, pm, 0.3)); path([X(1.03, 1.26, 0.06), X(0.99, 1.46, 0.1)], lw * 1.3, E.L(T.leaf, pm, 0.2));
            }
            for (const w of [-0.17, 0.17]) {
                E.fill([X(b0[0], b0[1], w), X(b1[0], b0[1], w), X(b1[0] + 0.04, b1[1], w), X(b0[0], b1[1], w)], wire, 0.25);
                if (sc > 40) for (let j = 0; j <= 4; j++) path([X(lerp(b0[0], b1[0], j / 4), b0[1], w), X(lerp(b0[0], b1[0] + 0.04, j / 4), b1[1], w)], lw * 0.25, wire);
                path([X(b0[0], b1[1], w), X(b1[0] + 0.04, b1[1], w)], lw * 0.5, wire); path([X(b0[0], b0[1], w), X(b1[0], b0[1], w)], lw * 0.4, wire);
            }
            for (const [u, v] of [[b0[0], b1[1]], [b1[0] + 0.04, b1[1]], [b0[0], b0[1]], [b1[0], b0[1]]]) path([X(u, v, -0.17), X(u, v, 0.17)], lw * 0.4, wire);
        }
        if (sc > 40) { E.ball(X(0.98, 0.62), 0.045, T.tin, {}); const q = E.pt(X(-0.36, 0.6)); P.dab(g, q[0], q[1], sc * 0.05, sc * 0.05, 0, E.L(T.red, pm, 0.3)); }
    }
    // A delivery scooter on its stand, seen from behind and from one side: p the ground under its
    // rear hub, phi the way it points in the plan (0: towards +x). Built in its own frame (u along
    // it, v up, w across to its left), the far things first, so its tail and its flank both show.
    function scooter(E, p, phi, o = {}) {
        const { g } = E, D = [Math.cos(phi), 0, Math.sin(phi)], N = [-D[2], 0, D[0]];
        const X = (u, v, w = 0) => [p[0] + D[0] * u + N[0] * w, v, p[2] + D[2] * u + N[2] * w], pm = X(0.5, 0.6), sc = E.sc(pm);
        const ns = (E.eye[0] - pm[0]) * N[0] + (E.eye[2] - pm[2]) * N[2] > 0 ? 1 : -1;      // the flank that looks at the camera
        const lw = clamp(sc * 0.03, 0.7, 5), tw = clamp(sc * 0.085, 1.2, 14), col = o.col ?? T.red;
        const body = (k) => E.L(col, pm, k), dk = E.L(T.tyre, pm, -0.55), tin = E.L(T.tin, pm, 0.4), cream = (k) => E.L(T.cream, pm, k), white = (k) => E.L(T.white, pm, k);
        const path = (pts, w, c2) => P.stroke(g, pts.map(E.pt), w, c2, { t0: 1, t1: 1 });
        const side = (pts, w, c2, a) => E.fill(pts.map(([u, v]) => X(u, v, w)), c2, a);
        const across = (u0, v0, w0, u1, v1, w1, c2, a) => E.fill([X(u0, v0, -w0), X(u0, v0, w0), X(u1, v1, w1), X(u1, v1, -w1)], c2, a);
        const wheel = (u) => {
            const c0 = X(u, 0.24), tyre = E.ring(c0, D, [0, 1, 0], 0.2, 18).map(E.pt);
            P.stroke(g, tyre.concat([tyre[0]]), tw, dk, { t0: 1, t1: 1 });
            poly(g, E.ring(c0, D, [0, 1, 0], 0.15, 14).map(E.pt), E.L(T.tin, pm, 0.1));
            poly(g, E.ring(c0, D, [0, 1, 0], 0.05, 8).map(E.pt), E.L(T.steelDark, pm, -0.2));
        };
        E.fill([X(-0.5, 0.004, -0.3), X(1.45, 0.004, -0.3), X(1.45, 0.004, 0.3), X(-0.5, 0.004, 0.3)], E.L(T.deep, pm, -0.6), 0.22);     // its shade on the paving
        // the front: wheel, mudguard, fork, the leg shield from behind, the bars with their mirrors
        wheel(1.18);
        path(E.ring(X(1.18, 0.24), D, [0, 1, 0], 0.285, 10, 0.5, 2.7), lw * 1.5, cream(0.1));
        path([X(1.18, 0.24, ns * 0.07), X(1.0, 0.8, ns * 0.07)], lw, tin);
        across(0.99, 0.24, 0.25, 0.88, 0.97, 0.2, cream(0.15));
        across(0.975, 0.38, 0.17, 0.9, 0.86, 0.14, cream(-0.45), 0.55);
        path([X(0.88, 0.97), X(0.84, 1.09)], lw * 1.6, cream(-0.1));
        across(0.84, 1.03, 0.13, 0.84, 1.15, 0.11, cream(0.3));
        path([X(0.83, 1.1, -0.3), X(0.83, 1.1, 0.3)], lw * 0.8, tin);
        for (const sd of [-1, 1]) {
            path([X(0.83, 1.1, sd * 0.33), X(0.83, 1.1, sd * 0.21)], lw * 1.5, dk);
            path([X(0.83, 1.1, sd * 0.22), X(0.79, 1.31, sd * 0.31)], lw * 0.5, tin);
            const m = E.pt(X(0.79, 1.35, sd * 0.33)); P.dab(g, m[0], m[1], sc * 0.075, sc * 0.05, 0, dk); P.dab(g, m[0], m[1], sc * 0.055, sc * 0.034, 0, E.L(T.glass, pm, 0.6));
        }
        // the footboard, the rear wheel under its guard with the plate, the stand, the exhaust
        across(0.5, 0.3, 0.2, 0.98, 0.27, 0.23, E.L(T.tyre, pm, 0.35));
        side([[0.46, 0.3], [0.98, 0.27], [0.98, 0.19], [0.5, 0.17]], ns * 0.21, body(-0.35));
        wheel(0);
        path(E.ring(X(0, 0.24), D, [0, 1, 0], 0.285, 10, 1.7, 3.5), lw * 2, body(-0.25));
        across(-0.3, 0.44, 0.085, -0.31, 0.33, 0.085, white(0.3)); path([X(-0.31, 0.385, -0.05), X(-0.31, 0.385, 0.05)], lw * 0.5, E.L(T.ink, pm, 0));
        for (const sd of [-1, 1]) path([X(0.3, 0.22, sd * 0.1), X(0.38, 0.01, sd * 0.2)], lw * 0.7, E.L(T.steelDark, pm, 0));
        path([X(0.34, 0.2, ns * 0.2), X(-0.3, 0.27, ns * 0.21)], lw * 1.7, tin); path([X(-0.3, 0.27, ns * 0.21), X(-0.36, 0.275, ns * 0.21)], lw * 1.7, E.L(T.steelDark, pm, -0.3));
        // the body: its tail with the lamp, the flank, the seat on top
        across(-0.37, 0.47, 0.15, -0.36, 0.65, 0.15, body(0.25));
        across(-0.375, 0.53, 0.1, -0.37, 0.62, 0.1, dk);
        { const q = E.pt(X(-0.38, 0.575)); P.dab(g, q[0], q[1], sc * 0.075, sc * 0.03, 0, E.L(mix(T.red, T.orange, 0.35), pm, 0.7)); }
        side([[-0.37, 0.48], [-0.375, 0.6], [-0.3, 0.66], [0, 0.69], [0.52, 0.69], [0.57, 0.5], [0.55, 0.3], [0.24, 0.27], [0.2, 0.4], [0.06, 0.5], [-0.14, 0.5], [-0.27, 0.45]], ns * 0.17, body(-0.1));
        path([X(-0.33, 0.6, ns * 0.172), X(0.5, 0.63, ns * 0.172)], lw * 0.55, cream(0.3));
        { const q = E.pt(X(0.14, 0.36, ns * 0.18)); P.dab(g, q[0], q[1], sc * 0.07, sc * 0.06, 0, tin); }
        E.fill([X(-0.1, 0.8, 0.16), X(0, 0.84, 0.16), X(0.42, 0.8, 0.16), X(0.55, 0.74, 0.16), X(0.55, 0.74, -0.16), X(0.42, 0.8, -0.16), X(0, 0.84, -0.16), X(-0.1, 0.8, -0.16)], E.L(T.tyre, pm, 0.45));
        side([[-0.06, 0.69], [-0.1, 0.8], [0, 0.84], [0.42, 0.8], [0.55, 0.74], [0.52, 0.69]], ns * 0.16, E.L(T.tyre, pm, -0.15));
        // the carrier and the box strapped on it: the shop's mark on its back and on its side
        for (const sd of [-1, 1]) path([X(-0.44, 0.8, sd * 0.2), X(0.04, 0.8, sd * 0.2)], lw * 0.6, tin);
        path([X(-0.3, 0.8, ns * 0.2), X(-0.28, 0.65, ns * 0.16)], lw * 0.6, tin);
        const b0 = -0.46, b1 = 0.04, v0 = 0.82, v1 = 1.25, bw = 0.25;
        const faces = [
            [(u, v) => E.pt(X(lerp(ns < 0 ? b0 : b1, ns < 0 ? b1 : b0, u), lerp(v0, v1, v), ns * bw)), -0.2, (b1 - b0) / (v1 - v0)],
            [(u, v) => E.pt(X(b0, lerp(v0, v1, v), lerp(bw, -bw, u))), 0.25, (2 * bw) / (v1 - v0)],
        ];
        E.fill([X(b0, v1, -bw), X(b0, v1, bw), X(b1, v1, bw), X(b1, v1, -bw)], white(0.6));
        for (const [q, k, wide] of faces) {
            poly(g, rect(q, 0, 1, 0, 1), white(k));
            rule(g, q(0, 0.8), q(1, 0.8), E.L(T.tin, pm, -0.3), clamp(sc * 0.012, 0.5, 1.6), { dry: 0 });
            poly(g, rect(q, 0, 1, 0, 0.1), body(k - 0.1));
            sheet(E, (u, v) => q(0.12 + 0.76 * u, 0.14 + 0.62 * v), pm, 1 / wide, [[o.text ?? 'ソバ', 0.86, 'red']], { col: null, bold: 0.16 });
        }
        { const q = E.pt(X(b0 - 0.005, 1.14, 0)); P.dab(g, q[0], q[1], sc * 0.03, sc * 0.04, 0, tin); }
    }
    // a low stand, a wagon or a table with goods on it: rows of small things in the shop's colours
    function stand(E, a, b, o = {}) {
        const x0 = Math.min(a[0], b[0]), x1 = Math.max(a[0], b[0]), z0 = Math.min(a[2], b[2]), z1 = Math.max(a[2], b[2]), h = Math.max(a[1], b[1]), pm = [(x0 + x1) / 2, h, (z0 + z1) / 2], sc = E.sc(pm), cols = o.cols ?? STOCK, rn = P.rng('stand' + x0 + z0);
        if (o.legs) { for (const x of [x0 + 0.04, x1 - 0.04]) for (const z of [z1 - 0.04, z0 + 0.04]) E.line([x, 0, z], [x, h - 0.1, z], E.L(o.skirt ?? T.tin, pm, -0.2), clamp(sc * 0.03, 0.6, 3), { dry: 0 }); E.box([x0, h - (o.tray ?? 0.14), z0], [x1, h, z1], o.skirt ?? T.tin, {}); }
        else E.box([x0, 0, z0], [x1, h, z1], o.skirt ?? T.wood, { brush: sc > 80 });
        const nx = Math.max(1, Math.round((x1 - x0) / (o.pitch ?? 0.16))), nz = Math.max(1, Math.round((z1 - z0) / (o.pitch ?? 0.16)));
        for (let j = nz - 1; j >= 0; j--) for (let i = 0; i < nx; i++) {
            if (rn() < 0.08) continue;
            const cx = lerp(x0, x1, (i + 0.5) / nx), cz = lerp(z0, z1, (j + 0.5) / nz), w = ((x1 - x0) / nx) * 0.42, d = ((z1 - z0) / nz) * 0.42, hh = (o.goods ?? 0.14) * (0.6 + 0.8 * rn()), col = cols[Math.floor(rn() * cols.length)];
            if (o.round) E.ball([cx, h + hh * 0.5, cz], Math.min(w, hh * 0.6), col, {});
            else E.box([cx - w, h, cz - d], [cx + w, h + hh, cz + d], col, {});
        }
    }
    // a paper lantern hung by its ring
    function lantern(E, p, rx, ry, str, o = {}) {
        const { g, S } = E, [x, y] = E.pt(p), sc = E.sc(p), RX = rx * sc, RY = ry * sc, on = o.on, col = o.col ?? T.lantern, face = P.oval(x, y, RX, RY, 16);
        E.line([p[0], p[1] + ry, p[2]], [p[0], p[1] + ry + (o.cord ?? 0.2), p[2]], E.L(T.ink, p, 0), clamp(sc * 0.01, 0.5, 1.5), { dry: 0 });
        if (on) { P.glow(g, x, y, RX * 2.6, RY * 2.2, T.orange, 0.4, 'screen'); grade(g, face, [x, y - RY], [x, y + RY], [S.glowing(mix(col, T.orange, 0.3), p[2], p[0], p[1]), S.glowing(mix(col, T.yellow, 0.5), p[2], p[0], p[1]), S.glowing(col, p[2], p[0], p[1])], { seed: 'lan' + p[2], flat: true }); }
        else poly(g, face, E.L(mul(col, 0.82), p, 0));
        if (RY > 5) for (let b = 1; b < 6; b++) { const v = b / 6, hw = Math.sqrt(1 - (2 * v - 1) ** 2); rule(g, [x - RX * hw, y - RY + 2 * RY * v], [x + RX * hw, y - RY + 2 * RY * v], E.L(T.deep, p, 0), clamp(sc * 0.006, 0.4, 1.1), { alpha: on ? 0.22 : 0.4 }); }
        for (const v of [-1, 1]) poly(g, [[x - RX * 0.5, y + v * RY - RY * 0.09], [x + RX * 0.5, y + v * RY - RY * 0.09], [x + RX * 0.5, y + v * RY + RY * 0.09], [x - RX * 0.5, y + v * RY + RY * 0.09]], E.L(T.deep, p, -0.2));
        if (str && RX > 4) { const n = [...str].length, q = (u, v) => [x - RX + 2 * RX * u, y + RY - 2 * RY * v], ch = Math.min(0.8 / (n * 1.08), 0.5); E.text(q, str, { u: 0.5 - 0.3, v: 0.5 + (n * ch * 1.08) / 2, cw: 0.6, ch, down: true, col: on ? S.glowing(T.navy, p[2], p[0], p[1]) : E.L(T.white, p, 0.2), bold: 0.14, min: 2 }); }
        return face;
    }
    // a bare bulb under an enamel shade on its cord: → the outline of what lights
    function bulb(E, p, o = {}) {
        const { g, S } = E, [x, y] = E.pt(p), sc = E.sc(p), R = 0.05 * sc, on = o.on;
        E.line(p, [p[0], p[1] + (o.cord ?? 0.4), p[2]], E.L(T.ink, p, 0), clamp(sc * 0.008, 0.5, 1.4), { dry: 0 });
        if (on) P.glow(g, x, y + R, R * 7, R * 7, T.lamp, 0.6, 'screen');
        const glass = P.oval(x, y + R * 0.9, R * 0.95, R * 1.15, 10);
        poly(g, glass, on ? S.glowing(T.globeOn, p[2], p[0], p[1]) : E.L(T.globe, p, 0.3));
        const shade = [[x - R * 0.5, y - R * 1.2], [x + R * 0.5, y - R * 1.2], [x + R * 2.4, y + R * 0.3], [x - R * 2.4, y + R * 0.3]];
        poly(g, shade, E.L(o.col ?? T.green, p, on ? 0.2 : -0.1));
        poly(g, [[x - R * 2.4, y + R * 0.3], [x + R * 2.4, y + R * 0.3], [x + R * 2.1, y + R * 0.62], [x - R * 2.1, y + R * 0.62]], on ? S.glowing(T.white, p[2], p[0], p[1]) : E.L(T.white, p, -0.3));
        poly(g, [[x - R * 0.3, y - R * 1.7], [x + R * 0.3, y - R * 1.7], [x + R * 0.5, y - R * 1.2], [x - R * 0.5, y - R * 1.2]], E.L(T.brass, p, 0));
        return [glass, [[x - R * 2.4, y + R * 0.2], [x + R * 2.4, y + R * 0.2], [x + R * 2.1, y + R * 0.7], [x - R * 2.1, y + R * 0.7]]];
    }
    // an awning of striped cloth over a front, from the wall at y0 out to `reach` at y1, its scalloped valance
    function awning(E, F, a0, a1, y0, y1, reach, cols, o = {}) {
        const { g } = E, A = F.A, n = Math.max(2, Math.round((a1 - a0) / (o.stripe ?? 0.34))), pm = A((a0 + a1) / 2, y1, reach), sc = E.sc(pm), drop = o.drop ?? 0.24, under = E.eye[1] < y1;
        const st = E.L(T.tin, pm, -0.3), base = cols[0], other = cols[1] ?? cols[0];
        // seen from under, the cloth is one sheet in its own shade, the second colour only a paler stripe in it
        const shade = (col) => (under ? mix(mix(col, base, 0.45), T.shade, 0.22) : col);
        E.fill([A(a0, y0, 0), A(a1, y0, 0), A(a1, y1, reach), A(a0, y1, reach)], E.L(shade(base), pm, under ? -0.5 : 0.4));
        for (let i = n - 1; i >= 0; i--) {
            if (i % 2 === 0 || cols.length < 2) continue;
            const bm = lerp(a0, a1, (i + 0.5) / n), hw = ((a1 - a0) / n / 2) * (o.thin ?? 1), b0 = bm - hw, b1 = bm + hw, pk = A(bm, y1, reach);
            E.fill([A(b0, y0, 0), A(b1, y0, 0), A(b1, y1, reach), A(b0, y1, reach)], E.L(shade(other), pk, under ? -0.4 : 0.45));
        }
        // its frame: a bar along the wall and one along the edge, the arms between, a stay under each
        if (sc > 26) {
            const w = clamp(sc * 0.02, 0.6, 3.2);
            for (const a of [a0 + 0.04, (a0 + a1) / 2, a1 - 0.04]) { E.line(A(a, y0 - 0.02, 0), A(a, y1 - 0.02, reach), st, w, { dry: 0 }); E.line(A(a, y0 - 0.55, 0), A(a, y1 - 0.03, reach * 0.82), st, w * 0.7, { dry: 0 }); }
            E.line(A(a0, y1 - 0.02, reach), A(a1, y1 - 0.02, reach), st, w, { dry: 0 });
            const r = P.rng('awn' + F.s.id);
            for (let k = 0; k < 7; k++) { const a = lerp(a0, a1, r()), u = r() * 0.6; E.line(A(a, lerp(y0, y1, u), reach * u), A(a, lerp(y0, y1, u + 0.35), reach * (u + 0.35)), E.L(T.tar, pm, -0.4), clamp(sc * 0.03, 0.8, 5), { alpha: 0.16, dry: 0.5 }); }
        }
        // the valance: one band the length of the edge, scalloped at its foot, bound in white
        const vq = (a, v) => A(a, y1 - drop * v, reach), m = n * 2, foot = [];
        for (let i = 0; i <= m; i++) foot.push(vq(lerp(a1, a0, i / m), i % 2 ? 1 : 0.72));
        E.fill([vq(a0, 0), vq(a1, 0), ...foot], E.L(base, A((a0 + a1) / 2, y1 - drop / 2, reach), 0.2));
        if (cols.length > 1) for (let i = n - 1; i >= 0; i--) {
            if (i % 2 === 0) continue;
            const bm = lerp(a0, a1, (i + 0.5) / n), hw = ((a1 - a0) / n / 2) * (o.thin ?? 1), b0 = bm - hw, b1 = bm + hw;
            E.fill([vq(b0, 0), vq(b1, 0), vq(b1, o.thin ? 0.86 : 0.72), vq(bm, 1), vq(b0, o.thin ? 0.86 : 0.72)], E.L(other, A(bm, y1 - drop / 2, reach), 0.3));
        }
        E.line(vq(a0, 0), vq(a1, 0), E.L(T.white, pm, 0.5), clamp(sc * 0.014, 0.6, 2.4), { alpha: 0.85, dry: 0 });
        if (sc > 40) P.stroke(g, foot.map(E.pt), clamp(sc * 0.01, 0.6, 1.8), E.L(T.white, pm, 0.4), { t0: 1, t1: 1, alpha: 0.8 });
        // its near end: the triangle of cloth between the wall and the edge
        E.fill([A(a0, y0, 0), A(a0, y1, reach), A(a0, y1 - drop * 0.72, reach), A(a0, y0 - drop * 0.72, 0)], E.L(base, pm, -0.15));
    }
    // What a television shows at t. The sets are tuned to three channels between them, each
    // cutting at its own pace; every set has its own tint, flicker and rolling bar.
    // mode: 'on' | 'snow' | 'off'. Q: the screen's corners (bottom-left, bottom-right, top-right, top-left)
    const hash = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
    const bil = (Q, u, v) => mid(mid(Q[0], Q[1], u), mid(Q[3], Q[2], u), v);
    const TVC = ['#8fc2e7', '#f2a07c', '#9cd6ad', '#f4e08a', '#d796a4', '#f6f0e6', '#4d77a5'].map(pc);
    function tvPicture(g, Q, i, t, mode = 'on') {
        const quad = (u0, u1, v0, v1) => [bil(Q, u0, v0), bil(Q, u1, v0), bil(Q, u1, v1), bil(Q, u0, v1)], f = Math.floor(t * 12);
        if (mode === 'off') { poly(g, Q, pc('#5e7089')); poly(g, quad(0.1, 0.5, 0.55, 0.9), pc('#8fa0b7'), 0.35); return; }
        if (mode === 'snow') { poly(g, Q, pc('#cdd4df')); for (let k = 0; k < 9; k++) { const v = hash(f * 7 + k + i * 13); poly(g, quad(0, 1, v, Math.min(1, v + 0.04 + 0.1 * hash(f + k))), k % 2 ? pc('#f6f6ff') : pc('#8796ab'), 0.6); } return; }
        const ch = i % 3, shot = Math.floor(t / (2.1 + 0.6 * ch) + 0.37 + ch * 0.41), h = (n) => hash(shot * 17 + ch * 101 + n), fl = 0.93 + 0.07 * hash(f + i * 3), tint = TVC[(i * 3) % TVC.length];
        const C2 = (c) => mul(mix(c, tint, 0.1), fl), pick = (n, m = TVC.length) => TVC[Math.floor(h(n) * m) % TVC.length], wpx = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), hpx = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]);
        const kind = (Math.floor(h(7) * 4) + ch) % 4;
        if (kind === 0) {
            // someone reading the news: the studio's wall, the desk, shoulders and a head, the picture over a shoulder
            const bx = 0.36 + 0.2 * h(4);
            poly(g, Q, C2(pick(1, 3)));
            poly(g, quad(0.6, 0.94, 0.48, 0.88), C2(TVC[5]), 0.95);
            poly(g, quad(0.64, 0.9, 0.52, 0.7), C2(pick(2)), 0.9);
            poly(g, [bil(Q, bx - 0.24, 0.24), bil(Q, bx + 0.24, 0.24), bil(Q, bx + 0.13, 0.5), bil(Q, bx - 0.13, 0.5)], C2(TVC[6]));
            poly(g, P.oval(...bil(Q, bx, 0.64), wpx * 0.1, hpx * 0.16, 10), C2(pc('#f8d8c0')));
            poly(g, P.oval(...bil(Q, bx, 0.73), wpx * 0.115, hpx * 0.1, 10), C2(pc('#435771')));
            poly(g, quad(0, 1, 0, 0.26), C2(pick(3, 5)));
            poly(g, quad(0.08, 0.7, 0.07, 0.16), C2(TVC[5]), 0.9);
        } else if (kind === 1) {
            // a landscape: the sky, the sun, two ranges of hills
            const sx = 0.2 + 0.6 * h(4);
            poly(g, Q, C2(mix(TVC[0], pick(1), 0.3)));
            poly(g, P.oval(...bil(Q, sx, 0.68), wpx * 0.1, hpx * 0.13, 10), C2(TVC[3]));
            poly(g, [bil(Q, 0, 0), bil(Q, 0, 0.4), bil(Q, 0.25, 0.56), bil(Q, 0.5, 0.36), bil(Q, 0.78, 0.5), bil(Q, 1, 0.34), bil(Q, 1, 0)], C2(TVC[6]));
            poly(g, [bil(Q, 0, 0), bil(Q, 0, 0.2), bil(Q, 0.4, 0.3), bil(Q, 1, 0.16), bil(Q, 1, 0)], C2(TVC[2]));
        } else if (kind === 2) {
            // a ball game: the pitch, its lines, the ball on its way across
            const bx = (t * 0.31 + h(4)) % 1;
            poly(g, Q, C2(TVC[2]));
            poly(g, quad(0, 1, 0.72, 1), C2(pick(1)));
            for (const v of [0.72, 0.36]) poly(g, quad(0, 1, v - 0.025, v + 0.025), C2(TVC[5]), 0.9);
            poly(g, quad(0.48, 0.52, 0, 0.72), C2(TVC[5]), 0.9);
            for (let k = 0; k < 4; k++) poly(g, quad(0.12 + 0.2 * k + 0.05 * Math.sin(t * 1.7 + k * 2), 0.17 + 0.2 * k + 0.05 * Math.sin(t * 1.7 + k * 2), 0.3 + 0.2 * hash(k + shot), 0.46 + 0.2 * hash(k + shot)), C2(k % 2 ? TVC[1] : TVC[6]));
            poly(g, P.oval(...bil(Q, bx, 0.3 + 0.3 * Math.abs(Math.sin(t * 2.2))), wpx * 0.04, hpx * 0.05, 8), C2(TVC[5]));
        } else {
            // a programme's card: bars of colour and a band for its name
            for (let k = 0; k < 5; k++) poly(g, quad(k / 5, (k + 1) / 5, 0, 1), C2(TVC[(k + Math.floor(h(1) * 7)) % 7]));
            poly(g, quad(0.1, 0.9, 0.36, 0.64), C2(TVC[5]), 0.95);
            poly(g, quad(0.18, 0.82, 0.46, 0.54), C2(TVC[6]), 0.9);
        }
        const v = 1 - ((t * 0.55 + i * 0.13) % 1);
        poly(g, quad(0, 1, Math.max(0, v - 0.12), v), '#ffffff', 0.14);                                                 // the bar that rolls down a filmed set
    }

    // ------------------------------------------------------------------ what each shop is
    // DRESS[kind]: front (how its front is painted), the inside seen through it (wall, floor,
    // tubes, far(R, E): what is on the side wall at its far end, in(R, E): what stands inside),
    // out(E, s): what stands before it, each thing put at its own depth; upper: the windows
    // above; old: a name once painted on the wall; ac, vent: where (false: none).
    const inLit = (S) => (c2, p, k) => S.inside(c2, p[2], k, p[0], p[1]);
    const tiles = (E, q, lit, n = 9) => { for (let k = 1; k < n; k++) rule(E.g, q(0, k / n), q(1, k / n), lit(T.glass, -0.1), 0.8, { alpha: 0.4 }); };
    const strip = (E, q, pm, str, lit, col = 'red') => { poly(E.g, rect(q, 0, 1, 0, 1), lit(T.paper, pm, 0.4)); const n = [...str].length; E.text(q, str, { u: 0.14, v: 0.96, cw: 0.72, ch: 0.92 / (n * 1.08), down: true, col: lit(T[col], pm, -0.25), bold: 0.17, min: 2 }); };
    const DRESS = {};
    // the greengrocer: crates in three steps under an awning, prices on cards, bananas and the scale hung from the frame
    DRESS.grocer = {
        front: openFront, wall: T.cream, floor: T.card, upper: ['futon', 'sash'], old: 'ヤオヤ', vent: false, tubes: [3.0],
        far(R, E) {
            shelves(E, R.sub(0.04, 2.8, 0.06, 1.72), { u0: 0, u1: 1, v0: 0, v1: 1, n: 4, kind: 'box', cols: [T.card, T.card, T.cream, T.orange, T.green], lit: R.I, seed: 'grocer', pitch: 15 });
            const lit = (c2, p, k) => R.I(c2, k);
            ['リンゴ', 'ミカン', 'ハクサイ'].forEach((str, i) => strip(E, R.sub(0.1 + i * 0.3, 0.3 + i * 0.3, 1.86, 2.58), R.A(R.af, 2.2, -0.5), str, lit));
        },
        // (looking across: the back wall, boxes of the day's stock on the shelves and the names hung over them)
        back(R, E) {
            shelves(E, R.bq, { u0: 0.02, u1: 0.98, v0: 0.04, v1: 0.64, n: 3, kind: 'box', cols: [T.card, T.card, T.cream, T.orange, T.green, T.red], lit: R.I, seed: 'grocer/back', pitch: 11, max: 40 });
            const lit = (c2, p, k) => R.I(c2, k);
            ['リンゴ', 'ミカン', 'ハクサイ', 'ダイコン', 'ネギ', 'イモ'].forEach((str, i) => strip(E, (u, v) => R.bq(lerp(0.06 + i * 0.155, 0.12 + i * 0.155, u), lerp(0.68, 0.95, v)), R.A(R.af / 2, 2.2, -R.dep), str, lit));
        },
        out(E, s) {
            const F = frameOf(E, s), A = F.A, { g, S } = E;
            E.put(s.z1 - 0.001, () => awning(E, F, 0.2, F.len - 0.1, 2.68, 2.36, 1.15, [T.green, T.white]));
            const a0 = 2.2, W0 = 0.5625, tiers = [[0.12, 0.52, 0.95], [0.52, 0.92, 0.72], [0.92, 1.3, 0.5]];
            const goods = [
                [['ball', 0.105, [T.leaf, mix(T.leaf, T.cream, 0.35)], { rib: mix(T.cream, T.leaf, 0.25), shine: false }], ['long', T.white, T.leaf, 5, 0.075], ['long', T.cream, T.leafDark, 8, 0.035], ['ball', 0.05, [T.orange]]],                           // cabbages, radishes, leeks, persimmons
                [['ball', 0.048, [T.red, mix(T.red, T.yellow, 0.3)]], ['ball', 0.04, [T.orange, mix(T.orange, T.yellow, 0.3)]], ['ball', 0.042, [T.red]], ['long', T.violet, T.leafDark, 6, 0.06]],       // apples, mandarins, tomatoes, aubergines
                [['pile'], ['ball', 0.046, [mix(T.card, T.yellow, 0.3)]], ['long', T.orange, T.leaf, 8, 0.04], ['long', T.leaf, T.leafDark, 8, 0.04]],                                                     // mandarins by the heap, potatoes, carrots, cucumbers
            ];
            E.put(s.z0 + a0, () => {
                // at its near end, the board with the day's bargain: it stands on the paving and leans back
                // against the end of the crates (its foot on the ground, the shade under it and in the wedge
                // behind it say so), in the plane of the stall's end
                const bx = A(a0, 0, 0.94)[0], bz = s.z0 + a0 - 0.15, bw = 0.62, bh = 0.44, bl = 0.13, xr = bx + bw / 2, xl = bx - bw / 2, pb = [bx, 0, bz];
                const board = () => {
                    E.fill([[xl - 0.03, 0.003, bz - 0.07], [xr + 0.05, 0.003, bz - 0.07], [xr + 0.05, 0.003, bz + bl + 0.02], [xl - 0.03, 0.003, bz + bl + 0.02]], E.L(T.deep, pb, -0.6), 0.3);
                    E.fill([[xr, 0, bz], [xr, 0, bz + bl + 0.02], [xr, bh, bz + bl]], E.L(T.deep, pb, -0.7), 0.8);
                    card(E, pb, bw, bh, [['ミカン', 0.4, 'red'], ['一山 300円', 0.3, 'navy']], { col: T.yellow, rim: T.red, lean: bl });
                    E.line([xl, 0, bz], [xr, 0, bz], E.L(T.deep, pb, -0.8), E.wd(pb, 0.016, 0.7, 4), { dry: 0 });
                };
                // (from further along the avenue the board is behind the stall: it goes first)
                const behind = E.eye[2] > bz + bl;
                if (behind) board();
                // the crates the farthest first: looking down the avenue, step by step from the far end,
                // each step from the wall out; looking across, as the camera has them
                const cells = [];
                for (let k = 3; k >= 0; k--) tiers.forEach((t, ti) => cells.push([k, ti]));
                for (const [k, ti] of E.far(cells, ([k, ti]) => A(a0 + k * W0 + 0.26, tiers[ti][2] / 2, (tiers[ti][0] + tiers[ti][1]) / 2))) {
                    // (at dawn some are not out yet: S.stall says which are)
                    if (S.stall && !S.stall(k, ti)) continue;
                    const [d0, d1, top] = tiers[ti];
                    const b0 = a0 + k * W0, b1 = b0 + 0.52, gd = goods[ti][k], P0 = A(b0, 0, d0), P1 = A(b1, top, d1), x0 = Math.min(P0[0], P1[0]) + 0.03, x1 = Math.max(P0[0], P1[0]) - 0.03, z0 = P0[2] + 0.03, z1 = P1[2] - 0.03;
                    const base = top - 0.22, ns = Math.max(1, Math.round(base / 0.3));
                    for (let j = 0; j < ns; j++) { const m = (k + j + ti) % 3; crate(E, A(b0 + 0.01 * ((j + k) % 2), (base * j) / ns, d0), A(b1, (base * (j + 1)) / ns - 0.012, d1), ti === 2 ? [T.crate, T.plastic, T.red][m] : [T.wood, T.card, T.woodDark][m], ti === 2 ? 'plastic' : m === 1 ? 'card' : 'wood', { mark: [T.green, T.orange, T.blue][(k + j) % 3] }); }
                    crate(E, A(b0, top - 0.22, d0), A(b1, top, d1), ti === 1 ? T.card : T.wood, ti === 1 ? 'card' : 'wood', { mark: ti === 1 ? [T.green, T.red, T.orange, T.blue][k] : null });
                    E.fill([[x0, top - 0.01, z0], [x1, top - 0.01, z0], [x1, top - 0.01, z1], [x0, top - 0.01, z1]], E.L(T.woodDark, [x0, top, z0], -0.5), 0.7);
                    // its price. The crates behind carry it on a card on a stick, in the same plane as the
                    // tags of the front crates (along the stall, facing the aisle: one family of lines to one
                    // vanishing point) and in line with them. Stick and card stand at the crate's back rim and
                    // are painted before the goods, which are all in front of them: nothing crosses the goods.
                    const price = ['100', '150', '80', '200', '300', '120'][(ti * 2 + k) % 6];
                    if (ti < 2) {
                        const dc = d0 + 0.035, yc = top + (gd[0] === 'ball' ? 2.9 * gd[1] + 0.02 : 0.13), foot = A(b0 + 0.26, top - 0.04, dc), head = A(b0 + 0.26, yc, dc);
                        E.line(foot, head, E.L(T.woodDark, head, -0.1), E.wd(head, 0.022, 0.7, 4), { dry: 0 });
                        sheet(E, F.wq(b0 + 0.1, b0 + 0.42, yc, yc + 0.17, dc), head, 0.5, [[price + '円', 0.7, 'red']], { rim: T.red });
                    }
                    if (gd[0] === 'ball') heap(E, x0, x1, z0, z1, top - 0.04, gd[1], gd[2], { seed: 'g' + ti + k, pile: 0.7, ...(gd[3] ?? {}) });
                    else if (gd[0] === 'long') lying(E, x0 + 0.02, x1 - 0.02, z0, z1, top + 0.02, gd[3], gd[1], gd[2], { w: gd[4], seed: 'g' + ti + k });
                    else for (const zc of [lerp(z0, z1, 0.72), lerp(z0, z1, 0.26)]) {   // flat baskets, a heap of mandarins on each
                        const p0 = [(x0 + x1) / 2, top + 0.01, zc];
                        poly(g, E.ring(p0, [1, 0, 0], [0, 0, 1], 0.15, 14).map(E.pt), E.L(T.card, p0, 0.3));
                        poly(g, E.ring(p0, [1, 0, 0], [0, 0, 1], 0.115, 14).map(E.pt), E.L(T.wood, p0, 0));
                        for (const [dx, dz, dy] of [[-0.05, 0.04, 0], [0.05, 0.04, 0], [-0.08, -0.03, 0], [0.08, -0.03, 0], [0, -0.045, 0], [0, 0.005, 0.065]]) E.ball([p0[0] + dx, top + 0.05 + dy, zc + dz], 0.043, T.orange, {});
                    }
                    crate(E, A(b0, top - 0.22, d0), A(b1, top, d1), ti === 1 ? T.card : T.wood, ti === 1 ? 'card' : 'wood', { mark: ti === 1 ? [T.green, T.red, T.orange, T.blue][k] : null, walls: true });   // the near walls, over the goods' feet
                    if (ti === 2) sheet(E, F.wq(b0 + 0.1, b0 + 0.42, top - 0.2, top - 0.03, d1 + 0.004), A(b0, top, d1), 0.5, [[price, 0.7, 'red']], {});   // the front crates carry a tag
                }
                if (!behind) board();
            }, 0, [[Math.min(A(0, 0, 0.05)[0], A(0, 0, 1.45)[0]), 0, s.z0 + a0 - 0.4], [Math.max(A(0, 0, 0.05)[0], A(0, 0, 1.45)[0]), 1.6, s.z0 + a0 + 2.3]]);
            // bananas on their hooks, the scale with its pan, three bulbs under enamel shades
            for (const [a, d] of [[2.75, 1.02], [3.3, 1.02]]) E.put(s.z0 + a, () => {
                const p = A(a, 2.3, d), [x, y] = E.pt(p), sc = E.sc(p);
                E.line(p, [p[0], 2.42, p[2]], E.L(T.ink, p, 0), clamp(sc * 0.01, 0.5, 1.6), { dry: 0 });
                for (let i = 0; i < 6; i++) { const t = (i - 2.5) / 2.5, pts = [[x + t * sc * 0.03, y + sc * 0.02], [x + t * sc * 0.1, y + sc * 0.15], [x + t * sc * 0.085, y + sc * 0.3]]; P.stroke(g, pts, clamp(sc * 0.045, 1, 12), E.L(mix(T.yellow, i % 2 ? T.leaf : T.orange, 0.14), p, 0.1 + 0.15 * (i % 3)), { t0: 0.5, t1: 0.4, seed: i }); }
                P.dab(g, x, y + sc * 0.01, sc * 0.06, sc * 0.045, 0, E.L(T.woodDark, p, 0));
            });
            E.put(s.z0 + 3.9, () => {
                const p = A(3.9, 1.95, 1.02), [x, y] = E.pt(p), sc = E.sc(p), R = 0.14 * sc, ink = E.L(T.ink, p, 0);
                E.line([p[0], 2.08, p[2]], [p[0], 2.4, p[2]], ink, clamp(sc * 0.012, 0.6, 2), { dry: 0 });
                poly(g, P.oval(x, y, R, R, 18), E.L(T.tin, p, 0.1));
                poly(g, P.oval(x, y, R * 0.82, R * 0.82, 18), E.L(T.paper, p, 0.35));
                for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; rule(g, [x + Math.sin(a) * R * 0.62, y - Math.cos(a) * R * 0.62], [x + Math.sin(a) * R * 0.78, y - Math.cos(a) * R * 0.78], ink, clamp(R * 0.05, 0.5, 1.6), { dry: 0, over: 0 }); }
                rule(g, [x, y], [x + R * 0.5, y - R * 0.4], E.L(T.red, p, 0), clamp(R * 0.07, 0.6, 2), { dry: 0 });
                const py = y + R * 3.1;
                for (const dx of [-1, 0, 1]) rule(g, [x, y + R], [x + dx * R * 0.95, py], ink, clamp(sc * 0.006, 0.5, 1.2), { dry: 0 });
                poly(g, [[x - R * 1.1, py], [x + R * 1.1, py], [x + R * 0.6, py + R * 0.55], [x - R * 0.6, py + R * 0.55]], E.L(T.tin, p, -0.1));
                poly(g, P.oval(x, py, R * 1.1, R * 0.22, 14), E.L(T.tin, p, 0.5));
            });
            E.put(s.z0 + 2.5, () => {
                const polys = [];
                for (const a of [4.3, 3.4, 2.5]) polys.push(...bulb(E, A(a, 2.0, 0.45), { on: S.eve, cord: 0.6 }));
                const pm = A(3.4, 2.0, 0.45);
                S.unit({ id: s.id + '/bulbs', kind: 'bulbs', z: pm[2], polys, c: E.pt(pm), r: 0.5 * E.sc(pm), col: css(T.lamp), shop: s.id });
            });
        },
    };
    // the bookshop: shelves to the ceiling, the week's magazines on a rack along the front, a wagon of old books
    DRESS.books = {
        front: openFront, wall: T.cream, floor: T.wood, upper: ['lit', 'wash'], tubes: [1.2, 2.9],
        far(R, E) {
            shelves(E, R.sub(0.04, 3.3, 0.12, 2.3), { u0: 0, u1: 1, v0: 0, v1: 1, n: 6, kind: 'spine', lit: R.I, seed: 'books', pitch: 4.2, max: 90, board: T.woodDark });
            sheet(E, R.sub(0.15, 1.5, 2.36, 2.64), R.A(R.af, 2.5, -0.8), 0.2, [['ブンコ マンガ', 0.8, 'navy']], { lit: (c2, p, k) => R.I(c2, k) });
        },
        // (looking across: the back wall, spines to the ceiling and the board over them)
        back(R, E) {
            shelves(E, R.bq, { u0: 0.01, u1: 0.99, v0: 0.03, v1: 0.85, n: 7, kind: 'spine', lit: R.I, seed: 'books/back', pitch: 3.4, max: 160, board: T.woodDark });
            sheet(E, (u, v) => R.bq(lerp(0.32, 0.68, u), lerp(0.875, 0.97, v)), R.A(R.af / 2, 2.55, -R.dep), 0.18, [['シンカン ザッシ', 0.8, 'navy']], { lit: (c2, p, k) => R.I(c2, k) });
        },
        in(R, E) {
            const lit = inLit(E.S);
            R.F.box(1.7, 3.5, -1.9, -1.0, 0, 1.3, T.woodDark, { lit, on: (name, q, pts, aisle) => { if (aisle || name === 'front') shelves(E, q, { u0: 0.04, u1: 0.96, v0: 0.06, v1: 0.98, n: 4, kind: 'spine', lit: R.I, seed: 'isl' + name, pitch: 4 }); } });
            R.F.box(3.3, 3.85, -0.8, -0.15, 0, 0.92, T.wood, { lit });
            R.F.box(3.45, 3.75, -0.62, -0.3, 0.92, 1.2, T.tin, { lit });
        },
        out(E, s) {
            const F = frameOf(E, s), A = F.A, { g } = E;
            // a revolving rack of paperbacks
            E.put(s.z0 + 1.0, () => {
                const p = A(1.0, 0, 0.64), sc = E.sc(p);
                E.cyl(p, 0.2, 0.2, 0.05, T.tin, {});
                E.line([p[0], 0.05, p[2]], [p[0], 1.8, p[2]], E.L(T.tin, p, 0.2), clamp(sc * 0.03, 0.8, 4), { dry: 0 });
                if (!E.c.along) {
                    // looking across, the faces of the rack that look at the camera (it has four), the farther first
                    const faces = [[0, -1], [0, 1], [-s.side, 0]].map(([nx, nz]) => ({ n: [nx, 0, nz], t: [-nz, 0, nx] })).filter(({ n }) => (E.eye[0] - p[0]) * n[0] + (E.eye[2] - p[2]) * n[2] > 0);
                    for (const { n, t: t0 } of E.far(faces, ({ n }) => [p[0] + n[0] * 0.12, 1, p[2] + n[2] * 0.12])) {
                        const t = E.pt([p[0] + t0[0], 1, p[2] + t0[2]])[0] > E.pt([p[0] - t0[0], 1, p[2] - t0[2]])[0] ? t0 : [-t0[0], 0, -t0[2]];
                        // (U across the face, v up a pocket: each pocket leans back as the paperbacks in it do)
                        const X = (U, y, v = 0) => [p[0] + n[0] * (0.12 - 0.05 * v) + t[0] * (U - 0.21), y + 0.22 * v, p[2] + n[2] * (0.12 - 0.05 * v) + t[2] * (U - 0.21)];
                        for (let row = 0; row < 5; row++) for (const col of [0, 1]) {
                            const y = 0.5 + row * 0.25, q = (u, v) => E.pt(X(col * 0.215 + 0.195 * u, y, v)), pm = X(col * 0.215, y), cv = STOCK[(row * 3 + col * 5 + 1 + (n[0] ? 4 : n[2] > 0 ? 2 : 0)) % STOCK.length];
                            poly(g, rect(q, 0, 1, 0, 1), E.L(cv, pm, 0.2));
                            poly(g, rect(q, 0.1, 0.9, 0.62, 0.9), E.L(T.paper, pm, 0.3), 0.85);
                            if (sc > 60) { rule(g, q(0.2, 0.76), q(0.8, 0.76), E.L(T.navy, pm, 0), clamp(sc * 0.012, 0.6, 2), { dry: 0.2 }); P.dab(g, ...q(0.5, 0.33), sc * 0.07, sc * 0.08, 0, E.L(STOCK[(row + col * 2 + 4) % STOCK.length], pm, 0.3)); }
                            poly(g, rect(q, -0.03, 1.03, -0.04, 0.12), E.L(T.tin, pm, 0.1), 0.85);
                        }
                    }
                    E.cyl([p[0], 1.78, p[2]], 0.05, 0.05, 0.06, T.red, {});
                    return;
                }
                for (let row = 0; row < 5; row++) for (const col of [0, 1]) {
                    const y = 0.5 + row * 0.25, x = p[0] - 0.21 + col * 0.215, q = (u, v) => E.pt([x + 0.195 * u, y + 0.22 * v, p[2] - 0.12 + 0.05 * v]), pm = [x, y, p[2]], cv = STOCK[(row * 3 + col * 5 + 1) % STOCK.length];
                    poly(g, rect(q, 0, 1, 0, 1), E.L(cv, pm, 0.2));
                    poly(g, rect(q, 0.1, 0.9, 0.62, 0.9), E.L(T.paper, pm, 0.3), 0.85);
                    if (sc > 60) { rule(g, q(0.2, 0.76), q(0.8, 0.76), E.L(T.navy, pm, 0), clamp(sc * 0.012, 0.6, 2), { dry: 0.2 }); P.dab(g, ...q(0.5, 0.33), sc * 0.07, sc * 0.08, 0, E.L(STOCK[(row + col * 2 + 4) % STOCK.length], pm, 0.3)); }
                    poly(g, rect(q, -0.03, 1.03, -0.04, 0.12), E.L(T.tin, pm, 0.1), 0.85);
                }
                E.cyl([p[0], 1.78, p[2]], 0.05, 0.05, 0.06, T.red, {});
            });
            // the rack along the front, in four steps, a cover to each pocket
            E.put(s.z0 + 1.55, () => {
                const b0 = 1.55, b1 = 3.25, n = 8, wd = (b1 - b0) / n;
                // its ends: the one whose outside the camera sees goes over the pockets, the other under them
                const end = (b) => E.fill(F.cross(0.03, 0.56, 0, 0.32, b).concat([A(b, 1.45, 0.14), A(b, 1.45, 0.03)]).filter((_, i) => i !== 3), E.L(T.woodDark, A(b, 0.7, 0.3), -0.1));
                const out0 = E.eye[2] < s.z0 + b0, out1 = E.eye[2] > s.z0 + b1;
                if (!E.c.along) { if (!out0) end(b0); if (!out1) end(b1); }
                F.box(b0, b1, 0.03, 0.56, 0, 0.3, T.woodDark, {});
                for (let tier = 3; tier >= 0; tier--) {
                    const d = 0.52 - tier * 0.13, y = 0.3 + tier * 0.29;
                    F.box(b0, b1, 0.03, d, y - 0.03, y + 0.02, T.wood, {});
                    for (let j = n - 1; j >= 0; j--) {
                        const a = b0 + j * wd + 0.012, q = F.wq(a, a + wd - 0.03, y + 0.02, y + 0.3, d - 0.02), pm = A(a, y + 0.15, d), cv = STOCK[(j * 3 + tier * 5) % STOCK.length], sc = E.sc(pm);
                        poly(g, rect(q, 0, 1, 0, 1), E.L(cv, pm, 0.25));
                        poly(g, rect(q, 0.08, 0.92, 0.66, 0.92), E.L(j % 3 ? T.paper : T.yellow, pm, 0.35), 0.9);
                        if (sc > 70) { const c0 = q(0.5, 0.36); P.dab(g, c0[0], c0[1], sc * 0.05, sc * 0.1, 0, E.L(STOCK[(j + tier * 2 + 3) % STOCK.length], pm, 0.3)); }
                    }
                }
                if (out0) end(b0);
                if (out1 && !E.c.along) end(b1);
            });
            // the wagon of old books, spines up, and its card
            E.put(s.z0 + 2.75, () => {
                const hd = A(3.1, 1.0, 0.71);
                E.line(A(3.1, 0.7, 0.71), hd, E.L(T.woodDark, hd, -0.1), E.wd(hd, 0.022, 0.7, 4), { dry: 0 });
                sheet(E, F.wq(2.86, 3.34, 1.0, 1.32, 0.71), hd, 0.67, [['古本', 0.5, 'navy'], ['100円', 0.36, 'red']], { col: T.yellow });
                stand(E, A(2.75, 0, 0.68), A(3.6, 0.72, 1.2), { legs: true, skirt: T.tin, goods: 0.2, pitch: 0.075, tray: 0.2 });
            });
            // the evening's delivery, still tied, at the far pier
            E.put(s.z0 + 3.78, () => {
                for (const [d0, h, cv] of [[0.34, 0.44, 5], [0.76, 0.27, 1]]) E.box(A(3.8, 0, d0), A(4.1, h, d0 + 0.36), T.paper, { on: (name, q, pts, aisle, pm) => {
                    const sc = E.sc(pm), str = E.L(T.card, pm, -0.2);
                    if (name === 'top') poly(g, rect(q, 0.04, 0.96, 0.04, 0.96), E.L(STOCK[cv], pm, 0.3));
                    else for (let v = 0.08; v < 1; v += 0.09) rule(g, q(0, v), q(1, v), E.L(T.shutter, pm, -0.3), clamp(sc * 0.006, 0.4, 1.2), { alpha: 0.6 });
                    rule(g, q(0.5, 0), q(0.5, 1), str, clamp(sc * 0.012, 0.5, 2), { dry: 0 });
                    if (name === 'top') rule(g, q(0, 0.5), q(1, 0.5), str, clamp(sc * 0.012, 0.5, 2), { dry: 0 });
                } });
            });
        },
    };
    // the coffee shop: a tiled front, a panelled door with a little window, lace in the window, wax dishes in a case
    DRESS.cafe = {
        front: glazedFront, base: T.walls[7], dado: T.brick, doorCol: T.woodDark, door: [0.35, 1.25], win: [1.7, 3.95], sill: 0.95, head: 2.3, wall: T.cream, floor: T.woodDark, frame: T.woodDark, upper: ['sash', 'lit'], mat: T.red, vent: 0.9,
        far(R, E) {
            poly(E.g, rect(R.sub(0, 3.3, 0, 0.95), 0, 1, 0, 1), R.I(T.woodDark, -0.1));
            shelves(E, R.sub(0.3, 2.6, 1.25, 2.05), { u0: 0, u1: 1, v0: 0, v1: 1, n: 2, kind: 'bottle', cols: [T.white, T.brass, T.cream, T.glass], lit: R.I, seed: 'cafe', pitch: 5 });
        },
        // (looking across: the back wall, the counter with its brass rail, the bottles and cups behind it, the menu board)
        back(R, E) {
            const { g } = E, q = R.bq, w = clamp(R.sc * 0.015, 0.6, 2.4);
            shelves(E, (u, v) => q(lerp(0.34, 0.96, u), lerp(0.47, 0.82, v)), { u0: 0, u1: 1, v0: 0, v1: 1, n: 2, kind: 'bottle', cols: [T.white, T.brass, T.cream, T.glass, T.green], lit: R.I, seed: 'cafe/back', pitch: 6, board: T.woodDark });
            const mq = (u, v) => q(lerp(0.05, 0.27, u), lerp(0.5, 0.84, v));
            poly(g, rect(mq, 0, 1, 0, 1), R.I(T.woodDark, -0.1));
            poly(g, rect(mq, 0.07, 0.93, 0.06, 0.94), R.I(mix(T.navy, T.leafDark, 0.4), -0.3));
            E.text(mq, 'メニュー', { u: 0.2, v: 0.88, cw: 0.15, ch: 0.16, col: R.I(T.white, 0.2), bold: 0.12, min: 2 });
            for (let k = 0; k < 4; k++) { rule(g, mq(0.16, 0.6 - k * 0.13), mq(0.6, 0.6 - k * 0.13), R.I(T.white, 0), w * 0.7, { alpha: 0.7, dry: 0.4 }); rule(g, mq(0.7, 0.6 - k * 0.13), mq(0.84, 0.6 - k * 0.13), R.I(T.yellow, 0), w * 0.7, { alpha: 0.7, dry: 0.4 }); }
            poly(g, rect(q, 0, 1, 0, 0.37), R.I(T.woodDark, -0.15));
            for (let k = 1; k < 9; k++) rule(g, q(k / 9, 0.02), q(k / 9, 0.35), R.I(T.woodDark, -0.45), w * 0.6, { alpha: 0.5 });
            poly(g, rect(q, 0, 1, 0.35, 0.39), R.I(T.wood, 0.3));
            rule(g, q(0, 0.3), q(1, 0.3), R.I(T.brass, 0.4), w * 1.4, { dry: 0 });
            for (const u of [0.42, 0.47, 0.71, 0.88]) { const a = q(u, 0.39), b = q(u + 0.025, 0.45); poly(g, [a, [b[0], a[1]], b, [a[0], b[1]]], R.I(T.white, 0.3)); }
        },
        window(E, s, F, W) {
            const { g, S } = E, q = F.wq(W.win[0], W.win[1], W.sill, lerp(W.sill, W.head, 0.5)), lace = S.glowing(mix(T.white, T.inside, 0.3), W.pm[2], W.pm[0], W.pm[1]);
            poly(g, rect(q, 0, 1, 0, 1), lace, 0.84);
            if (W.sc > 40) for (let u = 0.04; u < 1; u += 0.08) { rule(g, q(u, 0), q(u, 1), S.glowing(mix(T.insideDeep, T.white, 0.4), W.pm[2], W.pm[0], W.pm[1]), clamp(W.sc * 0.008, 0.4, 1.4), { alpha: 0.5 }); const p = q(u + 0.04, 0); P.dab(g, p[0], p[1], W.sc * 0.05, W.sc * 0.05, 0, lace); }
            rule(g, q(0, 1), q(1, 1), E.L(T.brass, W.pm, 0.3), clamp(W.sc * 0.012, 0.6, 2), { dry: 0 });
            const lq = F.wq(W.win[0], W.win[1], lerp(W.sill, W.head, 0.6), W.head);
            for (const u of [0.3, 0.72]) { const p = lq(u, 0.3), r = W.sc * 0.11; rule(g, [p[0], p[1] - r * 0.5], lq(u, 1), T.ink, 0.7, { alpha: 0.6 }); poly(g, [[p[0] - r, p[1] + r * 0.5], [p[0] + r, p[1] + r * 0.5], [p[0] + r * 0.4, p[1] - r * 0.5], [p[0] - r * 0.4, p[1] - r * 0.5]], pc('#ffcf8a')); }
        },
        out(E, s) {
            const F = frameOf(E, s), A = F.A, { g, S } = E, lit = inLit(S);
            E.put(s.z1 - 0.001, () => awning(E, F, 1.55, 4.1, 2.62, 2.4, 0.75, [T.brick, T.cream], { stripe: 0.3, drop: 0.18, thin: 0.36 }));
            // the case of wax dishes: three glass shelves lit from above
            E.put(s.z0 + 1.75, () => {
                const b0 = 1.75, b1 = 2.65, d0 = 0.04, d1 = 0.44, pm = A(2.2, 1.3, d1), sc = E.sc(pm);
                F.box(b0, b1, d0, d1, 0, 0.78, T.woodDark, { on: (name, q) => { if (name !== 'top' && sc > 40) for (const [u0, u1] of [[0.08, 0.46], [0.54, 0.92]]) poly(g, rect(q, u0, u1, 0.12, 0.88), E.L(T.woodDark, pm, -0.4), 0.5); } });
                F.box(b0, b1, d0, d1, 0.78, 1.78, T.white, { lit, k: 0.1 });
                const dish = [[T.orange, 'heap'], [T.pink, 'tall'], [T.green, 'tall'], [T.card, 'cup'], [T.yellow, 'heap'], [T.white, 'box']];
                [0.8, 1.13, 1.46].forEach((y, row) => {
                    F.box(b0 + 0.01, b1 - 0.01, d0 + 0.01, d1 - 0.01, y - 0.015, y, T.glass, { lit });
                    for (let j = 2; j >= 0; j--) for (const dd of [0.14, 0.33]) {
                        const p = A(b0 + 0.16 + j * 0.29, y, dd), [col, kind] = dish[(row * 2 + j + (dd > 0.2 ? 3 : 0)) % dish.length];
                        poly(g, E.ring(p, [1, 0, 0], [0, 0, 1], 0.075, 10).map(E.pt), S.inside(T.white, p[2], 0.4, p[0], p[1]));
                        if (kind === 'heap') E.ball([p[0], y + 0.03, p[2]], 0.05, col, { lit, squash: 0.7, shine: false });
                        else if (kind === 'tall') { E.cyl(p, 0.022, 0.04, 0.13, col, { lit, top: T.white }); E.ball([p[0], y + 0.15, p[2]], 0.03, T.white, { lit, shine: false }); }
                        else if (kind === 'cup') E.cyl(p, 0.03, 0.04, 0.06, T.white, { lit, top: T.woodDark });
                        else E.box([p[0] - 0.045, y, p[2] - 0.03], [p[0] + 0.045, y + 0.045, p[2] + 0.03], col, { lit });
                    }
                });
                // the glass, the brass round it, the hood with its tube
                F.box(b0, b1, d0, d1, 0.78, 1.78, null, { on: (name, q, pts) => { if (name === 'top') return; poly(g, [q(0.14, 1), q(0.36, 1), q(0.22, 0), q(0, 0)], E.L(T.white, pm, 0.6), 0.14); for (let i = 0; i < 4; i++) rule(g, pts[i], pts[(i + 1) % 4], E.L(T.brass, pm, 0.2), clamp(sc * 0.014, 0.6, 2.2), { dry: 0 }); } });
                F.box(b0 - 0.02, b1 + 0.02, d0, d1 + 0.02, 1.78, 1.88, T.woodDark, {});
            });
            // the lightbox wheeled out on the paving: a cup, the word
            E.put(s.z0 + 0.72, () => {
                const p0 = A(0.72, 0.12, 0.94), p1 = A(0.94, 1.1, 1.38), pm = A(0.72, 0.6, 1.16), sc = E.sc(pm), polys = [], glow = (c2) => (S.eve ? S.glowing(c2, pm[2], pm[0], pm[1]) : E.L(mix(c2, T.shutter, 0.3), pm, 0));
                E.fill([[p0[0] - 0.05, 0.003, p0[2] - 0.05], [p1[0] + 0.05, 0.003, p0[2] - 0.05], [p1[0] + 0.05, 0.003, p1[2] + 0.2], [p0[0] - 0.05, 0.003, p1[2] + 0.2]], E.L(T.deep, pm, -0.6), 0.2);
                E.box([p0[0] + 0.03, 0, p0[2] + 0.02], [p1[0] - 0.03, 0.12, p1[2] - 0.02], T.steelDark, {});
                E.box(p0, p1, T.woodDark, { on: (name, q, pts, aisle) => {
                    if (name !== 'front' && !aisle) return;
                    const inner = rect(q, 0.07, 0.93, 0.04, 0.96);
                    polys.push(inner);
                    poly(g, inner, glow(T.cream));
                    if (aisle) { poly(g, rect(q, 0.07, 0.93, 0.4, 0.6), glow(T.orange), 0.8); return; }
                    const ink = S.eve ? S.glowing(T.brick, pm[2], pm[0], pm[1]) : E.L(T.brick, pm, 0), [cx, cy] = q(0.5, 0.82), r = sc * 0.085;
                    poly(g, P.oval(cx, cy + r * 0.75, r * 1.5, r * 0.32, 12), ink);                                                       // the saucer
                    poly(g, [[cx - r, cy - r * 0.5], [cx + r, cy - r * 0.5], [cx + r * 0.7, cy + r * 0.7], [cx - r * 0.7, cy + r * 0.7]], ink);   // the cup
                    P.stroke(g, P.oval(cx + r * 1.1, cy, r * 0.45, r * 0.4, 8).concat([[cx + r * 1.55, cy]]), Math.max(0.8, r * 0.22), ink, { t0: 1, t1: 1 });
                    for (const dx of [-0.4, 0.3]) P.stroke(g, [[cx + dx * r, cy - r * 0.8], [cx + (dx + 0.3) * r, cy - r * 1.3], [cx + dx * r, cy - r * 1.8]], Math.max(0.7, r * 0.16), ink, { t0: 0.4, t1: 0.3 });
                    E.text(q, 'コーヒー', { u: 0.27, v: 0.66, cw: 0.46, ch: 0.145, down: true, col: ink, bold: 0.14, min: 2 });
                } });
                S.unit({ id: s.id + '/stand', kind: 'stand', z: pm[2], polys, c: E.pt(pm), r: 0.55 * sc, col: css(T.cream), shop: s.id });
            });
            E.put(s.z0 + 1.45, () => pot(E, A(1.45, 0, 0.27), 0.17, 0.3, T.brick, { r: 0.3, h: 0.5, bloom: [T.pink, T.white] }));
            E.put(s.z0 + 0.14, () => pot(E, A(0.14, 0, 0.3), 0.14, 0.26, T.brick, { r: 0.2, h: 0.75, leaf: T.leafDark }));
        },
    };
    // the fishmonger: boxes of ice on trestles, blue tubs, the paving wet in front
    DRESS.fish = {
        front: openFront, wall: T.cool, floor: T.tin, upper: ['wash', 'sash'], tubes: [1.3, 3.0], vent: false,
        far(R, E) {
            tiles(E, R.sub(0, 3.3, 0, 2.7), R.I);
            const q = R.sub(0.25, 0.75, 1.45, 2.2);
            poly(E.g, rect(q, 0, 1, 0, 1), R.I(T.paper, 0.4));
            poly(E.g, rect(q, 0.06, 0.94, 0.52, 0.95), R.I(T.blue, 0.2));
            for (let k = 0; k < 4; k++) rule(E.g, q(0.1, 0.1 + k * 0.1), q(0.9, 0.1 + k * 0.1), R.I(T.ink, 0), 0.7, { alpha: 0.6 });
        },
        // Inside (what shows when the stall is not out yet, as at dawn): the fridge at the far end,
        // the steel counter with its white board, the scale and the knife, foam boxes stacked by the
        // door, a blue bucket, a hose coiled on its hook.
        in(R, E) {
            const lit = inLit(E.S), g = E.g, len = R.F.len, A = R.A;
            const sub = (q, u0, u1, v0, v1) => (u, v) => q(lerp(u0, u1, u), lerp(v0, v1, v));
            // the fridge: two doors of brushed steel meeting in the middle, their long handles, the grille over them, the market's calendar
            R.F.box(len - 0.9, len - 0.14, -1.7, -0.8, 0, 1.85, T.tin, { lit, on: (name, q, pts, aisle, pm) => {
                if (name === 'top' || name === 'bottom') return;
                const sc = E.sc(pm), w = clamp(sc * 0.012, 0.6, 2.2), ink = lit(mix(T.tin, T.deep, 0.55), pm, -0.4);
                if (!aisle) { for (let k = 0; k < 3; k++) rule(g, q(0.2, 0.12 + k * 0.05), q(0.8, 0.12 + k * 0.05), ink, w * 0.7, { alpha: 0.5, dry: 0 }); return; }
                if (sc > 50) for (let k = 0; k < 9; k++) rule(g, q(0.05 + k * 0.1, 0.05), q(0.07 + k * 0.1, 0.85), lit(T.white, pm, 0.5), w * 0.6, { alpha: 0.16, dry: 0.5, seed: k });
                rule(g, q(0.5, 0.04), q(0.5, 0.87), ink, w, { alpha: 0.75, dry: 0 });
                for (const v of [0.04, 0.87]) rule(g, q(0.02, v), q(0.98, v), ink, w, { alpha: 0.6, dry: 0 });
                for (let k = 0; k < 4; k++) rule(g, q(0.08, 0.9 + k * 0.022), q(0.92, 0.9 + k * 0.022), ink, w * 0.7, { alpha: 0.6, dry: 0 });
                for (const u of [0.44, 0.56]) { rule(g, q(u, 0.4), q(u, 0.68), lit(T.white, pm, 0.6), w * 2.2, { dry: 0 }); rule(g, q(u + 0.012, 0.4), q(u + 0.012, 0.68), ink, w * 0.8, { alpha: 0.6, dry: 0 }); }
                if (sc > 30) sheet(E, sub(q, 0.1, 0.36, 0.5, 0.78), pm, 1.6, [['魚市場', 0.16, 'blue'], ['12', 0.3, 'red']], { lit, k: 0.3 });
                if (sc > 30) for (const [u, col] of [[0.72, T.red], [0.8, T.yellow], [0.68, T.green]]) { const p = q(u, 0.62 - (u - 0.68) * 1.5); P.dab(g, p[0], p[1], sc * 0.018, sc * 0.018, 0, lit(col, pm, 0.1)); }
            } });
            // the counter: steel, two cupboard doors and a kick plate; the white board on it, the knife, the scale
            R.F.box(0.6, 2.4, -1.5, -0.9, 0, 0.85, T.tin, { lit, on: (name, q, pts, aisle, pm) => {
                if (name === 'top' || name === 'bottom') return;
                const sc = E.sc(pm), w = clamp(sc * 0.012, 0.6, 2.2), ink = lit(mix(T.tin, T.deep, 0.55), pm, -0.4);
                poly(g, rect(q, 0, 1, 0, 0.08), lit(T.deep, pm, -0.5), 0.55);
                rule(g, q(0, 0.97), q(1, 0.97), lit(T.white, pm, 0.6), w * 1.4, { alpha: 0.8, dry: 0 });
                if (!aisle) return;
                for (const [u0, u1] of [[0.06, 0.48], [0.52, 0.94]]) { for (const [a, b] of [[q(u0, 0.14), q(u1, 0.14)], [q(u1, 0.14), q(u1, 0.86)], [q(u1, 0.86), q(u0, 0.86)], [q(u0, 0.86), q(u0, 0.14)]]) rule(g, a, b, ink, w * 0.8, { alpha: 0.6, dry: 0 }); rule(g, q(u0 + (u1 - u0) * 0.42, 0.72), q(u0 + (u1 - u0) * 0.58, 0.72), lit(T.white, pm, 0.6), w * 1.6, { dry: 0 }); }
                if (sc > 50) for (let k = 0; k < 7; k++) rule(g, q(0.08 + k * 0.13, 0.16), q(0.09 + k * 0.13, 0.84), lit(T.white, pm, 0.5), w * 0.5, { alpha: 0.14, dry: 0.5, seed: k + 20 });
            } });
            R.F.box(0.75, 1.75, -1.45, -0.98, 0.85, 0.89, T.white, { lit, k: 0.2, on: (name, q, pts, aisle, pm) => {
                if (name !== 'top' || E.sc(pm) < 40) return;
                for (let k = 0; k < 5; k++) rule(g, q(0.1 + k * 0.17, 0.2), q(0.3 + k * 0.15, 0.7), lit(T.glass, pm, -0.1), 0.7, { alpha: 0.35, dry: 0.4, seed: k });
            } });
            {
                const a = A(0.95, 0.895, -1.08), b = A(1.4, 0.895, -1.12), h = A(1.55, 0.9, -1.12), pm = A(1.2, 0.9, -1.1), w = E.wd(pm, 0.018, 0.8, 4);
                E.line(a, b, lit(T.tin, pm, 0.6), w * 1.3, { dry: 0 });
                E.line(b, h, lit(T.woodDark, pm, -0.2), w * 1.6, { dry: 0 });
            }
            R.F.box(1.95, 2.3, -1.4, -1.0, 0.85, 0.99, T.white, { lit, k: 0.1 });
            {
                const p = A(2.12, 1.08, -1.0), [x, y] = E.pt(p), r = 0.075 * E.sc(p);
                R.F.box(2.02, 2.22, -1.3, -1.05, 0.99, 1.16, T.white, { lit, k: 0.1 });
                if (r > 2) { poly(g, P.oval(x, y, r, r, 14), lit(T.paper, p, 0.5)); P.path(g, P.oval(x, y, r, r, 14)); g.lineWidth = Math.max(0.6, r * 0.12); g.strokeStyle = css(lit(T.red, p, 0)); g.stroke(); rule(g, [x, y], [x + r * 0.5, y - r * 0.6], lit(T.ink, p, 0), Math.max(0.6, r * 0.08), { dry: 0 }); }
                R.F.box(1.98, 2.26, -1.38, -1.02, 1.16, 1.18, T.tin, { lit, k: 0.3 });
            }
            // the foam boxes he will fill with ice, stacked inside the door; the bucket; the hose
            for (let k = 0; k < 3; k++) crate(E, A(2.65 + k * 0.01, 0.24 * k, -0.25), A(3.25 + k * 0.01, 0.24 * k + 0.24, -0.75), T.foam, 'foam', { lit, mark: k === 1 ? T.blue : null });
            for (let k = 0; k < 2; k++) crate(E, A(3.35, 0.24 * k, -0.3), A(3.85, 0.24 * k + 0.24, -0.7), T.foam, 'foam', { lit, mark: k ? null : T.red });
            E.cyl(A(0.38, 0, -0.55), 0.15, 0.17, 0.3, T.plastic, { lit, top: T.ice });
            {
                const c0 = A(0.3, 1.55, -3.38), pm = c0, sc = E.sc(pm);
                if (sc > 20) {
                    const ring = (r, k) => Array.from({ length: 15 }, (_, i) => { const t = (i / 14) * Math.PI * 2; return E.pt([c0[0], c0[1] - r + Math.cos(t) * r * 0.9 - 0.02 * k, c0[2] + Math.sin(t) * r * 0.75]); });
                    for (let k = 0; k < 3; k++) P.stroke(g, ring(0.22 - k * 0.015, k), E.wd(pm, 0.022, 0.7, 3), lit(mix(T.green, T.navy, 0.3), pm, -0.1 + 0.15 * k), { t0: 1, t1: 1, seed: k });
                    E.line(A(0.3, 1.55, -3.38), A(0.3, 1.6, -3.38), lit(T.tin, pm, 0), E.wd(pm, 0.03, 0.8, 3), { dry: 0 });
                }
            }
        },
        out(E, s) {
            const F = frameOf(E, s), A = F.A, { g, S } = E;
            E.put(s.z1 - 0.001, () => awning(E, F, 1.45, F.len - 0.1, 2.68, 2.42, 0.95, [T.blue, T.white]));
            // the wet: darker, and shining back the shop's tubes
            E.put(1e3, () => {
                const pts = [A(0.7, 0.002, 0.2), A(4.1, 0.002, 0.2), A(4.3, 0.002, 1.75), A(2.6, 0.002, 2.0), A(0.5, 0.002, 1.7)].map(E.pt), pm = A(2.4, 0, 1.4);
                area(g, pts, E.L(mix(T.paving, T.navy, 0.35), pm, -0.3), { seed: 'av/wet', alpha: 0.55, wob: 1.2, flat: true });
                within(g, pts, () => { for (const a of [1.2, 2.0, 2.9, 3.6]) { const p = E.pt(A(a, 0, 1.5)); P.glow(g, p[0], p[1], 9, 5, T.inside, 0.5, 'screen'); } });
            });
            // a fish crate turned over at the corner of the stall
            E.put(s.z0 + 0.1, () => { E.fill([A(0.05, 0.003, 0.9), A(0.6, 0.003, 0.9), A(0.6, 0.003, 1.4), A(0.05, 0.003, 1.4)], E.L(T.deep, A(0.3, 0, 1.1), -0.6), 0.2); crate(E, A(0.1, 0, 0.95), A(0.55, 0.5, 1.35), T.wood, 'wood'); });
            E.put(s.z0 + 0.62, () => { E.cyl(A(0.72, 0, 0.55), 0.13, 0.17, 0.3, T.plastic, { top: T.ice }); const h = [A(0.9, 0.01, 0.5), A(1.3, 0.01, 1.22), A(2.2, 0.01, 1.34), A(2.9, 0.01, 1.2)].map(E.pt); P.stroke(g, h, clamp(E.sc(A(1.5, 0, 1.4)) * 0.03, 0.8, 3), E.L(T.leaf, A(1.5, 0, 1.4), 0.2), { t0: 1, t1: 1 }); });
            // two trestle tables, boxes of ice on them, each with its catch
            const fishes = [['lie', T.pink, T.red, 3, 0.1], ['lie', T.tin, T.blue, 5, 0.06], ['lie', T.white, T.pink, 4, 0.08], ['slab', T.orange], ['ball', mix(T.violet, T.red, 0.5)], ['lie', T.tin, T.navy, 7, 0.035], ['ball', T.orange], ['lie', T.glass, T.tin, 6, 0.05], ['slab', T.red], ['lie', T.cream, T.card, 5, 0.06]];
            for (const [b0, b1, ti] of [[2.5, 3.9, 1], [0.95, 2.35, 0]]) E.put(s.z0 + b0, () => {
                const pm = A((b0 + b1) / 2, 0.72, 0.7), sc = E.sc(pm), st = E.L(T.woodDark, pm, -0.2), w = clamp(sc * 0.03, 0.7, 3);
                E.fill(F.flat(b0, b1, 0.2, 1.25, 0.003), E.L(T.deep, pm, -0.6), 0.22);
                for (const a of [b1 - 0.1, b0 + 0.1]) { E.line(A(a, 0, 0.3), A(a, 0.68, 1.1), st, w, { dry: 0 }); E.line(A(a, 0, 1.15), A(a, 0.68, 0.35), st, w, { dry: 0 }); }
                crate(E, A(b0 + 0.25, 0, 0.5), A(b0 + 0.75, 0.3, 0.95), T.plastic, 'plastic');
                F.box(b0, b1, 0.24, 1.2, 0.68, 0.72, T.wood, {});
                for (let j = 2; j >= 0; j--) for (const [d0, d1] of [[0.27, 0.7], [0.74, 1.17]]) {
                    const c0 = b0 + 0.03 + j * 0.46, P0 = A(c0, 0.72, d0), P1 = A(c0 + 0.42, 0.88, d1), x0 = Math.min(P0[0], P1[0]) + 0.02, x1 = Math.max(P0[0], P1[0]) - 0.02, z0 = P0[2] + 0.02, z1 = P1[2] - 0.02, f = fishes[(ti * 5 + j * 2 + (d0 > 0.5 ? 1 : 0)) % fishes.length];
                    crate(E, P0, P1, T.foam, 'foam', { mark: j % 2 ? T.blue : null });
                    E.fill([[x0, 0.875, z0], [x1, 0.875, z0], [x1, 0.875, z1], [x0, 0.875, z1]], E.L(T.ice, [x0, 0.88, z0], 0.4));
                    if (sc > 30) {   // the price: a card at the box's back rim, along the stall like every tag here
                        const hd = A(c0 + 0.21, 0.97, d0 + 0.03);
                        E.line(A(c0 + 0.21, 0.86, d0 + 0.03), hd, E.L(T.woodDark, hd, -0.1), E.wd(hd, 0.02, 0.7, 4), { dry: 0 });
                        sheet(E, F.wq(c0 + 0.1, c0 + 0.32, 0.97, 1.08, d0 + 0.03), hd, 0.5, [['80', 0.7, 'red']], {});
                    }
                    if (f[0] === 'lie') lying(E, x0 + 0.02, x1 - 0.02, z0 + 0.02, z1 - 0.02, 0.89, f[3], f[1], f[2], { w: f[4], cut: 0.78, t0: 0.9, t1: 0.2, seed: 'f' + ti + j + d0 });
                    else if (f[0] === 'ball') heap(E, x0 + 0.02, x1 - 0.02, z0 + 0.02, z1 - 0.02, 0.87, 0.05, [f[1]], { seed: 'f' + ti + j, shine: false });
                    else for (let k = 2; k >= 0; k--) E.box([x0 + 0.04, 0.88, lerp(z0, z1, k / 3) + 0.02], [x1 - 0.04, 0.92, lerp(z0, z1, (k + 1) / 3) - 0.02], f[1], { k: 0.2 });
                    crate(E, P0, P1, T.foam, 'foam', { mark: j % 2 ? T.blue : null, walls: true });
                }
            });
            // the scale and three bulbs over the ice
            E.put(s.z0 + 0.9, () => {
                const polys = [];
                for (const a of [3.6, 2.5, 1.4]) polys.push(...bulb(E, A(a, 2.05, 0.7), { on: S.eve, cord: 0.5, col: T.white }));
                const pm = A(2.5, 2.05, 0.7);
                S.unit({ id: s.id + '/bulbs', kind: 'bulbs', z: pm[2], polys, c: E.pt(pm), r: 0.5 * E.sc(pm), col: css(T.lamp), shop: s.id });
                const p = A(2.0, 1.75, 1.0), [x, y] = E.pt(p), R = 0.12 * E.sc(p);
                E.line(p, [p[0], 2.4, p[2]], E.L(T.ink, p, 0), 0.8, { dry: 0 });
                poly(g, P.oval(x, y, R, R, 12), E.L(T.tin, p, 0.1)); poly(g, P.oval(x, y, R * 0.75, R * 0.75, 12), E.L(T.paper, p, 0.35));
                for (const dx of [-1, 1]) rule(g, [x, y + R], [x + dx * R, y + R * 3], E.L(T.ink, p, 0), 0.6, { dry: 0 });
                poly(g, P.oval(x, y + R * 3, R * 1.1, R * 0.3, 10), E.L(T.tin, p, 0.3));
            });
        },
    };
    // the video rental: a glass door (its bell is on the door: sets/videoshop.js), our own posters in the window, the returns slot, the new releases' board
    const POSTERS = [
        (g, q, lit) => { poly(g, rect(q, 0, 1, 0, 1), lit(T.navy)); poly(g, P.oval(...q(0.6, 0.66), Math.abs(q(1, 0)[0] - q(0, 0)[0]) * 0.24, Math.abs(q(0, 1)[1] - q(0, 0)[1]) * 0.17, 12), lit(T.yellow)); poly(g, [q(0, 0.22), q(0.3, 0.4), q(0.55, 0.26), q(1, 0.38), q(1, 0.2), q(0, 0.2)], lit(T.violet)); poly(g, rect(q, 0, 1, 0, 0.2), lit(T.white)); rule(g, q(0.12, 0.1), q(0.88, 0.1), lit(T.navy), 1.2, { dry: 0.2 }); },
        (g, q, lit) => { poly(g, rect(q, 0, 1, 0, 1), lit(T.orange)); poly(g, rect(q, 0, 1, 0.55, 1), lit(T.yellow)); poly(g, [q(0.1, 0.2), q(0.25, 0.62), q(0.36, 0.5), q(0.5, 0.74), q(0.64, 0.5), q(0.75, 0.62), q(0.9, 0.2)], lit(T.deep)); poly(g, rect(q, 0, 1, 0, 0.2), lit(T.red)); rule(g, q(0.12, 0.1), q(0.88, 0.1), lit(T.white), 1.2, { dry: 0.2 }); },
        (g, q, lit) => { poly(g, rect(q, 0, 1, 0, 1), lit(T.pink)); for (const u of [0.36, 0.64]) poly(g, P.oval(...q(u, 0.58), Math.abs(q(1, 0)[0] - q(0, 0)[0]) * 0.15, Math.abs(q(0, 1)[1] - q(0, 0)[1]) * 0.13, 10), lit(u < 0.5 ? T.navy : T.white)); poly(g, rect(q, 0, 1, 0.82, 1), lit(T.white)); rule(g, q(0.12, 0.91), q(0.88, 0.91), lit(T.red), 1.2, { dry: 0.2 }); poly(g, rect(q, 0, 1, 0, 0.3), lit(T.blue)); },
    ];
    DRESS.video = {
        front: glazedFront, base: T.walls[3], dado: T.navy, door: [0.35, 1.45], win: [2.05, 4.5], sill: 0.7, head: 2.5, wall: T.cream, floor: T.shutter, frame: T.tin, upper: ['sash', 'board'], bay: 1.3, ac: 0.4, vent: false, tubes: [1.0, 2.4, 3.8], mat: T.blue,
        far(R, E) {
            shelves(E, R.sub(0.05, 3.3, 0.25, 2.05), { u0: 0, u1: 1, v0: 0, v1: 1, n: 6, kind: 'tape', lit: R.I, seed: 'video', pitch: 4.6, max: 90, board: T.frame });
            sheet(E, R.sub(0.1, 1.14, 2.1, 2.4), R.A(R.af, 2.25, -0.6), 0.29, [['シンサク ビデオ', 0.8, 'red']], { lit: (c2, p, k) => R.I(c2, k), col: T.yellow });
        },
        in(R, E) {
            const lit = inLit(E.S);
            R.F.box(1.8, 3.7, -2.1, -1.4, 0, 1.5, T.frame, { lit, on: (name, q, pts, aisle) => { if (aisle || name === 'front') shelves(E, q, { u0: 0.04, u1: 0.96, v0: 0.05, v1: 0.98, n: 5, kind: 'tape', lit: R.I, seed: 'vr' + name, pitch: 4.4 }); } });
        },
        window(E, s, F, W) {
            const { g, S } = E, lit = (c2) => S.inside(c2, W.pm[2], -0.2, W.pm[0], W.pm[1]);
            [2.2, 2.95, 3.72].forEach((a, i) => { const q = F.wq(a, a + 0.58, 0.95, 1.82, -0.01); POSTERS[i](g, q, lit); for (const [u, v] of [[0.05, 0.97], [0.95, 0.97]]) { const p = q(u, v); P.dab(g, p[0], p[1], W.sc * 0.04, W.sc * 0.03, 0.4, lit(T.paper), { alpha: 0.8 }); } });
            // on the door: the sign that turns; on the pier: what a night costs
            strip(E, F.wq(0.74, 1.06, 1.05, 1.72, -0.005), W.pm, 'オープン', E.L);
            strip(E, F.wq(1.58, 1.94, 1.5, 2.2, 0.004), W.pm, 'レンタル', E.L, 'navy');
            { const c0 = E.pt(F.A(1.76, 2.34, 0.004)); poly(g, P.oval(c0[0], c0[1], W.sc * 0.055, W.sc * 0.085, 12), E.L(T.pink, W.pm, 0.3)); poly(g, P.oval(c0[0], c0[1], W.sc * 0.025, W.sc * 0.04, 8), E.L(T.white, W.pm, 0.5)); }
            // the slot for tapes brought back after hours
            const rq = F.wq(1.55, 1.97, 0.86, 1.34);
            poly(g, rect(rq, 0, 1, 0, 1), E.L(T.tin, W.pm, 0.3));
            poly(g, rect(rq, 0.12, 0.88, 0.3, 0.46), E.L(T.ink, W.pm, -0.4));
            poly(g, rect(rq, 0.12, 0.88, 0.62, 0.9), E.L(T.yellow, W.pm, 0.2));
            rule(g, rq(0.2, 0.76), rq(0.8, 0.76), E.L(T.navy, W.pm, 0), 1, { dry: 0.2 });
        },
        out(E, s) {
            const F = frameOf(E, s), A = F.A, { g } = E;
            // (the bell rides on the door itself: sets/videoshop.js draws it)
            // the new releases' board on the paving
            E.put(s.z0 + 2.9, () => aBoard(E, [A(0, 0, 1.3)[0], 0, s.z0 + 2.9], 0.54, 0.98, [['新発売', 0.22, 'red']], { col: T.white, frame: T.blue, v: 0.97, pic: (q, pm) => POSTERS[0](g, (u, v) => q(0.1 + 0.8 * u, 0.04 + 0.66 * v), (c2) => E.L(c2, pm, 0.2)) }));
            // a wagon of tapes for sale
            E.put(s.z0 + 3.35, () => {
                const hd = A(3.82, 1.08, 0.17);
                E.line(A(3.82, 0.78, 0.17), hd, E.L(T.woodDark, hd, -0.1), E.wd(hd, 0.022, 0.7, 4), { dry: 0 });
                sheet(E, F.wq(3.58, 4.06, 1.08, 1.4, 0.17), hd, 0.67, [['ビデオ', 0.46, 'navy'], ['500円', 0.38, 'red']], { col: T.white, rim: T.red });
                stand(E, A(3.35, 0, 0.14), A(4.3, 0.8, 0.6), { legs: true, skirt: T.blue, goods: 0.2, pitch: 0.085, tray: 0.24 });
            });
        },
    };
    // the electrical shop: a porch set back from the paving, and on its far return a wall of television sets
    DRESS.tv = {
        wall: T.cream, floor: T.tile, upper: ['sash', 'lit'], ac: 0.5, vent: false, tubes: [3.5],
        far(R, E) { shelves(E, R.sub(0.05, 3.3, 0.2, 2.2), { u0: 0, u1: 1, v0: 0, v1: 1, n: 4, kind: 'box', cols: [T.white, T.cream, T.tin, T.blue, T.card], lit: R.I, seed: 'tv', pitch: 9 }); },
        front(E, s, F, D) {
            const { g, c, S } = E, A = F.A, len = F.len, pm = A(len / 2, 1.3, 0), sc = E.sc(pm), r0 = 0.3, r1 = 3.0, dp = 1.0, top = 2.5, zr = s.z0 + r1, I = (c2, k = 0) => S.inside(c2, zr, k), lit = inLit(S);
            E.fill(F.quad(0, len, 0, FASCIA[0]), E.L(T.frame, pm, 0));
            clipAll(g, [F.quad(r0, r1, 0, top).map(E.pt)], () => {
                poly(g, F.quad(r0, r1, 0, top).map(E.pt), I(T.cream, -0.2));
                E.fill(F.flat(r0, r1, 0, -dp, 0), I(T.tile, 0));
                E.fill(F.flat(r0, r1, 0, -dp, top), I(T.paper, 0.2));
                // the porch's back: the glass door, a poster by it; its floor's tiles
                E.fill(F.quad(r0, r1, 0, top, -dp), I(T.cream, 0.1));
                E.fill(F.quad(1.2, 2.2, 0.03, 2.1, -dp), I(T.glass, 0.5), 0.85);
                for (const a of [1.2, 1.7, 2.2]) E.line(A(a, 0.03, -dp), A(a, 2.1, -dp), I(T.tin, 0.3), clamp(sc * 0.02, 0.6, 3), { dry: 0 });
                E.line(A(1.2, 2.1, -dp), A(2.2, 2.1, -dp), I(T.tin, 0.3), clamp(sc * 0.02, 0.6, 3), { dry: 0 });
                for (let a = r0 + 0.3; a < r1; a += 0.3) E.line(A(a, 0, 0), A(a, 0, -dp), I(T.joint, -0.2), 0.7, { alpha: 0.5 });
                P.tube(g, E.pt(A(1.0, top - 0.04, -0.5)), E.pt(A(2.4, top - 0.04, -0.5)), clamp(sc * 0.03, 0.8, 4), { seed: 5 });
                // the return, which faces whoever comes up the avenue: sets stacked two by three, each with its ticket
                const sub = (m0, m1, y0, y1) => { const xa = s.side * (HALF + m0), xb = s.side * (HALF + m1); return faceQ(c, Math.min(xa, xb), Math.max(xa, xb), y0, y1, zr); };
                poly(g, rect(sub(0, dp, 0, top), 0, 1, 0, 1), I(T.frame, 0.1));
                poly(g, rect(sub(0.04, dp - 0.04, 0.4, 2.42), 0, 1, 0, 1), I(T.insideDeep, -0.5));
                // under them a low cabinet: a radio-cassette on it, a carton beside
                poly(g, rect(sub(0.04, dp - 0.04, 0.04, 0.4), 0, 1, 0, 1), I(T.woodDark, 0));
                poly(g, rect(sub(0.1, 0.56, 0.46, 0.74), 0, 1, 0, 1), I(T.tin, 0.1));
                for (const u of [0.2, 0.8]) poly(g, P.oval(...sub(0.1, 0.56, 0.46, 0.74)(u, 0.45), sc * 0.05, sc * 0.05, 8), I(T.ink, -0.3));
                poly(g, rect(sub(0.1, 0.56, 0.46, 0.74), 0.36, 0.64, 0.3, 0.7), I(T.ink, -0.2), 0.7);
                poly(g, rect(sub(0.6, 0.9, 0.42, 0.84), 0, 1, 0, 1), I(T.card, 0.1));
                const cases = [T.woodDark, T.ink, T.tin, T.woodDark, T.ink, T.cream];
                for (let row = 0; row < 3; row++) for (let col = 0; col < 2; col++) {
                    const i = row * 2 + col, m0 = 0.05 + col * 0.445, y0 = 0.9 + row * 0.5, q = sub(m0, m0 + 0.425, y0, y0 + 0.47);
                    poly(g, rect(q, 0, 1, 0.07, 1), I(cases[i], 0.1));
                    for (const u of [0.1, 0.84]) poly(g, rect(q, u, u + 0.07, 0, 0.07), I(T.ink, -0.3));           // its feet
                    const Q = rect(q, 0.07, 0.73, 0.2, 0.92);
                    poly(g, rect(q, 0.045, 0.755, 0.16, 0.96), I(mix(cases[i], T.deep, 0.5), -0.3));              // the tube's surround
                    tvPicture(g, Q, i, 0);
                    S.live({ z: zr, kind: 'tv', id: 'tv' + i, quad: Q, draw: (gg, t, st) => { const mode = typeof st.tv === 'function' ? st.tv(i) : st.tv ?? 'on'; tvPicture(gg, Q, i, t, mode); if (mode !== 'off') P.glow(gg, ...centre(Q), (Q[1][0] - Q[0][0]) * 0.9, (Q[0][1] - Q[3][1]) * 0.9, TVC[(i * 3) % TVC.length], 0.14, 'screen'); } });
                    for (const v of [0.82, 0.66]) { const p = q(0.87, v); P.dab(g, p[0], p[1], sc * 0.035, sc * 0.035, 0, I(v > 0.8 ? T.red : T.tin, 0.3)); }
                    for (const v of [0.5, 0.42, 0.34, 0.26]) rule(g, q(0.8, v), q(0.94, v), I(T.deep, -0.3), 0.7, { alpha: 0.7, dry: 0 });   // the speaker's slots
                    poly(g, rect(q, 0.1, 0.42, 0.08, 0.17), I(T.yellow, 0.3));                                     // its ticket
                }
                poly(g, [sub(0.04, dp - 0.04, 0.4, 2.36)(0.1, 1), sub(0.04, dp - 0.04, 0.4, 2.36)(0.3, 1), sub(0.04, dp - 0.04, 0.4, 2.36)(0.12, 0), sub(0.04, dp - 0.04, 0.4, 2.36)(-0.08, 0)], I(T.white, 0.5), 0.1);
            });
            E.line(A(r0, 0, 0), A(r0, top, 0), E.L(T.tin, pm, 0.3), clamp(sc * 0.02, 0.6, 3), { dry: 0 });
            E.line(A(r0, top, 0), A(r1, top, 0), E.L(T.tin, pm, 0.3), clamp(sc * 0.02, 0.6, 3), { dry: 0 });
            // the rest of the front: a window on the shop
            E.fill(F.quad(r1, len, 0, 0.6), E.L(T.blue, A(3.5, 0.3, 0), -0.1));
            room(E, s, F, [F.quad(r1 + 0.06, len - 0.3, 0.6, top)], D);
            for (const [a, b] of [[A(r1 + 0.06, 0.6, 0), A(len - 0.3, 0.6, 0)], [A(len - 0.3, 0.6, 0), A(len - 0.3, top, 0)], [A(r1 + 0.06, 0.6, 0), A(r1 + 0.06, top, 0)]]) E.line(a, b, E.L(T.tin, pm, 0.3), clamp(sc * 0.02, 0.6, 3), { dry: 0 });
        },
        out(E, s) {
            const F = frameOf(E, s), A = F.A, { g } = E;
            // a fan turned to the avenue, on its stand
            E.put(s.z0 + 2.2, () => {
                const p = A(2.2, 0, 0.48), sc = E.sc(p), c0 = [p[0], 1.05, p[2]], [x, y] = E.pt(c0), R = 0.21 * sc, st = E.L(T.tin, c0, 0.3);
                E.cyl(p, 0.17, 0.15, 0.04, T.cream, {});
                E.line([p[0], 0.04, p[2] + 0.05], [p[0], 0.95, p[2] + 0.05], E.L(T.cream, c0, 0.2), clamp(sc * 0.03, 0.8, 3), { dry: 0 });
                poly(g, P.oval(x, y, R, R, 18), E.L(T.glass, c0, 0.2), 0.5);
                for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.4; poly(g, [[x, y], [x + Math.cos(a) * R * 0.85, y + Math.sin(a) * R * 0.85], [x + Math.cos(a + 0.9) * R * 0.8, y + Math.sin(a + 0.9) * R * 0.8]], E.L(T.blue, c0, 0.3), 0.8); }
                P.stroke(g, P.oval(x, y, R, R, 18).concat([[x + R, y]]), clamp(sc * 0.014, 0.6, 2), st, { t0: 1, t1: 1 });
                if (sc > 40) for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 8; rule(g, [x - Math.cos(a) * R, y - Math.sin(a) * R], [x + Math.cos(a) * R, y + Math.sin(a) * R], st, 0.6, { alpha: 0.6, over: 0 }); }
                poly(g, P.oval(x, y, R * 0.22, R * 0.22, 10), E.L(T.cream, c0, 0.4));
                card(E, [p[0] - 0.2 * Math.sign(p[0]), 0, p[2]], 0.26, 0.16, [['3800', 0.7, 'red']], { col: T.yellow, turn: 1.5708, lean: 0.03 });
            });
        },
    };
    // the butcher: a glass counter of trays along the front, the fryer under its hood, lanterns
    DRESS.butcher = {
        front: openFront, wall: T.cool, floor: T.tile, upper: ['futon', 'lit'], tubes: [1.2, 3.0], vent: 3.6, a0: 0.28,
        far(R, E) {
            tiles(E, R.sub(0, 3.3, 0, 2.7), R.I);
            const q = R.sub(0.06, 1.1, 1.3, 2.0), g = E.g, lit = (c2, p, k) => R.I(c2, k);
            ['ロース', 'ハム', 'コロッケ'].forEach((str, i) => strip(E, R.sub(0.08 + i * 0.3, 0.3 + i * 0.3, 2.06, 2.66), R.A(R.af, 2.3, -0.5), str, lit));
            rule(g, q(0, 1), q(1, 1), R.I(T.tin, 0.3), 1.6, { dry: 0 });
            for (let k = 0; k < 6; k++) { const u = 0.08 + k * 0.16, p = q(u, 0.5), w = Math.abs(q(0.1, 0)[0] - q(0, 0)[0]); rule(g, q(u, 1), p, R.I(T.ink, 0), 0.6, {}); P.dab(g, p[0], p[1] + w * 0.6, w * 0.7, w * 1.6, 0, R.I(k % 2 ? T.brick : T.red, 0.1), { seed: k }); }
        },
        in(R, E) {
            const lit = inLit(E.S), g = E.g;
            // the fryer and its hood at the far end; the counter: steel below, trays behind glass, the scale on top
            R.F.box(3.3, 4.05, -0.7, -0.06, 0, 0.9, T.tin, { lit });
            R.F.box(3.2, 4.1, -0.8, -0.02, 1.75, 2.35, T.tin, { lit, k: -0.1 });
            R.F.box(3.35, 4.0, -0.6, -0.12, 0.9, 0.96, T.woodDark, { lit });
            heap(E, ...(() => { const a = R.A(3.4, 0, -0.55), b = R.A(3.95, 0, -0.15); return [Math.min(a[0], b[0]), Math.max(a[0], b[0]), a[2], b[2]]; })(), 0.95, 0.05, [T.card, mix(T.card, T.orange, 0.4)], { lit, seed: 'croq', shine: false });
            R.F.box(0.45, 3.1, -0.62, -0.04, 0, 0.5, T.tin, { lit });
            R.F.box(0.45, 3.1, -0.62, -0.04, 0.5, 1.05, T.white, { lit, k: 0.2, on: (name, q) => {
                if (name === 'top') return;
                for (const v of [0.12, 0.55]) for (let k = 0; k < 7; k++) { const u = 0.04 + k * 0.137; poly(g, rect(q, u, u + 0.115, v, v + 0.3), R.I(T.tin, 0.3)); poly(g, rect(q, u + 0.012, u + 0.1, v + 0.05, v + 0.27), R.I([T.red, T.pink, T.brick, mix(T.red, T.white, 0.3)][(k + (v > 0.3 ? 2 : 0)) % 4], 0.1)); }
                rule(g, q(0, 1), q(1, 1), R.I(T.tin, 0.5), 1.4, { dry: 0 }); rule(g, q(0, 0), q(1, 0), R.I(T.tin, 0.5), 1.4, { dry: 0 });
            } });
            R.F.box(0.7, 1.05, -0.5, -0.15, 1.05, 1.3, T.white, { lit });
        },
        out(E, s) {
            const F = frameOf(E, s), A = F.A, { S } = E;
            E.put(s.z0 + 0.8, () => {
                const polys = [], pm = A(2.2, 2.3, 0.36);
                for (const a of [3.6, 2.2, 0.8]) polys.push(lantern(E, A(a, 2.3, 0.36), 0.15, 0.2, '肉', { on: S.eve, cord: 0.2 }));
                S.unit({ id: s.id + '/lanterns', kind: 'lanterns', z: pm[2], polys, c: E.pt(pm), r: 0.5 * E.sc(pm), col: css(T.orange), shop: s.id });
            });
            E.put(s.z0 - 0.3, () => aBoard(E, [A(0, 0, 0.55)[0], 0, s.z0 - 0.3], 0.5, 0.85, [['コロッケ', 0.2, 'red'], ['50円', 0.26, 'navy']], { col: T.yellow, frame: T.wood, v: 0.9 }));
            // a bench for those who eat theirs on the spot
            E.put(s.z0 + 2.5, () => { const p0 = A(2.5, 0, 0.62), p1 = A(3.9, 0, 1.02), x0 = Math.min(p0[0], p1[0]), x1 = Math.max(p0[0], p1[0]); for (const z of [p1[2] - 0.08, p0[2] + 0.08]) for (const x of [x0 + 0.04, x1 - 0.04]) E.line([x, 0, z], [x, 0.38, z], E.L(T.woodDark, p0, -0.2), E.wd(p0, 0.05, 0.7, 4), { dry: 0 }); E.box([x0, 0.38, p0[2]], [x1, 0.44, p1[2]], T.wood, {}); E.box([x0 + 0.02, 0.44, p0[2] + 0.02], [x1 - 0.02, 0.48, p1[2] - 0.02], T.blue, {}); });
            E.put(s.z0 + 4.08, () => { for (let k = 0; k < 3; k++) crate(E, A(4.08, k * 0.3, 0.1), A(4.36, k * 0.3 + 0.29, 0.52), k === 1 ? T.red : T.crate, 'plastic'); });
        },
    };
    // The shops further on, at the level their size on screen asks: an open or a glazed front on
    // shelves in the trade's colours, and a few things on the paving that say what the shop is.
    const oStand = (a0, a1, d0, d1, h, o) => (E, s, F) => E.put(s.z0 + a0, () => stand(E, F.A(a0, 0, d0), F.A(a1, h, d1), o));
    const oNobori = (a, d, str, bg, fg) => (E, s, F) => E.put(s.z0 + a, () => nobori(E, F.A(a, 0, d), str, T[bg], T[fg]));
    const oBoard = (a, d, w, h, lines, o) => (E, s, F) => E.put(s.z0 + a, () => aBoard(E, [F.A(0, 0, d)[0], 0, s.z0 + a], w, h, lines, o));
    const oPots = (list, o) => (E, s, F) => list.forEach(([a, d, r, h], i) => E.put(s.z0 + a, () => pot(E, F.A(a, 0, d), r, h, o.pots?.[i % o.pots.length] ?? T.brick, { ...o, bloom: o.blooms?.[i % o.blooms.length] ?? o.bloom })));
    const oCrates = (a, d, n, cols) => (E, s, F) => E.put(s.z0 + a, () => { for (let k = 0; k < n; k++) crate(E, F.A(a, k * 0.3, d), F.A(a + 0.3, k * 0.3 + 0.29, d + 0.42), cols[k % cols.length], 'plastic'); });
    const oBike = (a, d, phi, col, o) => (E, s, F) => E.put(s.z0 + a, () => bicycle(E, F.A(a, 0, d), s.side < 0 ? Math.PI - phi : phi, T[col], o));
    const oNoren = (col, str, fg = 'white') => (E, s, F) => E.put(s.z1 - 0.002, () => {
        const q = F.wq(0.25, 1.4, 1.72, 2.5, 0.05), pm = F.A(0.8, 2.1, 0.05), n = 4;
        for (let k = 0; k < n; k++) poly(E.g, [q(k / n + 0.01, 1), q((k + 1) / n - 0.01, 1), q((k + 1) / n - 0.01, 0.03 * (k % 2)), q(k / n + 0.01, 0.03 * ((k + 1) % 2))], E.L(T[col], pm, 0.2));
        E.text(q, str, { u: 0.08, v: 0.78, cw: 0.88 / E.text.width(str), ch: 0.56, col: E.L(T[fg], pm, 0.3), bold: 0.14, min: 1.6 });
        rule(E.g, q(-0.04, 1), q(1.04, 1), E.L(T.wood, pm, 0.2), 1.2, { dry: 0 });
    });
    const plain = (o) => ({ front: o.glazed ? glazedFront : openFront, wall: T.cream, floor: T.card, ...o,
        far: o.far ?? ((R, E) => shelves(E, R.sub(0.05, 3.2, 0.15, 2.2), { u0: 0, u1: 1, v0: 0, v1: 1, n: o.rows ?? 5, kind: o.stock ?? 'box', cols: o.cols, lit: R.I, seed: o.seed, pitch: 4.5 })),
        out: (E, s) => { const F = frameOf(E, s); for (const fn of o.outs ?? []) fn(E, s, F); } });
    const pastel = [T.white, T.pink, T.blue, T.green, T.yellow];
    Object.assign(DRESS, {
        // (last: the inside of its open section on its last evening, the shelves half cleared and the stock boxed up)
        closed: plain({ notice: 'ヘイテン', old: 'ブング', upper: ['board', 'sash'], ac: false, vent: false, outs: [],
            last: { seed: 'stationer', stock: 'box', rows: 4, cols: [T.white, T.blue, T.pink, T.yellow, T.card, T.green], wall: T.cream, floor: T.card, tubes: [1.35], dep: 3.0,
                in: (R, E) => {
                    const F = R.F, col = [T.card, mix(T.card, T.wood, 0.4), T.card], lit = { lit: (c2, p, k) => R.I(c2, k) };
                    [[0.45, 1.0, -0.95, -0.5, 0, 0.42], [0.5, 0.95, -0.9, -0.55, 0.42, 0.78], [1.2, 1.75, -1.6, -1.1, 0, 0.5], [1.85, 2.3, -0.7, -0.3, 0, 0.36]].forEach(([a0, a1, d0, d1, y0, y1], i) => F.box(a0, a1, d0, d1, y0, y1, col[i % 3], lit));
                    // the glass counter with what is left in it, the till on it
                    F.box(0.4, 2.3, -2.55, -2.1, 0, 0.9, T.glass, lit);
                    F.box(1.6, 1.95, -2.5, -2.2, 0.9, 1.08, T.tin, lit);
                } } }),
        drugs: plain({ glazed: true, seed: 'drugs', cols: pastel, dado: T.white, base: T.white, upper: ['sash', 'wash'], outs: [oStand(1.5, 2.6, 0.12, 0.7, 0.62, { cols: pastel, goods: 0.26, pitch: 0.2, skirt: T.white }), oStand(2.9, 3.9, 0.12, 0.6, 0.8, { legs: true, cols: [T.blue, T.white, T.orange], goods: 0.22, pitch: 0.13, skirt: T.pink }), oNobori(1.0, 0.95, 'セール', 'red', 'white')] }),
        toys: plain({ seed: 'toys', outs: [oStand(0.5, 1.7, 0.15, 0.85, 0.5, { round: true, goods: 0.3, pitch: 0.24, skirt: T.yellow, cols: [T.red, T.blue, T.yellow, T.green, T.pink] }), (E, s, F) => E.put(s.z0 + 2.2, () => { for (const a of [2.7, 2.2]) { F.box(a, a + 0.42, 0.1, 0.5, 0, 0.75, T.red, {}); E.ball(F.A(a + 0.21, 0.98, 0.3), 0.2, T.glass, {}); E.ball(F.A(a + 0.21, 0.94, 0.3), 0.13, [T.yellow, T.blue][a > 2.5 ? 0 : 1], { shine: false }); } }), oNobori(3.5, 0.9, 'オモチャ', 'yellow', 'red')] }),
        barber: plain({ glazed: true, seed: 'barber', cols: [T.white, T.blue, T.tin], rows: 2, dado: T.blue, upper: ['sash', 'lit'], outs: [(E, s, F) => E.put(s.z0 + 1.5, () => {
            // the pole: turning when the shop is open
            const p = F.A(1.5, 1.25, 0.2), [x, y] = E.pt(p), sc = E.sc(p), w = 0.085 * sc, h = 0.62 * sc, { g, S } = E, body = [[x - w, y], [x + w, y], [x + w, y - h], [x - w, y - h]];
            E.line(F.A(1.5, 1.4, 0), p, E.L(T.tin, p, 0), 1, { dry: 0 });
            const stripes = (gg, t, on) => { poly(gg, body, on ? S.glowing(T.white, p[2], p[0], p[1]) : E.L(T.white, p, 0.1)); gg.save(); P.path(gg, body); gg.clip(); for (let k = -2; k < 8; k++) { const yy = y - ((k + (t * 0.8) % 1) * h) / 3; poly(gg, [[x - w, yy], [x + w, yy - h * 0.2], [x + w, yy - h * 0.2 - h / 7], [x - w, yy - h / 7]], k % 2 ? T.red : T.blue, on ? 1 : 0.6); } gg.restore(); };
            stripes(g, 0, S.eve);
            for (const yy of [y + w * 0.5, y - h - w * 0.5]) poly(g, P.oval(x, yy, w * 1.25, w * 0.7, 10), E.L(T.tin, p, 0.3));
            S.unit({ id: s.id + '/pole', kind: 'pole', z: p[2], polys: [body], c: [x, y - h / 2], r: 0.3 * sc, col: css(T.white), shop: s.id });
            S.live({ z: p[2], kind: 'pole', draw: (gg, t, st) => { if (st.on(s.id + '/pole') > 0.5) stripes(gg, t, true); } });
        }), oPots([[0.2, 0.3, 0.14, 0.28]], { r: 0.25, h: 0.6 })] }),
        cleaner: plain({ ac: false }),
        tea: plain({ seed: 'tea', cols: [T.leafDark, T.leaf, T.woodDark, T.brass, T.red], stock: 'bottle', outs: [oStand(0.5, 2.0, 0.12, 0.7, 0.7, { cols: [T.leafDark, T.brass, T.red], goods: 0.2, pitch: 0.18, skirt: T.woodDark }), oStand(2.4, 3.9, 0.3, 0.75, 0.42, { cols: [T.red], goods: 0.03, pitch: 0.6, skirt: T.red }), oNobori(2.2, 1.0, '茶', 'green', 'white')] }),
        flowers: plain({ seed: 'flowers', cols: [T.pink, T.red, T.yellow, T.white, T.leaf], outs: [oPots([[0.5, 0.3, 0.16, 0.34], [1.1, 0.7, 0.16, 0.34], [1.8, 0.35, 0.16, 0.34], [2.5, 0.8, 0.16, 0.34], [3.2, 0.4, 0.16, 0.34], [3.7, 0.9, 0.16, 0.34]], { r: 0.3, h: 0.6, pots: [T.tin, T.plastic], blooms: [[T.pink, T.white], [T.yellow, T.orange], [T.red, T.pink], [T.white, T.violet]] })] }),
        bakery: plain({ glazed: true, seed: 'bakery', cols: [T.card, T.wood, T.orange, T.cream], dado: T.wood, outs: [oBoard(1.0, 0.8, 0.5, 0.85, [['パン', 0.3, 'navy']], { col: T.cream })] }),
        liquor: plain({ seed: 'liquor', stock: 'bottle', cols: [T.leafDark, T.woodDark, T.brass, T.navy, T.white], outs: [oCrates(0.4, 0.15, 3, [T.crate, T.red]), oCrates(0.8, 0.15, 2, [T.crate]), oCrates(3.4, 0.15, 3, [T.red, T.crate]), oNobori(2.2, 0.9, '酒', 'navy', 'yellow')] }),
        soba: plain({ glazed: true, seed: 'soba', doorCol: T.woodDark, base: T.cream, dado: T.woodDark, frame: T.woodDark, outs: [oNoren('navy', 'ソバ')] }),
        camera: plain({ glazed: true, seed: 'camera', cols: [T.yellow, T.ink, T.tin, T.red], dado: T.tin, upper: ['sash', 'sash'], outs: [oBoard(0.8, 0.85, 0.5, 0.9, [['カメラ', 0.24, 'navy'], ['プリント', 0.2, 'red']], { col: T.yellow }), oStand(2.2, 3.4, 0.12, 0.55, 0.85, { legs: true, cols: [T.yellow, T.green, T.red], goods: 0.14, pitch: 0.1, skirt: T.tin })] }),
        game: plain({ glazed: true, seed: 'game', cols: STOCK, dado: T.violet, base: T.shutter, upper: ['lit', 'board'], outs: [oBike(1.1, 1.2, 0.6, 'red', { r: 0.25, basket: false }), oBike(1.7, 1.2, 0.6, 'blue', { r: 0.25, basket: false }), oNobori(3.6, 0.9, 'ゲーム', 'violet', 'yellow')] }),
        clock: plain({ glazed: true, seed: 'clock', cols: [T.brass, T.white, T.tin], dado: T.woodDark, outs: [oPots([[0.2, 0.3, 0.15, 0.3], [4.2, 0.3, 0.15, 0.3]], { r: 0.26, h: 0.5 })] }),
        shoes: plain({ ac: false }),
        records: plain({ glazed: true, seed: 'records', cols: STOCK, dado: T.navy, outs: [oStand(1.6, 3.2, 0.12, 0.6, 0.75, { legs: true, goods: 0.3, pitch: 0.06, skirt: T.wood })] }),
        ramen: plain({ glazed: true, seed: 'ramen', doorCol: T.red, base: T.cream, dado: T.red, outs: [oNoren('red', 'ラーメン'), oCrates(3.6, 0.15, 3, [T.crate, T.red])] }),
        snack: plain({ glazed: true, seed: 'snack', doorCol: T.violet, base: T.deep, dado: T.violet, outs: [] }),
        yakitori: plain({ glazed: true, seed: 'yakitori', doorCol: T.woodDark, base: T.wood, dado: T.woodDark, outs: [oNoren('navy', 'ヤキトリ'), oCrates(3.4, 0.15, 2, [T.crate])] }),
        sushi: plain({ glazed: true, seed: 'sushi', doorCol: T.wood, base: T.white, dado: T.wood, outs: [oNoren('white', 'スシ', 'navy')] }),
    });

    // ------------------------------------------------------------------ what stands on the paving that is no shop's
    // The drinks machine against the shuttered shop by the mouth, its front to the paving; a
    // bicycle left by the column beyond it; the butcher's delivery scooter along his front.
    function furniture(E) {
        const { g, S } = E;
        E.put([3.2, 1, 5.6], () => {
            const x0 = 2.9, x1 = 3.56, z0 = 5.6, z1 = 6.5, pm = [x0, 0.95, 6.05], sc = E.sc(pm), polys = [];
            // (lit in the evening, and all night: at night it is the light it gives, in both paintings)
            const glow = (c2, k = 0) => (S.eve || S.hour === 'night' ? S.glowing(k < 0 ? mix(c2, T.deep, -k) : c2, 6) : E.L(mix(c2, T.shutter, 0.35), pm, -0.15 + k));
            E.fill([[x0 - 0.35, 0.003, z0], [x1, 0.003, z0], [x1, 0.003, z1 + 0.3], [x0 - 0.35, 0.003, z1 + 0.3]], E.L(T.deep, pm, -0.6), 0.2);
            E.box([x0, 0, z0], [x1, 1.83, z1], T.white, { k: 0, on: (name, q, pts, aisle) => {
                const R = (u0, u1, v0, v1, col, a) => poly(g, rect(q, u0, u1, v0, v1), col, a);
                if (name === 'front') { R(0, 1, 0, 0.4, E.L(T.plastic, pm, -0.2)); R(0, 1, 0.38, 0.4, E.L(T.red, pm, 0)); R(0, 1, 0.9, 1, E.L(T.plastic, pm, -0.1)); }
                if (!aisle) return;
                // its front (u from its far end): the maker's blue below, the flap the tins fall behind, the coins' panel
                R(0, 1, 0, 0.4, E.L(mix(T.plastic, T.white, 0.12), pm, 0));
                R(0, 1, 0, 0.05, E.L(T.plastic, pm, -0.5));
                R(0, 1, 0.385, 0.402, E.L(T.red, pm, 0.1));
                R(0.13, 0.87, 0.075, 0.19, E.L(T.ink, pm, -0.5));
                R(0.15, 0.85, 0.082, 0.165, E.L(mix(T.tin, T.plastic, 0.35), pm, 0.25), 0.8);
                rule(g, q(0.15, 0.165), q(0.85, 0.165), E.L(T.white, pm, 0.5), clamp(sc * 0.008, 0.5, 1.6), { alpha: 0.7, dry: 0 });
                R(0.6, 0.92, 0.225, 0.365, E.L(T.tin, pm, 0.3));
                R(0.68, 0.715, 0.295, 0.35, E.L(T.ink, pm, -0.5));
                R(0.76, 0.88, 0.315, 0.335, E.L(T.ink, pm, -0.4));
                R(0.64, 0.88, 0.238, 0.272, E.L(T.ink, pm, -0.3), 0.8);
                { const b = q(0.697, 0.275); P.dab(g, b[0], b[1], sc * 0.018, sc * 0.018, 0, E.L(T.red, pm, 0.2)); }
                sheet(E, (u, v) => q(0.1 + 0.4 * u, 0.25 + 0.1 * v), pm, 0.5, [['100円', 0.8, 'red']], { col: T.yellow, k: 0.3 });
                // the window: three shelves of tins, under each its price and its button
                const win = rect(q, 0.05, 0.95, 0.42, 0.875);
                polys.push(win);
                poly(g, win, glow(T.white));
                for (let row = 0; row < 3; row++) {
                    const v0 = 0.44 + row * 0.146;
                    R(0.05, 0.95, v0 - 0.012, v0 + 0.002, glow(T.tin, -0.25));
                    for (let i = 0; i < 6; i++) {
                        const u = 0.085 + i * 0.142, col = STOCK[(row * 4 + i * 3 + 1) % STOCK.length];
                        R(u, u + 0.1, v0 + 0.036, v0 + 0.128, glow(col));
                        R(u, u + 0.1, v0 + 0.062, v0 + 0.09, glow(mix(col, T.white, 0.72)), 0.92);
                        R(u + 0.072, u + 0.1, v0 + 0.036, v0 + 0.128, glow(col, -0.5), 0.3);
                        R(u + 0.004, u + 0.096, v0 + 0.122, v0 + 0.131, glow(T.tin, 0.1));
                        R(u, u + 0.1, v0 + 0.006, v0 + 0.03, glow(T.paper));
                        R(u + 0.062, u + 0.092, v0 + 0.01, v0 + 0.026, glow((row + i) % 4 ? T.blue : T.red));
                        rule(g, q(u + 0.012, v0 + 0.018), q(u + 0.05, v0 + 0.018), glow(T.navy, 0), clamp(sc * 0.006, 0.4, 1.2), { alpha: 0.7, dry: 0 });
                    }
                }
                poly(g, [q(0.52, 0.875), q(0.66, 0.875), q(0.42, 0.42), q(0.28, 0.42)], '#ffffff', 0.1);
                for (const [a, b] of [[q(0.05, 0.42), q(0.95, 0.42)], [q(0.95, 0.42), q(0.95, 0.875)], [q(0.95, 0.875), q(0.05, 0.875)], [q(0.05, 0.875), q(0.05, 0.42)]]) rule(g, a, b, E.L(T.tin, pm, 0.2), clamp(sc * 0.012, 0.6, 2.2), { dry: 0 });
                // the header, lit from behind, with what it sells
                const head = rect(q, 0.05, 0.95, 0.895, 0.985);
                polys.push(head);
                poly(g, head, glow(T.blue));
                E.text(q, 'ドリンク', { u: 0.19, v: 0.978, cw: 0.15, ch: 0.076, col: glow(T.white, 0.3), bold: 0.15, min: 2 });
                // what years on a street do to it: scuffs along the foot, a sticker half peeled
                for (let k = 0; k < 5; k++) rule(g, q(0.1 + k * 0.17, 0.012 + 0.02 * (k % 2)), q(0.2 + k * 0.17, 0.02), E.L(T.white, pm, 0.2), clamp(sc * 0.01, 0.5, 2), { alpha: 0.35, dry: 0.5 });
                poly(g, [q(0.1, 0.2), q(0.3, 0.2), q(0.3, 0.232), q(0.14, 0.238), q(0.1, 0.225)], E.L(T.paper, pm, 0.2), 0.8);
            } });
            if (polys.length) S.unit({ id: 'vending', kind: 'machine', z: 6.05, x: 3.2, p: [2.9, 1.45, 6.05], polys, c: centre(polys[0]), r: 0.6 * sc, col: css(T.white), shop: null });
        }, 0, [[2.5, 0, 5.5], [3.6, 1.9, 6.85]]);
        // left across the paving with its nose to the shop, so the avenue sees it from the side (seen
        // from behind, along its own length, its two wheels were one thin shape)
        E.put([2.05, 1, 7.5], () => bicycle(E, [2.05, 0, 7.5], 0.22, T.blue, { load: T.card }), 0, [[1.0, 0, 6.6], [3.1, 1.4, 8.4]]);
        E.put([2.66, 1, 17.6], () => scooter(E, [2.66, 0, 18.0], 0.873, { text: '肉', col: T.red }), 0, [[1.6, 0, 17.0], [3.7, 1.6, 19.0]]);
        // at dawn, the greengrocer's handcart from the market, before the bookshop's shutter (see the morning)
        if (S.hour === 'dawn') E.put([CART.x, 1, CART.z0], () => handcart(E), 0, [[CART.x - 0.75, 0, CART.z0 - 0.1], [CART.x + 0.75, 1.3, CART.z1 + 0.9]]);
    }
    // The greengrocer's handcart (a rear-car), parked along the paving with its handle away from the
    // mouth: a steel-framed bed on two spoked wheels, low pipe rails, the handle's two shafts and its
    // bar resting on a stand. On it what is left of the morning's delivery: three crates, the near
    // corner empty (the crate he carries to the stall in bar 170 came off it).
    const CART = { x: -2.62, z0: 8.75, z1: 10.05, y: 0.42, w: 0.45, r: 0.29 };
    function handcart(E) {
        const { g } = E, { x, z0, z1, y, w, r } = CART, zm = (z0 + z1) / 2, pm = [x, 0.5, zm], sc = E.sc(pm);
        const steel = E.L(mix(T.steel, T.tin, 0.5), pm, 0.2), dk = E.L(T.tyre, pm, -0.55), lw = clamp(sc * 0.022, 0.8, 4.5);
        const pipe = (pts, k = 1, col = steel) => P.stroke(g, pts.map(E.pt), lw * k, col, { t0: 1, t1: 1 });
        E.fill([[x - w - 0.12, 0.003, z0 - 0.05], [x + w + 0.12, 0.003, z0 - 0.05], [x + w + 0.12, 0.003, z1 + 0.7], [x - w - 0.12, 0.003, z1 + 0.7]], E.L(T.deep, pm, -0.6), 0.16);
        const wheel = (xw) => {
            const c0 = [xw, r, zm], tyre = E.ring(c0, [0, 0, 1], [0, 1, 0], r, 22).map(E.pt), rim = E.ring(c0, [0, 0, 1], [0, 1, 0], r * 0.82, 22).map(E.pt);
            P.stroke(g, tyre.concat([tyre[0]]), lw * 1.7, dk, { t0: 1, t1: 1 });
            if (sc > 30) { P.stroke(g, rim.concat([rim[0]]), lw * 0.5, E.L(T.tin, pm, 0.5), { t0: 1, t1: 1 }); for (let j = 0; j < 11; j++) rule(g, E.pt(c0), rim[j * 2], E.L(T.tin, pm, 0.4), lw * 0.18, { alpha: 0.7, dry: 0 }); }
            P.dab(g, ...E.pt(c0), lw * 1.3, lw * 1.3, 0, E.L(T.tin, pm, 0.3));
            // the fender over it, and the strut from the bed down to the hub
            pipe(E.ring(c0, [0, 0, 1], [0, 1, 0], r + 0.04, 10, 0.35, Math.PI - 0.35), 0.9);
            pipe([[xw, r, zm], [xw + Math.sign(x - xw) * 0.04, y - 0.02, zm - 0.18]], 0.7); pipe([[xw, r, zm], [xw + Math.sign(x - xw) * 0.04, y - 0.02, zm + 0.18]], 0.7);
        };
        const xs = [x - w - 0.07, x + w + 0.07].sort((a, b) => Math.abs(b - E.eye[0]) - Math.abs(a - E.eye[0]));
        wheel(xs[0]);
        // the bed: a sheet of ply on the steel frame, its edge, the rails
        E.box([x - w, y - 0.035, z0], [x + w, y, z1], T.wood, { k: 0.1, on: (name, q) => { if (name === 'top' && sc > 30) for (let k = 1; k < 5; k++) rule(g, q(k / 5, 0.02), q(k / 5, 0.98), E.L(T.woodDark, pm, -0.2), lw * 0.3, { alpha: 0.4 }); } });
        pipe([[x - w, y, z0], [x + w, y, z0], [x + w, y, z1], [x - w, y, z1], [x - w, y, z0]], 0.8);
        for (const xr of [x - w, x + w]) { pipe([[xr, y + 0.16, z0 + 0.02], [xr, y + 0.16, z1 - 0.02]]); for (const zz of [z0 + 0.03, zm, z1 - 0.03]) pipe([[xr, y, zz], [xr, y + 0.16, zz]], 0.7); }
        // the handle: two shafts from the bed's far corners, a bar across their ends, and the stand under it
        for (const xr of [x - w + 0.08, x + w - 0.08]) pipe([[xr, y - 0.02, z1 - 0.1], [xr, y + 0.12, z1 + 0.62]], 1.1);
        pipe([[x - w + 0.05, y + 0.13, z1 + 0.64], [x + w - 0.05, y + 0.13, z1 + 0.64]], 1.4, E.L(T.tyre, pm, -0.2));
        pipe([[x, y + 0.11, z1 + 0.56], [x, 0, z1 + 0.6]], 0.9);
        // the crates left on it: two stacks at the handle's end and one at the near end by the wall; the near corner on the aisle's side is empty
        const cells = [[x - w + 0.03, x - 0.02, z1 - 0.56, 2, 0], [x + 0.02, x + w - 0.03, z1 - 0.56, 1, 1], [x - w + 0.03, x - 0.02, z0 + 0.04, 1, 2]];
        const goods = [[[T.leaf, mix(T.leaf, T.cream, 0.35)], 0.1, 'ball'], [[T.white], 0.05, 'long'], [[T.red, mix(T.red, T.yellow, 0.3)], 0.045, 'ball']];
        for (const [xa, xb, za, n, gi] of E.far(cells, ([xa, xb, za]) => [(xa + xb) / 2, y + 0.2, za + 0.26])) {
            for (let k = 0; k < n; k++) crate(E, [xa, y + 0.22 * k, za], [xb, y + 0.22 * k + 0.21, za + 0.52], k === n - 1 && gi !== 1 ? T.wood : T.card, k === n - 1 && gi !== 1 ? 'wood' : 'card', { mark: [T.green, T.orange, T.blue][(gi + k) % 3] });
            const top = y + 0.22 * n - 0.03, [cols, rr, kind] = goods[gi];
            if (kind === 'ball') heap(E, xa + 0.03, xb - 0.03, za + 0.03, za + 0.49, top - 0.03, rr, cols, { seed: 'cart' + gi, pile: 0.6, shine: false });
            else lying(E, xa + 0.04, xb - 0.04, za + 0.03, za + 0.49, top, 6, T.white, T.leaf, { w: 0.07, seed: 'cart' + gi });
            crate(E, [xa, top - 0.18, za], [xb, top + 0.03, za + 0.52], gi === 1 ? T.card : T.wood, gi === 1 ? 'card' : 'wood', { walls: true, mark: gi === 1 ? T.red : null });
        }
        wheel(xs[1]);
    }

    // ------------------------------------------------------------------ the mouth we came in by
    // What a view across the avenue sees of the mouth at z = 0 (looking down the avenue it is
    // behind the eye): the gate's two piers just inside it, tiled, the association's name lit down
    // each, and the sign on the beam between them; and between the mouth and the first shop of
    // each row, the side wall of the house on the corner. The left one carries the street's guide
    // map, the month's poster and a plate against bicycles, with a post box at its foot.
    function gates(E) {
        const { g, S } = E, PIER = [0, 0.45], HP = 5.9;
        for (const side of [-1, 1]) {
            const s = { side, z0: -0.4, z1: side < 0 ? 2.0 : 2.5, id: 'gate' + side }, F = frameOf(E, s), A = F.A, len = s.z1 - s.z0, xf = side * HALF, wall = T.walls[side < 0 ? 2 : 6];
            const zk = E.c.depth([xf, 0, s.z1]) >= E.c.depth([xf, 0, s.z0]) ? s.z1 : s.z0;
            // the corner house's side wall: mortar over a wainscot of small brown tiles, a string
            // course at the floor above, rain run down from it, the down pipe at the corner
            E.put([xf, 0, zk], () => {
                const q = F.wq(0, len, 0, EAVE), pm = A(len / 2, 1.5, 0), sc = E.sc(pm), r = P.rng('av/gw' + side), ink = E.L(mix(T.brick, T.deep, 0.4), pm, -0.3);
                grade(g, rect(q, 0, 1, 0, 1), q(0.5, 0), q(0.5, 1), [0.5, 1.8, 3.4, 4.4, 5.3, 6].map((y) => S.lightD(wall, (s.z0 + s.z1) / 2, 0, y, xf)), { seed: 'av/gw' + side, drift: 0.022, wob: 0.5, streak: 0.7, dir: Math.PI / 2 });
                area(g, F.quad(0, len, 0, 0.9).map(E.pt), E.L(mix(T.brick, T.card, 0.4), A(len / 2, 0.45, 0), -0.05), { seed: 'av/gwt' + side, flat: sc < 50, drift: 0.02, streak: 0.4 });
                if (sc > 40) {
                    for (let y = 0.15; y < 0.9; y += 0.15) E.line(A(0, y, 0), A(len, y, 0), ink, clamp(sc * 0.006, 0.4, 1.2), { alpha: 0.5, seed: y });
                    for (let a = 0.15; a < len; a += 0.15) E.line(A(a, 0, 0), A(a, 0.9, 0), ink, clamp(sc * 0.005, 0.4, 1), { alpha: 0.3, seed: a });
                }
                E.fill(F.quad(0, len, 0, 0.08), E.L(T.tar, pm, -0.3), 0.3);
                E.line(A(0, 0.9, 0), A(len, 0.9, 0), E.L(T.frame, pm, 0.4), clamp(sc * 0.012, 0.6, 2.2), { alpha: 0.8 });
                E.fill(F.quad(0, len, 2.95, 3.12), E.L(mix(wall, T.white, 0.3), A(len / 2, 3, 0), 0.2), 0.85);
                E.line(A(0, 2.95, 0.02), A(len, 2.95, 0.02), E.L(T.deep, pm, -0.5), clamp(sc * 0.012, 0.6, 2.2), { alpha: 0.4 });
                if (sc > 30) for (let k = 0; k < 7; k++) { const a = r() * len; E.line(A(a, 2.94, 0), A(a, 2.6 - r() * 1.1, 0), E.L(mix(wall, T.tar, 0.6), pm, -0.3), clamp(sc * (0.02 + 0.025 * r()), 0.8, 5), { alpha: 0.12 + 0.1 * r(), dry: 0.5, seed: k }); }
                const pw = clamp(sc * 0.085, 0.8, 9);
                E.line(A(PIER[1] + 0.2, EAVE - 0.3, 0.07), A(PIER[1] + 0.2, 0.05, 0.07), E.L(mix(wall, T.tin, 0.6), pm, -0.15), pw, { dry: 0, wob: 0.2 });
                if (sc > 30) for (let y = 0.6; y < EAVE - 0.4; y += 0.9) E.line(A(PIER[1] + 0.13, y, 0.07), A(PIER[1] + 0.27, y, 0.07), E.L(T.steelDark, pm, -0.2), pw * 0.5, { dry: 0 });
                E.line(A(len, 0, 0), A(len, EAVE, 0), E.L(T.ink, pm, -0.2), clamp(sc * 0.012, 0.6, 2), { alpha: 0.5 });
                P.veil(g, boxed(rect(q, 0, 1, 1 - 0.9 / EAVE, 1)), q(0.5, 1), q(0.5, 1 - 0.9 / EAVE), S.lightD(T.deep, (s.z0 + s.z1) / 2, -0.5, 6, xf), 0.4, 0);
            }, 1, [[Math.min(xf, side * (HALF - 0.3)), 0, s.z0], [Math.max(xf, side * (HALF - 0.3)), EAVE, s.z1]]);
            // the pier: on a granite plinth, navy tiles to the beam, a lightbox down the face that looks
            // into the avenue (and the one that looks out), the name down it
            const xi = side * (HALF - 0.45), zp = (PIER[0] + PIER[1]) / 2;
            E.put([side * (HALF - 0.22), 2, zp], () => {
                const pm = [side * (HALF - 0.22), 2, zp], sc = E.sc(pm), polys = [], x0 = Math.min(xf, xi), x1 = Math.max(xf, xi);
                E.box([x0 - 0.04, 0, PIER[0] - 0.04], [x1 + 0.04, 0.32, PIER[1] + 0.04], T.tin, { k: 0.1 });
                E.box([x0, 0.32, PIER[0]], [x1, HP, PIER[1]], mix(T.navy, T.blue, 0.25), { k: 0, on: (name, q, pts, aisle) => {
                    if (name === 'top' || name === 'bottom') return;
                    const h = HP - 0.32, v = (y) => (y - 0.32) / h, jc = E.L(mix(T.navy, T.white, 0.35), pm, 0.1);
                    if (sc > 26) {
                        for (let y = 0.52; y < HP; y += 0.2) rule(g, q(0, v(y)), q(1, v(y)), jc, clamp(sc * 0.006, 0.4, 1.2), { alpha: 0.5, dry: 0.2 });
                        for (let y = 0.32, k = 0; y < HP; y += 0.2, k++) for (const u of k % 2 ? [0.25, 0.75] : [0.5]) rule(g, q(u, v(y)), q(u, v(y + 0.2)), jc, clamp(sc * 0.005, 0.4, 1), { alpha: 0.35 });
                    }
                    if (name !== 'front' && name !== 'back') return;
                    const box = rect(q, 0.14, 0.86, v(1.0), v(4.5)), lit = S.eve;
                    poly(g, rect(q, 0.1, 0.9, v(0.95), v(4.55)), E.L(T.tin, pm, 0.3));
                    polys.push(box);
                    if (lit) grade(g, box, q(0.5, v(1)), q(0.5, v(4.5)), [S.glowing(T.white, zp, pm[0], 1), S.glowing(mix(T.white, T.cream, 0.5), zp, pm[0], 3), S.glowing(T.white, zp, pm[0], 4.4)], { seed: 'av/gl' + side + name, flat: true });
                    else poly(g, box, E.L(mix(T.white, T.shutter, 0.35), pm, 0.1));
                    const col = lit ? S.glowing(T.navy, zp, pm[0], 2.5) : E.L(mix(T.navy, T.shutter, 0.3), pm, 0), red = lit ? S.glowing(T.red, zp, pm[0], 4) : E.L(mix(T.red, T.shutter, 0.3), pm, 0);
                    P.stroke(g, [q(0.3, v(4.28)), q(0.42, v(4.36)), q(0.5, v(4.27))], clamp(sc * 0.03, 0.8, 4), red, { t0: 0.4, t1: 0.6 });   // the gull over the name
                    P.stroke(g, [q(0.5, v(4.27)), q(0.58, v(4.36)), q(0.7, v(4.28))], clamp(sc * 0.03, 0.8, 4), red, { t0: 0.6, t1: 0.4 });
                    E.text(q, 'カモメギンザ', { u: 0.2, v: v(4.12), cw: 0.6, ch: 0.47 / h, down: true, col, bold: 0.13, min: 2 });
                } });
                E.box([x0 - 0.03, HP - 0.18, PIER[0] - 0.03], [x1 + 0.03, HP - 0.06, PIER[1] + 0.03], T.tin, { k: 0.2 });
                if (polys.length) S.unit({ id: 'gate' + side, kind: 'box', z: zp, x: pm[0], p: pm, polys, c: centre(polys[polys.length - 1]), r: 0.5 * sc, len: 0.8 * sc, col: css(T.white), shop: null });
            }, 0, [[Math.min(xf, xi) - 0.1, 0, PIER[0] - 0.1], [Math.max(xf, xi) + 0.1, HP, PIER[1] + 0.1]]);
        }
        // the beam between the piers and its sign, lettered on both faces
        E.put([0, 6.3, 0.22], () => {
            const pm = [0, 6.3, 0.22], sc = E.sc(pm);
            E.box([-HALF, HP, PIER[0]], [HALF, HP + 0.85, PIER[1]], mix(T.navy, T.blue, 0.25), { k: 0, on: (name, q) => {
                if (name !== 'front' && name !== 'back') return;
                poly(g, rect(q, 0.08, 0.92, 0.14, 0.86), S.eve ? S.glowing(T.white, 0.22, 0, 6.3) : E.L(mix(T.white, T.shutter, 0.35), pm, 0.1));
                E.text(q, 'カモメ ギンザ', { u: 0.23, v: 0.8, cw: 0.085, ch: 0.6, col: S.eve ? S.glowing(T.navy, 0.22, 0, 6.3) : E.L(T.navy, pm, 0), bold: 0.13, min: 2, gap: 0.2 });
            } });
        }, 0, [[-HALF, HP, PIER[0]], [HALF, HP + 0.85, PIER[1]]]);
        // the left wall's things: the guide map under its hood, the poster, the plate, the post box
        const s = { side: -1, z0: -0.4, z1: 2.0, id: 'gate-1' }, F = frameOf(E, s), A = F.A;
        E.put(A(1.4, 1.6, 0.06), () => {
            const a0 = 0.95, a1 = 1.85, y0 = 1.15, y1 = 2.0, pm = A((a0 + a1) / 2, (y0 + y1) / 2, 0.05), sc = E.sc(pm), w = clamp(sc * 0.012, 0.5, 2.2);
            F.box(a0 - 0.035, a1 + 0.035, 0, 0.055, y0 - 0.035, y1 + 0.035, T.steelDark, { k: 0 });
            const q = F.wq(a0, a1, y0, y1, 0.056);
            poly(g, rect(q, 0, 1, 0, 1), E.L(T.cream, pm, 0.35));
            poly(g, rect(q, 0, 1, 0.83, 1), E.L(T.navy, pm, 0.1));
            const title = 'カモメギンザ アンナイ', n = E.text.width(title), cw = 0.86 / n;
            E.text(q, title, { u: 0.07, v: 0.97, cw, ch: 0.12, col: E.L(T.cream, pm, 0.4), bold: 0.13, min: 1.6 });
            // the map: the avenue down the middle with its arches, each row's shops in their fascias'
            // colours from this mouth (left) to the far one, and where you are
            const mq = (u, v) => q(lerp(0.04, 0.96, u), lerp(0.06, 0.78, v));
            poly(g, rect(mq, 0, 1, 0.4, 0.6), E.L(mix(T.paving, T.cream, 0.45), pm, 0.25));
            for (const [row, v0, v1] of [['L', 0.62, 0.96], ['R', 0.04, 0.38]]) {
                let z = row === 'L' ? 2.0 : 2.5;
                for (const h of ROWS[row]) { const z1 = Math.min(END, z + h.w); poly(g, rect(mq, z / END + 0.002, z1 / END - 0.002, v0, v1), E.L(mix(T[h.fb ?? 'cream'], T.cream, h.fb === 'white' || h.fb === 'cream' ? 0 : 0.25), pm, 0.2)); poly(g, rect(mq, z / END + 0.002, z1 / END - 0.002, row === 'L' ? v0 : v1 - 0.06, row === 'L' ? v0 + 0.06 : v1), E.L(T[h.ff ?? 'navy'], pm, 0), 0.7); z = z1; }
            }
            for (let i = 0; i <= NB; i++) rule(g, mq(ribZ(i) / END, 0.4), mq(ribZ(i) / END, 0.6), E.L(T.steelDark, pm, 0), w * 0.6, { alpha: 0.6, dry: 0 });
            const here = mq(1.0 / END, 0.56);
            P.dab(g, here[0], here[1], sc * 0.025, sc * 0.025, 0, E.L(T.red, pm, 0.3));
            for (let k = 0; k < 4; k++) rule(g, q(0.06 + k * 0.23, 0.035), q(0.22 + k * 0.23, 0.035), E.L(T.ink, pm, 0), w * 0.5, { alpha: 0.5, dry: 0.3 });
            // the acrylic over it, the bolts, the hood with its little lamp
            poly(g, [q(0.08, 1), q(0.2, 1), q(0.1, 0), q(-0.02, 0)], E.L(T.white, pm, 0.6), 0.16);
            poly(g, [q(0.6, 1), q(0.64, 1), q(0.54, 0), q(0.5, 0)], E.L(T.white, pm, 0.6), 0.1);
            for (const [u, vv] of [[0.02, 0.03], [0.98, 0.03], [0.02, 0.97], [0.98, 0.97]]) { const p = q(u, vv); P.dab(g, p[0], p[1], sc * 0.008, sc * 0.008, 0, E.L(T.tin, pm, 0.5)); }
            E.fill([A(a0 - 0.08, y1 + 0.08, 0), A(a1 + 0.08, y1 + 0.08, 0), A(a1 + 0.08, y1 + 0.03, 0.2), A(a0 - 0.08, y1 + 0.03, 0.2)], E.L(T.steelDark, pm, 0.35));
            E.fill([A(a0 - 0.08, y1 + 0.03, 0.2), A(a1 + 0.08, y1 + 0.03, 0.2), A(a1 + 0.08, y1 - 0.01, 0.2), A(a0 - 0.08, y1 - 0.01, 0.2)], E.L(T.steelDark, pm, -0.3));
            const lp = E.pt(A((a0 + a1) / 2, y1 + 0.0, 0.17));
            if (S.eve) P.glow(g, lp[0], lp[1] + sc * 0.2, sc * 0.5, sc * 0.4, T.lamp, 0.35, 'screen');
            P.dab(g, lp[0], lp[1], sc * 0.05, sc * 0.02, 0, S.eve ? S.glowing(T.globeOn, pm[2], pm[0], y1) : E.L(T.globe, pm, 0.3));
        }, 0, [[-HALF, 1.0, s.z0 + 0.8], [-HALF + 0.3, 2.2, s.z0 + 1.95]]);
        // the poster for the summer festival, a corner lifting; the plate against bicycles on the tiles
        E.put(A(2.15, 1.5, 0.01), () => {
            const pm = A(2.15, 1.5, 0.01), sc = E.sc(pm), q = F.wq(1.97, 2.33, 1.2, 1.8, 0.008);
            poly(g, [q(0, 0), q(1, 0), q(1, 0.92), q(0.88, 1), q(0, 1)], E.L(T.pink, pm, 0.3));
            poly(g, [q(1, 0.92), q(0.88, 1), q(0.9, 0.9)], E.L(T.paper, pm, 0.1));
            poly(g, rect(q, 0, 1, 0, 0.3), E.L(T.navy, pm, 0), 0.9);
            for (const [u, v, r] of [[0.3, 0.5, 0.13], [0.62, 0.42, 0.1], [0.75, 0.6, 0.08]]) { const p = q(u, v); P.dab(g, p[0], p[1], sc * 0.36 * r, sc * 0.36 * r, 0, E.L([T.yellow, T.orange, T.white][Math.round(r * 10) % 3], pm, 0.4), { alpha: 0.9 }); }   // the fireworks
            E.text(q, 'ナツマツリ', { u: 0.06, v: 0.95, cw: 0.165, ch: 0.1, col: E.L(T.navy, pm, 0), bold: 0.14, min: 1.6 });
            E.text(q, 'マツリ', { u: 0.14, v: 0.26, cw: 0.22, ch: 0.14, col: E.L(T.yellow, pm, 0.3), bold: 0.14, min: 1.6 });
            const pq = F.wq(1.92, 2.3, 0.48, 0.72, 0.006), pp = A(2.1, 0.6, 0);
            poly(g, rect(pq, 0, 1, 0, 1), E.L(T.white, pp, 0.3));
            for (let i = 0; i < 4; i++) rule(g, rect(pq, 0, 1, 0, 1)[i], rect(pq, 0, 1, 0, 1)[(i + 1) % 4], E.L(T.red, pp, 0), clamp(sc * 0.01, 0.5, 1.8), { dry: 0 });
            E.text(pq, 'ジテンシャ', { u: 0.1, v: 0.9, cw: 0.15, ch: 0.38, col: E.L(T.red, pp, 0), bold: 0.13, min: 1.6 });
            E.text(pq, 'オカナイデ', { u: 0.1, v: 0.46, cw: 0.15, ch: 0.36, col: E.L(T.navy, pp, 0), bold: 0.13, min: 1.6 });
        }, 0, [[-HALF, 0.4, s.z0 + 1.85], [-HALF + 0.1, 1.9, s.z0 + 2.4]]);
        // the post box: a red drum with a domed cap on a foot of concrete, its slot and its plate
        E.put([-HALF + 0.42, 0.6, s.z0 + 1.45], () => {
            const p = [-HALF + 0.42, 0, s.z0 + 1.45], pm = [p[0], 0.6, p[2]], sc = E.sc(pm), eye = E.eye, d = Math.hypot(eye[0] - p[0], eye[2] - p[2]), n = [(eye[0] - p[0]) / d, 0, (eye[2] - p[2]) / d], t = [-n[2], 0, n[0]];
            E.fill([[p[0] - 0.3, 0.003, p[2] - 0.3], [p[0] + 0.35, 0.003, p[2] - 0.3], [p[0] + 0.35, 0.003, p[2] + 0.35], [p[0] - 0.3, 0.003, p[2] + 0.35]], E.L(T.deep, pm, -0.6), 0.2);
            E.cyl(p, 0.22, 0.22, 0.12, T.shutter, { top: T.tin });
            E.cyl([p[0], 0.12, p[2]], 0.19, 0.19, 0.92, T.red, { top: T.red, k: 0.05 });
            // the cap: a low dome (its outline the hull of its rings), lit from above, its rim's near half
            const cap = [[0.205, 1.04], [0.19, 1.09], [0.14, 1.13], [0.07, 1.155], [0.001, 1.16]].flatMap(([r, y]) => E.ring([p[0], y, p[2]], [1, 0, 0], [0, 0, 1], r, 16).map(E.pt));
            poly(g, P.hull(cap), E.L(T.red, pm, 0.2));
            const hi = E.pt([p[0] - t[0] * 0.06 + n[0] * 0.06, 1.13, p[2] - t[2] * 0.06 + n[2] * 0.06]);
            P.dab(g, hi[0], hi[1], sc * 0.06, sc * 0.025, 0, E.L(T.white, pm, 0.5), { alpha: 0.35 });
            P.stroke(g, E.ring([p[0], 1.04, p[2]], n, t, 0.205, 12, -Math.PI / 2, Math.PI / 2).map(E.pt), clamp(sc * 0.025, 0.8, 4), E.L(mix(T.red, T.deep, 0.35), pm, -0.2), { t0: 1, t1: 1, alpha: 0.85 });
            const at = (a, y, r = 0.192) => E.pt([p[0] + n[0] * r * Math.cos(a) + t[0] * r * Math.sin(a), y, p[2] + n[2] * r * Math.cos(a) + t[2] * r * Math.sin(a)]);
            poly(g, [at(-0.55, 0.86), at(0.55, 0.86), at(0.55, 0.9), at(-0.55, 0.9)], E.L(T.deep, pm, -0.6));       // the slot
            poly(g, [at(-0.6, 0.92), at(0.6, 0.92), at(0.6, 0.95), at(-0.6, 0.95)], E.L(T.red, pm, 0.5));           // its lip
            poly(g, [at(-0.42, 0.5), at(0.42, 0.5), at(0.42, 0.7), at(-0.42, 0.7)], E.L(T.white, pm, 0.3));        // the plate of collection times
            for (let k = 0; k < 3; k++) rule(g, at(-0.3, 0.66 - k * 0.05), at(0.3, 0.66 - k * 0.05), E.L(T.ink, pm, 0), clamp(sc * 0.006, 0.4, 1.2), { alpha: 0.6 });
            if (sc > 40) { const k0 = at(0.3, 0.3); P.dab(g, k0[0], k0[1], sc * 0.012, sc * 0.012, 0, E.L(T.tin, pm, 0.5)); }
        }, 0, [[-HALF + 0.1, 0, s.z0 + 1.1], [-HALF + 0.8, 1.3, s.z0 + 1.8]]);
    }

    // ------------------------------------------------------------------ outside the mouth we come in by
    // What a view that stands on the road outside the mouth ('title') sees besides the gate: the
    // last metre of the road's asphalt and the steel grating across the threshold; and the ends of
    // the two corner houses, which face the road (z = −0.4, from the fronts outwards). The left one
    // keeps a tobacco window on the corner under its red plate, its meters, the avenue's arrow; the
    // right one a plain end with its down pipe and a lamp on a bracket. Outdoors the light is the
    // dusk's, cool, with what the lit mouth throws out on whatever faces it.
    function outside(E) {
        const { g, c, S } = E, eve = S.eve, ZE = -0.4;
        // the outdoor light: k how the surface takes it, w how much of the mouth's spill reaches it
        const O = (col, k = 0, w = 0) => {
            const v = 0.6 + 0.1 * k, cold = mix([col[0] * v * 0.86, col[1] * v * 0.92, col[2] * v * 1.08], mix(T.dusk, T.navy, 0.3), 0.26);
            const warm = mix(mul(col, 0.92 + 0.06 * k), T.inside, 0.16);
            return mix(cold, warm, clamp(w) * (eve ? 0.75 : 0.55));
        };
        const G = (p) => c.pt(p), quad = (x0, x1, z0, z1, y = 0) => c.poly([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]);
        const spill = (z) => smooth(-4.5, ZE, z);
        // the road: worn asphalt, warmer towards the mouth, its stones, a crack sealed with tar, the white edge lines
        {
            const r = P.rng('av/road');
            grade(g, quad(-12, 12, -9, ZE), G([0, 0, -2.2]), G([0, 0, ZE]), [O(T.tar, 0.1, 0.2), O(T.tar, 0.15, 0.6), O(mix(T.tar, T.paving, 0.3), 0.2, 1)], { seed: 'av/asphalt', drift: 0.03, streak: 0.3 });
            for (let i = 0; i < 160; i++) {
                const x = (r() - 0.5) * 9, z = -2.4 + r() * 2.0, p = G([x, 0, z]), sc = S.sAt(z, x, 0);
                if (c.depth([x, 0, z]) < 0.5) continue;
                P.dab(g, p[0], p[1], Math.max(0.8, sc * 0.012), Math.max(0.6, sc * 0.004), r() * 3, r() < 0.6 ? O(T.paper, 0.4, spill(z)) : O(T.deep, -0.5), { alpha: 0.35 + 0.3 * r(), seed: i });
            }
            const crack = [[-2.6, -2.3], [-1.9, -1.85], [-1.2, -1.95], [-0.5, -1.62], [0.3, -1.75], [1.1, -1.5], [1.8, -1.62], [2.7, -1.3]].map(([x, z]) => G([x, 0.002, z]));
            P.stroke(g, crack, 2.2, O(mix(T.tar, T.deep, 0.5), -0.3), { t0: 0.6, t1: 0.6, alpha: 0.7, seed: 'crack' });
            P.stroke(g, crack.map(([x, y]) => [x, y - 1.2]), 1, O(T.paper, 0.3, 0.6), { t0: 0.5, t1: 0.5, alpha: 0.18, seed: 'crack2' });
            // a patch where a pipe was laid: a shade darker, newer, ruled edges
            poly(g, quad(1.4, 3.3, -2.2, -0.9), O(mix(T.tar, T.deep, 0.25), 0, spill(-1.5)), 0.55);
            for (const z of [-2.2, -0.9]) rule(g, ...(c.seg([1.4, 0, z], [3.3, 0, z]) ?? [[-9e4, 0], [-9e4, 0]]), O(T.deep, -0.4), 1.3, { alpha: 0.5, dry: 0.3, seed: z });
            for (const sd of [-1, 1]) {
                const x = sd * 2.95;
                for (let z = -9; z < ZE - 0.3; z += 0.9) { const s2 = c.seg([x, 0.002, z], [x, 0.002, Math.min(ZE - 0.25, z + 0.62)]); if (s2) rule(g, s2[0], s2[1], O(T.white, 0.3, spill(z)), clamp(S.sAt(z, x, 0) * 0.12, 1, 14), { alpha: 0.75, dry: 0.4, seed: z * sd }); }
            }
            // the threshold: a steel grating over the drain across the mouth, in its kerb of granite
            poly(g, quad(-HALF, HALF, ZE - 0.34, ZE - 0.24), O(mix(T.shutter, T.paper, 0.3), 0.4, 1));
            poly(g, quad(-3.15, 3.15, ZE - 0.24, ZE - 0.02), O(T.steelDark, -0.1, 0.7));
            for (let x = -3.1; x < 3.1; x += 0.055) { const s2 = c.seg([x, 0.004, ZE - 0.23], [x, 0.004, ZE - 0.03]); if (s2) rule(g, s2[0], s2[1], O(mix(T.tin, T.white, 0.3), 0.5, 1), 1.1, { alpha: 0.75, dry: 0, over: 0 }); }
            for (const z of [ZE - 0.24, ZE - 0.02]) { const s2 = c.seg([-3.15, 0.004, z], [3.15, 0.004, z]); if (s2) rule(g, s2[0], s2[1], O(T.deep, -0.5), 1.6, { alpha: 0.6, dry: 0 }); }
            // what the mouth's light lays on the road
            P.veil(g, quad(-3.1, 3.1, -6, ZE), G([0, 0, ZE]), G([0, 0, -3]), T.inside, eve ? 0.3 : 0.18, 0);
        }
        // the corner houses' ends: a wall facing the road, from the fronts outwards
        for (const side of [-1, 1]) {
            const x0 = side * HALF, x1 = side * (HALF + 5.4), xa = Math.min(x0, x1), xb = Math.max(x0, x1);
            // a map on the end wall: u from its left on screen, v up (metres)
            const at = (a, y, d = 0) => [x0 + side * a, y, ZE - d];
            const wq = (a0, a1, y0, y1, d = 0) => (u, v) => G(at(side < 0 ? lerp(a1, a0, u) : lerp(a0, a1, u), lerp(y0, y1, v), d));
            const quadA = (a0, a1, y0, y1, d = 0) => [at(a0, y0, d), at(a1, y0, d), at(a1, y1, d), at(a0, y1, d)];
            E.put([x0 + side * 1.2, 2, ZE], () => {
                const pm = at(0.6, 1.5), sc = E.sc(pm), wall = T.walls[side < 0 ? 1 : 6], r = P.rng('av/end' + side), w = (k) => clamp(sc * k, 0.5, 20);
                // the wall: mortar under the dusk, the corner a little warmer where the mouth's light falls on it
                const q = wq(0, 5.4, 0, EAVE + 0.5);
                grade(g, rect(q, 0, 1, 0, 1), q(side < 0 ? 1 : 0, 0.3), q(side < 0 ? 0 : 1, 0.3), [O(wall, 0.1, 0.55), O(wall, 0, 0.2), O(wall, -0.1, 0)], { seed: 'av/end' + side, drift: 0.022, wob: 0.5, streak: 0.7, dir: Math.PI / 2 });
                // the wainscot of small brown tiles, its joints, the string course at the floor above and the stains under it
                area(g, quadA(0, 5.4, 0, 0.9).map(G), O(mix(T.brick, T.card, 0.4), -0.05, 0.4), { seed: 'av/endt' + side, drift: 0.02, streak: 0.4 });
                if (sc > 40) {
                    for (let y = 0.15; y < 0.9; y += 0.15) E.line(at(0, y), at(5.4, y), O(mix(T.brick, T.deep, 0.4), -0.3), w(0.006), { alpha: 0.5, seed: y });
                    for (let a = 0.15; a < 5.4; a += 0.15) E.line(at(a, 0), at(a, 0.9), O(mix(T.brick, T.deep, 0.4), -0.3), w(0.005), { alpha: 0.3, seed: a });
                }
                E.line(at(0, 0.9), at(5.4, 0.9), O(T.frame, 0.4, 0.3), w(0.012), { alpha: 0.8 });
                E.fill(quadA(0, 5.4, 2.95, 3.12), O(mix(wall, T.white, 0.3), 0.3, 0.3), 0.85);
                for (let k = 0; k < 9; k++) { const a = r() * 5.4; E.line(at(a, 2.94), at(a, 2.5 - r() * 1.2), O(mix(wall, T.tar, 0.6), -0.3), w(0.02 + 0.025 * r()), { alpha: 0.12 + 0.1 * r(), dry: 0.5, seed: k }); }
                // the mortar's own marks: patches made good in a fresher mix, the rain run down from the eave and the sills, a crack
                for (let k = 0; k < 5; k++) { const a = 0.4 + r() * 4.6, y = 1.2 + r() * 4.2, aw = 0.25 + r() * 0.5, yh = 0.2 + r() * 0.4; area(g, quadA(a, a + aw, y, y + yh).map(G), O(mix(wall, T.white, 0.18), 0.1), { seed: 'av/patch' + side + k, alpha: 0.35, wob: 1.2, drift: 0.03, streak: 0.6 }); }
                for (let k = 0; k < 14; k++) { const a = r() * 5.4, y0 = EAVE - 0.05 - r() * 0.3; E.line(at(a, y0), at(a + (r() - 0.5) * 0.05, y0 - 0.5 - r() * 1.8), O(mix(wall, T.tar, 0.5), -0.3), w(0.012 + 0.03 * r()), { alpha: 0.1 + 0.12 * r(), dry: 0.6, seed: 'rr' + k }); }
                P.stroke(g, [[3.4, 5.6], [3.25, 5.1], [3.32, 4.6], [3.1, 4.0], [3.18, 3.5]].map(([a, y]) => G(at(a, y))), w(0.008), O(mix(wall, T.deep, 0.6), -0.4), { t0: 0.3, t1: 0.6, alpha: 0.7, seed: 'endcrack' + side });
                // the corner's arris catches the mouth's light; under the eave and down the far edge the dusk is deep
                E.line(at(0.01, 0.05), at(0.01, EAVE - 0.1), O(mix(wall, T.white, 0.4), 0.6, 1), w(0.03), { alpha: 0.85, dry: 0.2 });
                P.veil(g, boxed(rect(q, 0, 1, (EAVE - 0.9) / (EAVE + 0.5), 1)), q(0.5, 1), q(0.5, (EAVE - 0.9) / (EAVE + 0.5)), O(T.deep, -0.8), 0.55, 0);
                // the eave: the gutter along it, the roof's edge of tiles over it
                E.fill(quadA(-0.2, 5.6, EAVE - 0.1, EAVE + 0.12, 0.45), O(T.tin, 0.2));
                E.fill(quadA(-0.25, 5.65, EAVE + 0.12, EAVE + 0.5, 0.6), O(mix(T.navy, T.steelDark, 0.4), -0.1));
                for (let a = -0.2; a < 5.6; a += 0.3) E.line(at(a, EAVE + 0.12, 0.6), at(a, EAVE + 0.5, 0.6), O(T.deep, -0.4), w(0.008), { alpha: 0.5 });
                // the down pipe at the corner, its brackets
                const pw = w(0.085);
                E.line(at(0.18, EAVE, 0.08), at(0.18, 0.05, 0.08), O(mix(wall, T.tin, 0.6), -0.1, 0.5), pw, { dry: 0, wob: 0.2 });
                for (let y = 0.6; y < EAVE - 0.4; y += 0.9) E.line(at(0.1, y, 0.08), at(0.26, y, 0.08), O(T.steelDark, -0.2), pw * 0.5, { dry: 0 });
                E.line(at(0.18, 0.05, 0.08), at(0.42, 0.02, 0.16), O(mix(wall, T.tin, 0.6), -0.1, 0.5), pw, { dry: 0 });
                // upstairs: a sash with frosted glass, lit from inside, its rail
                const wy0 = 3.7, wy1 = 4.75, wa0 = 0.75, wa1 = 1.95, wp = at((wa0 + wa1) / 2, (wy0 + wy1) / 2);
                E.fill(quadA(wa0 - 0.07, wa1 + 0.07, wy0 - 0.07, wy1 + 0.07), O(T.frame, 0.3, 0.2));
                const lit = S.glowing(mix(T.insideDeep, T.inside, 0.5), ZE, wp[0], wp[1]), wq2 = wq(wa0, wa1, wy0, wy1);
                poly(g, rect(wq2, 0, 1, 0, 1), eve || side < 0 ? lit : O(T.glass, -0.2));
                if (eve || side < 0) { poly(g, rect(wq2, side < 0 ? 0.55 : 0, side < 0 ? 1 : 0.45, 0, 1), mix(lit, T.cloth[3], 0.35), 0.9); S.unit({ id: 'end' + side + '/win', kind: 'window', z: ZE, x: wp[0], p: wp, polys: [rect(wq2, 0, 1, 0, 1)], c: wq2(0.5, 0.5), r: 0.6 * sc, col: css(T.inside), shop: null }); }
                E.line(at((wa0 + wa1) / 2, wy0), at((wa0 + wa1) / 2, wy1), O(T.frame, 0.3), w(0.02), { dry: 0 });
                E.line(at(wa0, lerp(wy0, wy1, 0.62)), at(wa1, lerp(wy0, wy1, 0.62)), O(T.frame, 0.3), w(0.014), { dry: 0 });
                for (const y of [wy0 - 0.1, wy0 + 0.45]) E.line(at(wa0 - 0.12, y, 0.28), at(wa1 + 0.12, y, 0.28), O(T.steelDark, 0), w(0.014), { dry: 0 });
                for (let a = wa0 - 0.12; a <= wa1 + 0.13; a += 0.13) E.line(at(a, wy0 - 0.1, 0.28), at(a, wy0 + 0.45, 0.28), O(T.steelDark, 0), w(0.009), { dry: 0, over: 0 });
                // an air conditioner's outdoor unit on a bracket, its pipe in a duct up the wall
                E.box(at(2.35, 3.35, 0.02), at(3.15, 3.95, 0.32), T.cream, { lit: (col, p, k) => O(col, k + 0.1), on: (name, q2) => { if (name !== 'front') return; poly(g, P.oval(...q2(0.38, 0.5), sc * 0.22, sc * 0.22, 18), O(T.ink, -0.4), 0.8); for (let k = 0; k < 6; k++) rule(g, q2(0.06 + k * 0.05, 0.12), q2(0.06 + k * 0.05, 0.88), O(T.steelDark, -0.2), w(0.006), { alpha: 0.6 }); for (let k = 0; k < 7; k++) rule(g, q2(0.7, 0.15 + k * 0.11), q2(0.94, 0.15 + k * 0.11), O(T.steelDark, -0.2), w(0.006), { alpha: 0.7 }); } });
                E.line(at(2.75, 3.95, 0.06), at(2.75, 4.9, 0.06), O(T.cream, 0.2), w(0.05), { dry: 0 });
                if (side < 0) {
                    // the tobacco window on the corner: a sliding sash on a tiled sill, the packets in rows
                    // under the shop's tube, the red plate over it, the little hood
                    const ta0 = 0.45, ta1 = 1.55, ty0 = 0.9, ty1 = 1.85, tp = at((ta0 + ta1) / 2, 1.35), tq = wq(ta0, ta1, ty0, ty1);
                    E.fill(quadA(ta0 - 0.08, ta1 + 0.08, ty0 - 0.08, ty1 + 0.08), O(T.frame, 0.3, 0.6));
                    const inside = (col, k = 0) => S.inside(col, ZE, k, tp[0], tp[1]);
                    poly(g, rect(tq, 0, 1, 0, 1), inside(T.insideDeep, -0.2));
                    const pk = ['#e8696a', '#f4ede6', '#537092', '#f6d86b', '#9acca2', '#f2a65a', '#759ac7', '#d599a6'].map(pc);
                    for (let row = 0; row < 4; row++) {
                        const v0 = 0.1 + row * 0.21;
                        poly(g, rect(tq, 0.03, 0.97, v0 - 0.02, v0), inside(T.wood, 0.2));
                        for (let k = 0; k < 11; k++) { const u = 0.05 + k * 0.083, col = pk[(row * 5 + k * 3) % pk.length]; poly(g, rect(tq, u, u + 0.066, v0, v0 + 0.15), inside(col, 0.2)); poly(g, rect(tq, u + 0.012, u + 0.054, v0 + 0.09, v0 + 0.125), inside(mix(col, T.white, 0.7), 0.3), 0.85); }
                    }
                    for (const u of [0.5]) E.line(at(lerp(ta0, ta1, u), ty0), at(lerp(ta0, ta1, u), ty1), O(T.tin, 0.4, 0.6), w(0.022), { dry: 0 });
                    poly(g, [tq(0.08, 1), tq(0.22, 1), tq(0.12, 0), tq(-0.02, 0)], '#ffffff', 0.12);
                    E.box(at(ta0 - 0.12, ty0 - 0.1, 0), at(ta1 + 0.12, ty0 - 0.04, 0.32), T.walls[7], { lit: (col, p, k) => O(col, k, 0.5) });   // the sill to put coins on
                    // the plate: red enamel, lit from behind, たばこ in white; its hood
                    const pq = wq(ta0, ta1, 2.0, 2.42, 0.06);
                    E.box(at(ta0, 2.0, 0.0), at(ta1, 2.42, 0.06), T.red, { lit: (col, p, k) => (eve ? S.glowing(col, ZE, p[0], p[1]) : O(col, k)) });
                    poly(g, rect(pq, 0.03, 0.97, 0.08, 0.92), eve ? S.glowing(mix(T.red, T.white, 0.12), ZE, tp[0], 2.2) : O(T.red, 0.2));
                    E.text(pq, 'タバコ', { u: 0.18, v: 0.86, cw: 0.21, ch: 0.72, col: eve ? S.glowing(T.white, ZE, tp[0], 2.2) : O(T.white, 0.3), bold: 0.15, min: 1.6, gap: 0.1 });
                    S.unit({ id: 'end-1/tobacco', kind: 'box', z: ZE, x: tp[0], p: at((ta0 + ta1) / 2, 2.2, 0.06), polys: [rect(pq, 0, 1, 0, 1), rect(tq, 0, 1, 0, 1)], c: pq(0.5, 0.5), r: 0.5 * sc, len: 0.4 * sc, col: css(T.red), shop: null });
                    E.fill(quadA(ta0 - 0.15, ta1 + 0.15, 2.48, 2.52, 0.4), O(T.tin, 0.5, 0.4));
                    E.fill(quadA(ta0 - 0.15, ta1 + 0.15, 2.48, 2.56, 0), O(T.steelDark, -0.2));
                    // the shop's sign standing out from the corner over the road, lettered on both faces: タバコ, シオ (salt)
                    {
                        const sx = -HALF - 0.12, sz0 = ZE - 0.12, sz1 = ZE - 0.78, sy0 = 3.25, sy1 = 5.05, sp = [sx, (sy0 + sy1) / 2, (sz0 + sz1) / 2], ss = E.sc(sp);
                        E.line([sx, 5.2, ZE], [sx, 5.2, sz1 + 0.05], O(T.steelDark, 0), w(0.02), { dry: 0 });
                        E.line([sx, 3.1, ZE], [sx, 3.25, sz0], O(T.steelDark, 0), w(0.02), { dry: 0 });
                        E.box([sx - 0.09, sy0, sz1], [sx + 0.09, sy1, sz0], T.red, { lit: (col, p, k) => O(col, k, 0.3), on: (name, q2) => {
                            if (name !== 'east' && name !== 'west') return;
                            const lq = (u, v) => q2(lerp(0.1, 0.9, u), lerp(0.04, 0.96, v));
                            poly(g, rect(lq, 0, 1, 0, 1), eve ? S.glowing(T.white, ZE, sx, 4) : O(T.white, 0.2));
                            poly(g, rect(lq, 0, 1, 0.66, 1), eve ? S.glowing(T.red, ZE, sx, 4.6) : O(T.red, 0.2));
                            E.text(lq, 'タバコ', { u: 0.14, v: 0.62, cw: 0.72, ch: 0.19, down: true, col: eve ? S.glowing(T.red, ZE, sx, 3.8) : O(T.red, 0), bold: 0.15, min: 1.4 });
                            E.text(lq, 'シオ', { u: 0.2, v: 0.97, cw: 0.6, ch: 0.15, down: true, col: eve ? S.glowing(T.white, ZE, sx, 4.7) : O(T.white, 0.3), bold: 0.15, min: 1.4 });
                            S.unit({ id: 'end-1/sign/' + name, kind: 'box', z: (sz0 + sz1) / 2, x: sx, p: sp, polys: [rect(lq, 0, 1, 0, 1)], c: lq(0.5, 0.5), r: 0.5 * ss, len: 0.3 * ss, col: css(T.red), shop: null });
                        } });
                    }
                    // the meters: the electricity's dial under its glass, the gas meter below, their pipes
                    const ma = 2.35, mq = wq(ma, ma + 0.26, 1.55, 1.95, 0.1);
                    E.box(at(ma, 1.55, 0), at(ma + 0.26, 1.95, 0.1), T.tin, { lit: (col, p, k) => O(col, k + 0.2) });
                    poly(g, P.oval(...mq(0.5, 0.58), sc * 0.08, sc * 0.08, 14), O(T.white, 0.4, 0.2), 0.9);
                    rule(g, mq(0.2, 0.25), mq(0.8, 0.25), O(T.ink, -0.2), w(0.008), { dry: 0 });
                    E.box(at(ma + 0.6, 0.95, 0), at(ma + 0.9, 1.3, 0.2), T.cream, { lit: (col, p, k) => O(col, k) });
                    E.line(at(ma + 0.75, 0.95, 0.1), at(ma + 0.75, 0.25, 0.1), O(T.yellow, 0, 0.2), w(0.03), { dry: 0 });
                    E.line(at(ma + 0.13, 1.55, 0.05), at(ma + 0.13, EAVE - 0.2, 0.05), O(T.ink, -0.2), w(0.016), { dry: 0 });
                    // the avenue's arrow on the corner, an enamel plate of the ward's number under it
                    const aq = wq(0.42, 1.6, 2.7, 2.9, 0.01);
                    poly(g, [aq(0, 0), aq(0.86, 0), aq(1, 0.5), aq(0.86, 1), aq(0, 1)], O(T.navy, 0, 0.6));
                    E.text(aq, 'カモメギンザ', { u: 0.06, v: 0.88, cw: 0.12, ch: 0.76, col: O(T.white, 0.3, 0.6), bold: 0.14, min: 1.6 });
                    const nq = wq(2.0, 2.3, 2.3, 2.5, 0.01);
                    poly(g, rect(nq, 0, 1, 0, 1), O(T.blue, 0.1));
                    E.text(nq, '3-12', { u: 0.12, v: 0.85, cw: 0.2, ch: 0.7, col: O(T.white, 0.3), bold: 0.14, min: 1.4 });
                    // a crate of empties by the wall, a broom against it
                    E.box(at(3.3, 0, 0.05), at(3.75, 0.3, 0.4), T.yellow, { lit: (col, p, k) => O(col, k) });
                    E.box(at(3.33, 0.3, 0.08), at(3.72, 0.58, 0.37), T.red, { lit: (col, p, k) => O(col, k) });
                    E.line(at(4.1, 0, 0.2), at(4.25, 1.4, 0.04), O(T.wood, 0.1), w(0.025), { dry: 0 });
                    P.stroke(g, [G(at(4.05, 0, 0.24)), G(at(4.1, 0.3, 0.18))], w(0.14), O(T.card, 0), { t0: 0.6, t1: 1 });
                } else {
                    // the right corner: a cleaner's plate, and a lamp on a bracket for the mouth
                    const cq = wq(0.45, 0.9, 1.4, 2.6, 0.01);
                    poly(g, rect(cq, 0, 1, 0, 1), O(T.white, 0.2, 0.6));
                    E.text(cq, 'クリーニング', { u: 0.25, v: 0.95, cw: 0.5, ch: 0.145, down: true, col: O(T.blue, 0, 0.6), bold: 0.14, min: 1.4 });
                    const lb = at(0.3, 4.3, 0.75), [lx, ly] = G(lb);
                    E.line(at(0.3, 4.4, 0), lb, O(T.steelDark, 0), w(0.03), { dry: 0 });
                    if (eve) P.glow(g, lx, ly + sc * 0.1, sc * 0.9, sc * 0.9, T.lamp, 0.45, 'screen');
                    P.path(g, P.oval(lx, ly + sc * 0.08, sc * 0.12, sc * 0.1, 12)); g.fillStyle = css(eve ? S.glowing(T.globeOn, ZE, lb[0], 4.3) : O(T.globe, 0.4)); g.fill();
                }
            }, 1, [[xa, 0, ZE - 0.8], [xb, EAVE + 0.6, ZE]]);
        }
    }

    // ------------------------------------------------------------------ the view on screen
    let spare = null;
    // A painting softened by px device pixels: blurred from a copy whose edges run on past the
    // frame (so the blur pulls no dark in at the sides), and whatever gives light kept a glowing
    // shape rather than a smudge (its brightest, blurred wider, laid back over it as light).
    function soften(gg, src, px) {
        const w = src.width, h = src.height, m = Math.ceil(px * 3) + 2;
        const pad = document.createElement('canvas');
        pad.width = w + 2 * m; pad.height = h + 2 * m;
        const p = pad.getContext('2d');
        p.drawImage(src, m, m);
        p.drawImage(src, 0, 0, w, 1, m, 0, w, m); p.drawImage(src, 0, h - 1, w, 1, m, h + m, w, m);
        p.drawImage(src, 0, 0, 1, h, 0, m, m, h); p.drawImage(src, w - 1, 0, 1, h, w + m, m, m, h);
        for (const [sx, sy, dx, dy] of [[0, 0, 0, 0], [w - 1, 0, w + m, 0], [0, h - 1, 0, h + m], [w - 1, h - 1, w + m, h + m]]) p.drawImage(src, sx, sy, 1, 1, dx, dy, m, m);
        gg.save();
        gg.setTransform(1, 0, 0, 1, 0, 0);
        gg.filter = `blur(${px}px)`;
        gg.drawImage(pad, -m, -m);
        // (brightness then contrast: what is under 85 % in a channel goes to nothing, full light stays)
        gg.filter = `brightness(0.54) contrast(12.3) blur(${px * 1.8}px)`;
        gg.globalCompositeOperation = 'screen';
        gg.globalAlpha = 0.45;
        gg.drawImage(pad, -m, -m);
        gg.restore();
    }
    /**
     * The avenue at t. o:
     *   sign(unit) → 0…1   how far each unit is on at this drawing (default: all off)
     *   lamp(bay)  → 0…1   how far each arch's lamps are on (default: all off)
     *   lit: 1             everything on (the evening painting), whatever sign and lamp say
     *   life: false        the painting alone
     *   tv: 'on' | 'snow' | 'off', or (i) → one of them   what the electrical shop's sets show (default 'on')
     *   soft: px           how soft the painting is, in px at 1440 logical (default the view's: 'pave' 8,
     *                      'hip' 16, the others 0); each value is its own cached painting
     * What the painting asks to be drawn live (c.live) gets s = { sign(unit), on(unit id), lamp(bay), eve (0…1), tv }.
     */
    function back(g, env, view, t = 0, o = {}) {
        if (VIEWS[view]?.hour === 'dawn') return dawnBack(g, env, view, t, o);
        const c = cam(view), box = { x: 0, y: 0, w: W, h: H };
        // (both paintings go through the same gouache, so a unit laid from one over the other matches;
        // a view behind a close-up is then softened as a long lens focused on the cast softens it)
        const sp = (L) => Motion.sprite('avenue/' + view + '/' + L, box, env.k, (gg) => { paintView(gg, view, L); P.gouache(gg, 1); });
        const soft = o.soft ?? c.view.soft ?? 0;
        const sp2 = (L) => (soft > 0 ? Motion.sprite('avenue/' + view + '/' + L + '/soft' + soft, box, env.k, (gg) => soften(gg, sp(L).canvas, soft * env.k)) : sp(L));
        const A = sp2(0), B = sp2(1);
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
                m.filter = `blur(${Math.max(1, Math.round(16 * env.k))}px)`;   // a lamp's reach has no edge
                for (let i = 0; i <= NB; i++) {
                    if (bays[i] <= 0.01) continue;
                    m.save();
                    m.beginPath();
                    if (c.along) {
                        const z0 = Math.max(0.9, ribZ(i) - BAY * 0.75), z1 = ribZ(i) + BAY * 0.75, e = (z) => { const s = c.F / c.depth([0, 3.6, z]), ctr = c.pt([0, 3.6, z]); return [ctr[0], ctr[1], 5.6 * s, 6.2 * s]; };
                        const [x, y, rx, ry] = e(z0), [x2, y2, rx2, ry2] = e(z1);
                        m.ellipse(x, y, rx, ry, 0, 0, 6.2832);
                        if (i < NB) m.ellipse(x2, y2, rx2 * 0.8, ry2 * 0.8, 0, 0, 6.2832);
                    } else {
                        // looking across, a bay is the slab of the avenue between its two half bays, as the camera sees it
                        const z0 = ribZ(i) - BAY / 2, z1 = ribZ(i) + BAY / 2, pts = [];
                        for (const x of [-HALF - 1, HALF + 1]) for (const y of [0, EAVE]) for (const z of [z0, z1]) pts.push([x, y, z]);
                        const hull = P.hull(c.poly([pts[0], pts[1], pts[3], pts[2]]).concat(c.poly([pts[4], pts[5], pts[7], pts[6]]), c.poly([pts[0], pts[1], pts[5], pts[4]]), c.poly([pts[2], pts[3], pts[7], pts[6]])));
                        if (hull.length > 2) { m.moveTo(...hull[0]); for (const p of hull) m.lineTo(...p); m.closePath(); }
                    }
                    m.fillStyle = `rgba(255,255,255,${bays[i]})`;
                    m.fill('evenodd');
                    m.restore();
                }
                m.filter = 'none';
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
        // a unit that is not quite on under lamps that are (a tube that flickers): the dusk painting shows through it
        for (const u of c.units) {
            const v = sOn(u);
            if (v > 0.99 || (bays[clamp(Math.round((u.z - Z0) / BAY), 0, NB)] ?? 0) < 0.5) continue;
            g.save();
            g.beginPath();
            for (const p of u.polys) { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); }
            g.clip();
            g.globalAlpha = 1 - v;
            A.draw(g);
            g.restore();
        }
        if (o.life === false) return;
        // each unit's halo, and its smear on the paving under it
        const byId = new Map(c.units.map((u) => [u.id, u]));
        const st = { sign: sOn, on: (id) => (byId.has(id) ? sOn(byId.get(id)) : 0), lamp: (i) => bays[i] ?? 0, eve, tv: o.tv };
        // (the smear is where the unit is mirrored in the glazed paving: looking down the avenue,
        // straight under it; looking across, at its mirror image, if it has a place in the plan)
        const fl = c.poly([[-2.3, 0, c.along ? 1.3 : -0.6], [2.3, 0, c.along ? 1.3 : -0.6], [2.3, 0, END], [-2.3, 0, END]]);
        for (const pass of [0, 1]) {
            g.save();
            if (pass) { P.path(g, fl); g.clip(); }
            for (const u of c.units) {
                const v = sOn(u);
                if (v <= 0.01) continue;
                const k = v * lerp(1, 0.55, eve);
                if (!pass) P.glow(g, u.c[0], u.c[1], u.r * 2.4 + (u.len ?? 0), u.r * 2.4, u.col, 0.42 * k, 'screen');
                else if (c.along) { const fy = 2 * c.pt([0, 0, u.z])[1] - u.c[1]; P.glow(g, u.c[0], fy, u.r * 1.1 + (u.len ?? 0) * 0.6, u.r * 4.2, u.col, 0.3 * k, 'screen'); }
                else if (u.p && c.depth([u.p[0], -u.p[1], u.p[2]]) > 0.5) { const [fx, fy] = c.pt([u.p[0], -u.p[1], u.p[2]]); P.glow(g, fx, fy, u.r * 1.1 + (u.len ?? 0) * 0.6, u.r * 4.2, u.col, 0.3 * k, 'screen'); }
            }
            g.restore();
        }
        for (const l of c.live) l.draw(g, t, st);
    }
    // ------------------------------------------------------------------ the morning (the outro, bars 165–173)
    // Three shots of the avenue waking (the shots are the outro's: segments/outro.js):
    //   wide    bars 165–168: view 'dawn', intro A's camera down the avenue (18.5–24 s): the roof's
    //           lamps go off arch by arch from the far mouth to us, far shutters roll up (the bakery,
    //           the tea and tobacco shop, the butcher), the cat sits on the paving in the sun
    //   row     bars 168–170: rig 'adawn' at the walk's pace past the left row in the sun: the
    //           chemist's, the fishmonger's and the café's shutters roll up one after another on the beats
    //   grocer  bars 170–173: rig 'adawn' at the greengrocer's (L0), opening on his handcart and
    //           drifting back with him: he carries a crate from the cart to his stall and sets it on
    //           the middle tier's last cell; the cat sits before the stall and watches him. He is
    //           drawn only with sideBack's o.grocer (his hands wait on the hand check: see grocerAt)
    // OUT() is the timetable (Song's bars, so it is made on first use).
    let OUTC = null;
    function OUT() {
        if (OUTC) return OUTC;
        const bt = (bar, beat = 0) => Song.B(bar) + (beat * (Song.B(bar + 1) - Song.B(bar))) / 4, beat = (Song.B(169) - Song.B(165)) / 16;
        OUTC = {
            bt, beat,
            shots: { wide: [Song.B(165), Song.B(168)], row: [Song.B(168), Song.B(170)], grocer: [Song.B(170), Song.B(173)] },
            // the arch whose lamps go off at off[i]: the far ones two to a beat, the near ones one a beat
            lampOff: Array.from({ length: NB + 1 }, (_, i) => (i >= 6 ? bt(165, 1 + (13 - i) * 0.5) : bt(165, 6 + (5 - i)))),
            // the shutters that roll up: which, when, over how long (on the beats; on twos)
            rolls: [['L10', bt(165, 2)], ['L8', bt(165, 5)], ['R3', bt(167, 0)], ['L4', bt(168, 1)], ['L3', bt(168, 3)], ['L2', bt(169, 1)]].map(([id, t0]) => ({ id, t0, dur: 1.5 * beat })),
            // the first train, heard and not seen: the cat's ear turns to it
            train: bt(167, 2),
            // the camera of the row and of the grocer's (rig 'adawn', its z at t)
            z: {
                row: (t) => 19.5 - SPEED * (Song.twos(t, Song.B(168)) - Song.B(168)),
                // (it opens on the handcart and drifts back with him to the stall)
                grocer: (t) => 5.8 - 0.12 * (Song.twos(t, Song.B(170)) - Song.B(170)),
            },
        };
        return OUTC;
    }
    const ROLL_TOP = 2.42;
    // how high a rolling shutter's foot is at t (0: down … ROLL_TOP: up in its box): a shove, then it runs up and slows into the box
    function rollY(id, t) {
        const r = OUT().rolls.find((q) => q.id === id);
        if (!r) return DAWN.open0.includes(id) ? ROLL_TOP : 0;
        const tt = Song.twos(t, r.t0), u = clamp((tt - r.t0) / r.dur);
        return u <= 0 ? 0 : ROLL_TOP * (1 - (1 - u) ** 2.2);
    }
    // how far the lamps of arch i are on at t: on, a drawing half on, off
    const lampAt = (i, t) => { const t0 = OUT().lampOff[i]; return t < t0 - 1e-6 ? 1 : Song.twos(t, t0) - t0 < 1 / 12 - 1e-6 ? 0.5 : 0; };
    // the greengrocer's stall: the crates out at the shot's start (the top row of the middle tier's far
    // end is still to come: he brings it out in bar 171) and once he has set it down
    const STALL = { missing: [[3, 1], [2, 0], [3, 0]], brought: [3, 1] };
    const stallAt = (done) => (k, ti) => !STALL.missing.some(([a, b]) => a === k && b === ti && !(done && a === STALL.brought[0] && b === STALL.brought[1]));
    const DAWN_OPEN = () => [...DAWN.open0, ...OUT().rolls.map((r) => r.id)];
    // a long shadow on the paving: prof [[y, half width], …] of what casts it (from its foot up, its width
    // across the rays), stood at [x, z]; cut to the sun's tongue, laid as the sun taken away (multiply)
    function longShadow(g, c, x, z, prof, o = {}) {
        const L = [], R = [];
        for (const [y, w] of prof) { const T = y / RY, cx = x - RX * T, cz = z - T; L.push([cx - w, 0, cz]); R.push([cx + w, 0, cz]); }
        const pts = c.poly([...L, ...R.reverse()]), zn = c.along ? 1.2 : -0.6, xb = (zz) => HALF - RX * (END - zz), za = Math.max(zn, END - (2 * HALF) / RX);
        if (pts.length < 3) return;
        within(g, c.poly([[-HALF, 0, za], [Math.max(-HALF, xb(za)), 0, za], [HALF, 0, END], [-HALF, 0, END]]), () => {
            g.save();
            g.globalCompositeOperation = 'multiply';
            g.filter = `blur(${(Math.max(0.6, (o.soft ?? 1.2) * g.getTransform().a)).toFixed(2)}px)`;
            P.path(g, pts);
            g.fillStyle = css(pc('#bdc7e0'), o.a ?? 1);
            g.fill();
            g.restore();
        });
    }
    // the cat's outline as the sun sees it (from in front), for its shadow
    const CAT_PROF = [[0, 0.1], [0.08, 0.115], [0.16, 0.1], [0.24, 0.075], [0.3, 0.055], [0.33, 0.075], [0.4, 0.07], [0.43, 0.06], [0.45, 0.025], [0.47, 0.012]];
    // the light on a figure at dawn where it stands
    const dawnFig = (x, z, y = 0.9) => { const f = HOURS.dawn.figure(false); return (col, k = 0) => f(pc(col), z, k, y, x); };
    const figCamOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    // the cat: on the paving in the first sun by the greengrocer's, its back to us, facing the light
    const CAT_D = { x: -1.35, z: 6.3 };
    function dawnCat(g, c, t, o = {}) {
        const td = Song.twos(t), x = o.x ?? CAT_D.x, z = o.z ?? CAT_D.z, cam = figCamOf(c);
        longShadow(g, c, x, z, CAT_PROF.map(([y, w]) => [y, w * (o.size ?? 1)]));
        const up = o.up ?? 0, tr = OUT().train, heard = td >= tr + 1 / 12 - 1e-6 && td < tr + 10 / 12 - 1e-6, flick = Math.max(0, Math.sin(td * 2.3 + 0.7)) ** 3;
        Mob.cat(g, cam, x, z, dawnFig(x, z, 0.3), { psi: o.psi ?? 0.1, tail: flick, up, ear: heard ? 1 : 0, look: heard ? 0.35 : o.look ?? 0, shade: -1 });
    }
    // The wide (view 'dawn'): painted as five pictures of the one view (each made once): A every
    // shutter down but the greengrocer's, lamps off; B the same with the lamps on (what it adds to A
    // is laid on through each lit arch's bay, as light); O the shops of OUT().rolls open; C their
    // shutters alone; F whatever stands before the fronts. A shutter rolling up shows O below its
    // foot, and above it its own slats (C) slid up by as much, under what stands before it (F).
    const DLT = new Map();
    function dawnBack(g, env, view, t, o = {}) {
        const c = cam(view), box = { x: 0, y: 0, w: W, h: H }, k = env.k, rolls = OUT().rolls, ids = rolls.map((r) => r.id);
        const pic = (key, po) => Motion.sprite('avenue/' + view + '/' + key, box, k, (gg) => { paintView(gg, view, 1, { hour: 'dawn', stall: stallAt(false), ...po }); P.gouache(gg, 1); });
        const A = pic('a', {}), B = pic('b', { lights: true }), O = pic('o', { open: DAWN_OPEN() });
        const key = view + '@' + k.toFixed(4);
        if (!DLT.has(key)) {
            // what the lamps add: B less A, where it is more (a light, laid with 'lighter')
            const cv = document.createElement('canvas');
            cv.width = A.canvas.width; cv.height = A.canvas.height;
            const x = cv.getContext('2d', { willReadFrequently: true }), da = A.canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height).data, img = B.canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height), db = img.data;
            for (let i = 0; i < db.length; i += 4) { for (let j = 0; j < 3; j++) db[i + j] = Math.max(0, db[i + j] - da[i + j]); db[i + 3] = 255; }
            x.putImageData(img, 0, 0);
            DLT.set(key, cv);
        }
        const LT = DLT.get(key);
        A.draw(g);
        // the shutters rolling up
        const front = (s, a0, a1, y0, y1) => c.poly([[s.side * HALF, y0, s.z0 + a0], [s.side * HALF, y0, s.z0 + a1], [s.side * HALF, y1, s.z0 + a1], [s.side * HALF, y1, s.z0 + a0]]);
        const clipTo = (pts, fn) => { if (pts.length < 3) return; g.save(); P.path(g, pts); g.clip(); fn(); g.restore(); };
        for (const r of rolls) {
            const yb = rollY(r.id, t), s = SHOPS.find((h) => h.id === r.id), len = s.z1 - s.z0;
            if (yb <= 0) continue;
            clipTo(front(s, -0.02, len + 0.02, -0.06, 2.76), () => O.draw(g));
            if (yb >= ROLL_TOP - 1e-3) continue;
            const C = pic('c', { only: 'curtains', rolls: ids }), Fr = pic('f', { only: 'fronts' });
            // (its slats slid up by yb, strip by strip along the front: each strip by its own scale)
            const n = Math.max(4, Math.ceil((len - 0.6) / 0.25));
            for (let j = 0; j < n; j++) {
                const a0 = 0.3 + ((len - 0.6) * j) / n, a1 = 0.3 + ((len - 0.6) * (j + 1)) / n, zm = s.z0 + (a0 + a1) / 2, dy = (c.F * yb) / c.depth([s.side * HALF, 1.2, zm]);
                clipTo(front(s, a0 - 0.004, a1 + 0.004, yb, ROLL_TOP), () => { g.save(); g.translate(0, -dy); C.draw(g); g.restore(); });
            }
            clipTo(front(s, 0, len, 0, 2.8), () => Fr.draw(g));
        }
        // the lamps still on: their light through each lit arch's bay (the far ones inside the near ones)
        const on = Array.from({ length: NB + 1 }, (_, i) => lampAt(i, t));
        if (on.some((v) => v > 0)) {
            const cv = g.canvas;
            if (!spare) spare = document.createElement('canvas');
            if (spare.width !== cv.width || spare.height !== cv.height) { spare.width = cv.width; spare.height = cv.height; }
            const m = spare.getContext('2d');
            m.setTransform(1, 0, 0, 1, 0, 0);
            m.globalCompositeOperation = 'source-over';
            m.clearRect(0, 0, spare.width, spare.height);
            m.setTransform(g.getTransform());
            m.filter = `blur(${Math.max(1, Math.round(16 * env.k))}px)`;
            for (let i = 0; i <= NB; i++) {
                if (on[i] <= 0.01) continue;
                const z0 = Math.max(0.9, ribZ(i) - BAY * 0.75), z1 = ribZ(i) + BAY * 0.75, e = (z) => { const s = c.F / c.depth([0, 3.6, z]), ctr = c.pt([0, 3.6, z]); return [ctr[0], ctr[1], 5.6 * s, 6.2 * s]; };
                const [x, y, rx, ry] = e(z0), [x2, y2, rx2, ry2] = e(z1);
                m.beginPath();
                m.ellipse(x, y, rx, ry, 0, 0, 6.2832);
                if (i < NB) m.ellipse(x2, y2, rx2 * 0.8, ry2 * 0.8, 0, 0, 6.2832);
                m.fillStyle = `rgba(255,255,255,${on[i]})`;
                m.fill('evenodd');
            }
            m.filter = 'none';
            m.globalCompositeOperation = 'source-in';
            m.setTransform(1, 0, 0, 1, 0, 0);
            m.drawImage(LT, 0, 0, spare.width, spare.height);
            g.save();
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.globalCompositeOperation = 'lighter';
            g.drawImage(spare, 0, 0);
            g.restore();
            // each lit lamp throws a star, as lights do through this film's filter
            for (const l of c.lamps) if (on[l.bay] > 0 && l.r > 6) CelFilm.sparkle(g, l.x, l.y, l.r * (2.2 + 1.0 * on[l.bay]), t, { color: '#fff3d6', rot: 0.4, alpha: 0.4 * on[l.bay], twinkle: 0.25, seed: l.bay * 2 + (l.side > 0 ? 1 : 0) });
        }
        // the sun's glare at the far mouth's right edge, a star through the filter
        {
            const p = c.pt([HALF - 0.05, 1.3, END]);
            CelFilm.sparkle(g, p[0] + 4, p[1], 70, t, { color: '#fff6dc', rot: 0.4, alpha: 0.55, twinkle: 0.15, seed: 77 });
        }
        if (o.life === false) return c;
        // the cat on the paving in the sun: it looks up when the lamps over it go off
        const after = (t0) => (t >= t0 + 2 / 12 - 1e-6 ? 1 : t >= t0 + 1 / 12 - 1e-6 ? 0.5 : 0);
        if (o.cat !== false) dawnCat(g, c, t, { up: after(OUT().lampOff[1]) });
        return c;
    }

    /** The view's units, the farthest first (the dusk painting is made if it has not been yet). */
    function units(env, view) {
        Motion.sprite('avenue/' + view + '/0', { x: 0, y: 0, w: W, h: H }, env.k, (gg) => { paintView(gg, view, 0); P.gouache(gg, 1); });
        return cam(view).units;
    }
    /** Where a point of the avenue is on screen: → { x, y, s (logical units a metre), depth }. */
    const at = (view, x, z, y = 0) => (RIGS[view] ? sideCam(RIGS[view], 0).P({ x, y, z }) : cam(view).P({ x, y, z }));

    // ------------------------------------------------------------------ the walk seen from the side
    // A RIG is a camera that tracks along z beside the walk, level, looking straight across (look
    // +1: at the right row, x > 0, from the walker's right as he walks out towards −z, so he walks
    // screen-right and shows his right side; −1 the other way). Its painting is not one
    // picture but PIECES: every item of the plan (a house, a stall, a sign, a column) is painted
    // once, as the rig sees it when the item is in the middle of the frame, into a sprite of its
    // own, and the ground in strips 6 m long. On screen a piece slides by f·Δz/d, the nearer the
    // faster (a plane square to the camera moves as a whole), and a strip of ground by a shear (a
    // level floor seen square on slides row by row, exactly: Δu = Δz·(v − cy)/eye height). So the
    // pan is the long painting slid on ones that a cel pan is, its layers at their own speeds.
    // What else a rig sees (the road beyond the mouth: sets/road.js) is a WORLD added to WORLDS.
    //   x, y: the eye's; f, cx, cy; near: nothing nearer than this along the axis is painted;
    //   split: the depth that parts the layer behind the walker from the one in front of him;
    //   soft: px of softness (a low lens focused on the feet)
    const RIGS = {
        // the walk out of the avenue and down the station road (intro B, bars 29–48): the eye 2.4 m
        // to the right of the walker (who keeps 0.6 m right of the middle: x = −0.6, as he walks
        // towards −z), at 1.2 m, looking +x at the right row and then the road's houses beyond it
        side: { name: 'side', x: -3.0, y: 1.2, f: 1000, cx: 720, cy: 540, near: 1.0, look: 1, split: 2.4 },
        // the trainers' insert (bar 31): 0.3 m up, 1 m to the right of his feet (x −0.6), the paving sliding
        low: { name: 'low', x: -1.6, y: 0.3, f: 1000, cx: 720, cy: 400, near: 0.4, look: 1, split: 1.0, soft: 5 },
        // the reels' insert (bar 33, out on the road at dusk): 'hip''s lens and horizon, 1 m to his
        // right at the walkman's height, looking +x, painted far out of focus as 'hip' is
        reels: { name: 'reels', x: -1.6, y: 0.92, f: 1800, cx: 720, cy: 800, near: 1.4, look: 1, split: 1.0, soft: 16 },
    };
    const PAD = 1200, STEP = 1, CHUNK = 6, SPEED = 0.62 * 147.7 / 60;   // the walk: a step a beat, 0.62 m a step
    // (the sky's azimuth of the plan's +z: the avenue's far mouth looks at the sunset, see mouth())
    const AZ_Z = Sky.SUN - 6;
    function sideCam(rig, zc, pad = 0) {
        return makeCam(rig.name, { eye: [rig.x, rig.y, zc], target: [rig.x + rig.look, rig.y, zc], f: rig.f, cx: rig.cx + pad, cy: rig.cy, near: rig.near, rig: rig.name });
    }
    /** The walk's camera z at t (it keeps Riku in the middle): out of the avenue, passing the gate's pier in bar 32. */
    const sideZ = (t) => 1.5 - SPEED * (t - Song.B(32));
    const WORLDS = [], WORLDS_ALL = WORLDS;
    // which worlds a rig sees: those it names (rig.worlds), else every world that is not kept for
    // rigs of its own (world.rigs). (The journey's four worlds, registered with a span and no such
    // list, were painted into the walk's pans too: a rice field, a sea wall and a railway fence
    // stood on the far lane of the station road, the road showing between them, and their skies
    // lay over the road's: «transparent streets».)
    const sees = (rig, w) => (rig.worlds ? rig.worlds.includes(w.name) : !w.rigs || w.rigs.includes(rig.name));
    let scratch = null, lscratch = null;
    // the tight bounds of what was painted on the scratch inside a box of it (logical), as a sprite
    // (grade: what the world does to its night painting's pieces after the gouache, if anything;
    // lsg: the same thing painted with its lights on a second scratch, handed to grade with it, the
    // piece's bounds being those of both)
    function cut(sg, env, x0, y0, x1, y1, grade = null, lsg = null) {
        const k = env.k, cw = sg.canvas.width, ch = sg.canvas.height;
        const X0 = clamp(Math.floor(x0 * k), 0, cw), Y0 = clamp(Math.floor(y0 * k), 0, ch), X1 = clamp(Math.ceil(x1 * k), 0, cw), Y1 = clamp(Math.ceil(y1 * k), 0, ch);
        if (X1 - X0 < 1 || Y1 - Y0 < 1) return null;
        const w = X1 - X0;
        let a = w, b = Y1 - Y0, e = -1, f = -1;
        for (const s of lsg ? [sg, lsg] : [sg]) {
            const d = s.getImageData(X0, Y0, X1 - X0, Y1 - Y0).data;
            for (let y = 0; y < Y1 - Y0; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 2) { if (x < a) a = x; if (x > e) e = x; if (y < b) b = y; if (y > f) f = y; }
        }
        if (e < 0) return null;
        const crop = (s) => {
            const cv = document.createElement('canvas');
            cv.width = e - a + 3; cv.height = f - b + 3;
            const cg = cv.getContext('2d', { willReadFrequently: true });
            cg.drawImage(s.canvas, X0 + a - 1, Y0 + b - 1, cv.width, cv.height, 0, 0, cv.width, cv.height);
            cg.setTransform(k, 0, 0, k, 0, 0);
            P.gouache(cg, 1);
            return cg;
        };
        const pg = crop(sg), pc0 = pg.canvas;
        if (grade) grade(pg, k, lsg ? crop(lsg) : null);
        return { canvas: pc0, x: (X0 + a - 1) / k, y: (Y0 + b - 1) / k, w: pc0.width / k, h: pc0.height / k };
    }
    // the screen box (on the scratch) of a box of the plan, with a margin
    function screenBox(c, b, m = 120) {
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const x of [b[0][0], b[1][0]]) for (const y of [b[0][1], b[1][1]]) for (const z of [b[0][2], b[1][2]]) {
            const q = c.cc([x, y, z]), dd = Math.max(0.3, q[2]), u = c.cx + (c.F * q[0]) / dd, v = c.cy - (c.F * q[1]) / dd;
            x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v);
        }
        return [x0 - m, y0 - m, x1 + m, y1 + m];
    }
    // The pieces of a rig in one of the two paintings (cached per rig, painting and resolution).
    const PIECES = new Map();
    function piecesOf(rig, L, env) {
        const key = rig.name + '/' + L + '@' + env.k.toFixed(4);
        if (PIECES.has(key)) return PIECES.get(key);
        const k = env.k, out = { items: [], ground: [] };
        if (!scratch) scratch = document.createElement('canvas');
        scratch.width = Math.ceil((W + 2 * PAD) * k); scratch.height = Math.ceil(H * k);
        const sg = scratch.getContext('2d', { willReadFrequently: true });
        const wipe = (s) => { s.setTransform(1, 0, 0, 1, 0, 0); s.globalAlpha = 1; s.globalCompositeOperation = 'source-over'; s.filter = 'none'; s.clearRect(0, 0, s.canvas.width, s.canvas.height); s.setTransform(k, 0, 0, k, 0, 0); };
        const clear = () => wipe(sg);
        // (a world whose night painting is made twice, without its lights and with them, as the
        // crossing's is: the second on this scratch. Its ground(…, lg) says it painted lg by
        // returning true; an item carries light(), its painting with its lights on lg)
        if (L && !lscratch) lscratch = document.createElement('canvas');
        if (L) { lscratch.width = scratch.width; lscratch.height = scratch.height; }
        const lg = L ? lscratch.getContext('2d', { willReadFrequently: true }) : null;
        FW = W + 2 * PAD; FH = H;
        try {
            for (const world of WORLDS) {
                // (a rig may see only some worlds: rig.worlds; a world's spans may differ by painting)
                if (!sees(rig, world)) continue;
                const spans = (world.spans ? world.spans(rig, L) : [world.span(rig)]).filter(([za, zb]) => zb > za);
                // (an item belongs to one span: the one its station is in, else the nearest. Painted in
                // two, its two copies share an id, and the dusk painting of one was drawn with the
                // other's move: a ghost of it, elsewhere)
                const nightGr = L && world.grade ? world.grade : null;
                const homeOf = (st) => { let h = null, e0 = Infinity; for (const sp of spans) { const e = Math.abs(clamp(st, sp[0], sp[1]) - st); if (e < e0 - 1e-9) { e0 = e; h = sp; } } return h; };
                for (const [za, zb] of spans) {
                    // the ground, strip by strip (a low eye's strips are shorter: the frame's bottom row
                    // is close, and a strip must be painted wide enough there to cover it from any z it is seen from)
                    const chunk = Math.min(rig.chunk ?? CHUNK, (1.8 * (rig.cx + PAD) * rig.y) / (H - rig.cy));
                    for (let z0 = za; z0 < zb - 1e-6; z0 += chunk) {
                        const z1 = Math.min(zb, z0 + chunk), zs = (z0 + z1) / 2, c = sideCam(rig, zs, PAD);
                        clear();
                        if (lg) wipe(lg);
                        const lit = world.ground(sg, c, L, z0, z1, lg) === true && nightGr;
                        const pc0 = cut(sg, env, 0, Math.max(0, rig.cy - 40), W + 2 * PAD, H, nightGr, lit ? lg : null);
                        if (pc0) out.ground.push({ ...pc0, x: pc0.x - PAD, zs, z0, z1, world: world.name });
                    }
                    // the items: each painted from the station where it is in the middle of the frame
                    const stationOf = (it) => {
                        if (it.at !== undefined) return it.at;
                        if (it.tag === 'sign') return it.p[2] + (world.signAt ?? 2.0) * -rig.look;
                        const b = it.box;
                        return b ? (b[0][2] + b[1][2]) / 2 : it.p[2];
                    };
                    const depthOf = (c, it) => {
                        if (!it.zkey || !it.box) return c.depth(it.zkey ? [it.x0, 1, it.p[2]] : it.p);
                        let d = 1e9;
                        for (const x of [it.box[0][0], it.box[1][0]]) d = Math.min(d, c.depth([x, 0, it.p[2]]));
                        return d;
                    };
                    const paint = (c, zs, it, units) => {
                        clear();
                        const n0 = units.length, lit = !!(nightGr && it.light);
                        it.draw();
                        if (lit) { wipe(lg); it.light(); }
                        const pb = screenBox(c, it.box ?? [[it.p[0] - 1.5, 0, it.p[2] - 1.5], [it.p[0] + 1.5, Math.max(3.5, it.p[1] + 1.5), it.p[2] + 1.5]], 160);
                        const pc0 = cut(sg, env, Math.max(0, pb[0]), Math.max(0, pb[1]), Math.min(W + 2 * PAD, pb[2]), Math.min(H, pb[3]), nightGr, lit ? lg : null);
                        if (!pc0) return null;
                        return { ...pc0, x: pc0.x - PAD, zs, d: depthOf(c, it), first: it.first, id: it.id, tag: it.tag, mv: it.mv, world: world.name, units: units.slice(n0).map((u) => ({ ...u, c: [u.c[0] - PAD, u.c[1]] })) };
                    };
                    const got = new Map(), redo = new Map();
                    // (a rig may paint its items from stations closer together: rig.step)
                    const step = rig.step ?? STEP;
                    for (let zs = za; zs <= zb + 1e-6; zs += step) {
                        const c = sideCam(rig, zs, PAD), units = [];
                        world.items(sg, c, L, units, (items) => {
                            for (const it of items) {
                                if (got.has(it.id)) continue;
                                const st = stationOf(it);
                                if (homeOf(st)[0] !== za) continue;
                                if (Math.abs(st - zs) > step / 2 + 1e-6 && !(st < za && zs === za) && !(st > zb && zs + step > zb + 1e-6)) continue;
                                const pce = paint(c, zs, it, units);
                                if (!pce) { got.set(it.id, null); continue; }
                                got.set(it.id, pce);
                                // (a thing whose painting is centred elsewhere, as a long awning is, is painted again from there)
                                if (it.tag !== 'sign' && it.at === undefined && !it.mv) { const zm = zs - (rig.look * (pce.x + pce.w / 2 - rig.cx) * pce.d) / rig.f; if (Math.abs(zm - zs) > 0.9) redo.set(it.id, zm); }
                            }
                        }, lg);
                    }
                    for (const [id, zm] of redo) {
                        const zs = Math.round(zm * 4) / 4, c = sideCam(rig, zs, PAD), units = [];
                        world.items(sg, c, L, units, (items) => { const it = items.find((i) => i.id === id); if (it) { const pce = paint(c, zs, it, units); if (pce) got.set(id, pce); } }, lg);
                    }
                    for (const pce of got.values()) if (pce) out.items.push(pce);
                }
            }
        } finally { FW = W; FH = H; }
        out.items.sort((a, b) => b.d - a.d || b.first - a.first);
        out.byId = new Map(out.items.map((p) => [p.world + '/' + p.id, p]));
        PIECES.set(key, out);
        return out;
    }
    // the avenue as a world of the rigs: the left (or right) row from the mouth to the far end
    WORLDS.push({
        name: 'avenue', signAt: 2.0,
        span: (rig) => [-0.4, Math.min(END, ({ low: 12, reels: 3.5 })[rig.name] ?? 18)],
        items: (g, c, L, units, sink) => paintView(g, null, L, { cam: c, sink, units }),
        ground: (g, c, L, z0, z1) => paintView(g, null, L, { cam: c, floor: [Math.max(-0.4, z0), z1] }),
        mix: () => 1,
        live: (rig, zc, t) => avenueLife(rig, zc, t),
        onGround: (g, rig, c) => glaze(g, rig, c),
    });
    // The avenue at an hour as a world of its own rigs ('anight': chorus 2's run past the right
    // row at night). Each item and strip of ground is painted twice, without the lights and with
    // them (the second handed to the grade as its light: Road.gradeNight, the crossing's grade);
    // the two paintings' items are matched by their ids, which do not depend on the light.
    function hourItems(g, c, hour, units, sink, lg, o = {}) {
        let base = null;
        paintView(g, null, 1, { ...o, cam: c, hour, units, sink: (items) => { base = items; } });
        if (lg) {
            const byId = new Map();
            paintView(lg, null, 1, { ...o, cam: c, hour, lights: true, units: [], sink: (items) => { for (const it of items) byId.set(it.id, it); } });
            for (const it of base) { const l = byId.get(it.id); if (l) it.light = () => l.draw(); }
        }
        return sink(base);
    }
    function hourGround(g, c, hour, z0, z1, lg, o = {}) {
        const fl = [Math.max(-0.4, z0), z1];
        paintView(g, null, 1, { ...o, cam: c, hour, floor: fl });
        if (!lg) return false;
        paintView(lg, null, 1, { ...o, cam: c, hour, floor: fl, lights: true });
        return true;
    }
    const gradeOf = () => (g, k, light) => { if (typeof Road !== 'undefined' && Road.gradeNight) Road.gradeNight(g, k, light); };
    // the night run: the walk's camera (rig 'side') at the run's pace, from camera z 4 to 26
    RIGS.anight = { ...RIGS.side, name: 'anight', worlds: ['anight'], chunk: 4 };
    const NIGHT_SPAN = [0, 26];
    WORLDS.push({
        name: 'anight', signAt: 2.0,
        spans: (rig, L) => (rig.name === 'anight' && L ? [NIGHT_SPAN] : []),
        items: (g, c, L, units, sink, lg) => hourItems(g, c, 'night', units, sink, lg),
        ground: (g, c, L, z0, z1, lg) => hourGround(g, c, 'night', z0, z1, lg),
        mix: () => 1,
        grade: gradeOf(),
    });
    // The morning past the left row (rig 'adawn': the walk's camera from the right row's side of the
    // paving, looking −x at the fronts in the sun; +z is to screen right): its two paintings are the
    // avenue as the morning starts (L 0: only the greengrocer open) and once the shops of OUT().rolls
    // are open (L 1); a house whose shutter rolls up is drawn from both (pieceDraw), the rest from the second.
    RIGS.adawn = { name: 'adawn', x: 3.0, y: 1.2, f: 1000, cx: 720, cy: 540, near: 1.0, look: -1, split: 2.4, worlds: ['adawn'], chunk: 4 };
    const DAWN_SPAN = [0, 27];
    WORLDS.push({
        name: 'adawn', signAt: 2.0,
        spans: (rig) => (rig.name === 'adawn' ? [DAWN_SPAN] : []),
        items: (g, c, L, units, sink) => hourItems(g, c, 'dawn', units, sink, null, { open: L ? DAWN_OPEN() : DAWN.open0, stall: stallAt(false) }),
        ground: (g, c, L, z0, z1) => { hourGround(g, c, 'dawn', z0, z1, null); return false; },
        mix: () => 1,
        pieceDraw: (out, pb, sets, mo, t, st) => dawnPiece(out, pb, sets, mo, t, st),
        onGround: (g, rig, c, t, st) => dawnOnGround(g, rig, c, t, st),
        live: (rig, zc, t, st) => dawnLive(rig, zc, t, st),
    });
    function dawnPiece(out, pb, sets, mo, t, st) {
        if (!pb.tag || !pb.tag.startsWith('house/')) return false;
        const id = pb.tag.slice(6), r = OUT().rolls.find((q) => q.id === id);
        if (!r) return false;
        const yb = rollY(id, t), pa = sets[0]?.byId.get(pb.world + '/' + pb.id), rig = st.rig, c = st.c;
        const draw = (p, dy = 0) => { out.save(); out.transform(mo.ka, 0, mo.b, 1, rig.cx * (1 - mo.ka) + mo.a - mo.b * rig.cy, -dy); out.drawImage(p.canvas, p.x, p.y, p.w, p.h); out.restore(); };
        if (yb <= 0 && pa) { draw(pa); return true; }
        draw(pb);
        if (yb >= ROLL_TOP - 1e-3 || !pa) return true;
        // the shutter above its foot: the one painted down, slid up by yb (a front is square to the rig: one shift)
        const s = SHOPS.find((h) => h.id === id), x = s.side * HALF, dy = (c.F * yb) / c.depth([x, 1.2, s.z0]);
        out.save();
        P.path(out, c.poly([[x, yb, s.z0 + 0.296], [x, yb, s.z1 - 0.296], [x, ROLL_TOP, s.z1 - 0.296], [x, ROLL_TOP, s.z0 + 0.296]]));
        out.clip();
        draw(pa, dy);
        out.restore();
        return true;
    }
    // The greengrocer's shot (bars 170–173). The cat has come along the paving and sits before the
    // stall, its back to us (it faces the shop, −x), watching him. He comes in from screen right
    // with a crate from his handcart (CART), walks to the stall's far end, stops square to it and
    // bends to set the crate on the middle tier's last cell, then squares it and looks down at the cat.
    //
    // The view of his hands, from the body and the camera (skill hands, step 0). He faces −z (his
    // left is +x, towards the camera, which looks −x from x 3.0 at hip height): we see his LEFT
    // side. The crate (0.40 across him, 0.52 along his way, 0.22 high) is carried before his belly
    // by its two side walls, the upper arms hanging, the forearms forward and about level.
    //
    // The grip follows a photograph: a farmer carrying an open produce crate of greens in front of
    // him by its side walls (Pexels 13834295, «Man Carrying a Red Plastic Crate», by Anibal Pabon).
    // It is seen from his right side, his right hand on the near wall; the grocer's left hand from
    // his left is the same view of the same grip in the body's mirror (the photograph mirrored, the
    // right hand made a left one). Read under a grid (private/refs/, out of the repo):
    //   - the hand is hooked over the near wall's rim at the crate's BACK end, the little finger a
    //     couple of centimetres from the back corner;
    //   - the back of the hand faces the camera and slopes down and forward from the wrist, which
    //     is over the rim and a little inside it;
    //   - the knuckles are just outside the wall, about level with the rim (a centimetre under
    //     it), the index's highest and farthest forward; the rim sits in the hand's crotch, the
    //     web between the thumb and the index on it (seen from in front, no daylight between them);
    //   - the four fingers are pressed together and curled down the wall's outer face, their tips
    //     on it a third to a half of the hand below the rim (the wall is 22 cm: well above its foot);
    //   - no thumb: it is over the rim, pressing the inner face, hidden by the wall.
    // Handedness: left hand, palm down onto the rim, fingers forward and out over it: the thumb's
    // side is forward and up (v = w × u), the index the forward finger; the thumb is inside, hidden.
    // The right hand does the same on the far wall: hidden by the crate but for its forearm and the
    // knuckles over the far rim (drawn first, everything else over it).
    // The hand is cast/hand3.js's model posed to that photograph: its pose, the hand's axes and the
    // wrist's place were fitted on Hand3's own bones (no bone into the wall, the pads on its outer
    // face, the fingers touching their neighbours, the web and the palm touching the rim, the
    // thumb's pad on the inner face).
    // Its size is the one Mob gives every walker's hands (Hand3's 0.97, 17.5 cm): at 2x it is
    // 55 px from the wrist to the middle fingertip against his face's 49 from the chin to the
    // fringe, 1.13 times (at 1.12 it was 64 px, 1.3 times: a big hand for his face).
    // Once the crate is down and squared he lets go (bar 172's downbeat): the hand comes up off the
    // rim and hangs easy just outside it, the fingers curled, while he stays bent over the crate.
    const GROCER = { build: 'man', legs: 'trousers', trousers: 'navy', wear: 'tee', top: '#ebe5da', loose: 0.03, sleeve: 'short', hair: 'short', hairCol: 'hair', shoe: 'sneaker', shoeCol: 'white', soleCol: 'shoeDark', taper: 0.95 };
    // The two holds of his left hand, in the wall's own frame: x out of the wall's outer face, y up
    // from the rim's top, z along the wall from where the middle finger's knuckle sits (HOLD.back
    // before the crate's back end). at: the wrist; u: the way the back of the hand runs from the
    // wrist; w: the way it faces. The right hand is their mirror on the far wall.
    const HOLD = {
        back: 0.065,
        grip: {
            at: [-0.0146, 0.0547, 0.0285], u: [0.5255, -0.8095, -0.2617], w: [0.8171, 0.566, -0.11],
            pose: { index: [37.6, 10, 27.1, -14.1], middle: [37.9, 10.3, 27.1, -4.3], ring: [38.2, 10.6, 27.1, 5.3], little: [38.5, 10.9, 27.1, 17.8], thumb: { out: -11.3, down: 31.4, nail: [0.2, 0.2, -0.95], bend: [2.6, 0.7] } },
        },
        // (let go: lifted off the rim and hanging easy just outside it, the fingers curled, the tips 2–5 cm over the rim)
        free: {
            at: [0.0594, 0.1435, 0.035], u: [0.1201, -0.9607, -0.2502], w: [1, 0.1, 0],
            pose: { index: [30, 48, 24, -11], middle: [31, 50, 25, -4], ring: [32, 52, 25, 3], little: [33, 54, 25, 14], thumb: { out: 26, down: 30, nail: [0, 0.75, 0.66], bend: [12, 18] } },
        },
    };
    const CRATE = { w: 0.4, l: 0.52, h: 0.22 };
    // (a short stride with the load: the walk ends with his feet passing, so the stand that follows is the next drawing of it)
    const GR = { x: -2.88, zA: 8.45, zB: 6.58, stride: 1.07, rest: { z: 6.15, y: 0.5 }, B: { upper: 0.295, fore: 0.255, size: 0.97 } };
    const CAT_G = { x: -1.15, z: 5.55 };
    // where he is at t: his place and pose, the crate's box, his two hands
    function grocerAt(t) {
        const O = OUT(), bt = O.bt, td = Song.twos(t), T0 = O.shots.grocer[0], T1 = bt(171, 0), T2 = bt(171, 2), T3 = bt(171, 3), T4 = bt(172, 2), TL = bt(172, 0);
        let z = GR.zB, ph, stoop, u;
        if (td < T1) {
            // (the walk: steady, slowing over its last stride onto both feet)
            const k = clamp((td - T0) / (T1 - T0)), e = k < 0.7 ? k / 0.85 : 0.7 / 0.85 + (1 - 0.7 / 0.85) * (1 - (1 - (k - 0.7) / 0.3) ** 2);
            z = lerp(GR.zA, GR.zB, e); ph = (GR.zA - z) / GR.stride; stoop = 0.05; u = 0;
        } else { u = smooth(T1, T2, td); stoop = lerp(0.05, 0.82, u); }
        // (once it is down he squares it, a push of 2 cm to the wall, lets go on the next downbeat and stays bent over it)
        const push = td >= T3 ? 0.02 : 0, look = td >= T4 ? 1 : 0, free = smooth(TL, TL + O.beat / 2, td);
        const o = { psi: Math.PI, ph, stride: GR.stride, stoop };
        const [sl, sr] = Mob.shoulders(GROCER, GR.x, z, o), shY = (sl[1] + sr[1]) / 2;
        // the crate: carried before his belly (its back end 0.18 m before his middle), the forearms
        // about level along its walls, and lowered onto the cell; it rises and falls with his walk
        const carry = { zc: z - 0.18 - CRATE.l / 2, y0: shY - 0.585 }, rest = { zc: GR.rest.z, y0: GR.rest.y };
        const zc = lerp(carry.zc, rest.zc, u), y0 = lerp(carry.y0, rest.y0, u), xc = GR.x - push;
        const box = { x0: xc - CRATE.w / 2, x1: xc + CRATE.w / 2, y0, y1: y0 + CRATE.h, z0: zc - CRATE.l / 2, z1: zc + CRATE.l / 2 };
        return { z, o: { ...o, turn: look ? -0.45 : 0, up: look ? -0.35 : 0 }, box, L: holdAt(box, 1, sl, free), R: holdAt(box, -1, sr, free), u, look, free };
    }
    // an arm whose hand holds a crate's side wall at its rim, as HOLD gives it (free: 0 the grip … 1
    // let go); sd +1: the wall at +x (his left hand), −1: the far wall (his right, the mirror)
    function holdAt(b, sd, shoulder, free = 0) {
        // (letting go goes in two moves, so that nothing passes through the wall: first straight up off
        // the rim, the thumb out of the crate and the fingers up its face; then out and easy)
        const A = HOLD.grip, B = HOLD.free, k1 = clamp(free * 2), k2 = clamp(free * 2 - 1), m = (p, q) => p.map((x, i) => lerp(x, q[i], k2)), side = (p) => [sd * p[0], p[1], p[2]];
        const at = m([A.at[0], A.at[1] + 0.08 * k1, A.at[2]], B.at), xo = sd > 0 ? b.x1 : b.x0, zk = b.z1 - HOLD.back;
        return Hand3.place({ shoulder, wrist: [xo + sd * at[0], b.y1 + at[1], zk + at[2]], u: side(m(A.u, B.u)), w: side(m(A.w, B.w)), pose: k2 > 0 ? Hand3.blend(A.pose, B.pose, k2) : A.pose, side: sd > 0 ? 'left' : 'right', upper: GR.B.upper, fore: GR.B.fore, size: GR.B.size, swivel: [sd * 0.45, -1, 0.05] });
    }
    // the crate he carries, with its aubergines (the cell's goods), drawn in the rig's camera
    function liveTools(g, c) {
        const dz = (z, x = 0, y = 1.2) => c.depth([x, y, z]), light = HOURS.dawn.light(false);
        const S = { hour: 'dawn', light, lightD: light, glowing: HOURS.dawn.glowing, inside: light, sAt: (z, x, y) => c.F / Math.max(0.5, dz(z, x, y)), dz, unit() {}, live() {} };
        return tools(g, c, S);
    }
    function carriedCrate(E, b) {
        crate(E, [b.x0, b.y0, b.z0], [b.x1, b.y1, b.z1], T.card, 'card', { mark: T.blue });
        lying(E, b.x0 + 0.05, b.x1 - 0.05, b.z0 + 0.03, b.z1 - 0.03, b.y1 - 0.02, 6, T.violet, T.leafDark, { w: 0.06, seed: 'g13' });
        crate(E, [b.x0, b.y0, b.z0], [b.x1, b.y1, b.z1], T.card, 'card', { mark: T.blue, walls: true });
    }
    function grocerHand(g, c, arm, L, seed, behind = []) {
        // A hand a few dozen pixels long (35 px from the wrist to the fingertips in the film):
        // Hand3's small hand (arm.few: its gaps closed, its longest lines only), inked by inkHand.
        const V = Hand3.view(c), o = { fill: css(L(SKIN, 0.2)), shade: css(L(SKIN, -0.8)), ink: css(L(pc('#5a4048'), 0)), seed, light: V.dir([0.12, 0.45, 1]), behind: behind.map(V.box) };
        inkHand(g, Hand3.drawing(V.arm({ ...arm, few: true }), V.cam, o), o, true);
    }
    // A drawing of Hand3's (Hand3.drawing) painted as Hand3.draw paints it, inked here: one contour
    // round the whole hand, the paint's own edge (Hand3's outline breaks where a piece of it between
    // two lines is too short to keep, or where its walk merges the outline into a line beside it:
    // an open notch at the little finger), and its lines inside. small: a hand a few dozen pixels
    // long, where a finger is 4 px wide and three contour-weight lines the fingers' whole length
    // leave slivers of skin between dark bands (a fork): there the lines between the fingers
    // pressed together are drawn as an animator draws a small hand's, one fine line between each
    // pair from the tips up their last two joints, fading out towards the knuckles, the back of
    // the hand one piece. (Specks of skin, and pinholes through it, a fiftieth of the hand's area
    // or less, are left out: a knuckle's top peeking over a rim, inked round, is a dark ring.)
    function inkHand(g, R, o, small) {
        const trace = (S) => { g.beginPath(); for (const q of S) { g.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) g.lineTo(q[i][0], q[i][1]); g.closePath(); } };
        const area = (q) => Math.abs(q.reduce((a, p, i) => { const r = q[(i + 1) % q.length]; return a + p[0] * r[1] - r[0] * p[1]; }, 0) / 2), A0 = Math.max(0, ...R.skin.map(area));
        const skin = R.skin.filter((q) => area(q) >= 0.02 * A0);
        trace(skin); g.fillStyle = o.fill; g.fill('evenodd');
        g.save(); trace(skin); g.clip('evenodd'); trace(R.shade); g.fillStyle = o.shade; g.fill('evenodd'); g.restore();
        skin.forEach((q, i) => Cel.stroke(g, q.concat([q[0]]), { w: Cel.LINE, color: o.ink, seed: o.seed + 'o' + i, taper: [0, 0], tip: 1 }));
        const lenOf = (q) => q.reduce((l, p, i) => (i ? l + Math.hypot(p[0] - q[i - 1][0], p[1] - q[i - 1][1]) : 0), 0);
        R.ink.forEach((p, i) => {
            if (p.outline >= 0.5) return;
            if (!small || p.closed) { Cel.stroke(g, p.closed ? p.pts.concat([p.pts[0]]) : p.pts, { w: Cel.LINE, color: o.ink, seed: o.seed + i, taper: [p.free[0] ? 0.16 : 0, p.free[1] ? 0.16 : 0], tip: 0.3 }); return; }
            // (a line inside: its end at the tips is the one that meets the outline; 55% of it kept from there)
            const pts = p.free[1] && !p.free[0] ? p.pts.slice().reverse() : p.pts, keep = 0.55 * lenOf(pts);
            let l = 0, k = 0;
            for (let m = pts.length - 1; m > 0; m--) { l += Math.hypot(pts[m][0] - pts[m - 1][0], pts[m][1] - pts[m - 1][1]); if (l >= keep) { k = m - 1; break; } }
            Cel.stroke(g, pts.slice(Math.min(k, pts.length - 2)), { w: Cel.FINE * 0.75, color: o.ink, seed: o.seed + i, taper: [0.5, 0], tip: 0.3 });
        });
    }
    function grocerLive(g, c, t) {
        const G = grocerAt(t), b = G.box, Lf = dawnFig(GR.x, G.z, 1.0), cam = figCamOf(c), E = liveTools(g, c);
        // (the walls the thumbs go behind: each a thin solid along the wall)
        const wall = (sd) => ({ c: [sd > 0 ? b.x1 - 0.0035 : b.x0 + 0.0035, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2], ax: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], h: [0.003, CRATE.h / 2, CRATE.l / 2] });
        const inside = { c: [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2 - 0.01, (b.z0 + b.z1) / 2], ax: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], h: [CRATE.w / 2 - 0.006, CRATE.h / 2 - 0.012, CRATE.l / 2 - 0.006] };
        grocerHand(g, c, G.R, Lf, 'grR', [wall(-1), inside]);
        Mob.draw(g, cam, GROCER, GR.x, G.z, Lf, { ...G.o, armAt: [{ e: G.L.elbow, w: G.L.wrist, own: true }, { e: G.R.elbow, w: G.R.wrist, own: true }], shade: -1 });
        carriedCrate(E, b);
        grocerHand(g, c, G.L, Lf, 'grL', [wall(1)]);
    }
    // his outline as the sun sees it (from the far mouth, along −z): only his feet and shins fall in
    // the frame (a 1.7 m man's shadow is 28 m long at this sun)
    const MAN_PROF = [[0, 0.16], [0.25, 0.15], [0.5, 0.16], [0.85, 0.19], [1.1, 0.2], [1.4, 0.24], [1.5, 0.11], [1.72, 0.1]];
    function dawnOnGround(g, rig, c, t, st) {
        if (rig.name !== 'adawn' || t < OUT().shots.grocer[0]) return;
        if (st?.o?.grocer) longShadow(g, c, GR.x, grocerAt(t).z, MAN_PROF);
    }
    function dawnLive(rig, zc, t, st) {
        if (rig.name !== 'adawn' || t < OUT().shots.grocer[0]) return [];
        const out = [], O = OUT(), td = Song.twos(t), seen = td >= O.bt(172, 2);
        out.push({ d: rig.x - CAT_G.x, draw: (g, c) => dawnCat(g, c, t, { x: CAT_G.x, z: CAT_G.z, psi: -Math.PI / 2, look: seen ? 0.55 : 0.32, up: seen ? 0.45 : 0.2, size: 1 }) });
        if (st?.o?.grocer) out.push({ d: rig.x - GR.x, draw: (g, c) => grocerLive(g, c, t) });
        return out;
    }

    // ------------------------------------------------------------------ the life of the walk past the right row
    // The old stationer (R0, closing down) pulls the open section of his front down for the last
    // time with a hooked pole on bar 30: hooked in the ring of its bottom bar, one long pull over
    // three beats, his hands sliding down the pole with it; it is down by bar 32, when he stands
    // with the pole upright beside it, his head bowed. A mother and her girl with an ice lolly go
    // by the other way through bars 29–30. Everything on twos, in the avenue's evening light.
    // His hands and hers are Hand3's: the grip (fitted on the counter's date-stamp handle, a fist
    // round an upright handle with the thumb's side up) closed round a 3 cm pole, a 7 mm stick.
    const SH = { z0: 2.5 + LAST.a0, z1: 2.5 + LAST.a1, top: 2.42, x: HALF - 0.012 };
    const shutterY = (t) => {
        const b = Song.B(30), beat = (Song.B(31) - b) / 4, tt = Song.twos(t, b);
        if (tt < b) return 2.4;
        // (the pole brings it down to where a hand reaches its bar; the rest is pushed down by hand, in bar 31)
        if (tt < Song.B(31)) { const u = clamp((tt - b - beat * 0.25) / (beat * 2.75)); return lerp(2.4, 1.45, 1 - (1 - u) * (1 - u)); }
        return tt < Song.B(32) ? lerp(1.45, 0, smooth(Song.B(31), Song.B(31) + beat * 2, tt)) : 0;
    };
    const avLight = (x, z, y = 1) => (col, k = 0) => under(col, 1, x, z, y, k);
    // the shutter's section, from its bottom bar up into its box (a drawing on the plan, on twos)
    function shutterLive(g, c, t) {
        const yb = shutterY(t), x = SH.x, L = avLight(x - 0.3, (SH.z0 + SH.z1) / 2, 1.5);
        const q = (u, y) => c.pt([x, y, lerp(SH.z0, SH.z1, u)]), cs = (col, k) => L(col, k);
        if (yb < SH.top - 0.02) {
            const pts = [q(0, yb), q(1, yb), q(1, SH.top), q(0, SH.top)], top = c.pt([x, SH.top, SH.z0]), bot = c.pt([x, yb, SH.z0]);
            P.grade(g, pts, top, bot, [L(T.shutter, -0.3), L(T.shutter, 0.1), L(T.shutter, 0.25)], { seed: 'av/shl', flat: true });
            // the slats: a groove and a light rib every 7.5 cm, the grime run down them
            for (let y = SH.top - 0.04; y > yb + 0.1; y -= 0.075) { P.rule(g, q(0, y), q(1, y), cs(T.joint, -0.5), 1.1, { alpha: 0.6, dry: 0.1, seed: y }); P.rule(g, q(0, y - 0.03), q(1, y - 0.03), cs(T.white, 0.6), 0.8, { alpha: 0.35, dry: 0.3, seed: y + 3 }); }
            const r = P.rng('av/shl/rust');
            for (let k = 0; k < 6; k++) { const u = r(), y0 = SH.top - r() * 0.4; if (y0 - 0.5 > yb) P.rule(g, q(u, y0), q(u, Math.max(yb + 0.12, y0 - 0.4 - r() * 0.8)), cs(T.rust, 0), 1.6, { alpha: 0.18, dry: 0.5, seed: k }); }
            // the bottom bar, its rubber, the ring the hook goes in
            P.area(g, [q(0, yb), q(1, yb), q(1, yb + 0.1), q(0, yb + 0.1)], L(T.tin, 0.2), { seed: 'av/shb', flat: true });
            P.rule(g, q(0, yb + 0.002), q(1, yb + 0.002), cs(T.deep, -0.6), 2.2, { dry: 0 });
            const rp = q(0.62, yb + 0.05), sc = c.F / c.depth([x, yb, SH.z0]);
            P.path(g, P.oval(rp[0], rp[1], sc * 0.03, sc * 0.03, 10)); g.lineWidth = Math.max(1, sc * 0.008); g.strokeStyle = css(cs(T.steelDark, 0.2)); g.stroke();
            // the two locks at its foot, once it is down
            if (yb < 0.02) for (const u of [0.2, 0.8]) P.area(g, [q(u - 0.03, 0.03), q(u + 0.03, 0.03), q(u + 0.03, 0.09), q(u - 0.03, 0.09)], L(T.steelDark, -0.3), { flat: true });
        }
        // the guides each side, which stay
        for (const u of [0, 1]) { const a = q(u, 0), b = q(u, SH.top); P.rule(g, a, b, cs(T.tin, -0.2), Math.max(2, c.F / c.depth([x, 1, SH.z0]) * 0.05), { dry: 0 }); }
        // under the bar, the shade it throws on the shop's floor
        if (yb > 0.05 && yb < SH.top - 0.02) P.veil(g, [q(0, 0), q(1, 0), q(1, yb), q(0, yb)], q(0.5, yb), q(0.5, 0), L(T.deep, -0.6), 0.12, 0);
    }
    // a figure's light and a camera of the figures' kind for a rig's camera
    const figCam = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k], unit3 = (a) => { const l = Math.hypot(...a) || 1; return mul3(a, 1 / l); };
    const SKIN = pc('#efbda3');
    // a hand of Hand3's gripping a rod: p a point of the rod's axis, dir the way the thumb points
    // along it, out the way the back of the hand faces (square to the rod), side 'left' | 'right'
    function gripOn(p, dir, out, side, shoulder, B) {
        const v = unit3(dir), w = unit3(sub3(out, mul3(v, out[0] * v[0] + out[1] * v[1] + out[2] * v[2])));
        // (right hand: v = u × w, so u = w × v; left: v = w × u, so u = v × w)
        const cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        const u = side === 'left' ? cr(v, w) : cr(w, v);
        const wrist = sub3(sub3(p, mul3(u, Hand3.GRIP.u)), mul3(w, Hand3.GRIP.w));
        return Hand3.place({ shoulder, wrist, u, w, pose: Hand3.POSES.grip, side, upper: B.upper, fore: B.fore, size: B.size ?? 1.05 });
    }
    function drawHand(g, c, arm, L, seed, skin = SKIN) {
        const V = Hand3.view(c);
        Hand3.draw(g, V.arm(arm), V.cam, { fill: css(L(skin, 0.2)), shade: css(L(skin, -0.8)), ink: css(L(pc('#5a4048'), 0)), seed, light: V.dir([-0.3, -1, 0.4]) });
    }
    // The stationer: he stands before the section's near half (towards the mouth), half facing it
    // and half towards the ring, the pole slanting up from his hands to it: the right hand high
    // (thumb up the pole), the left below; his hands go down with the bar. When it is down he
    // stands the pole on its foot beside him, on our side, and stays, his head bowed.
    const OLD_SKIN = pc('#e8b49b');
    function stationerLive(g, c, t) {
        const tt = Song.twos(t), yb = shutterY(t), done = tt >= Song.B(32) - 0.01;
        const gx = HALF - 0.75, gz = SH.z0 + 0.22, psi = done ? Math.PI / 2 - 0.25 : Math.PI / 2 - 0.55, L = avLight(gx, gz, 1.2), cam = figCam(c);
        const B = { upper: 0.29, fore: 0.25, size: 1.04 };
        const bow = done ? 0.35 : 0.12;
        const [sl, sr] = Mob.shoulders('stationer', gx, gz, { psi, stoop: bow });
        // the pole: hooked in the ring while he pulls; when it is down, standing on its foot beside him
        let hook, foot;
        if (!done) { hook = [SH.x - 0.06, yb + 0.05, lerp(SH.z0, SH.z1, 0.62)]; const hand = [gx + 0.24, clamp(yb - 0.85, 0.8, 1.5), gz + 0.32]; foot = add3(hand, mul3(unit3(sub3(hand, hook)), 0.4)); }
        else { foot = [gx + 0.02, 0, gz - 0.42]; hook = [gx + 0.08, 1.95, gz - 0.47]; }
        const ax = unit3(sub3(hook, foot)), at = (s) => add3(foot, mul3(ax, s)), plen = Math.hypot(...sub3(hook, foot));
        const sTop = done ? 1.2 : Math.min(plen - 0.3, 0.72), sLow = sTop - 0.32;
        const heading = [Math.sin(psi), 0, Math.cos(psi)], rightOf = [Math.cos(psi), 0, -Math.sin(psi)];
        const R = gripOn(at(sTop), ax, add3(rightOf, mul3(heading, -0.3)), 'right', sr, B), Lh = gripOn(at(sLow), ax, add3(mul3(rightOf, -1), mul3(heading, -0.3)), 'left', sl, B);
        const pole = () => {
            const a = c.pt(foot), b = c.pt(hook), w = Math.max(1.5, c.F / c.depth(hook) * 0.028);
            P.rule(g, a, b, L(pc('#c9b48e'), 0.2), w, { dry: 0 });
            P.rule(g, a, b, L(pc('#8a7356'), -0.4), w * 0.35, { dry: 0, alpha: 0.6 });
            // the hook: a bent iron at its top
            const h2 = c.pt(add3(hook, [-0.05, 0.06, 0])), h3 = c.pt(add3(hook, [-0.09, 0.0, 0]));
            P.stroke(g, [b, h2, h3], w * 0.8, L(T.steelDark, 0), { t0: 1, t1: 0.6 });
        };
        // (what is beyond his body from here goes down first: the pole and a hand on the wall's
        // side of him are behind him, the near hand over him)
        const dB = c.depth([gx, 1.2, gz]), far = (p) => c.depth(p) > dB + 0.04;
        const body = () => Mob.draw(g, cam, 'stationer', gx, gz, L, { psi, armAt: [{ e: Lh.elbow, w: Lh.wrist, own: true }, { e: R.elbow, w: R.wrist, own: true }], up: done ? -0.3 : 0.35, stoop: bow, shade: 1 });
        const hands = [[Lh, 'stL'], [R, 'stR']];
        for (const [h, sd] of hands) if (far(h.wrist)) drawHand(g, c, h, L, sd, OLD_SKIN);
        if (far(at(sTop))) pole();
        body();
        if (!far(at(sTop))) pole();
        for (const [h, sd] of hands) if (!far(h.wrist)) drawHand(g, c, h, L, sd, OLD_SKIN);
    }
    // the mother and her girl, going the other way (towards +z) a little inside the right row's stalls
    const MOM = { t0: 48.2, z0: 3.4, v: 1.15 };
    function passersLive(g, c, t) {
        const tt = Song.twos(t), d = MOM.v * (tt - MOM.t0), zm = MOM.z0 + d, zk = zm + 0.25, xm = 1.55, xk = 1.05, cam = figCam(c);
        if (zm < c.eye[2] - 9 || zm > c.eye[2] + 9) return;
        Mob.draw(g, cam, 'mother', xm, zm, avLight(xm, zm), { psi: -0.45, ph: d / 1.3, stride: 1.3, shade: -1 });
        // the girl: her right hand up at her mouth with the lolly, the stick in her fist
        const Bk = { upper: 0.18, fore: 0.155, size: 0.66 }, ph = d / 0.95, bob = 0.012 * Math.cos(ph * Math.PI * 4), psi = -0.5;
        const [sl, sr] = Mob.shoulders('child', xk, zk, { psi, ph, stride: 0.95 });
        const mouth = [xk - 0.07, 0.93 + bob, zk + 0.14], stick = [0, -1, 0.25];
        const fist = add3(mouth, [-0.02, -0.12, -0.03]);
        const R = gripOn(fist, mul3(stick, -1), [-0.2, 0, -1], 'right', sr, Bk);
        const L = avLight(xk, zk);
        Mob.draw(g, cam, 'child', xk, zk, L, { psi, ph, stride: 0.95, armAt: [null, { e: R.elbow, w: R.wrist, own: true }], shade: -1 });
        // the lolly: a bar of pale green ice on its stick, a lick out of its top corner, a drip
        const top = add3(fist, [0, 0.05, 0.0]), tip = add3(fist, [0, 0.16, 0.02]), s0 = c.F / c.depth(top);
        const a = c.pt(add3(fist, [0, -0.02, 0])), b = c.pt(top), e = c.pt(tip);
        P.rule(g, a, b, L(pc('#e6cfa4'), 0.3), Math.max(1, s0 * 0.008), { dry: 0 });
        const wv = s0 * 0.022, bar = [[b[0] - wv, b[1]], [b[0] + wv, b[1]], [e[0] + wv, e[1]], [e[0] - wv * 0.2, e[1] - wv * 0.3], [e[0] - wv * 0.9, e[1] + wv * 0.4]];
        P.path(g, bar); g.fillStyle = css(L(pc('#a8dcb4'), 0.4)); g.fill();
        P.path(g, [[b[0] + wv * 0.3, b[1]], [b[0] + wv, b[1]], [e[0] + wv, e[1]], [e[0] + wv * 0.3, e[1]]]); g.fillStyle = css(L(pc('#a8dcb4'), -0.5)); g.fill();
        const dr = [b[0] - wv * 0.6, b[1] + s0 * 0.012];
        P.dab(g, dr[0], dr[1], wv * 0.25, wv * 0.4, 0, L(pc('#c4ecd0'), 0.5), { seed: 'drip' });
        drawHand(g, c, R, L, 'kidR');
    }
    function avenueLife(rig, zc, t) {
        if (rig.name !== 'side' || zc > 14 || zc < -9) return [];
        const c0 = (x) => (x - rig.x) * rig.look;   // depth of a place at x
        return [
            { d: c0(SH.x) - 0.01, draw: (g, c) => shutterLive(g, c, t) },
            { d: c0(HALF - 0.75), draw: (g, c) => stationerLive(g, c, t) },
            { d: c0(1.55), draw: (g, c) => passersLive(g, c, t) },
        ];
    }
    // the glazed paving under the row a rig looks at: what its lit fronts lay on it, mirrored (on ones, as the paving slides)
    function glaze(g, rig, c) {
        const sd = rig.look, zc = c.eye[2];
        g.save();
        P.path(g, c.poly([[sd * 3.0, 0, Math.max(-0.4, zc - 12)], [rig.x + sd * 0.6, 0, Math.max(-0.4, zc - 12)], [rig.x + sd * 0.6, 0, zc + 12], [sd * 3.0, 0, zc + 12]]));
        g.clip();
        for (const s of SHOPS) if (s.side === sd && (!s.shut || s.last) && s.z1 > zc - 8 && s.z0 < zc + 8) {
            // the open front's light, mirrored and drawn out down the tiles
            const z0 = s.last ? s.z0 + LAST.a0 : s.z0, z1 = s.last ? s.z0 + LAST.a1 : s.z1, zm = (z0 + z1) / 2;
            const top = c.pt([sd * HALF, -2.4, zm]), foot = c.pt([sd * HALF, 0, zm]), wpx = (c.F / c.depth([sd * HALF, 0, zm]) * (z1 - z0)) / 2;
            P.glow(g, foot[0], (foot[1] + top[1]) / 2, wpx * 0.85, (top[1] - foot[1]) * 0.6, T.inside, s.last ? 0.14 : 0.22, 'screen');
            if (s.flit) { const f = c.pt([sd * (HALF - 0.14), -3.05, zm]); P.glow(g, f[0], f[1], wpx * 0.8, c.F / c.depth([sd * HALF, 0, zm]) * 0.5, T[s.fb ?? 'cream'], 0.18, 'screen'); }
        }
        g.restore();
    }
    // MOVES: how a piece painted from the station zs moves on screen when the camera is at zc.
    // A thing small in depth slides by f·Δz/d. A plane that contains the road's direction (a
    // front, a roof's slope, the ground: nx·x + ny·y = k, piece.mv.plane) is sheared, exactly:
    // 1/depth is linear in v on it, so u' = u + Δz·f·(p + q·(v − cy)). A face square to the road
    // (z = zw, piece.mv.zw: a side wall, a gable end) scales about the middle of the frame:
    // u' − cx = (u − cx)·(zc − zw)/(zs − zw), and is gone once the camera is level with it.
    // (piece.mv.within [z0, z1]: a piece painted for the camera between z0 and z1 alone, one of
    // several paintings of a thing too deep and too near to move as one, is not drawn elsewhere)
    function moveOf(rig, pb, zc) {
        const dz = (zc - pb.zs) * rig.look, mv = pb.mv;
        if (mv && mv.within && (zc < mv.within[0] || zc >= mv.within[1])) return null;
        if (mv && mv.zw !== undefined) {
            const ka = (zc - mv.zw) / (pb.zs - mv.zw);
            return ka > 0.004 ? { ka, a: 0, b: 0 } : null;
        }
        if (mv && mv.plane) {
            const [nx, ny, k] = mv.plane, K = k - nx * rig.x - ny * rig.y, p = (nx * rig.look) / K, q = -ny / (rig.f * K);
            return { ka: 1, a: dz * rig.f * p, b: dz * rig.f * q };
        }
        return { ka: 1, a: (rig.f * dz) / pb.d, b: 0 };
    }
    /**
     * The view of a rig ('side' | 'low' | 'reels') at t: the sky if any, the ground strips, and the pieces and
     * the live things of every world, the farthest first. o:
     *   z        the camera's z (default sideZ(t): the walk out of the avenue)
     *   layer    'back' (what is behind the walker: deeper than the rig's split) | 'fore' (what is in front)
     *   soft     px of softness (default the rig's)
     *   night    0…1, the road's dusk to night (default: its own clock)
     *   band     [d0, d1]: only the pieces and live things that deep (for a set that treats its
     *            layers apart, as the road's run smears them); noSky, noGround: leave those out
     * Returns the camera, for the figures drawn on it.
     */
    function sideBack(g, env, rigName, t = 0, o = {}) {
        const rig = RIGS[rigName], zc = o.z ?? sideZ(t), c = sideCam(rig, zc), layer = o.layer ?? 'all', split = o.split ?? rig.split;
        const st = { t, rig, c, zc, night: o.night, o };
        const WORLDS = WORLDS_ALL.filter((w) => sees(rig, w));
        const inLayer = (d) => (layer === 'all' || (layer === 'back' ? d >= split : d < split)) && (!o.band || (d >= o.band[0] && d < o.band[1]));
        const soft = o.soft ?? rig.soft ?? 0;
        let out = g, sp2 = null;
        if (soft > 0 && layer !== 'fore') {
            sp2 = document.createElement('canvas');
            sp2.width = g.canvas.width; sp2.height = g.canvas.height;
            out = sp2.getContext('2d');
            out.setTransform(g.getTransform());
        }
        // what every world asks to be drawn live this drawing: { d, draw(g, c, st) }
        const lives = [];
        for (const w of WORLDS) if (w.live) for (const l of w.live(rig, zc, t, st)) if (inLayer(l.d)) lives.push(l);
        if (layer !== 'fore' && !o.noSky) for (const w of WORLDS) if (w.sky) w.sky(out, env, rig, c, t, st);
        const mixes = new Map(WORLDS.map((w) => [w.name, clamp(w.mix ? w.mix(t, st) : 1)]));
        // (a world that draws some pieces itself from both paintings needs the first one too)
        const sets = [0, 1].map((L) => ([...mixes.values()].some((m) => (L ? m > 0 : m < 1)) || (!L && WORLDS.some((w) => w.pieceDraw)) ? piecesOf(rig, L, env) : null));
        // ground first: each strip sheared to the camera's z
        if (layer !== 'fore' && !o.noGround) for (let i = 0; i < (sets[1] ?? sets[0]).ground.length; i++) {
            for (const L of [0, 1]) {
                const set = sets[L], m = mixes.get((sets[1] ?? sets[0]).ground[i].world);
                if (!set) continue;
                const a = L ? m : 1;
                if (a <= 0 || (L === 0 && m >= 1 && sets[1])) continue;
                const p = set.ground[i];
                if (!p) continue;
                const kk = ((zc - p.zs) * rig.look) / rig.y;
                // (u' = u + kk·(v − cy): the strip as the camera at zc sees it)
                const xa = Math.min(p.x + kk * (p.y - rig.cy), p.x + kk * (p.y + p.h - rig.cy)), xb = Math.max(p.x + p.w + kk * (p.y - rig.cy), p.x + p.w + kk * (p.y + p.h - rig.cy));
                if (xb < 0 || xa > W) continue;
                out.save();
                out.globalAlpha = a;
                out.transform(1, 0, kk, 1, -kk * rig.cy, 0);
                out.drawImage(p.canvas, p.x, p.y, p.w, p.h);
                out.restore();
            }
        }
        for (const w of WORLDS) if (w.onGround && layer !== 'fore' && !o.noGround) w.onGround(out, rig, c, t, st);
        // then the pieces and the live things, the farthest first
        const base = sets[1] ?? sets[0], list = [];
        base.items.forEach((p, i) => { if (inLayer(p.d)) list.push({ d: p.d, i, piece: true }); });
        for (const l of lives) list.push({ d: l.d, l });
        list.sort((a, b) => b.d - a.d || (a.piece && b.piece ? a.i - b.i : 0));
        for (const e of list) {
            if (!e.piece) { e.l.draw(out, c, st); continue; }
            // (a world may mix a piece on its own clock: a window that comes on)
            const pb = base.items[e.i], wd = WORLDS.find((w) => w.name === pb.world), m = clamp(wd?.pieceMix ? wd.pieceMix(pb, t, st) ?? mixes.get(pb.world) : mixes.get(pb.world));
            // How the piece moves from where it was painted (see MOVES): u' = ka·(u − cx) + cx + a + b·(v − cy)
            const mo = moveOf(rig, pb, zc);
            if (!mo) continue;
            // (a world may draw a piece itself from both its paintings: a shutter rolling up)
            if (wd?.pieceDraw && wd.pieceDraw(out, pb, sets, mo, t, st)) continue;
            const X = (u, v) => mo.ka * (u - rig.cx) + rig.cx + mo.a + mo.b * (v - rig.cy);
            const xs = [X(pb.x, pb.y), X(pb.x, pb.y + pb.h), X(pb.x + pb.w, pb.y), X(pb.x + pb.w, pb.y + pb.h)];
            if (Math.min(...xs) > W + 20 || Math.max(...xs) < -20) continue;
            for (const L of [0, 1]) {
                const set = sets[L];
                if (!set) continue;
                const a = L ? m : 1;
                if (a <= 0 || (L === 0 && m >= 1)) continue;
                const p = L === (sets[1] ? 1 : 0) ? pb : set.byId.get(pb.world + '/' + pb.id);
                if (!p) continue;
                out.save();
                out.globalAlpha = a;
                out.transform(mo.ka, 0, mo.b, 1, rig.cx * (1 - mo.ka) + mo.a - mo.b * rig.cy, 0);
                out.drawImage(p.canvas, p.x, p.y, p.w, p.h);
                out.restore();
            }
            // its units' halos, as the evening has them
            if (m > 0) for (const u of pb.units) P.glow(out, X(u.c[0], u.c[1]), u.c[1], u.r * 2.4 * mo.ka + (u.len ?? 0), u.r * 2.4, u.col, 0.42 * 0.55 * m, 'screen');
        }
        if (sp2) {
            g.save();
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.filter = `blur(${(soft * env.k).toFixed(2)}px)`;
            g.drawImage(sp2, 0, 0);
            g.restore();
        }
        return c;
    }
    /** The pieces' cache for a rig is made now (else on the first drawing that needs it). */
    const sidePrepare = (env, rigName, L = 1) => piecesOf(RIGS[rigName], L, env);

    // the kit, for sets that paint in the avenue's manner and add worlds to its rigs (sets/road.js)
    const kit = { P, T, pc, mix, mul, tone, css, clamp, lerp, smooth, W, H, tools, boxed, area, grade, poly, rule, rect, mid, wallQ, faceQ, cellOn, centre, within, makeCam, sideCam, sideZ, RIGS, WORLDS, SPEED, AZ_Z, STOCK, frameOf: (E, s) => frameOf(E, s), bicycle: (...a) => bicycle(...a), crate: (...a) => crate(...a), card: (...a) => card(...a), sheet: (...a) => sheet(...a), aBoard: (...a) => aBoard(...a), pot: (...a) => pot(...a), shutter: (...a) => shutter(...a), upperWindow: (...a) => upperWindow(...a), aircon: (...a) => aircon(...a), nobori: (...a) => nobori(...a), scooter: (...a) => scooter(...a), shelves: (...a) => shelves(...a), heap: (...a) => heap(...a), lying: (...a) => lying(...a) };
    // a paint under an hour's light at a place, before any grade: (col, z, k, y, x) → paint
    // (for a figure: its paints keep their own colour)
    const hourLight = (hour, lights = false) => { const f = HOURS[hour].figure(lights); return (col, z, k = 0, y = 1.2, x = 0) => f(pc(col), z, k, y, x); };
    return {
        VIEWS, SHOPS, HALF, EAVE, APEX, BAY, END, NB, ribZ, T, cam, back, units, at, under, hourLight, NIGHT, RIGS, sideBack, sideZ, sideCam, sidePrepare, kit,
        // the morning (the outro): its shots' times, the rig's z for the row and the grocer's, its timetable
        get DAWN_SHOTS() { return OUT().shots; },
        dawnZ: (t) => (t < OUT().shots.grocer[0] ? OUT().z.row(t) : OUT().z.grocer(t)),
        dawnOut: () => OUT(),
        // the greengrocer's grip, for his hand check (dev/road/handcheck.js)
        grocerGrip: () => ({ HOLD, CRATE, B: GR.B, SKIN, inkHand }),
    };
})();
