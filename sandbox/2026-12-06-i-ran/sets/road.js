// i-ran · the station road: from the covered avenue's near mouth (z = 0 of sets/avenue.js) along
// the same axis towards −z to the level crossing. Global: Road. Needs CelPaint, CelFilm, Song,
// Sky, Town, Mob, Hand3 and sets/avenue.js (Avenue: its kit and its rigs) loaded first.
//
// THE PLAN (metres, the avenue's: x across, positive to the right as you look up the avenue,
// so on the left of whoever walks out of it towards −z; y up; z along):
//   the carriageway between x = ±3.0 (white edge lines), a strip outside each line with the
//   gutter's concrete lids along the property line at x = ±3.6
//   the walker's left (x > 0, the side the walk's pans look at) from the mouth:
//     −0.4 … −7.4    a single-storey house set back behind a block wall, a pine over the wall;
//                    a cat on the wall (bar 34)
//     −7.5           a concrete pole with a street lamp (lamp 0)
//     −7.8 … −11.6   the electronics shop 田中デンキ, built to the line: its window holds a stack
//                    of televisions, each on its own channel (a weather map, a baseball game, our
//                    own cartoon cat, a test card); on bar 37's downbeat every screen goes to snow
//     −11.6 … −17.6  a vacant lot for sale (weeds, a rope fence), a telephone box and a drinks
//                    machine at its corner; behind it allotments, so the green light shows
//                    through it over the far roofs (bar 36)
//     −17.6 … −23    an old wooden house close to the line, its lattice front, pots, a bicycle
//     … generic houses, walls and small shops (seen down the road in the lamps' shot) …
//     −80 … −88      a two-storey block of flats with its outside stair
//     −88 … −97.5    the little station カモメ: its front to the road behind a forecourt, the
//                    clock in its gable (5:47 when it is right), the canopy over the doors
//     −96 … −97.5    a block wall at the forecourt's end (a cat on it, bar 41)
//     −97.5 … −106   the bicycle park: a rack of bicycles along the line (a cat under one), a
//                    shed with a corrugated roof (a cat on it)
//     −106 … −115.5  shrubs, the railway's fence at −115.5; the corridor −116 … −124 is the
//                    level crossing's (sets/crossing.js) and stays empty here
//   the other side (x < 0): houses behind walls, a garage, small shops, to −113
//   the poles along x = 3.45 every 23 m carry the street lamps (z −7.5, −30.5, −53.5, −76.5,
//   −101); a back street's line of tall poles at x = 16 carries the wires the gulls sit on
//
// THE LIGHT: two paintings, dusk (0) and night (1), mixed by night(t) = smoothstep from bar 32
// to bar 51, as the avenue mixes its two. What comes on by itself is not mixed but switched:
// each lit window is its own piece with its own time (on twos, a flicker for a tube), each lamp
// is drawn live (on at its time in the dusk; in bar 43 they go out in a row towards the lamps'
// camera, one a beat, and come back). The green light hangs low ahead at (+2000, 300 → 40 by bar
// 48, −1000), in the sky's layer, so the houses hide it and the gaps show it.
//
// THE VIEWS:
//   the walk's pan: Avenue's rig 'side' (the eye 2.4 m to his right, looking +x) on the road's
//     camera z, Road.Z(t): Road.back(g, env, 'pan', t, o) and Road.fore(g, env, 'pan', t, o)
//   'clock': the insert on the station's clock (bar 39): its hands spin, then stop at 5:47
//   'lamps': from near the crossing up the road towards the avenue, Riku small (bar 43)
const Road = (() => {
    const K = Avenue.kit, { P, T, pc, mix, mul, tone, css, clamp, lerp, smooth, W, H, tools, area, grade, poly, rule, rect, mid, cellOn, centre, makeCam, RIGS, WORLDS, SPEED, AZ_Z } = K;
    const TT = Town.T, DEG = Math.PI / 180;
    const B = (n, k = 0) => Song.B(n, k);
    /** The road's dusk (0) to night (1). */
    const night = (t) => smooth(B(32), B(51), t);
    const twos = (t, at = 0) => Song.twos(t, at);
    const HALF = 3.6, LINE = 2.95, POLE_X = 3.45;

    // ------------------------------------------------------------------ paints
    const C = {
        block: pc('#dccfc4'), blockDark: pc('#b9aaa2'), cap: pc('#ece2d8'), moss: pc('#8a9b78'),
        hedge: pc('#6f9483'), hedgeDark: pc('#4f7469'), hedgeLit: pc('#9fbd96'), pine: pc('#5d8579'), pineDark: pc('#3f6260'), bark: pc('#8a6d6a'),
        tar: T.tar, tarDark: pc('#6f6a6c'), lid: pc('#c9c1bc'), lidDark: pc('#9d9592'), lineW: pc('#f6efe6'),
        pole: pc('#b9b6b8'), poleDark: pc('#8e8a90'), wire: pc('#4d4b58'), lampHead: pc('#dfe3df'),
        sash: pc('#d6d9dc'), glassDusk: pc('#8f9fb6'), glassNight: pc('#46506c'), curtain: TT.cloth,
        lit: pc('#ffe2a8'), litDeep: pc('#f7b56e'), tube: pc('#f2fbf0'),
        weed: pc('#9cad7c'), weedDark: pc('#6d8668'), weedDry: pc('#c9b98a'), earth: pc('#b5a093'), gravel: pc('#c8bcb2'),
        wood: pc('#9d7b6c'), woodDark: pc('#6d5552'), woodPale: pc('#c9a98f'),
        green: pc('#5e9e7c'), phone: pc('#8dc98f'),
    };
    const WALLS = TT.walls, ROOFS = TT.roofs;
    const NIGHT_TINT = pc('#2e3656'), DUSK_TINT = pc('#8a86a8'), NIGHT_HAZE = pc('#4b5478');

    // ------------------------------------------------------------------ the plan
    // Every lot: { kind, s (side: 1 the pans' side), z0 (its near end, towards the mouth), z1 (far), … }
    const PLAN = [];
    const lot = (o) => PLAN.push(o);
    // the pans' side, worked out shot by shot (see the table above)
    lot({ kind: 'home', s: 1, z0: -0.4, z1: -7.4, back: 2.6, deep: 7.5, floors: 1, wall: 0, roof: 1, gate: 0.9, pine: 4.6, name: '中川', bikes: [[1.9, 0.2, 'blue'], [2.6, 0.25, 'red']], hedge: true });
    lot({ kind: 'tv', s: 1, z0: -7.8, z1: -11.6 });
    lot({ kind: 'vacant', s: 1, z0: -11.6, z1: -17.6 });
    lot({ kind: 'old', s: 1, z0: -17.6, z1: -23.0 });
    // the stretch between, generic (seen only down the road, small)
    {
        const r = P.rng('road/plots');
        for (const s of [1, -1]) {
            let z = s > 0 ? -23.4 : -0.4;
            const end = s > 0 ? -79.6 : -112.8;
            while (z > end + 4) {
                const w = 6 + r() * 5, roll = r(), z1 = Math.max(end, z - w);
                if (s < 0 && z > -11 && z1 < -11) { z = -11; continue; }
                if (roll < 0.52) lot({ kind: 'home', s, z0: z, z1, back: 1.6 + r() * 3, deep: 7 + r() * 3, floors: r() < 0.55 ? 2 : 1, wall: Math.floor(r() * WALLS.length), roof: Math.floor(r() * ROOFS.length), gate: 0.6 + r() * (w - 2.5), pine: r() < 0.4 ? w * (0.5 + r() * 0.3) : null, name: ['山田', '小川', '田中', '大川', '古川', '上田', '中山'][Math.floor(r() * 7)], hedge: r() < 0.45, seed: z * s });
                else if (roll < 0.72) lot({ kind: 'shop', s, z0: z, z1, wall: Math.floor(r() * WALLS.length), roof: Math.floor(r() * ROOFS.length), shut: r() < 0.6, name: ['タバコ', 'コメ', 'サケ', 'クリーニング', 'パン'][Math.floor(r() * 5)], seed: z * s });
                else if (roll < 0.84) lot({ kind: 'garage', s, z0: z, z1, wall: Math.floor(r() * WALLS.length), roof: Math.floor(r() * ROOFS.length), seed: z * s });
                else lot({ kind: 'home', s, z0: z, z1, back: 1.2, deep: 8, floors: 2, wall: Math.floor(r() * WALLS.length), roof: Math.floor(r() * ROOFS.length), gate: 1.0, name: '本田', hedge: false, seed: z * s });
                z = z1 - 0.3;
            }
        }
    }
    // the station's end of the road, on the pans' side
    lot({ kind: 'flats', s: 1, z0: -80.0, z1: -88.0 });
    lot({ kind: 'station', s: 1, z0: -88.0, z1: -97.5 });
    lot({ kind: 'bikes', s: 1, z0: -97.5, z1: -106.0 });
    lot({ kind: 'verge', s: 1, z0: -106.0, z1: -115.5 });
    // and opposite it, near the crossing (big in the lamps' shot)
    lot({ kind: 'home', s: -1, z0: -100.4, z1: -106.6, back: 2.2, deep: 8, floors: 2, wall: 4, roof: 3, gate: 4.8, pine: 2.0, name: '大田', hedge: false, seed: 7 });
    lot({ kind: 'shop', s: -1, z0: -106.9, z1: -112.8, wall: 2, roof: 5, shut: false, name: 'タバコ', seed: 8, corner: true });
    const LAMPS = [-7.5, -30.5, -53.5, -76.5, -101].map((z, i) => ({ i, z, x: POLE_X, y: 4.25, arm: 0.85 }));
    const POLES = LAMPS.map((l) => l.z).concat([-19, -42, -65, -88.6, -112.4].map((z) => z)).map((z) => ({ z, lamp: LAMPS.find((l) => l.z === z) }));
    // the back street's tall poles the gulls' wires hang from, at x = 16
    const BACK = { x: 16, y: 8.1, poles: [8, -14, -36, -58, -80, -102] };
    const CLOCK = { x: 0, y: 3.55, z: -92.75, r: 0.34, h: 5, m: 47 };   // x set from the station's front below
    const CATS = [
        { id: 'wall34', x: HALF + 0.11, y: 1.42, z: -6.9, psi: Math.PI / 2, coat: 'tabby', size: 1.0, at: null },
        { id: 'wall', x: HALF + 0.11, y: 1.22, z: -96.8, psi: Math.PI / 2 - 0.2, coat: 'calico', size: 1.0, at: 1 },
        { id: 'roof', x: HALF + 2.3, y: 2.38, z: -98.6, psi: Math.PI / 2 + 0.3, fur: '#4a4150', furDark: '#2e2934', size: 0.95, at: 2 },
        { id: 'bike', x: HALF + 0.42, y: 0.0, z: -99.95, psi: Math.PI / 2 + 0.1, fur: '#e9aa72', furDark: '#c47f52', size: 0.92, at: 3 },
    ];
    const GULLS = [[-1.2, 0, 1], [-2.0, 1, -1], [-4.4, 2, 1], [-5.1, 1, 1], [-19.5, 0, -1], [-21.0, 2, 1], [-95.5, 1, 1], [-96.4, 0, -1], [-103.5, 2, 1]];

    // ------------------------------------------------------------------ the light
    // L: 0 the dusk, 1 the night. k: how a surface takes the light (−1 turned away … 1 to the sky).
    function lightOf(c, L) {
        const azOf = (p) => Math.atan2(p[0] - c.eye[0], p[2] - c.eye[2]) / DEG + AZ_Z;
        const hazeD = (p) => Sky.at(azOf(p), 1.2);
        return (col, p, k = 0) => {
            col = pc(col);
            const d = Math.max(0.5, c.dist(p)), mouth = smooth(-6, -0.4, p[2]) * (1 - smooth(0.8, 4, Math.abs(p[0]) - HALF));
            let out;
            if (!L) {
                const v = 0.84 + 0.09 * k + 0.04 * clamp(p[1] / 6);
                out = mix([col[0] * v * 0.95, col[1] * v * 0.93, col[2] * v * 1.02], DUSK_TINT, 0.16 - 0.04 * k);
                out = mix(out, hazeD(p), 0.75 * (1 - Math.exp(-d / 150)));
            } else {
                const v = 0.4 + 0.07 * k + 0.05 * clamp(p[1] / 6);
                out = mix([col[0] * v * 0.82, col[1] * v * 0.88, col[2] * v * 1.12], NIGHT_TINT, 0.36 - 0.06 * k);
                out = mix(out, NIGHT_HAZE, 0.7 * (1 - Math.exp(-d / 110)));
            }
            return mix(out, mix(mul(col, 0.95), T.inside, 0.25), mouth * (L ? 0.45 : 0.3));
        };
    }

    // ------------------------------------------------------------------ the painter's kit for one camera
    // Builds the avenue's tools on the road's light: E.L(col, p, k), E.box, E.cyl, E.fill, E.line, E.text…
    function kitFor(g, c, L, o = {}) {
        const Lf = lightOf(c, L), dz = (z, x = 0, y = 1.2) => c.depth([x, y, z]);
        const S = {
            eve: !!L,
            light: (col, z, k = 0, y = 1.2, x = 0) => Lf(col, [x ?? 0, y, z], k),
            lightD: (col, z, k = 0, y = 1.2, x = 0) => Lf(col, [x ?? 0, y, z], k),
            glowing: (col, z, x = 0, y = 1.2) => (L ? pc(col) : mix(pc(col), Lf(col, [x, y, z], 0.4), 0.18)),
            inside: (col, z, k = 0, x = 0, y = 1.2) => mix(mul(pc(col), 0.92 + 0.1 * k), T.inside, 0.22),
            sAt: (z, x = 0, y = 1.2) => c.F / Math.max(0.5, dz(z, x, y)),
            dz,
            unit: (u) => { if (o.units) o.units.push({ ...u, d: dz(u.z, u.x ?? 0, 1) }); },
            live: () => {},
        };
        const E = tools(g, c, S);
        E.Lf = Lf;
        E.night = L;
        return E;
    }
    // a map on an upright face of the plan that faces the road (side s): a along the road from
    // the lot's near end (z0, towards −z), y up, out d towards the road from the face at X
    const faceOf = (s, X, z0) => (a, y, d = 0) => [s * (X - d), y, z0 - a];
    // its quad map (u, v) → screen, u from a0 to a1, v from y0 to y1, turned to read left to right
    const qOf = (E, A, a0, a1, y0, y1, d = 0) => E.lr((u, v) => E.pt(A(lerp(a0, a1, u), lerp(y0, y1, v), d)));
    const w = (E, p, k, lo = 0.5, hi = 14) => clamp(E.sc(p) * k, lo, hi);

    // ------------------------------------------------------------------ small things
    // A block wall along the line from a0 to a1 (A: its face's map), h high: concrete blocks,
    // a cap, the rain's streaks, moss at its foot, a run of open blocks
    function blockWall(E, A, a0, a1, h, seed, o = {}) {
        const { g } = E, pm = A((a0 + a1) / 2, h / 2), sc = E.sc(pm), r = P.rng('rd/bw' + seed), q = qOf(E, A, a0, a1, 0, h);
        grade(g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [E.L(C.block, A(a0, h, 0), 0.25), E.L(C.block, pm, 0.05), E.L(mix(C.block, C.blockDark, 0.4), A(a0, 0.1, 0), -0.1)], { seed: 'rd/bw' + seed, drift: 0.025, streak: 0.5, wob: 0.4 });
        const len = a1 - a0;
        if (sc > 18) {
            for (let y = 0.2; y < h - 0.05; y += 0.2) E.line(A(a0, y, 0.002), A(a1, y, 0.002), E.L(C.blockDark, pm, -0.2), clamp(sc * 0.008, 0.4, 1.6), { alpha: 0.55, dry: 0.2, seed: y });
            if (sc > 40) for (let y = 0, row = 0; y < h - 0.05; y += 0.2, row++) for (let a = a0 + (row % 2 ? 0.2 : 0); a < a1; a += 0.4) E.line(A(a, y, 0.002), A(a, Math.min(h - 0.08, y + 0.2), 0.002), E.L(C.blockDark, pm, -0.2), clamp(sc * 0.007, 0.4, 1.3), { alpha: 0.45, dry: 0.3 });
        }
        // a course of open blocks (the classic pierced pattern), and through them the garden's dark
        if (o.open && sc > 30) {
            const y0 = h - 0.6;
            for (let a = a0 + 0.4; a < a1 - 0.6; a += 0.8) {
                const qq = qOf(E, A, a, a + 0.4, y0, y0 + 0.2, 0.002);
                for (const [u0, u1] of [[0.08, 0.46], [0.54, 0.92]]) poly(g, [qq(u0, 0.15), qq(u1, 0.15), qq((u0 + u1) / 2, 0.85)], E.L(C.hedgeDark, pm, -0.8), 0.95);
            }
        }
        // the cap, its top lit by the sky
        E.box(A(a0 - 0.03, h, 0.03), A(a1 + 0.03, h + 0.07, -0.18), C.cap, {});
        if (sc > 16) for (let k = 0; k < Math.round(len * 1.6); k++) { const a = a0 + r() * len; E.line(A(a, h, 0.004), A(a, h - 0.2 - r() * 0.7, 0.004), E.L(C.tarDark, pm, -0.3), clamp(sc * (0.02 + 0.03 * r()), 0.7, 6), { alpha: 0.12 + 0.12 * r(), dry: 0.5 }); }
        if (sc > 16) for (let k = 0; k < Math.round(len * 2); k++) { const a = a0 + r() * len, p = E.pt(A(a, 0.04 + r() * 0.12, 0.01)); P.dab(g, p[0], p[1], sc * (0.06 + 0.1 * r()), sc * (0.03 + 0.04 * r()), 0, E.L(C.moss, A(a, 0, 0), -0.1), { alpha: 0.5, seed: k }); }
    }
    // a hedge over a wall: clipped, a mass of small leaves, lit on top
    function hedge(E, A, a0, a1, y0, y1, seed) {
        const { g } = E, r = P.rng('rd/hd' + seed), pm = A((a0 + a1) / 2, (y0 + y1) / 2, -0.25), sc = E.sc(pm);
        const pts = [];
        for (let i = 0; i <= 16; i++) { const a = lerp(a0, a1, i / 16); pts.push(E.pt(A(a, y1 - 0.06 * r(), -0.2))); }
        pts.push(E.pt(A(a1, y0, -0.25)), E.pt(A(a0, y0, -0.25)));
        area(g, pts, E.L(C.hedge, pm, 0), { seed: 'rd/hd' + seed, wob: 0.8, drift: 0.04 });
        const n = Math.round((a1 - a0) * (y1 - y0) * 26);
        for (let k = 0; k < n && sc > 14; k++) {
            const a = lerp(a0, a1, r()), y = lerp(y0 + 0.05, y1 - 0.02, Math.sqrt(r())), p = E.pt(A(a, y, -0.18)), up = (y - y0) / (y1 - y0);
            P.dab(g, p[0], p[1], sc * (0.05 + 0.04 * r()), sc * (0.035 + 0.025 * r()), r() * 3, E.L(up > 0.75 ? C.hedgeLit : up < 0.3 ? C.hedgeDark : C.hedge, p, up - 0.3), { alpha: 0.85, seed: k });
        }
    }
    // a pruned pine: a crooked trunk and its foliage in flat clouds, tier on tier
    function pine(E, p, h, seed) {
        const { g } = E, r = P.rng('rd/pn' + seed), sc = E.sc(p);
        const trunk = [p, [p[0] + 0.15, p[1] + h * 0.35, p[2] - 0.2], [p[0] - 0.1, p[1] + h * 0.7, p[2] + 0.1], [p[0] + 0.2, p[1] + h, p[2]]];
        P.stroke(g, trunk.map(E.pt), clamp(sc * 0.16, 1, 30), E.L(C.bark, p, -0.2), { t0: 1, t1: 0.45, seed: 'pt' + seed });
        P.stroke(g, trunk.map(E.pt), clamp(sc * 0.05, 0.6, 9), E.L(mix(C.bark, T.white, 0.3), p, 0.3), { t0: 0.6, t1: 0.3, alpha: 0.5, seed: 'pt2' + seed });
        const tiers = [[0.45, 1.1, -0.5], [0.66, 0.85, 0.45], [0.85, 0.75, -0.25], [1.0, 0.62, 0.2]];
        for (const [u, R, off] of tiers) {
            const c0 = [p[0] + 0.1, p[1] + h * u, p[2] + off], cp = E.pt(c0), Rx = R * sc, Ry = R * sc * 0.38;
            for (const [k, col, dy] of [[1.1, C.pineDark, 0.25], [1, C.pine, 0], [0.75, C.hedgeLit, -0.25]]) {
                for (let i = 0; i < 26; i++) {
                    const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * k;
                    P.dab(g, cp[0] + Math.cos(a) * Rx * rr, cp[1] + Math.sin(a) * Ry * rr + dy * Ry, sc * (0.12 + 0.08 * r()), sc * (0.06 + 0.04 * r()), (r() - 0.5) * 0.6, E.L(col, c0, -dy * 2), { alpha: 0.9, seed: i });
                }
            }
        }
    }
    // potted plants in a row along a front
    function pots(E, A, a0, a1, seed) {
        const r = P.rng('rd/pt' + seed);
        for (let a = a0; a < a1; a += 0.32 + r() * 0.2) {
            const p = A(a, 0, 0.22 + r() * 0.15), rr = 0.1 + r() * 0.06, col = [C.woodPale, T.brick, pc('#7c8fa8'), T.tin][Math.floor(r() * 4)];
            K.pot(E, p, rr, rr * 1.3, col, { r: rr * (1.4 + r()), n: 10 + Math.floor(r() * 8) });
        }
    }

    // ------------------------------------------------------------------ the houses
    // A gabled roof along the road over a box [xa, xb] × [za, zb] from its eaves at y0, the
    // ridge rising by rise; tiles in courses and ribs, the ridge's cap, the eave's line of tile ends
    function roof(E, s, xa, xb, za, zb, y0, rise, col, seed, o = {}) {
        const { g } = E, ov = o.over ?? 0.45, xf = s * (Math.min(Math.abs(xa), Math.abs(xb)) - ov), xk = s * (Math.max(Math.abs(xa), Math.abs(xb)) + ov), xr = (xf + xk) / 2;
        const z0 = Math.max(za, zb) + ov * 0.6, z1 = Math.min(za, zb) - ov * 0.6, yr = y0 + rise;
        const front = [[xf, y0, z0], [xf, y0, z1], [xr, yr, z1], [xr, yr, z0]], pm = [lerp(xf, xr, 0.5), y0 + rise / 2, (z0 + z1) / 2], sc = E.sc(pm);
        const back = [[xk, y0, z0], [xk, y0, z1], [xr, yr, z1], [xr, yr, z0]];
        const sees = (n, p) => E.sees(p, n);
        const nF = [-s * 0.5, 0.86, 0], nB = [s * 0.5, 0.86, 0];
        const q = (u, v) => E.pt([lerp(xf, xr, v), lerp(y0, yr, v), lerp(z0, z1, u)]);
        // the gable ends (the near one, towards the camera), its bargeboards
        for (const ze of [z0, z1]) {
            if (!E.sees([xr, y0, ze], [0, 0, ze === z0 ? 1 : -1])) continue;
            E.fill([[xf, y0, ze], [xk, y0, ze], [xr, yr, ze]], E.L(mix(col, T.deep, 0.35), [xr, y0 + rise / 3, ze], -0.4));
            E.line([xf, y0 - 0.02, ze], [xr, yr + 0.05, ze], E.L(C.woodDark, pm, 0), w(E, pm, 0.06, 0.8, 7), { dry: 0 });
            E.line([xk, y0 - 0.02, ze], [xr, yr + 0.05, ze], E.L(C.woodDark, pm, 0), w(E, pm, 0.06, 0.8, 7), { dry: 0 });
        }
        if (sees(nB, back[0])) grade(g, back.map(E.pt), E.pt([xk, y0, (z0 + z1) / 2]), E.pt([xr, yr, (z0 + z1) / 2]), [E.L(col, pm, 0.2), E.L(col, pm, 0.5)], { seed: 'rd/rb' + seed, drift: 0.03, streak: 0.5 });
        if (sees(nF, front[0])) {
            grade(g, front.map(E.pt), q(0.5, 0), q(0.5, 1), [E.L(col, pm, 0.05), E.L(col, pm, 0.45), E.L(mix(col, T.white, 0.12), pm, 0.75)], { seed: 'rd/rf' + seed, drift: 0.03, streak: 0.6, dir: Math.PI / 2 });
            const len = Math.abs(z0 - z1), run = Math.hypot(xr - xf, rise);
            if (sc > 10) {
                // courses along the road, each a dark line under a lit lip
                for (let v = 0.09; v < 0.97; v += 0.26 / run) { const a = q(0, v), b = q(1, v); rule(g, a, b, E.L(mix(col, T.deep, 0.55), pm, -0.4), clamp(sc * 0.012, 0.5, 2), { alpha: 0.6, dry: 0.15, seed: v }); if (sc > 30) rule(g, q(0, v + 0.04 / run), q(1, v + 0.04 / run), E.L(mix(col, T.white, 0.3), pm, 0.6), clamp(sc * 0.008, 0.4, 1.4), { alpha: 0.4, dry: 0.4, seed: v + 9 }); }
                // the ribs down the slope
                if (sc > 26) for (let u = 0.3 / len; u < 1; u += 0.3 / len) rule(g, q(u, 0.02), q(u, 0.97), E.L(mix(col, T.deep, 0.4), pm, -0.2), clamp(sc * 0.008, 0.4, 1.4), { alpha: 0.35, dry: 0.3, seed: u });
                // patches of other tiles, the lichen
                const r = P.rng('rd/rt' + seed);
                for (let k = 0; k < Math.round(len * 0.8); k++) { const u = r(), v = 0.1 + r() * 0.8; poly(g, rect(q, u, u + 0.3 / len, v, v + 0.26 / run), E.L(tone(col, (r() - 0.5) * 0.12, 0.05), pm, 0.3), 0.7); }
            }
            // the eave: a row of round tile ends, the gutter under it
            E.line([xf, y0, z0], [xf, y0, z1], E.L(mix(col, T.deep, 0.6), pm, -0.5), w(E, pm, 0.09, 1, 10), { dry: 0 });
            if (sc > 22) for (let a = 0; a < len; a += 0.3) { const p = E.pt([xf, y0 + 0.02, z0 - a]); P.dab(g, p[0], p[1], sc * 0.07, sc * 0.06, 0, E.L(col, [xf, y0, z0 - a], 0.2), { alpha: 0.9 }); }
            E.line([xf - s * 0.08, y0 - 0.09, z0], [xf - s * 0.08, y0 - 0.09, z1], E.L(T.tin, pm, 0.2), w(E, pm, 0.07, 0.8, 8), { dry: 0 });
        }
        // the ridge and its cap, the end tiles
        E.line([xr, yr + 0.04, z0 + 0.1], [xr, yr + 0.04, z1 - 0.1], E.L(mix(col, T.deep, 0.3), pm, 0.3), w(E, [xr, yr, (z0 + z1) / 2], 0.16, 1.2, 16), { dry: 0 });
        for (const ze of [z0 + 0.1, z1 - 0.1]) { const p = E.pt([xr, yr + 0.1, ze]), ss = E.sc([xr, yr, ze]); P.dab(g, p[0], p[1], ss * 0.17, ss * 0.2, 0, E.L(mix(col, T.deep, 0.4), [xr, yr, ze], 0.1), { alpha: 0.95 }); }
        if (o.aerial && sc > 8) {
            const ap = [xr, yr, lerp(z0, z1, 0.3)], top = [xr, yr + 2.2, ap[2]];
            E.line(ap, top, E.L(C.wire, ap, 0), w(E, ap, 0.025, 0.6, 3), { dry: 0 });
            for (const [y, l] of [[1.7, 0.9], [1.95, 0.7], [2.15, 0.5]]) E.line([xr - 0.0, yr + y, ap[2] - l / 2], [xr, yr + y, ap[2] + l / 2], E.L(C.wire, ap, 0), w(E, ap, 0.018, 0.5, 2.4), { dry: 0 });
        }
    }
    // A window on a face (A, as faceOf), a0…a1 along, y0…y1: an aluminium sash, frosted or with
    // curtains, dark at dusk and lit at night (the window's own piece is switched on its own time)
    function windowOn(E, A, a0, a1, y0, y1, seed, o = {}) {
        const { g } = E, pm = A((a0 + a1) / 2, (y0 + y1) / 2, 0), sc = E.sc(pm), r = P.rng('rd/wn' + seed), q = qOf(E, A, a0, a1, y0, y1, -0.04);
        const lit = E.night && !o.dark, cur = C.curtain[Math.floor(r() * C.curtain.length)], drape = r();
        const sky = E.L(E.night ? C.glassNight : C.glassDusk, pm, 0.6);
        if (lit) {
            grade(g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [mix(C.lit, T.white, 0.25), C.lit, C.litDeep], { seed: 'rd/wl' + seed, flat: sc < 40 });
            if (o.frost) poly(g, rect(q, 0, 1, 0, 1), mix(C.lit, T.white, 0.4), 0.35);
            else { const [u0, u1] = drape < 0.4 ? [0, 0.35] : drape < 0.7 ? [0.6, 1] : [0, 0.22]; poly(g, rect(q, u0, u1, 0, 1), mix(cur, C.litDeep, 0.25), 0.9); if (drape >= 0.7) poly(g, rect(q, 0.78, 1, 0, 1), mix(cur, C.litDeep, 0.25), 0.9); }
            S_unit(E, { p: pm, c: q(0.5, 0.5), r: Math.max(a1 - a0, y1 - y0) * sc * 0.55, col: css(C.lit) });
        } else {
            grade(g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [E.L(mix(C.glassDusk, T.white, 0.15), pm, 0.5), sky, E.L(mix(C.glassDusk, T.deep, 0.3), pm, -0.2)], { seed: 'rd/wd' + seed, flat: sc < 40 });
            if (o.frost) poly(g, rect(q, 0, 1, 0, 1), E.L(T.white, pm, 0.2), 0.3);
            else if (drape < 0.7) poly(g, rect(q, drape < 0.4 ? 0 : 0.6, drape < 0.4 ? 0.35 : 1, 0, 1), E.L(mix(cur, T.deep, 0.2), pm, -0.1), 0.7);
            if (sc > 24) poly(g, [q(0.15, 1), q(0.28, 1), q(0.12, 0), q(0, 0), q(0, 0.2)], E.L(T.white, pm, 0.8), 0.14);   // the sky's sheen
        }
        // the frame: the two sashes overlapping in the middle, the sill
        const fr = E.L(C.sash, pm, 0.2), fw = w(E, pm, 0.035, 0.6, 5);
        for (const [a, b] of [[q(0, 0), q(1, 0)], [q(1, 0), q(1, 1)], [q(1, 1), q(0, 1)], [q(0, 1), q(0, 0)], [q(0.5, 0), q(0.5, 1)]]) rule(g, a, b, fr, fw, { dry: 0 });
        if (sc > 30) rule(g, q(0.53, 0), q(0.53, 1), E.L(T.deep, pm, -0.4), fw * 0.4, { dry: 0, alpha: 0.6 });
        E.box(A(a0 - 0.05, y0 - 0.05, 0.06), A(a1 + 0.05, y0, -0.02), C.sash, {});
        // its storm shutters' box beside it, and a hood over it
        if (o.box) E.box(A(o.box > 0 ? a1 : a0 - (a1 - a0) / 2, y0 - 0.05, 0.12), A(o.box > 0 ? a1 + (a1 - a0) / 2 : a0, y1 + 0.05, 0), o.boxCol ?? C.sash, { k: -0.05 });
        if (o.bars && sc > 18) for (let u = 0.12; u < 1; u += 0.12) E.line(A(lerp(a0, a1, u), y0, 0.05), A(lerp(a0, a1, u), y1, 0.05), E.L(T.steelDark, pm, 0.1), fw * 0.7, { dry: 0 });
    }
    // (a unit: what a lit thing lays round itself; registered on the painting's list when it has one)
    function S_unit(E, u) { E.S?.unit?.({ id: 'w', kind: 'window', z: u.p[2], x: u.p[0], p: u.p, polys: [], c: u.c, r: u.r, col: u.col }); }

    // a house behind a wall: the wall with its gate, a hedge or a pine over it, the house set back
    function home(E, L) {
        const { s, z0, z1 } = L, len = z0 - z1, A0 = faceOf(s, HALF, z0), seed = 'h' + (L.seed ?? z0);
        const xf = HALF + L.back, xb = xf + L.deep, hgt = L.floors === 2 ? 5.6 : 2.9, wall = WALLS[L.wall % WALLS.length], rf = ROOFS[L.roof % ROOFS.length];
        const za = z0 - 0.6, zb = z1 + 0.6, Ah = faceOf(s, xf, za), hl = za - zb;
        // the house: its walls, its windows (each its own piece), its roof
        E.put([s * xf, 2, (za + zb) / 2], () => {
            E.box([s * xf, 0, za], [s * xb, hgt, zb], wall, { brush: true, seed: 'rd/hw' + seed });
            const pm = Ah(hl / 2, hgt / 2), sc = E.sc(pm), q = qOf(E, Ah, 0, hl, 0, hgt);
            if (sc > 8) {
                // rain from the eaves, the footing, a down pipe, the meter, the gas cylinders
                const r = P.rng('rd/hs' + seed);
                for (let k = 0; k < Math.round(hl * 1.2); k++) { const a = r() * hl; E.line(Ah(a, hgt - 0.05, 0.003), Ah(a, hgt - 0.4 - r() * 1.4, 0.003), E.L(mix(wall, T.tar, 0.5), pm, -0.3), clamp(sc * (0.03 + 0.04 * r()), 0.6, 7), { alpha: 0.16 + 0.12 * r(), dry: 0.5 }); }
                E.fill([Ah(0, 0, 0.004), Ah(hl, 0, 0.004), Ah(hl, 0.3, 0.004), Ah(0, 0.3, 0.004)], E.L(mix(wall, C.tarDark, 0.35), pm, -0.2), 0.8);
                E.line(Ah(hl - 0.25, hgt, 0.08), Ah(hl - 0.25, 0.05, 0.08), E.L(T.tin, pm, 0), w(E, pm, 0.06, 0.6, 6), { dry: 0 });
                E.box(Ah(0.5, 1.5, 0.1), Ah(0.78, 1.85, 0), T.tin, {});
                for (const a of [1.0, 1.32]) E.cyl(Ah(a, 0, 0.25), 0.15, 0.15, 1.15, pc('#9fb4c4'), { top: T.tin });
            }
            // the entrance: a glazed sliding door under a little hood, its light
            const ea = Math.min(hl - 1.2, 1.6);
            E.box(Ah(ea - 0.1, 0, 0.02), Ah(ea + 1.0, 2.05, 0), C.woodDark, {});
            const dq = qOf(E, Ah, ea, ea + 0.9, 0.05, 1.95, -0.01);
            if (sc > 12) { poly(E.g, rect(dq, 0.05, 0.95, 0.04, 0.96), E.night ? mix(C.lit, C.woodPale, 0.4) : E.L(C.glassDusk, pm, 0.3)); for (let v = 0.2; v < 1; v += 0.2) rule(E.g, dq(0, v), dq(1, v), E.L(C.woodDark, pm, 0), w(E, pm, 0.02, 0.5, 3), { dry: 0 }); rule(E.g, dq(0.5, 0), dq(0.5, 1), E.L(C.woodDark, pm, 0), w(E, pm, 0.03, 0.5, 3), { dry: 0 }); }
            E.box(Ah(ea - 0.25, 2.1, 0.55), Ah(ea + 1.15, 2.16, 0), rf, {});
            roof(E, s, xf, xb, za, zb, hgt, 1.7 + (L.floors === 2 ? 0.2 : 0), rf, seed, { aerial: L.floors === 2 || L.z0 > -10 });
        }, 2, [[s * xf, 0, zb - 1], [s * (xb + 1), hgt + 2.5, za + 1]]);
        // its windows on the road's side
        const n = Math.max(1, Math.floor((hl - 2.8) / 1.9));
        for (let fl = 0; fl < L.floors; fl++) for (let i = 0; i < n + (fl ? 1 : 0); i++) {
            const a0 = fl ? 0.5 + i * ((hl - 1.0) / (n + 1)) : 2.8 + i * 1.9, a1 = a0 + 1.3, y0 = fl ? 3.4 : 0.85, y1 = fl ? 4.6 : 1.95;
            if (a1 > hl - 0.3) continue;
            E.tag = 'win';
            E.put(Ah((a0 + a1) / 2, (y0 + y1) / 2, 0.06), () => windowOn(E, Ah, a0, a1, y0, y1, seed + fl + i, { frost: fl === 0 && i === 0, box: fl ? 0 : 1 }), 0, [[s * (xf - 0.2), y0 - 0.2, z0 - a1 - 0.6 - (za - z0)], [s * (xf + 0.1), y1 + 0.2, za - a0 + 0.1]]);
            E.tag = null;
        }
        // the wall along the line, its gate, what grows over it
        E.put(A0(len / 2, 0.8, 0.0), () => {
            const g0 = L.gate, g1 = L.gate + 1.1, h = 1.35;
            if (g0 > 0.1) blockWall(E, A0, 0, g0, h, seed + 'a', { open: len > 5 });
            if (g1 < len - 0.1) blockWall(E, A0, g1, len, h, seed + 'b', { open: len > 5 });
            // the gate's posts, its name plate and post box, a steel lattice gate half open
            const pm = A0(g0 + 0.55, 0.9), sc = E.sc(pm);
            for (const a of [g0 - 0.25, g1]) E.box(A0(a, 0, 0.04), A0(a + 0.25, h + 0.25, -0.25), C.cap, {});
            const nq = qOf(E, A0, g0 - 0.21, g0 - 0.04, 0.9, 1.3, 0.045);
            poly(E.g, rect(nq, 0, 1, 0, 1), E.L(C.woodPale, pm, 0.2));
            E.text(nq, L.name ?? '中川', { u: 0.18, v: 0.95, cw: 0.64, ch: 0.43, down: true, col: E.L(T.ink, pm, 0), bold: 0.14, min: 1.6 });
            E.box(A0(g1 + 0.02, 1.0, 0.12), A0(g1 + 0.23, 1.3, 0.04), pc('#c9584f'), {});
            if (sc > 20) for (let a = g0 + 0.05; a < g0 + 0.6; a += 0.08) E.line(A0(a, 0.08, -0.02), A0(a, 1.15, -0.02), E.L(pc('#3f4a57'), pm, 0.1), w(E, pm, 0.018, 0.5, 3), { dry: 0 });
            E.line(A0(g0 + 0.05, 1.15, -0.02), A0(g0 + 0.6, 1.15, -0.02), E.L(pc('#3f4a57'), pm, 0.1), w(E, pm, 0.03, 0.5, 4), { dry: 0 });
            if (L.hedge) { if (g0 > 0.4) hedge(E, A0, 0.1, g0 - 0.3, h + 0.05, h + 0.75, seed + 'a'); if (g1 < len - 0.6) hedge(E, A0, g1 + 0.3, len - 0.1, h + 0.05, h + 0.7, seed + 'b'); }
            // the gutter's lids before it
            gutter(E, s, z0, z1);
        }, 1, [[s * (HALF - 0.6), 0, z1 - 0.3], [s * (HALF + 0.4), 2.4, z0 + 0.3]]);
        if (L.pine) E.put([s * (HALF + 1.2), 2, z0 - L.pine], () => pine(E, [s * (HALF + 1.3), 0, z0 - L.pine], 3.6, seed), 1, [[s * (HALF + 0.1), 0, z0 - L.pine - 2], [s * (HALF + 2.6), 4.2, z0 - L.pine + 2]]);
        for (const [a, d, col] of L.bikes ?? []) E.put(A0(a, 0.5, 0.35), () => K.bicycle(E, A0(a, 0, 0.32 + d), s > 0 ? Math.PI / 2 + 0.06 : -Math.PI / 2 - 0.06, T[col], { r: 0.31 }), 0, [[s * (HALF - 0.9), 0, z0 - a - 1.4], [s * (HALF - 0.1), 1.2, z0 - a + 0.4]]);
    }
    // the gutter along the line: concrete lids with their grips, a steel grating now and then
    function gutter(E, s, z0, z1) {
        const { g } = E, pm = [s * (HALF - 0.18), 0, (z0 + z1) / 2], sc = E.sc(pm);
        E.fill([[s * (HALF - 0.35), 0.004, z0], [s * HALF, 0.004, z0], [s * HALF, 0.004, z1], [s * (HALF - 0.35), 0.004, z1]], E.L(C.lid, pm, 0.25));
        if (sc > 14) for (let z = z0; z > z1; z -= 0.6) {
            E.line([s * (HALF - 0.35), 0.006, z], [s * HALF, 0.006, z], E.L(C.lidDark, pm, -0.3), w(E, [s * HALF, 0, z], 0.012, 0.4, 2), { alpha: 0.8 });
            if (sc > 40) for (const u of [0.35, 0.65]) { const p = E.pt([s * (HALF - 0.17), 0.006, z - 0.6 * u]); P.dab(g, p[0], p[1], E.sc([s * HALF, 0, z]) * 0.03, E.sc([s * HALF, 0, z]) * 0.012, 0, E.L(C.lidDark, pm, -0.5), { alpha: 0.8 }); }
        }
    }
