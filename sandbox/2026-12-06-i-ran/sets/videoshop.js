// i-ran · the video rental shop of the covered avenue («レンタル ビデオ»), from inside, painted as a
// 1990s anime background. Global: VideoShop. Needs CelPaint, CelFilm and sets/sky.js (Sky).
//
// The manner is the avenue's and the konbini's: opaque paint that drifts, edges ruled by hand,
// many small things each its own painting, nothing grey and nothing black. Colours are written
// as they land on screen (pc). Every poster, cover, title and maker's mark is our own.
//
// THE PLAN (metres; x across, positive to the right; y up from the floor; z into the picture):
//   the room: x −2.4…2.4, ceiling at 2.5, back wall at z = 4.5. The glazed front on the avenue
//     is behind the camera (z ≈ −2.6) and the counter stands near it, off the left wall
//     (its top x −1.95…−1.4, z −1.5…0.8, 0.95 high; the clerk's aisle is between it and the
//     wall, with a low cabinet at the wall's foot): neither is in the two views of the back wall
//   the window in the back wall: x −1.35…−0.35, y 0.95…2.0, sliding aluminium, two sashes,
//     glazed 0.14 into the wall. Its sill is a board at y 0.95, 0.25 deep (z 4.4…4.65): the
//     shop's cat sits on it (VideoShop.sill gives the point of its top), so it is kept bare
//   outside (the shop backs onto the slope down to the bay): the lot's block wall with two
//     pots on it, the roofs of the street below, the bay and its far shore under the film's
//     dusk sky (peach over the shore, lilac above, heaps of cloud lit from under, the first
//     stars); to the right the neighbour's two storeys (a lit window, washing on a pole, a
//     water tank on the annex's flat roof) and a power pole whose lines cross the whole view.
//     The green light crosses that sky in front of the bay and behind everything nearer
//   over the window: a monitor on a tray (it plays a tape; it can break into snow) and the
//     poster of «オーロラ»; on the pier between window and shelving, a notice and a switch
//   under the window: the board «新作 NEW» (y 0.80…0.905) over the new releases' stand
//     (x −1.45…−0.25, to 0.80 high, 0.45 deep): stepped ledges of covers standing face-out
//   the wall shelving: x −0.2…2.4, wood-grain laminate, its front at z = 4.348 and the
//     tapes' spines at z = 4.36; uprights at x −0.2, 0.7, 1.6; boards at y 0.12, 0.40, 0.68,
//     0.96, 1.24, 1.52, 1.80 (0.28 apart); rental cases 0.205 high, 0.028–0.032 wide, a few
//     doubles, a few leaning, a gap here and there with its «貸出中» tag; genre tabs on the
//     boards' edges; a lettered header at 2.08…2.3; on top, the price and spare stock
//   the cast: Riku stands still at x 0.27, z 3.9, his back to us, in front of the row on the
//     1.24 board (the picked tape is a little to the left of his right shoulder; his right hand
//     is on the row to his right, in sight beside his shoulder in the wide view, and is the arm
//     the insert sees from behind: segments/shop.js); the cat sits on the sill at x −1.03, its
//     back to us, at 0.88 of its size
//
// THREE VIEWS, two of them square to the back wall:
//   wall    eye [0.1, 1.42, 0], f 2100, horizon 525: window and new releases on the left,
//           two bays of shelving on the right. The floor is under the frame
//   spines  eye [0.46, 1.35, 3.75], f 1415: an insert on the row of the 1.24 board, x 0.15…
//           0.77 (2320 px a metre). The tape that is picked, «オーロラ», stands at x = 0.38
//   counter eye [−1.13, 1.58, −0.05] looking down at [−1.74, 0.93, −0.05], f 1500: the counter
//           top as the customer who stands at it sees it (his eyes: 1.58 up, a quarter of a
//           metre from its edge). Up the screen is away from him, towards the clerk; screen
//           right is the back of the shop. On it, from the left: a tent card that asks for
//           tapes to come back rewound, the week's flyers, the coin tray, the desk mat with the
//           price list under its sheet and the member's card on it, a pen, the stamp pad and its
//           date stamp, the rented tapes (the till is further left, out of the frame);
//           beyond its far edge, the foot of the left wall: returned tapes, a carton, the rewinder
const VideoShop = (() => {
    const P = CelPaint, W = 1440, H = 1080;
    const { clamp, lerp, mix, tone, css, h1 } = P, pc = Sky.pc;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    // The palette of a 1980s–90s TV anime's paint catalogue, measured on the user's frames of the
    // genre: earthy and a little greyed, warm creams for white, and shades that are the paint
    // darker and warm-neutral (their darkest fifth sits at a* 0…10, b* 0…10 in Lab), never a
    // lavender (violet shadows and candy pastels read as a 2010s anime)
    const T = Object.fromEntries(Object.entries({
        wall: '#eee0c6', wallLow: '#e3d1b6', wallShade: '#c9b294', ceil: '#efe8d6', cornice: '#d8c4a8',
        lam: '#e2c294', lamLight: '#f1dcb4', lamShade: '#bf9670', lamDark: '#8f6a52', grain: '#b88d66', carton: '#cfae84',
        // the counter's laminate: a wood-grain board darker than skin, so hands read on it by value
        // (under the print a light laminate, skin, the bag and the wall all land on one tan)
        board: '#bd9068', boardLight: '#c99e76', boardGrain: '#93694c',
        // the darks reach the print's black, as the genre's backgrounds do inside shelves and
        // under boards (on the reference the hollow under a shelf lands at L* 20–25)
        recess: '#3b322e', recessDeep: '#161415', black: '#2a2628', maroon: '#6e3035', bottle: '#34503f',
        alu: '#d0d3cf', aluLight: '#eceee9', aluShade: '#a0a59f', aluDark: '#727871',
        paper: '#f6efdf', cream: '#efe2c4', white: '#f4eee0', ink: '#3a3236', navy: '#3e4a70', violet: '#667c9a', lilac: '#b1bbca', plum: '#77585f',
        pink: '#dfa6ae', rose: '#cf7a86', red: '#c4544c', peach: '#efc6a2', yellow: '#ecd078', mustard: '#cfa850',
        teal: '#5d9c90', mint: '#afcdb8', blue: '#6f94bf', sky: '#adc8dc', brown: '#9a7058',
        header: '#7c8bab', headerLight: '#97a5c2',
        tube: '#f2fbef', shade: '#6e5f57', green: '#a8ffc8', greenCore: '#f3fff5', greenDeep: '#4fcf8f', magenta: '#e274b6', aurora: '#7fe3b4',
        // outside
        cloud: '#d2aab2', cloudLit: '#ffdcc8', hill: '#9aadc8', water: '#f3ccd4', waterLight: '#fbe1dc', waterShade: '#d7b8be',
        roof: '#8296b2', roofLight: '#a9b7cd', roofShade: '#607896',
        house: '#e9cfc7', houseShade: '#c2a8a8', houseDeep: '#998185', lamp: '#ffe9ad', block: '#cebcbf', blockShade: '#a8949a', blockCap: '#e0cdd6',
        pole: '#979ea8', poleShade: '#707a89', wire: '#4a5463', tank: '#f0e3d4', tankShade: '#b7abad', steel: '#8890a4', leaf: '#7fae9c', leafShade: '#5a8270',
        cloth: '#f8f0e7', clothShade: '#cfc0b4',
        crt: '#5f5560', crtLight: '#807577', crtDark: '#3d3640', screen: '#7fb4e6', screenLight: '#c8e3f6',
    }).map(([k, v]) => [k, pc(v)]));

    // ------------------------------------------------------------------ the plan
    const ROOM = { x0: -2.4, x1: 2.4, ceil: 2.5, back: 4.5, front: -2.6, counter: { x0: -1.95, x1: -1.4, z0: -1.5, z1: 0.8, top: 0.95 } };
    const WIN = { x0: -1.35, x1: -0.35, y0: 0.95, y1: 2.0, z: 4.64, mid: -0.85, fr: 0.025, st: 0.03 };
    const SILL = { x0: -1.4, x1: -0.3, y: 0.95, z0: 4.4, th: 0.035 };
    const NEWR = { x0: -1.45, x1: -0.25, top: 0.8, tiers: [{ y: 0.563, z: 4.4, front: 4.27 }, { y: 0.33, z: 4.22, front: 4.09 }] };
    const SH = { x0: -0.2, x1: 2.4, face: 4.36, edge: 4.348, ut: 0.03, boards: [0.12, 0.40, 0.68, 0.96, 1.24, 1.52, 1.80], bt: 0.018, ch: 0.205, cd: 0.125, head: [2.08, 2.3], top: 2.3 };
    const UPS = [[-0.2, -0.17], [0.685, 0.715], [1.585, 1.615]], BAYS = [[-0.17, 0.685], [0.715, 1.585], [1.615, 2.4]];
    const ROW = 4, PICK = { x: 0.38, w: 0.03, tip: 22 }, GAP = 0.0012;
    const TV = { x0: -1.2, x1: -0.78, y0: 2.06, y1: 2.4, z0: 4.12, z1: 4.46, scr: [-1.165, -0.865, 2.135, 2.365] };
    const VIEWS = {
        wall: { eye: [0.1, 1.42, 0], f: 2100, cx: 720, cy: 525 },
        spines: { eye: [0.46, 1.35, 3.75], f: 1415, cx: 720, cy: 540 },
        counter: { eye: [-1.13, 1.58, -0.05], target: [-1.74, 0.93, -0.05], f: 1500, cx: 720, cy: 540 },
        // the glazed front from inside, level, looking out at the avenue (screen right is −x)
        door: { eye: [1.25, 1.28, -0.35], target: [1.25, 1.28, -1.35], level: true, f: 1600, cx: 720, cy: 760 },
    };
    const cams = {};
    const cam = (view) => cams[view] || (cams[view] = P.camera({ eye: VIEWS[view].eye, target: VIEWS[view].target ?? [VIEWS[view].eye[0], VIEWS[view].eye[1], VIEWS[view].eye[2] + 1], level: VIEWS[view].level ?? !VIEWS[view].target, f: VIEWS[view].f, cx: VIEWS[view].cx, cy: VIEWS[view].cy }));
    /** A place of the plan on the screen of a view: { x, y, s (logical units a metre there) }. */
    const at = (view, x, y, z) => { const p = cam(view).P({ x, y, z }); return { x: p.x, y: p.y, s: p.s }; };

    // ------------------------------------------------------------------ small helpers
    const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const flat = (g, pts, col, a = 1) => { P.path(g, pts); g.fillStyle = css(col, a); g.fill(); };
    const quad = (tl, tr, br, bl) => (u, v) => {
        const ax = lerp(tl[0], tr[0], u), ay = lerp(tl[1], tr[1], u), bx = lerp(bl[0], br[0], u), by = lerp(bl[1], br[1], u);
        return [lerp(ax, bx, v), lerp(ay, by, v)];
    };
    const qr = (q, u0, v0, u1, v1) => [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)];
    const size = (q) => ({ w: Math.hypot(q(1, 0)[0] - q(0, 0)[0], q(1, 0)[1] - q(0, 0)[1]), h: Math.hypot(q(0, 1)[0] - q(0, 0)[0], q(0, 1)[1] - q(0, 0)[1]) });
    const blob = (g, q, u, v, ru, rv, col, a = 1, n = 12) => { const c0 = q(u, v), w = size(q).w; flat(g, P.oval(c0[0], c0[1], ru * w, rv * w, n), col, a); };
    // a level or upright line kept inside the frame, however long the thing it runs along
    const hr = (g, x0, x1, y, col, w, o) => { const a = Math.max(-40, Math.min(x0, x1)), b = Math.min(W + 40, Math.max(x0, x1)); if (b > a && y > -20 && y < H + 20) P.rule(g, [a, y], [b, y], col, w, o); };
    const vr = (g, x, y0, y1, col, w, o) => { const a = Math.max(-40, Math.min(y0, y1)), b = Math.min(H + 40, Math.max(y0, y1)); if (b > a && x > -20 && x < W + 20) P.rule(g, [x, a], [x, b], col, w, o); };
    function tools(g, c) {
        const pt = c.pt;
        const F = (x0, x1, y0, y1, z) => [pt([x0, y1, z]), pt([x1, y1, z]), pt([x1, y0, z]), pt([x0, y0, z])];     // square to the camera: tl, tr, br, bl
        const Y = (x0, x1, y, z0, z1) => [pt([x0, y, z1]), pt([x1, y, z1]), pt([x1, y, z0]), pt([x0, y, z0])];       // level: its far edge first
        const X = (x, y0, y1, z0, z1) => [pt([x, y1, z0]), pt([x, y1, z1]), pt([x, y0, z1]), pt([x, y0, z0])];       // square to x: near top, far top, far foot, near foot
        const Q = (pts, col, o) => P.area(g, pts, col, o);
        const qf = (x0, x1, y0, y1, z) => { const f = F(x0, x1, y0, y1, z); return quad(f[0], f[1], f[2], f[3]); };
        return { pt, F, Y, X, Q, qf };
    }
    const onScreen = (pts, m = 30) => { const b = P.bbox(pts); return b.x < W + m && b.x + b.w > -m && b.y < H + m && b.y + b.h > -m; };

    // ------------------------------------------------------------------ lettering
    // CelPaint letters katakana, a few kanji and digits; what the shop needs besides is here,
    // in the same 100 × 100 cell, and write() sends each character to whichever has it.
    const LOCAL = {
        N: '24,90 24,12 76,90 76,12', E: '74,12 28,12 28,90 76,90|28,50 66,50', W: '10,12 30,90 50,40 70,90 90,12',
        S: '74,24 60,12 38,12 26,26 32,44 52,52 70,62 74,78 60,90 38,90 24,78', F: '74,12 28,12 28,90|28,50 64,50',
        作: '34,8 22,34 8,54|24,36 24,96|60,6 48,30 38,44|50,26 92,26|62,26 62,96|62,50 88,50|62,72 90,72',
        貸: '26,4 16,20 6,30|17,20 17,44|34,18 92,13|56,4 64,26 78,40 94,44 95,34|76,3 86,9|28,52 28,84|28,52 74,52 74,84|28,63 74,63|28,74 74,74|28,84 74,84|42,86 24,97|60,86 80,97',
        出: '50,6 50,92|22,22 22,48|22,48 78,48|78,22 78,48|12,62 12,92|12,92 88,92|88,62 88,92',
        '・': '44,44 56,44 56,56 44,56 44,44', '▶': '30,20 76,50 30,80 30,20',
        // the door's: «push», the hanging sign's other face («in preparation»), the hours, the
        // fire extinguisher's plate, the calendar's month
        押: '6,32 38,28|24,6 24,90 15,84|6,70 38,52|50,22 50,62|50,22 90,22 90,62|50,42 90,42|50,62 90,62|70,8 70,96',
        準: '12,8 22,16|6,26 16,34|8,50 20,38|44,4 34,24|40,16 40,52|56,6 60,14|42,18 92,18|62,18 62,52|44,30 86,30|44,41 86,41|42,52 92,52|8,70 92,70|50,56 50,98',
        備: '30,4 16,34|24,22 24,96|38,14 92,14|54,4 54,24|76,4 76,24|36,30 90,30|46,30 40,96|50,44 88,44 88,92 80,96|50,60 88,60|50,76 88,76|68,44 68,94',
        営: '26,4 32,14|50,2 50,14|74,4 68,14|10,30 10,18 90,18 90,30|30,30 30,50|30,30 70,30 70,50|30,50 70,50|22,60 22,96|22,60 78,60 78,96|22,96 78,96',
        業: '30,2 36,12|70,2 64,12|14,16 86,16|36,16 36,30|64,16 64,30|10,30 90,30|22,44 78,44|8,58 92,58|50,30 50,98|46,62 14,88|54,62 86,88',
        時: '8,22 8,82|8,22 36,22 36,82|8,52 36,52|8,82 36,82|48,20 90,20|69,4 69,40|44,40 94,40|46,58 92,58|76,46 76,94 66,88|54,70 60,80',
        間: '10,8 10,96|10,8 42,8 42,40 10,40|10,24 42,24|58,8 90,8 90,94 82,90|58,8 58,40 90,40|58,24 90,24|36,52 36,86|36,52 64,52 64,86|36,69 64,69|36,86 64,86',
        消: '10,12 20,20|6,36 16,44|8,72 20,54|42,8 48,20|62,4 62,22|80,8 72,20|40,30 38,96|40,30 86,30 86,90 78,96|40,52 86,52|40,72 86,72',
        火: '24,30 30,46|76,28 68,46|50,8 50,50 30,80 10,94|52,52 70,76 92,92',
        器: '12,8 12,30|12,8 40,8 40,30|12,30 40,30|60,8 60,30|60,8 88,8 88,30|60,30 88,30|8,46 92,46|52,34 40,52 14,62|56,46 86,62|70,36 78,42|12,70 12,94|12,70 40,70 40,94|12,94 40,94|60,70 60,94|60,70 88,70 88,94|60,94 88,94',
        月: '30,8 26,70 14,94|30,8 74,8 74,86 64,94|30,34 74,34|28,58 74,58',
        ':': '50,30 50,36|50,64 50,70', '〜': '8,56 24,42 42,50 58,60 76,52 92,40', '-': '22,50 78,50', '↓': '50,8 50,90|24,62 50,90 76,62',
    };
    const localGlyph = {};
    const glyphOf = (ch) => localGlyph[ch] || (localGlyph[ch] = LOCAL[ch].split('|').map((s) => s.split(' ').map((q) => q.split(',').map((v) => Number(v) / 100))));
    const units = (str, gap = 0.08) => [...str].reduce((a, ch) => a + (ch === ' ' ? 0.5 : 1 + gap), 0) - gap;
    // write(g, 'text', cellAt, o): cellAt(a) is the cell { o, u, v } that starts `a` cells along the line;
    // o.mirror: seen from behind the sheet it is printed on (the line runs the other way, each glyph flipped)
    function write(g, str, cellAt, o = {}) {
        const s = P.seedOf(o.seed ?? str), w = o.w ?? 2, col = o.col ?? T.ink, chars = o.mirror ? [...str].reverse() : [...str];
        let adv = 0;
        chars.forEach((ch, i) => {
            if (ch === ' ') { adv += 0.5; return; }
            const c = cellAt(adv);
            if (LOCAL[ch]) {
                g.save();
                g.lineCap = 'round';
                g.lineJoin = 'round';
                g.strokeStyle = css(col, o.alpha ?? 1);
                glyphOf(ch).forEach((pts, j) => {
                    g.lineWidth = w * (0.85 + 0.3 * h1(s, i * 31 + j));
                    g.beginPath();
                    pts.forEach(([x, y], k) => {
                        if (o.mirror) x = 1 - x;
                        x += (h1(s, i * 977 + j * 53 + k * 7) - 0.5) * 0.036;
                        y += (h1(s, i * 977 + j * 53 + k * 7 + 3) - 0.5) * 0.036;
                        const X = c.o[0] + c.u[0] * x + c.v[0] * y, Y = c.o[1] + c.u[1] * x + c.v[1] * y;
                        if (k) g.lineTo(X, Y);
                        else g.moveTo(X, Y);
                    });
                    g.stroke();
                });
                g.restore();
            } else P.letter(g, ch, c, { col, w, alpha: o.alpha, seed: (s % 100000) + i * 13, vertical: o.vertical, mirror: o.mirror });
            adv += 1 + (o.gap ?? 0.08);
        });
    }
    // on the screen: from (x, y), cells cw × ch, across or down
    const text = (g, str, x, y, cw, ch, o = {}) => write(g, str, (a) => (o.vertical ? { o: [x, y + a * ch], u: [cw, 0], v: [0, ch] } : { o: [x + a * cw, y], u: [cw, 0], v: [0, ch] }), { w: clamp(ch * (o.wk ?? 0.13), 0.55, 9), ...o });
    // on a quad q(u, v): from (u0, v0), cells cu × cv in the quad's own units
    const textQ = (g, str, q, u0, v0, cu, cv, o = {}) => {
        const cell = (a) => {
            const uu = o.vertical ? u0 : u0 + a * cu, vv = o.vertical ? v0 + a * cv : v0, p = q(uu, vv), pu = q(uu + cu, vv), pv = q(uu, vv + cv);
            return { o: p, u: [pu[0] - p[0], pu[1] - p[1]], v: [pv[0] - p[0], pv[1] - p[1]] };
        };
        const c0 = cell(0);
        write(g, str, cell, { w: clamp(Math.hypot(c0.v[0], c0.v[1]) * (o.wk ?? 0.13), 0.55, 9), ...o });
    };
    // a title fitted between v0 and v1 of a quad, centred
    function titleOn(g, q, title, v0, v1, ink, seed, u0 = 0.06, u1 = 0.94) {
        const sz = size(q), n = units(title), cu = Math.min((u1 - u0) / n, ((v1 - v0) * 0.78 * sz.h) / sz.w), cv = (cu * sz.w) / sz.h;
        textQ(g, title, q, u0 + ((u1 - u0) - n * cu) / 2, v0 + ((v1 - v0) - cv) / 2, cu, cv, { col: ink, seed });
    }

    // ------------------------------------------------------------------ our own makers' marks and pictures
    function mark(g, kind, x, y, r, col, bg) {
        if (kind === 'star') {
            const pts = [];
            for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.36 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
            flat(g, pts, col);
        } else if (kind === 'moon') {
            flat(g, P.oval(x, y, r, r, 14), col);
            flat(g, P.oval(x + r * 0.42, y - r * 0.18, r * 0.82, r * 0.82, 14), bg);
        } else if (kind === 'wave') {
            flat(g, P.oval(x, y, r, r, 14), col);
            P.stroke(g, [[x - r * 0.7, y + r * 0.1], [x - r * 0.3, y - r * 0.2], [x + r * 0.1, y + r * 0.15], [x + r * 0.65, y - r * 0.1]], Math.max(0.8, r * 0.24), bg, { t0: 1, t1: 1 });
        } else if (kind === 'tri') {
            flat(g, [[x, y - r], [x + r * 0.92, y + r * 0.7], [x - r * 0.92, y + r * 0.7]], col);
            flat(g, P.oval(x, y + r * 0.14, r * 0.3, r * 0.3, 10), bg);
        } else if (kind === 'gull') {
            P.stroke(g, [[x - r, y - r * 0.1], [x - r * 0.45, y - r * 0.55], [x, y + r * 0.1], [x + r * 0.45, y - r * 0.55], [x + r, y - r * 0.1]], Math.max(0.8, r * 0.26), col, { t0: 0.5, t1: 0.5 });
            P.rule(g, [x - r * 0.8, y + r * 0.7], [x + r * 0.8, y + r * 0.7], col, Math.max(0.7, r * 0.16), { dry: 0 });
        } else if (kind === 'sun') {
            g.save();
            g.beginPath();
            g.rect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 1.62);
            g.clip();
            flat(g, P.oval(x, y + r * 0.4, r * 0.62, r * 0.62, 14), col);
            for (let i = 0; i < 7; i++) { const a = Math.PI + (i / 6) * Math.PI; P.rule(g, [x + Math.cos(a) * r * 0.8, y + r * 0.4 + Math.sin(a) * r * 0.8], [x + Math.cos(a) * r * 1.12, y + r * 0.4 + Math.sin(a) * r * 1.12], col, Math.max(0.7, r * 0.14), { dry: 0 }); }
            g.restore();
            P.rule(g, [x - r, y + r * 0.56], [x + r, y + r * 0.56], col, Math.max(0.7, r * 0.16), { dry: 0 });
        } else flat(g, [[x, y - r], [x + r * 0.8, y], [x, y + r], [x - r * 0.8, y]], col);
    }
    // the little picture some spines carry, in the box x0…x1, y0…y1
    // Aurora curtains in a unit box (at(u, v) → the screen): two hems that wave across it and the
    // rays standing on them, green at the hem and magenta where they fade into the night.
    function curtains(g, at, n, hemW) {
        const HEMS = [{ v0: 0.4, amp: 0.05, f: 1.3, ph: 2.1, h0: 0.2, h1: 0.3, a: 0.62, cols: [T.mint, T.aurora, T.lilac] }, { v0: 0.68, amp: 0.075, f: 1.05, ph: 0.4, h0: 0.36, h1: 0.56, a: 1, cols: [T.green, T.aurora, T.magenta] }];
        HEMS.forEach((hm, j) => {
            const vb = (u) => hm.v0 + hm.amp * Math.sin(6.2832 * u * hm.f + hm.ph) + 0.02 * Math.sin(6.2832 * u * 3.1 + hm.ph * 2);
            for (let i = 0; i < n; i++) {
                const u0 = i / n, u1 = Math.min(1, (i + 1.3) / n), um = (i + 0.5) / n;
                const hh = Math.min(vb(um) - 0.02, lerp(hm.h0, hm.h1, 0.5 + 0.5 * Math.sin(6.2832 * um * 2.3 + hm.ph * 3)) * (0.76 + 0.48 * h1(771 + j * 31, i)));
                const fold = 0.6 + 0.4 * Math.abs(Math.cos(6.2832 * um * hm.f + hm.ph)), bm = at(um, vb(um)), tm = at(um, vb(um) - hh), grd = g.createLinearGradient(bm[0], bm[1], tm[0], tm[1]);
                grd.addColorStop(0, css(hm.cols[0], 0.95 * hm.a * fold));
                grd.addColorStop(0.3, css(hm.cols[1], 0.82 * hm.a * fold));
                grd.addColorStop(0.68, css(hm.cols[2], 0.44 * hm.a * fold));
                grd.addColorStop(1, css(hm.cols[2], 0));
                g.fillStyle = grd;
                g.beginPath();
                [at(u0, vb(u0)), at(u1, vb(u1)), at(u1, vb(u1) - hh), at(u0, vb(u0) - hh)].forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
                g.closePath();
                g.fill();
            }
            const pts = [];
            for (let i = 0; i <= 16; i++) pts.push(at(i / 16, vb(i / 16)));
            P.stroke(g, pts, hemW * (j ? 1 : 0.7), j ? T.greenCore : T.mint, { t0: 0.7, t1: 0.7, alpha: 0.85 * hm.a, seed: 780 + j });
        });
    }
    function emblem(g, kind, x0, y0, x1, y1, col, bg, s) {
        const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.min(w, h) * 0.3;
        g.save();
        g.beginPath();
        g.rect(x0, y0, w, h);
        g.clip();
        if (kind === 'aurora') {
            for (const [u, v] of [[0.86, 0.1], [0.14, 0.16], [0.5, 0.06], [0.9, 0.9], [0.22, 0.93]]) flat(g, P.oval(x0 + u * w, y0 + v * h, w * 0.022, w * 0.022, 6), T.paper, 0.9);
            curtains(g, (u, v) => [x0 + u * w, y0 + v * h * 1.12], w > 30 ? 14 : 6, Math.max(0.8, w * 0.03));
        } else if (kind === 'planet') {
            const ring = P.oval(cx, cy, r * 1.75, r * 0.5, 18, -0.38);
            P.stroke(g, ring.concat([ring[0]]), Math.max(0.8, r * 0.17), T.pink, { t0: 1, t1: 1 });
            g.save();
            g.beginPath();
            g.rect(x0, y0, w, cy - y0 + r * 0.1);
            g.clip();
            flat(g, P.oval(cx, cy, r, r, 14), col);
            g.restore();
            g.save();
            g.beginPath();
            g.rect(x0, cy + r * 0.1, w, h);
            g.clip();
            flat(g, P.oval(cx, cy, r, r, 14), col);
            g.restore();
            P.stroke(g, ring.slice(0, 10), Math.max(0.8, r * 0.17), T.pink, { t0: 1, t1: 1 });
        } else if (kind === 'moon') {
            mark(g, 'moon', cx - r * 0.2, cy, r * 1.1, col, bg);
            for (const [u, v] of [[0.8, 0.22], [0.86, 0.7], [0.14, 0.2]]) flat(g, P.oval(x0 + u * w, y0 + v * h, w * 0.028, w * 0.028, 6), T.paper, 0.9);
        } else if (kind === 'hill') {
            flat(g, P.oval(x0 + w * 0.68, y0 + h * 0.4, r * 0.7, r * 0.7, 12), col);
            flat(g, [[x0, y1], [x0, y0 + h * 0.7], [x0 + w * 0.3, y0 + h * 0.5], [x0 + w * 0.62, y0 + h * 0.74], [x1, y0 + h * 0.6], [x1, y1]], mix(bg, T.paper, 0.3));
        } else if (kind === 'heart') {
            flat(g, P.oval(cx - r * 0.48, cy - r * 0.25, r * 0.56, r * 0.56, 10), col);
            flat(g, P.oval(cx + r * 0.48, cy - r * 0.25, r * 0.56, r * 0.56, 10), col);
            flat(g, [[cx - r * 1.0, cy - r * 0.02], [cx + r * 1.0, cy - r * 0.02], [cx, cy + r * 1.05]], col);
        } else for (let i = 0; i < 3; i++) P.stroke(g, [[x0 + w * 0.1, cy + (i - 1) * h * 0.24], [x0 + w * 0.35, cy + (i - 1) * h * 0.24 - h * 0.08], [x0 + w * 0.62, cy + (i - 1) * h * 0.24 + h * 0.06], [x0 + w * 0.9, cy + (i - 1) * h * 0.24 - h * 0.04]], Math.max(0.8, h * 0.08), col, { t0: 0.7, t1: 0.5 });
        g.restore();
    }
    // Our own films, as a picture with its title on any quad: a poster, a cover standing face-out.
    const bed = (g, q, cols, seed, sm) => P.grade(g, qr(q, 0, 0, 1, 1), q(0.5, 0), q(0.5, 1), cols, { seed, wob: 0.25, flat: sm, drift: 0.02 });
    const lw = (q, k) => Math.max(0.9, size(q).w * k);
    const ART = {
        aurora(g, q, sm) {
            bed(g, q, [T.navy, T.violet, T.lilac], 'art/aurora', sm);
            for (const [u, v, k] of [[0.3, 0.07, 1], [0.56, 0.04, 0.7], [0.9, 0.08, 1], [0.94, 0.3, 0.7], [0.05, 0.2, 0.8], [0.72, 0.13, 0.6], [0.16, 0.05, 0.6], [0.42, 0.14, 0.5]]) blob(g, q, u, v, 0.011 * k, 0.011 * k, T.paper, 0.9, 6);
            curtains(g, (u, v) => q(u, 0.03 + v * 0.74), sm ? 12 : 34, lw(q, 0.012));
            // the hills under it and the lake that holds its light
            flat(g, [q(0, 0.7), q(0.16, 0.64), q(0.3, 0.685), q(0.44, 0.655), q(0.6, 0.62), q(0.8, 0.675), q(1, 0.64), q(1, 0.77), q(0, 0.77)], T.plum);
            flat(g, [q(0, 0.725), q(0.2, 0.705), q(0.42, 0.72), q(0.66, 0.7), q(1, 0.72), q(1, 0.77), q(0, 0.77)], T.navy);
            if (!sm) for (const [u, v, l] of [[0.2, 0.735, 0.2], [0.34, 0.75, 0.3], [0.56, 0.74, 0.16], [0.14, 0.76, 0.12]]) P.rule(g, q(u, v), q(u + l, v), T.aurora, 1.2, { alpha: 0.7, dry: 0.2, seed: u * 100 });
            flat(g, qr(q, 0, 0.765, 1, 1), T.plum);
            P.rule(g, q(0, 0.767), q(1, 0.767), T.magenta, lw(q, 0.008), { alpha: 0.8, dry: 0.1, seed: 791 });
            titleOn(g, q, 'オーロラ', 0.79, 0.985, T.cream, 'art/aurora');
        },
        ghost(g, q, sm) {
            bed(g, q, [T.pink, T.peach], 'art/ghost', sm);
            blob(g, q, 0.8, 0.14, 0.1, 0.1, T.yellow);
            flat(g, [q(0.24, 0.24), q(0.7, 0.2), q(0.74, 0.8), q(0.2, 0.8)], T.lilac);
            flat(g, [q(0.24, 0.24), q(0.7, 0.2), q(0.7, 0.27), q(0.24, 0.31)], T.violet);
            for (const u of [0.36, 0.58]) { blob(g, q, u, 0.44, 0.075, 0.09, T.paper); blob(g, q, u + 0.015, 0.455, 0.03, 0.036, T.ink); }
            P.stroke(g, [q(0.32, 0.64), q(0.4, 0.6), q(0.47, 0.66), q(0.54, 0.6), q(0.62, 0.65)], lw(q, 0.03), T.plum, { t0: 0.8, t1: 0.8 });
            flat(g, qr(q, 0, 0.8, 1, 1), T.yellow);
            titleOn(g, q, 'オバケ ビル', 0.8, 1, T.plum, 'art/ghost');
        },
        robot(g, q, sm) {
            bed(g, q, [T.yellow, T.cream], 'art/robot', sm);
            flat(g, [q(0.26, 0.3), q(0.66, 0.3), q(0.68, 0.64), q(0.24, 0.64)], T.sky);
            flat(g, [q(0.25, 0.56), q(0.67, 0.56), q(0.68, 0.64), q(0.24, 0.64)], T.blue);
            P.rule(g, q(0.46, 0.3), q(0.46, 0.18), T.navy, lw(q, 0.025), { dry: 0 });
            blob(g, q, 0.46, 0.17, 0.035, 0.035, T.red);
            for (const u of [0.37, 0.56]) { blob(g, q, u, 0.43, 0.055, 0.055, T.paper); blob(g, q, u, 0.43, 0.022, 0.022, T.navy); }
            blob(g, q, 0.8, 0.2, 0.05, 0.05, T.rose);
            blob(g, q, 0.88, 0.2, 0.05, 0.05, T.rose);
            flat(g, [q(0.75, 0.215), q(0.93, 0.215), q(0.84, 0.32)], T.rose);
            flat(g, qr(q, 0, 0.76, 1, 1), T.navy);
            titleOn(g, q, 'ロボ ト ワルツ', 0.76, 1, T.cream, 'art/robot');
        },
        soda(g, q, sm) {
            bed(g, q, [T.mint, T.paper], 'art/soda', sm);
            flat(g, [q(0.3, 0.22), q(0.7, 0.22), q(0.63, 0.74), q(0.37, 0.74)], T.paper);
            flat(g, [q(0.325, 0.36), q(0.675, 0.36), q(0.63, 0.74), q(0.37, 0.74)], T.pink);
            P.rule(g, q(0.6, 0.1), q(0.5, 0.6), T.red, lw(q, 0.035), { dry: 0 });
            for (const [u, v, r] of [[0.44, 0.5, 0.03], [0.56, 0.62, 0.022], [0.5, 0.42, 0.018]]) blob(g, q, u, v, r, r, T.paper, 0.85, 8);
            titleOn(g, q, 'コイ ノ ソーダ', 0.78, 0.98, T.rose, 'art/soda');
        },
        phone(g, q, sm) {
            bed(g, q, [T.plum, T.violet], 'art/phone', sm);
            flat(g, [q(0.5, 0.06), q(0.86, 0.72), q(0.14, 0.72)], T.yellow, 0.3);
            flat(g, [q(0.42, 0.04), q(0.58, 0.04), q(0.62, 0.11), q(0.38, 0.11)], T.cream);
            flat(g, [q(0.3, 0.52), q(0.7, 0.52), q(0.76, 0.72), q(0.24, 0.72)], T.cream);
            flat(g, [q(0.22, 0.46), q(0.78, 0.46), q(0.8, 0.53), q(0.2, 0.53)], T.rose);
            blob(g, q, 0.5, 0.63, 0.085, 0.085, T.plum);
            blob(g, q, 0.5, 0.63, 0.035, 0.035, T.cream);
            titleOn(g, q, 'ヨル ノ デンワ', 0.76, 0.98, T.cream, 'art/phone');
        },
        run(g, q, sm) {
            bed(g, q, [T.sky, T.paper], 'art/run', sm);
            blob(g, q, 0.74, 0.2, 0.13, 0.13, T.pink);
            flat(g, [q(0.42, 0.3), q(0.56, 0.3), q(1, 0.78), q(0, 0.78)], T.cream);
            flat(g, [q(0.485, 0.3), q(0.505, 0.3), q(0.56, 0.78), q(0.44, 0.78)], T.mustard);
            for (const [u, v] of [[0.08, 0.2], [0.14, 0.32], [0.05, 0.44]]) P.rule(g, q(u, v), q(u + 0.26, v), T.blue, lw(q, 0.02), { dry: 0.2 });
            blob(g, q, 0.36, 0.56, 0.05, 0.05, T.red);
            P.rule(g, q(0.36, 0.6), q(0.33, 0.72), T.red, lw(q, 0.035), { dry: 0 });
            flat(g, qr(q, 0, 0.78, 1, 1), T.red);
            titleOn(g, q, 'ハシレ タロー', 0.78, 1, T.cream, 'art/run');
        },
        summer(g, q, sm) {
            bed(g, q, [T.peach, T.cream], 'art/summer', sm);
            blob(g, q, 0.3, 0.26, 0.17, 0.17, T.yellow);
            flat(g, [q(0, 0.62), q(1, 0.56), q(1, 0.8), q(0, 0.8)], T.mint);
            P.rule(g, q(0.7, 0.16), q(0.7, 0.62), T.plum, lw(q, 0.03), { dry: 0 });
            P.rule(g, q(0.6, 0.24), q(0.8, 0.24), T.plum, lw(q, 0.022), { dry: 0 });
            flat(g, [q(0.69, 0.62), q(0.72, 0.62), q(0.3, 0.8), q(0.22, 0.8)], T.violet, 0.7);
            titleOn(g, q, 'ナツ ノ カゲ', 0.81, 0.99, T.navy, 'art/summer');
        },
    };

    // ------------------------------------------------------------------ the stock
    // Every title is invented. A spine's design is data: body, ink, layout (0 a head block
    // and a foot, 1 a title panel, 2 stripes, 3 a small picture), the maker's mark, and what
    // the shop has put on it: the genre's tape, a numbered label, a sticker.
    const TITLES = {
        sf: ['ギンガ ノ コ', 'ホシ ノ タビ', 'ツキ ヘ', 'ロボ タロー', 'ミライ デンワ', 'ウチュウ エキ', 'ヒカリ ノ ワ', 'ゼロ バンチ', 'トキ ノ マド', 'ナナツ ノ ツキ', 'ワクセイ ミドリ', 'コスモ ガール'],
        action: ['イナズマ ケン', 'カタイ コブシ', 'ダイ ツイセキ', 'アカイ カゼ', 'ケンカ ドオリ', 'キン ノ クツ', 'ハヤブサ ゴー', 'ヨル ノ キバ', 'ハシレ タロー', 'バクハツ ニチヨウビ', 'ニゲロ', 'ハガネ'],
        drama: ['ナツ ノ カゲ', 'ハル ノ テガミ', 'アメ ノ エキ', 'ウミ ノ イエ', 'ユキ ノ ヒ', 'カモメ ノ マチ', 'ハハ ノ ウタ', 'サカミチ', 'アキ ノ ソラ', 'フタリ ノ ミセ', 'トオイ ミチ', 'ヒマワリ ソウ'],
        comedy: ['タコ ト ワルツ', 'オトボケ ケイジ', 'ドタバタ ホテル', 'ワン ニャン タイ', 'ソバヤ ノ ケンカ', 'ペンギン シャチョウ', 'ノンビリ タビ', 'カラオケ センソウ', 'パパ ハ ニンジャ', 'モグラ ブチョウ'],
        horror: ['ワルイ ユメ', 'ヨル ノ デンワ', 'オバケ ビル', 'クロイ イケ', 'ダレカ イル', 'ミテハ イケナイ', 'ノロイ ノ ヘヤ', 'ウシロ', 'アカイ カサ', 'ヨンカイ'],
        anime: ['マホウ ノ ネコ', 'トベ ペンギン', 'ホシ ノ コグマ', 'ロボ ッチ', 'ユメ ノ クニ', 'ポン ト タロー', 'ソラ トブ クジラ', 'チビ カイジュウ', 'ニジ ノ ハシ', 'モモ ト ユキ'],
    };
    const GENRE = { sf: 'blue', action: 'red', drama: 'teal', comedy: 'yellow', horror: 'violet', anime: 'pink' };
    const NAMES = { sf: 'SF', action: 'アクション', drama: 'ドラマ', comedy: 'コメディ', horror: 'ホラー', anime: 'アニメ' };
    const SHELF_GENRE = [['anime', 'anime', 'anime', 'sf', 'sf', 'sf', 'sf'], ['comedy', 'comedy', 'drama', 'drama', 'action', 'action', 'action'], ['comedy', 'horror', 'horror', 'horror', 'horror', 'drama', 'drama']];
    const HEADS = ['SF ・ アニメ', 'アクション ・ ドラマ', 'ホラー ・ コメディ'];
    const LIGHT = ['cream', 'white', 'pink', 'lilac', 'sky', 'mint', 'yellow', 'peach', 'mustard', 'cream', 'white'], DARK = ['rose', 'violet', 'navy', 'blue', 'teal', 'plum', 'red', 'brown', 'black', 'black', 'black', 'maroon', 'bottle'];
    const MARKS = ['star', 'moon', 'wave', 'tri', 'gull', 'sun', 'dia'], PICS = ['planet', 'moon', 'hill', 'heart', 'wave'];
    const pickOf = (r, a) => a[Math.min(a.length - 1, Math.floor(r() * a.length))];
    function specOf(r, genre, n) {
        // (half the cases dark: a rental shelf of the time was black boxes with paper sleeves)
        const dark = r() < 0.5, body = pickOf(r, dark ? DARK : LIGHT), layout = Math.floor(r() * 4) % 4;
        const top = pickOf(r, ['navy', 'rose', 'teal', 'plum', 'violet', 'blue', 'red'].filter((k) => k !== body));
        const warm = body === 'pink' || body === 'peach' || body === 'rose';
        const ink = layout === 1 || !dark ? pickOf(r, ['navy', 'ink', 'plum', 'navy', 'red', 'teal'].filter((k) => k !== body && !(warm && k === 'red'))) : pickOf(r, ['cream', 'paper', 'yellow', 'cream']);
        const st = r();
        return {
            title: pickOf(r, TITLES[genre]), body, ink, layout, top, foot: pickOf(r, ['paper', 'cream', 'white', top]), panel: pickOf(r, ['paper', 'cream', 'white']),
            mark: pickOf(r, MARKS), mc: layout === 0 ? pickOf(r, ['cream', 'yellow', 'paper']) : dark ? 'cream' : top, pic: pickOf(r, PICS), ec: pickOf(r, ['cream', 'yellow', 'paper', 'pink']),
            sticker: st < 0.09 ? 'new' : st < 0.22 ? '7' : null, genre, num: String(n).padStart(4, '0'), seed: Math.floor(r() * 1e9),
        };
    }
    const A = (title, body, ink, layout, o = {}) => ({ title, body, ink, layout, top: 'navy', foot: 'paper', panel: 'paper', mark: 'dia', mc: 'cream', pic: 'wave', ec: 'cream', sticker: null, genre: 'sf', ...o });
    // The row the insert looks at, left to right; the pick's centre is set at PICK.x.
    const INSERT = [
        { w: 0.029, sp: A('ミドリ ノ ホシ', 'mint', 'navy', 2, { top: 'teal', mark: 'tri', mc: 'teal' }) },
        { w: 0.031, sp: A('ツキ ノ フネ', 'cream', 'navy', 0, { top: 'navy', mark: 'moon', mc: 'yellow', foot: 'cream' }) },
        { w: 0.030, sp: A('ホシ ヘ ノ ミチ', 'teal', 'cream', 3, { top: 'navy', pic: 'hill', ec: 'yellow', mark: 'wave' }) },
        { gap: 0.030, tag: true },
        { w: 0.029, lean: -0.6, sp: A('ゼロ ノ ホシ', 'pink', 'navy', 1, { panel: 'paper', top: 'rose', mark: 'sun', mc: 'plum' }) },
        { w: 0.058, sp: A('ギンガ バス', 'yellow', 'navy', 3, { top: 'blue', pic: 'planet', ec: 'cream', mark: 'gull', mc: 'navy', sticker: '7', twin: true }) },
        { w: 0.030, sp: A('ウチュウ ネコ', 'lilac', 'plum', 0, { top: 'plum', mark: 'star', mc: 'yellow', foot: 'white' }) },
        { w: 0.030, pick: true, sp: A('オーロラ', 'violet', 'cream', 3, { top: 'navy', pic: 'aurora', mark: 'star', mc: 'cream', bands: ['aurora', 'magenta'] }) },
        { w: 0.030, sp: A('ソラ ノ ハテ', 'white', 'red', 2, { top: 'rose', mark: 'gull', mc: 'red' }) },
        { w: 0.029, sp: A('ロボ ト ワルツ', 'sky', 'navy', 0, { top: 'navy', mark: 'tri', mc: 'pink', foot: 'white' }) },
        { w: 0.031, sp: A('ミライ ノ マチ', 'mustard', 'plum', 1, { panel: 'cream', top: 'plum', mark: 'wave', mc: 'plum', sticker: 'new' }) },
        { w: 0.029, lean: 0.3, sp: A('ツキ ウサギ', 'navy', 'cream', 3, { top: 'violet', pic: 'moon', ec: 'yellow', mark: 'dia', mc: 'cream' }) },
        { w: 0.030, sp: A('トケイ ノ ムコウ', 'white', 'teal', 0, { top: 'teal', mark: 'sun', mc: 'cream', foot: 'mint' }) },
        { w: 0.031, sp: A('ギンイロ ノ ウミ', 'rose', 'cream', 2, { top: 'cream', mark: 'wave', mc: 'cream' }) },
        { w: 0.029, lean: -0.25, sp: A('ナゾ ノ ワクセイ', 'mint', 'navy', 3, { top: 'navy', pic: 'planet', ec: 'pink', mark: 'star', mc: 'navy' }) },
        { w: 0.030, sp: A('タイム ポスト', 'peach', 'plum', 1, { panel: 'white', top: 'plum', mark: 'tri', mc: 'plum', sticker: '7' }) },
        { w: 0.030, lean: 2.8, sp: A('ホシクズ ラジオ', 'violet', 'cream', 0, { top: 'plum', mark: 'gull', mc: 'cream', foot: 'lilac' }) },
    ];
    const INSERT_B = [
        { w: 0.030, sp: A('イナズマ ケン', 'red', 'cream', 0, { top: 'navy', mark: 'sun', mc: 'yellow', foot: 'cream', genre: 'action' }) },
        { w: 0.030, sp: A('ダイ ツイセキ', 'yellow', 'navy', 2, { top: 'red', mark: 'tri', mc: 'red', genre: 'action' }) },
    ];
    function packRow(seed, x0, x1, genre, n0) {
        const r = P.rng(seed), out = [];
        let x = x0 + 0.0008, n = n0, holed = false;
        const holeAt = r() < 0.5 ? x0 + (0.12 + 0.7 * r()) * (x1 - x0) : 1e9;
        for (;;) {
            const w = r() < 0.07 ? 0.056 + 0.004 * r() : 0.028 + 0.004 * r();
            if (x + w > x1 - 0.0004) break;
            if (!holed && x > holeAt) {
                const gw = 0.03 + (r() < 0.35 ? 0.03 * r() : 0);
                holed = true;
                if (x + gw + 0.035 < x1) {
                    const prev = out[out.length - 1];
                    if (prev && !prev.gap && gw > 0.036) prev.lean = 3 + 4 * r();
                    out.push({ gap: true, tag: r() < 0.6, x0: x, x1: x + gw });
                    x += gw + GAP;
                    continue;
                }
            }
            const sp = specOf(r, genre, n++);
            if (w > 0.05) sp.twin = true;
            out.push({ x0: x, x1: x + w, dh: (r() - 0.5) * 0.003, lean: (r() - 0.5) * 0.5, sp });
            x += w + GAP;
        }
        // what is left at the end of the row: the last tape leans into it
        const left = x1 - x, last = out[out.length - 1];
        if (left > 0.006 && last && !last.gap) last.lean = Math.min(9, (Math.asin(Math.min(0.9, (left * 0.9) / SH.ch)) * 180) / Math.PI);
        return out;
    }
    let STOCK = null;
    function stock() {
        if (STOCK) return STOCK;
        const authored = (list, x, n, key) => list.map((k) => {
            const w = k.w ?? k.gap, x0 = x;
            x += w + GAP;
            return k.gap ? { gap: true, tag: k.tag, x0, x1: x0 + w } : { x0, x1: x0 + w, dh: 0, lean: k.lean ?? 0, pick: !!k.pick, sp: { ...k.sp, num: String(n++).padStart(4, '0'), seed: P.seedOf(key + k.sp.title) >>> 0 } };
        });
        STOCK = BAYS.map(([x0, x1], b) => SH.boards.map((yb, i) => {
            const genre = SHELF_GENRE[b][i], seed = 'vs/row/' + b + '/' + i, n0 = 100 * (b * 7 + i + 1) + 7;
            if (b === 0 && i === ROW) {
                let xs = PICK.x - PICK.w / 2;
                for (let k = INSERT.findIndex((q) => q.pick) - 1; k >= 0; k--) xs -= (INSERT[k].w ?? INSERT[k].gap) + GAP;
                const row = packRow(seed, x0, xs - GAP, genre, n0);
                return row.concat(authored(INSERT, xs, n0 + row.length, 'vs/ins/'));
            }
            if (b === 1 && i === ROW) {
                const head = authored(INSERT_B, x0 + 0.001, n0, 'vs/insb/');
                return head.concat(packRow(seed, head[head.length - 1].x1 + GAP, x1, genre, n0 + head.length));
            }
            return packRow(seed, x0, x1, genre, n0);
        }));
        return STOCK;
    }
    const TABS = (() => {
        const out = [{ b: 0, i: 4, x: 0.165, genre: 'sf', tilt: -0.5 }, { b: 0, i: 5, x: 0.5, genre: 'sf', tilt: 0.6 }, { b: 0, i: 3, x: 0.3, genre: 'sf', tilt: 0.3 }];
        BAYS.forEach(([x0, x1], b) => SH.boards.forEach((yb, i) => {
            if ((b === 0 && i >= 3 && i <= 5) || (b + i) % 2) return;
            out.push({ b, i, x: x0 + 0.05 + 0.5 * h1(77, b * 9 + i) * (x1 - x0 - 0.2), genre: SHELF_GENRE[b][i], tilt: (h1(78, b * 9 + i) - 0.5) * 2 });
        }));
        return out;
    })();

    // ------------------------------------------------------------------ a spine
    // Small (the wide view: a spine is some 14 × 99 logical units): a body, its blocks, the
    // title as it would be lettered, the shop's tape and label, a light edge and a shaded one.
    function spineSmall(g, sp, w, h) {
        const s = sp.seed, body = T[sp.body], j = (i, a = 1) => (h1(s, i) - 0.5) * a;
        P.area(g, rect(0, 0, w, h), tone(body, j(1, 0.03)), { seed: s, wob: 0.2, step: 40, drift: 0.03, dir: Math.PI / 2 });
        g.save();
        g.beginPath();
        g.rect(0, 0, w, h);
        g.clip();
        if (sp.layout === 0) {
            flat(g, rect(0, 0, w, h * 0.125 + j(2, 1.5)), T[sp.top]);
            flat(g, rect(0, h * 0.79, w, h), T[sp.foot]);
        } else if (sp.layout === 1) flat(g, rect(w * 0.13, h * 0.165, w * 0.87, h * 0.765), T[sp.panel]);
        else if (sp.layout === 2) for (const v of [0.135, 0.163, 0.735, 0.763]) flat(g, rect(0, h * v, w, h * (v + 0.014)), T[sp.top]);
        else {
            flat(g, rect(w * 0.1, h * 0.125, w * 0.9, h * 0.315), T[sp.top]);
            if (sp.pic === 'aurora') {
                flat(g, [[w * 0.14, h * 0.14], [w * 0.42, h * 0.14], [w * 0.5, h * 0.3], [w * 0.2, h * 0.3]], T.aurora);
                flat(g, [[w * 0.52, h * 0.14], [w * 0.8, h * 0.14], [w * 0.86, h * 0.3], [w * 0.6, h * 0.3]], T.magenta);
            } else flat(g, P.oval(w * 0.5, h * 0.22, w * 0.22, w * 0.22, 8), T[sp.ec]);
        }
        mark(g, sp.mark, w * 0.5, h * 0.062, Math.min(w * 0.24, h * 0.04), T[sp.mc], sp.layout === 0 ? T[sp.top] : body);
        const ya = h * (sp.layout === 3 ? 0.335 : 0.18), yb = h * 0.76, n = units(sp.title), cell = Math.min(w * 0.74, (yb - ya) / n, h * 0.11);
        text(g, sp.title, (w - cell) / 2, ya + ((yb - ya) - n * cell) / 2, cell, cell, { vertical: true, col: T[sp.ink], seed: s + 5, wk: 0.15 });
        if (sp.bands) sp.bands.forEach((k, i) => flat(g, rect(0, h * (0.775 + i * 0.022), w, h * (0.79 + i * 0.022)), T[k]));
        flat(g, [[0, h * 0.845 + j(3, 1)], [w, h * 0.845 + j(4, 1)], [w, h * 0.888 + j(5, 1)], [0, h * 0.888 + j(6, 1)]], T[GENRE[sp.genre]]);
        flat(g, rect(w * 0.1, h * 0.905, w * 0.9, h * 0.965), T.paper);
        P.rule(g, [w * 0.2, h * 0.935], [w * 0.8, h * 0.935], T.navy, 0.9, { seed: s + 7, dry: 0.3, alpha: 0.8 });
        if (sp.sticker) flat(g, P.oval(w * 0.62, h * 0.15, w * 0.27, w * 0.27, 8), T[sp.sticker === 'new' ? 'red' : 'yellow']);
        flat(g, rect(0, 0, Math.max(0.9, w * 0.08), h), T.paper, 0.42);
        flat(g, rect(w - Math.max(1.1, w * 0.11), 0, w, h), T.shade, 0.24);
        g.restore();
    }
    // Large (the insert: some 70 × 476): each spine a painting. A paper wrap under a clear
    // sleeve in a plastic case with round corners, and the years it has spent on the shelf.
    function spineBig(g, sp, w, h) {
        const s = sp.seed, body = T[sp.body], ink = T[sp.ink], u = h / 476, j = (i, a = 1) => (h1(s, i) - 0.5) * a, rr = 5.5 * u;
        g.save();
        g.beginPath();
        g.moveTo(rr, 0);
        g.lineTo(w - rr, 0);
        g.quadraticCurveTo(w, 0, w, rr);
        g.lineTo(w, h - rr);
        g.quadraticCurveTo(w, h, w - rr, h);
        g.lineTo(rr, h);
        g.quadraticCurveTo(0, h, 0, h - rr);
        g.lineTo(0, rr);
        g.quadraticCurveTo(0, 0, rr, 0);
        g.closePath();
        g.clip();
        P.area(g, rect(-2, -2, w + 2, h + 2), body, { seed: s, wob: 0, drift: 0.035, dir: Math.PI / 2, len: 90 * u, bw: 5 * u });
        const blk = (x0, y0, x1, y1, col, sd) => P.area(g, rect(x0, y0, x1, y1), col, { seed: s + sd, wob: 0.35 * u, step: 30, drift: 0.03, dir: Math.PI / 2, len: 40 * u, bw: 4 * u });
        let ya = 0.17, yb = 0.765;
        if (sp.layout === 0) {
            blk(-2, -2, w + 2, h * 0.135 + j(2, 3 * u), T[sp.top], 11);
            blk(-2, h * 0.8, w + 2, h + 2, T[sp.foot], 12);
            P.rule(g, [0, h * 0.146], [w, h * 0.146], ink, 1.6 * u, { seed: s + 13, alpha: 0.6, dry: 0.2 });
            ya = 0.175;
            yb = 0.785;
        } else if (sp.layout === 1) {
            blk(w * 0.11, h * 0.165, w * 0.89, h * 0.765, T[sp.panel], 11);
            for (const [a, b] of [[[w * 0.16, h * 0.175], [w * 0.16, h * 0.755]], [[w * 0.84, h * 0.175], [w * 0.84, h * 0.755]]]) P.rule(g, a, b, T[sp.top], 1.5 * u, { seed: s + a[0], dry: 0.15 });
            ya = 0.19;
            yb = 0.74;
        } else if (sp.layout === 2) {
            for (const v0 of [0.132, 0.748]) for (let k = 0; k < 3; k++) P.rule(g, [-2, h * (v0 + k * 0.011)], [w + 2, h * (v0 + k * 0.011)], T[sp.top], 3 * u, { seed: s + k + v0 * 100, dry: 0.08, over: 0 });
            ya = 0.185;
            yb = 0.735;
        } else {
            blk(w * 0.09, h * 0.125, w * 0.91, h * 0.315, T[sp.top], 11);
            emblem(g, sp.pic, w * 0.09, h * 0.125, w * 0.91, h * 0.315, T[sp.ec], T[sp.top], s);
            ya = 0.335;
            yb = 0.765;
        }
        mark(g, sp.mark, w * 0.5, h * 0.066, Math.min(w * 0.2, 15 * u), T[sp.mc], sp.layout === 0 ? T[sp.top] : body);
        if (sp.bands) {
            sp.bands.forEach((k, i) => blk(-2, h * (0.772 + i * 0.024), w + 2, h * (0.79 + i * 0.024), T[k], 30 + i));
            yb = 0.76;
        }
        // the title, down the spine; on a two-tape set, the tapes' numbers under it
        if (sp.twin) yb -= 0.1;
        const n = units(sp.title), cell = Math.min(w * 0.78, ((yb - ya) * h) / n, 56 * u);
        text(g, sp.title, (w - cell) / 2, ya * h + ((yb - ya) * h - n * cell) / 2, cell, cell, { vertical: true, col: ink, seed: s + 5, wk: 0.125 });
        if (sp.twin) {
            flat(g, P.oval(w * 0.3, (yb + 0.05) * h, 15 * u, 15 * u, 12), T[sp.top]);
            flat(g, P.oval(w * 0.7, (yb + 0.05) * h, 15 * u, 15 * u, 12), T[sp.top]);
            text(g, '1', w * 0.3 - 9 * u, (yb + 0.05) * h - 11 * u, 18 * u, 22 * u, { col: T.paper, seed: s + 41 });
            text(g, '2', w * 0.7 - 9 * u, (yb + 0.05) * h - 11 * u, 18 * u, 22 * u, { col: T.paper, seed: s + 42 });
        }
        // the shop's own: the genre's tape, the numbered label, a sticker
        const ty = h * 0.845, tc = T[GENRE[sp.genre]];
        P.area(g, [[-2, ty + j(3, 3 * u)], [w + 2, ty + j(4, 3 * u)], [w + 2, ty + 20 * u + j(5, 3 * u)], [-2, ty + 20 * u + j(6, 3 * u)]], tc, { seed: s + 21, wob: 0.3, drift: 0.02, dir: 0, len: 30 * u, bw: 3 * u });
        P.rule(g, [0, ty + 2.2 * u], [w, ty + 2.2 * u], T.paper, 1.4 * u, { seed: s + 22, alpha: 0.4, dry: 0.3 });
        P.rule(g, [0, ty + 19.5 * u], [w, ty + 19.5 * u], T.shade, 1.3 * u, { seed: s + 23, alpha: 0.35, dry: 0.1 });
        const ly = h * 0.902, tl = j(7, 0.035), lx0 = w * 0.08, lx1 = w * 0.92, lh = 30 * u;
        flat(g, [[lx0, ly - tl * w], [lx1, ly + tl * w], [lx1, ly + lh + tl * w], [lx0, ly + lh - tl * w]], T.paper);
        P.rule(g, [lx0, ly + lh - tl * w], [lx1, ly + lh + tl * w], T.shade, 1.1 * u, { alpha: 0.3, dry: 0 });
        if (sp.num) { const cw = Math.min(13 * u, (lx1 - lx0) * 0.86 / 4.3); text(g, sp.num, (lx0 + lx1) / 2 - cw * 2.12, ly + 5 * u, cw, 20 * u, { col: T.navy, seed: s + 24, wk: 0.11 }); }
        if (sp.sticker) {
            const sx = w - 24 * u, sy = h * 0.15, r = 17.5 * u, isNew = sp.sticker === 'new';
            flat(g, P.oval(sx, sy, r, r, 16), T[isNew ? 'red' : 'yellow']);
            if (isNew) text(g, '新', sx - 11 * u, sy - 11.5 * u, 22 * u, 22 * u, { col: T.cream, seed: s + 26, wk: 0.12 });
            else text(g, '7日', sx - 13.5 * u, sy - 8 * u, 13 * u, 16 * u, { col: T.red, seed: s + 26, wk: 0.13 });
            P.stroke(g, P.oval(sx, sy, r * 0.82, r * 0.82, 16).slice(8, 13), 1.6 * u, T.paper, { alpha: 0.5, t0: 0.4, t1: 0.4 });
        }
        // the sleeve and the case: shade on the right, a light along the left, a sheen, wear
        P.veil(g, rect(w * 0.7, 0, w, h), [w * 0.7, 0], [w, 0], T.shade, 0, 0.22);
        P.rule(g, [2.2 * u, 5 * u], [2.2 * u, h - 5 * u], T.paper, 2 * u, { seed: s + 31, alpha: 0.5, dry: 0.25 });
        P.rule(g, [w - 2.6 * u, 4 * u], [w - 2.6 * u, h - 4 * u], T.shade, 1.4 * u, { seed: s + 32, alpha: 0.3, dry: 0.1 });
        P.rule(g, [w * 0.17, h * 0.03], [w * 0.17, h * (0.36 + j(8, 0.1))], T.paper, 3.2 * u, { seed: s + 33, alpha: 0.2, dry: 0.12 });
        P.rule(g, [w * 0.17, h * 0.5], [w * 0.17, h * (0.7 + j(9, 0.08))], T.paper, 2.4 * u, { seed: s + 34, alpha: 0.14, dry: 0.2 });
        for (let k = 0; k < 4; k++) {
            if (h1(s, 60 + k) < 0.3) continue;
            const cx = k % 2 ? w - 3 * u : 3 * u, cy = k < 2 ? 4 * u : h - 4 * u;
            P.dab(g, cx, cy, (5 + 6 * h1(s, 64 + k)) * u, (9 + 8 * h1(s, 68 + k)) * u, 0.2 * j(72 + k, 2), T.paper, { alpha: 0.5, seed: s + 80 + k });
        }
        for (let k = 0; k < 3; k++) {
            if (h1(s, 90 + k) < 0.45) continue;
            const x = h1(s, 93 + k) < 0.5 ? 1.5 * u : w - 1.5 * u, y = h * (0.45 + 0.5 * h1(s, 96 + k));
            P.rule(g, [x, y], [x + j(99 + k, 2 * u), y + (10 + 14 * h1(s, 102 + k)) * u], T.paper, 1.3 * u, { alpha: 0.45, dry: 0.2 });
        }
        flat(g, rect(0, h - 2.4 * u, w, h), T.shade, 0.22);
        g.restore();
    }

    // ------------------------------------------------------------------ the shelving (any view)
    function shelving(g, c, o = {}) {
        const { pt, F, Y, X, Q } = tools(g, c), E = c.eye, S = c.F / (SH.edge - E[2]), sF = c.F / (SH.face - E[2]), big = S > 1200, px = (m) => m * S, rows = stock();
        const xa = SH.x0 + SH.ut, xb = SH.x1, zb = ROOM.back, y0 = 0.02, y1 = SH.top;
        Q(F(xa, xb, y0, y1, zb), T.recess, { seed: 'vs/panel', drift: 0.035, wob: 0 });
        const shadeUnder = (yu, d = 0.085) => { const sh = F(xa, xb, yu - d, yu, zb); if (onScreen(sh)) P.veil(g, sh, sh[0], sh[3], T.recessDeep, 0.9, 0); };
        SH.boards.forEach((yb, i) => {
            const yu = yb - SH.bt;
            shadeUnder(yu);
            if (yu > E[1]) { const f = Y(xa, xb, yu, SH.edge, zb); if (onScreen(f)) Q(f, tone(T.lamShade, -0.07), { seed: 'vs/under' + i, flat: !big, dir: 0, wob: 0 }); }
            else if (yb < E[1]) { const f = Y(xa, xb, yb, SH.edge, zb); if (onScreen(f)) Q(f, T.lamLight, { seed: 'vs/top' + i, flat: !big, dir: 0, wob: 0 }); }
        });
        shadeUnder(SH.head[0], 0.07);
        UPS.forEach(([ul, ur], j) => {
            const x = E[0] < ul ? ul : E[0] > ur ? ur : null;
            if (x === null) return;
            const f = X(x, y0, y1, SH.edge, zb);
            if (!onScreen(f)) return;
            // laminate in the shade of the bay: its grain runs up it, it darkens to the back and under every board
            const near = mix(T.lamShade, T.lamDark, 0.35), deep = mix(T.lamDark, T.recess, 0.55);
            P.grade(g, f, f[0], f[1], [near, mix(near, deep, 0.55), deep], { seed: 'vs/upside' + j, flat: !big, wob: 0, drift: 0.015 });
            if (big) {
                const q = quad(f[0], f[1], f[2], f[3]);
                for (let k = 0; k < 9; k++) { const u = (k + 0.5 + (h1(47 + j, k) - 0.5) * 0.7) / 9; P.rule(g, q(u, 0), q(u + (h1(53 + j, k) - 0.5) * 0.03, 1), T.grain, 1.5, { seed: 'vs/upgrain' + j + k, alpha: 0.3, dry: 0.35, wob: 1.6 }); }
            }
            SH.boards.concat([SH.head[0] + SH.bt]).forEach((yb) => { const v = X(x, yb - SH.bt - 0.07, yb - SH.bt, SH.edge, zb); if (onScreen(v)) P.veil(g, v, v[0], v[3], T.recessDeep, 0.6, 0); });
        });
        const sideFace = (cs, x, yb, yt) => {
            const f = X(x, yb, yt, SH.face, SH.face + SH.cd);
            g.save();
            if (yb > E[1]) {   // seen from below, the board it stands on hides its foot
                g.beginPath();
                g.rect(-60, -60, W + 120, pt([x, yb, SH.edge])[1] + 60);
                g.clip();
            }
            flat(g, f, mix(tone(T[cs.sp.body], -0.08), T.shade, 0.28));
            if (big) {
                const q = quad(f[0], f[1], f[2], f[3]);
                flat(g, qr(q, 0.1, 0.07, 0.9, 0.4), mix(T[cs.sp.top], T.shade, 0.3));
                for (let n = 0; n < 9; n++) P.rule(g, q(0.12, 0.47 + n * 0.045), q(0.5 + 0.38 * h1(cs.sp.seed, n + 200), 0.47 + n * 0.045), mix(T[cs.sp.ink], T.shade, 0.3), 1.6, { alpha: 0.6, dry: 0.2 });
                P.veil(g, f, f[0], f[1], T.recessDeep, 0, 0.7);
                P.rule(g, f[0], f[3], T.paper, 1.6, { alpha: 0.4, dry: 0.2 });
            }
            g.restore();
        };
        const tag = (x, yTop) => {
            const f = F(x - 0.013, x + 0.013, yTop - 0.099, yTop - 0.014, SH.edge - 0.004), q = quad(f[0], f[1], f[2], f[3]), t0 = q(0.5, 0), hook = pt([x + 0.002, yTop + 0.004, SH.edge - 0.002]);
            if (!onScreen(f)) return;
            P.rule(g, hook, t0, T.navy, Math.max(0.7, px(0.0012)), { dry: 0 });
            flat(g, [q(0, 0.06), q(0.2, 0), q(0.8, 0), q(1, 0.06), q(1, 1), q(0, 1)], T.paper);
            P.rule(g, q(0.02, 1), q(0.98, 1), T.shade, Math.max(0.7, px(0.0008)), { alpha: 0.4, dry: 0 });
            P.rule(g, q(0.08, 0.1), q(0.92, 0.1), T.red, Math.max(0.7, px(0.0012)), { dry: 0.1 });
            flat(g, P.oval(t0[0], q(0.5, 0.045)[1], Math.max(0.8, px(0.0022)), Math.max(0.8, px(0.0022)), 8), T.navy);
            textQ(g, '貸出中', q, 0.1, 0.15, 0.8, 0.25, { vertical: true, col: T.red, seed: 'tag' + x, wk: 0.13 });
        };
        rows.forEach((bay, b) => bay.forEach((row, i) => {
            const yb = SH.boards[i], yt = yb + SH.ch, [bx0, bx1] = BAYS[b];
            if (!onScreen(F(bx0, bx1, yb, yt + 0.01, SH.face))) return;
            row.forEach((cs, k) => {
                if (cs.gap || Math.abs(cs.lean) > 1) return;
                const next = row[k + 1], prev = row[k - 1];
                if (cs.x1 < E[0] && (next ? next.gap : bx1 - cs.x1 > 0.008)) sideFace(cs, cs.x1, yb, yt);
                if (cs.x0 > E[0] && (prev ? prev.gap : cs.x0 - bx0 > 0.008)) sideFace(cs, cs.x0, yb, yt);
            });
            if (yt < E[1]) row.forEach((cs) => {
                if (cs.gap || Math.abs(cs.lean) > 1) return;
                const f = Y(cs.x0, cs.x1, yt + cs.dh, SH.face, SH.face + SH.cd);
                if (!onScreen(f, 4)) return;
                // the head of a case: under the board above, so darker than its spine and darker still to the back
                flat(g, f, mix(tone(T[cs.sp.body], -0.03), T.shade, 0.24));
                P.veil(g, f, f[3], f[0], T.recessDeep, 0.04, 0.6);
                if (big) {
                    const q = quad(f[0], f[1], f[2], f[3]);
                    P.rule(g, q(0.06, 0.62), q(0.94, 0.62), T.shade, 1.4, { alpha: 0.3, dry: 0.2 });
                    P.rule(g, q(0.03, 0.97), q(0.97, 0.97), T.paper, 2, { alpha: 0.45, dry: 0.2 });
                }
                P.rule(g, f[1], f[2], T.shade, Math.max(0.7, px(0.0009)), { alpha: 0.4, dry: 0 });
            });
            const draw = (cs) => {
                const X0 = c.cx + sF * (cs.x0 - E[0]), w = sF * (cs.x1 - cs.x0), Yb = c.cy - sF * (yb - E[1]), h = sF * (SH.ch + cs.dh);
                if (X0 > W + 80 || X0 + w < -80) return;
                if (o.skipPick && cs.pick) { flat(g, rect(X0 - 1.5, Yb - h - 1, X0 + w + 1.5, Yb + 1), T.recessDeep); return; }
                g.save();
                if (Math.abs(cs.lean) > 0.01) {
                    const right = cs.lean > 0;
                    g.translate(right ? X0 + w : X0, Yb);
                    g.rotate((cs.lean * Math.PI) / 180);
                    g.translate(right ? -w : 0, -h);
                } else g.translate(X0, Yb - h);
                (w > 34 ? spineBig : spineSmall)(g, cs.sp, w, h);
                g.restore();
            };
            row.filter((cs) => !cs.gap && Math.abs(cs.lean) <= 1).forEach(draw);
            row.filter((cs) => !cs.gap && Math.abs(cs.lean) > 1).forEach(draw);
            // the board above keeps the tubes' light off the top of the row
            const stood = row.filter((cs) => !cs.gap), v = F(Math.min(...stood.map((cs) => cs.x0)), Math.max(...stood.map((cs) => cs.x1)), yt - 0.05, yt + 0.008, SH.face);
            P.veil(g, v, v[0], v[3], T.recessDeep, 0.55, 0);
            hr(g, pt([bx0, yb, SH.face])[0], pt([bx1, yb, SH.face])[0], pt([bx0, yb, SH.face])[1] - 0.5, T.shade, Math.max(0.8, px(0.002)), { alpha: 0.35, dry: 0, over: 0 });
            row.forEach((cs) => { if (cs.gap && cs.tag) tag((cs.x0 + cs.x1) / 2, i < SH.boards.length - 1 ? SH.boards[i + 1] - SH.bt : SH.head[0]); });
        }));
        // the boards' edges: laminate with its grain, a light along the top, a clear rail for the tabs
        SH.boards.forEach((yb, i) => {
            const f = F(xa, xb, yb - SH.bt, yb, SH.edge);
            if (!onScreen(f)) return;
            Q(f, T.lam, { seed: 'vs/board' + i, drift: 0.03, dir: 0, flat: !big, wob: 0.15, len: 220, bw: 4 });
            const n = big ? 7 : 1, hh = f[3][1] - f[0][1], e = Math.max(0.8, px(0.0016));
            for (let k = 0; k < n; k++) hr(g, f[0][0], f[1][0], f[0][1] + hh * ((k + 0.5 + (h1(31 + i, k) - 0.5) * 0.6) / n), T.grain, Math.max(0.6, px(0.0007)), { seed: i * 20 + k, alpha: big ? 0.45 : 0.4, wob: big ? 1.8 : 0.3, dry: 0.3 });
            hr(g, f[0][0], f[1][0], f[0][1] + e / 2, T.lamLight, e, { seed: i + 300, dry: 0.05 });
            hr(g, f[0][0], f[1][0], f[3][1] - e / 2, T.lamDark, e, { seed: i + 320, alpha: 0.75, dry: 0.05 });
            const rl = F(xa, xb, yb - SH.bt - 0.007, yb - SH.bt * 0.45, SH.edge - 0.003);
            flat(g, [[Math.max(-40, rl[0][0]), rl[0][1]], [Math.min(W + 40, rl[1][0]), rl[1][1]], [Math.min(W + 40, rl[2][0]), rl[2][1]], [Math.max(-40, rl[3][0]), rl[3][1]]], T.paper, 0.32);
            hr(g, rl[0][0], rl[1][0], rl[0][1], T.paper, Math.max(0.6, px(0.0007)), { seed: i + 340, alpha: 0.7, dry: 0.3 });
            hr(g, rl[0][0], rl[1][0], rl[3][1], T.lamDark, Math.max(0.6, px(0.0008)), { seed: i + 360, alpha: 0.5, dry: 0.1 });
        });
        TABS.forEach((tb) => {
            const yb = SH.boards[tb.i], txt = NAMES[tb.genre], wd = 0.034 + units(txt) * 0.0165, f = F(tb.x, tb.x + wd, yb - 0.037, yb - 0.004, SH.edge - 0.005);
            if (!onScreen(f)) return;
            const dy = tb.tilt * px(0.0012);
            f[1][1] += dy;
            f[2][1] += dy;
            const q = quad(f[0], f[1], f[2], f[3]);
            flat(g, [q(0, 1), q(1, 1), q(1.012, 1.06), q(0.012, 1.06)], T.shade, 0.3);
            flat(g, f, T.paper);
            flat(g, qr(q, 0, 0, 0.022 / wd, 1), T[GENRE[tb.genre]]);
            textQ(g, txt, q, 0.027 / wd, 0.17, 0.0165 / wd, 0.66, { col: T.ink, seed: 'tab' + tb.b + tb.i, wk: 0.13 });
            P.rule(g, q(0.02, 0.06), q(0.98, 0.06), T.paper, Math.max(0.6, px(0.0006)), { alpha: 0.8, dry: 0.3 });
            if (big) P.rule(g, q(0.86, 0.1), q(0.8, 0.9), T.white, 3, { alpha: 0.5, dry: 0.3 });
        });
        UPS.forEach(([ul, ur], j) => {
            const f = F(ul, ur, y0, y1, SH.edge);
            if (!onScreen(f)) return;
            const cl = [[f[0][0], Math.max(-60, f[0][1])], [f[1][0], Math.max(-60, f[1][1])], [f[2][0], Math.min(H + 60, f[2][1])], [f[3][0], Math.min(H + 60, f[3][1])]];
            Q(cl, T.lam, { seed: 'vs/up' + j, drift: 0.03, dir: Math.PI / 2, flat: !big, wob: 0.15, len: 200, bw: 4 });
            const n = big ? 5 : 1, ww = f[1][0] - f[0][0], e = Math.max(0.8, px(0.0016));
            for (let k = 0; k < n; k++) vr(g, f[0][0] + ww * ((k + 0.5 + (h1(51 + j, k) - 0.5) * 0.6) / n), f[0][1], f[3][1], T.grain, Math.max(0.6, px(0.0007)), { seed: j * 20 + k + 400, alpha: 0.42, wob: big ? 1.8 : 0.3, dry: 0.3 });
            vr(g, f[0][0] + e / 2, f[0][1], f[3][1], T.lamLight, e, { seed: j + 420, dry: 0.05 });
            vr(g, f[1][0] - e / 2, f[0][1], f[3][1], T.lamDark, e, { seed: j + 440, alpha: 0.7, dry: 0.05 });
        });
        // the header over the shelving, lettered with what each bay holds
        const hd = F(SH.x0, xb, SH.head[0], SH.head[1], SH.edge - 0.008);
        if (onScreen(hd)) {
            const q = quad(hd[0], hd[1], hd[2], hd[3]), ww = xb - SH.x0;
            Q(hd, T.header, { seed: 'vs/header', drift: 0.03, dir: 0, wob: 0.3 });
            flat(g, qr(q, 0, 0, 1, 0.1), T.headerLight, 0.6);
            flat(g, qr(q, 0, 0.84, 1, 1), T.pink);
            P.rule(g, q(0, 0.82), q(1, 0.82), T.cream, 1.6, { dry: 0.1 });
            P.rule(g, q(0, 1), q(1, 1), T.shade, 2, { alpha: 0.5, dry: 0 });
            P.rule(g, q(0, 0.008), q(1, 0.008), T.paper, 1.4, { alpha: 0.6, dry: 0.2 });
            BAYS.forEach(([b0, b1], b) => {
                const n = units(HEADS[b]), cell = Math.min(0.1, (b1 - b0 - 0.1) / n), cu = cell / ww;
                textQ(g, HEADS[b], q, ((b0 + b1) / 2 - SH.x0 - (n * cell) / 2) / ww, 0.2, cu, (cell * 1.12) / 0.22, { col: T.cream, seed: 'head' + b, wk: 0.125 });
            });
            UPS.slice(1).forEach(([ul, ur]) => { const p = q(((ul + ur) / 2 - SH.x0) / ww, 0.45); mark(g, 'dia', p[0], p[1], 7, T.pink); });
            // on top of the unit: what a week costs, and stock that has no place yet
            const { qf } = tools(g, c);
            const bq = qf(-0.12, 0.64, 2.335, 2.47, zb - 0.002);
            flat(g, [bq(0.004, 1), bq(1.004, 1), bq(1.004, 1.07), bq(0.004, 1.07)], T.shade, 0.25);
            P.area(g, qr(bq, 0, 0, 1, 1), T.cream, { seed: 'vs/price', drift: 0.02, wob: 0.4 });
            P.rule(g, bq(0.03, 0.9), bq(0.97, 0.9), T.pink, 2.4, { dry: 0.15 });
            const cu = 0.1 / 0.76, cv = 0.105 / 0.135;
            textQ(g, '7日', bq, 0.05, 0.08, cu, cv, { col: T.red, seed: 'price1', wk: 0.14 });
            textQ(g, '300円', bq, 0.05 + 2.66 * cu, 0.08, cu, cv, { col: T.navy, seed: 'price2', wk: 0.13 });
            for (const [u, v] of [[0.02, 0.1], [0.98, 0.1]]) { const p = bq(u, v); P.dab(g, p[0], p[1], 14, 7, 0.5, T.lilac, { alpha: 0.9 }); }
            const bx = F(0.8, 1.14, 2.3, 2.47, 4.39), bqd = quad(bx[0], bx[1], bx[2], bx[3]);
            Q(X(0.8, 2.3, 2.47, 4.39, 4.49), tone(T.carton, -0.1), { flat: true });
            Q(bx, T.carton, { seed: 'vs/carton', drift: 0.03, wob: 0.4 });
            flat(g, qr(bqd, 0.44, 0, 0.56, 1), T.cream, 0.75);
            P.rule(g, bqd(0, 0.16), bqd(1, 0.16), tone(T.carton, -0.12), 1.4, { dry: 0.1 });
            textQ(g, 'ビデオ', bqd, 0.08, 0.34, 0.1, 0.4, { col: T.navy, seed: 'carton', wk: 0.13 });
            [[1.2, 5, 0], [1.44, 3, 0.01]].forEach(([x, n, sh], si) => {
                for (let k = 0; k < n; k++) {
                    const r = P.rng('vs/stack' + si + k), sp = specOf(r, 'drama', 1), dx = (r() - 0.5) * 0.02 + sh, f = F(x + dx, x + dx + 0.205 * (si ? 0.62 : 1), 2.3 + k * 0.031, 2.33 + k * 0.031, 4.38), sq = quad(f[0], f[1], f[2], f[3]);
                    flat(g, f, T[sp.body]);
                    flat(g, qr(sq, 0, 0, 0.12, 1), T[sp.top]);
                    textQ(g, sp.title, sq, 0.18, 0.14, 0.07, 0.72, { col: T[sp.ink], seed: sp.seed, wk: 0.14 });
                    P.rule(g, sq(0, 1), sq(1, 1), T.shade, 1.2, { alpha: 0.5, dry: 0 });
                    P.rule(g, sq(0, 0.06), sq(1, 0.06), T.paper, 1, { alpha: 0.5, dry: 0.3 });
                }
            });
        }
    }

    // ------------------------------------------------------------------ the wide view: outside the window
    const OUT = { x: 56, y: 256, w: 464, h: 488 };   // the box the two outside layers are painted in
    function tiled(g, rl, rr, er, el, seed, rows = 5) {
        P.area(g, [rl, rr, er, el], T.roof, { seed, drift: 0.03, wob: 0.4, dir: 0 });
        for (let k = 1; k < rows; k++) { const u = k / rows; P.rule(g, [lerp(rl[0], el[0], u), lerp(rl[1], el[1], u)], [lerp(rr[0], er[0], u), lerp(rr[1], er[1], u)], T.roofShade, 1.1, { seed: seed + k, alpha: 0.6, dry: 0.15 }); }
        const n = Math.max(4, Math.round(Math.hypot(rr[0] - rl[0], rr[1] - rl[1]) / 9));
        for (let k = 1; k < n; k++) { const u = k / n; P.rule(g, [lerp(rl[0], rr[0], u), lerp(rl[1], rr[1], u)], [lerp(el[0], er[0], u), lerp(el[1], er[1], u)], T.roofShade, 0.8, { seed: seed + 40 + k, alpha: 0.4, dry: 0.3 }); }
        P.rule(g, rl, rr, T.roofLight, 3, { seed: seed + 90, dry: 0.05 });
        P.rule(g, el, er, T.roofLight, 1.4, { seed: seed + 91, alpha: 0.8, dry: 0.2 });
    }
    // The dusk in the window, in the manner of sets/sky.js and from its paints, looking away from
    // the sun (it is off to the left): peach low over the far shore, pink, then lilac. The pane
    // frames a narrow slice of the sky, so the elevations are stretched (designed, not true) for
    // the whole turn from peach to lilac to fit in it, and the green light crosses the lilac.
    const SKY = { x0: 40, x1: 536, top: 240 };
    const skyAz = (x) => lerp(66, 114, (x - SKY.x0) / (SKY.x1 - SKY.x0)), skyEl = (y) => 22 * clamp((VIEWS.wall.cy - y) / (VIEWS.wall.cy - 262)) ** 1.12;
    const skyAt = (x, y) => Sky.at(skyAz(x), skyEl(y));
    // A heap of cloud standing on (cx, cy): rounds of a lilac a little under the sky's, each lit on
    // the side that looks down at the low sun (to the left), and the light along its flat base.
    function heap(g, cx, cy, w, h, seed, o = {}) {
        const r = P.rng(seed), c = Sky.tones(skyAz(cx), skyEl(cy) + 2), n = Math.max(5, Math.round((w / h) * 3.1)), puffs = [], lean = o.lean ?? 0.12;
        const body = mix(c.sh, c.sky, 0.42), dark = mix(c.deep, c.sky, 0.35), half = mix(c.mid, c.sky, 0.25), light = mix(c.mid, c.lit, 0.45);
        for (let i = 0; i < n; i++) {
            const u = ((i + 0.5) / n) * 2 - 1 + (r() - 0.5) * 0.14, k = Math.max(0.26, 1 - Math.abs(u + lean) ** 1.7) * (0.6 + 0.55 * r()), ry = h * 0.5 * k, rx = ry * (1.05 + 0.4 * r());
            const x = cx + u * w * 0.42, y = cy - h * 0.1 - ry * 0.7;
            // a smaller round riding on the shoulder of a large one, behind it
            if (ry > h * 0.27 && r() < 0.8) { const a = -0.7 - r() * 1.7, rr = ry * (0.42 + 0.2 * r()); puffs.push([x + Math.cos(a) * rx * 0.78, y + Math.sin(a) * ry * 0.78, rr * 1.2, rr, -1]); }
            puffs.push([x, y, rx, ry, ry]);
        }
        puffs.sort((p, q) => p[4] - q[4]);   // the small ones behind, the large ones in front
        const el = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, 6.2832); };
        g.save();
        g.beginPath();
        g.rect(cx - w, cy - h * 1.6, 2 * w, h * 1.6 - h * 0.04);   // the base is cut level
        g.clip();
        for (const [x, y, rx, ry] of puffs) {
            g.save();
            el(x, y, rx, ry);
            g.clip();
            g.fillStyle = css(body);
            g.fillRect(x - rx - 1, y - ry - 1, 2 * rx + 2, 2 * ry + 2);
            el(x + rx * 0.55, y - ry * 0.5, rx * 0.7, ry * 0.62);
            g.fillStyle = css(dark, 0.4);
            g.fill();
            el(x - rx * 0.34, y + ry * 0.62, rx * 0.84, ry * 0.7);
            g.fillStyle = css(half);
            g.fill();
            el(x - rx * 0.46, y + ry * 0.98, rx * 0.8, ry * 0.62);
            g.fillStyle = css(light);
            g.fill();
            g.restore();
        }
        g.restore();
        // the base: the light under it, and wisps let go at its ends, dragged level with a dry brush
        P.stroke(g, [[cx - w * 0.5, cy - h * 0.05], [cx, cy - h * 0.02], [cx + w * 0.47, cy - h * 0.06]], h * 0.14, c.lit, { t0: 0.1, t1: 0.1, seed: seed + 'b', bristle: 0.02 });
        P.stroke(g, [[cx - w * 0.56, cy + h * 0.01], [cx - w * 0.1, cy + h * 0.035], [cx + w * 0.3, cy + h * 0.01]], h * 0.07, c.hi, { t0: 0.1, t1: 0.1, seed: seed + 'h' });
        for (let i = 0; i < 4; i++) {
            const sd = i % 2 ? 1 : -1, xa = cx + sd * w * (0.36 + 0.14 * r()), l = sd * w * (0.14 + 0.2 * r()), y = cy - h * (0.04 + 0.2 * r());
            P.stroke(g, [[xa, y], [xa + l * 0.5, y + h * 0.02], [xa + l, y - h * 0.01]], h * (0.05 + 0.05 * r()), i < 2 ? c.mid : body, { t0: 0.7, t1: 0.05, alpha: 0.8, seed: seed + 'w' + i });
        }
    }
    // a bar of cloud low over the shore, the light under it (as sets/sky.js lays its bars)
    function bank(g, xa, xb, y, th, seed) {
        const r = P.rng(seed), c = Sky.tones(skyAz((xa + xb) / 2), skyEl(y) + 1), w = xb - xa;
        for (let k = 0; k < 4; k++) {
            const a = xa + r() * w * 0.3, b = xb - r() * w * 0.3, yy = y + (r() - 0.5) * th * 1.3, tw = th * (0.5 + r() * 0.7), pts = [[a, yy], [(a + b) / 2, yy + (r() - 0.5) * th * 0.5], [b, yy + (r() - 0.5) * th * 0.4]];
            P.stroke(g, pts.map((q) => [q[0], q[1] - tw * 0.24]), tw * 0.8, c.sh, { t0: 0.04, t1: 0.04, seed: seed + 's' + k });
            P.stroke(g, pts, tw, c.mid, { t0: 0.04, t1: 0.04, seed: seed + 'm' + k });
        }
        for (let k = 0; k < 4; k++) {
            const a = xa + w * (0.04 + r() * 0.5), l = w * (0.2 + r() * 0.3), yy = y + th * (0.25 + r() * 0.5);
            P.stroke(g, [[a, yy], [a + l / 2, yy + th * 0.1], [a + l, yy - th * 0.05]], th * (0.24 + r() * 0.2), k % 2 ? c.lit : c.hi, { t0: 0.04, t1: 0.04, seed: seed + 'l' + k });
        }
    }
    // the far layer: sky, the far shore, the bay (the light passes in front of it)
    function paintFar(g) {
        const hz = VIEWS.wall.cy, { x0, x1, top } = SKY;
        {
            const q = 4, w = Math.ceil((x1 - x0) / q), h = Math.ceil((hz + 4 - top) / q), tc = document.createElement('canvas');
            tc.width = w;
            tc.height = h;
            const tg = tc.getContext('2d'), im = tg.createImageData(w, h), d = im.data;
            for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const c = skyAt(x0 + (x + 0.5) * q, top + (y + 0.5) * q); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; }
            tg.putImageData(im, 0, 0);
            g.imageSmoothingEnabled = true;
            g.imageSmoothingQuality = 'high';
            g.drawImage(tc, x0, top, w * q, h * q);
        }
        P.streaks(g, { x: x0, y: top, w: x1 - x0, h: hz - top }, { seed: 'vs/sky', n: 110, len: 170, w: 7, dir: 0, spread: 0.015, a: 0.3, cols: (x, y, r) => tone(skyAt(x, y + (r() - 0.5) * 36), (r() - 0.5) * 0.02) });
        // the warm band the sun leaves low over the shore
        P.veil(g, rect(x0, 452, x1, hz + 2), [0, hz], [0, 452], T.cloudLit, 0.55, 0);
        P.glow(g, 96, hz - 4, 260, 46, pc('#fff0cf'), 0.5, 'source-over');
        // the first stars, in the lilac
        for (const [x, y, s] of [[258, 304, 1.5], [150, 291, 0.8], [386, 301, 1.1], [432, 293, 0.7]]) {
            P.dab(g, x, y, 3.4 * s, 3.4 * s, 0, T.white, { alpha: 0.95, seed: x });
            if (s > 1) for (const [dx, dy] of [[1, 0], [0, 1]]) P.rule(g, [x - dx * 8 * s, y - dy * 8 * s], [x + dx * 8 * s, y + dy * 8 * s], T.white, 1.1, { alpha: 0.7, dry: 0, taper: 1, over: 0 });
        }
        // clouds: a heap high on the left, a smaller one beyond the pole, a far one and a long bank
        // low over the shore; the middle of the sky, where the light crosses, is left open
        heap(g, 156, 342, 132, 46, 'vs/heapA');
        heap(g, 418, 336, 92, 30, 'vs/heapB', { lean: -0.15 });
        heap(g, 228, 461, 74, 19, 'vs/heapC', { lean: 0.2 });
        bank(g, 56, 300, 487, 8, 'vs/bankA');
        bank(g, 250, 536, 470, 6, 'vs/bankB');
        for (const [xa, xb, y, k] of [[196, 290, 432, 0], [70, 150, 441, 1]]) { const c = Sky.tones(skyAz(xa), skyEl(y)); P.stroke(g, [[xa, y], [(xa + xb) / 2, y - 2], [xb, y + 1]], 3.4, c.sh, { seed: 'vs/wisp' + k, alpha: 0.7, t0: 0.1, t1: 0.1 }); P.stroke(g, [[xa + 10, y + 2], [(xa + xb) / 2, y + 0.6], [xb - 12, y + 2.4]], 1.6, c.lit, { seed: 'vs/wispl' + k, alpha: 0.85, t0: 0.1, t1: 0.1 }); }
        // the far shore with its first lights, a headland nearer
        const far = mix(T.hill, skyAt(280, hz - 6), 0.42);
        P.area(g, [[x0, 516], [92, 511], [140, 507], [186, 512], [236, 516], [296, 511], [352, 506], [404, 509], [466, 514], [x1, 511], [x1, hz + 2], [x0, hz + 2]], far, { seed: 'vs/shore', wob: 0.5, drift: 0.02 });
        P.area(g, [[286, 522], [330, 518], [384, 513], [440, 512], [x1, 508], [x1, hz + 2], [286, hz + 2]], T.hill, { seed: 'vs/head', wob: 0.5, drift: 0.02 });
        P.rule(g, [x0, 510.5], [300, 510.5], T.cloudLit, 1.2, { seed: 'vs/shorel', alpha: 0.5, dry: 0.4, wob: 0.6 });
        for (const [x, y] of [[104, 521], [131, 522], [176, 521], [214, 522], [318, 521], [352, 520], [401, 521]]) P.dab(g, x, y, 3, 2.2, 0, T.lamp, { alpha: 0.9 });
        // the bay, holding the sky upside down: peach under the shore, lilac towards us
        P.grade(g, rect(x0, hz, x1, 750), [0, hz], [0, 660], [T.waterLight, T.water, mix(T.water, T.waterShade, 0.5), T.waterShade], { seed: 'vs/bay', dir: 0, drift: 0.015, len: 90, bw: 4 });
        const r = P.rng('vs/ripples');
        for (let i = 0; i < 30; i++) {
            const u = (i / 30) ** 1.3, y = hz + 4 + u * 130, len = 18 + u * 90 * (0.5 + r()), x = x0 + r() * (x1 - x0);
            P.rule(g, [x, y], [x + len, y], i % 3 ? T.waterLight : T.waterShade, 1 + u * 1.6, { seed: i + 500, alpha: 0.55, dry: 0.3, wob: 0.25 });
        }
        for (let i = 0; i < 9; i++) { const y = hz + 5 + i * 7.5, hw = 10 + i * 3.4 + 16 * r(), x = 104 + (r() - 0.5) * 26; P.rule(g, [x - hw, y], [x + hw, y], T.cloudLit, 1.5 + i * 0.12, { seed: i + 560, alpha: 0.75, dry: 0.25, wob: 0.25 }); }
    }
    // the near layer: the street below, the neighbour, the pole, the lot's wall (the light passes behind it)
    function paintLot(g) {
        // roofs of the street below, a tree between them, an aerial
        tiled(g, [40, 604], [170, 600], [184, 644], [30, 650], 610);
        P.area(g, P.oval(180, 622, 18, 26, 12), T.leafShade, { seed: 'vs/tree', wob: 0.8 });
        for (const [x, y, rx] of [[174, 606, 9], [186, 612, 8], [179, 600, 6]]) flat(g, P.oval(x, y, rx, rx * 0.8, 9), T.leaf, 0.9);
        tiled(g, [190, 615], [300, 611], [312, 648], [184, 654], 620);
        P.rule(g, [120, 603], [120, 564], T.wire, 1.4, { dry: 0 });
        for (const [y, hw] of [[567, 11], [573, 9], [579, 7]]) P.rule(g, [120 - hw, y], [120 + hw, y], T.wire, 1, { dry: 0 });
        P.rule(g, [120, 584], [130, 600], T.wire, 0.9, { dry: 0 });
        // the neighbour's annex with the water tank on its flat roof
        P.grade(g, rect(286, 452, 376, 670), [0, 452], [0, 670], [T.houseShade, T.houseShade, T.houseDeep], { seed: 'vs/annex', drift: 0.02 });
        P.rule(g, [284, 452], [378, 452], T.blockCap, 3.4, { dry: 0.05 });
        P.rule(g, [284, 456.5], [378, 456.5], T.houseDeep, 1.6, { alpha: 0.7, dry: 0.1 });
        flat(g, rect(318, 500, 350, 542), T.houseDeep);
        flat(g, rect(321, 503, 347, 539), mix(T.roofShade, T.navy, 0.4));
        P.rule(g, [334, 503], [334, 539], T.houseDeep, 1.6, { dry: 0 });
        P.rule(g, [316, 544], [352, 544], T.blockCap, 2, { dry: 0.1 });
        P.rule(g, [366, 458], [366, 660], T.steel, 2.2, { dry: 0.05 });
        for (const x of [314, 356]) P.rule(g, [x, 421], [x, 452], T.steel, 2.2, { dry: 0 });
        P.rule(g, [314, 450], [356, 424], T.steel, 1.3, { dry: 0 });
        P.rule(g, [314, 424], [356, 450], T.steel, 1.3, { dry: 0 });
        P.rule(g, [306, 421], [364, 421], T.steel, 3, { dry: 0 });
        P.grade(g, rect(308, 352, 362, 420), [308, 0], [362, 0], [tone(T.tank, 0.02), T.tank, T.tankShade, tone(T.tankShade, -0.05)], { seed: 'vs/tank', drift: 0.015, wob: 0.3 });
        flat(g, P.oval(335, 352, 27, 6.5, 16), tone(T.tank, 0.03));
        flat(g, P.oval(335, 350, 9, 3, 10), T.tankShade);
        flat(g, rect(331, 344, 339, 350), T.tankShade);
        for (const y of [374, 401]) P.stroke(g, [[308, y - 1.5], [335, y + 1.5], [362, y - 1.5]], 1.6, T.tankShade, { t0: 1, t1: 1, alpha: 0.9 });
        P.rule(g, [313, 358], [313, 414], T.paper, 2, { alpha: 0.6, dry: 0.3 });
        P.stroke(g, [[362, 410], [369, 410], [369, 452]], 2.2, T.steel, { t0: 1, t1: 1 });
        // the neighbour's house: a hipped roof of tiles, a lit window, washing out on the pole
        P.grade(g, rect(380, 436, 540, 670), [0, 436], [0, 670], [T.house, T.house, T.houseShade], { seed: 'vs/house', drift: 0.02 });
        tiled(g, [398, 372], [540, 372], [540, 432], [372, 432], 630, 6);
        P.rule(g, [372, 432], [398, 372], T.roofLight, 2.6, { dry: 0.05 });
        flat(g, rect(376, 432, 540, 439), T.houseDeep);
        P.veil(g, rect(380, 439, 540, 462), [0, 439], [0, 462], T.houseDeep, 0.5, 0);
        flat(g, rect(394, 460, 448, 524), T.houseDeep);
        P.grade(g, rect(397, 463, 445, 521), [0, 463], [0, 521], [tone(T.lamp, 0.03), T.lamp, mix(T.lamp, T.peach, 0.5)], { seed: 'vs/lit', flat: true });
        flat(g, [[397, 463], [412, 463], [409, 521], [397, 521]], T.cream, 0.7);
        for (const x of [401, 405]) P.rule(g, [x, 465], [x - 1, 520], T.peach, 0.9, { alpha: 0.7, dry: 0.2 });
        P.rule(g, [421, 463], [421, 521], T.houseDeep, 1.8, { dry: 0 });
        P.rule(g, [397, 492], [445, 492], T.houseDeep, 1.4, { dry: 0 });
        P.rule(g, [392, 526], [450, 526], T.blockCap, 2.4, { dry: 0.1 });
        P.glow(g, 421, 492, 60, 50, T.lamp, 0.22, 'screen');
        P.rule(g, [452, 476], [540, 476], T.steel, 2, { dry: 0 });
        for (const x of [456, 522]) P.rule(g, [x, 440], [x, 478], T.steel, 1.4, { dry: 0 });
        P.area(g, [[459, 477], [483, 477], [485, 530], [461, 532]], T.cloth, { seed: 'vs/towel', wob: 0.5, flat: true });
        flat(g, [[477, 477], [483, 477], [485, 530], [479, 531]], T.clothShade, 0.8);
        for (const y of [500, 506]) P.rule(g, [460, y], [484, y], T.pink, 1.3, { dry: 0.1 });
        flat(g, [[488, 486], [497, 481], [509, 481], [518, 486], [515, 494], [511, 492], [512, 528], [494, 528], [495, 492], [491, 494]], T.sky);
        flat(g, [[505, 492], [512, 492], [512, 528], [506, 528]], mix(T.sky, T.shade, 0.3), 0.8);
        P.stroke(g, [[497, 481], [503, 477], [509, 481]], 1.1, T.steel, { t0: 1, t1: 1 });
        P.rule(g, [503, 477], [503, 474], T.steel, 1, { dry: 0 });
        flat(g, rect(398, 554, 440, 590), T.tank);
        flat(g, rect(398, 584, 440, 590), T.tankShade);
        flat(g, P.oval(414, 570, 11, 11, 14), T.tankShade);
        flat(g, P.oval(414, 570, 4, 4, 8), T.tank);
        for (const y of [560, 566, 572]) P.rule(g, [428, y], [437, y], T.tankShade, 1, { dry: 0 });
        P.rule(g, [448, 548], [540, 548], T.steel, 3, { dry: 0 });
        for (let x = 452; x < 540; x += 9) P.rule(g, [x, 550], [x, 600], T.steel, 1.3, { dry: 0.05 });
        P.rule(g, [446, 601], [540, 601], T.houseDeep, 3.4, { dry: 0 });
        flat(g, rect(384, 562, 392, 584), T.tankShade);
        // the power pole and its lines
        P.grade(g, rect(463, 240, 473, 670), [463, 0], [473, 0], [T.pole, T.pole, T.poleShade], { seed: 'vs/pole', flat: true, wob: 0.2 });
        P.rule(g, [438, 318], [498, 318], T.poleShade, 4, { dry: 0 });
        P.rule(g, [448, 346], [490, 346], T.poleShade, 3, { dry: 0 });
        for (const x of [442, 468, 494]) { flat(g, rect(x - 2, 309, x + 2, 316), T.tank); flat(g, rect(x - 3, 311, x + 3, 313), T.tankShade); }
        P.grade(g, rect(445, 362, 462, 402), [445, 0], [462, 0], [T.pole, T.poleShade], { seed: 'vs/trafo', flat: true, wob: 0.2 });
        for (const y of [368, 396]) P.rule(g, [445, y], [462, y], T.wire, 1, { alpha: 0.6, dry: 0 });
        for (let y = 424, k = 0; y < 640; y += 22, k++) P.rule(g, [k % 2 ? 473 : 463, y], [k % 2 ? 478 : 458, y], T.poleShade, 1.3, { dry: 0 });
        const wire = (a, m, b, w0, w1) => { const pts = []; for (let k = 0; k <= 14; k++) { const u = k / 14, v = 1 - u; pts.push([v * v * a[0] + 2 * v * u * m[0] + u * u * b[0], v * v * a[1] + 2 * v * u * m[1] + u * u * b[1]]); } P.stroke(g, pts, w0, T.wire, { t0: 1, t1: w1 / w0, alpha: 0.92 }); };
        for (let k = 0; k < 3; k++) wire([442 + 26 * k, 310], [250 + 8 * k, 384 + 5 * k], [50, 420 + 3 * k], 1.4, 0.8);
        wire([494, 310], [516, 322], [540, 318], 1.4, 1.2);
        wire([448, 346], [424, 400], [402, 436], 1.2, 1);
        wire([490, 346], [516, 362], [540, 364], 1.2, 1);
        // the lot's block wall, two pots on it
        P.area(g, rect(40, 660, 540, 750), T.block, { seed: 'vs/block', drift: 0.03, dir: 0 });
        P.area(g, rect(40, 650, 540, 662), T.blockCap, { seed: 'vs/cap', drift: 0.02, dir: 0, wob: 0.4 });
        P.rule(g, [40, 662.5], [540, 662.5], T.blockShade, 1.6, { seed: 701, dry: 0.1 });
        P.rule(g, [40, 716], [540, 716], T.blockShade, 1.4, { seed: 702, dry: 0.15 });
        for (let x = 62, k = 0; x < 540; x += 110.7, k++) {
            P.rule(g, [x, 663], [x, 715], T.blockShade, 1.3, { seed: 710 + k, dry: 0.15 });
            P.rule(g, [x + 55, 717], [x + 55, 750], T.blockShade, 1.3, { seed: 730 + k, dry: 0.15 });
            if (k % 3 === 1) for (const [dx, dy] of [[-9, 0], [9, 0], [0, -9], [0, 9]]) flat(g, P.oval(x + 55 + dx, 689 + dy, dx ? 8 : 4.5, dx ? 4.5 : 8, 10), T.houseDeep, 0.9);
        }
        for (let x = 100; x < 540; x += 110.7) P.rule(g, [x, 651], [x, 661], T.blockShade, 1, { alpha: 0.7, dry: 0.1 });
        P.rule(g, [40, 650.5], [540, 650.5], T.paper, 1.3, { seed: 750, alpha: 0.6, dry: 0.3 });
        flat(g, [[103, 632], [123, 632], [120, 650], [106, 650]], T.blue);
        flat(g, [[116, 632], [123, 632], [120, 650], [115, 650]], mix(T.blue, T.shade, 0.4));
        P.rule(g, [102, 632], [124, 632], T.sky, 2.2, { dry: 0 });
        for (const [dx, dy, k] of [[-9, -22, 0], [-3, -28, 1], [4, -26, 2], [10, -18, 3], [0, -16, 4]]) P.stroke(g, [[113, 631], [113 + dx * 0.5, 631 + dy * 0.6], [113 + dx, 631 + dy]], 3.4, k % 2 ? T.leaf : T.leafShade, { t0: 0.5, t1: 0.2 });
        flat(g, [[139, 638], [153, 638], [151, 650], [141, 650]], T.cream);
        flat(g, P.oval(146, 628, 10, 9, 12), T.leafShade);
        for (const [x, y] of [[142, 624], [149, 622], [146, 630], [152, 628]]) flat(g, P.oval(x, y, 3, 2.6, 7), T.leaf);
        for (const [x, y] of [[143, 621], [151, 625]]) flat(g, P.oval(x, y, 1.6, 1.6, 6), T.pink);
    }

    // ------------------------------------------------------------------ the wide view: the room
    let PANES = null;   // the glass, on screen: [x0, y0, x1, y1] each
    const panes = () => {
        if (!PANES) {
            const c = cam('wall'), k = (x0, x1) => { const a = c.pt([x0, WIN.y1 - WIN.fr - 0.03, WIN.z]), b = c.pt([x1, WIN.y0 + 0.08, WIN.z]); return [a[0], a[1], b[0], b[1]]; };
            PANES = [k(WIN.x0 + WIN.fr + WIN.st, WIN.mid - 0.015), k(WIN.mid + 0.015, WIN.x1 - WIN.fr - WIN.st)];
        }
        return PANES;
    };
    function cover(g, c, xc, y, z, name, seed, o = {}) {
        const hw = 0.059, bl = c.pt([xc - hw, y, z]), br = c.pt([xc + hw, y, z]), tl = c.pt([xc - hw, y + 0.2, z + 0.043]), tr = c.pt([xc + hw, y + 0.2, z + 0.043]), q = quad(tl, tr, br, bl);
        flat(g, [[tl[0] + 3, tl[1] + 2], [tr[0] + 3.5, tr[1] + 2], [br[0] + 3.5, br[1]], [bl[0] + 3, bl[1]]], T.shade, 0.4);
        ART[name](g, q, true);
        P.rule(g, q(0.012, 0), q(0.012, 1), T.paper, 1.3, { seed: seed + 1, alpha: 0.7, dry: 0.2 });
        P.rule(g, q(0, 0.008), q(1, 0.008), T.paper, 1.1, { seed: seed + 2, alpha: 0.6, dry: 0.2 });
        P.rule(g, q(0.988, 0), q(0.988, 1), T.shade, 1.4, { seed: seed + 3, alpha: 0.45, dry: 0.1 });
        flat(g, [q(0.1, 0), q(0.3, 0), q(0.02, 0.5), q(0, 0.5), q(0, 0.18)], T.paper, 0.12);
        if (o.sticker) { const p = q(0.84, 0.1), r = size(q).w * 0.15; flat(g, P.oval(p[0], p[1], r, r, 12), T.red); text(g, '新', p[0] - r * 0.66, p[1] - r * 0.7, r * 1.32, r * 1.38, { col: T.cream, seed: seed + 4, wk: 0.14 }); }
    }
    function paintWall(g) {
        const c = cam('wall'), { pt, F, Y, X, Q, qf } = tools(g, c), zb = ROOM.back;
        // the back wall, the strip of ceiling, the tubes' light high on the wall
        P.grade(g, rect(-20, -20, W + 20, H + 20), [0, 0], [0, H], [tone(T.wall, 0.015), T.wall, T.wall, T.wallLow], { seed: 'vs/wall', drift: 0.018 });
        Q(Y(ROOM.x0, ROOM.x1, ROOM.ceil, 3.4, zb), T.ceil, { seed: 'vs/ceil', dir: 0, drift: 0.015 });
        { const f = F(ROOM.x0, ROOM.x1, 2.462, ROOM.ceil, zb - 0.01); Q(f, T.cornice, { seed: 'vs/cornice', dir: 0, wob: 0.3, flat: true }); P.rule(g, f[0], f[1], T.paper, 1.3, { alpha: 0.7, dry: 0.2 }); P.rule(g, f[3], f[2], T.wallShade, 1.6, { dry: 0.1 }); }
        P.glow(g, 620, -60, 1000, 300, T.tube, 0.34, 'screen');
        P.veil(g, rect(0, 360, W, H), [0, 360], [0, H], T.shade, 0, 0.07);

        // the window: the jamb and the head of the opening, the aluminium frame, two sashes
        Q(X(WIN.x0, WIN.y0, WIN.y1, zb, WIN.z), tone(T.wall, -0.04), { seed: 'vs/jamb', flat: true, wob: 0.2 });
        Q(Y(WIN.x0, WIN.x1, WIN.y1, zb, WIN.z), T.wallShade, { seed: 'vs/head', flat: true, wob: 0.2 });
        const wf = (x0, x1, y0, y1) => F(x0, x1, y0, y1, WIN.z);
        const mem = (x0, x1, y0, y1, k = 0) => {
            const f = wf(x0, x1, y0, y1), vert = y1 - y0 > x1 - x0;
            flat(g, f, tone(T.alu, k));
            if (vert) { P.rule(g, [f[0][0] + 0.9, f[0][1]], [f[3][0] + 0.9, f[3][1]], T.aluLight, 1.5, { dry: 0.1, over: 0 }); P.rule(g, [f[1][0] - 0.9, f[1][1]], [f[2][0] - 0.9, f[2][1]], T.aluShade, 1.7, { dry: 0.05, over: 0 }); }
            else { P.rule(g, [f[0][0], f[0][1] + 0.9], [f[1][0], f[1][1] + 0.9], T.aluLight, 1.5, { dry: 0.1, over: 0 }); P.rule(g, [f[3][0], f[3][1] - 0.9], [f[2][0], f[2][1] - 0.9], T.aluShade, 1.7, { dry: 0.05, over: 0 }); }
        };
        const { x0: wx0, x1: wx1, y0: wy0, y1: wy1, fr, st, mid } = WIN, rt = wy1 - fr, rb = wy0 + 0.035;
        flat(g, wf(wx0, wx1, wy0, wy1), T.aluShade);
        mem(wx0, wx1, rt, wy1, -0.02);
        mem(wx0, wx1, wy0, rb, -0.03);
        for (const dy of [0.012, 0.024]) P.rule(g, pt([wx0, wy0 + dy, WIN.z]), pt([wx1, wy0 + dy, WIN.z]), T.aluDark, 1.1, { alpha: 0.7, dry: 0.05 });
        mem(wx0, wx0 + fr, wy0, wy1, -0.02);
        mem(wx1 - fr, wx1, wy0, wy1, -0.02);
        mem(wx0 + fr, mid + 0.015, rt - 0.03, rt);
        mem(wx0 + fr, mid + 0.015, rb, rb + 0.045);
        mem(wx0 + fr, wx0 + fr + st, rb, rt);
        mem(mid - 0.015, wx1 - fr, rt - 0.03, rt, 0.015);
        mem(mid - 0.015, wx1 - fr, rb, rb + 0.045, 0.015);
        mem(wx1 - fr - st, wx1 - fr, rb, rt, 0.015);
        mem(mid - 0.015, mid + 0.015, rb, rt, 0.02);
        { const p = pt([mid, 1.44, WIN.z]); flat(g, P.oval(p[0], p[1], 5, 9, 12), T.aluDark); flat(g, P.oval(p[0] - 1, p[1] - 1, 3.4, 7, 10), T.alu); P.rule(g, [p[0] + 1, p[1] + 6], [p[0] + 8, p[1] + 13], T.aluDark, 2.6, { dry: 0 }); }

        // over the window: the monitor on its tray, the poster of «オーロラ»
        Q([pt([TV.x0, TV.y0, TV.z0]), pt([TV.x1, TV.y0, TV.z0]), pt([TV.x1 - 0.04, TV.y0 + 0.04, TV.z1]), pt([TV.x0 + 0.04, TV.y0 + 0.04, TV.z1])], T.crtDark, { flat: true });
        Q([pt([TV.x1, TV.y0, TV.z0]), pt([TV.x1, TV.y1, TV.z0]), pt([TV.x1 - 0.04, TV.y1 - 0.03, TV.z1]), pt([TV.x1 - 0.04, TV.y0 + 0.04, TV.z1])], tone(T.crt, -0.05), { flat: true });
        { const f = F(TV.x0 - 0.03, TV.x1 + 0.03, 2.034, 2.062, 4.1); flat(g, f, T.aluShade); P.rule(g, f[0], f[1], T.aluLight, 1.5, { dry: 0.1 }); P.rule(g, f[3], f[2], T.aluDark, 1.4, { dry: 0 }); }
        Q(F(TV.x0, TV.x1, TV.y0 + 0.003, TV.y1, TV.z0), T.crt, { seed: 'vs/tv', drift: 0.03, wob: 0.4 });
        flat(g, F(TV.scr[0] - 0.02, TV.scr[1] + 0.02, TV.scr[2] - 0.02, TV.scr[3] + 0.02, TV.z0), T.crtLight);
        flat(g, F(TV.scr[0] - 0.008, TV.scr[1] + 0.008, TV.scr[2] - 0.008, TV.scr[3] + 0.008, TV.z0), T.crtDark);
        screenOn(g, qf(TV.scr[0], TV.scr[1], TV.scr[2], TV.scr[3], TV.z0));
        { const f = F(TV.x0, TV.x1, TV.y0, TV.y1, TV.z0); P.rule(g, f[0], f[1], T.crtLight, 1.6, { dry: 0.1 }); P.rule(g, f[0], f[3], T.crtLight, 1.4, { alpha: 0.7, dry: 0.2 }); }
        for (let k = 0; k < 4; k++) flat(g, F(-0.98 + k * 0.045, -0.95 + k * 0.045, 2.076, 2.094, TV.z0), T.crtLight);
        for (let k = 0; k < 6; k++) P.rule(g, pt([-1.165 + k * 0.014, 2.074, TV.z0]), pt([-1.165 + k * 0.014, 2.098, TV.z0]), T.crtDark, 1.5, { dry: 0 });
        { const p = pt([-1.03, 2.085, TV.z0]); flat(g, P.oval(p[0], p[1], 2.6, 2.6, 8), T.rose); }
        const pq = qf(-0.74, -0.26, 2.07, 2.43, zb - 0.002);
        flat(g, [pq(0.006, 1), pq(1.008, 1), pq(1.008, 1.03), pq(0.006, 1.03)], T.shade, 0.3);
        flat(g, [pq(1, 0.01), pq(1.012, 0.01), pq(1.012, 1.03), pq(1, 1.03)], T.shade, 0.22);
        ART.aurora(g, pq, false);
        P.rule(g, pq(0, 0), pq(1, 0), T.paper, 1.2, { alpha: 0.5, dry: 0.3 });
        for (const [u, v, a] of [[0.03, 0.03, 0.6], [0.97, 0.03, -0.5], [0.03, 0.97, -0.6], [0.97, 0.97, 0.5]]) { const p = pq(u, v); P.dab(g, p[0], p[1], 15, 7, a, T.cream, { alpha: 0.88 }); }

        // on the pier: when tapes are due back, and the light switch
        const nq = qf(-0.33, -0.235, 1.3, 1.86, zb - 0.002);
        flat(g, [nq(0.03, 1), nq(1.04, 1), nq(1.04, 1.012), nq(0.03, 1.012)], T.shade, 0.3);
        P.area(g, qr(nq, 0, 0, 1, 1), T.paper, { seed: 'vs/notice', wob: 0.3, drift: 0.015 });
        for (const u of [0.07, 0.93]) P.rule(g, nq(u, 0.015), nq(u, 0.985), T.red, 1.5, { alpha: 0.85, dry: 0.15 });
        textQ(g, 'ヘンキャク', nq, 0.19, 0.045, 0.62, 0.105, { vertical: true, col: T.navy, seed: 'notice1', wk: 0.13 });
        textQ(g, '7日', nq, 0.19, 0.68, 0.62, 0.105, { vertical: true, col: T.red, seed: 'notice2', wk: 0.14 });
        for (const v of [0.012, 0.988]) { const p = nq(0.5, v); flat(g, P.oval(p[0], p[1], 2.6, 2.6, 8), T.rose); }
        { const f = F(-0.315, -0.25, 1.05, 1.165, zb - 0.004); flat(g, [[f[0][0] + 1.5, f[0][1] + 2], [f[1][0] + 2, f[1][1] + 2], [f[2][0] + 2, f[2][1] + 2.4], [f[3][0] + 1.5, f[3][1] + 2.4]], T.shade, 0.3); flat(g, f, T.cream); const q = quad(f[0], f[1], f[2], f[3]); flat(g, qr(q, 0.3, 0.22, 0.7, 0.78), T.wallShade); flat(g, qr(q, 0.3, 0.22, 0.7, 0.5), T.paper); P.rule(g, f[0], f[1], T.paper, 1, { alpha: 0.8, dry: 0.2 }); }

        // under the window: the board, then the new releases' stand
        const nb = qf(SILL.x0, SILL.x1, 0.8, 0.905, zb - 0.012);
        P.area(g, qr(nb, 0, 0, 1, 1), T.yellow, { seed: 'vs/new', dir: 0, drift: 0.025, wob: 0.4 });
        for (const v of [0.07, 0.93]) P.rule(g, nb(0.006, v), nb(0.994, v), T.red, 1.8, { seed: v * 100, dry: 0.12 });
        const cv = 0.74, cu = 0.0773 / (SILL.x1 - SILL.x0), cuL = 0.056 / (SILL.x1 - SILL.x0);
        textQ(g, '新作', nb, 0.075, 0.13, cu, cv, { col: T.red, seed: 'new1', wk: 0.135 });
        textQ(g, '新作', nb, 0.775, 0.13, cu, cv, { col: T.red, seed: 'new2', wk: 0.135 });
        flat(g, qr(nb, 0.385, 0.16, 0.615, 0.84), T.red);
        textQ(g, 'NEW', nb, 0.5 - units('NEW', 0.14) * cuL / 2, 0.22, cuL, 0.58, { col: T.cream, seed: 'new3', wk: 0.15, gap: 0.14 });
        for (const u of [0.3, 0.7]) { const p = nb(u, 0.5); mark(g, 'star', p[0], p[1], 12, T.rose); }
        // the sill: a board proud of the wall, the light on its top
        Q(Y(WIN.x0, WIN.x1, SILL.y, zb, WIN.z), T.lamLight, { seed: 'vs/sill1', flat: true, wob: 0.2 });
        Q(Y(SILL.x0, SILL.x1, SILL.y, SILL.z0, zb), T.lamLight, { seed: 'vs/sill2', flat: true, wob: 0.2 });
        { const f = F(SILL.x0, SILL.x1, SILL.y - SILL.th, SILL.y, SILL.z0); Q(f, T.lam, { seed: 'vs/sill3', dir: 0, drift: 0.025, wob: 0.3 }); hr(g, f[0][0], f[1][0], (f[0][1] + f[3][1]) / 2 + 1, T.grain, 0.9, { alpha: 0.5, dry: 0.3, wob: 0.5 }); P.rule(g, f[0], f[1], T.paper, 1.4, { alpha: 0.8, dry: 0.15 }); P.rule(g, f[3], f[2], T.lamDark, 1.6, { dry: 0.05 }); P.veil(g, rect(f[3][0], f[3][1], f[2][0], f[3][1] + 20), [0, f[3][1]], [0, f[3][1] + 20], T.shade, 0.3, 0); }
        P.rule(g, pt([WIN.x0, SILL.y, WIN.z]), pt([WIN.x1, SILL.y, WIN.z]), T.shade, 1.6, { alpha: 0.35, dry: 0 });

        // the stand: a back board, two ledges of covers, the end panel that faces the room
        const [ta, tb] = NEWR.tiers, sx0 = NEWR.x0 + 0.02, sx1 = NEWR.x1 - 0.02;
        Q(Y(NEWR.x0, NEWR.x1, NEWR.top, 4.43, zb), T.lamLight, { flat: true, wob: 0.2 });
        P.grade(g, F(NEWR.x0, NEWR.x1, ta.y, NEWR.top, 4.45), [0, pt([0, NEWR.top, 4.45])[1]], [0, pt([0, ta.y, 4.45])[1]], [T.lamShade, tone(T.lamShade, -0.05)], { seed: 'vs/standback', drift: 0.02 });
        const names = [['ghost', 'ghost', 'ghost', 'soda', 'soda', 'robot', 'robot', 'summer'], ['run', 'run', 'run', 'phone', 'phone', 'summer', 'summer', 'soda']];
        const ledge = (t, row, ti) => {
            // the covers stand on a rail behind the price lip, so the lip does not hide their titles
            row.forEach((nm, i) => cover(g, c, -1.36 + i * 0.142, t.y + 0.02, t.z, nm, ti * 50 + i * 5, { sticker: i === 0 || row[i - 1] !== nm }));
            const lp = F(sx0, sx1, t.y, t.y + 0.028, t.z - 0.015), lq = quad(lp[0], lp[1], lp[2], lp[3]);
            Q(Y(sx0, sx1, t.y, t.front, t.z - 0.015), T.lamLight, { seed: 'vs/tread' + ti, flat: true, wob: 0.2 });
            Q(lp, T.cream, { seed: 'vs/lip' + ti, dir: 0, drift: 0.02, wob: 0.3 });
            P.rule(g, lp[0], lp[1], T.paper, 1.3, { alpha: 0.9, dry: 0.15 });
            P.rule(g, lq(0, 0.62), lq(1, 0.62), T.rose, 1.6, { seed: ti + 60, dry: 0.12 });
            P.rule(g, lp[3], lp[2], T.lamDark, 1.4, { alpha: 0.8, dry: 0.05 });
            [0.06, 0.43, 0.68].forEach((u, k) => { flat(g, qr(lq, u, 0.08, u + 0.065, 0.92), T.paper); textQ(g, '400円', lq, u + 0.006, 0.2, 0.012, 0.62, { col: T.navy, seed: 'pr' + ti + k, wk: 0.16 }); });
        };
        ledge(ta, names[0], 0);
        P.grade(g, F(sx0, sx1, tb.y, ta.y, ta.front), [0, pt([0, ta.y, ta.front])[1]], [0, pt([0, tb.y, ta.front])[1]], [T.lam, T.lamShade, tone(T.lamShade, -0.05)], { seed: 'vs/riser', drift: 0.02 });
        ledge(tb, names[1], 1);
        Q(c.poly([[NEWR.x1, NEWR.top, zb], [NEWR.x1, NEWR.top, 4.43], [NEWR.x1, 0.37, tb.front], [NEWR.x1, 0, tb.front], [NEWR.x1, 0, zb]]), tone(T.lam, -0.06), { seed: 'vs/standend', drift: 0.02, wob: 0.2 });
        P.rule(g, pt([NEWR.x1, NEWR.top, 4.43]), pt([NEWR.x1, 0.37, tb.front]), T.lamLight, 1.4, { dry: 0.1 });

        // the shelving, and the shade its end throws on the pier
        shelving(g, c);
        { const x = pt([SH.x0, 0, SH.edge])[0]; P.veil(g, rect(x - 26, pt([0, SH.top, SH.edge])[1], x, H), [x, 0], [x - 26, 0], T.shade, 0.2, 0); }
        P.mottle(g, 'videoshop/wall', { amp: 14 });

        // the glass: cut through to what is outside, with the room's light lying across it
        g.save();
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = '#000';
        for (const p of panes()) g.fillRect(p[0], p[1], p[2] - p[0], p[3] - p[1]);
        g.restore();
        panes().forEach((p, i) => {
            g.save();
            g.beginPath();
            g.rect(p[0], p[1], p[2] - p[0], p[3] - p[1]);
            g.clip();
            const w = p[2] - p[0], h = p[3] - p[1];
            for (const [u, d, a] of [[0.16, 0.13, 0.1], [0.36, 0.05, 0.08], [0.82 - i * 0.3, 0.08, 0.06]]) flat(g, [[p[0] + w * (u + 0.32), p[1]], [p[0] + w * (u + 0.32 + d), p[1]], [p[0] + w * (u + d - 0.3), p[3]], [p[0] + w * (u - 0.3), p[3]]], T.paper, a);
            P.veil(g, rect(p[0], p[3] - h * 0.16, p[2], p[3]), [0, p[3] - h * 0.16], [0, p[3]], T.lilac, 0, 0.16);
            P.veil(g, rect(p[0], p[1], p[2], p[1] + 16), [0, p[1]], [0, p[1] + 16], T.shade, 0.2, 0);
            g.restore();
        });
    }
    // what the monitor plays: the deck's blue screen
    function screenOn(g, q) {
        P.grade(g, qr(q, 0, 0, 1, 1), q(0.5, 0), q(0.5, 1), [T.screenLight, T.screen, tone(T.screen, -0.04)], { seed: 'vs/screen', drift: 0.02, wob: 0.2 });
        textQ(g, 'サイセイ', q, 0.09, 0.14, 0.135, 0.2, { col: T.paper, seed: 'play', wk: 0.14 });
        textQ(g, '▶', q, 0.72, 0.14, 0.135, 0.2, { col: T.paper, seed: 'play2', wk: 0.16 });
        textQ(g, '0 12 34', q, 0.52, 0.72, 0.062, 0.13, { col: T.paper, seed: 'count', wk: 0.14 });
        for (let k = 1; k < 14; k++) P.rule(g, q(0, k / 14), q(1, k / 14), T.paper, 0.8, { alpha: 0.1, dry: 0, over: 0 });
        P.stroke(g, [q(0.06, 0.4), q(0.08, 0.14), q(0.2, 0.07), q(0.46, 0.05)], 3, T.paper, { alpha: 0.4, t0: 0.3, t1: 0.2 });
        for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const p = q(u, v); flat(g, [p, q(u ? 0.955 : 0.045, v), q(u, v ? 0.945 : 0.055)], T.crtDark); }
    }

    // ------------------------------------------------------------------ what moves
    const drawing = (t) => Math.floor(t * 12 + 1e-6);
    /** Where the green light is, on the screen of a view, at u (0…1) of its way across the window. */
    const passAt = (view, u) => (view === 'wall' ? [lerp(52, 536, u), 392 - 44 * smooth(0.15, 0.85, u) + 8 * Math.sin(u * Math.PI * 4.6 + 0.6)] : [-999, -999]);
    const glowOf = (u) => (u == null || u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 0.7);
    // The green light. It is laid as paint, not screened: on a pale dusk a screened green only
    // whitens the sky. A wide green air round it, the trail it has just left, a mint core with
    // four short rays, and its glitter on the bay under it.
    function light(g, t, u) {
        const at = (v) => passAt('wall', v), [x, y] = at(u), n = drawing(t), fl = 0.9 + 0.2 * h1(911, n), hz = VIEWS.wall.cy;
        g.save();
        g.beginPath();
        g.rect(OUT.x, OUT.y, OUT.w, OUT.h);
        g.clip();
        P.glow(g, x, y, 176 * fl, 138 * fl, T.greenDeep, 0.56, 'source-over');
        P.glow(g, x, y, 96 * fl, 88 * fl, T.aurora, 0.5, 'source-over');
        // the trail: ribbons that thin out along the way it came
        const tr = [];
        for (let k = 0; k <= 19; k++) tr.push(at(u - k * 0.011));
        const ribbon = (len, w0, col, alpha) => {
            const up = [], dn = [];
            for (let k = 0; k <= len; k++) {
                const a = tr[Math.max(0, k - 1)], b = tr[Math.min(19, k + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, hw = w0 * (1 - k / len) ** 1.25;
                up.push([tr[k][0] + nx * hw, tr[k][1] + ny * hw]);
                dn.push([tr[k][0] - nx * hw, tr[k][1] - ny * hw]);
            }
            flat(g, up.concat(dn.reverse()), col, alpha);
        };
        ribbon(19, 13, T.greenDeep, 0.62);
        ribbon(15, 7.5, T.green, 0.92);
        ribbon(9, 3.6, T.greenCore, 0.95);
        for (let k = 0; k < 6; k++) {   // sparks shed along the trail, new ones on every drawing
            const [sx, sy] = at(u - (0.03 + 0.03 * k + 0.012 * h1(931 + k, n))), sz = 1 - k / 7;
            P.dab(g, sx + (h1(941 + k, n) - 0.5) * 18, sy + (h1(951 + k, n) - 0.5) * 18, 4.4 * sz, 4.4 * sz, 0, k % 2 ? T.green : T.greenCore, { alpha: 0.95 * sz, seed: k + 960 });
        }
        P.glow(g, x, y, 62 * fl, 62 * fl, T.green, 0.95, 'source-over');
        P.glow(g, x, y, 30, 30, T.greenCore, 1, 'source-over');
        g.fillStyle = css(T.greenCore);
        for (const [dx, dy, len] of [[1, 0, 52 * fl], [-1, 0, 52 * fl], [0, 1, 34 * fl], [0, -1, 34 * fl]]) { g.beginPath(); g.moveTo(x + dx * len, y + dy * len); g.lineTo(x + dy * 3.4, y + dx * 3.4); g.lineTo(x - dy * 3.4, y - dx * 3.4); g.closePath(); g.fill(); }
        flat(g, P.oval(x, y, 9.5, 9.5, 18), T.greenCore);
        // on the bay under it: a column of short level dashes that shimmers on every drawing
        P.glow(g, x, hz + 40, 22, 58, T.greenDeep, 0.46, 'source-over');
        for (let k = 0; k < 9; k++) {
            const yy = hz + 5.5 + k * 7.4 + 2 * h1(965 + k, n), hw = 4 + 11 * h1(971 + k, n) * (0.5 + k / 9), ox = (h1(981 + k, n) - 0.5) * (3 + k * 1.3);
            P.rule(g, [x + ox - hw, yy], [x + ox + hw, yy], k < 3 ? T.greenCore : k < 6 ? T.green : T.greenDeep, 2.7, { alpha: 0.95 - k * 0.07, dry: 0.1, wob: 0.2, over: 0, seed: k + 990 + n * 13 });
        }
        g.restore();
    }
    // What the light does to the room: a mint cast on the wall round the window, stronger in the
    // opening and on the sill, a haze on the glass and a rim on the sashes' edges nearest to it.
    function spill(g, t, u) {
        const e = glowOf(u);
        if (e <= 0) return;
        const c = cam('wall'), [x, y] = passAt('wall', u), ps = panes(), pt = c.pt;
        g.save();
        g.beginPath();
        g.rect(-10, 120, 760, 800);
        for (const p of ps) g.rect(p[0], p[1], p[2] - p[0], p[3] - p[1]);
        g.clip('evenodd');
        P.glow(g, clamp(x, 80, 500), y + 70, 450, 390, T.green, 0.2 * e, 'source-over');
        const jamb = [pt([WIN.x0, WIN.y0, ROOM.back]), pt([WIN.x0, WIN.y1, ROOM.back]), pt([WIN.x0, WIN.y1, WIN.z]), pt([WIN.x0, WIN.y0, WIN.z])];
        const head = [pt([WIN.x0, WIN.y1, ROOM.back]), pt([WIN.x1, WIN.y1, ROOM.back]), pt([WIN.x1, WIN.y1, WIN.z]), pt([WIN.x0, WIN.y1, WIN.z])];
        const sill = [pt([SILL.x0, SILL.y, SILL.z0]), pt([SILL.x1, SILL.y, SILL.z0]), pt([WIN.x1, SILL.y, WIN.z]), pt([WIN.x0, SILL.y, WIN.z])];
        flat(g, jamb, T.green, 0.4 * e);
        flat(g, head, T.green, 0.24 * e);
        flat(g, sill, T.green, 0.42 * e);
        g.restore();
        const near = (d) => Math.exp(-((d / 150) ** 2));
        for (const p of ps) {
            const cx = clamp(x, p[0], p[2]), cy = clamp(y, p[1], p[3]), a = e * near(Math.hypot(x - cx, y - cy));
            g.save();
            g.beginPath();
            g.rect(p[0], p[1], p[2] - p[0], p[3] - p[1]);
            g.clip();
            P.glow(g, x, y, 230, 200, T.green, 0.1 * a, 'source-over');
            g.restore();
            for (const [a0, b0, d] of [[[p[0], p[1]], [p[0], p[3]], Math.abs(x - p[0])], [[p[2], p[1]], [p[2], p[3]], Math.abs(x - p[2])], [[p[0], p[1]], [p[2], p[1]], Math.abs(y - p[1])]]) {
                const k = a * near(d * 1.3);
                if (k > 0.03) P.rule(g, a0, b0, T.green, 2.4, { alpha: 0.85 * k, dry: 0, over: 0, wob: 0, seed: 7 });
            }
        }
    }
    function snow(g, t) {
        const c = cam('wall'), a = c.pt([TV.scr[0], TV.scr[3], TV.z0]), b = c.pt([TV.scr[1], TV.scr[2], TV.z0]), n = drawing(t), r = P.rng('vs/snow' + n), w = b[0] - a[0], h = b[1] - a[1];
        g.save();
        g.beginPath();
        g.rect(a[0], a[1], w, h);
        g.clip();
        g.fillStyle = css(T.lilac);
        g.fillRect(a[0], a[1], w, h);
        const cols = [T.paper, T.violet, T.navy, T.white, T.sky];
        for (let i = 0; i < 260; i++) { g.fillStyle = css(cols[Math.floor(r() * cols.length)], 0.55 + 0.4 * r()); g.fillRect(a[0] + r() * w, a[1] + r() * h, 2 + r() * 7, 1.2 + r() * 1.4); }
        const by = a[1] + ((n * 37) % 100) / 100 * h;
        g.fillStyle = css(T.paper, 0.5);
        g.fillRect(a[0], by, w, h * 0.12);
        // the tube's rounded corners and the light on its glass, as on the painted screen
        for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) flat(g, [[a[0] + u * w, a[1] + v * h], [a[0] + (u ? 0.955 : 0.045) * w, a[1] + v * h], [a[0] + u * w, a[1] + (v ? 0.945 : 0.055) * h]], T.crtDark);
        P.stroke(g, [[a[0] + 0.06 * w, a[1] + 0.4 * h], [a[0] + 0.08 * w, a[1] + 0.14 * h], [a[0] + 0.2 * w, a[1] + 0.07 * h], [a[0] + 0.46 * w, a[1] + 0.05 * h]], 3, T.paper, { alpha: 0.4, t0: 0.3, t1: 0.2 });
        g.restore();
    }

    // ------------------------------------------------------------------ the insert
    function paintSpines(g) {
        const c = cam('spines');
        g.fillStyle = css(T.recess);
        g.fillRect(0, 0, W, H);
        shelving(g, c, { skipPick: true });
        P.mottle(g, 'videoshop/spines', { amp: 12 });
    }
    const pickCase = () => stock()[0][ROW].find((cs) => cs.pick);
    // the picked tape tipped out by k: it turns on the front edge of its foot, its head coming forward
    function tipped(k) {
        const c = cam('spines'), cs = pickCase(), yb = SH.boards[ROW], th = (PICK.tip * clamp(k) * Math.PI) / 180, co = Math.cos(th), si = Math.sin(th);
        // v: 0 at the head of the spine, 1 at its foot; d: metres back into the case
        const p3 = (x, v, d = 0) => [x, yb + SH.ch * (1 - v) * co + d * si, SH.face - SH.ch * (1 - v) * si + d * co];
        return { c, cs, co, si, p3, at: (x, v, d) => c.pt(p3(x, v, d)) };
    }
    function pick(g, env, k) {
        const { c, cs, co, si, p3, at: A3 } = tipped(k), E = c.eye, S0 = c.F / (SH.face - E[2]), w0 = (cs.x1 - cs.x0) * S0, h0 = SH.ch * S0, body = T[cs.sp.body];
        const spr = Motion.sprite('videoshop/pick', { x: 0, y: 0, w: w0, h: h0 }, env.k * 1.3, (gg) => spineBig(gg, cs.sp, w0, h0));
        const tl = A3(cs.x0, 0), tr = A3(cs.x1, 0), br = A3(cs.x1, 1), bl = A3(cs.x0, 1);
        if (k > 0.001) {
            // its shade on the tapes beside it
            const xr = c.pt([cs.x1 + GAP, 0, SH.face])[0], xl = c.pt([cs.x0 - GAP, 0, SH.face])[0], yT = c.pt([0, SH.boards[ROW] + SH.ch, SH.face])[1];
            P.veil(g, [[xr, yT], [xr + 52 * k, yT], [xr + 12 * k, br[1]], [xr, br[1]]], [xr, 0], [xr + 52 * k, 0], T.shade, 0.42 * k, 0);
            P.veil(g, [[tl[0] - 30 * k, yT], [xl, yT], [xl, bl[1]], [xl - 4 * k, bl[1]]], [xl, 0], [tl[0] - 30 * k, 0], T.shade, 0.34 * k, 0);
            // the side of the case that turns to us
            const right = E[0] > cs.x1, xs = right ? cs.x1 : cs.x0;
            if (right || E[0] < cs.x0) {
                const f = [A3(xs, 0), A3(xs, 0, SH.cd), A3(xs, 1, SH.cd), A3(xs, 1)], q = quad(f[0], f[1], f[2], f[3]), lim = c.pt([xs + (right ? GAP : -GAP) / 2, 0, SH.face])[0];
                g.save();
                g.beginPath();
                if (right) g.rect(0, 0, lim, H);
                else g.rect(lim, 0, W - lim, H);
                g.clip();
                flat(g, f, mix(tone(body, -0.1), T.shade, 0.3));
                flat(g, qr(q, 0.1, 0.06, 0.9, 0.4), mix(T[cs.sp.top], T.shade, 0.3));
                for (let n = 0; n < 9; n++) P.rule(g, q(0.12, 0.47 + n * 0.045), q(0.5 + 0.38 * h1(cs.sp.seed, n + 200), 0.47 + n * 0.045), mix(T[cs.sp.ink], T.shade, 0.3), 1.6, { seed: n + 880, alpha: 0.6, dry: 0.2 });
                P.veil(g, f, f[0], f[1], T.recessDeep, 0, 0.6);
                g.restore();
            }
            // its head, once it has come far enough forward to be looked down on
            const p0 = p3(cs.x0, 0);
            if (co * (E[1] - p0[1]) - si * (E[2] - p0[2]) > 0) {
                const f = [A3(cs.x0, 0, SH.cd), A3(cs.x1, 0, SH.cd), tr, tl], q = quad(f[0], f[1], f[2], f[3]);
                flat(g, f, mix(tone(body, 0.04), T.paper, 0.2));
                P.veil(g, f, f[3], f[0], T.shade, 0, 0.32);
                P.rule(g, q(0.05, 0.6), q(0.95, 0.6), T.shade, 1.4, { seed: 871, alpha: 0.35, dry: 0.2 });
                P.rule(g, q(0.03, 0.96), q(0.97, 0.96), T.paper, 2.2, { seed: 872, alpha: 0.7, dry: 0.15 });
                P.rule(g, f[1], f[2], T.shade, 1.3, { seed: 873, alpha: 0.4, dry: 0 });
            }
        }
        // the spine: painted once, laid in level strips so that it widens towards its head
        const img = spr.canvas, N = k > 0.001 ? 80 : 1;
        for (let i = 0; i < N; i++) {
            const v0 = i / N, v1 = (i + 1) / N, vm = (v0 + v1) / 2, a = A3(cs.x0, v0), d = A3(cs.x0, v1), xl = A3(cs.x0, vm)[0], xr = A3(cs.x1, vm)[0];
            g.drawImage(img, 0, v0 * img.height, img.width, (v1 - v0) * img.height, xl, a[1], xr - xl, d[1] - a[1] + (i < N - 1 ? 0.7 : 0));
        }
        if (k > 0.001) P.veil(g, [tl, tr, br, bl], tl, [tl[0], lerp(tl[1], bl[1], 0.6)], T.paper, 0.14 * k, 0);
    }

    // ------------------------------------------------------------------ the counter (the third view)
    // The counter top as the customer who stands at it sees it. Up the screen is away from
    // him (−x: the clerk, then the left wall); screen right is the room's +z (the back of the
    // shop, where he came from with the tapes). Lengths are metres on the counter.
    const CT = ROOM.counter;
    const MAT = { x: -1.69, z: 0.06, w: 0.5, d: 0.39 };
    const CARD = { x: -1.665, z: -0.07, w: 0.105, d: 0.148, rot: 168 }, GRID = { cols: 3, rows: 4, u0: 0.08, u1: 0.92, v0: 0.345, v1: 0.945, done: 4 };
    // (the clerk is right-handed: the stamp pad is on his right, our left; the tent card on his left)
    const PAD = { x: -1.83, z: -0.27, w: 0.112, d: 0.076, h: 0.013, rot: -6 };
    const TRAY = { x: -1.553, z: -0.27, w: 0.165, d: 0.115, rot: 5 };
    const SIGN = { x: -1.905, z: 0.3, w: 0.17, h: 0.075 }, FLY = { x: -1.715, z: -0.44, w: 0.148, d: 0.21, rot: -7 };
    // the shop's paper bag, laid out ready at the far side of the mat, its mouth to the customer:
    // len along x (from its bottom fold to its mouth), wide along z
    // (big enough for the three tapes lying across it: a 9 cm pile 20.5 cm wide needs half a
    // girth of 29.5 cm; its far edge stops at the foot of the sign behind it)
    const BAG = { x: -1.76, z: 0.14, len: 0.23, wide: 0.3, rot: 2 };
    const CASE = { w: 0.205, d: 0.125, h: 0.03 }, RENTED = ['ツキ ウサギ', 'ウチュウ ネコ', 'オーロラ'];
    const REST = { tapes: { x: -1.565, z: 0.155, rot: 4 }, stamp: { x: PAD.x + 0.004, z: PAD.z - 0.012, y: CT.top + PAD.h } };
    // a flat thing on the counter, w across (along z when it lies square) by d deep, turned by
    // rot degrees: its outline on screen (corners rounded by r) and q(u, v), u across and v
    // towards the customer; S(p, q): the place p metres across and q towards him from its middle
    function plate(c, x, z, w, d, rot = 0, r = 0, y = CT.top) {
        const a = (rot * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), hw = w / 2, hd = d / 2, pts = [];
        const S = (p, q, up = 0) => c.pt([x + p * sa + q * ca, y + up, z + p * ca - q * sa]);
        if (r > 0) for (const [px, qx, a0] of [[hw - r, -hd + r, -90], [hw - r, hd - r, 0], [-hw + r, hd - r, 90], [-hw + r, -hd + r, 180]]) for (let i = 0; i <= 4; i++) { const t = ((a0 + i * 22.5) * Math.PI) / 180; pts.push(S(px + r * Math.cos(t), qx + r * Math.sin(t))); }
        else pts.push(S(-hw, -hd), S(hw, -hd), S(hw, hd), S(-hw, hd));
        return { pts, S, q: quad(S(-hw, -hd), S(hw, -hd), S(hw, hd), S(-hw, hd)) };
    }
    // a box standing on the counter: its top, the side towards the customer, and whichever of
    // its two ends the camera sees (each a quad q(u, v)); foot: its outline on the counter
    function solid(c, x, z, w, d, h, rot = 0, y0 = CT.top) {
        const a = (rot * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), E = c.eye, hw = w / 2, hd = d / 2;
        const W3 = (p, q, v) => [x + p * hw * sa + q * hd * ca, y0 + h * v, z + p * hw * ca - q * hd * sa];
        const S = (p, q, v) => c.pt(W3(p, q, v)), face = (A, B, C2, D) => quad(S(...A), S(...B), S(...C2), S(...D));
        const sees = (p) => { const m = W3(p, 0, 0.5); return p * sa * (E[0] - m[0]) + p * ca * (E[2] - m[2]) > 0; };
        return {
            S, top: face([-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]), near: face([-1, 1, 1], [1, 1, 1], [1, 1, 0], [-1, 1, 0]),
            left: sees(-1) ? face([-1, -1, 1], [-1, 1, 1], [-1, 1, 0], [-1, -1, 0]) : null, right: sees(1) ? face([1, 1, 1], [1, -1, 1], [1, -1, 0], [1, 1, 0]) : null,
            foot: [S(-1, -1, 0), S(1, -1, 0), S(1, 1, 0), S(-1, 1, 0)],
        };
    }
    const ring = (c, x, z, r, y = CT.top, n = 16) => Array.from({ length: n }, (_, i) => c.pt([x + r * Math.cos((i / n) * 2 * Math.PI), y, z + r * Math.sin((i / n) * 2 * Math.PI)]));
    const quadPts = (q) => qr(q, 0, 0, 1, 1);
    // what a thing on the counter throws on it: the tubes are overhead and a little behind the clerk
    const thrown = (g, pts, h = 0.02, a = 0.3) => { const k = Math.min(60, 1500 * h); P.shadow(g, pts.map(([x, y]) => [x + 2 + k * 0.14, y + 3 + k * 0.2]), T.shade, a, 0.8); };   // a cel shadow: hard-edged

    // A date stamp's mark: a ring, the band across it with the day, in the red of the pad.
    function stampMark(g, q, u, v, ru, rot, a, seed) {
        const sz = size(q), rv = (ru * CARD.w) / CARD.d, co = Math.cos(rot), si = Math.sin(rot), at = (du, dv) => q(u + (du * co - dv * si) * ru, v + (du * si + dv * co) * rv);
        const w = Math.max(1, ru * sz.w * 0.11), ringPts = Array.from({ length: 19 }, (_, i) => at(Math.cos((i / 18) * 2 * Math.PI + 0.4), Math.sin((i / 18) * 2 * Math.PI + 0.4)));
        P.stroke(g, ringPts, w, T.red, { alpha: a, seed, t0: 0.9, t1: 0.7 });
        P.rule(g, at(-0.93, -0.33), at(0.93, -0.33), T.red, w * 0.8, { alpha: a, seed: seed + 1, dry: 0.3, over: 0 });
        P.rule(g, at(-0.93, 0.33), at(0.93, 0.33), T.red, w * 0.8, { alpha: a, seed: seed + 2, dry: 0.3, over: 0 });
        const o = at(-0.62, -0.24), ux = at(-0.22, -0.24), vy = at(-0.62, 0.24);
        P.letter(g, '821', (i) => ({ o: [o[0] + (ux[0] - o[0]) * i, o[1] + (ux[1] - o[1]) * i], u: [ux[0] - o[0], ux[1] - o[1]], v: [vy[0] - o[0], vy[1] - o[1]] }), { col: T.red, w: w * 0.75, alpha: a, seed: seed + 3 });
    }

    // ---- beyond the counter: the foot of the left wall, the low cabinet and what waits on it
    function paintCounterFar(g) {
        const c = cam('counter'), pt = c.pt, xw = ROOM.x0, cab = { x1: -2.1, top: 0.7 };
        const WQ = (z0, z1, y0, y1) => [pt([xw, y1, z0]), pt([xw, y1, z1]), pt([xw, y0, z1]), pt([xw, y0, z0])];
        P.grade(g, rect(-20, -20, W + 20, 420), [0, 0], [0, 420], [T.wallLow, mix(T.wallLow, T.wallShade, 0.5), T.wallShade], { seed: 'vc/wall', drift: 0.02 });
        // the skirting and the cabinet's top against the wall
        P.area(g, WQ(-1.6, 1.6, cab.top, cab.top + 0.05), tone(T.lamShade, -0.02), { seed: 'vc/skirt', flat: true, wob: 0.2 });
        const topQ = [pt([xw, cab.top, -1.6]), pt([xw, cab.top, 1.6]), pt([cab.x1, cab.top, 1.6]), pt([cab.x1, cab.top, -1.6])];
        P.area(g, topQ, tone(T.lam, -0.05), { seed: 'vc/cab', dir: 0, drift: 0.02 });
        P.rule(g, topQ[0], topQ[1], T.lamDark, 1.6, { seed: 3, alpha: 0.6, dry: 0.1 });
        // returned tapes, lying in two piles, their spines to the room
        const pile = (z, n, seed, lean = 0) => {
            for (let i = 0; i < n; i++) {
                const r = h1(seed, i), body = T[['pink', 'mint', 'yellow', 'sky', 'lilac', 'white', 'peach', 'teal', 'rose'][Math.floor(h1(seed, i + 40) * 9)]];
                const B = solid(c, -2.3 + (r - 0.5) * 0.02, z + (h1(seed, i + 9) - 0.5) * 0.016, CASE.w, CASE.d, CASE.h, lean + (r - 0.5) * 7, cab.top + i * CASE.h);
                for (const f of [B.left, B.right]) if (f) flat(g, quadPts(f), mix(tone(body, -0.1), T.shade, 0.3));
                flat(g, quadPts(B.near), tone(body, -0.03));
                flat(g, qr(B.near, 0.06, 0.12, 0.26, 0.88), T[['navy', 'plum', 'teal', 'rose', 'violet'][Math.floor(h1(seed, i + 70) * 5)]]);
                for (let k = 0; k < 5; k++) P.rule(g, B.near(0.34 + k * 0.085, 0.3), B.near(0.34 + k * 0.085, 0.72), T.ink, 1.3, { seed: seed + i * 7 + k, alpha: 0.55, dry: 0.3, over: 0 });
                flat(g, qr(B.near, 0.82, 0.2, 0.95, 0.8), T.paper);
                P.rule(g, B.near(0, 0.04), B.near(1, 0.04), T.paper, 1.1, { seed: seed + i, alpha: 0.6, dry: 0.2 });
                if (i === n - 1) { flat(g, quadPts(B.top), tone(body, 0.03)); flat(g, qr(B.top, 0.1, 0.12, 0.62, 0.88), T.paper, 0.85); }
            }
        };
        pile(-0.47, 5, 811, 3);
        pile(-0.2, 3, 823, -5);
        // a tray lettered «returns» in front of the piles
        { const B = solid(c, -2.2, -0.34, 0.5, 0.012, 0.06, 0, cab.top); flat(g, quadPts(B.near), T.blue); textQ(g, 'ヘンキャク', B.near, 0.2, 0.2, 0.12, 0.62, { col: T.paper, seed: 'vc/ret' }); P.rule(g, B.near(0, 0.03), B.near(1, 0.03), T.sky, 1.4, { alpha: 0.8, dry: 0.1 }); }
        // to the right, a carton of empty cases and the rewinder
        { const B = solid(c, -2.27, 0.52, 0.34, 0.22, 0.2, 4, cab.top);
            if (B.left) P.area(g, quadPts(B.left), mix(T.carton, T.shade, 0.3), { seed: 'vc/boxl', flat: true, wob: 0.3 });
            P.area(g, quadPts(B.near), tone(T.carton, -0.03), { seed: 'vc/boxn', dir: 0, drift: 0.03 });
            flat(g, qr(B.near, 0.3, 0, 0.7, 0.3), T.cream, 0.8);
            textQ(g, 'ケース', B.near, 0.16, 0.42, 0.2, 0.4, { col: T.brown, seed: 'vc/case' });
            flat(g, quadPts(B.top), mix(T.recess, T.carton, 0.3));
            for (let i = 0; i < 7; i++) flat(g, qr(B.top, 0.06 + i * 0.13, 0.12, 0.16 + i * 0.13, 0.9), i % 2 ? T.white : T.cream);
        }
        { const B = solid(c, -2.27, 0.2, 0.2, 0.16, 0.075, -6, cab.top);
            if (B.left) flat(g, quadPts(B.left), mix(T.rose, T.shade, 0.35));
            flat(g, quadPts(B.near), tone(T.rose, -0.04));
            flat(g, quadPts(B.top), T.pink);
            flat(g, qr(B.top, 0.12, 0.16, 0.88, 0.7), mix(T.recessDeep, T.rose, 0.25));
            flat(g, qr(B.top, 0.16, 0.22, 0.84, 0.64), T.lilac, 0.35);
            blob(g, B.near, 0.86, 0.5, 0.03, 0.03, T.green);
            P.rule(g, B.top(0.02, 0.03), B.top(0.98, 0.03), T.paper, 1.2, { alpha: 0.7, dry: 0.2 });
        }
        // down here the counter keeps the tubes' light off
        flat(g, rect(-20, -20, W + 20, 420), T.shade, 0.1);
        P.veil(g, rect(-20, 60, W + 20, 420), [0, 60], [0, 400], T.shade, 0.04, 0.34);
    }

    // ---- the counter top and what stays on it
    function paintCounterTop(g) {
        const c = cam('counter'), pt = c.pt, K = (x, z, y = CT.top) => pt([x, y, z]);
        const xn = CT.x1 + 0.12, top = [K(CT.x0, -1.3), K(CT.x0, 1.3), K(xn, 1.3), K(xn, -1.3)], yFar = top[0][1];
        // its far side drops away from us: a dark line of shade under the edge, then the laminate
        P.shadow(g, [[-40, yFar - 16], [W + 40, yFar - 16], [W + 40, yFar + 10], [-40, yFar + 10]], T.recess, 0.5, 9);
        P.grade(g, top, [0, yFar], [0, H], [tone(T.board, -0.035), T.board, tone(T.boardLight, -0.01), T.boardLight], { seed: 'vc/top', dir: 0, drift: 0.02 });
        for (let i = 0; i < 46; i++) {
            const x = lerp(CT.x0 + 0.02, xn, h1(907, i) ** 0.8), z0 = lerp(-0.75, 0.3, h1(908, i)), l = 0.18 + 0.5 * h1(909, i);
            P.rule(g, K(x, z0), K(x + (h1(910, i) - 0.5) * 0.006, z0 + l), i % 5 ? T.boardGrain : T.boardLight, 1 + h1(911, i), { seed: 920 + i, alpha: i % 5 ? 0.26 : 0.5, dry: 0.4, over: 0 });
        }
        // the edging strip along the far side
        P.area(g, [K(CT.x0, -1.3), K(CT.x0, 1.3), K(CT.x0 + 0.022, 1.3), K(CT.x0 + 0.022, -1.3)], T.lamShade, { seed: 'vc/edge', flat: true, wob: 0.2 });
        P.rule(g, K(CT.x0 + 0.022, -1.3), K(CT.x0 + 0.022, 1.3), T.lamDark, 1.3, { seed: 4, alpha: 0.5, dry: 0.15 });
        P.rule(g, K(CT.x0 + 0.002, -1.3), K(CT.x0 + 0.002, 1.3), T.lamLight, 1.5, { seed: 5, alpha: 0.8, dry: 0.2 });
        // the tubes on the laminate, and our own shade along the near side
        P.glow(g, 800, yFar + 150, 620, 150, T.tube, 0.2, 'screen');
        P.veil(g, rect(-20, 800, W + 20, H + 20), [0, 800], [0, H], T.shade, 0, 0.16);

        // a tent card that asks for tapes to come back rewound, and the week's flyers for whoever wants one
        {
            const x = SIGN.x, z = SIGN.z, hw = SIGN.w / 2, base = [K(x - 0.03, z - hw), K(x - 0.03, z + hw), K(x + 0.03, z + hw), K(x + 0.03, z - hw)];
            thrown(g, base, 0.05, 0.32);
            const ridgeL = pt([x, CT.top + SIGN.h, z - hw]), ridgeR = pt([x, CT.top + SIGN.h, z + hw]), q = quad(ridgeL, ridgeR, base[2], base[3]);
            flat(g, [base[0], base[1], ridgeR, ridgeL], mix(T.yellow, T.shade, 0.3));
            P.area(g, [ridgeL, ridgeR, base[2], base[3]], T.yellow, { seed: 'vc/tent', flat: true, wob: 0.15 });
            flat(g, qr(q, 0.04, 0.08, 0.96, 0.92), T.cream);
            textQ(g, 'マキモドシテ', q, 0.09, 0.17, 0.132, 0.34, { col: T.navy, seed: 'vc/rew' });
            textQ(g, 'カエシテ ネ', q, 0.2, 0.56, 0.115, 0.3, { col: T.red, seed: 'vc/rew2' });
            P.rule(g, ridgeL, ridgeR, T.paper, 1.6, { seed: 9, alpha: 0.9, dry: 0.15 });
        }
        for (let i = 0; i < 4; i++) {
            const F = plate(c, FLY.x + (h1(41, i) - 0.5) * 0.012, FLY.z + (h1(42, i) - 0.5) * 0.012, FLY.w, FLY.d, FLY.rot + (h1(43, i) - 0.5) * 9, 0, CT.top + i * 0.0006);
            if (i === 0) thrown(g, F.pts, 0.004, 0.34);
            flat(g, F.pts, i === 3 ? T.paper : tone(T.cream, -0.03 * (3 - i)));
            if (i === 3) {
                const q = F.q;
                flat(g, qr(q, 0, 0, 1, 0.16), T.red);
                textQ(g, 'シンサク', q, 0.2, 0.03, 0.15, 0.1, { col: T.cream, seed: 'vc/fly' });
                ART.robot(g, quad(q(0.08, 0.2), q(0.56, 0.2), q(0.56, 0.78), q(0.08, 0.78)), true);
                ART.ghost(g, quad(q(0.62, 0.2), q(0.93, 0.2), q(0.93, 0.47), q(0.62, 0.47)), true);
                ART.soda(g, quad(q(0.62, 0.51), q(0.93, 0.51), q(0.93, 0.78), q(0.62, 0.78)), true);
                for (let k = 0; k < 3; k++) P.rule(g, q(0.1, 0.84 + k * 0.045), q(0.55 + 0.35 * h1(44, k), 0.84 + k * 0.045), T.navy, 1.3, { seed: 45 + k, alpha: 0.6, dry: 0.3, over: 0 });
            }
        }

        // the desk mat: green vinyl, a ruled margin, the price list and a note slipped under its clear sheet
        {
            const M = plate(c, MAT.x, MAT.z, MAT.w, MAT.d, -1.5, 0.012), q = M.q, green = mix(T.teal, T.navy, 0.3);
            thrown(g, M.pts, 0.004, 0.3);
            P.area(g, M.pts, green, { seed: 'vc/mat', dir: 0.2, drift: 0.025, wob: 0.2 });
            for (const [a, b] of [[q(0.03, 0.04), q(0.97, 0.04)], [q(0.97, 0.04), q(0.97, 0.96)], [q(0.97, 0.96), q(0.03, 0.96)], [q(0.03, 0.96), q(0.03, 0.04)]]) P.rule(g, a, b, T.mint, 1.1, { seed: 50, alpha: 0.5, dry: 0.2, over: 0 });
            for (let i = 1; i < 9; i++) P.rule(g, q(0.03 + i * 0.1044, 0.04), q(0.03 + i * 0.1044, 0.96), T.mint, 0.8, { seed: 60 + i, alpha: 0.2, dry: 0.3, over: 0 });
            for (let i = 1; i < 8; i++) P.rule(g, q(0.03, 0.04 + i * 0.115), q(0.97, 0.04 + i * 0.115), T.mint, 0.8, { seed: 70 + i, alpha: 0.2, dry: 0.3, over: 0 });
            // the price list
            const pl = plate(c, MAT.x - 0.125, MAT.z - 0.15, 0.16, 0.105, 3), pq = pl.q;
            flat(g, pl.pts, T.cream);
            flat(g, qr(pq, 0, 0, 1, 0.26), T.rose);
            textQ(g, 'リョウキン', pq, 0.12, 0.05, 0.15, 0.17, { col: T.paper, seed: 'vc/price' });
            textQ(g, '7日 300円', pq, 0.08, 0.36, 0.105, 0.22, { col: T.navy, seed: 'vc/p1' });
            textQ(g, 'シンサク 400円', pq, 0.08, 0.68, 0.075, 0.2, { col: T.red, seed: 'vc/p2' });
            // a note in the clerk's hand
            const nt = plate(c, MAT.x - 0.135, MAT.z + 0.0, 0.08, 0.08, 190), nq = nt.q;
            flat(g, nt.pts, T.yellow);
            for (let i = 0; i < 4; i++) P.rule(g, nq(0.14, 0.24 + i * 0.17), nq(0.5 + 0.36 * h1(77, i), 0.24 + i * 0.17 + (h1(78, i) - 0.5) * 0.03), T.navy, 1.4, { seed: 80 + i, alpha: 0.75, dry: 0.3, over: 0 });
            // the clear sheet over it all: a pale skin, the tubes' long shine
            flat(g, M.pts, T.paper, 0.07);
            P.veil(g, [q(0.5, 0), q(0.74, 0), q(0.5, 1), q(0.26, 1)], q(0.4, 0), q(0.62, 0), T.paper, 0, 0.13);
            P.rule(g, q(0.04, 0.008), q(0.96, 0.008), T.paper, 1.3, { seed: 51, alpha: 0.45, dry: 0.3 });
        }

        // a ball pen left on the mat
        {
            const a = K(-1.868, -0.17), b = K(-1.83, -0.055);
            P.shadow(g, [[a[0] + 2, a[1] + 4], [b[0] + 2, b[1] + 4], [b[0] + 3, b[1] + 8], [a[0] + 3, a[1] + 8]], T.shade, 0.34, 2.5);
            P.stroke(g, [a, b], 9.5, T.navy, { seed: 91, t0: 0.62, t1: 1 });
            P.stroke(g, [[lerp(a[0], b[0], 0.1), lerp(a[1], b[1], 0.1) - 1.6], [lerp(a[0], b[0], 0.86), lerp(a[1], b[1], 0.86) - 1.6]], 1.6, T.sky, { seed: 92, alpha: 0.85 });
            P.stroke(g, [[lerp(a[0], b[0], -0.06), lerp(a[1], b[1], -0.06)], a], 2.6, T.paper, { seed: 93, t0: 0.3, t1: 1 });
            P.stroke(g, [[lerp(a[0], b[0], 0.62), lerp(a[1], b[1], 0.62) + 3.6], [lerp(a[0], b[0], 0.98), lerp(a[1], b[1], 0.98) + 3.6]], 1.8, T.paper, { seed: 94, alpha: 0.9 });
        }

        // the stamp pad: a tin with its lid laid back, the red pad worn pale where the stamp lands
        {
            const lid = plate(c, PAD.x - PAD.d * 1.02, PAD.z - 0.009, PAD.w, PAD.d, PAD.rot, 0.008);
            thrown(g, lid.pts, 0.006, 0.3);
            P.area(g, lid.pts, T.alu, { seed: 'vc/lid', flat: true, wob: 0.2 });
            flat(g, qr(lid.q, 0.06, 0.08, 0.94, 0.92), T.aluLight);
            P.veil(g, qr(lid.q, 0.06, 0.08, 0.94, 0.92), lid.q(0.2, 0), lid.q(0.7, 1), T.aluShade, 0, 0.5);
            const B = solid(c, PAD.x, PAD.z, PAD.w, PAD.d, PAD.h, PAD.rot), base = plate(c, PAD.x, PAD.z, PAD.w, PAD.d, PAD.rot, 0.008, CT.top + PAD.h);
            thrown(g, B.foot, PAD.h, 0.34);
            flat(g, quadPts(B.near), T.aluShade);
            if (B.left) flat(g, quadPts(B.left), T.aluDark);
            P.area(g, base.pts, T.alu, { seed: 'vc/tin', flat: true, wob: 0.2 });
            P.area(g, qr(base.q, 0.07, 0.1, 0.93, 0.9), T.red, { seed: 'vc/pad', dir: 0.3, drift: 0.04, wob: 0.3 });
            blob(g, base.q, 0.46, 0.45, 0.17, 0.17, T.rose, 0.35, 20);
            P.rule(g, base.q(0.07, 0.1), base.q(0.93, 0.1), tone(T.red, -0.12), 1.4, { seed: 95, alpha: 0.7, dry: 0.1, over: 0 });
            P.rule(g, base.q(0.02, 0.985), base.q(0.98, 0.985), T.aluLight, 1.4, { seed: 96, alpha: 0.9, dry: 0.2 });
        }

        // the coin tray and the nine hundred yen on it
        {
            const R = plate(c, TRAY.x, TRAY.z, TRAY.w, TRAY.d, TRAY.rot, 0.014), In = plate(c, TRAY.x, TRAY.z, TRAY.w - 0.022, TRAY.d - 0.022, TRAY.rot, 0.008, CT.top + 0.002), q = In.q;
            thrown(g, R.pts, 0.012, 0.34);
            P.area(g, R.pts, T.blue, { seed: 'vc/tray', flat: true, wob: 0.2 });
            P.area(g, In.pts, tone(T.blue, -0.06), { seed: 'vc/trayin', flat: true, wob: 0.2 });
            for (let j = 0; j < 7; j++) for (let i = 0; i < 11; i++) blob(g, q, 0.06 + i * 0.088, 0.1 + j * 0.135, 0.012, 0.012, T.sky, 0.55, 6);
            P.rule(g, R.q(0.03, 0.03), R.q(0.97, 0.03), T.sky, 1.5, { seed: 97, alpha: 0.8, dry: 0.2 });
            P.rule(g, R.q(0.03, 0.975), R.q(0.97, 0.975), T.navy, 1.4, { seed: 98, alpha: 0.4, dry: 0.1 });
            const coin = (p, qq, r, col, rim, seed) => {
                const m = In.S(p, qq), w3 = [TRAY.x + p * Math.sin((TRAY.rot * Math.PI) / 180) + qq * Math.cos((TRAY.rot * Math.PI) / 180), TRAY.z + p * Math.cos((TRAY.rot * Math.PI) / 180) - qq * Math.sin((TRAY.rot * Math.PI) / 180)];
                const o = ring(c, w3[0], w3[1], r, CT.top + 0.004), inn = ring(c, w3[0], w3[1], r * 0.74, CT.top + 0.004), hole = ring(c, w3[0], w3[1], r * 0.3, CT.top + 0.004);
                P.shadow(g, o.map(([x, y]) => [x + 1.5, y + 3]), T.navy, 0.35, 1.8);
                flat(g, o, rim);
                flat(g, inn, col);
                P.stroke(g, hole.concat([hole[0]]), 1, rim, { seed, alpha: 0.8 });
                P.stroke(g, inn.slice(8, 13), 1.3, T.paper, { seed: seed + 1, alpha: 0.9 });
                return m;
            };
            const silver = mix(T.aluLight, T.lilac, 0.25), silverRim = T.aluShade;
            coin(-0.043, -0.016, 0.0132, mix(T.yellow, T.paper, 0.35), T.mustard, 101);
            coin(-0.006, 0.014, 0.0113, silver, silverRim, 103);
            coin(0.022, -0.02, 0.0113, silver, silverRim, 105);
            coin(0.046, 0.012, 0.0113, silver, silverRim, 107);
            coin(0.034, 0.02, 0.0113, silver, silverRim, 109);
        }
    }

    // The customer's card on the mat, facing the clerk who stamps it. stamped: the day's mark is in its box.
    function card(g, c, stamped, at = CARD) {
        const B = plate(c, at.x, at.z, CARD.w, CARD.d, at.rot ?? CARD.rot, 0.004, CT.top + 0.003), q = B.q;
        thrown(g, B.pts, 0.004, 0.36);
        P.area(g, B.pts, T.paper, { seed: 'vc/card', flat: true, wob: 0.15 });
        flat(g, [q(0, 0), q(1, 0), q(1, 0.17), q(0, 0.17)], T.violet);
        textQ(g, 'カイイン カード', q, 0.07, 0.035, 0.105, 0.1, { col: T.cream, seed: 'vc/member' });
        textQ(g, 'ナマエ', q, 0.09, 0.215, 0.06, 0.05, { col: T.violet, seed: 'vc/name' });
        P.rule(g, q(0.32, 0.3), q(0.9, 0.3), T.lilac, 1.2, { seed: 111, dry: 0.1, over: 0 });
        textQ(g, 'リク', q, 0.4, 0.2, 0.13, 0.09, { col: T.navy, seed: 'vc/riku', gap: 0.2, wk: 0.11 });
        const du = (GRID.u1 - GRID.u0) / GRID.cols, dv = (GRID.v1 - GRID.v0) / GRID.rows;
        for (let i = 0; i <= GRID.cols; i++) P.rule(g, q(GRID.u0 + i * du, GRID.v0), q(GRID.u0 + i * du, GRID.v1), T.lilac, 1.1, { seed: 120 + i, dry: 0.1, over: 0 });
        for (let j = 0; j <= GRID.rows; j++) P.rule(g, q(GRID.u0, GRID.v0 + j * dv), q(GRID.u1, GRID.v0 + j * dv), T.lilac, 1.1, { seed: 130 + j, dry: 0.1, over: 0 });
        const boxAt = (n) => [GRID.u0 + ((n % GRID.cols) + 0.5) * du, GRID.v0 + (Math.floor(n / GRID.cols) + 0.5) * dv];
        for (let n = 0; n < GRID.done; n++) { const [u, v] = boxAt(n); stampMark(g, q, u + (h1(141, n) - 0.5) * 0.04, v + (h1(142, n) - 0.5) * 0.02, 0.085, (h1(143, n) - 0.5) * 0.7, 0.5 + 0.2 * h1(144, n), 150 + n * 9); }
        if (stamped) { const [u, v] = boxAt(GRID.done); stampMark(g, q, u + 0.008, v, 0.088, 0.16, 0.95, 199); }
        P.rule(g, q(0.004, 0.996), q(0.996, 0.996), T.wallShade, 1.2, { seed: 112, alpha: 0.6, dry: 0.1 });
        return { quad: B.pts, box: (() => { const [u, v] = boxAt(GRID.done), p = q(u, v); return p; })() };
    }

    /** Where the day's mark goes on the card lying at `at` (the next free box), in the room's metres. */
    function cardBox(at = CARD) {
        const a = ((at.rot ?? CARD.rot) * Math.PI) / 180, du = (GRID.u1 - GRID.u0) / GRID.cols, dv = (GRID.v1 - GRID.v0) / GRID.rows, n = GRID.done;
        const u = GRID.u0 + ((n % GRID.cols) + 0.5) * du + 0.008, v = GRID.v0 + (Math.floor(n / GRID.cols) + 0.5) * dv, p = (u - 0.5) * CARD.w, q = (v - 0.5) * CARD.d;
        return [at.x + p * Math.sin(a) + q * Math.cos(a), CT.top + 0.003, at.z + p * Math.cos(a) - q * Math.sin(a)];
    }

    // The date stamp: a round one, the kind a shop dates its cards with. Its rubber face, a
    // brass body (the date's wheels are inside it) with a dark collar, and a turned wooden handle
    // long enough for a fist: a neck, a bulb, a rounded top. at: { x, z, y } (the foot of its
    // rubber). Upright: the hand that holds it keeps it so.
    //   o.fist: the colour of the inside of a fist round its handle. Where the thumb and the
    //   index leave a gap at the fist's top we see into it: its shadow, and the handle's top in it
    //   o.shadow { fall, floor, color, alpha }: its shadow on the level `floor`, the light going `fall`
    const STAMP = { h: 0.108 };
    function stamp(g, c, at, o = {}) {
        const pt = c.pt, { x, z, y } = at, R = (r, up, n = 16) => ring(c, x, z, r, y + up, n);
        if (o.shadow) {
            // every section's round carried down the light to the floor, as one shape
            // (every piece wound the same way, so the union fills once where they overlap)
            const S = o.shadow, F = S.fall, path = new Path2D(), put = (q) => { let a = 0; q.forEach((p, i) => { const n = q[(i + 1) % q.length]; a += p[0] * n[1] - n[0] * p[1]; }); (a < 0 ? [...q].reverse() : q).forEach(([px, py], i) => (i ? path.lineTo(px, py) : path.moveTo(px, py))); path.closePath(); };
            for (const [r, h] of [[0.0118, 0], [0.0118, 0.026], [0.0092, 0.032], [0.0068, 0.04], [0.0098, 0.06], [0.0128, 0.08], [0.0115, 0.092], [0.01, 0.1], [0.006, 0.106]]) {
                const k = (y + h - S.floor) / -F[1];
                put(ring(c, x + F[0] * k, z + F[2] * k, r, S.floor, 18));
            }
            for (let h = 0; h <= 0.1; h += 0.01) {
                const k0 = (y + h - S.floor) / -F[1], k1 = (y + h + 0.01 - S.floor) / -F[1], r = 0.0068;
                const a = pt([x + F[0] * k0, S.floor, z + F[2] * k0]), b = pt([x + F[0] * k1, S.floor, z + F[2] * k1]), e = ring(c, x, z, r, S.floor, 8), rr = Math.hypot(e[0][0] - e[4][0], e[0][1] - e[4][1]) / 2;
                const dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1, nx = (-dy / dl) * rr, ny = (dx / dl) * rr;
                put([[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]]);
            }
            g.save(); g.globalAlpha = S.alpha; g.fillStyle = S.color; g.fill(path, 'nonzero'); g.restore();
        }
        const foot = R(0.0112, 0), rub = R(0.0112, 0.004), b0 = R(0.0118, 0.0045), bm = R(0.0118, 0.016), b1 = R(0.0118, 0.026);
        const c0 = R(0.0092, 0.026), c1 = R(0.0092, 0.032), w0 = R(0.0092, 0.0325), neck = R(0.0068, 0.04), sw = R(0.0128, 0.08), topR = R(0.01, 0.1), cap = R(0.004, 0.108);
        const xs = (r) => r.reduce((m, p) => (p[0] < m[0] ? p : m)), xr = (r) => r.reduce((m, p) => (p[0] > m[0] ? p : m));
        // a section of it: its bottom's round (the near half of it is the section's lower edge), its sides
        const side = (a, b, colr) => { flat(g, a, colr); flat(g, [xs(a), xr(a), xr(b), xs(b)], colr); };
        // the near half of a round, as a line round the body
        const near = (r) => { const my = r.reduce((m, p) => m + p[1], 0) / r.length; return r.filter((p) => p[1] >= my - 0.5).sort((a, b) => a[0] - b[0]); };
        const wood = mix(T.mustard, T.brown, 0.35), woodLight = mix(T.yellow, T.mustard, 0.5), woodShade = mix(T.brown, T.plum, 0.3);
        const brass = mix(T.yellow, T.mustard, 0.35), brassShade = mix(T.mustard, T.brown, 0.3), dark = mix(T.navy, T.plum, 0.25);
        // the rubber, inked red; the brass body in two bands, its top a ledge round the collar
        side(foot, rub, tone(T.red, -0.15));
        side(b0, b1, brass); flat(g, b1, mix(brass, T.paper, 0.35));
        P.stroke(g, near(bm), 1.3, brassShade, { seed: 216, alpha: 0.85 });
        P.stroke(g, [xr(b0), xr(b1)], 3.4, brassShade, { seed: 214, alpha: 0.8 });
        P.stroke(g, [xs(b0), xs(b1)].map(([px, py]) => [px + 3, py]), 1.6, T.paper, { seed: 215, alpha: 0.7 });
        // the dark collar
        side(c0, c1, dark); flat(g, c1, mix(dark, T.paper, 0.2));
        // the handle: a neck, a bulb, a rounded top
        side(w0, neck, wood); flat(g, [xs(neck), xr(neck), xr(sw), xs(sw)], wood);
        flat(g, sw, wood); flat(g, [xs(sw), xr(sw), xr(topR), xs(topR)], wood); flat(g, topR, woodLight); flat(g, cap, wood);
        P.stroke(g, [xr(w0), xr(neck), xr(sw), xr(topR)], 3.2, woodShade, { seed: 211, alpha: 0.75, t0: 0.6, t1: 0.6 });
        P.stroke(g, [xs(neck), xs(sw)].map(([px, py]) => [px + 3.5, py]), 1.6, T.paper, { seed: 212, alpha: 0.6 });
        if (o.fist) { flat(g, R(0.019, 0.104, 20), o.fist); flat(g, topR, wood); flat(g, cap, woodLight); }
        return pt([x, y + 0.06, z]);
    }

    // The three rented tapes in the shop's cases, in a pile, spines to the customer, «オーロラ»
    // on top. at: { x, z, rot } (the pile's middle), y0: what it lies on; n: how many of the three.
    const rented = () => RENTED.map((title) => stock()[0][ROW].find((cs) => cs.sp && cs.sp.title === title).sp);
    function tapes(g, env, c, at, o = {}) {
        const n = o.n ?? 3, y0 = o.y0 ?? CT.top, sps = rented().slice(3 - n);
        const boxes = sps.map((sp, i) => solid(c, at.x + (h1(301, i + 3 - n) - 0.5) * 0.012, at.z + (h1(302, i + 3 - n) - 0.5) * 0.014, CASE.w, CASE.d, CASE.h, (at.rot ?? 0) + (h1(303, i + 3 - n) - 0.5) * 5, y0 + i * CASE.h));
        if (o.shadow !== false) thrown(g, boxes[0].foot, CASE.h * n, 0.36);
        sps.forEach((sp, i) => {
            const B = boxes[i], body = T[sp.body];
            for (const f of [B.left, B.right]) if (f) {
                flat(g, quadPts(f), mix(tone(body, -0.1), T.shade, 0.32));
                P.rule(g, f(0.1, 0.5), f(0.9, 0.5), T.shade, 1.2, { seed: 310 + i, alpha: 0.4, dry: 0.1, over: 0 });
            }
            // the spine, as the shelf showed it, laid on its side: its head to our left
            const bl = B.near(0, 1), tl = B.near(0, 0), br = B.near(1, 1), len = Math.hypot(br[0] - bl[0], br[1] - bl[1]), w0 = len * (CASE.h / CASE.w);
            const spr = Motion.sprite('videoshop/lying/' + sp.title, { x: 0, y: 0, w: w0, h: len }, env.k * 1.3, (gg) => spineBig(gg, sp, w0, len));
            g.save();
            g.transform((tl[0] - bl[0]) / w0, (tl[1] - bl[1]) / w0, (br[0] - bl[0]) / len, (br[1] - bl[1]) / len, bl[0], bl[1]);
            g.drawImage(spr.canvas, 0, 0, spr.canvas.width, spr.canvas.height, 0, 0, w0, len);
            g.restore();
            P.veil(g, quadPts(B.near), B.near(0.5, 0), B.near(0.5, 1), T.shade, 0.04, 0.2);
            // its front: the case's plastic, the sleeve's picture under it, the shop's number
            const tq = quad(B.top(0, 1), B.top(0, 0), B.top(1, 0), B.top(1, 1));       // the sleeve's own way up: its head to our left
            P.area(g, quadPts(B.top), tone(body, 0.02), { seed: 'vc/case' + i, flat: true, wob: 0.15 });
            if (i === sps.length - 1 || o.fronts) {
                const sl = quad(tq(0.07, 0.05), tq(0.93, 0.05), tq(0.93, 0.95), tq(0.07, 0.95));
                if (sp.pic === 'aurora') ART.aurora(g, sl, false);
                else { flat(g, quadPts(sl), T[sp.panel] ?? T.paper); flat(g, qr(sl, 0, 0, 1, 0.6), T[sp.top]); titleOn(g, sl, sp.title, 0.66, 0.94, T[sp.ink], sp.seed); }
                flat(g, quadPts(quad(tq(0.62, 0.075), tq(0.91, 0.075), tq(0.91, 0.16), tq(0.62, 0.16))), T.paper);
                textQ(g, '0522', tq, 0.645, 0.087, 0.06, 0.062, { col: T.navy, seed: 'vc/no' });
                // the plastic over the sleeve: a long shine, a light edge towards the tubes
                P.veil(g, [B.top(0.2, 0), B.top(0.42, 0), B.top(0.3, 1), B.top(0.08, 1)], B.top(0.14, 0), B.top(0.36, 0), T.paper, 0, 0.22);
            }
            P.rule(g, B.top(0.01, 0.99), B.top(0.99, 0.99), T.paper, 1.6, { seed: 320 + i, alpha: 0.75, dry: 0.15 });
            P.rule(g, B.top(0.01, 0.012), B.top(0.99, 0.012), T.paper, 1.1, { seed: 330 + i, alpha: 0.45, dry: 0.2 });
        });
        return boxes;
    }

    // The shop's paper bag lying on the counter, its mouth to the customer (BAG): two sheets of
    // pale paper folded at its bottom, a half-moon cut for the thumb in the front one's mouth,
    // the shop's mark printed on it. In shares of the bag, u runs from the bottom fold (0) to the
    // mouth (1, towards +x) and v across it (0 at its −z side). at: { x, z, rot }.
    //   o.part   'under': its shadow, the back sheet and the dark inside where the mouth is open;
    //            'over': the front sheet, draped over what is in it (draw what goes in between)
    //   o.lift   { v, h }: the front sheet's mouth held up at v, h metres
    //   o.inside { u0, u1, v0, v1, h }: what is in it, in the bag's shares, and how thick
    // a polygon added to a path wound counter-clockwise, so that a nonzero fill unions them
    const wound = (path, q) => {
        let ar = 0; q.forEach((p, k) => { const n = q[(k + 1) % q.length]; ar += p[0] * n[1] - n[0] * p[1]; });
        if (Math.abs(ar) < 1e-6) return;
        (ar < 0 ? q.slice().reverse() : q).forEach(([px, py], k) => (k ? path.lineTo(px, py) : path.moveTo(px, py)));
        path.closePath();
    };
    // where f(i, j) < 0 over a grid of screen points, cut cell by cell along f's zero (marching
    // squares, linear along each edge): one path, or null
    const level = (P2, f) => {
        const path = new Path2D(), NJ = P2.length - 1, NI = P2[0].length - 1;
        let any = false;
        for (let j = 0; j < NJ; j++) for (let i = 0; i < NI; i++) {
            const ix = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], fv = ix.map(([a, b]) => f(a, b));
            if (fv.every((x) => x >= 0)) continue;
            const q = [];
            for (let k = 0; k < 4; k++) {
                const [a, b] = ix[k], [a2, b2] = ix[(k + 1) % 4], f0 = fv[k], f1 = fv[(k + 1) % 4], A = P2[b][a], B = P2[b2][a2];
                if (f0 < 0) q.push(A);
                if ((f0 < 0) !== (f1 < 0)) { const t = f0 / (f0 - f1); q.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); }
            }
            if (q.length >= 3) { wound(path, q); any = true; }
        }
        return any ? path : null;
    };
    const bagUV = (at, x, z) => { const a = ((at.rot ?? 0) * Math.PI) / 180, dx = x - at.x, dz = z - at.z, p = dx * Math.cos(a) + dz * Math.sin(a), q = -dx * Math.sin(a) + dz * Math.cos(a); return [p / BAG.len + 0.5, q / BAG.wide + 0.5]; };
    function bag(g, c, at, o = {}) {
        const a = ((at.rot ?? 0) * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), L = BAG.len, Wd = BAG.wide, TH = 0.0012;
        const W3 = (u, v, h) => { const p = (u - 0.5) * L, q = (v - 0.5) * Wd; return [at.x + p * ca - q * sa, CT.top + h, at.z + p * sa + q * ca]; };
        const ins = o.inside && o.inside.h > 0 ? o.inside : null, lift = o.lift && o.lift.h > 0 ? o.lift : null;
        // the front sheet's height, over what is in it or its mouth held up, whichever is higher.
        // Its sides are glued to the back sheet and its bottom is a fold, so there it stays on the
        // back sheet, and over what is in it the paper rises from them in one slope (a rim lifted
        // off the counter, or a sheet that steps, is paper no bag can make); past the open mouth
        // it falls away over 3 cm. Returns [height, from the hand] (the mouth held up rather than
        // the paper over the tapes: where its outside turns away we see the inside)
        const HH = (u, v) => {
            let hi = 0, hl = 0;
            if (ins) {
                const v0 = Math.max(ins.v0, 0.04), v1 = Math.min(ins.v1, 0.96), u0 = Math.max(ins.u0, 0.04);
                const tu = u < u0 ? (u0 - u) / u0 : u > ins.u1 ? ((u - ins.u1) * L) / 0.03 : 0, tv = v < v0 ? (v0 - v) / v0 : v > v1 ? (v - v1) / (1 - v1) : 0;
                hi = ins.h * (1 - (1 - clamp(1 - Math.hypot(tu, tv))) ** 1.6);
            }
            // (the mouth opens in an arch from seam to seam, highest where the fingers hold it, lift.v)
            if (lift) { const w = v < lift.v ? (0.5 * v) / lift.v : 0.5 + (0.5 * (v - lift.v)) / (1 - lift.v); hl = lift.h * smooth(0.1, 1, u) * Math.sin(Math.PI * clamp(w)) ** 0.7; }
            return [TH * 2 + Math.max(hi, hl), hl > hi];
        };
        const H = (u, v) => HH(u, v)[0];
        // the thumb's half-moon in the front sheet's mouth
        const NOTCH = 0.026, uEnd = (v) => { const d = Math.abs(v - 0.5) * Wd; return 1 - (d < NOTCH ? Math.sqrt(NOTCH * NOTCH - d * d) : 0) / L; };
        const NU = 32, NV = 48, grid = [];
        for (let j = 0; j <= NV; j++) { const v = j / NV, row = []; for (let i = 0; i <= NU; i++) { const u = (i / NU) * uEnd(v), [h, hand] = HH(u, v); row.push({ u, v, hand, p: W3(u, v, h) }); } grid.push(row); }
        const S = (u, v) => c.pt(W3(u, v, H(u, v)));
        // kraft paper: brown enough to stand out from the white papers on the counter and the mat
        const paper = mix(T.carton, T.brown, 0.3), paperShade = mix(tone(paper, -0.08), T.shade, 0.3), edge = mix(paper, T.ink, 0.65);
        if (o.part === 'under') {
            const foot = [W3(0, 0, 0), W3(1, 0, 0), W3(1, 1, 0), W3(0, 1, 0)].map(c.pt);
            thrown(g, foot, ins ? ins.h * 0.6 + 0.004 : 0.004, 0.34);
            P.area(g, foot, mix(tone(paper, -0.04), T.shade, 0.12), { seed: 'vc/bagb', flat: true, wob: 0.12 });
            P.stroke(g, [...foot, foot[0]], 1.3, edge, { seed: 'vc/bagbe', alpha: 0.8 });
            // inside, where the mouth stands open (held up, or over what is in it): the dark
            // between the sheets, seen through the mouth round what is in it
            let hm = 0;
            for (let j = 0; j <= 20; j++) hm = Math.max(hm, H(uEnd(j / 20), j / 20) - TH * 2);
            if (hm > 0.002) { const k = clamp(hm / 0.04), m = (u, v) => c.pt(W3(u, v, TH)); flat(g, [m(0.55, 0.16), m(1, 0.05), m(1, 0.95), m(0.55, 0.84)], mix(T.recess, paper, 0.25), 0.85 * k); }
            return;
        }
        // the front sheet
        const rim = [];
        for (let i = 0; i <= NU; i++) rim.push(grid[0][i].p);
        for (let j = 1; j <= NV; j++) rim.push(grid[j][NU].p);
        for (let i = NU - 1; i >= 0; i--) rim.push(grid[NV][i].p);
        for (let j = NV - 1; j > 0; j--) rim.push(grid[j][0].p);
        const out = rim.map(c.pt);
        // the sheet as the camera sees it: every cell of its grid, not its rim only (draped over
        // a pile it rises above its own far edge on the screen); each cell wound the same way
        const P2 = grid.map((row) => row.map((q) => c.pt(q.p)));
        const sheet = new Path2D();
        for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) wound(sheet, [P2[j][i], P2[j][i + 1], P2[j + 1][i + 1], P2[j + 1][i]]);
        g.save(); g.fillStyle = css(paper); g.fill(sheet, 'nonzero'); g.restore();
        P.area(g, out, paper, { seed: 'vc/bagf', flat: true, wob: 0.12 });
        // at every point of the grid: its normal (outside up), whether the camera sees its outside
        // (> 0) and how the tubes light it (overhead, a little behind the clerk); the shade and
        // the inside are drawn where those cross a threshold, between the points, so their
        // edges are smooth curves and not the grid's steps
        const Lt = [-0.32, 0.94, 0.1], ll = Math.hypot(...Lt), E = c.eye;
        const seen = [], lit = [];
        for (let j = 0; j <= NV; j++) {
            const sr = [], lr = [];
            for (let i = 0; i <= NU; i++) {
                const p = grid[j][i].p, pu = sub(grid[j][Math.min(i + 1, NU)].p, grid[j][Math.max(i - 1, 0)].p), pv = sub(grid[Math.min(j + 1, NV)][i].p, grid[Math.max(j - 1, 0)][i].p);
                const n = [pv[1] * pu[2] - pv[2] * pu[1], pv[2] * pu[0] - pv[0] * pu[2], pv[0] * pu[1] - pv[1] * pu[0]], nl = Math.hypot(...n) || 1, e = sub(E, p), el = Math.hypot(...e);
                sr.push((n[0] * e[0] + n[1] * e[1] + n[2] * e[2]) / nl / el);
                lr.push((n[0] * Lt[0] + n[1] * Lt[1] + n[2] * Lt[2]) / nl / ll);
            }
            seen.push(sr); lit.push(lr);
        }
        g.save(); g.clip(sheet, 'nonzero');
        const shade = level(P2, (i, j) => (seen[j][i] > 0 ? lit[j][i] - 0.8 : 1));
        if (shade) { g.fillStyle = css(paperShade); g.fill(shade, 'nonzero'); }
        // the print, read by the customer: the shop's mark (a tape in a pink ring) and its name
        const pr = (x, y) => S(0.16 + y * 0.64, 0.18 + x * 0.64);       // x across, y down the print (towards the mouth)
        const ring = Array.from({ length: 21 }, (_, i) => { const t = (i / 20) * Math.PI * 2; return pr(0.5 + 0.13 * Math.cos(t), 0.36 + 0.21 * Math.sin(t)); });
        flat(g, ring, T.pink);
        flat(g, [pr(0.42, 0.27), pr(0.58, 0.27), pr(0.58, 0.45), pr(0.42, 0.45)], paper);
        for (const x of [0.465, 0.535]) blob(g, (u, v) => pr(u, v), x, 0.33, 0.022, 0.022, T.pink, 1, 8);
        textQ(g, 'レンタル', (u, v) => pr(u, v), 0.22, 0.62, 0.14, 0.13, { col: T.white, seed: 'vc/bag1' });
        textQ(g, 'ビデオ', (u, v) => pr(u, v), 0.28, 0.79, 0.15, 0.15, { col: T.navy, seed: 'vc/bag2' });
        // where the mouth held up turns its outside away from the camera we see its inside: plain,
        // darker, no print. (Over the tapes, a side turned away is hidden behind the top.)
        const inner = level(P2, (i, j) => (grid[j][i].hand ? seen[j][i] : 1));
        if (inner) { g.fillStyle = css(mix(paperShade, T.recess, 0.25)); g.fill(inner, 'nonzero'); }
        g.restore();
        // its outline a dark brown (its shadow on the counter is about its own tone: the line keeps it apart); the paper's cut edge along the mouth catches the tubes; the bottom fold is a soft crease
        P.stroke(g, [...out, out[0]], 1.7, edge, { seed: 'vc/bage', alpha: 0.95 });
        P.stroke(g, grid.map((row) => c.pt(row[NU].p)), 1.4, mix(paper, T.paper, 0.6), { seed: 'vc/bagm', alpha: 0.9 });
        P.stroke(g, grid.map((row) => c.pt(row[0].p)), 1.2, paperShade, { seed: 'vc/bagz', alpha: 0.7 });
    }

    // ------------------------------------------------------------------ the door (the fourth view)
    // The glazed front on the avenue seen from inside: the glass door (one leaf, hinged on the
    // side wall's side, screen left, opening OUT to −z), the pier with the returns slot and the
    // calendar, a sliver of the window on the right, the end pier on the left. The avenue's plan
    // has the same front from outside (sets/avenue.js, DRESS.video): avenue x = 6.2 + z,
    // avenue z = 10.0 − x here. Whatever is stuck on the glass for the street reads mirrored
    // from in here, or shows its back.
    //   the front: its outer face at z −2.6; the wall's inner face at −2.46; the aluminium frames
    //     z −2.6…−2.53, the fixed glass at −2.565. Openings: the door x 0.95…2.05 (frame jambs
    //     0.045 wide inside it), up to 2.5 with a transom bar at 2.1…2.145 and fixed glass over
    //     it; the window x −2.1…0.35 from 0.7 to 2.5; the pier between them x 0.35…0.95; the end
    //     pier x 2.05…2.4 to the side wall (only its first 15 cm are in the view)
    //   the leaf: 1.006 wide × 2.084 high (y 0.012…2.096), 4 cm thick, its outer face's hinge
    //     edge [x 2.003, z −2.595] the axis it turns about; stiles 5.5 cm, top rail 7, bottom
    //     rail 16. Shut, its inner face is at z −2.555 and its latch edge at x 0.997
    //   on its inner face: the bar handle on the latch stile (x 1.025, y 0.85…1.25, 6.5 cm off it),
    //     the bell's spring bracket on the top rail (its plate at x 1.203, y 2.058; the spring
    //     curls 5.3 cm out, 6 cm towards the latch and 5 cm down to its tip at x 1.143; the bell
    //     hangs under the tip, its lip at y 1.92), the hanging sign on its
    //     hook (x 1.34…1.66, y 1.05…1.72: its back, «準備中»), the «押» sticker, finger marks;
    //     on its outer face the hours in white vinyl (mirrored from here) and a members' bill
    //     taped up facing out (its back, the print showing through)
    //   the closer: its body on the transom bar's inside at the hinge side (x 1.64…1.94), its arm
    //     (26 + 36 cm) from the spindle to a shoe on the leaf's top rail 0.55 from the hinge
    //   the bottom of the frame is about 0.85 m up at the wall: nothing that stands on the floor
    //     by the door (an umbrella stand) reaches into the view
    //   the cast: Riku pushes the bar with his right palm (VideoShop.door.handle(deg).grip)
    const FRONT = { z: -2.6, inner: -2.46, frame: -2.53, glass: -2.565 };
    const DOOR = {
        x0: 0.95, x1: 2.05, head: 2.5, fr: 0.045, transom: [2.1, 2.145],
        hinge: [2.003, -2.595],
        w: 1.006, y0: 0.012, y1: 2.096, th: 0.04, stile: 0.055, top: 0.07, foot: 0.16, glass: 0.02,
        handle: { u: 0.978, y0: 0.85, y1: 1.25, posts: [0.885, 1.215], off: 0.065, r: 0.016 },
        bell: { u: 0.86, plate: 0.8, y: 2.058, out: 0.053, drop: 0.05, R: 0.051, h: 0.085 },
        sign: { u: 0.503, hook: 1.86, string: 0.14, w: 0.32, h: 0.67 },
        closer: { x0: 1.64, x1: 1.94, y0: 2.105, y1: 2.165, z0: -2.53, z1: -2.475, spindle: [1.69, 2.09, -2.49], shoe: { u: 0.55, y: 2.07 }, arms: [0.26, 0.36] },
    };
    const DOORWIN = { x0: -2.1, x1: 0.35, sill: 0.7, head: 2.5, fr: 0.045 }, PIER = [0.35, 0.95], ENDPIER = [2.05, 2.4];
    // the room's tubes run front to back over x 1.4, 0, −1.4 (the avenue's plan has them at a 1.0, 2.4, 3.8): what the glass reflects
    const TUBES = [1.4, 0, -1.4].flatMap((x) => [[-2.1, -0.9], [-0.6, 0.6], [0.9, 2.1], [2.4, 3.6]].map(([z0, z1]) => [[x, 2.44, z0], [x, 2.44, z1]]));

    /** The leaf opened by deg: P(u, y, w) is the place u metres from the hinge along it, y up, w metres in from its outer face; d runs along it, n out of its inner face. */
    function leafOf(deg) {
        const th = (deg * Math.PI) / 180, d = [-Math.cos(th), 0, -Math.sin(th)], n = [-Math.sin(th), 0, Math.cos(th)], [hx, hz] = DOOR.hinge;
        return { deg, th, d, n, P: (u, y, w = DOOR.th) => [hx + u * d[0] + w * n[0], y, hz + u * d[2] + w * n[2]] };
    }
    const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const norm3 = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const norm2 = (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
    const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

    // A pendulum hung on the leaf r metres from its hinge, swung by the leaf's turning: in the
    // leaf's own frame it feels r·θ'' out of the inner face (b, towards the room) and r·θ'²
    // along the leaf away from the hinge (a), plus a share k of the first (a spring bracket is
    // never quite planar). Integrated with fixed steps from t0 to t on every call, so a frame
    // depends on nothing but its time. b is stopped by the glass (bmin) or the plate (bmax).
    // With a clapper (clap: its free angle inside the bell, rad), the clapper is a second,
    // freer pendulum in the same forces: each time it reaches the bell's wall it rings (ring:
    // a peak held and fading over tau; hits: [time, 'clap' | 'glass', strength] for the sound).
    function swing(degAt, t0, t, o) {
        const dt = 1 / 600, R = Math.PI / 180, n = Math.max(0, Math.min(60 * 600, Math.round((t - t0) / dt)));
        let a = 0, va = 0, b = 0, vb = 0, ca = 0, vca = 0, cb = 0, vcb = 0, e = 0;
        const hits = [];
        for (let i = 0; i < n; i++) {
            const s = t0 + i * dt, th0 = degAt(s - dt) * R, th1 = degAt(s) * R, th2 = degAt(s + dt) * R;
            const w = (th2 - th0) / (2 * dt), al = (th2 - 2 * th1 + th0) / (dt * dt), fn = o.r * al, fd = o.r * w * w;
            vb += (-o.wb * o.wb * Math.sin(b) - 2 * o.z * o.wb * vb + (o.gb * fn * Math.cos(b)) / o.L) * dt;
            va += (-o.wa * o.wa * Math.sin(a) - 2 * o.z * o.wa * va + (o.ga * (fd + o.k * fn) * Math.cos(a)) / o.L) * dt;
            b += vb * dt;
            a += va * dt;
            if (b < o.bmin) { b = o.bmin; if (vb < 0) { if (o.knock) { e = Math.max(e, clamp(-vb * o.ke * 0.6)); hits.push([s, 'glass', -vb]); } vb = -vb * o.rest; } }
            if (b > o.bmax) { b = o.bmax; if (vb > 0) vb = -vb * o.rest; }
            if (Math.abs(a) > o.amax) { a = Math.sign(a) * o.amax; va = -va * o.rest; }
            if (o.clap) {
                vcb += (-o.wc * o.wc * Math.sin(cb) - 0.6 * vcb + (o.gb * fn * Math.cos(cb)) / o.Lc) * dt;
                vca += (-o.wc * o.wc * Math.sin(ca) - 0.6 * vca + (o.ga * (fd + o.k * fn) * Math.cos(ca)) / o.Lc) * dt;
                cb += vcb * dt;
                ca += vca * dt;
                const ra = ca - a, rb = cb - b, dd = Math.hypot(ra, rb);
                if (dd > o.clap) {
                    const ua = ra / dd, ub = rb / dd, vr = (vca - va) * ua + (vcb - vb) * ub;
                    ca = a + ua * o.clap;
                    cb = b + ub * o.clap;
                    if (vr > 0) { vca -= 1.45 * vr * ua; vcb -= 1.45 * vr * ub; e = Math.max(e, clamp(vr * o.ke)); if (vr > 0.4) hits.push([s, 'clap', vr]); }
                }
            }
            e *= Math.exp(-dt / o.tau);
        }
        return { a, b, ca: ca - a, cb: cb - b, ring: e, hits };
    }
    // the bell: 0.86 from the hinge, its weight 6 cm under the spring's tip, about 3 swings a second
    const BELLSW = { r: 0.86, L: 0.06, Lc: 0.045, wa: 17, wb: 20, wc: 14.8, z: 0.07, ga: 0.2, gb: 0.2, k: 0.4, bmin: -0.36, bmax: 1.1, amax: 0.9, rest: 0.4, clap: 0.28, ke: 0.12, tau: 0.22, knock: true };
    // the hanging sign: on its strings, against the glass (it can only lift off it), a slow swing
    const SIGNSW = { r: 0.5, L: 0.455, wa: 4.6, wb: 4.8, z: 0.12, ga: 0.15, gb: 0.15, k: 0.2, bmin: 0, bmax: 0.6, amax: 0.4, rest: 0.25, ke: 0.3, tau: 0.2 };
    const bellSwing = (degAt, t0, t) => swing(degAt, t0, t, BELLSW);
    const signSwing = (degAt, t0, t) => swing(degAt, t0, t, SIGNSW);

    // How a paint on the leaf looks as it turns out of the room's tubes into the avenue's warm
    // evening light (lk 0 shut … 1 open), dk darker
    // The front is lit only obliquely by the room's tubes (over the middle of the room, behind the
    // camera): its paints are the room's paints times OBL, and falls off from there towards the
    // corner, the floor and the ceiling. AL is the frames' aluminium as it looks in this light:
    // mid-grey, darker under the bar and on the jambs' returns (it is not multiplied again).
    const OBL = [0.92, 0.895, 0.86];
    const roomLit = (col) => { const c0 = P.C(col); return [c0[0] * OBL[0], c0[1] * OBL[1], c0[2] * OBL[2]]; };
    const AL = Object.fromEntries(Object.entries({ base: '#8e928b', light: '#bfc2bb', shade: '#6c716a', dark: '#4a4e49', deep: '#2f322f' }).map(([k, v]) => [k, pc(v)]));
    const doorLit = (col, lk, dk = 0) => { const c0 = P.C(col); return tone(mix(c0, [c0[0] * 0.98, c0[1] * 0.89, c0[2] * 0.77], 0.45 * lk), dk - 0.035 * lk); };

    // A stand-in for the avenue through the glass while sets/avenue.js has no 'out' view: the far
    // side of the avenue at evening, 9.45 m away (a grocer, the bookshop, a café under their
    // fascias, lit), the upper floors, a column with its pair of lamps, a banner, the paving.
    function paintOutside(g) {
        const c = cam('door'), A = (X, y, Z) => c.pt([10 - Z, y, X - 6.2]), XF = -3.6;
        const AQ = (z0, z1, y0, y1, X = XF) => quad(A(X, y1, z0), A(X, y1, z1), A(X, y0, z1), A(X, y0, z0));
        const warm = pc('#f3cfa8'), lamp = pc('#fff0cf'), inside = pc('#ffe3b0'), deep = pc('#e6b98a');
        P.grade(g, rect(-20, -20, W + 20, H + 20), [0, 0], [0, H], [pc('#d9c3ae'), pc('#e8cdb2'), warm], { seed: 'vd/out/air', drift: 0.02 });
        const shops = [
            { z0: 2.0, z1: 6.6, wall: pc('#e6cfb0'), fb: T.cream, ff: T.teal, name: 'ヤサイ クダモノ' },
            { z0: 6.6, z1: 10.8, wall: pc('#e0d2c6'), fb: T.white, ff: T.navy, name: '本 ザッシ' },
            { z0: 10.8, z1: 15.2, wall: pc('#c4a08e'), fb: T.navy, ff: T.cream, name: 'コーヒー' },
        ];
        for (const s of shops) {
            const up = AQ(s.z0, s.z1, 3.4, 6.4);
            P.area(g, qr(up, 0, 0, 1, 1), s.wall, { seed: 'vd/out/up' + s.z0, drift: 0.025 });
            for (const u of [0.18, 0.6]) {
                const wq = quad(up(u, 0.25), up(u + 0.24, 0.25), up(u + 0.24, 0.62), up(u, 0.62));
                flat(g, qr(wq, -0.04, -0.04, 1.04, 1.04), tone(s.wall, -0.12));
                flat(g, qr(wq, 0, 0, 1, 1), u < 0.3 ? inside : pc('#8f9aa6'));
                if (u < 0.3) flat(g, qr(wq, 0, 0, 0.3, 1), T.rose, 0.55);
                P.rule(g, wq(0.5, 0), wq(0.5, 1), tone(s.wall, -0.2), 2, { seed: s.z0 * 10 + u, dry: 0 });
            }
            const fq = AQ(s.z0 + 0.05, s.z1 - 0.05, 2.7, 3.35);
            P.area(g, qr(fq, 0, 0, 1, 1), s.fb, { seed: 'vd/out/fa' + s.z0, flat: true, wob: 0.4 });
            titleOn(g, fq, s.name, 0.15, 0.85, s.ff, 'vd/out/n' + s.z0, 0.12, 0.88);
            const sh = AQ(s.z0 + 0.1, s.z1 - 0.1, 0, 2.7);
            P.grade(g, qr(sh, 0, 0, 1, 1), sh(0.5, 0), sh(0.5, 1), [inside, inside, deep], { seed: 'vd/out/in' + s.z0, drift: 0.02 });
            const r = P.rng('vd/out/goods' + s.z0);
            for (let row = 0; row < 4; row++) for (let i = 0; i < 26; i++) {
                const u = 0.04 + i * 0.036 + r() * 0.01, v = 0.3 + row * 0.15;
                flat(g, qr(sh, u, v, u + 0.026, v + 0.1), [T.red, T.yellow, T.blue, T.teal, T.paper, T.rose, T.navy][Math.floor(r() * 7)], 0.9);
            }
            for (let row = 0; row < 5; row++) P.rule(g, sh(0.02, 0.25 + row * 0.15), sh(0.98, 0.25 + row * 0.15), T.lamDark, 2, { seed: s.z0 + row, alpha: 0.7, dry: 0 });
        }
        // the column and its lamps, the banner over the middle of the avenue
        for (const Z of [7.5, 12]) {
            const a = A(-3.48, 0, Z), b = A(-3.48, 6.2, Z);
            P.rule(g, a, b, pc('#8aa39b'), 9, { seed: Z, dry: 0, taper: false });
            for (const dz of [-0.28, 0.28]) { const p = A(-3.2, 3.55, Z + dz); P.glow(g, p[0], p[1], 60, 60, lamp, 0.55, 'screen'); flat(g, P.oval(p[0], p[1], 15, 15, 14), lamp); }
            P.rule(g, A(-3.48, 3.7, Z - 0.3), A(-3.48, 3.7, Z + 0.3), pc('#8aa39b'), 3, { dry: 0 });
        }
        const bq = quad(A(0, 4.6, 7.25), A(0, 4.6, 7.75), A(0, 3.0, 7.75), A(0, 3.0, 7.25));
        P.area(g, qr(bq, 0, 0, 1, 1), T.cream, { seed: 'vd/out/ban', flat: true, wob: 0.5 });
        flat(g, qr(bq, 0, 0, 1, 0.08), T.rose);
        textQ(g, 'カモメ', bq, 0.2, 0.14, 0.6, 0.24, { vertical: true, col: T.plum, seed: 'vd/out/ban' });
        // the paving, from the far fronts to the bottom of the frame
        const pv = [A(XF, 0, -20), A(XF, 0, 40), A(0, 0, 40), A(0, 0, -20)];
        P.grade(g, pv, A(XF, 0, 8), A(0, 0, 8), [pc('#cdb5a2'), pc('#c2a896')], { seed: 'vd/out/pave', drift: 0.02 });
        for (let X = XF + 0.3; X < 0; X += 0.3) P.rule(g, A(X, 0, -10), A(X, 0, 30), pc('#a8968c'), 1.4, { seed: X * 7, alpha: 0.5, dry: 0.2 });
        P.glow(g, 720, 1000, 900, 90, lamp, 0.25, 'screen');
    }

    // The room's side of the front: the wall's inner face, the reveals, the aluminium frames, what
    // hangs on the piers, cut through where the glass and the door's opening are; then the fixed
    // glass's sheen and reflections, and what stands in front of the openings (the closer's body).
    function paintDoor(g) {
        const c = cam('door'), pt = c.pt, zi = FRONT.inner, zf = FRONT.frame, zo = FRONT.z, D = DOOR;
        const F = (xl, xr, y0, y1, z) => [pt([xl, y1, z]), pt([xr, y1, z]), pt([xr, y0, z]), pt([xl, y0, z])];   // facing the room: xl the screen-left end (the larger x)
        const qf = (xl, xr, y0, y1, z) => { const f = F(xl, xr, y0, y1, z); return quad(f[0], f[1], f[2], f[3]); };
        const Xq = (x, y0, y1, za, zb) => [pt([x, y1, za]), pt([x, y1, zb]), pt([x, y0, zb]), pt([x, y0, za])];
        const shade = (pts, a = 0.3, dx = 3, dy = 4, blur = 2.5) => P.shadow(g, pts.map(([x, y]) => [x + dx, y + dy]), T.shade, a, blur);

        // the wall's inner face, as paint: the room's wall colour laid unevenly (the light comes later)
        P.grade(g, rect(-20, -20, W + 20, H + 20), [0, 0], [0, H], [tone(T.wall, 0.01), T.wall, tone(T.wall, -0.012), T.wallLow], { seed: 'vd/wall', drift: 0.03 });
        // the boards' seams (3 × 6 shaku boards: one level at 1.82, one upright at x 0.43 by the window's corner), filled and painted over
        // (the board over 1.82 took the paint a shade warmer, the one by the window a shade darker)
        P.veil(g, [pt([0.36, 2.6, zi]), pt([0.95, 2.6, zi]), pt([0.95, 1.82, zi]), pt([0.36, 1.82, zi])], pt([0.6, 2.4, zi]), pt([0.6, 1.82, zi]), T.peach, 0.12, 0.05);
        P.veil(g, [pt([0.43, 2.6, zi]), pt([0.2, 2.6, zi]), pt([0.2, 0.5, zi]), pt([0.43, 0.5, zi])], pt([0.43, 1.4, zi]), pt([0.2, 1.4, zi]), T.wallShade, 0.22, 0.3);
        for (const [a, b] of [[[0.36, 1.82], [0.95, 1.82]], [[2.05, 1.82], [2.45, 1.82]], [[0.43, 0.7], [0.43, 2.5]]]) {
            const A = pt([a[0], a[1], zi]), B = pt([b[0], b[1], zi]), lv = a[1] === b[1];
            P.rule(g, A, B, T.shade, 1.6, { seed: a[0] * 31 + a[1], dry: 0.3, alpha: 0.5 });
            P.rule(g, lv ? [A[0], A[1] + 2] : [A[0] + 2, A[1]], lv ? [B[0], B[1] + 2] : [B[0] + 2, B[1]], T.paper, 1.5, { seed: a[0] * 37 + a[1], dry: 0.45, alpha: 0.55 });
            for (let k = 0.1; k < 1; k += 0.3 / Math.hypot(b[0] - a[0], b[1] - a[1])) { const p = pt([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, zi]); flat(g, P.oval(p[0] + (lv ? 0 : 5), p[1] + (lv ? 5 : 0), 1.8, 1.6, 6), T.shade, 0.35); }   // the nails under the filler
        }
        // scuffs: where hands push off beside the door, a bag rubs by the returns box, the extinguisher was knocked
        for (const [x, y, rx, ry, a, rot] of [[0.915, 1.05, 0.05, 0.11, 0.2, 0.1], [0.89, 1.48, 0.035, 0.05, 0.14, -0.3], [0.62, 0.9, 0.16, 0.05, 0.16, 0.05], [2.1, 1.18, 0.04, 0.06, 0.18, 0.4], [0.4, 1.2, 0.03, 0.18, 0.12, 0]]) {
            // a scuff is a few dragged greys, not a stain: short strokes along its rub, overlapping
            const p = pt([x, y, zi]), s = c.scaleAt([x, y, zi]), r = P.rng('vd/scuff' + x + y), ux = Math.cos(rot), uy = Math.sin(rot);
            for (let i = 0; i < 7; i++) {
                const ox = (r() - 0.5) * 2 * rx * s, oy = (r() - 0.5) * 2 * ry * s, len = (0.3 + 0.5 * r()) * Math.max(rx, ry) * s;
                const a0 = [p[0] + ox - (ux * len) / 2, p[1] + oy - (uy * len) / 2], a1 = [p[0] + ox + (ux * len) / 2, p[1] + oy + (uy * len) / 2];
                P.stroke(g, rx > ry ? [a0, a1] : [[a0[0], p[1] + oy - len / 2], [a1[0], p[1] + oy + len / 2]], 2 + 3 * r(), mix(T.wallShade, T.shade, 0.4), { alpha: a * (0.6 + 0.6 * r()), t0: 0.3, t1: 0.2, seed: 'scuff' + i + x });
            }
        }
        for (let i = 0; i < 9; i++) { const x = 0.86 + 0.08 * h1(641, i), y = 0.95 + 0.6 * h1(642, i), p = pt([x, y, zi]); P.rule(g, p, [p[0] + 3 + 6 * h1(643, i), p[1] - 1 + 3 * h1(644, i)], T.shade, 1.1, { seed: 650 + i, alpha: 0.45, dry: 0.4 }); }   // grey marks of fingernails and keys

        // ---- the pier between the door and the window
        // a shop calendar from the avenue's rice dealer: August, a picture of the bay, the days
        {
            const q = qf(0.775, 0.485, 1.6, 2.12, zi - 0.002), m = (u, v) => q(u, v);
            shade(qr(q, 0, 0, 1, 1), 0.28, 4, 6, 3);
            P.area(g, qr(q, 0, 0, 1, 1), T.paper, { seed: 'vd/cal', drift: 0.012, wob: 0.3 });
            const pic = quad(q(0.05, 0.04), q(0.95, 0.04), q(0.95, 0.47), q(0.05, 0.47));
            P.grade(g, qr(pic, 0, 0, 1, 0.62), pic(0.5, 0), pic(0.5, 0.62), [T.sky, pc('#c9d7d8'), T.peach], { seed: 'vd/cal/sky', drift: 0.02, wob: 0.2 });
            blob(g, pic, 0.72, 0.42, 0.09, 0.09, T.yellow);
            flat(g, [pic(0, 0.55), pic(0.18, 0.47), pic(0.3, 0.52), pic(0.42, 0.5), pic(0.42, 0.62), pic(0, 0.62)], T.roofShade);
            flat(g, qr(pic, 0, 0.6, 1, 1), T.blue);
            for (let k = 0; k < 5; k++) P.rule(g, pic(0.08 + 0.17 * k, 0.7 + 0.06 * (k % 3)), pic(0.18 + 0.17 * k, 0.7 + 0.06 * (k % 3)), T.paper, 1.3, { seed: 700 + k, alpha: 0.7, dry: 0.2 });
            flat(g, [pic(0.56, 0.6), pic(0.6, 0.35), pic(0.64, 0.6)], T.paper);   // a lighthouse on the point
            flat(g, qr(pic, 0.575, 0.42, 0.625, 0.47), T.red);
            mark(g, 'gull', ...pic(0.3, 0.2), 7, T.navy);
            mark(g, 'gull', ...pic(0.4, 0.28), 4.5, T.navy);
            textQ(g, '8', q, 0.08, 0.5, 0.13, 0.11, { col: T.red, seed: 'vd/cal8', wk: 0.17 });
            textQ(g, '月', q, 0.21, 0.54, 0.08, 0.07, { col: T.navy, seed: 'vd/calm', wk: 0.12 });
            textQ(g, '1995', q, 0.62, 0.53, 0.07, 0.05, { col: T.navy, seed: 'vd/caly', wk: 0.12 });
            for (let row = 0; row < 5; row++) for (let col = 0; col < 7; col++) {
                const day = row * 7 + col - 1;
                if (day < 1 || day > 31) continue;
                const u = 0.07 + col * 0.125, v = 0.64 + row * 0.064, s = String(day), cu = 0.042;
                textQ(g, s, q, u + (s.length === 1 ? cu / 2 : 0), v, cu, 0.038, { col: col === 0 ? T.red : col === 6 ? T.blue : T.ink, seed: 'vd/d' + day, wk: 0.14, gap: 0 });
            }
            flat(g, qr(q, 0, 0.955, 1, 1), T.red);
            textQ(g, 'ヤマダ コメテン', q, 0.24, 0.958, 0.065, 0.034, { col: T.cream, seed: 'vd/calname', wk: 0.13 });
            // the nail and the curl of the last page
            const nl = q(0.5, -0.01);
            flat(g, P.oval(nl[0], nl[1], 3.2, 3.2, 8), T.aluDark);
            flat(g, [q(0.84, 1), q(1, 1), q(1, 0.9)], T.cream);
            P.rule(g, q(0.84, 1), q(1, 0.9), T.wallShade, 1.2, { dry: 0, alpha: 0.8 });
            P.rule(g, q(0, 0.003), q(1, 0.003), T.paper, 1.2, { alpha: 0.8, dry: 0.2 });
        }
        // the light switches by the door: a wide plate, two rockers, the names under them in pen
        {
            // (ivory plastic, whiter than the wall and yellowed at its edge, the rockers set in a recess)
            const q = qf(0.935, 0.865, 1.24, 1.375, zi - 0.004), plate = qr(q, 0, 0, 1, 1);
            shade(plate, 0.4, 2, 4, 1.5);
            flat(g, plate.map(([x, y]) => [x + 1.2, y + 1.6]), T.wallShade);   // its thickness, under and beside it
            P.area(g, plate, T.white, { seed: 'vd/sw', flat: true, wob: 0.15 });
            P.stroke(g, plate.concat([plate[0]]), 1.1, tone(T.cream, -0.1), { alpha: 0.8, t0: 1, t1: 1 });
            flat(g, qr(q, 0.16, 0.1, 0.84, 0.9), tone(T.cream, -0.08));   // the recess
            for (const [v0, v1, on] of [[0.14, 0.47, 1], [0.53, 0.86, 0]]) {
                flat(g, qr(q, 0.2, v0, 0.8, v1), T.paper);
                flat(g, qr(q, 0.2, on ? v0 : (v0 + v1) / 2, 0.8, on ? (v0 + v1) / 2 : v1), tone(T.cream, -0.04));   // the half pressed in
                P.rule(g, q(0.2, (v0 + v1) / 2), q(0.8, (v0 + v1) / 2), T.wallShade, 0.9, { dry: 0, alpha: 0.7, wob: 0 });
                P.rule(g, q(0.2, v1), q(0.8, v1), T.wallShade, 1.2, { dry: 0, alpha: 0.9, wob: 0 });
                const led = q(0.5, on ? v0 + 0.06 : v1 - 0.06); flat(g, P.oval(led[0], led[1], 1.4, 1.4, 6), on ? T.yellow : tone(T.cream, -0.15));   // the pilot window
            }
            P.rule(g, q(0, 0.01), q(1, 0.01), T.paper, 1, { alpha: 0.8, dry: 0.2 });
            textQ(g, 'カンバン', q, 1.12, 0.16, 0.2, 0.15, { col: T.navy, seed: 'vd/sw1', wk: 0.12, vertical: true, alpha: 0.75 });
        }
        // the returns slot from inside: a steel hood over it, lettered, and a note pointing at it
        {
            const x0 = 0.815, x1 = 0.445, y0 = 0.93, y1 = 1.27, zt = zi + 0.13;
            const front = F(x0, x1, y0, y1 - 0.06, zt), top = [pt([x0, y1, zi]), pt([x1, y1, zi]), pt([x1, y1 - 0.06, zt]), pt([x0, y1 - 0.06, zt])];
            const side = [pt([x0, y1, zi]), pt([x0, y1 - 0.06, zt]), pt([x0, y0, zt]), pt([x0, y0, zi])];   // its end towards the door, which the camera sees
            shade(F(x0, x1, y0, y1, zi), 0.28, 8, 16, 5);
            flat(g, side, tone(T.aluShade, -0.03));
            P.area(g, top, T.aluLight, { seed: 'vd/hoodt', flat: true, wob: 0.2 });
            P.area(g, front, tone(T.alu, -0.02), { seed: 'vd/hoodf', drift: 0.02, wob: 0.2 });
            const fq = quad(front[0], front[1], front[2], front[3]);
            P.rule(g, front[0], front[1], T.aluLight, 1.6, { dry: 0.1 });
            P.rule(g, front[3], front[2], T.aluDark, 1.5, { dry: 0.05 });
            for (const u of [0.04, 0.96]) for (const v of [0.12, 0.88]) { const p = fq(u, v); flat(g, P.oval(p[0], p[1], 2.4, 2.4, 8), T.aluDark); }
            flat(g, qr(fq, 0.16, 0.2, 0.84, 0.62), T.navy);
            textQ(g, 'ヘンキャク', fq, 0.22, 0.28, 0.115, 0.26, { col: T.cream, seed: 'vd/hood', wk: 0.13 });
            // the staff's flap at its foot (the tapes are taken out here): its hinge seam, the pull, the lock
            P.rule(g, fq(0.03, 0.7), fq(0.97, 0.7), T.aluDark, 1.3, { dry: 0.05, alpha: 0.85 });
            P.rule(g, fq(0.03, 0.725), fq(0.97, 0.725), T.aluLight, 1.1, { dry: 0.2, alpha: 0.8 });
            {
                const pl = qr(fq, 0.4, 0.8, 0.6, 0.88);
                flat(g, pl.map(([x, y]) => [x + 2, y + 3]), T.shade, 0.3);
                flat(g, pl, T.aluShade);
                P.rule(g, pl[0], pl[1], T.aluLight, 1.2, { dry: 0, wob: 0 });
                P.rule(g, pl[3], pl[2], T.aluDark, 1.2, { dry: 0, wob: 0 });
                const k = fq(0.86, 0.84);
                flat(g, P.oval(k[0], k[1], 5, 5, 12), T.aluDark);
                flat(g, P.oval(k[0] - 0.6, k[1] - 0.6, 3.8, 3.8, 12), T.aluLight);
                P.rule(g, [k[0], k[1] - 2.4], [k[0], k[1] + 2.4], T.aluDark, 1.2, { dry: 0, wob: 0 });
            }
            const nq = qf(0.74, 0.52, 1.3, 1.44, zi - 0.002);
            shade(qr(nq, 0, 0, 1, 1), 0.25, 2, 3, 1.5);
            P.area(g, qr(nq, 0, 0, 1, 1), T.paper, { seed: 'vd/note', flat: true, wob: 0.3 });
            textQ(g, 'ヘンキャク ハ', nq, 0.08, 0.12, 0.13, 0.32, { col: T.navy, seed: 'vd/note1', wk: 0.12 });
            textQ(g, 'コチラ', nq, 0.22, 0.56, 0.13, 0.32, { col: T.red, seed: 'vd/note2', wk: 0.13 });
            textQ(g, '↓', nq, 0.7, 0.5, 0.13, 0.42, { col: T.red, seed: 'vd/note3', wk: 0.16 });
            for (const [u, v] of [[0.04, 0.04], [0.96, 0.04]]) { const p = nq(u, v); P.dab(g, p[0], p[1], 12, 6, u < 0.5 ? 0.5 : -0.5, T.cream, { alpha: 0.85 }); }
        }
        // the shutter pole leaning in the corner by the window, its hook on top
        {
            const a = [0.425, 0, -2.3], b = [0.372, 1.94, zi - 0.02], s = c.seg(a, b);
            P.rule(g, [s[0][0] + 5, s[0][1]], [s[1][0] + 4, s[1][1] + 6], T.shade, 9, { alpha: 0.25, dry: 0, taper: false });
            P.rule(g, s[0], s[1], T.brown, 12, { seed: 'pole', dry: 0, taper: false });
            P.rule(g, [s[0][0] - 3, s[0][1]], [s[1][0] - 3, s[1][1]], tone(T.brown, 0.15), 2.4, { seed: 'pole2', dry: 0.3, alpha: 0.9 });
            const h0 = pt([0.37, 1.95, zi - 0.02]), hk = [pt([0.37, 2.06, zi - 0.02]), pt([0.36, 2.1, zi - 0.03]), pt([0.335, 2.08, zi - 0.04]), pt([0.34, 2.04, zi - 0.04])];
            P.stroke(g, [h0, ...hk], 4.5, T.aluDark, { t0: 1, t1: 0.7 });
            P.stroke(g, [h0, hk[0], hk[1]], 1.4, T.aluLight, { alpha: 0.8, t0: 0.6, t1: 0.4 });
        }

        // ---- the end pier: the fire extinguisher and its red plate
        {
            const q = qf(2.18, 2.075, 1.26, 1.5, zi - 0.003);
            shade(qr(q, 0, 0, 1, 1), 0.3, 3, 4, 2);
            P.area(g, qr(q, 0, 0, 1, 1), T.red, { seed: 'vd/fire', flat: true, wob: 0.2 });
            textQ(g, '消火器', q, 0.2, 0.1, 0.6, 0.27, { vertical: true, col: T.paper, seed: 'vd/fire1', wk: 0.12 });
            const cx = 2.125, cz = zi + 0.085, r = 0.078, ring = (y, rr = r) => Array.from({ length: 24 }, (_, i) => pt([cx + rr * Math.cos((i / 24) * Math.PI * 2), y, cz + rr * Math.sin((i / 24) * Math.PI * 2)]));
            const side = (y0, y1, rr = r) => { const A = ring(y0, rr), B = ring(y1, rr); return P.hull(A.concat(B)); };
            shade(side(0.4, 1.03), 0.3, 10, 6, 6);
            flat(g, side(0.4, 1.03), T.red);
            const lab = side(0.66, 0.92, r + 0.001);
            g.save(); P.path(g, side(0.4, 1.03)); g.clip();
            flat(g, lab, T.paper);
            P.veil(g, side(0.4, 1.05), pt([cx - r, 0.8, cz]), pt([cx + r, 0.8, cz]), T.shade, 0.05, 0.5);   // the room's tubes are to its right
            textQ(g, '消火器', quad(pt([cx + 0.035, 0.9, cz + r]), pt([cx - 0.03, 0.9, cz + r]), pt([cx - 0.03, 0.68, cz + r]), pt([cx + 0.035, 0.68, cz + r])), 0.15, 0.03, 0.7, 0.3, { vertical: true, col: T.red, seed: 'vd/fire2', wk: 0.13 });
            P.rule(g, pt([cx - r * 0.45, 0.45, cz + r * 0.9]), pt([cx - r * 0.45, 1.0, cz + r * 0.9]), pc('#f08a7a'), 4, { dry: 0.2, alpha: 0.8 });
            g.restore();
            flat(g, ring(1.03, r * 0.98), tone(T.red, -0.1));
            // the valve: a collar on the neck, its brass-grey body, the gauge on its front
            flat(g, P.hull(ring(1.03, 0.034).concat(ring(1.045, 0.034))), T.aluDark);
            const head = P.hull(ring(1.045, 0.026).concat(ring(1.098, 0.022)));
            flat(g, head, T.aluShade);
            P.rule(g, pt([cx + 0.014, 1.05, cz + 0.02]), pt([cx + 0.012, 1.094, cz + 0.016]), T.aluLight, 2.4, { dry: 0.1 });
            P.rule(g, pt([cx - 0.02, 1.05, cz + 0.014]), pt([cx - 0.018, 1.094, cz + 0.012]), T.aluDark, 2, { dry: 0.1, alpha: 0.7 });
            // the carry handle and the lever over it: black flat bars from a pin at the valve's back, out towards the door
            const slab = (a, b, ta, tb, col) => flat(g, [[a[0], a[1] - ta / 2], [b[0], b[1] - tb / 2], [b[0], b[1] + tb / 2], [a[0], a[1] + ta / 2]], col);
            const sc = c.scaleAt([cx, 1.1, cz]);
            for (const [y0, y1, t] of [[1.078, 1.066, 0.017], [1.108, 1.126, 0.015]]) {
                const a = pt([cx + 0.012, y0, cz - 0.004]), b = pt([cx - 0.1, y1, cz - 0.004]);
                slab(a, b, t * sc + 2, t * sc * 0.8 + 2, T.aluDark);
                slab(a, b, t * sc, t * sc * 0.8, T.black);
                P.rule(g, [a[0], a[1] - t * sc * 0.3], [b[0], b[1] - t * sc * 0.25], tone(T.black, 0.25), 1.4, { dry: 0.2, alpha: 0.9 });
            }
            { const p = pt([cx + 0.012, 1.093, cz - 0.004]); flat(g, P.oval(p[0], p[1], 3.2, 3.2, 8), T.aluLight); }   // the hinge pin
            // the safety pin through both by the valve, its ring and its yellow tag
            const pa = pt([cx - 0.022, 1.13, cz]), pb = pt([cx - 0.022, 1.06, cz]);
            P.rule(g, pa, pb, T.aluLight, 2, { dry: 0, wob: 0 });
            const rc = [pb[0] - 2, pb[1] + 6], ringP = P.oval(rc[0], rc[1], 5, 5.5, 12);
            P.stroke(g, ringP.concat([ringP[0]]), 1.6, T.yellow, { t0: 1, t1: 1 });
            flat(g, [[rc[0] - 3, rc[1] + 5], [rc[0] + 6, rc[1] + 6], [rc[0] + 5, rc[1] + 16], [rc[0] - 4, rc[1] + 15]], T.yellow);
            // the gauge on the valve's front: its rim, face, green band and needle
            const gp = pt([cx + 0.002, 1.072, cz + 0.026]);
            flat(g, P.oval(gp[0], gp[1], 7.2, 7.2, 12), T.aluDark);
            flat(g, P.oval(gp[0], gp[1], 5.8, 5.8, 12), T.paper);
            P.stroke(g, Array.from({ length: 5 }, (_, i) => { const a = -2.3 + i * 0.22; return [gp[0] + Math.cos(a) * 4, gp[1] + Math.sin(a) * 4]; }), 1.5, T.teal, { t0: 1, t1: 1 });
            P.rule(g, gp, [gp[0] - 2, gp[1] - 3.4], T.red, 1.1, { dry: 0, wob: 0 });
            // the hose: out of the valve's door side, over the shoulder and down the cylinder's edge, in its clip
            const hose = [pt([cx - 0.02, 1.06, cz + 0.012]), pt([cx - 0.055, 1.045, cz + 0.02]), pt([cx - 0.074, 1.0, cz + 0.02]), pt([cx - 0.078, 0.9, cz + 0.022]), pt([cx - 0.076, 0.72, cz + 0.024])];
            P.stroke(g, hose, 0.014 * sc, T.black, { t0: 1, t1: 1 });
            P.stroke(g, hose.map(([x, y]) => [x - 0.003 * sc, y]), 1.3, T.aluShade, { alpha: 0.75, t0: 0.4, t1: 0.4 });
            { const k = pt([cx - 0.077, 0.86, cz + 0.022]); flat(g, rect(k[0] - 0.011 * sc, k[1] - 3, k[0] + 0.011 * sc, k[1] + 3), T.aluShade); P.rule(g, [k[0] - 0.011 * sc, k[1] - 3], [k[0] + 0.011 * sc, k[1] - 3], T.aluLight, 1, { dry: 0, wob: 0 }); }   // its clip
        }

        // ---- the light on the wall and on what hangs on it: the room's tubes reach it obliquely
        // (OBL), and less towards the ceiling, the floor, the corner on the left (the end pier goes
        // deep) and the window's corner on the right: the paint darker and warm-neutral
        g.save();
        g.globalCompositeOperation = 'multiply';
        g.fillStyle = css([255 * OBL[0], 255 * OBL[1], 255 * OBL[2]]);
        g.fillRect(-20, -20, W + 40, H + 40);
        g.restore();
        const dusk = pc('#5a4a40'), full = rect(-20, -20, W + 20, H + 20);
        P.veil(g, full, [0, -20], [0, 330], dusk, 0.26, 0, { op: 'multiply' });
        P.veil(g, full, [0, 760], [0, H + 20], dusk, 0, 0.26, { op: 'multiply' });
        P.veil(g, full, [-10, 0], [260, 0], dusk, 0.8, 0, { op: 'multiply', mid: 0.3, midAt: 0.3 });
        P.veil(g, full, [1150, 0], [W + 10, 0], dusk, 0, 0.26, { op: 'multiply' });
        P.veil(g, full, [-10, 0], [80, 0], pc('#2a2220'), 0.74, 0, { op: 'multiply' });   // the corner itself, just out of the frame

        // the reveals: the wall's thickness at the door's jambs, in the shade of the opening, warmed by the avenue at their outer edge
        for (const [x, z0] of [[D.x1, zi], [D.x0, zi]]) {
            const f = Xq(x, -0.5, D.head, z0, zf);
            P.area(g, f, roomLit(mix(T.wallShade, T.shade, 0.35)), { seed: 'vd/rev' + x, flat: true, wob: 0.2 });
            P.veil(g, f, pt([x, 1, z0]), pt([x, 1, zf]), pc('#d9a878'), 0, 0.32);
        }
        // the aluminium frames: the door's jambs (their faces to the room and their returns to the opening), the transom bar, the window's jamb
        const mem = (pts, k = 0, vert = true) => {
            flat(g, pts, tone(AL.base, k));
            if (vert) { P.rule(g, [pts[0][0] + 0.9, pts[0][1]], [pts[3][0] + 0.9, pts[3][1]], AL.light, 1.5, { dry: 0.1, over: 0 }); P.rule(g, [pts[1][0] - 0.9, pts[1][1]], [pts[2][0] - 0.9, pts[2][1]], AL.dark, 1.7, { dry: 0.05, over: 0 }); }
            else { P.rule(g, [pts[0][0], pts[0][1] + 0.9], [pts[1][0], pts[1][1] + 0.9], AL.light, 1.5, { dry: 0.1, over: 0 }); P.rule(g, [pts[3][0], pts[3][1] - 0.9], [pts[2][0], pts[2][1] - 0.9], AL.dark, 1.7, { dry: 0.05, over: 0 }); }
        };
        flat(g, Xq(D.x1 - D.fr, -0.5, D.head, zf, zo), mix(AL.dark, pc('#c79a70'), 0.22));   // the hinge jamb's return, a little of the avenue's warmth on it
        P.rule(g, pt([D.x1 - D.fr, 1.2, zo]), pt([D.x1 - D.fr, D.transom[0], zo]), AL.deep, 1.3, { dry: 0, alpha: 0.8 });
        mem(F(D.x1, D.x1 - D.fr, -0.5, D.head, zf), -0.06);
        flat(g, Xq(D.x0 + D.fr, -0.5, D.head, zf, zo), mix(AL.shade, pc('#c79a70'), 0.18));
        mem(F(D.x0 + D.fr, D.x0, -0.5, D.head, zf), -0.02);
        flat(g, [pt([D.x1 - D.fr, D.transom[0], zf]), pt([D.x0 + D.fr, D.transom[0], zf]), pt([D.x0 + D.fr, D.transom[0], zo]), pt([D.x1 - D.fr, D.transom[0], zo])], AL.deep);   // the bar's underside
        mem(F(D.x1 - D.fr, D.x0 + D.fr, D.transom[0], D.transom[1], zf), -0.02, false);
        mem(F(DOORWIN.x1, DOORWIN.x1 - DOORWIN.fr, DOORWIN.sill - 0.5, DOORWIN.head, zf), -0.04);
        P.veil(g, F(D.x1 + 0.05, D.x1 - D.fr, -0.5, D.head, zf), pt([D.x1 + 0.05, 1, zf]), pt([D.x1 - D.fr, 1, zf]), dusk, 0.3, 0, { op: 'multiply' });   // the hinge jamb, by the deep corner

        P.mottle(g, 'videoshop/door', { amp: 13 });

        // ---- cut through: the transom's glass, the door's opening, the window's glass
        const transom = [pt([D.x1 - D.fr, D.head - D.fr, FRONT.glass]), pt([D.x0 + D.fr, D.head - D.fr, FRONT.glass]), pt([D.x0 + D.fr, D.transom[1], FRONT.glass]), pt([D.x1 - D.fr, D.transom[1], FRONT.glass])];
        const opening = [pt([D.x1 - D.fr, D.transom[0], zo]), pt([D.x0 + D.fr, D.transom[0], zo]), pt([D.x0 + D.fr, -0.5, zo]), pt([D.x1 - D.fr, -0.5, zo])];
        const win = [pt([DOORWIN.x1 - DOORWIN.fr, DOORWIN.head, FRONT.glass]), pt([DOORWIN.x0, DOORWIN.head, FRONT.glass]), pt([DOORWIN.x0, DOORWIN.sill, FRONT.glass]), pt([DOORWIN.x1 - DOORWIN.fr, DOORWIN.sill, FRONT.glass])];
        // (the window's glass lies behind the pier's corner: cut only what is beyond it)
        const corner = pt([PIER[0], 1, zi])[0];
        const winCut = win.map(([x, y]) => [Math.max(x, corner), y]);
        g.save();
        g.globalCompositeOperation = 'destination-out';
        for (const p of [transom, opening, winCut]) { P.path(g, p); g.fillStyle = '#000'; g.fill(); }
        g.restore();
        // the fixed glass: never a veil over the avenue, only faint highlights: the room's tubes in it, two soft streaks
        for (const [p, seed] of [[transom, 1], [winCut, 2]]) {
            g.save();
            P.path(g, p);
            g.clip();
            glassTubes(g, c, [0, 0, 1], FRONT.glass, 0.3);
            const b = P.bbox(p);
            for (const [u, w, a] of [[0.3, 0.1, 0.05], [0.5, 0.035, 0.08]]) flat(g, [[b.x + b.w * (u + 0.3), b.y], [b.x + b.w * (u + 0.3 + w), b.y], [b.x + b.w * (u + w - 0.3), b.y + b.h], [b.x + b.w * (u - 0.3), b.y + b.h]], T.paper, a * (seed === 2 ? 0.7 : 1));
            g.restore();
        }

        // ---- in front of the openings: the closer's body on the transom bar: a silver-grey cast
        // case with rounded ends, its cover's seam, the valve screws in the end towards the door,
        // the spindle's boss under it
        {
            const k = D.closer, R = 0.016, ym = (k.y0 + k.y1) / 2, n = 10;
            // the front's outline with its rounded ends (in the plane z1), and the underside
            const end = (x, sg) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI; return [x + sg * R * Math.sin(a), ym + ((k.y1 - k.y0) / 2) * Math.cos(a)]; });
            const outline = (z) => [...end(k.x1 - R, 1), ...end(k.x0 + R, -1).reverse()].map(([x, y]) => pt([x, y, z]));
            const front = outline(k.z1), back = outline(k.z0);
            shade(front, 0.25, 4, 8, 3);
            flat(g, P.hull(front.concat(back)), tone(AL.shade, -0.08));   // its depth: the underside in shade
            { const e0 = end(k.x0 + R, -1); flat(g, P.hull(e0.map(([x, y]) => pt([x, y, k.z1])).concat(e0.map(([x, y]) => pt([x, y, k.z0 + 0.012])))), tone(AL.shade, 0.05)); }   // its rounded end, towards the tube beside it
            for (const dy of [0.011, -0.011]) { const p = pt([k.x0 + 0.002, ym + dy, (k.z0 + k.z1) / 2]); flat(g, P.oval(p[0], p[1], 2.6, 2.6, 8), AL.dark); P.rule(g, [p[0] - 1.8, p[1] + 0.4], [p[0] + 1.8, p[1] - 0.4], AL.light, 0.9, { dry: 0, wob: 0 }); }   // the valve screws in its end
            P.area(g, front, tone(AL.base, 0.04), { seed: 'vd/closer', flat: true, wob: 0.15 });
            const fq = qf(k.x1, k.x0, k.y0, k.y1, k.z1);
            P.veil(g, front, fq(0.5, 0), fq(0.5, 1), T.shade, 0, 0.22);
            P.rule(g, fq(0.04, 0.07), fq(0.96, 0.07), AL.light, 2.2, { dry: 0.1 });   // the tubes along its top edge
            P.rule(g, fq(0.03, 0.62), fq(0.97, 0.62), AL.dark, 1.1, { dry: 0.15, alpha: 0.7 });   // the cover's seam
            P.rule(g, fq(0.03, 0.66), fq(0.97, 0.66), AL.light, 0.9, { dry: 0.3, alpha: 0.6 });
            for (const u of [0.07, 0.93]) { const p = fq(u, 0.36); flat(g, P.oval(p[0], p[1], 2.2, 2.2, 8), AL.dark); }   // the cover's screws
            P.stroke(g, front.concat([front[0]]), 1.4, AL.dark, { alpha: 0.75, t0: 1, t1: 1 });
            // the spindle's boss under it
            const sp = k.spindle, bo = Array.from({ length: 8 }, (_, i) => pt([sp[0] + 0.014 * Math.cos((i / 8) * Math.PI * 2), k.y0 - 0.001, sp[2] + 0.014 * Math.sin((i / 8) * Math.PI * 2)]));
            flat(g, P.hull(bo.concat(bo.map(([x, y]) => [x, y + 7]))), AL.dark);
        }
    }

    // The room's tubes as the glass reflects them: each tube mirrored in the glass's plane (a
    // point and its normal) and painted where it lands, faint and warm; drawn inside a clip.
    function glassTubes(g, c, nrm, zp, a = 0.3, o = {}) {
        const G = o.at ?? [0, 0, zp];
        for (const [p0, p1] of TUBES) {
            const m = (p) => { const k = 2 * dot3([p[0] - G[0], p[1] - G[1], p[2] - G[2]], nrm); return [p[0] - k * nrm[0], p[1] - k * nrm[1], p[2] - k * nrm[2]]; };
            const s = c.seg(m(p0), m(p1));
            if (!s) continue;
            const d0 = c.depth(m(p0)), d1 = c.depth(m(p1));
            if (d0 < 0.3 || d1 < 0.3) continue;
            const w0 = (0.05 * c.F) / d0, w1 = (0.05 * c.F) / d1;
            const nx = s[1][1] - s[0][1], ny = -(s[1][0] - s[0][0]), L = Math.hypot(nx, ny) || 1;
            flat(g, [[s[0][0] + (nx / L) * w0, s[0][1] + (ny / L) * w0], [s[1][0] + (nx / L) * w1, s[1][1] + (ny / L) * w1], [s[1][0] - (nx / L) * w1, s[1][1] - (ny / L) * w1], [s[0][0] - (nx / L) * w0, s[0][1] - (ny / L) * w0]], T.cream, a * 0.35);
            P.rule(g, s[0], s[1], T.paper, Math.max(1, (w0 + w1) * 0.3), { alpha: a, dry: 0.1, seed: Math.round(p0[0] * 10 + p0[2] * 3), taper: true });
        }
    }

    // ---- the leaf, live: through its own frame, so it is the same drawing at every angle
    // A small round thing lying in the leaf's plane, w in from its outer face: its outline on screen
    const ovalOn = (c, L, u, y, w, ru, rv, n = 14, rot = 0) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, x = ru * Math.cos(a), z = rv * Math.sin(a); return c.pt(L.P(u + x * Math.cos(rot) - z * Math.sin(rot), y + x * Math.sin(rot) + z * Math.cos(rot), w)); });
    // a quad in the leaf's plane, u0…u1 along it from the hinge, y0…y1 up, w in from its outer face: q(0, 0) is its top corner nearest the hinge (screen left)
    const leafQ = (c, L, u0, u1, y0, y1, w) => quad(c.pt(L.P(u0, y1, w)), c.pt(L.P(u1, y1, w)), c.pt(L.P(u1, y0, w)), c.pt(L.P(u0, y0, w)));

    function leaf(g, deg, sgn) {
        const c = cam('door'), L = leafOf(deg), D = DOOR, lk = clamp(deg / 72), th = D.th, wg = D.glass;
        const lit = (col, dk = 0) => doorLit(roomLit(col), lk, dk), litA = (col, dk = 0) => doorLit(col, lk, dk);   // paints in the room's oblique light; the aluminium as it looks here
        const Q = (u0, u1, y0, y1, w = th) => leafQ(c, L, u0, u1, y0, y1, w);
        const gl = Q(D.stile, D.w - D.stile, D.foot, D.y1 - D.top, wg), glass = qr(gl, 0, 0, 1, 1);
        // the glass: no veil over the avenue, only faint highlights: the room's tubes in it, the two streaks (brighter as it turns away)
        const mid = L.P(D.w / 2, 1.3, wg), cosI = Math.abs(dot3(L.n, norm3([c.eye[0] - mid[0], c.eye[1] - mid[1], c.eye[2] - mid[2]])));
        const sheen = 0.06 + 0.42 * (1 - cosI) ** 2;
        g.save();
        P.path(g, glass);
        g.clip();
        glassTubes(g, c, L.n, 0, 0.26 + 0.2 * lk, { at: L.P(0, 0, wg) });
        const su = 0.64 - 0.42 * lk;
        for (const [u, w, a] of [[su, 0.075, 0.1], [su + 0.12, 0.026, 0.14]]) {
            const p = [L.P(u, 2.03, wg), L.P(u + w, 2.03, wg), L.P(u + w - 0.48, 0.85, wg), L.P(u - 0.48, 0.85, wg)].map(c.pt);
            flat(g, p, T.paper, a + sheen * 0.3);
        }
        // on its outer face, for the street: the hours in white vinyl, mirrored from in here
        const hq = Q(0.095, 0.315, 1.5, 1.67, 0.001);
        textQ(g, '営業時間', hq, 0.08, 0.04, 0.2, 0.42, { col: T.paper, seed: 'vd/hours', mirror: true, alpha: 0.92, wk: 0.11, gap: 0.04 });
        textQ(g, '10:00〜23:00', hq, 0.02, 0.6, 0.083, 0.3, { col: T.paper, seed: 'vd/hours2', mirror: true, alpha: 0.92, wk: 0.12, gap: 0 });
        // a bill taped up facing out: its back, warm with the avenue behind it, the print showing through
        {
            // (a call for members: «カイイン ボシュウ» over a burst with the fee, «0円», and the small print)
            const q = Q(0.105, 0.3, 1.12, 1.4, wg + 0.004), m = (u, v) => q(1 - u, v), sz = size(q);
            flat(g, qr(q, 0, 0, 1, 1), lit(mix(T.paper, T.peach, 0.3)));
            flat(g, [m(0, 0), m(1, 0), m(1, 0.34), m(0, 0.34)], T.red, 0.16);
            textQ(g, 'カイイン', q, 0.1, 0.035, 0.2, 0.13, { col: T.red, seed: 'vd/bill1', mirror: true, alpha: 0.42, wk: 0.15 });
            textQ(g, 'ボシュウ', q, 0.1, 0.18, 0.2, 0.13, { col: T.red, seed: 'vd/bill2', mirror: true, alpha: 0.42, wk: 0.15 });
            const bc = m(0.5, 0.6), burst = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2, r = (i % 2 ? 0.17 : 0.26) * sz.w; return [bc[0] + Math.cos(a) * r, bc[1] + Math.sin(a) * r * 1.05]; });
            flat(g, burst, T.mustard, 0.38);
            textQ(g, '0円', q, 0.3, 0.535, 0.2, 0.13, { col: T.navy, seed: 'vd/bill3', mirror: true, alpha: 0.34, wk: 0.16 });
            for (let k = 0; k < 3; k++) P.rule(g, m(0.12, 0.8 + k * 0.055), m(0.88 - k * 0.14, 0.8 + k * 0.055), T.navy, 1.2, { alpha: 0.2, dry: 0.3, seed: 40 + k });
            for (const [u, v, r] of [[0.02, 0.02, 0.7], [0.98, 0.02, -0.7], [0.02, 0.98, -0.7], [0.98, 0.98, 0.7]]) { const p = q(u, v); P.dab(g, p[0], p[1], 12, 5, r, T.cream, { alpha: 0.6 }); P.dab(g, p[0], p[1], 12, 1.4, r, T.paper, { alpha: 0.5 }); }
        }
        // finger marks round the handle, a palm's smear above it
        for (let i = 0; i < 7; i++) {
            const u = 0.84 + 0.09 * h1(611, i), y = 0.96 + 0.4 * h1(612, i), r = 0.009 + 0.008 * h1(613, i);
            flat(g, ovalOn(c, L, u, y, wg + 0.002, r, r * 1.3, 10, h1(614, i) - 0.5), T.paper, 0.13);
        }
        flat(g, ovalOn(c, L, 0.89, 1.33, wg + 0.002, 0.04, 0.05, 14, 0.4), T.paper, 0.08);
        // «push», on the glass by the handle
        {
            const p = ovalOn(c, L, 0.875, 1.45, wg + 0.003, 0.033, 0.033, 18);
            flat(g, p, lit(T.red));
            P.stroke(g, p.concat([p[0]]), 1.4, lit(T.cream), { alpha: 0.9, t0: 1, t1: 1 });
            textQ(g, '押', Q(0.85, 0.9, 1.425, 1.475, wg + 0.003), 0, 0, 1, 1, { col: lit(T.paper), seed: 'vd/push', wk: 0.14 });
        }
        g.restore();

        // the sign on its hook, its back to us: it swings on its strings and can lift off the glass
        {
            const S = D.sign, hk = L.P(S.u, S.hook, wg + 0.003), sa = sgn ? sgn.a ?? 0 : 0, sb = sgn ? sgn.b ?? 0 : 0;
            // swung by a in the leaf's plane, then lifted off the glass by b about its own width
            const down = add3([0, -Math.cos(sa), 0], L.d, Math.sin(sa)), ac = add3(L.d.map((v) => v * Math.cos(sa)), [0, 1, 0], Math.sin(sa));
            const dn = norm3(add3(down.map((v) => v * Math.cos(sb)), L.n, Math.sin(sb)));
            const at = (x, v) => add3(add3(add3(hk, ac, x), dn, S.string + v), L.n, 0.008);
            const corners = [at(-S.w / 2, 0), at(S.w / 2, 0), at(S.w / 2, S.h), at(-S.w / 2, S.h)].map(c.pt), q = quad(...corners);
            const cup = ovalOn(c, L, S.u, S.hook, wg + 0.004, 0.017, 0.017, 14);
            flat(g, cup, T.paper, 0.35);
            P.stroke(g, cup.concat([cup[0]]), 1.2, T.paper, { alpha: 0.6, t0: 1, t1: 1 });
            const hp = c.pt(add3(hk, L.n, 0.01));
            for (const x of [-0.13, 0.13]) P.rule(g, hp, c.pt(at(x, 0)), lit(T.ink), 1.1, { dry: 0, wob: 0.1, alpha: 0.85, seed: x > 0 ? 31 : 32 });
            flat(g, P.oval(hp[0], hp[1], 2.6, 2.6, 8), litA(AL.dark));
            if (sb > 0.005) flat(g, corners.map(([x, y]) => [x + 3, y + 4]), T.shade, 0.22 * clamp(sb * 8));
            P.area(g, corners, lit(T.cream), { seed: 'vd/sign', flat: true, wob: 0.3 });
            for (const [a, b] of [[q(0.06, 0.035), q(0.94, 0.035)], [q(0.94, 0.035), q(0.94, 0.965)], [q(0.94, 0.965), q(0.06, 0.965)], [q(0.06, 0.965), q(0.06, 0.035)]]) P.rule(g, a, b, lit(T.blue), 1.6, { dry: 0.1, seed: a[0] + b[1] });
            textQ(g, '準備中', q, 0.18, 0.1, 0.64, 0.27, { vertical: true, col: lit(T.navy), seed: 'vd/junbi', wk: 0.12, gap: 0.04 });
            P.rule(g, corners[3], corners[2], lit(T.wallShade), 1.6, { dry: 0, alpha: 0.9 });
            P.rule(g, corners[1], corners[2], lit(T.wallShade), 1.4, { dry: 0, alpha: 0.8 });
            P.rule(g, corners[0], corners[1], lit(T.paper), 1.2, { dry: 0.2, alpha: 0.8 });
        }

        // the frame: stiles and rails, each with the light on its edge towards the tubes and a line where it holds the glass
        const mem = (u0, u1, y0, y1, vert, k = 0) => {
            const q = Q(u0, u1, y0, y1), p = qr(q, 0, 0, 1, 1);
            flat(g, p, litA(tone(AL.base, k)));
            if (vert) { P.rule(g, q(0.12, 0), q(0.12, 1), litA(AL.light), 1.5, { dry: 0.1, over: 0, seed: u0 * 100 }); P.rule(g, q(0.9, 0), q(0.9, 1), litA(AL.shade), 1.6, { dry: 0.05, over: 0, seed: u0 * 100 + 1 }); }
            else { P.rule(g, q(0, 0.1), q(1, 0.1), litA(AL.light), 1.5, { dry: 0.1, over: 0, seed: y0 * 100 }); P.rule(g, q(0, 0.9), q(1, 0.9), litA(AL.shade), 1.6, { dry: 0.05, over: 0, seed: y0 * 100 + 1 }); }
            return q;
        };
        const topR = mem(0, D.w, D.y1 - D.top, D.y1, false, 0.005);
        mem(0, D.w, D.y0, D.foot, false, -0.02);
        mem(0, D.stile, D.y0, D.y1, true, -0.01);
        const latch = mem(D.w - D.stile, D.w, D.y0, D.y1, true, 0.01);
        // the beads that hold the glass, and the leaf's own edge against whatever is beyond it
        P.stroke(g, [gl(0, 0), gl(1, 0), gl(1, 1), gl(0, 1), gl(0, 0)], 1.3, litA(AL.dark), { alpha: 0.7, t0: 1, t1: 1 });
        const edge = [L.P(0, D.y1, th), L.P(D.w, D.y1, th), L.P(D.w, D.y0, th)].map(c.pt);
        P.stroke(g, edge, 1.5, litA(AL.dark), { alpha: 0.8, t0: 1, t1: 1 });
        // wear on the latch stile where hands go: grime round the handle, bright scratches
        for (let i = 0; i < 6; i++) { const y = 0.9 + 0.42 * h1(621, i), u = D.w - D.stile * (0.15 + 0.7 * h1(622, i)); P.rule(g, c.pt(L.P(u, y, th)), c.pt(L.P(u - 0.004, y + 0.025 + 0.02 * h1(623, i), th)), litA(AL.light), 1, { alpha: 0.7, dry: 0.3, seed: 630 + i }); }
        flat(g, qr(latch, 0.1, 0.5, 0.95, 0.66), litA(AL.shade), 0.22);
        // the lock's thumb-turn over the handle
        { const p = ovalOn(c, L, D.w - D.stile / 2, 1.345, th + 0.003, 0.017, 0.017, 14); flat(g, p, litA(AL.light)); P.stroke(g, p.concat([p[0]]), 1.2, litA(AL.dark), { alpha: 0.8, t0: 1, t1: 1 }); P.rule(g, c.pt(L.P(D.w - D.stile / 2, 1.33, th + 0.012)), c.pt(L.P(D.w - D.stile / 2, 1.36, th + 0.012)), litA(AL.dark), 3.4, { dry: 0, taper: false }); }
        // the bell's bracket plate on the top rail
        { const b = D.bell, u = b.plate, p = qr(Q(u - 0.017, u + 0.017, b.y - 0.022, b.y + 0.022, th + 0.002), 0, 0, 1, 1); flat(g, p, litA(AL.dark)); flat(g, qr(Q(u - 0.014, u + 0.014, b.y - 0.019, b.y + 0.019, th + 0.003), 0, 0, 1, 1), litA(tone(AL.base, -0.12))); for (const y of [b.y - 0.013, b.y + 0.013]) { const s = c.pt(L.P(u, y, th + 0.004)); flat(g, P.oval(s[0], s[1], 1.9, 1.9, 6), litA(AL.light)); } }
        // the closer's shoe on the top rail
        { const k = D.closer.shoe, p = qr(Q(k.u - 0.03, k.u + 0.03, k.y - 0.016, k.y + 0.016, th + 0.012), 0, 0, 1, 1); flat(g, p, litA(AL.shade)); P.rule(g, p[0], p[1], litA(AL.light), 1.2, { dry: 0 }); }
        void topR;

        // the bar handle on its two posts: a 32 mm tube of brushed aluminium, lit from above and the
        // hinge's side (screen left), its hard shadow on the stile and the glass
        {
            const h = D.handle, bar = (y) => L.P(h.u, y, th + h.off), base = (y) => L.P(h.u, y, th);
            const s = c.scaleAt(bar((h.y0 + h.y1) / 2)), wb = 2 * h.r * s, top = c.pt(bar(h.y1 + 0.012)), bot = c.pt(bar(h.y0 - 0.012));
            const ax = norm2([bot[0] - top[0], bot[1] - top[1]]), px = [ax[1], -ax[0]];
            // a band down the bar from dx0 to dx1 across it (screen right positive), shifted by (sx, sy)
            const band = (dx0, dx1, col, a = 1, sx = 0, sy = 0) => flat(g, [top, top, bot, bot].map((p, i) => { const d = i === 0 || i === 3 ? dx0 : dx1; return [p[0] + px[0] * d + sx, p[1] + px[1] * d + sy]; }), col, a);
            band(-wb * 0.5, wb * 0.5, T.shade, 0.26, wb * 0.75, wb * 1.1);
            for (const y of h.posts) {
                const a = c.pt(base(y)), b = c.pt(bar(y)), wp = 0.019 * s;
                flat(g, ovalOn(c, L, h.u, y, th + 0.001, 0.017, 0.017, 12), litA(AL.dark));   // the rose on the stile
                P.rule(g, a, b, litA(AL.dark), wp + 2.4, { dry: 0, taper: false, wob: 0 });
                P.rule(g, a, b, litA(AL.shade), wp, { dry: 0, taper: false, wob: 0 });
                P.rule(g, [a[0], a[1] - wp * 0.28], [b[0], b[1] - wp * 0.28], litA(AL.light), wp * 0.28, { dry: 0, taper: false, wob: 0, alpha: 0.85 });
            }
            band(-wb * 0.5 - 1.4, wb * 0.5 + 1.4, litA(AL.dark));
            band(-wb * 0.5, wb * 0.5, litA(tone(AL.base, -0.02)));
            band(wb * 0.04, wb * 0.5, litA(AL.shade));
            band(wb * 0.34, wb * 0.44, litA(tone(AL.dark, 0.06)), 0.7);   // the room's light thrown back up its far edge
            band(-wb * 0.34, -wb * 0.12, litA(AL.light));
            band(-wb * 0.3, -wb * 0.2, litA(T.white), 0.8);
            flat(g, P.oval(top[0], top[1], wb * 0.5 + 1.4, wb * 0.2 + 1.2, 12), litA(AL.dark));   // its top end, seen from just over it
            flat(g, P.oval(top[0], top[1], wb * 0.5, wb * 0.2, 12), litA(AL.light));
        }
    }

    // ---- the bell: a brass shop bell on a coiled spring, painted through its own frame
    // Its profile from the crown down (metres under the spring's tip, radius), and its state:
    // st = { a, b } the swing (rad: a along the leaf away from the hinge, b out of the leaf
    // towards the room), { ca, cb } the clapper inside it, relative to the bell.
    const BELLP = [[0.008, 0.009], [0.014, 0.019], [0.02, 0.027], [0.029, 0.032], [0.042, 0.035], [0.056, 0.038], [0.067, 0.043], [0.076, 0.049], [0.082, 0.051]];
    const BRASS = { body: pc('#d2a65a'), light: pc('#f6dfa2'), shade: pc('#9b7043'), deep: pc('#4c3426'), rim: pc('#ffd49a'), line: pc('#5a3d2c'), steel: pc('#5d5f63'), steelLight: pc('#b9bcb8') };
    function bellGeom(deg, st = {}) {
        const L = leafOf(deg), B = DOOR.bell, sa = Math.sin(st.a ?? 0), sb = Math.sin(st.b ?? 0);
        const base = L.P(B.plate, B.y, DOOR.th + 0.004);
        // the spring: out from the plate, then curling towards the latch and down; its tip gives with the swing
        const tip0 = L.P(B.u, B.y - B.drop, DOOR.th + 0.004 + B.out);
        const tip = add3(add3(tip0, L.d, 0.012 * sa), L.n, 0.012 * sb);
        const D = norm3(add3(add3(L.d.map((v) => v * sa), L.n, sb), [0, -1, 0], Math.sqrt(Math.max(0.05, 1 - sa * sa - sb * sb))));
        const ax = D.map((v) => -v), e1 = norm3(add3(L.d, ax, -dot3(L.d, ax))), e2 = cross3(ax, e1);
        return { L, base, tip0, tip, D, ax, e1, e2 };
    }
    function bell(g, deg, st = {}) {
        const c = cam('door'), G = bellGeom(deg, st), lk = clamp(deg / 72), E = c.eye, { L, base, tip, D, e1, e2 } = G;
        const lit = (col, dk = 0) => doorLit(col, lk * 0.6, dk);
        // the spring: a coil along a curve from the plate to the tip, the far half of each turn
        // dark, the near half catching the light
        const B = DOOR.bell, mid = L.P(B.plate + 0.032, B.y + 0.003, DOOR.th + 0.004 + B.out * 0.8);
        const curve = (s) => { const u = 1 - s; return [0, 1, 2].map((k) => u * u * base[k] + 2 * u * s * mid[k] + s * s * tip[k]); };
        const coil = [], near = [], N = 8, M = 160;
        for (let i = 0; i <= M; i++) {
            const s = i / M, p = curve(s), q = curve(Math.min(1, s + 0.01)), q0 = curve(Math.max(0, s - 0.01)), tg = norm3([q[0] - q0[0], q[1] - q0[1], q[2] - q0[2]]);
            const n1 = norm3(cross3(tg, [0, 1, 0])), n2 = cross3(tg, n1), ph = s * N * Math.PI * 2, r = 0.0065 * (s < 0.06 ? s / 0.06 : s > 0.95 ? (1 - s) / 0.05 * 0.6 + 0.4 : 1);
            const off = add3(n1.map((v) => v * Math.cos(ph)), n2, Math.sin(ph)), at3 = add3(p, off, r);
            coil.push(c.pt(at3));
            near.push(dot3(off, norm3([E[0] - p[0], E[1] - p[1], E[2] - p[2]])) > 0.15);
        }
        const sc = c.scaleAt(tip), ww = Math.max(1.6, 0.0024 * sc);
        P.stroke(g, coil, ww + 1.4, lit(BRASS.steel), { t0: 1, t1: 1 });
        for (let i = 0; i < M; ) {
            if (!near[i]) { i++; continue; }
            let j = i;
            while (j < M && near[j]) j++;
            if (j - i > 2) P.stroke(g, coil.slice(i, j + 1), Math.max(1, ww * 0.6), lit(mix(BRASS.steelLight, T.white, 0.35)), { alpha: 1, t0: 0.5, t1: 0.5 });
            i = j;
        }
        // the bell's rings and the outline of its side
        const rings = BELLP.map(([h, r]) => { const ctr = add3(tip, D, h); return { ctr, r, pts: Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return c.pt(add3(add3(ctr, e1, r * Math.cos(a)), e2, r * Math.sin(a))); }) }; });
        const c0 = c.pt(rings[0].ctr), c1 = c.pt(rings[rings.length - 1].ctr);
        let ay = [c1[0] - c0[0], c1[1] - c0[1]];
        { const l = Math.hypot(ay[0], ay[1]) || 1; ay = [ay[0] / l, ay[1] / l]; }
        const px = [-ay[1], ay[0]];
        const ext = rings.map((R) => { const cc = c.pt(R.ctr); let lo = 0, hi = 0; R.pts.forEach((p, i) => { const s = (p[0] - cc[0]) * px[0] + (p[1] - cc[1]) * px[1]; if (s < (R.pts[lo][0] - cc[0]) * px[0] + (R.pts[lo][1] - cc[1]) * px[1]) lo = i; if (s > (R.pts[hi][0] - cc[0]) * px[0] + (R.pts[hi][1] - cc[1]) * px[1]) hi = i; }); return { lo, hi, cc }; });
        // the arc of a ring from one index to another, by the side that lies furthest along dir (1: towards the mouth)
        const arc = (R, i0, i1, dir) => { const n = R.pts.length, f = [], b = []; for (let i = i0; ; i = (i + 1) % n) { f.push(R.pts[i]); if (i === i1) break; } for (let i = i0; ; i = (i - 1 + n) % n) { b.push(R.pts[i]); if (i === i1) break; } const along = (pts) => pts.reduce((s, p) => s + (p[0] - c0[0]) * ay[0] + (p[1] - c0[1]) * ay[1], 0) / pts.length; return (along(f) - along(b)) * dir > 0 ? f : b; };
        const last = rings.length - 1, lip = rings[last];
        const out = [...arc(rings[0], ext[0].hi, ext[0].lo, -1)];
        for (let i = 1; i < last; i++) out.push(rings[i].pts[ext[i].lo]);
        out.push(...arc(lip, ext[last].lo, ext[last].hi, 1));
        for (let i = last - 1; i >= 1; i--) out.push(rings[i].pts[ext[i].hi]);
        // light: the tubes from above, in front and to the hinge's side; the avenue's warm light behind it, as a rim.
        // across(i, s) is the point of ring i seen s of the way from its lit edge (−1) to its shaded edge (+1);
        // at ±1 it is pushed a few units out, past the outline, so a band reaches the edge under the clip
        const lightDir = norm3([0.35, 0.8, 0.5]);
        const across = (i, s) => {
            const R = rings[i], v = norm3([E[0] - R.ctr[0], E[1] - R.ctr[1], E[2] - R.ctr[2]]), a0 = Math.atan2(dot3(v, e2), dot3(v, e1));
            const plus = add3(e1.map((x) => -x * Math.sin(a0)), e2, Math.cos(a0)), sg = dot3(plus, lightDir) > 0 ? -1 : 1;
            const a = a0 + sg * clamp(s, -1, 1) * (Math.PI / 2), p = c.pt(add3(add3(R.ctr, e1, R.r * Math.cos(a)), e2, R.r * Math.sin(a)));
            if (Math.abs(s) < 0.999) return p;
            const cc = c.pt(R.ctr), dx = p[0] - cc[0], dy = p[1] - cc[1], l = Math.hypot(dx, dy) || 1;
            return [p[0] + (dx / l) * 6, p[1] + (dy / l) * 6];
        };
        const band = (s0, s1, i0 = 1, i1 = last) => { const a = [], b = []; for (let i = i0; i <= i1; i++) { a.push(across(i, s0)); b.push(across(i, s1)); } return a.concat(b.reverse()); };
        flat(g, out.map(([x, y]) => [x + 3, y + 5]), T.shade, 0.16);
        flat(g, out, lit(BRASS.body));
        g.save();
        P.path(g, out);
        g.clip();
        // the hard shade away from the light, wider down the flare
        const sh = [];
        for (let i = 0; i <= last; i++) sh.push(across(i, 0.3 - 0.32 * (i / last)));
        for (let i = last; i >= 0; i--) sh.push(across(i, 1));
        flat(g, sh, lit(BRASS.shade));
        flat(g, band(0.8, 1, 2, last), lit(BRASS.rim), 0.7);   // the avenue's light round its far edge
        flat(g, band(-0.7, -0.44, 2, last - 1), lit(BRASS.light));   // the long light, its white core, and its thin companion
        flat(g, band(-0.62, -0.53, 2, last - 3), lit(T.paper), 0.85);
        flat(g, band(-0.3, -0.24, 3, last - 2), lit(BRASS.light), 0.8);
        { const p = across(2, -0.56); flat(g, P.oval(p[0], p[1], 3, 2.2, 8), lit(T.white)); }
        // the lip: a band of brighter metal round the mouth, in shade on the far side too
        flat(g, band(-1, 1, last - 1, last), lit(tone(BRASS.body, 0.07)));
        flat(g, band(0.45, 1, last - 1, last), lit(BRASS.shade), 0.7);
        g.restore();
        // the mouth, if it is turned to us: dark inside, the far wall lit, the clapper hanging in it
        const lc = lip.ctr, toward = dot3([E[0] - lc[0], E[1] - lc[1], E[2] - lc[2]], D) > 0;
        if (toward) {
            const m = lip.pts;
            flat(g, m, lit(BRASS.deep));
            g.save();
            P.path(g, m);
            g.clip();
            const far = arc(lip, ext[last].lo, ext[last].hi, -1), inner = rings[last - 2];
            flat(g, far.concat(arc(inner, ext[last - 2].hi, ext[last - 2].lo, -1)), lit(BRASS.shade), 0.85);
            const cD = norm3(add3(add3(L.d.map((v) => v * Math.sin((st.a ?? 0) + (st.ca ?? 0))), L.n, Math.sin((st.b ?? 0) + (st.cb ?? 0))), [0, -1, 0], 1)), cTop = add3(tip, D, 0.012), ball = add3(cTop, cD, 0.06), bp = c.pt(ball), br = 0.011 * c.scaleAt(ball);
            P.stroke(g, [c.pt(cTop), bp], Math.max(1.2, 0.003 * c.scaleAt(ball)), lit(BRASS.steel), { t0: 1, t1: 1 });
            flat(g, P.oval(bp[0], bp[1], br, br, 12), lit(BRASS.shade));
            flat(g, P.oval(bp[0] - br * 0.3, bp[1] - br * 0.3, br * 0.4, br * 0.4, 8), lit(BRASS.light));
            g.restore();
            P.stroke(g, m.concat([m[0]]), 1.4, lit(BRASS.line), { alpha: 0.9, t0: 1, t1: 1 });
            const near = arc(lip, ext[last].lo, ext[last].hi, 1);
            P.stroke(g, near, 1.6, lit(BRASS.light), { alpha: 0.9, t0: 0.4, t1: 0.4 });
        }
        // its outline, and the crown's loop on the spring's hook
        P.stroke(g, out.concat([out[0]]), 1.7, lit(BRASS.line), { alpha: 0.95, t0: 1, t1: 1 });
        const tp = c.pt(tip), cr = c.pt(rings[0].ctr), lr = 0.006 * c.scaleAt(tip);
        P.stroke(g, P.oval((tp[0] + cr[0]) / 2, (tp[1] + cr[1]) / 2, lr, lr * 1.2, 12).concat([P.oval((tp[0] + cr[0]) / 2, (tp[1] + cr[1]) / 2, lr, lr * 1.2, 12)[0]]), 1.8, lit(BRASS.shade), { t0: 1, t1: 1 });
        return { c: c.pt(add3(tip, D, 0.045)), r: 0.051 * c.scaleAt(add3(tip, D, 0.045)), mouth: lip.pts };
    }

    // ---- the closer's arm: from the spindle under its body to the shoe on the leaf, folding as the leaf comes back
    function closerArm(g, deg) {
        const c = cam('door'), L = leafOf(deg), k = DOOR.closer, S = k.spindle, Dp = L.P(k.shoe.u, k.shoe.y, DOOR.th + 0.012), lk = clamp(deg / 72);
        const [r1, r2] = k.arms, dx = Dp[0] - S[0], dz = Dp[2] - S[2], dd = Math.min(r1 + r2 - 1e-4, Math.max(Math.abs(r1 - r2) + 1e-4, Math.hypot(dx, dz)));
        const a = (r1 * r1 - r2 * r2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, r1 * r1 - a * a)), ux = dx / Math.hypot(dx, dz), uz = dz / Math.hypot(dx, dz);
        let E1 = [S[0] + a * ux - h * uz, 0, S[2] + a * uz + h * ux];
        const E2 = [S[0] + a * ux + h * uz, 0, S[2] + a * uz - h * ux];
        if (E2[2] > E1[2]) E1 = E2;   // the elbow stays on the room's side
        const el = [E1[0], S[1] - 0.004, E1[2]], sp = c.pt(S), ep = c.pt(el), dp = c.pt(Dp), lit = (col) => doorLit(col, lk * 0.4);
        const s1 = c.scaleAt(el), eye = c.eye;
        // the main arm: a flat steel bar 22 mm wide, its broad face level: from down here its
        // underside, in shade, and its edge towards the room, catching the tubes
        {
            const A = [S[0], S[1] - 0.006, S[2]], B = [el[0], el[1] - 0.002, el[2]], u = norm3([B[0] - A[0], 0, B[2] - A[2]]), pp = [-u[2], 0, u[0]], hw = 0.011, t = 0.006;
            const sd = dot3(pp, [eye[0] - (A[0] + B[0]) / 2, 0, eye[2] - (A[2] + B[2]) / 2]) > 0 ? 1 : -1;
            const P0 = add3(A, pp, -hw * sd), P1 = add3(B, pp, -hw * sd), N0 = add3(A, pp, hw * sd), N1 = add3(B, pp, hw * sd);
            const under = [P0, P1, N1, N0].map((p) => c.pt([p[0], p[1] - t / 2, p[2]])), edge = [N0, N1, add3(N1, [0, -t, 0]), add3(N0, [0, -t, 0])].map((p) => c.pt([p[0], p[1] + t / 2, p[2]]));
            flat(g, under.map(([x, y]) => [x + 3, y + 6]), T.shade, 0.18);
            flat(g, under, lit(tone(AL.shade, -0.1)));
            flat(g, edge, lit(AL.light));
            P.stroke(g, under.concat([under[0]]), 1.2, lit(AL.dark), { alpha: 0.8, t0: 1, t1: 1 });
        }
        // the forearm: a round rod with its threaded sleeve (how the arm is set to length), the
        // light along its top, its hard shadow
        {
            const w = 0.011 * s1, mid = (f) => [ep[0] + (dp[0] - ep[0]) * f, ep[1] + (dp[1] - ep[1]) * f];
            P.rule(g, [ep[0] + 3, ep[1] + 6], [dp[0] + 3, dp[1] + 6], T.shade, w, { dry: 0, taper: false, alpha: 0.18, wob: 0 });
            P.rule(g, ep, dp, lit(AL.dark), w + 2.2, { dry: 0, taper: false, wob: 0 });
            P.rule(g, ep, dp, lit(AL.shade), w, { dry: 0, taper: false, wob: 0 });
            const a0 = mid(0.32), a1 = mid(0.58);
            P.rule(g, a0, a1, lit(AL.dark), w * 1.5 + 2, { dry: 0, taper: false, wob: 0 });
            P.rule(g, a0, a1, lit(tone(AL.shade, 0.04)), w * 1.5, { dry: 0, taper: false, wob: 0 });
            for (let i = 1; i < 9; i++) { const p = mid(0.32 + 0.26 * (i / 9)), d = norm2([dp[1] - ep[1], -(dp[0] - ep[0])]); P.rule(g, [p[0] - d[0] * w * 0.7, p[1] - d[1] * w * 0.7], [p[0] + d[0] * w * 0.7, p[1] + d[1] * w * 0.7], lit(AL.dark), 0.9, { dry: 0, wob: 0, alpha: 0.6 }); }
            const d = norm2([dp[1] - ep[1], -(dp[0] - ep[0])]), up = d[1] < 0 ? 1 : -1;
            P.rule(g, [ep[0] + d[0] * w * 0.25 * up, ep[1] + d[1] * w * 0.25 * up], [dp[0] + d[0] * w * 0.25 * up, dp[1] + d[1] * w * 0.25 * up], lit(AL.light), Math.max(1, w * 0.25), { dry: 0.1, alpha: 0.9, wob: 0 });
        }
        // the pivots: the elbow's rivet, the spindle's nut, the shoe's pin
        for (const [p, r] of [[ep, 0.009], [sp, 0.011], [dp, 0.007]]) {
            flat(g, P.oval(p[0], p[1], r * s1 + 1.2, r * s1 * 0.8 + 1.2, 12), lit(AL.dark));
            flat(g, P.oval(p[0], p[1], r * s1, r * s1 * 0.8, 12), lit(AL.shade));
            flat(g, P.oval(p[0] - r * s1 * 0.3, p[1] - r * s1 * 0.25, r * s1 * 0.35, r * s1 * 0.28, 8), lit(AL.light));
        }
    }

    /** The bell on screen for a door angle and a swing, without drawing it: c its middle, r its radius (logical units). */
    const bellAt = (deg, st = {}) => { const c = cam('door'), G = bellGeom(deg, st), m = add3(G.tip, G.D, 0.045); return { c: c.pt(m), r: 0.051 * c.scaleAt(m), tip: G.tip, mouth: add3(G.tip, G.D, 0.082), down: G.D }; };
    // The door, the bell and the sign at t: from o.doorAt (a function of the same clock as t,
    // the angle in degrees) integrated from o.t0 and sampled on twos from it, or as given.
    function doorState(t, o = {}) {
        if (typeof o.doorAt === 'function') {
            const t0 = o.t0 ?? 0, tt = o.twos === false ? t : t0 + Math.floor((t - t0) * 12 + 1e-6) / 12;
            return { t: tt, door: o.doorAt(tt), bell: bellSwing(o.doorAt, t0, tt), sign: signSwing(o.doorAt, t0, tt) };
        }
        return { t, door: o.door ?? 0, bell: typeof o.bell === 'number' ? { a: o.bell, b: 0 } : o.bell ?? {}, sign: o.sign ?? {} };
    }
    // Where the view sees through the front (the door's opening, the transom's glass, the
    // window's sliver), on screen: what is outside is clipped to these
    function openings() {
        const c = cam('door'), pt = c.pt, D = DOOR, zo = FRONT.z;
        return [
            [pt([D.x1 - D.fr, D.transom[0], zo]), pt([D.x0 + D.fr, D.transom[0], zo]), pt([D.x0 + D.fr, -0.5, zo]), pt([D.x1 - D.fr, -0.5, zo])],
            [pt([D.x1 - D.fr, D.head - D.fr, FRONT.glass]), pt([D.x0 + D.fr, D.head - D.fr, FRONT.glass]), pt([D.x0 + D.fr, D.transom[1], FRONT.glass]), pt([D.x1 - D.fr, D.transom[1], FRONT.glass])],
            [[pt([PIER[0], 1, FRONT.inner])[0], -20], [W + 20, -20], [W + 20, H + 20], [pt([PIER[0], 1, FRONT.inner])[0], H + 20]],
        ];
    }

    // ---- the bell's ring: short ticks round it on the drawings where the clapper strikes (a hit
    // since the drawing before, t on twos), longer for a harder strike, in ink; a swing given
    // without its hits rings while its ring is up
    function ringTicks(g, t, deg, st, at) {
        let k;
        if (st.hits) {
            const v = st.hits.reduce((m, h) => (h[0] > t - 1 / 12 - 1e-6 && h[0] <= t + 1e-6 ? Math.max(m, h[2]) : m), 0);
            if (v < 0.6) return;
            k = clamp((v - 0.6) / 4);
        } else {
            const e = st.ring ?? 0;
            if (e < 0.1) return;
            k = clamp((e - 0.1) / 0.5);
        }
        const n = Math.floor(t * 12 + 1e-6), r = P.rng('vd/ring' + n), R = at.r;
        for (const side of [-1, 1]) {
            const m = 3;
            for (let i = 0; i < m; i++) {
                const a = (side < 0 ? Math.PI : 0) + side * (-0.55 + i * 0.55 + (r() - 0.5) * 0.25), r0 = R * (1.45 + 0.15 * r()), r1 = r0 + R * (0.45 + 0.5 * k + 0.15 * r());
                const p0 = [at.c[0] + Math.cos(a) * r0, at.c[1] + Math.sin(a) * r0 * 0.95], p1 = [at.c[0] + Math.cos(a) * r1, at.c[1] + Math.sin(a) * r1 * 0.95];
                Cel.line(g, [p0, p1], { w: Cel.LINE * (0.9 + 0.3 * k), taper: [0.35, 0.45], tip: 0.15, seed: 'tick' + n + side + i });
            }
        }
    }

    // ------------------------------------------------------------------ the light on the cast
    /**
     * A cel colour in the room's light: the tubes are a cool white, a touch green, and what they
     * do not reach is the paint times a violet. k: 0 lit, negative in shade (as Avenue.under).
     * o: { pass: 0…1 (the green light going by: a rim nearer the window), x: the figure's x }.
     */
    function under(col, k = 0, o = {}) {
        const c0 = P.C(col), kk = clamp(k, -1.3, 1.2), v = 0.95 + 0.1 * Math.max(0, kk);
        let out = mix([c0[0] * v * 0.975, c0[1] * v, c0[2] * v * 0.985], T.tube, 0.05 + 0.04 * Math.max(0, kk));
        if (kk < 0) out = mix(out, mix([c0[0] * 0.74, c0[1] * 0.69, c0[2] * 0.7], T.shade, 0.14), clamp(-kk));
        const ps = glowOf(o.pass) * clamp(1 - ((o.x ?? 0.8) - WIN.x1) / 2.4);
        if (ps > 0) out = mix([out[0] * (1 - 0.1 * ps), out[1] * (1 + 0.04 * ps), out[2] * (1 - 0.05 * ps)], T.green, 0.3 * ps);
        return out;
    }

    // >>> solo · the shop at night >>>
    // ------------------------------------------------------------------ the shop at night (the solo, bars 123–125)
    // The shop after closing, its tubes off, lit only by three television sets on at once that she
    // has carried out and set going on the floor in front of the left wall's shelving: a cel of the
    // room in the night's blue (the paint times the night's fill), and over it, set by set, the same
    // room as each screen lights it, tinted every drawing by what that screen shows.
    //
    // REFERENCES followed: photographs of Japanese neighbourhood rental shops of the late 80s and
    // 90s after hours (a low double-sided gondola of rental cases down the middle, black boxes with
    // paper sleeves, genre boards on the ceiling, the counter by the door with its till; the
    // fluorescent tubes off, the only light the demo sets and the street through the glass), and
    // stills of rooms lit by television in the anime of the time (the light comes in pools with a
    // hard edge, two or three steps of it, coloured by the picture, jumping when the picture cuts;
    // the faces turned to it lit, everything turned away the room's blue; the sets' own glass
    // bulging, scanlines, a halo round each screen). The sets are the three a shop had about: a
    // wood-grain 21-inch on an AV rack with the deck in it, a grey 14-inch, a red portable with a
    // handle and a rabbit-ear aerial. The exit sign is the green 避難口誘導灯 hung from the ceiling
    // with its running man and arrow, lit all night as the law has it.
    //
    // THE PLAN (the shop's metres; only this view paints these):
    //   the middle gondola: x 0.2…2.0, z 0.3…0.8, 1.45 high, two bays of 0.9 (uprights at 0.2, 1.1,
    //     2.0), boards at 0.1, 0.37, 0.64, 0.91, 1.18, its +z face full of spines; on top a header
    //     board and face-out covers. (Off the frames of the four day views: 'wall' sees x < 0.65 at
    //     z 1.6, 'door' and 'counter' look away from it)
    //   the left wall's shelving: x −2.4…−2.07, z 0.9…4.3, 2.05 high (behind the sets)
    //   the sets' line: from [−1.55, 1.95], facing n = (0.906, 0.423) (towards her and a little
    //     towards the camera), running along t = (−0.423, 0.906): the AV rack (0.42 high) with the
    //     21-inch on it and the portable on that, the 14-inch on the floor beside them
    //   piles of tapes on the floor round her, a case open with its cassette out, the remote
    //   the exit sign hung at [−0.62, 2.27, −1.05] over the door's side, facing the camera
    //   through the window (x −2.1…0.35, 0.7…2.5 up): the far side of the avenue at night, 7.2 m
    //     off (the bookshop and the café, shutters down, a vending machine lit, the column's
    //     lamps dimmed), as the door view's painting has it by day
    //
    // THE VIEW 'night': eye [0.35, 0.72, 4.05] (her eyes' height, seated), level, looking at 200°
    //   (towards the front, turned to the sets), f 960: the gondola on the left with him at its
    //   end, her in the middle with the window behind her head, the sets on the right.
    //   marks: akane [−0.2, 2.05] (sitting on the floor, facing the sets: face.akane, a heading in
    //          rad, 0 = +z, π/2 = +x), riku [0.05, 1.0] (standing, his left shoulder against the
    //          gondola's end upright, VIEWS.night.lean; face.riku turns him to her), cat [−0.58,
    //          2.33] on the floor against her right knee (catY its seat's height: 0, the floor)
    //   back(g, env, 'night', t, o): the night outside, the room, each set's light, the screens,
    //     then o.between(g, cam) (the cast), then the near piles of tapes in fore()
    //   fore(g, env, 'night', t, o): the piles of tapes nearer the camera than the cast
    //   VideoShop.tvLight(x, y, z, t) → L(col, k): the room's fill and the three screens' light at
    //     that place, k −1 turned from them … 1 facing them; L.dir the way to them
    //   VideoShop.night: { PLAN, screens(t) (each set's screen centre and its colour now), tint(t) }
    const NI = {
        isl: { x0: 0.2, x1: 2.0, z0: 0.3, z1: 0.8, top: 1.45, boards: [0.1, 0.37, 0.64, 0.91, 1.18], ups: [0.2, 1.1, 2.0], ut: 0.035 },
        lsh: { x0: -2.4, x1: -2.07, z0: 0.9, z1: 4.3, top: 2.05, boards: [0.12, 0.42, 0.72, 1.02, 1.32, 1.62] },
        o: [-1.55, 1.95], n: [0.906, 0.423], t: [-0.423, 0.906],
        cab: { s0: -0.4, s1: 0.4, d0: -0.22, d1: 0.2, h: 0.42 },
        exit: { x: -0.62, y: 2.27, z: -1.05, w: 0.44, h: 0.16, d: 0.06 },
        win: { x0: DOORWIN.x0, x1: DOORWIN.x1, y0: DOORWIN.sill, y1: DOORWIN.head, glass: FRONT.glass },
    };
    // the sets: s along the line, the foot's height, the case's size, how far its front stands out
    // along n, and the screen on its front (u across from the viewer's left, v down, fractions)
    const TVS = [
        { id: 'wood', s: 0.02, y0: 0.42, w: 0.66, h: 0.53, d: 0.47, front: 0.19, scr: [0.06, 0.72, 0.1, 0.86], show: 'bounce' },
        { id: 'grey', s: -0.74, y0: 0.0, w: 0.42, h: 0.38, d: 0.37, front: 0.18, scr: [0.12, 0.88, 0.09, 0.71], show: 'robot' },
        { id: 'red', s: 0.07, y0: 0.95, w: 0.32, h: 0.27, d: 0.26, front: 0.13, scr: [0.08, 0.66, 0.14, 0.86], show: 'sparkle' },
    ];
    VIEWS.night = {
        eye: [0.35, 0.72, 4.05], target: [0.35 + Math.sin((200 * Math.PI) / 180), 0.72, 4.05 + Math.cos((200 * Math.PI) / 180)], level: true, f: 960, cx: 720, cy: 600,
        // (the cat on the floor against her right knee: on her lap, which the camera does not see from
        // behind her, it stood in the air in front of her: «cats that float»)
        marks: { akane: [-0.2, 2.05], riku: [0.05, 1.0], cat: [-0.58, 2.33] },
        face: { akane: -1.41, riku: -0.23 }, catY: 0,
        lean: { upright: [0.2, 0.8], y0: 0, y1: 1.45, side: 'left' },
    };
    // the line's own frame: a place s along it, y up, d out along n
    const tv3 = (s, y, d) => [NI.o[0] + NI.t[0] * s + NI.n[0] * d, y, NI.o[1] + NI.t[1] * s + NI.n[1] * d];
    // a set's screen: its corners (tl, tr, br, bl as the viewer sees it: the viewer's right is +t) and its centre
    const scrOf = (tv) => {
        const [u0, u1, v0, v1] = tv.scr, sx = (u) => tv.s + (u - 0.5) * tv.w, yy = (v) => tv.y0 + tv.h * (1 - v), d = tv.front + 0.004;
        return { q: [tv3(sx(u0), yy(v0), d), tv3(sx(u1), yy(v0), d), tv3(sx(u1), yy(v1), d), tv3(sx(u0), yy(v1), d)], c: tv3(sx((u0 + u1) / 2), yy((v0 + v1) / 2), d), w: (u1 - u0) * tv.w, h: (v1 - v0) * tv.h };
    };
    const twosN = (t) => Math.floor(t * 12 + 1e-6);

    // ---------------------------------------------- what the screens show (three cartoons of our own)
    // Each is a 4:3 picture drawn every two frames: a cut every 1.6–2 s between two shots, and the
    // colour of the shot (what its light is) with a flicker that jumps on the drawings.
    const SHOWS = {
        // a round dog bouncing over a hill, squashed at each landing (shot 2: the same at sunset)
        bounce: {
            cut: 1.7,
            tint: (k, tw) => (k ? [255, 150, 80] : [130, 225, 235]),
            draw(g, w, h, tw, k) {
                const sky = k ? ['#f39a62', '#f8c98c'] : ['#6fb4e8', '#bfe2f6'];
                const gr = g.createLinearGradient(0, 0, 0, h);
                gr.addColorStop(0, sky[0]);
                gr.addColorStop(1, sky[1]);
                g.fillStyle = gr;
                g.fillRect(0, 0, w, h);
                if (k) { g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(w * 0.78, h * 0.5, h * 0.13, 0, 7); g.fill(); }
                for (let i = 0; i < 3; i++) {
                    const cx = ((i * 0.41 + tw * 0.006) % 1.3 - 0.15) * w, cy = h * (0.18 + 0.09 * i);
                    g.fillStyle = k ? '#ffd9b8' : '#ffffff';
                    for (const [dx, dy, r] of [[0, 0, 0.07], [0.06, 0.02, 0.055], [-0.06, 0.025, 0.05]]) { g.beginPath(); g.arc(cx + dx * w, cy + dy * h, r * h, 0, 7); g.fill(); }
                }
                g.fillStyle = k ? '#7a8a4a' : '#6cbf5a';
                g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * 0.7); g.quadraticCurveTo(w * 0.35, h * 0.52, w * 0.7, h * 0.68); g.quadraticCurveTo(w * 0.9, h * 0.75, w, h * 0.72); g.lineTo(w, h); g.fill();
                g.fillStyle = k ? '#5e6e3a' : '#4fa44a';
                for (let i = 0; i < 9; i++) { const x = (i / 9 + 0.03) * w, y = h * (0.78 + 0.04 * Math.sin(i * 2.1)); g.beginPath(); g.ellipse(x, y, w * 0.02, h * 0.012, 0, 0, 7); g.fill(); }
                // the dog: a hop every 12 drawings, squashed on the ground, stretched rising
                const ph = (tw % 12) / 12, air = Math.sin(ph * Math.PI), x = w * (0.2 + 0.6 * ((tw % 48) / 48)), gy = h * 0.66 - (x / w) * h * 0.04;
                const sq = ph < 0.08 || ph > 0.92 ? 1 : 0, y = gy - air * h * 0.28, sx = sq ? 1.3 : 0.9 + 0.1 * air, sy = sq ? 0.72 : 1.12 - 0.12 * air, r = h * 0.14;
                g.fillStyle = 'rgba(40,60,30,0.35)'; g.beginPath(); g.ellipse(x, gy + r * 0.15, r * (1.2 - 0.5 * air), r * 0.22, 0, 0, 7); g.fill();
                g.save(); g.translate(x, y); g.scale(sx, sy);
                // (a cartoon's own ink line round it, so that it reads against the white clouds)
                g.strokeStyle = '#3a2630'; g.lineWidth = r * 0.09;
                g.fillStyle = '#f0a050'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * r * 0.75, -r * 1.55, r * 0.28, r * 0.5, sd * (0.5 + air * 0.6), 0, 7); g.fill(); g.stroke(); }
                g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, -r, r, 0, 7); g.fill(); g.stroke();
                g.fillStyle = '#f0a050';
                g.beginPath(); g.ellipse(r * 0.35, -r * 0.8, r * 0.32, r * 0.26, 0, 0, 7); g.fill();
                g.fillStyle = '#2a2430'; for (const ex of [-0.32, 0.28]) { g.beginPath(); g.ellipse(ex * r, -r * 1.15, r * 0.09, r * 0.15, 0, 0, 7); g.fill(); }
                g.beginPath(); g.arc(0, -r * 0.78, r * 0.1, 0, 7); g.fill();
                g.fillStyle = '#e8506a'; g.beginPath(); g.ellipse(0, -r * 0.55, r * 0.12, r * (sq ? 0.05 : 0.12), 0, 0, 7); g.fill();
                g.restore();
            },
        },
        // a red tin robot on a teal moon under the stars, arms going up and down, its bulb blinking
        // (shot 2: it flies through a violet sky, a rocket's flame under it)
        robot: {
            cut: 2.0,
            tint: (k, tw) => (k ? [255, 170, 70] : [80, 220, 200]),
            draw(g, w, h, tw, k) {
                g.fillStyle = k ? '#3b2a78' : '#16485a';
                g.fillRect(0, 0, w, h);
                for (let i = 0; i < 26; i++) {
                    const x = h1(41, i) * w, y = ((h1(42, i) + (k ? tw * 0.03 : 0)) % 1) * h, on = (tw + i) % 5 !== 0;
                    if (on) { g.fillStyle = '#fff6c8'; g.fillRect(x - 1.5, y - 1.5, 3, 3); }
                }
                g.fillStyle = k ? '#5a4a9a' : '#2f7a78';
                g.beginPath(); g.ellipse(w * 0.5, h * 1.05, w * 0.75, h * 0.25, 0, 0, 7); g.fill();
                const bob = (tw % 4 < 2 ? 0 : 1) * h * 0.012, cx = w * (k ? 0.3 + 0.4 * ((tw % 24) / 24) : 0.5), cy = h * (k ? 0.4 - 0.06 * Math.sin(tw * 0.5) : 0.52) + bob, u = h * 0.14;
                if (k) {
                    const fl = 0.8 + 0.4 * ((tw % 2) ? 1 : 0);
                    g.fillStyle = '#ffb040'; g.beginPath(); g.moveTo(cx - u * 0.5, cy + u * 1.6); g.lineTo(cx + u * 0.5, cy + u * 1.6); g.lineTo(cx, cy + u * (2.6 + fl)); g.fill();
                    g.fillStyle = '#fff2b0'; g.beginPath(); g.moveTo(cx - u * 0.25, cy + u * 1.6); g.lineTo(cx + u * 0.25, cy + u * 1.6); g.lineTo(cx, cy + u * (2.0 + fl * 0.5)); g.fill();
                }
                g.fillStyle = '#d8403a'; g.fillRect(cx - u, cy - u * 0.2, u * 2, u * 1.8);
                g.fillStyle = '#f0f0e8'; g.fillRect(cx - u * 0.55, cy + u * 0.2, u * 1.1, u * 0.8);
                for (let i = 0; i < 3; i++) { g.fillStyle = ['#ffd84a', '#5ad0e8', '#7ae070'][i]; g.beginPath(); g.arc(cx - u * 0.3 + i * u * 0.3, cy + u * 0.6, u * 0.1, 0, 7); g.fill(); }
                g.fillStyle = '#e8e4dc'; g.fillRect(cx - u * 0.8, cy - u * 1.5, u * 1.6, u * 1.25);
                const blink = tw % 16 === 0;
                g.fillStyle = '#20202c'; for (const ex of [-0.35, 0.35]) g.fillRect(cx + ex * u - u * 0.14, cy - u * 1.05, u * 0.28, blink ? u * 0.06 : u * 0.32);
                g.fillRect(cx - u * 0.3, cy - u * 0.55, u * 0.6, u * 0.08);
                g.strokeStyle = '#c8c4bc'; g.lineWidth = u * 0.08; g.beginPath(); g.moveTo(cx, cy - u * 1.5); g.lineTo(cx, cy - u * 1.95); g.stroke();
                g.fillStyle = tw % 6 < 3 ? '#ff5a4a' : '#7a2a2a'; g.beginPath(); g.arc(cx, cy - u * 2.0, u * 0.14, 0, 7); g.fill();
                const arm = (tw % 8 < 4 ? -1 : 1) * 0.6;
                g.strokeStyle = '#d8403a'; g.lineWidth = u * 0.3; g.lineCap = 'round';
                for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * u, cy + u * 0.1); g.lineTo(cx + sd * u * 1.7, cy + u * (0.2 + sd * arm)); g.stroke(); }
                if (!k) { const st = tw % 8 < 4 ? 0.12 : -0.12; g.fillStyle = '#9a9488'; g.fillRect(cx - u * (0.8 + st), cy + u * 1.6, u * 0.5, u * 0.6); g.fillRect(cx + u * (0.3 - st), cy + u * 1.6, u * 0.5, u * 0.6); }
            },
        },
        // a magical girl's transformation: a burst of pink rays turning, ribbons round a spinning
        // figure, sparkles twinkling on the drawings, a white flash at every cut
        sparkle: {
            cut: 1.6,
            tint: (k, tw) => (tw % 10 === 0 ? [255, 235, 250] : k ? [180, 110, 255] : [255, 110, 190]),
            draw(g, w, h, tw, k) {
                const cx = w * 0.5, cy = h * 0.5, R = Math.hypot(w, h);
                g.fillStyle = k ? '#7a4ac8' : '#e2509a';
                g.fillRect(0, 0, w, h);
                const rot = tw * 0.09;
                for (let i = 0; i < 14; i++) {
                    const a0 = rot + (i / 14) * Math.PI * 2, a1 = a0 + Math.PI / 14;
                    g.fillStyle = i % 2 ? (k ? '#9a6ae0' : '#f27ab4') : (k ? '#b88af0' : '#ff9ccb');
                    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); g.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); g.fill();
                }
                const gr = g.createRadialGradient(cx, cy, 0, cx, cy, h * 0.45);
                gr.addColorStop(0, 'rgba(255,250,255,0.95)'); gr.addColorStop(1, 'rgba(255,250,255,0)');
                g.fillStyle = gr; g.fillRect(0, 0, w, h);
                // the figure turning (its width the cosine of its turn), a ribbon round it
                const sp = Math.cos(tw * 0.55), fw = Math.max(0.12, Math.abs(sp)), u = h * 0.1;
                g.save(); g.translate(cx, cy + u * 0.3); g.scale(fw, 1);
                g.fillStyle = '#ffffff';
                g.beginPath(); g.arc(0, -u * 1.6, u * 0.5, 0, 7); g.fill();
                g.beginPath(); g.moveTo(-u * 0.25, -u * 1.1); g.lineTo(u * 0.25, -u * 1.1); g.lineTo(u * 0.9, u * 0.9); g.lineTo(-u * 0.9, u * 0.9); g.fill();
                g.fillRect(-u * 0.32, u * 0.9, u * 0.18, u * 0.9); g.fillRect(u * 0.14, u * 0.9, u * 0.18, u * 0.9);
                g.fillStyle = '#ffe0f0'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * u * 0.65, -u * 1.75, u * 0.2, u * 0.55, sd * 0.4, 0, 7); g.fill(); }
                g.restore();
                g.strokeStyle = k ? '#ffe8a0' : '#fff5a8'; g.lineWidth = u * 0.16; g.lineCap = 'round';
                g.beginPath();
                for (let i = 0; i <= 40; i++) { const a = rot * 2 + (i / 40) * Math.PI * 3.2, r = u * (0.4 + i * 0.045), x = cx + Math.cos(a) * r * 1.4, y = cy + Math.sin(a) * r * 0.5 + (i - 20) * u * 0.06; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
                g.stroke();
                for (let i = 0; i < 9; i++) {
                    const x = (0.1 + 0.8 * h1(61, i + 9 * (tw % 3))) * w, y = (0.1 + 0.8 * h1(62, i + 9 * (tw % 3))) * h, r = u * (0.25 + 0.35 * h1(63, i + tw));
                    g.fillStyle = '#fffbe0';
                    g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.18, y - r * 0.18); g.lineTo(x + r, y); g.lineTo(x + r * 0.18, y + r * 0.18); g.lineTo(x, y + r); g.lineTo(x - r * 0.18, y + r * 0.18); g.lineTo(x - r, y); g.lineTo(x - r * 0.18, y - r * 0.18); g.fill();
                }
                if (tw % 10 === 0) { g.fillStyle = 'rgba(255,250,255,0.75)'; g.fillRect(0, 0, w, h); }
            },
        },
    };
    // what a set shows at t: the shot (0 or 1), the drawing, its light's colour and how strong
    // (a flicker that jumps on the drawings, deeper at a cut)
    const showAt = (tv, i, t) => {
        const S = SHOWS[tv.show], tw = twosN(t), ph = t / S.cut + i * 0.37, k = Math.floor(ph) % 2;
        const fresh = (ph - Math.floor(ph)) * S.cut < 0.17, fl = 0.86 + 0.14 * h1(800 + i, tw) - (fresh ? 0.12 : 0);
        return { S, tw, k, tint: S.tint(k, tw), amp: fl };
    };
    const scr = {};
    function screenPic(i, t) {
        const tv = TVS[i], st = showAt(tv, i, t), w = 256, h = 192;
        if (!scr[i]) { scr[i] = document.createElement('canvas'); scr[i].width = w; scr[i].height = h; }
        const g = scr[i].getContext('2d');
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'source-over';
        g.globalAlpha = 1;
        g.filter = 'none';
        st.S.draw(g, w, h, st.tw, st.k);
        // the tube: its scanlines, a soft bloom of the picture over itself, the edges darker
        g.fillStyle = 'rgba(10,12,24,0.22)';
        for (let y = 0; y < h; y += 3) g.fillRect(0, y, w, 1.2);
        const vg = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.85);
        vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,10,30,0.45)');
        g.fillStyle = vg; g.fillRect(0, 0, w, h);
        return scr[i];
    }

    // ---------------------------------------------- the light (computed once: where each source reaches)
    // A coarse model of the room (its planes, the gondola, the counter, the shelving, the rack and
    // the sets, the piles, and the cast as boxes that only cast shadows) is ray-cast at a third of
    // the frame's resolution: what each pixel sees, and how much of each screen (and of the window's
    // night) reaches it, two samples a screen for a soft shadow. The amounts are put in steps, as a
    // background painter lays light, and each becomes a mask.
    const PILES = [
        { id: 'p1', x: 0.32, z: 2.32, rot: 0.3, n: 7, near: true },
        { id: 'p2', x: 0.48, z: 1.72, rot: -0.2, n: 4 },
        { id: 'p3', x: -0.62, z: 1.62, rot: 0.9, n: 5 },
        { id: 'p4', x: -0.78, z: 2.5, rot: 0.15, n: 3, near: true },
        { id: 'p5', x: 1.05, z: 2.55, rot: -0.5, n: 9, near: true },
        { id: 'p6', x: 0.92, z: 1.25, rot: 0.6, n: 6 },
        { id: 'p7', x: -1.0, z: 2.95, rot: 1.2, n: 2, near: true },
        { id: 'p8', x: 1.45, z: 1.55, rot: 0.05, n: 4 },
    ];
    const LCASE = { L: 0.205, W: 0.125, th: 0.028 };   // a rental case, lying
    // the loose things: a case lying open with its cassette out, the remote
    const LOOSE = { open: { x: 0.12, z: 2.6, rot: 2.6 }, cassette: { x: -0.02, z: 2.75, rot: 2.3 }, remote: { x: -0.5, z: 2.42, rot: 0.4 } };
    const boxesOf = () => {
        const B = [], I = NI.isl, L2 = NI.lsh, C0 = ROOM.counter;
        const ab = (x0, x1, y0, y1, z0, z1, o = {}) => B.push({ c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], h: [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], ca: 1, sa: 0, ...o });
        const ob = (c, h, ang, o = {}) => B.push({ c, h, ca: Math.cos(ang), sa: Math.sin(ang), ...o });
        ab(I.x0, I.x1, 0, I.top, I.z0, I.z1);
        ab(L2.x0, L2.x1, 0, L2.top, L2.z0, L2.z1);
        ab(C0.x0, C0.x1, 0, C0.top, C0.z0, C0.z1);
        // the rack and the sets, turned with the line (their local x along t, z along n)
        const ang = Math.atan2(NI.t[1], NI.t[0]);   // the angle of t from +x, in the x–z plane
        const cab = NI.cab, mid = tv3((cab.s0 + cab.s1) / 2, cab.h / 2, (cab.d0 + cab.d1) / 2);
        ob(mid, [(cab.s1 - cab.s0) / 2, cab.h / 2, (cab.d1 - cab.d0) / 2], ang);
        for (const tv of TVS) ob(tv3(tv.s, tv.y0 + tv.h / 2, tv.front - tv.d / 2), [tv.w / 2, tv.h / 2, tv.d / 2], ang, { tv: tv.id });
        for (const p of PILES) ob([p.x, (p.n * LCASE.th) / 2, p.z], [LCASE.L / 2, (p.n * LCASE.th) / 2, LCASE.W / 2], p.rot);
        // the cast, for their shadows only
        const m = VIEWS.night.marks;
        ab(m.akane[0] - 0.2, m.akane[0] + 0.2, 0, 0.14, m.akane[1] - 0.22, m.akane[1] + 0.22, { occ: true });
        ab(m.akane[0] - 0.1, m.akane[0] + 0.1, 0.14, 0.6, m.akane[1] - 0.15, m.akane[1] + 0.15, { occ: true });
        ab(m.akane[0] - 0.07, m.akane[0] + 0.07, 0.6, 0.84, m.akane[1] - 0.08, m.akane[1] + 0.08, { occ: true });
        ab(m.riku[0] - 0.1, m.riku[0] + 0.1, 0, 0.85, m.riku[1] - 0.09, m.riku[1] + 0.09, { occ: true });
        ab(m.riku[0] - 0.16, m.riku[0] + 0.16, 0.85, 1.48, m.riku[1] - 0.1, m.riku[1] + 0.1, { occ: true });
        ab(m.riku[0] - 0.08, m.riku[0] + 0.08, 1.48, 1.72, m.riku[1] - 0.09, m.riku[1] + 0.09, { occ: true });
        return B;
    };
    // a ray against a box turned about y (local x = its first axis): the distance in, and the normal
    function hitBox(b, o, d) {
        const ox = o[0] - b.c[0], oy = o[1] - b.c[1], oz = o[2] - b.c[2];
        const lx = ox * b.ca + oz * b.sa, lz = -ox * b.sa + oz * b.ca, dx = d[0] * b.ca + d[2] * b.sa, dz = -d[0] * b.sa + d[2] * b.ca;
        const lo = [lx, oy, lz], ld = [dx, d[1], dz];
        let t0 = -1e9, t1 = 1e9, ax = -1, sg = 0;
        for (let k = 0; k < 3; k++) {
            if (Math.abs(ld[k]) < 1e-9) { if (Math.abs(lo[k]) > b.h[k]) return null; continue; }
            let a = (-b.h[k] - lo[k]) / ld[k], c = (b.h[k] - lo[k]) / ld[k], s = -1;
            if (a > c) { const tmp = a; a = c; c = tmp; s = 1; }
            if (a > t0) { t0 = a; ax = k; sg = s; }
            if (c < t1) t1 = c;
            if (t0 > t1) return null;
        }
        if (t1 < 1e-4 || t0 < 1e-4) return null;
        const nl = [0, 0, 0];
        nl[ax] = sg;
        return { t: t0, n: [nl[0] * b.ca - nl[2] * b.sa, nl[1], nl[0] * b.sa + nl[2] * b.ca], b };
    }
    // the room's planes: the floor, the ceiling, the walls; the front's openings let the ray out
    function hitRoom(o, d) {
        let best = null;
        const pl = (axis, v, n, test) => {
            if (Math.abs(d[axis]) < 1e-9) return;
            const t = (v - o[axis]) / d[axis];
            if (t <= 1e-4 || (best && t >= best.t)) return;
            const p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
            if (test && !test(p)) return;
            best = { t, n, p, out: false };
        };
        pl(1, 0, [0, 1, 0]);
        pl(1, ROOM.ceil, [0, -1, 0]);
        pl(0, ROOM.x0, [1, 0, 0]);
        pl(0, ROOM.x1, [-1, 0, 0]);
        pl(2, ROOM.back, [0, 0, -1]);
        pl(2, FRONT.inner, [0, 0, 1]);
        if (best && best.n[2] === 1) {
            const p = best.p, inWin = p[0] > NI.win.x0 && p[0] < NI.win.x1 && p[1] > NI.win.y0 && p[1] < NI.win.y1, inDoor = p[0] > DOOR.x0 && p[0] < DOOR.x1 && p[1] < DOOR.head;
            best.out = inWin || inDoor;
        }
        return best;
    }
    const LIGHTS = () => {
        const out = TVS.map((tv) => {
            const S = scrOf(tv), nn = [NI.n[0], 0, NI.n[1]], pts = [0.25, 0.75].map((u) => { const a = S.q[0], b = S.q[1], cc = S.q[2], dd = S.q[3], top = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], bot = [lerp(dd[0], cc[0], u), lerp(dd[1], cc[1], u), lerp(dd[2], cc[2], u)]; return [(top[0] + bot[0]) / 2 + nn[0] * 0.03, (top[1] + bot[1]) / 2, (top[2] + bot[2]) / 2 + nn[2] * 0.03]; });
            return { pts, n: nn, d0: 0.25 + 1.0 * Math.sqrt(S.w * S.h), tv: tv.id };
        });
        // the window's night as a soft source across the glass, weak and cold
        const W2 = NI.win, wp = [];
        for (const u of [0.2, 0.5, 0.8]) for (const v of [0.35, 0.75]) wp.push([lerp(W2.x0, W2.x1, u), lerp(W2.y0, W2.y1, v), FRONT.inner + 0.02]);
        // (the street's lamps are high: its light comes in falling, onto the floor and the near sides)
        out.push({ pts: wp, n: [0, -0.5 / Math.hypot(1, 0.5), 1 / Math.hypot(1, 0.5)], d0: 2.4, win: true });
        return out;
    };
    const MW = 480, MH = 360;
    let LIGHTMAP = null;
    function lightMap() {
        if (LIGHTMAP) return LIGHTMAP;
        const c = cam('night'), B = boxesOf(), Ls = LIGHTS(), E = c.eye, fw = c.fwd, f = VIEWS.night.f, cx = VIEWS.night.cx, cy = VIEWS.night.cy;
        // the camera's right (the world is left-handed: found from the projection itself)
        let R = [fw[2], 0, -fw[0]];
        { const p = c.P({ x: E[0] + fw[0] + R[0] * 0.1, y: E[1], z: E[2] + fw[2] + R[2] * 0.1 }); if (p.x < cx) R = R.map((v) => -v); }
        const vals = Ls.map(() => new Float32Array(MW * MH)), kind = new Uint8Array(MW * MH);
        const solid = B.filter((b) => !b.occ);
        const shadowed = (p, q, skipTv) => {
            const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(d[0], d[1], d[2]), u = [d[0] / L, d[1] / L, d[2] / L];
            for (const b of B) { if (skipTv && b.tv === skipTv) continue; const h = hitBox(b, p, u); if (h && h.t < L - 0.02) return true; }
            return false;
        };
        for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
            const X = ((i + 0.5) * W) / MW, Y = ((j + 0.5) * H) / MH, a = (X - cx) / f, bb = -(Y - cy) / f;
            const d0 = [fw[0] + R[0] * a, fw[1] + bb, fw[2] + R[2] * a], dl = Math.hypot(d0[0], d0[1], d0[2]), d = [d0[0] / dl, d0[1] / dl, d0[2] / dl];
            let hit = hitRoom(E, d);
            for (const b of solid) { const h = hitBox(b, E, d); if (h && (!hit || h.t < hit.t)) hit = { t: h.t, n: h.n, out: false, tv: h.b.tv }; }
            const k = j * MW + i;
            if (!hit || hit.out) { kind[k] = 1; continue; }
            const p = [E[0] + d[0] * hit.t + hit.n[0] * 0.003, E[1] + d[1] * hit.t + hit.n[1] * 0.003, E[2] + d[2] * hit.t + hit.n[2] * 0.003];
            Ls.forEach((Lt, li) => {
                let e = 0;
                for (const q of Lt.pts) {
                    const v = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], dd = Math.hypot(v[0], v[1], v[2]), u = [v[0] / dd, v[1] / dd, v[2] / dd];
                    const lam = u[0] * hit.n[0] + u[1] * hit.n[1] + u[2] * hit.n[2], lob = -(u[0] * Lt.n[0] + u[1] * Lt.n[1] + u[2] * Lt.n[2]);
                    if (lam <= 0 || lob <= 0) continue;
                    if (hit.tv && hit.tv === Lt.tv) continue;
                    if (shadowed(p, q, Lt.tv)) continue;
                    // (a screen's light falls off as 1/d here, not 1/d²: the painter's pool reaches the
                    // shelves; on the floor it closes faster, 1/d^1.7, so that the empty boards by the lens
                    // stay in the dark; the window's is a broad soft source and keeps 1/d²; a ceiling gets
                    // little of a screen that faces across the room)
                    e += Lt.win ? (hit.n[1] > 0.5 ? (lam * lob * lob * Lt.d0 * Lt.d0) / (dd * dd) : 0) : (lam * Math.pow(lob, 1.5) * Lt.d0 * (hit.n[1] < -0.5 ? 0.35 : 1)) / (hit.n[1] > 0.5 ? Math.pow(dd, 1.7) : dd);
                }
                vals[li][k] = e / Lt.pts.length;
            });
        }
        // in steps, with a wavering edge (the painter's), then to a mask canvas
        const masks = vals.map((v, li) => {
            const cv = document.createElement('canvas');
            cv.width = MW;
            cv.height = MH;
            const g = cv.getContext('2d'), im = g.createImageData(MW, MH), win = Ls[li].win;
            for (let k = 0; k < MW * MH; k++) {
                const x = k % MW, y = Math.floor(k / MW), e = v[k];
                if (kind[k] || e <= 0) continue;
                const ew = e * (1 + 0.1 * P.n1(91 + li, x * 0.03 + y * 0.011));
                const st = win ? (ew < 0.12 ? 0 : ew < 0.35 ? 0.3 : 0.6) : ew < 0.05 ? 0 : ew < 0.1 ? 0.22 : ew < 0.2 ? 0.45 : ew < 0.38 ? 0.72 : 1;
                im.data[k * 4 + 3] = Math.round(255 * st);
                im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = 255;
            }
            g.putImageData(im, 0, 0);
            return cv;
        });
        return (LIGHTMAP = { masks, Ls });
    }

    // ---------------------------------------------- painting (the paint as it is, before any light)
    const pt3 = (c, p) => c.pt(p);
    const Q3 = (g, c, pts, col, o) => { const q = c.poly(pts); if (q.length > 2) P.area(g, q, col, o); };
    const R3 = (g, c, a, b, col, w, o = {}) => { const s = c.seg(a, b); if (s) P.rule(g, s[0], s[1], col, w, { dry: 0.15, ...o }); };
    // a picture on a plane in the world: o3 its top-left corner, u3 across, v3 down; mapped in
    // strips so that a long plane keeps its perspective
    function lay3(g, c, src, o3, u3, v3, nu = 1, nv = 1) {
        const P3 = (u, v) => [o3[0] + u3[0] * u + v3[0] * v, o3[1] + u3[1] * u + v3[1] * v, o3[2] + u3[2] * u + v3[2] * v];
        // (a picture seen from behind would read mirrored: run it the other way along u)
        { const a = P3(0.5, 0.5), b = P3(0.55, 0.5), d = P3(0.5, 0.55); if (c.depth(a) > 0.15) { const A2 = c.pt(a), B2 = c.pt(b), D2 = c.pt(d); if ((B2[0] - A2[0]) * (D2[1] - A2[1]) - (B2[1] - A2[1]) * (D2[0] - A2[0]) < 0) return lay3(g, c, src, P3(1, 0), u3.map((v) => -v), v3, nu, nv); } }
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
            const u0 = i / nu, u1 = (i + 1) / nu, v0 = j / nv, v1 = (j + 1) / nv, cs = [P3(u0, v0), P3(u1, v0), P3(u1, v1), P3(u0, v1)];
            if (cs.some((p) => c.depth(p) < 0.15)) continue;
            Motion.quad(g, src, cs.map((p) => c.pt(p)), 2, { x: u0 * src.width, y: v0 * src.height, w: (u1 - u0) * src.width, h: (v1 - v0) * src.height });
        }
    }
    const ART2 = {};
    const art = (key, w, h, paint) => {
        if (ART2[key]) return ART2[key];
        const cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        paint(cv.getContext('2d'), w, h);
        return (ART2[key] = cv);
    };
    // a row of spines as one picture, 400 px a metre, the row's first case at its left
    function rowArt(key, len, genre, n0) {
        const S = 400, hh = Math.round(SH.ch * S) + 6;
        return art('night/row/' + key, Math.round(len * S), hh, (g) => {
            const row = packRow('vs/night/' + key, 0, len, genre, n0);
            for (const cs of row) {
                const x = cs.x0 * S, w = (cs.x1 - cs.x0) * S;
                if (cs.gap) {
                    flat(g, rect(x, 0, x + w, hh), T.recessDeep);
                    if (cs.tag) { flat(g, rect(x + w * 0.15, hh * 0.55, x + w * 0.85, hh * 0.78), T.paper); text(g, '貸出中', x + w * 0.2, hh * 0.58, w * 0.22, w * 0.2, { col: T.red, seed: 'vn/tag' + key + x }); }
                    continue;
                }
                g.save();
                g.translate(x, 6 + (cs.dh ?? 0) * S);
                spineSmall(g, cs.sp, w, hh - 6);
                g.restore();
            }
            // the hollow over the cases' heads
            P.grade(g, rect(0, 0, len * S, 8), [0, 0], [0, 8], [T.recessDeep, T.recess], { seed: 'vn/hol' + key, drift: 0.02 });
        });
    }
    // a case's sleeve, its front (the picture side): the shop's sticker and our own title
    function sleeveArt(sp) {
        return art('night/sleeve/' + sp.seed, 96, 158, (g, w, h) => {
            const body = T[sp.body], top = T[sp.top];
            P.area(g, rect(0, 0, w, h), body, { seed: sp.seed, wob: 0.2, drift: 0.03 });
            if (sp.layout % 2) { flat(g, rect(0, 0, w, h * 0.22), top); flat(g, rect(0, h * 0.86, w, h), T[sp.foot]); }
            else flat(g, rect(w * 0.08, h * 0.08, w * 0.92, h * 0.6), T[sp.panel]);
            flat(g, P.oval(w * 0.5, h * 0.42, w * 0.24, w * 0.24, 12), T[sp.ec]);
            mark(g, sp.mark, w * 0.5, h * 0.42, w * 0.16, T[sp.mc], T[sp.ec]);
            const n = units(sp.title.replace(' ', '')), cell = Math.min(w * 0.8 / Math.max(1, n), h * 0.1);
            text(g, sp.title.replace(' ', ''), (w - n * cell) / 2, h * 0.68, cell, cell, { col: sp.layout % 2 ? T[sp.ink] : T.ink, seed: sp.seed + 3, wk: 0.14 });
            flat(g, rect(w * 0.7, h * 0.03, w * 0.95, h * 0.13), T[GENRE[sp.genre]]);
            flat(g, rect(0, 0, w * 0.05, h), T.paper, 0.4);
        });
    }
    // a spine lying on its side
    function spineFlat(sp) {
        return art('night/spinef/' + sp.seed, 120, 18, (g, w, h) => {
            g.save();
            g.translate(0, h);
            g.rotate(-Math.PI / 2);
            spineSmall(g, sp, h, w);
            g.restore();
        });
    }
    // one rental case lying flat: centre, the height of its foot, its turn (its length along
    // (cos, sin)); the sides that face the eye, its sleeve on top
    function caseFlat(g, c, x, y0, z, rot, sp, seed, open = false) {
        const ca = Math.cos(rot), sa = Math.sin(rot), A = [ca, 0, sa], Bv = [-sa, 0, ca], L2 = LCASE.L / 2, W2 = LCASE.W / 2, th = LCASE.th, E = c.eye;
        const at = (a, b, y) => [x + A[0] * a + Bv[0] * b, y, z + A[2] * a + Bv[2] * b];
        const sides = [[A, L2, Bv, W2, 'end'], [A.map((v) => -v), L2, Bv, W2, 'end'], [Bv, W2, A, L2, 'spine'], [Bv.map((v) => -v), W2, A, L2, 'edge']];
        for (const [n, a, along, len, kd] of sides) {
            const m = [x + n[0] * a, y0 + th / 2, z + n[2] * a];
            if ((E[0] - m[0]) * n[0] + (E[2] - m[2]) * n[2] <= 0) continue;
            const p0 = [m[0] - along[0] * len, y0 + th, m[2] - along[2] * len], p1 = [m[0] + along[0] * len, y0 + th, m[2] + along[2] * len];
            const quad4 = [p0, p1, [p1[0], y0, p1[2]], [p0[0], y0, p0[2]]];
            Q3(g, c, quad4, kd === 'spine' ? T[sp.body] : tone(T.black, kd === 'end' ? 0.04 : 0), { seed: seed + kd + a, flat: true, wob: 0.15 });
            if (kd === 'spine' && c.scaleAt(m) > 160) lay3(g, c, spineFlat(sp), p0, [p1[0] - p0[0], 0, p1[2] - p0[2]], [0, -th, 0], 2);
            if (kd === 'edge') for (const f of [0.3, 0.7]) R3(g, c, [p0[0] + (p1[0] - p0[0]) * 0, y0 + th * f, p0[2]], [p1[0], y0 + th * f, p1[2]], T.recess, 0.9, { alpha: 0.6, seed: seed + 'ed' + f });
        }
        if (E[1] > y0 + th) {
            const o3 = at(-L2, -W2, y0 + th + 0.0005);
            if (open) Q3(g, c, [at(-L2, -W2, y0 + th), at(L2, -W2, y0 + th), at(L2, W2, y0 + th), at(-L2, W2, y0 + th)], T.black, { seed: seed + 'in', flat: true, wob: 0.1 });
            else lay3(g, c, sleeveArt(sp), o3, [Bv[0] * LCASE.W, 0, Bv[2] * LCASE.W], [A[0] * LCASE.L, 0, A[2] * LCASE.L], 1, 2);
            const e0 = at(-L2, -W2, y0 + th), e1 = at(L2, -W2, y0 + th);
            R3(g, c, e0, e1, T.paper, 0.8, { alpha: 0.35, seed: seed + 'hi' });
        }
    }
    function pile(g, c, p) {
        const r = P.rng('vn/pile/' + p.id), genres = Object.keys(TITLES);
        for (let i = 0; i < p.n; i++) {
            const sp = specOf(r, genres[Math.floor(r() * genres.length)], 300 + i), jx = (r() - 0.5) * 0.02, jz = (r() - 0.5) * 0.02, jr = (r() - 0.5) * 0.22;
            caseFlat(g, c, p.x + jx, i * LCASE.th, p.z + jz, p.rot + jr, sp, 'vn/c' + p.id + i);
        }
    }
    // the open case and its cassette, the remote
    function loose(g, c) {
        const r = P.rng('vn/loose'), o = LOOSE.open, sp = specOf(r, 'anime', 512);
        sp.title = 'ポン ト タロー';
        caseFlat(g, c, o.x, 0, o.z, o.rot, sp, 'vn/open', true);
        // its lid, open flat beside it: the sleeve's back (a synopsis in lines)
        const ca = Math.cos(o.rot), sa = Math.sin(o.rot), off = [-sa * LCASE.W, 0, ca * LCASE.W], L2 = LCASE.L / 2, W2 = LCASE.W / 2;
        const at = (a, b) => [o.x + off[0] + ca * a - sa * b, 0.004, o.z + off[2] + sa * a + ca * b];
        Q3(g, c, [at(-L2, -W2), at(L2, -W2), at(L2, W2), at(-L2, W2)], T.paper, { seed: 'vn/lid', flat: true, wob: 0.12 });
        for (let k = 0; k < 7; k++) R3(g, c, at(-L2 + 0.02, -W2 + 0.02 + k * 0.012), at(L2 * (k % 3 === 2 ? 0.2 : 0.8), -W2 + 0.02 + k * 0.012), T.ink, 0.9, { alpha: 0.55, seed: 'vn/syn' + k });
        Q3(g, c, [at(-L2 + 0.015, W2 - 0.05), at(-L2 + 0.07, W2 - 0.05), at(-L2 + 0.07, W2 - 0.012), at(-L2 + 0.015, W2 - 0.012)], T[sp.top], { seed: 'vn/lidp', flat: true });
        // the cassette: black, its two reel windows, the label on its back edge
        const k = LOOSE.cassette, kc = Math.cos(k.rot), ks = Math.sin(k.rot), CL = 0.0935, CW = 0.051, ch = 0.025;
        const kat = (a, b, y) => [k.x + kc * a - ks * b, y, k.z + ks * a + kc * b];
        const E = c.eye;
        for (const [a0, b0, a1, b1, nx, nz] of [[-CL, CW, CL, CW, -ks, kc], [CL, -CW, CL, CW, kc, ks], [-CL, -CW, CL, -CW, ks, -kc], [-CL, -CW, -CL, CW, -kc, -ks]]) {
            const m = kat((a0 + a1) / 2, (b0 + b1) / 2, ch / 2);
            if ((E[0] - m[0]) * nx + (E[2] - m[2]) * nz <= 0) continue;
            Q3(g, c, [kat(a0, b0, ch), kat(a1, b1, ch), kat(a1, b1, 0), kat(a0, b0, 0)], tone(T.black, -0.02), { seed: 'vn/kc' + a0 + b0, flat: true, wob: 0.1 });
            if (Math.abs(b0 - b1) < 1e-6 && b0 > 0) {
                const lab = art('night/cassette', 160, 26, (gg, w, h) => { flat(gg, rect(0, 0, w, h), T.paper); flat(gg, rect(0, 0, w, h * 0.25), T.pink); text(gg, 'ポンタロー', w * 0.12, h * 0.33, h * 0.55, h * 0.55, { col: T.navy, seed: 'vn/klab' }); });
                lay3(g, c, lab, kat(-CL * 0.85, CW + 0.0005, ch * 0.85), [kc * CL * 1.7, 0, ks * CL * 1.7], [0, -ch * 0.7, 0], 2);
            }
        }
        Q3(g, c, [kat(-CL, -CW, ch), kat(CL, -CW, ch), kat(CL, CW, ch), kat(-CL, CW, ch)], T.black, { seed: 'vn/kt', flat: true, wob: 0.1 });
        for (const a of [-0.042, 0.042]) {
            const ring = P.oval(0, 0, 1, 1, 14).map(([u, v]) => c.pt(kat(a + u * 0.017, v * 0.017, ch + 0.0005)));
            flat(g, ring, T.recess);
            const hub = P.oval(0, 0, 1, 1, 10).map(([u, v]) => c.pt(kat(a + u * 0.007, v * 0.007, ch + 0.001)));
            flat(g, hub, T.paper);
        }
        Q3(g, c, [kat(-0.022, -0.008, ch + 0.0006), kat(0.022, -0.008, ch + 0.0006), kat(0.022, 0.008, ch + 0.0006), kat(-0.022, 0.008, ch + 0.0006)], T.recessDeep, { seed: 'vn/kw', flat: true });
        // the remote: a black slab, its rows of buttons, the red one
        const rm = LOOSE.remote, rc = Math.cos(rm.rot), rs = Math.sin(rm.rot), rat = (a, b, y) => [rm.x + rc * a - rs * b, y, rm.z + rs * a + rc * b];
        Q3(g, c, [rat(-0.09, -0.025, 0.018), rat(0.09, -0.025, 0.018), rat(0.09, 0.025, 0.018), rat(-0.09, 0.025, 0.018)], T.black, { seed: 'vn/rm', flat: true, wob: 0.1 });
        Q3(g, c, [rat(-0.09, 0.025, 0.018), rat(0.09, 0.025, 0.018), rat(0.09, 0.025, 0), rat(-0.09, 0.025, 0)], tone(T.black, 0.05), { seed: 'vn/rms', flat: true, wob: 0.1 });
        for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const p = c.pt(rat(-0.05 + i * 0.028, -0.014 + j * 0.014, 0.0185)), s = c.scaleAt(rat(0, 0, 0.018)); flat(g, P.oval(p[0], p[1], 0.005 * s, 0.003 * s, 8), i === 0 && j === 0 ? T.red : T.alu); }
    }
    // a set, from the parts that face the camera: the case (wood grain, grey, red), its front with
    // the bezel round the screen, the knobs, the speaker grille; the screen is drawn live
    function tvBody(g, c, tv) {
        const E = c.eye, w2 = tv.w / 2, y0 = tv.y0, y1 = tv.y0 + tv.h, f = tv.front, b = tv.front - tv.d;
        const P3 = (s, y, d) => tv3(tv.s + s, y, d);
        const col = tv.id === 'wood' ? { body: T.lamDark, side: T.brown, front: T.black, trim: T.aluShade } : tv.id === 'grey' ? { body: pc('#9aa0a2'), side: pc('#80878b'), front: pc('#5a6064'), trim: T.aluLight } : { body: T.red, side: tone(T.red, -0.12), front: T.ink, trim: T.paper };
        const sideVis = (sx) => { const m = P3(sx * w2, (y0 + y1) / 2, (f + b) / 2), nn = [NI.t[0] * sx, NI.t[1] * sx]; return (E[0] - m[0]) * nn[0] + (E[2] - m[2]) * nn[1] > 0; };
        // the back tapers (a tube set is deeper in the middle)
        for (const sx of [-1, 1]) if (sideVis(sx)) Q3(g, c, [P3(sx * w2, y1, f), P3(sx * w2 * 0.8, y1 - 0.03, b), P3(sx * w2 * 0.8, y0 + 0.02, b), P3(sx * w2, y0, f)], col.side, { seed: 'vn/tvs' + tv.id + sx, wob: 0.15, drift: 0.03 });
        if (E[1] > y1) Q3(g, c, [P3(-w2, y1, f), P3(w2, y1, f), P3(w2 * 0.8, y1 - 0.03, b), P3(-w2 * 0.8, y1 - 0.03, b)], tone(col.body, 0.06), { seed: 'vn/tvt' + tv.id, wob: 0.15 });
        // the front: the cabinet's face (its own colour) round a recessed bezel
        const fq = [P3(-w2, y1, f), P3(w2, y1, f), P3(w2, y0, f), P3(-w2, y0, f)];
        Q3(g, c, fq, col.body, { seed: 'vn/tvf' + tv.id, wob: 0.12, drift: 0.03, streak: tv.id === 'wood' ? 0.6 : 0 });
        if (tv.id === 'wood') for (let k = 0; k < 9; k++) { const yy = y0 + tv.h * (0.05 + 0.1 * k + 0.02 * h1(5, k)); R3(g, c, P3(-w2, yy, f + 0.001), P3(w2, yy + 0.004 * (h1(6, k) - 0.5), f + 0.001), T.lamShade, 0.9, { alpha: 0.4, seed: 'vn/grain' + k }); }
        const [u0, u1, v0, v1] = tv.scr, sx = (u) => (u - 0.5) * tv.w, yy = (v) => y0 + tv.h * (1 - v), m = 0.025;
        Q3(g, c, [P3(sx(u0) - m, yy(v0) + m, f + 0.001), P3(sx(u1) + m, yy(v0) + m, f + 0.001), P3(sx(u1) + m, yy(v1) - m, f + 0.001), P3(sx(u0) - m, yy(v1) - m, f + 0.001)], col.front, { seed: 'vn/bz' + tv.id, flat: true, wob: 0.1 });
        // the controls: the wood set's panel to the right (a grille and two knobs), the grey set's row
        // of buttons under the screen, the portable's dial and its band switch
        if (tv.id === 'wood') {
            const gx0 = sx(0.77), gx1 = sx(0.95);
            Q3(g, c, [P3(gx0, yy(0.12), f + 0.002), P3(gx1, yy(0.12), f + 0.002), P3(gx1, yy(0.5), f + 0.002), P3(gx0, yy(0.5), f + 0.002)], T.recess, { seed: 'vn/gr', flat: true });
            for (let k = 0; k < 8; k++) R3(g, c, P3(gx0 + 0.005, yy(0.14 + k * 0.045), f + 0.003), P3(gx1 - 0.005, yy(0.14 + k * 0.045), f + 0.003), T.lamDark, 0.8, { alpha: 0.7, seed: 'vn/grl' + k });
            for (const v of [0.6, 0.76]) { const p = c.pt(P3((gx0 + gx1) / 2, yy(v), f + 0.01)), s = c.scaleAt(P3(0, yy(v), f)); flat(g, P.oval(p[0], p[1], 0.022 * s, 0.022 * s, 12), T.aluShade); flat(g, P.oval(p[0] - 0.004 * s, p[1] - 0.004 * s, 0.012 * s, 0.012 * s, 10), T.aluLight); }
            const lamp = c.pt(P3((gx0 + gx1) / 2, yy(0.9), f + 0.003)), s = c.scaleAt(P3(0, yy(0.9), f));
            flat(g, P.oval(lamp[0], lamp[1], 0.005 * s, 0.005 * s, 8), T.red);
            const brand = art('night/brand/wood', 120, 22, (gg, w, h) => text(gg, 'カラー', w * 0.1, h * 0.1, h * 0.8, h * 0.8, { col: T.aluLight, seed: 'vn/brw' }));
            lay3(g, c, brand, P3(sx(0.25), yy(0.93), f + 0.002), [NI.t[0] * 0.16, 0, NI.t[1] * 0.16], [0, -0.025, 0], 1);
        } else if (tv.id === 'grey') {
            for (let k = 0; k < 7; k++) { const p0 = P3(sx(0.16 + k * 0.07), yy(0.78), f + 0.002), p1 = P3(sx(0.21 + k * 0.07), yy(0.88), f + 0.002); Q3(g, c, [p0, [p1[0], p0[1], p1[2]], p1, [p0[0], p1[1], p0[2]]], k === 6 ? T.red : T.aluLight, { seed: 'vn/gb' + k, flat: true }); }
            for (let k = 0; k < 5; k++) R3(g, c, P3(sx(0.7), yy(0.76 + k * 0.035), f + 0.002), P3(sx(0.9), yy(0.76 + k * 0.035), f + 0.002), pc('#40464a'), 0.8, { alpha: 0.8, seed: 'vn/gg' + k });
        } else {
            const p = c.pt(P3(sx(0.82), yy(0.35), f + 0.01)), s = c.scaleAt(P3(0, yy(0.35), f));
            flat(g, P.oval(p[0], p[1], 0.03 * s, 0.03 * s, 14), T.paper);
            for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; P.rule(g, [p[0] + Math.cos(a) * 0.02 * s, p[1] + Math.sin(a) * 0.02 * s], [p[0] + Math.cos(a) * 0.027 * s, p[1] + Math.sin(a) * 0.027 * s], T.ink, 0.8, { dry: 0 }); }
            flat(g, P.oval(p[0], p[1], 0.008 * s, 0.008 * s, 8), T.red);
            for (let k = 0; k < 6; k++) R3(g, c, P3(sx(0.72), yy(0.62 + k * 0.04), f + 0.002), P3(sx(0.92), yy(0.62 + k * 0.04), f + 0.002), tone(T.red, -0.3), 0.9, { seed: 'vn/rg' + k });
            // the handle over it, the rabbit ears up behind
            const ha = P3(-w2 * 0.7, y1, f - tv.d * 0.4), hb = P3(w2 * 0.7, y1, f - tv.d * 0.4), hm = P3(0, y1 + 0.045, f - tv.d * 0.4);
            const A2 = c.pt(ha), B2 = c.pt(hb), M2 = c.pt(hm);
            P.stroke(g, [A2, [A2[0], M2[1]], [B2[0], M2[1]], B2], 0.014 * c.scaleAt(hm), T.ink, { seed: 'vn/handle' });
            for (const [s0, a] of [[-0.06, -0.55], [0.06, 0.4]]) { const base = P3(s0, y1, f - tv.d * 0.75), tip = [base[0] + NI.t[0] * Math.sin(a) * 0.42, base[1] + Math.cos(a) * 0.42, base[2] + NI.t[1] * Math.sin(a) * 0.42]; R3(g, c, base, tip, T.aluLight, 1.6, { seed: 'vn/ant' + s0 }); const tp = c.pt(tip); flat(g, P.oval(tp[0], tp[1], 2.2, 2.2, 8), T.aluLight); }
        }
        // a cable from its back down to the floor, across to the rack
        const cb = P3(w2 * 0.3, y0 + 0.08, b), cf = [cb[0] - NI.n[0] * 0.08, 0.005, cb[2] - NI.n[1] * 0.08];
        R3(g, c, cb, cf, T.black, 2.2, { seed: 'vn/cab' + tv.id, wob: 0.5 });
    }
    // the AV rack: a low black unit, open in front, the deck on its shelf with its clock lit
    function rack(g, c) {
        const k = NI.cab, P3 = (s, y, d) => tv3(s, y, d), E = c.eye;
        for (const sx of [-1, 1]) { const s = sx < 0 ? k.s0 : k.s1, m = P3(s, k.h / 2, 0); if ((E[0] - m[0]) * NI.t[0] * sx + (E[2] - m[2]) * NI.t[1] * sx > 0) Q3(g, c, [P3(s, k.h, k.d1), P3(s, k.h, k.d0), P3(s, 0, k.d0), P3(s, 0, k.d1)], tone(T.black, 0.03), { seed: 'vn/rks' + sx, wob: 0.15, drift: 0.03 }); }
        Q3(g, c, [P3(k.s0, k.h, k.d1), P3(k.s1, k.h, k.d1), P3(k.s1, 0, k.d1), P3(k.s0, 0, k.d1)], T.recessDeep, { seed: 'vn/rkf', flat: true });
        for (const [y0, y1] of [[k.h - 0.03, k.h], [0, 0.04], [0.2, 0.22]]) Q3(g, c, [P3(k.s0, y1, k.d1 + 0.002), P3(k.s1, y1, k.d1 + 0.002), P3(k.s1, y0, k.d1 + 0.002), P3(k.s0, y0, k.d1 + 0.002)], T.black, { seed: 'vn/rkb' + y0, flat: true, wob: 0.1 });
        for (const s of [k.s0, k.s1]) Q3(g, c, [P3(s, k.h, k.d1 + 0.002), P3(s + (s < 0 ? 0.025 : -0.025), k.h, k.d1 + 0.002), P3(s + (s < 0 ? 0.025 : -0.025), 0, k.d1 + 0.002), P3(s, 0, k.d1 + 0.002)], T.black, { seed: 'vn/rkp' + s, flat: true });
        // the deck: silver, its cassette door, the clock in its window (lit: drawn live, see deckClock)
        const d0 = 0.06, d1 = 0.165, ds = 0.33, df = k.d1 - 0.03;
        Q3(g, c, [P3(-ds, d1, df), P3(ds, d1, df), P3(ds, d0, df), P3(-ds, d0, df)], pc('#b9bcb8'), { seed: 'vn/deck', wob: 0.1, drift: 0.02 });
        Q3(g, c, [P3(-ds + 0.03, d1 - 0.015, df + 0.001), P3(-0.03, d1 - 0.015, df + 0.001), P3(-0.03, d1 - 0.055, df + 0.001), P3(-ds + 0.03, d1 - 0.055, df + 0.001)], T.recess, { seed: 'vn/deckd', flat: true });
        Q3(g, c, [P3(0.02, d1 - 0.02, df + 0.001), P3(0.2, d1 - 0.02, df + 0.001), P3(0.2, d1 - 0.05, df + 0.001), P3(0.02, d1 - 0.05, df + 0.001)], pc('#1b2424'), { seed: 'vn/deckw', flat: true });
        for (let i = 0; i < 6; i++) { const p0 = P3(0.03 + i * 0.045, d0 + 0.03, df + 0.001), p1 = P3(0.06 + i * 0.045, d0 + 0.015, df + 0.001); Q3(g, c, [p0, [p1[0], p0[1], p1[2]], p1, [p0[0], p1[1], p0[2]]], T.aluShade, { seed: 'vn/deckb' + i, flat: true }); }
        // tapes in its lower shelf, spines out
        const r = P.rng('vn/rack/tapes');
        for (let i = 0; i < 9; i++) { const s0 = k.s0 + 0.04 + i * 0.034, sp = specOf(r, 'anime', 900 + i), p0 = P3(s0, 0.035 + 0.15, k.d1 - 0.02), p1 = P3(s0 + 0.03, 0.035 + 0.15, k.d1 - 0.02), q = [p0, p1, [p1[0], 0.045, p1[2]], [p0[0], 0.045, p0[2]]]; Q3(g, c, q, T[sp.body], { seed: 'vn/rt' + i, flat: true }); Q3(g, c, [q[0], q[1], [q[1][0], 0.16, q[1][2]], [q[0][0], 0.16, q[0][2]]], T[sp.top], { seed: 'vn/rtt' + i, flat: true }); }
    }
    // the deck's clock, and the sign: what stays lit after closing
    function deckClock(g, c, t) {
        const k = NI.cab, df = k.d1 - 0.03, p = c.pt(tv3(0.11, 0.165 - 0.035, df + 0.002)), s = c.scaleAt(tv3(0.11, 0.13, df));
        const colon = Math.floor(t * 2) % 2 === 0, vfd = pc('#9ff8dc');
        P.glow(g, p[0], p[1], 0.07 * s, 0.025 * s, pc('#7ff0d0'), 0.35, 'screen');
        text(g, '23', p[0] - 0.05 * s, p[1] - 0.01 * s, 0.018 * s, 0.022 * s, { col: vfd, seed: 'vn/clk1', wk: 0.14 });
        text(g, '41', p[0] + 0.006 * s, p[1] - 0.01 * s, 0.018 * s, 0.022 * s, { col: vfd, seed: 'vn/clk2', wk: 0.14 });
        if (colon) for (const dy of [0.004, 0.014]) flat(g, P.oval(p[0] - 0.006 * s, p[1] - 0.01 * s + dy * s, 0.0016 * s, 0.0016 * s, 6), vfd);
    }
    function exitSign(g, c, glowOnly = false) {
        const X = NI.exit, h2 = X.h / 2, w2 = X.w / 2, z = X.z + X.d / 2;
        const q = quad(c.pt([X.x + w2, X.y + h2, z]), c.pt([X.x - w2, X.y + h2, z]), c.pt([X.x - w2, X.y - h2, z]), c.pt([X.x + w2, X.y - h2, z])), mid = q(0.5, 0.5), s = c.scaleAt([X.x, X.y, z]);
        if (glowOnly) { P.glow(g, mid[0], mid[1], 0.5 * s, 0.24 * s, pc('#7cf0a4'), 0.22, 'screen'); return; }
        for (const sx of [-0.4, 0.4]) R3(g, c, [X.x + sx * X.w, X.y + h2, X.z], [X.x + sx * X.w, ROOM.ceil, X.z], T.aluShade, 1.2, { seed: 'vn/ch' + sx });
        flat(g, qr(q, -0.03, -0.08, 1.03, 1.08), pc('#e8efe4'));
        flat(g, qr(q, 0, 0, 1, 1), pc('#2fae62'));
        // the running man (towards the door, screen left) and the arrow, in the sign's white
        const wh = pc('#f4fff4'), P2 = (u, v) => q(u, v);
        flat(g, P.oval(P2(0.2, 0.25)[0], P2(0.2, 0.25)[1], 0.012 * s, 0.012 * s, 8), wh);
        P.stroke(g, [P2(0.21, 0.36), P2(0.24, 0.6)], 0.012 * s, wh, { seed: 'vn/ex1' });
        P.stroke(g, [P2(0.24, 0.6), P2(0.18, 0.75), P2(0.13, 0.86)], 0.009 * s, wh, { seed: 'vn/ex2' });
        P.stroke(g, [P2(0.24, 0.6), P2(0.3, 0.72), P2(0.29, 0.88)], 0.009 * s, wh, { seed: 'vn/ex3' });
        P.stroke(g, [P2(0.15, 0.4), P2(0.21, 0.38), P2(0.28, 0.48)], 0.008 * s, wh, { seed: 'vn/ex4' });
        flat(g, qr(q, 0.36, 0.15, 0.48, 0.88), wh);
        flat(g, qr(q, 0.38, 0.19, 0.46, 0.84), pc('#2fae62'));
        flat(g, [P2(0.55, 0.5), P2(0.68, 0.22), P2(0.68, 0.38), P2(0.92, 0.38), P2(0.92, 0.62), P2(0.68, 0.62), P2(0.68, 0.78)], wh);
    }
    // the room as the sets' light and the night's would find it (no light yet: the paint)
    function paintNightRoom(g) {
        const c = cam('night'), I = NI.isl, L2 = NI.lsh, C0 = ROOM.counter;
        // ceiling: boards in a grid, the tubes' housings (off)
        Q3(g, c, [[ROOM.x0, ROOM.ceil, FRONT.inner], [ROOM.x1, ROOM.ceil, FRONT.inner], [ROOM.x1, ROOM.ceil, ROOM.back], [ROOM.x0, ROOM.ceil, ROOM.back]], T.ceil, { seed: 'vn/ceil', drift: 0.02 });
        for (let x = -2.4; x <= 2.41; x += 0.6) R3(g, c, [x, ROOM.ceil, FRONT.inner], [x, ROOM.ceil, 3.9], T.cornice, 1, { alpha: 0.7, seed: 'vn/cx' + x });
        for (let z = -2.4; z < 3.9; z += 0.6) R3(g, c, [ROOM.x0, ROOM.ceil, z], [ROOM.x1, ROOM.ceil, z], T.cornice, 1, { alpha: 0.7, seed: 'vn/cz' + z });
        for (const [a, b] of TUBES) {
            if (Math.max(a[2], b[2]) > 3.6) continue;
            Q3(g, c, [[a[0] - 0.07, 2.47, a[2] - 0.05], [a[0] + 0.07, 2.47, a[2] - 0.05], [a[0] + 0.07, 2.47, b[2] + 0.05], [a[0] - 0.07, 2.47, b[2] + 0.05]], T.alu, { seed: 'vn/tb' + a[0] + a[2], flat: true, wob: 0.2 });
            R3(g, c, [a[0], 2.44, a[2]], [a[0], 2.44, b[2]], T.white, 2.4, { seed: 'vn/tt' + a[0] + a[2] });
        }
        // the side walls (the left one's bare stretch between the front and its shelving shows)
        Q3(g, c, [[ROOM.x0, ROOM.ceil, FRONT.inner], [ROOM.x0, ROOM.ceil, 4.1], [ROOM.x0, 0, 4.1], [ROOM.x0, 0, FRONT.inner]], T.wall, { seed: 'vn/lw', drift: 0.02 });
        Q3(g, c, [[ROOM.x1, ROOM.ceil, FRONT.inner], [ROOM.x1, ROOM.ceil, 4.1], [ROOM.x1, 0, 4.1], [ROOM.x1, 0, FRONT.inner]], T.wall, { seed: 'vn/rw', drift: 0.02 });
        Q3(g, c, [[ROOM.x0, 0.1, FRONT.inner], [ROOM.x0, 0.1, NI.lsh.z0], [ROOM.x0, 0, NI.lsh.z0], [ROOM.x0, 0, FRONT.inner]], T.lamDark, { seed: 'vn/lwk', flat: true });
        // a calendar and the shop's rules on the bare stretch
        {
            const q = quad(c.pt([ROOM.x0 + 0.003, 1.75, -0.6]), c.pt([ROOM.x0 + 0.003, 1.75, -0.2]), c.pt([ROOM.x0 + 0.003, 1.2, -0.2]), c.pt([ROOM.x0 + 0.003, 1.2, -0.6]));
            flat(g, qr(q, 0, 0, 1, 1), T.paper);
            flat(g, qr(q, 0, 0, 1, 0.42), T.sky);
            for (let k = 0; k < 5; k++) for (let j = 0; j < 7; j++) flat(g, qr(q, 0.06 + j * 0.13, 0.5 + k * 0.09, 0.14 + j * 0.13, 0.56 + k * 0.09), j === 0 ? T.red : T.ink, 0.6);
        }
        // genre boards hung from the ceiling over the gondola, as the day views' shop has them
        for (const [x, z, str, col] of [[0.95, -0.3, 'アニメ ・ SF', T.pink], [-1.55, -0.2, 'シンサク', T.red]]) {
            const w2 = 0.42, y0 = 2.05, y1 = 2.24, q = quad(c.pt([x + w2, y1, z]), c.pt([x - w2, y1, z]), c.pt([x - w2, y0, z]), c.pt([x + w2, y0, z]));
            for (const sx of [-0.8, 0.8]) R3(g, c, [x + sx * w2, y1, z], [x + sx * w2, ROOM.ceil, z], T.aluShade, 1, { seed: 'vn/gw' + x + sx });
            flat(g, qr(q, 0, 0, 1, 1), T.paper);
            flat(g, qr(q, 0, 0, 1, 0.22), col);
            textQ(g, str, q, 0.1, 0.32, 0.8 / Math.max(4, units(str)), 0.52, { col: T.navy, seed: 'vn/gt' + x });
        }
        // the front wall round its openings, the window's frames, the door's (mostly behind the gondola)
        const Wn = NI.win, fz = FRONT.inner;
        const wallQ = (x0, x1, y0, y1) => Q3(g, c, [[x1, y1, fz], [x0, y1, fz], [x0, y0, fz], [x1, y0, fz]], T.wall, { seed: 'vn/fw' + x0 + y0, drift: 0.02 });
        wallQ(ROOM.x0, Wn.x0, 0, ROOM.ceil);
        wallQ(Wn.x0, Wn.x1, 0, Wn.y0);
        wallQ(Wn.x1, DOOR.x0, 0, ROOM.ceil);
        wallQ(DOOR.x1, ROOM.x1, 0, ROOM.ceil);
        Q3(g, c, [[Wn.x1, Wn.y0, fz], [Wn.x0, Wn.y0, fz], [Wn.x0, Wn.y0, fz - 0.12], [Wn.x1, Wn.y0, fz - 0.12]], T.wallLow, { seed: 'vn/sill', flat: true });
        for (const [x0, x1, y0, y1] of [[Wn.x0, Wn.x0 + 0.045, Wn.y0, Wn.y1], [Wn.x1 - 0.045, Wn.x1, Wn.y0, Wn.y1], [Wn.x0, Wn.x1, Wn.y0, Wn.y0 + 0.045], [-0.9, -0.86, Wn.y0, Wn.y1], [Wn.x0, Wn.x1, 2.1, 2.145], [DOOR.x0, DOOR.x0 + 0.045, 0, DOOR.head], [DOOR.x0, DOOR.x1, 2.1, 2.145]]) Q3(g, c, [[x1, y1, FRONT.frame], [x0, y1, FRONT.frame], [x0, y0, FRONT.frame], [x1, y0, FRONT.frame]], T.alu, { seed: 'vn/fr' + x0 + y0, flat: true, wob: 0.1 });
        // posters taped on the glass for the street: their backs, the print showing through
        for (const [x0, x1, y0, y1] of [[-2.0, -1.55, 1.2, 1.85], [-0.05, 0.3, 1.0, 1.5]]) {
            Q3(g, c, [[x1, y1, FRONT.glass + 0.004], [x0, y1, FRONT.glass + 0.004], [x0, y0, FRONT.glass + 0.004], [x1, y0, FRONT.glass + 0.004]], T.paper, { seed: 'vn/pb' + x0, flat: true, wob: 0.12 });
            Q3(g, c, [[x1 - 0.03, y1 - 0.05, FRONT.glass + 0.005], [x0 + 0.03, y1 - 0.05, FRONT.glass + 0.005], [x0 + 0.03, y1 - 0.2, FRONT.glass + 0.005], [x1 - 0.03, y1 - 0.2, FRONT.glass + 0.005]], T.lilac, { seed: 'vn/pbp' + x0, flat: true, alpha: 0.5 });
        }
        // (the white vinyl letters on the glass: see vinyl(), drawn over the night)
        // the left wall's shelving (behind the sets): uprights, boards, rows of spines, its header
        {
            const fx = L2.x1;
            Q3(g, c, [[fx, L2.top, L2.z0], [fx, L2.top, L2.z1], [fx, 0, L2.z1], [fx, 0, L2.z0]], T.recess, { seed: 'vn/lshb', flat: true });
            L2.boards.forEach((yb, i) => {
                const len = 0.85;
                for (let z = L2.z0 + 0.03; z < L2.z1 - 0.1; z += len + 0.03) {
                    const zz = Math.min(len, L2.z1 - 0.03 - z), src = rowArt('lsh' + i + '/' + z.toFixed(2), zz, Object.keys(TITLES)[(i + Math.round(z)) % 6], 600 + i * 40);
                    lay3(g, c, src, [fx + 0.002, yb + SH.ch + 0.01, z], [0, 0, zz], [0, -(SH.ch + 0.01), 0], 6, 1);
                }
                Q3(g, c, [[fx + 0.01, yb, L2.z0], [fx + 0.01, yb, L2.z1], [fx + 0.01, yb - 0.022, L2.z1], [fx + 0.01, yb - 0.022, L2.z0]], T.lam, { seed: 'vn/lshl' + i, flat: true, wob: 0.1 });
            });
            for (let z = L2.z0; z <= L2.z1 + 0.01; z += 0.88) Q3(g, c, [[fx + 0.012, L2.top, z], [fx + 0.012, L2.top, z + 0.03], [fx + 0.012, 0, z + 0.03], [fx + 0.012, 0, z]], T.lamShade, { seed: 'vn/lshu' + z, flat: true });
            Q3(g, c, [[fx + 0.012, L2.top + 0.22, L2.z0], [fx + 0.012, L2.top + 0.22, L2.z1], [fx + 0.012, L2.top, L2.z1], [fx + 0.012, L2.top, L2.z0]], T.header, { seed: 'vn/lshh', flat: true, wob: 0.1 });
            const hq = quad(c.pt([fx + 0.013, L2.top + 0.2, L2.z0 + 0.2]), c.pt([fx + 0.013, L2.top + 0.2, L2.z0 + 1.6]), c.pt([fx + 0.013, L2.top + 0.02, L2.z0 + 1.6]), c.pt([fx + 0.013, L2.top + 0.02, L2.z0 + 0.2]));
            textQ(g, 'ドラマ ・ ホラー', hq, 0.05, 0.12, 0.11, 0.76, { col: T.cream, seed: 'vn/lsht' });
        }
        // the counter's end and its customer side, the till on it, a stand of flyers
        {
            const e = C0.z1;
            Q3(g, c, [[C0.x1, C0.top, e], [C0.x0, C0.top, e], [C0.x0, 0, e], [C0.x1, 0, e]], T.board, { seed: 'vn/cte', drift: 0.03, streak: 0.4 });
            Q3(g, c, [[C0.x1, C0.top, C0.z0], [C0.x1, C0.top, e], [C0.x1, 0, e], [C0.x1, 0, C0.z0]], tone(T.board, 0.04), { seed: 'vn/ctf', drift: 0.03, streak: 0.4 });
            Q3(g, c, [[C0.x1, 0.1, C0.z0], [C0.x1, 0.1, e], [C0.x1, 0, e], [C0.x1, 0, C0.z0]], T.recess, { seed: 'vn/ctk', flat: true });
            Q3(g, c, [[C0.x0, C0.top, C0.z0], [C0.x1 + 0.02, C0.top, C0.z0], [C0.x1 + 0.02, C0.top, e + 0.02], [C0.x0, C0.top, e + 0.02]], T.boardLight, { seed: 'vn/ctt', flat: true });
            Q3(g, c, [[C0.x1 + 0.02, C0.top, C0.z0], [C0.x1 + 0.02, C0.top, e + 0.02], [C0.x1 + 0.02, C0.top - 0.035, e + 0.02], [C0.x1 + 0.02, C0.top - 0.035, C0.z0]], T.boardGrain, { seed: 'vn/cted', flat: true });
            // a poster on its side: the month's new titles
            const pq = quad(c.pt([C0.x1 + 0.003, 0.8, 0.05]), c.pt([C0.x1 + 0.003, 0.8, 0.55]), c.pt([C0.x1 + 0.003, 0.2, 0.55]), c.pt([C0.x1 + 0.003, 0.2, 0.05]));
            flat(g, qr(pq, 0, 0, 1, 1), T.cream);
            flat(g, qr(pq, 0, 0, 1, 0.2), T.navy);
            textQ(g, 'コンゲツ ノ', pq, 0.08, 0.04, 0.13, 0.12, { col: T.cream, seed: 'vn/pt1' });
            for (let i = 0; i < 6; i++) flat(g, qr(pq, 0.08 + (i % 3) * 0.29, 0.26 + Math.floor(i / 3) * 0.36, 0.33 + (i % 3) * 0.29, 0.56 + Math.floor(i / 3) * 0.36), [T.rose, T.blue, T.teal, T.yellow, T.violet, T.red][i]);
            // the till: a block with its keys and its drawer
            const tx0 = -1.85, tx1 = -1.55, tz0 = -0.4, tz1 = -0.1, ty = C0.top;
            Q3(g, c, [[tx1, ty + 0.2, tz1], [tx0, ty + 0.2, tz1], [tx0, ty, tz1], [tx1, ty, tz1]], pc('#c9c6b8'), { seed: 'vn/till', flat: true, wob: 0.12 });
            Q3(g, c, [[tx1, ty + 0.2, tz0], [tx1, ty + 0.2, tz1], [tx1, ty, tz1], [tx1, ty, tz0]], pc('#d9d6c8'), { seed: 'vn/tillf', flat: true, wob: 0.12 });
            Q3(g, c, [[tx1 - 0.05, ty + 0.3, tz0 + 0.06], [tx1 - 0.05, ty + 0.3, tz1 - 0.08], [tx1 - 0.05, ty + 0.22, tz1 - 0.08], [tx1 - 0.05, ty + 0.22, tz0 + 0.06]], pc('#40484a'), { seed: 'vn/tilld', flat: true });
            // the rental bags' roll, flyers in a stand
            Q3(g, c, [[C0.x1 - 0.02, ty + 0.25, 0.3], [C0.x1 - 0.02, ty + 0.25, 0.5], [C0.x1 - 0.02, ty, 0.5], [C0.x1 - 0.02, ty, 0.3]], T.pink, { seed: 'vn/fly', flat: true, wob: 0.2 });
            Q3(g, c, [[C0.x1 - 0.03, ty + 0.21, 0.32], [C0.x1 - 0.03, ty + 0.21, 0.48], [C0.x1 - 0.03, ty + 0.14, 0.48], [C0.x1 - 0.03, ty + 0.14, 0.32]], T.paper, { seed: 'vn/fly2', flat: true });
        }
        // the floor: vinyl tiles in two greys, laid checkered, the wear down the aisle
        const F1 = pc('#b3a690'), F2 = pc('#9c9282');
        Q3(g, c, [[ROOM.x0, 0, FRONT.inner], [ROOM.x1, 0, FRONT.inner], [ROOM.x1, 0, 4.1], [ROOM.x0, 0, 4.1]], F1, { seed: 'vn/floor', drift: 0.03, streak: 0.3 });
        for (let ix = 0; ix < 16; ix++) for (let iz = 0; iz < 22; iz++) {
            if ((ix + iz) % 2) continue;
            const x = ROOM.x0 + ix * 0.3, z = FRONT.inner + iz * 0.3;
            if (z > 4.1) continue;
            Q3(g, c, [[x, 0.001, z], [x + 0.3, 0.001, z], [x + 0.3, 0.001, Math.min(4.1, z + 0.3)], [x, 0.001, Math.min(4.1, z + 0.3)]], F2, { seed: 'vn/ft' + ix + '/' + iz, flat: true, wob: 0.15 });
        }
        for (let x = -2.4; x <= 2.41; x += 0.3) R3(g, c, [x, 0.002, FRONT.inner], [x, 0.002, 4.1], tone(F2, -0.15), 0.8, { alpha: 0.5, seed: 'vn/fx' + x });
        for (let z = -2.4; z < 4.1; z += 0.3) R3(g, c, [ROOM.x0, 0.002, z], [ROOM.x1, 0.002, z], tone(F2, -0.15), 0.8, { alpha: 0.5, seed: 'vn/fz' + z });
        // the gondola: its face of spines, uprights, boards, the kick plate, the header and covers on top
        {
            const fz2 = I.z1, bays = [[I.x0, I.ups[1]], [I.ups[1], I.x1]];
            Q3(g, c, [[I.x1, I.top, fz2], [I.x0, I.top, fz2], [I.x0, 0, fz2], [I.x1, 0, fz2]], T.recess, { seed: 'vn/isb', flat: true });
            I.boards.forEach((yb, i) => bays.forEach(([x0, x1], b) => {
                const len = x1 - x0 - I.ut, src = rowArt('isl' + b + '/' + i, len, ['anime', 'sf', 'comedy', 'action', 'drama'][(i + b * 2) % 5], 700 + i * 50 + b * 300);
                // (seen from the camera the row reads from x1 towards x0)
                lay3(g, c, src, [x1 - I.ut / 2, yb + SH.ch + 0.012, fz2 - 0.004], [-len, 0, 0], [0, -(SH.ch + 0.012), 0], 8, 1);
            }));
            I.boards.forEach((yb, i) => {
                Q3(g, c, [[I.x1, yb, fz2 + 0.01], [I.x0, yb, fz2 + 0.01], [I.x0, yb - 0.024, fz2 + 0.01], [I.x1, yb - 0.024, fz2 + 0.01]], T.lam, { seed: 'vn/isl' + i, flat: true, wob: 0.1 });
                R3(g, c, [I.x1, yb - 0.002, fz2 + 0.011], [I.x0, yb - 0.002, fz2 + 0.011], T.lamLight, 1, { alpha: 0.7, seed: 'vn/islh' + i });
                // a genre tab and a price card on the board's edge
                const tx = I.x0 + 0.15 + ((i * 0.37) % 1.4), tq = quad(c.pt([tx + 0.05, yb + 0.005, fz2 + 0.012]), c.pt([tx - 0.05, yb + 0.005, fz2 + 0.012]), c.pt([tx - 0.05, yb - 0.03, fz2 + 0.012]), c.pt([tx + 0.05, yb - 0.03, fz2 + 0.012]));
                flat(g, qr(tq, 0, 0, 1, 1), [T.pink, T.blue, T.yellow, T.red, T.teal][i]);
                textQ(g, ['アニメ', 'SF', 'コメディ', 'アクション', 'ドラマ'][i], tq, 0.1, 0.15, 0.8 / units(['アニメ', 'SF', 'コメディ', 'アクション', 'ドラマ'][i]), 0.7, { col: T.paper, seed: 'vn/tab' + i });
            });
            for (const x of I.ups) Q3(g, c, [[x + I.ut / 2, I.top, fz2 + 0.012], [x - I.ut / 2, I.top, fz2 + 0.012], [x - I.ut / 2, 0, fz2 + 0.012], [x + I.ut / 2, 0, fz2 + 0.012]], T.lamShade, { seed: 'vn/isu' + x, flat: true, wob: 0.1 });
            Q3(g, c, [[I.x1, 0.08, fz2 + 0.013], [I.x0, 0.08, fz2 + 0.013], [I.x0, 0, fz2 + 0.013], [I.x1, 0, fz2 + 0.013]], T.lamDark, { seed: 'vn/kick', flat: true });
            Q3(g, c, [[I.x1, I.top + 0.02, fz2 + 0.012], [I.x0, I.top + 0.02, fz2 + 0.012], [I.x0, I.top - 0.03, fz2 + 0.012], [I.x1, I.top - 0.03, fz2 + 0.012]], T.lam, { seed: 'vn/istop', flat: true });
            // the end panel facing −x (its edge toward the camera), where he leans
            Q3(g, c, [[I.x0, I.top + 0.02, I.z1 + 0.013], [I.x0, I.top + 0.02, I.z0], [I.x0, 0, I.z0], [I.x0, 0, I.z1 + 0.013]], T.lamShade, { seed: 'vn/isend', flat: true });
            // on top: the header board, covers standing face out
            const hq = quad(c.pt([I.x1 - 0.1, I.top + 0.3, I.z0 + 0.25]), c.pt([I.x0 + 0.5, I.top + 0.3, I.z0 + 0.25]), c.pt([I.x0 + 0.5, I.top + 0.12, I.z0 + 0.25]), c.pt([I.x1 - 0.1, I.top + 0.12, I.z0 + 0.25]));
            flat(g, qr(hq, 0, 0, 1, 1), T.header);
            textQ(g, 'アニメ ・ キッズ', hq, 0.06, 0.18, 0.1, 0.66, { col: T.cream, seed: 'vn/isht' });
            for (const [x, k] of [[0.45, 0], [0.62, 1], [0.8, 2]]) {
                const sp = specOf(P.rng('vn/top' + k), 'anime', 40 + k), src = sleeveArt(sp);
                lay3(g, c, src, [x + 0.065, I.top + 0.2, I.z1 - 0.04], [-0.13, 0, 0], [0, -0.2, 0], 1, 1);
            }
        }
        // the rack, the sets' cases, the piles behind the cast, the open case
        rack(g, c);
        for (const tv of TVS.slice().sort((a, b) => c.depth(tv3(b.s, b.y0, 0)) - c.depth(tv3(a.s, a.y0, 0)))) tvBody(g, c, tv);
        for (const p of PILES.filter((q) => !q.near).sort((a, b) => c.depth([b.x, 0, b.z]) - c.depth([a.x, 0, a.z]))) pile(g, c, p);
        loose(g, c);
    }
    function paintNightNear(g) {
        const c = cam('night');
        for (const p of PILES.filter((q) => q.near).sort((a, b) => c.depth([b.x, 0, b.z]) - c.depth([a.x, 0, a.z]))) pile(g, c, p);
    }
    // the far side of the avenue at night through the glass (the door view's painting, its plan
    // and its shops, at night: shutters down, the column's lamps dimmed, a vending machine lit)
    function paintNightOut(g) {
        const c = cam('night'), A = (X, y, Z) => c.pt([10 - Z, y, X - 6.2]), XF = -3.6;
        const AQ = (z0, z1, y0, y1, X = XF) => quad(A(X, y1, z0), A(X, y1, z1), A(X, y0, z1), A(X, y0, z0));
        // (saturated night blues: the print takes half the blue out of what it is given)
        const N = { deep: pc('#171d52'), dark: pc('#1f2766'), mid: pc('#2d3778'), wall: pc('#3a4588'), light: pc('#4b579c'), lamp: pc('#ffd9a0'), win: pc('#ffcf88') };
        P.grade(g, rect(-20, -20, W + 20, H + 20), [0, 200], [0, 700], [N.deep, N.dark, N.mid], { seed: 'vn/out/air', drift: 0.02 });
        const shops = [{ z0: 6.6, z1: 10.8, name: '本 ザッシ', sh: N.light }, { z0: 10.8, z1: 15.2, name: 'コーヒー', sh: tone(N.light, -0.06) }, { z0: 15.2, z1: 19.0, name: 'クスリ', sh: N.light }];
        for (const s of shops) {
            const up = AQ(s.z0, s.z1, 3.4, 6.4);
            P.area(g, qr(up, 0, 0, 1, 1), N.wall, { seed: 'vn/out/up' + s.z0, drift: 0.025 });
            for (const u of [0.18, 0.6]) {
                const wq = quad(up(u, 0.25), up(u + 0.24, 0.25), up(u + 0.24, 0.62), up(u, 0.62)), lit = s.z0 === 10.8 && u > 0.5;
                flat(g, qr(wq, -0.04, -0.04, 1.04, 1.04), tone(N.wall, -0.1));
                flat(g, qr(wq, 0, 0, 1, 1), lit ? N.win : N.deep);
                if (lit) { flat(g, qr(wq, 0.55, 0, 1, 1), pc('#e8a070'), 0.8); P.glow(g, wq(0.5, 0.5)[0], wq(0.5, 0.5)[1], 40, 30, N.win, 0.25, 'screen'); }
            }
            const fq = AQ(s.z0 + 0.05, s.z1 - 0.05, 2.7, 3.35);
            P.area(g, qr(fq, 0, 0, 1, 1), N.mid, { seed: 'vn/out/fa' + s.z0, flat: true, wob: 0.4 });
            titleOn(g, fq, s.name, 0.18, 0.82, N.light, 'vn/out/n' + s.z0, 0.12, 0.88);
            // the shutter, down: ribs, its slot, the shop's name painted on it
            const sh = AQ(s.z0 + 0.1, s.z1 - 0.1, 0, 2.7);
            P.grade(g, qr(sh, 0, 0, 1, 1), sh(0.5, 0), sh(0.5, 1), [s.sh, tone(s.sh, -0.05), tone(s.sh, -0.12)], { seed: 'vn/out/sh' + s.z0, drift: 0.02 });
            for (let k = 1; k < 30; k++) P.rule(g, sh(0, k / 30), sh(1, k / 30), N.mid, 1, { seed: s.z0 + k, alpha: 0.6, dry: 0.1 });
            flat(g, qr(sh, 0.45, 0.93, 0.55, 0.96), N.deep);
            titleOn(g, sh, s.name, 0.35, 0.55, pc('#5a66a6'), 'vn/out/sn' + s.z0, 0.25, 0.75);
        }
        // the vending machine by the café, lit, and its light on the shutter and the paving
        {
            const vq = AQ(12.6, 13.5, 0, 1.83, XF + 0.75), vs = AQ(12.6, 13.5, 0, 1.83, XF + 0.1);
            P.glow(g, vq(0.5, 0.4)[0], vq(0.5, 0.4)[1], 70, 60, pc('#d8ecff'), 0.35, 'screen');
            flat(g, qr(vs, 0, 0, 1, 1), N.mid);
            flat(g, qr(vq, 0, 0, 1, 1), pc('#c84a4a'));
            flat(g, qr(vq, 0.08, 0.06, 0.92, 0.55), pc('#eaf4ff'));
            for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) flat(g, qr(vq, 0.12 + i * 0.13, 0.1 + r * 0.15, 0.2 + i * 0.13, 0.2 + r * 0.15), [pc('#3a6ab0'), pc('#e8c040'), pc('#4a9a5a'), pc('#c83a3a')][(i + r) % 4]);
            flat(g, qr(vq, 0.2, 0.72, 0.8, 0.82), N.deep);
        }
        // the column, its two lamps dimmed for the night, the banner
        for (const Z of [12]) {
            const a = A(-3.48, 0, Z), b = A(-3.48, 6.2, Z);
            P.rule(g, a, b, pc('#3c4a50'), 7, { seed: Z, dry: 0, taper: false });
            for (const dz of [-0.28, 0.28]) { const p = A(-3.2, 3.55, Z + dz); P.glow(g, p[0], p[1], 60, 60, N.lamp, 0.55, 'screen'); P.glow(g, p[0], p[1], 22, 22, N.lamp, 0.8, 'screen'); flat(g, P.oval(p[0], p[1], 8, 8, 12), pc('#fff4dc')); }
        }
        // the avenue's pendant lamps down its middle, dimmed for the night, and their pools on the paving
        for (const Z of [9.5, 13.5]) {
            const p = A(0, 3.35, Z), q = A(0, 0, Z), top = A(0, 6.2, Z);
            P.rule(g, top, p, N.deep, 1.5, { seed: 'vn/out/pl' + Z, dry: 0 });
            P.glow(g, q[0], q[1], 90, 18, N.lamp, 0.25, 'screen');
            P.glow(g, p[0], p[1], 70, 70, N.lamp, 0.45, 'screen');
            flat(g, P.oval(p[0], p[1] + 4, 13, 9, 12), pc('#fff0d0'));
            flat(g, P.oval(p[0], p[1] - 3, 15, 5, 12), N.dark);
        }
        // the paving between, where the lamps leave a sheen
        const pv = [A(XF, 0, -20), A(XF, 0, 40), A(3.6, 0, 40), A(3.6, 0, -20)];
        P.grade(g, pv, A(XF, 0, 8), A(3.4, 0, 8), [N.mid, N.dark], { seed: 'vn/out/pave', drift: 0.02 });
    }

    // ---------------------------------------------- assembly
    const NIGHT_FILL = pc('#3e3ca8'), WIN_TINT = [62, 86, 140], GAIN = 1.0;
    // a layer's paint, the night's (its paint times the fill, the window's cold light added) and,
    // set by set, the paint where that set's light falls (its mask)
    function nightSet(env, key, paint) {
        const room = Motion.sprite('videoshop/night/' + key, FULL, env.k, (gg) => { paint(gg); P.gouache(gg, 1); });
        const LM = lightMap();
        const lit = LM.masks.map((mk, i) => Motion.sprite('videoshop/night/' + key + '/lit' + i, FULL, env.k, (gg) => {
            gg.drawImage(room.canvas, 0, 0, W, H);
            gg.globalCompositeOperation = 'destination-in';
            gg.filter = `blur(${(2.2 * env.k).toFixed(2)}px)`;
            gg.imageSmoothingEnabled = true;
            gg.drawImage(mk, 0, 0, W, H);
        }));
        const dark = Motion.sprite('videoshop/night/' + key + '/dark', FULL, env.k, (gg) => {
            gg.drawImage(room.canvas, 0, 0, W, H);
            gg.globalCompositeOperation = 'multiply';
            gg.fillStyle = css(NIGHT_FILL);
            gg.fillRect(0, 0, W, H);
            gg.globalCompositeOperation = 'destination-in';
            gg.drawImage(room.canvas, 0, 0, W, H);
            // (a saturated night blue, and drawn a little further towards it: the print lifts its
            // darks to a green-grey #272a21 and takes half the blue out, so a dark painted at
            // (26, 28, 45) came out olive; this one comes out the town's night, ~(50, 48, 72))
            gg.globalCompositeOperation = 'source-atop';
            gg.fillStyle = css(pc('#1e2070'), 0.25);
            gg.fillRect(0, 0, W, H);
            // (and darker going up: nothing lights the ceiling but what the floor and the shelves
            // give back, so the room closes over the sets like a painter's dark vault)
            const vg = gg.createLinearGradient(0, 0, 0, H * 0.6);
            vg.addColorStop(0, 'rgb(105,105,130)');
            vg.addColorStop(1, '#ffffff');
            gg.globalCompositeOperation = 'multiply';
            gg.fillStyle = vg;
            gg.fillRect(0, 0, W, H);
            gg.globalCompositeOperation = 'destination-in';
            gg.drawImage(room.canvas, 0, 0, W, H);
            // the window's night, cold, on what faces it
            const wl = lit[lit.length - 1].canvas;
            gg.globalCompositeOperation = 'source-over';
            const tmp = document.createElement('canvas');
            tmp.width = wl.width;
            tmp.height = wl.height;
            const tg = tmp.getContext('2d');
            tg.drawImage(wl, 0, 0);
            tg.globalCompositeOperation = 'multiply';
            tg.fillStyle = `rgb(${WIN_TINT.join(',')})`;
            tg.fillRect(0, 0, tmp.width, tmp.height);
            tg.globalCompositeOperation = 'destination-in';
            tg.drawImage(wl, 0, 0);
            gg.globalCompositeOperation = 'lighter';
            gg.drawImage(tmp, 0, 0, W, H);
        });
        return { room, lit, dark };
    }
    // the set's light now: each set's lit paint, tinted by its picture, added
    function lightUp(g, env, set, t, key) {
        g.drawImage(set.dark.canvas, 0, 0, W, H);
        TVS.forEach((tv, i) => {
            const st = showAt(tv, i, t), src = set.lit[i].canvas, k = GAIN * st.amp;
            const lay2 = Motion.layer(env, 'videoshop/night/tint' + key + i, (b) => {
                b.drawImage(src, 0, 0, W, H);
                b.globalCompositeOperation = 'multiply';
                b.fillStyle = `rgb(${st.tint.map((v) => Math.round(v * k)).join(',')})`;
                b.fillRect(0, 0, W, H);
                b.globalCompositeOperation = 'destination-in';
                b.drawImage(src, 0, 0, W, H);
            });
            g.save();
            g.globalCompositeOperation = 'lighter';
            Motion.drawLayer(g, env, lay2);
            g.restore();
        });
    }
    // a screen: the picture on the bulging glass, its corners rounded, a halo, the glass's sheen
    function screen(g, c, tv, i, t) {
        const S = scrOf(tv), q = S.q.map((p) => c.pt(p)), st = showAt(tv, i, t), pic = screenPic(i, t);
        const ctr = [(q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4];
        const bl = (u, v) => [lerp(lerp(q[0][0], q[1][0], u), lerp(q[3][0], q[2][0], u), v), lerp(lerp(q[0][1], q[1][1], u), lerp(q[3][1], q[2][1], u), v)];
        // the glass bows out: edges pushed out in their middles, the corners in (a barrel)
        const bend = (u, v) => { const a = 2 * u - 1, b = 2 * v - 1, p = bl(u, v), k = 0.045 * (1 - a * a) * (1 - b * b) - 0.03 * a * a * b * b; return [(p[0] - ctr[0]) * k, (p[1] - ctr[1]) * k]; };
        const edge = [];
        for (let k = 0; k <= 12; k++) edge.push([k / 12, 0]);
        for (let k = 1; k <= 12; k++) edge.push([1, k / 12]);
        for (let k = 11; k >= 0; k--) edge.push([k / 12, 1]);
        for (let k = 11; k >= 1; k--) edge.push([0, k / 12]);
        const outline = edge.map(([u, v]) => { const p = bl(u, v), d = bend(u, v); return [p[0] + d[0], p[1] + d[1]]; });
        g.save();
        P.path(g, outline);
        g.clip();
        Motion.quad(g, pic, q, 8, null, { bend });
        g.restore();
        const col = st.tint.map((v) => v / 255), cs = `rgb(${st.tint.join(',')})`;
        const sw = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), sh = Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1]);
        P.glow(g, ctr[0], ctr[1], sw * 1.9, sh * 2.0, st.tint, 0.2 * st.amp, 'screen');
        P.glow(g, ctr[0], ctr[1], sw * 0.95, sh * 1.0, st.tint, 0.4 * st.amp, 'screen');
        // the bezel's inner lip, lit by its own picture all round
        g.save();
        g.globalCompositeOperation = 'screen';
        P.stroke(g, outline.concat([outline[0]]), Math.max(1.5, sw * 0.035), mix(st.tint, [0, 0, 0], 0.35), { seed: 'vn/lip' + i, alpha: 0.55 * st.amp });
        g.restore();
        // its light lying on the floor in front of it, airbrushed
        const fp = c.P({ x: tv3(tv.s, 0, tv.front + 0.45)[0], y: 0, z: tv3(tv.s, 0, tv.front + 0.45)[2] });
        if (fp.depth > 0.3) P.glow(g, fp.x, fp.y, 0.75 * fp.s, 0.16 * fp.s, st.tint, 0.22 * st.amp, 'screen');
        // the sheen on the glass: a curved band of the room's dark across its top corner
        g.save();
        P.path(g, outline);
        g.clip();
        g.globalAlpha = 0.16;
        g.fillStyle = '#ffffff';
        g.beginPath();
        const a0 = bl(0.05, 0.05), a1 = bl(0.55, 0.0), a2 = bl(0.35, 0.22), a3 = bl(0.0, 0.4);
        g.moveTo(a0[0], a0[1]); g.quadraticCurveTo(a1[0], a1[1], bl(0.7, 0.02)[0], bl(0.7, 0.02)[1]); g.quadraticCurveTo(a2[0], a2[1], a3[0], a3[1]); g.closePath(); g.fill();
        g.restore();
        P.stroke(g, outline.concat([outline[0]]), 1.3, mix(col.map((v) => v * 255), [20, 20, 30], 0.7), { seed: 'vn/scr' + i, alpha: 0.7 });
        return { ctr, tint: st.tint, amp: st.amp, c3: S.c };
    }
    // the screens in the window's glass: three faint coloured blurs, mirrored through it
    function reflections(g, c, lit) {
        const Wn = NI.win, gz = FRONT.glass, poly = c.poly([[Wn.x0, Wn.y1, gz], [Wn.x1, Wn.y1, gz], [Wn.x1, Wn.y0, gz], [Wn.x0, Wn.y0, gz]]);
        if (poly.length < 3) return;
        g.save();
        P.path(g, poly);
        g.clip();
        for (const L of lit) {
            const m = [L.c3[0], L.c3[1], 2 * gz - L.c3[2]], p = c.P({ x: m[0], y: m[1], z: m[2] });
            if (p.depth < 0.2) continue;
            P.glow(g, p.x, p.y, 0.5 * p.s, 0.38 * p.s, L.tint, 0.22 * L.amp, 'screen');
            flat(g, P.oval(p.x, p.y, 0.16 * p.s, 0.12 * p.s, 12), L.tint, 0.12 * L.amp);
        }
        // the glass itself: a little of the room's dark blue over what is outside
        flat(g, poly, NIGHT_FILL, 0.18);
        g.restore();
    }
    // the sets' and the rack's top edges, caught by the window's night and the ceiling: a thin cold
    // line that keeps their silhouettes off the dark (a painter's rim; static, so one sprite)
    // the white vinyl letters on the glass, for the street: from in here they read backwards; the
    // glass is 'out' for the light map, so they are painted as the screens leave them, a cold pale
    function vinyl(g, c) {
        const y0 = 2.18, y1 = 2.42, x0 = -1.95, x1 = -0.95, q = quad(c.pt([x0, y1, FRONT.glass]), c.pt([x1, y1, FRONT.glass]), c.pt([x1, y0, FRONT.glass]), c.pt([x0, y0, FRONT.glass]));
        // (q runs right to left on the screen: the word comes out as a mirror image, as it is)
        textQ(g, 'ビデオ', q, 0.04, 0.05, 0.3, 0.9, { col: pc('#9ea6dc'), seed: 'vn/vinyl', alpha: 0.7 });
    }
    function rims(g, c) {
        const rim = pc('#9aa4e8');
        for (const tv of TVS) {
            const w2 = tv.w / 2, y1 = tv.y0 + tv.h, P3 = (sx, d) => tv3(tv.s + sx, y1, d);
            R3(g, c, P3(-w2, tv.front), P3(w2, tv.front), rim, 1.4, { alpha: 0.5, seed: 'vn/rim' + tv.id });
            R3(g, c, P3(w2, tv.front), P3(w2 * 0.8, tv.front - tv.d), rim, 1.1, { alpha: 0.3, seed: 'vn/rims' + tv.id });
        }
        const k = NI.cab;
        R3(g, c, tv3(k.s0, k.h, k.d1), tv3(k.s1, k.h, k.d1), rim, 1.3, { alpha: 0.4, seed: 'vn/rimrack' });
    }
    function nightBack(g, env, t, o = {}) {
        const c = cam('night');
        Motion.sprite('videoshop/night/out', FULL, env.k, (gg) => { paintNightOut(gg); P.gouache(gg, 1); }).draw(g);
        const set = nightSet(env, 'room', paintNightRoom);
        lightUp(g, env, set, t, 'room');
        Motion.sprite('videoshop/night/rims', FULL, env.k, (gg) => { rims(gg, c); vinyl(gg, c); }).draw(g);
        const lit = TVS.map((tv, i) => screen(g, c, tv, i, t));
        reflections(g, c, lit);
        deckClock(g, c, t);
        Motion.sprite('videoshop/night/exit', FULL, env.k, (gg) => exitSign(gg, c)).draw(g);
        exitSign(g, c, true);
        if (o.between) o.between(g, c);
    }
    function nightFore(g, env, view, t = 0, o = {}) {
        if (view !== 'night') return;
        const set = nightSet(env, 'near', paintNightNear);
        g.save();
        // (the near layer is mostly empty: draw its night and its light only where it has paint)
        lightUp(g, env, set, t, 'near');
        g.restore();
    }
    /**
     * The light at a place of the shop at night: L(col, k) → the paint as the night's fill and the
     * three screens light it now (k −1 turned from the sets … 1 facing them); L.dir the way to them
     * (their light's weighted middle). For the cast: tvLight(x, y, z, t).
     */
    function tvLight(x, y, z, t = 0) {
        const fill = P.C(NIGHT_FILL).map((v) => v / 255), win = WIN_TINT.map((v) => v / 255);
        let add = [0, 0, 0], dir = [0, 0, 0];
        TVS.forEach((tv, i) => {
            const S = scrOf(tv), st = showAt(tv, i, t), v = [S.c[0] - x, S.c[1] - y, S.c[2] - z], d = Math.hypot(v[0], v[1], v[2]), u = v.map((a) => a / d);
            const lob = Math.max(0, -(u[0] * NI.n[0] + u[2] * NI.n[1])), d0 = 0.25 + 1.0 * Math.sqrt(S.w * S.h);
            const e = (Math.pow(lob, 1.5) * d0) / d, lv = e < 0.05 ? 0 : e < 0.1 ? 0.22 : e < 0.2 ? 0.45 : e < 0.38 ? 0.72 : 1, k = GAIN * st.amp * lv;
            add = add.map((a, j) => a + (st.tint[j] / 255) * k);
            dir = dir.map((a, j) => a + u[j] * lv);
        });
        const dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
        const L = (col, k = 0) => {
            const c0 = P.C(col), f = clamp((k + 0.25) / 1.25);
            return c0.map((v, j) => clamp(v * (fill[j] + win[j] * 0.15 + add[j] * f), 0, 255));
        };
        L.dir = dir.map((v) => v / dl);
        return L;
    }
    const NIGHTINFO = {
        PLAN: { ...NI, TVS, PILES, LOOSE, CASE: LCASE },
        screens: (t) => TVS.map((tv, i) => { const st = showAt(tv, i, t); return { id: tv.id, c: scrOf(tv).c, quad: scrOf(tv).q, tint: st.tint, amp: st.amp, show: tv.show }; }),
        tint: (t) => TVS.map((tv, i) => showAt(tv, i, t).tint),
    };
    // <<< solo · the shop at night <<<

    // ------------------------------------------------------------------ assembly
    const FULL = { x: 0, y: 0, w: W, h: H };
    /**
     * Everything behind the cast, logical 1440 × 1080: each view is painted once at the output
     * scale and cached; only what moves is drawn every frame.
     *   wall    o.pass: null, or 0…1 as the green light crosses the window (it goes in front of
     *           the sky and the bay, behind the roofs, the tank and the wires; its glow lies on
     *           the glass, the opening, the sill and the wall round the window)
     *           o.snow: true / false to force the monitor's snow (by default two drawings of it
     *           as the light goes behind the tank)
     *   spines  o.pick: { k: 0…1 } tips «オーロラ» out of the row
     *   counter o.mid(g, cam): whoever stands behind the counter (drawn between what is beyond
     *           it and its top); o.stamped: the day's mark is on the card; o.card: where it
     *           lies ({ x, z, rot }), or false to leave it to the shot; o.rest: false to leave
     *           the stamp and the tapes to the shot (VideoShop.counter has their painters)
     *   door    the glazed front from inside. The door's angle and the bell's swing, either
     *             o.doorAt(t) → degrees (0 shut, opening out) on the same clock as t, with o.t0
     *               the shot's start: the bell and the hanging sign are integrated from t0 and
     *               everything is sampled on twos from t0 (o.twos: false for every frame), or
     *             o.door (degrees), o.bell ({ a, b, ca, cb, ring } from VideoShop.door.bell, or a
     *               number: its swing along the leaf, rad), o.sign (from VideoShop.door.sign)
     *           o.out(g, cam): what is seen through the glass (default: Avenue.back(g, env, 'out',
     *             t, { lit: 1 }) when sets/avenue.js has that view, else a stand-in painting)
     *           o.beyond(g, cam): what is outside, nearer than that painting (Riku once he is
     *             out): drawn before the open leaf and the front's frames
     *           o.between(g, cam): what is outside but nearer than the open leaf, clipped to the
     *             openings (drawn after the leaf, before the front)
     *           o.ticks: false to leave the bell's ring ticks to the shot (VideoShop.door.ticks)
     *           Whoever is inside the room is drawn by the shot after back() returns.
     */
    function back(g, env, view, t = 0, o = {}) {
        if (view === 'night') return nightBack(g, env, t, o);   // the solo: see «the shop at night»
        if (view === 'wall') {
            const u = o.pass == null || o.pass <= 0 || o.pass >= 1 ? null : o.pass;
            Motion.sprite('videoshop/far', OUT, env.k, (gg) => { paintFar(gg); P.gouache(gg, 1); }).draw(g);
            if (u !== null) light(g, t, u);
            Motion.sprite('videoshop/lot', OUT, env.k, (gg) => { paintLot(gg); P.gouache(gg, 1); }).draw(g);
            Motion.sprite('videoshop/wall', FULL, env.k, (gg) => { paintWall(gg); P.gouache(gg, 1); }).draw(g);
            if (u !== null) spill(g, t, u);
            if (o.snow ?? (u !== null && u >= 0.53 && u < 0.6)) snow(g, t);
        } else if (view === 'counter') {
            const c = cam('counter');
            Motion.sprite('videoshop/counter-far', FULL, env.k, (gg) => { paintCounterFar(gg); P.gouache(gg, 1); }).draw(g);
            if (o.mid) o.mid(g, c);
            Motion.sprite('videoshop/counter-top', FULL, env.k, (gg) => { paintCounterTop(gg); P.gouache(gg, 1); }).draw(g);
            if (o.card !== false) card(g, c, !!o.stamped, o.card ?? CARD);
            if (o.rest !== false) { stamp(g, c, REST.stamp); tapes(g, env, c, REST.tapes); }
        } else if (view === 'door') {
            const c = cam('door'), st = doorState(t, o);
            if (o.out) o.out(g, c);
            else if (typeof Avenue !== 'undefined' && Avenue.VIEWS && Avenue.VIEWS.out) Avenue.back(g, env, 'out', t, { lit: 1 });
            else Motion.sprite('videoshop/door-out', FULL, env.k, (gg) => { paintOutside(gg); P.gouache(gg, 1); }).draw(g);
            if (o.beyond) o.beyond(g, c);
            leaf(g, st.door, st.sign);
            const at = bell(g, st.door, st.bell);
            if (o.between) {
                g.save();
                g.beginPath();
                for (const p of openings()) { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]); g.closePath(); }
                g.clip();
                o.between(g, c);
                g.restore();
            }
            Motion.sprite('videoshop/door', FULL, env.k, (gg) => { paintDoor(gg); P.gouache(gg, 1); }).draw(g);
            closerArm(g, st.door);
            if (o.ticks !== false) ringTicks(g, st.t, st.door, st.bell, at);
        } else {
            Motion.sprite('videoshop/spines', FULL, env.k, (gg) => { paintSpines(gg); P.gouache(gg, 1); }).draw(g);
            pick(g, env, clamp(o.pick ? o.pick.k ?? 0 : 0));
        }
    }
    /** The spines of the insert's row, in metres on the shelves' face: { x0, x1, y0, y1, title, pick }. */
    const spines = () => {
        const yb = SH.boards[ROW], s = stock();
        return s[0][ROW].concat(s[1][ROW]).filter((cs) => !cs.gap && cs.x1 > 0.1 && cs.x0 < 0.8).map((cs) => ({ x0: cs.x0, x1: cs.x1, y0: yb, y1: yb + SH.ch + cs.dh, title: cs.sp.title, pick: !!cs.pick }));
    };
    /** The picked tape on the insert's screen when tipped by k: its spine's corners and the middle of its head's front edge. */
    const pickAt = (k = 0) => { const { cs, at: A3 } = tipped(k); return { quad: [A3(cs.x0, 0), A3(cs.x1, 0), A3(cs.x1, 1), A3(cs.x0, 1)], top: A3((cs.x0 + cs.x1) / 2, 0), x0: cs.x0, x1: cs.x1 }; };

    /**
     * The picked tape as a thing in the room when tipped by k: head(d, x) a place on its head d
     * metres back from the spine, box its case (c the centre, ax its axes, h its half sizes),
     * and row: the case of the whole row it stands in. For a hand that touches it and goes behind it.
     */
    const pick3 = (k = 0) => {
        const { cs, co, si, p3 } = tipped(k), xm = (cs.x0 + cs.x1) / 2, yb = SH.boards[ROW], [bx0, bx1] = BAYS[0];
        const foot = p3(xm, 1, 0), up = [0, co, -si], deep = [0, si, co];
        return {
            head: (d = 0, x = xm) => p3(x, 0, d), x0: cs.x0, x1: cs.x1,
            box: { c: [xm, foot[1] + (up[1] * SH.ch + deep[1] * SH.cd) / 2, foot[2] + (up[2] * SH.ch + deep[2] * SH.cd) / 2], ax: [[1, 0, 0], up, deep], h: [(cs.x1 - cs.x0) / 2, SH.ch / 2, SH.cd / 2] },
            row: { c: [(bx0 + bx1) / 2, yb + SH.ch / 2, SH.face + SH.cd / 2], ax: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], h: [(bx1 - bx0) / 2, SH.ch / 2, SH.cd / 2] },
        };
    };

    return {
        VIEWS, at, back, passAt, spines, pickAt, pick3, under,
        cam, fore: nightFore, tvLight, night: NIGHTINFO,   // the solo: «the shop at night»
        counter: { cam: () => cam('counter'), CT, REST, PAD, CARD, CASE, BAG, STAMP, stamp, tapes, card, cardBox, bag, bagUV, solid, plate },
        /**
         * The door view's plan and its moving parts, in VideoShop's metres (avenue x = 6.2 + z, avenue z = 10 − x).
         *   cam()                      the view's camera
         *   PLAN                       { FRONT, DOOR, WINDOW, PIER, ENDPIER }
         *   hinge                      { x, z }: the vertical axis the leaf turns about
         *   at(deg, u, y, w)           a place on the leaf opened by deg: u metres from the hinge along it,
         *                              y up, w in from its outer face (0.04: its inner face)
         *   handle(deg)                the bar handle: { top, bottom, grip (where the palm goes, 1.05 up,
         *                              on the bar's room side), push (the way a palm pushes it), posts }
         *   bell(doorDegAt, t0, t)     the bell's swing at t, integrated from t0 (doorDegAt: degrees on the
         *                              clock of t): { a, b, ca, cb, ring 0…1, hits: [[time, 'clap'|'glass', strength]] }
         *   sign(doorDegAt, t0, t)     the hanging sign's swing, the same way
         *   bellAt(deg, swing)         the bell on screen: { c, r } (and in metres: tip, mouth, down)
         *   ticks(g, t, deg, swing)    the ring ticks, for a shot that draws them over its cast (t on the
         *                              drawing's time, as state(t, o).t: ticks on drawings with a strike)
         *   state(t, o)                what back(…, 'door', t, o) draws: { t (on twos), door, bell, sign }
         */
        door: {
            cam: () => cam('door'), PLAN: { FRONT, DOOR, WINDOW: DOORWIN, PIER, ENDPIER }, hinge: { x: DOOR.hinge[0], z: DOOR.hinge[1] },
            at: (deg, u, y, w) => leafOf(deg).P(u, y, w),
            handle: (deg) => {
                const L = leafOf(deg), h = DOOR.handle, w = DOOR.th + h.off;
                return { top: L.P(h.u, h.y1, w), bottom: L.P(h.u, h.y0, w), grip: L.P(h.u, 1.05, w + h.r), push: L.n.map((v) => -v), posts: h.posts.map((y) => [L.P(h.u, y, DOOR.th), L.P(h.u, y, w)]), r: h.r };
            },
            bell: bellSwing, sign: signSwing, bellAt,
            ticks: (g, t, deg, sw) => ringTicks(g, t, deg, sw, bellAt(deg, sw)),
            state: doorState,
        },
        sill: { x: -0.95, y: SILL.y, z: 4.5 },
        row: { board: SH.boards[ROW], y0: SH.boards[ROW], y1: SH.boards[ROW] + SH.ch, z: SH.face },
        PLAN: { ROOM, WIN, SILL, NEWR, SH, BAYS, UPS, PICK, TV },
    };
})();
