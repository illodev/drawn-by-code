// i-ran · Riku's walkman, close: Walkman. Needs Cel and CelPaint; for his hip also Riku and Mob
// (his build and pose) and Avenue (the avenue's light, and its 'hip' view behind him).
//
// The same object as the small one cast/mob.js hangs on his belt (walkman(): 0.088 m wide,
// 0.112 tall, 0.03 deep, upright on the belt by his right hip, its face out and its keys on
// top; Mob.C's paints walkman, trim, window, tape and key), built in its own metres and drawn
// as any camera sees it. What a close-up shows of it:
//   - a body with rounded edges (7 mm in the face's plane, 3.5 mm round the face, 3 mm round
//     the back) and the seam where its two shells meet; a brushed-metal door on its face;
//   - the cassette standing ON END behind a tall window of tinted smoke: a cassette is 100 ×
//     63.5 mm, so a body 88 mm wide can only hold it upright, and its two hubs are one above
//     the other. That is also what keeps the walkman from reading as a face (two round reels
//     side by side in a window are two eyes: see mob.js): a tall window with one corner cut,
//     a mix tape's label written by hand along the cassette, both hubs with their six teeth,
//     the spindles in them and a notch that shows them turn, the packs wound unevenly (the
//     supply one much fuller, a stepped layer in it), the guide rollers, the felt pad and the
//     tape's path past the head, a screw;
//   - four keys in a row on its top, from the back of his hip to the front: stop/eject,
//     rewind, fast-forward and PLAY, orange, longer and taller than the others, with a
//     triangle embossed on its face. A key goes down as it is pressed; PLAY latches 4 mm down;
//   - the headphones' jack at the back end of its top with the lead's plug in it; a knurled
//     volume wheel through a slot in its front end, a hold switch, screws; the legends printed
//     under the keys, a volume wedge, three grooves, an orange lamp that comes on with PLAY, a
//     small badge of our own (a wave), wear on its edges and scratches on the door;
//   - the belt clip on its back, its hook over the belt and its tongue down behind it.
// Units: its own frame { o, U, D, N } in the world's metres: o the middle of the top edge of
// its back, U along its width (towards his front), D down, N out of its face. In it a point is
// (u, v, w): u across (−0.044 … 0.044), v down from the top (0 … 0.112), w out from the back
// (0 … 0.03).
//
// The shot «PLAY» (#09, 40.3–41.9 s): Walkman.hip draws his right hip from his right side
// (the shot's camera, Walkman.VIEW), as Mob.rig stands him on the avenue: the pale jeans
// (waistband, belt loops, the front pocket's mouth with its rivets and its coin pocket, the
// side seam, the yoke and a back pocket's edge, stitching, folds at the hip), the belt, the
// olive T-shirt tucked in and bloused over it, the walkman on the belt and its lead going up
// towards his chest. Garments are rings round his body in his own metres (as cast/rikuback.js
// and cast/mob.js build them), projected by the camera; their one shade tone is where they
// turn from the light, a shape that follows the form; the walkman, the belt and the lead cast
// their shadows. His right hand is the lead's: the front of the hip and the front pocket are
// left clear for it; Walkman.key('play') is where its thumb goes.
//
//   Walkman.draw(g, cam, frame, st)   the walkman alone. cam: a CelPaint camera. st: play (0…1:
//       PLAY's travel), spin (seconds the tape has run), keys ({ stop, rew, ff }: 0…1), L (the
//       light: (paint, k) → paint), t (for the small life), lead (false: no plug)
//   Walkman.hip(g, env, t, st)        the whole shot: what is behind him, his hip, the walkman,
//       the lead. st: Walkman.draw's, and pose (Mob's standing options), at (where round his
//       hip it hangs), back (false: no background) → { frame, cam }
//   Walkman.cam()                     the shot's camera (CelPaint); cam().fn is the same as
//       (x, y, z) → [X, Y, s] with .eye, for Mob and RikuBack; Hand3.view(cam()) for a hand
//   Walkman.frame(o)                  its frame on his belt in this shot (o: pose, at)
//   Walkman.key(name, press, frame)   a key's top: { top, front (the middle of its face's top
//       edge), dir (the way it goes down), n (out of the walkman's face), u, size } in metres
//   Walkman.plug(frame)               where the lead leaves the plug: { at, dir }
//   Walkman.state(t, at, o)           { play, spin } for a press at `at` (on twos; the reels run
//       from o.run, default at + 0.09)
const Walkman = (() => {
    const P = CelPaint, TAU = Math.PI * 2;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const twos = (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12, threes = (t, at = 0) => at + Math.floor((t - at) * 8 + 1e-6) / 8;
    const pt = (q, k) => (k ? [q[0], q[1], 1] : [q[0], q[1]]);
    const xy = (pts) => pts.map((q) => [q[0], q[1]]);
    // a ring added to the current path (no beginPath: two rings make a piece with a hole, evenodd)
    const ringPath = (g, pts) => { g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); };

    // ------------------------------------------------------------------ paints
    // Mob.C's for what the small one shows (body, trim, window, tape, key), the rest by the
    // period's rule: shade into a slate or a warm grey, never a lavender; no candy pastels.
    const HEX = {
        body: '#c9cbd3', bodyShade: '#979ca5', trim: '#e7e6e4', trimShade: '#b9b7b1', window: '#34343f', tape: '#7a5547', key: '#ec8a44',
        keyShade: '#c4672f', keyLight: '#f7b47c', tapeDark: '#563a32', tapeLight: '#9d7666',
        metal: '#d5d6d9', metalShade: '#a8acb3', metalLight: '#f2f1ec', print: '#4a4950',
        inside: '#26252b', shell: '#9c9a93', hub: '#f2eee5', hubShade: '#c9c2b5', spindle: '#71737b', label: '#eee4cb', rule: '#a3b1bd',
        pen: '#2f3c66', rust: '#c6634c', teal: '#5b8d86', felt: '#d8d0c3', wheel: '#55565e', wheelLight: '#8b8d95',
        steel: '#b9bcc6', steelShade: '#7c8090', steelLight: '#eceef0', led: '#ffa152', ledOff: '#8a4a34', badge: '#d9b45e', badgeShade: '#9e7a3c',
        plug: '#3a3a44', plugLight: '#6f7180',
        jeans: '#adc0d6', jeansShade: '#8fa3c3', jeansLight: '#cad7e6', jeansIn: '#6c7f9e', stitch: '#b46d28', rivet: '#b97b4c', rivetLight: '#ebb98a',
        belt: '#5c4038', beltShade: '#44302c', beltStitch: '#a28466', beltEdge: '#36272a',
        shirt: '#86a766', shirtShade: '#6c8e50',
    };
    const C3 = (n) => P.C(HEX[n]);

    // ------------------------------------------------------------------ the object
    const HW = 0.044, HT = 0.112, DEP = 0.03;          // half its width, its height, its depth
    const RC = 0.007, RE = 0.0035, RB = 0.003;          // corner radius in the face's plane; the rounding of the face's edge and of the back's
    // the keys on its top: u (across), w (from its back), h (how far it stands up), the paint,
    // travel (how far it goes down when pressed)
    const KEYS = {
        stop: { u: [-0.0255, -0.0125], w: [0.006, 0.025], h: 0.005, paint: 'trim', travel: 0.004, sign: 'stop' },
        rew: { u: [-0.011, 0.002], w: [0.006, 0.025], h: 0.005, paint: 'trim', travel: 0.004, sign: 'rew' },
        ff: { u: [0.0035, 0.0165], w: [0.006, 0.025], h: 0.005, paint: 'trim', travel: 0.004, sign: 'ff' },
        play: { u: [0.018, 0.0345], w: [0.0045, 0.0285], h: 0.0065, paint: 'key', travel: 0.004, sign: 'play' },
    };
    const JACK = { u: -0.0312, w: 0.015 };
    // the door (brushed metal) and its window, in the face's plane
    const DOOR = { u: [-0.0385, 0.0385], v: [0.0075, 0.1045], r: 0.003 };
    const WIN = { u: [-0.029, 0.03], v: [0.019, 0.089], r: 0.0045, cut: 0.008 };
    // The cassette, upright behind the window: its own x runs along its length (down the
    // face), its y towards its top edge (towards U; its tape edge is at the back end). Its
    // label's plane is w; the hubs' centres; the packs' radii (the supply one fuller).
    const CASS = { u0: 0.0035, v0: 0.056, w: 0.0238, hubY: 0.0015, hubX: 0.02125, rHub: 0.0105, rBore: 0.0046, rS: 0.0205, rT: 0.0128, open: 0.009 };
    const TAPE = 0.0476;                                // m/s: the tape's speed past the head

    // ------------------------------------------------------------------ the shot
    // Riku on the avenue, the camera at his right side (he faces screen right, +z), level.
    const RIKU = { x: 2.0, z: 10.0 };
    // (the horizon low in the frame, at 800, and 6 cm back along him: his hand comes down onto PLAY
    // from above, whole, and the walkman sits left of the centre with his front to the right)
    const VIEW = { eye: [2.75, 0.92, 10.02], target: [1.75, 0.92, 10.02], f: 1800, cx: 720, cy: 800 };
    const POSE = { on: 1 };                              // Mob.CAST.riku's: his weight on his right leg
    // Where round his hip it hangs: 0 at his back, π/2 at his right side (mob.js's walkmanAt:
    // −π/2 + at is its angle round the body). Mob.js hangs the small one at 0.55, behind the
    // hip, where this camera would see only its end; here it is on the side of the hip, a
    // little behind its middle, where his hand on the front pocket reaches PLAY with the thumb.
    const PLACE = { at: 1.22, top: 0.959 };
    // the light, from above, behind him and from the camera's side (upper left on screen, as
    // in his close-up): its one shade tone is on what turns to his front and down
    const LV = unit([0.6, 0.65, -0.45]);
    const LIGHT = (col, k = 0.3) => (typeof Avenue !== 'undefined' && Avenue.under ? Avenue.under(col, 1, RIKU.x, RIKU.z, 0.95, k) : P.mul(col, 0.9 + 0.1 * k));

    const proj = (c, p) => { const q = c.cc(p), z = Math.max(1e-4, q[2]); return [c.cx + (c.F * q[0]) / z, c.cy - (c.F * q[1]) / z, c.F / z, q[2]]; };
    let CAM = null;
    function cam() {
        if (!CAM) {
            CAM = P.camera(VIEW);
            const fn = (x, y, z) => { const q = CAM.P({ x, y, z }); return [q.x, q.y, q.s]; };
            fn.eye = VIEW.eye;
            CAM.fn = fn;
            CAM.view = VIEW;
        }
        return CAM;
    }

    // a rounded rectangle in a plane, (a, b) coordinates, b down: from the top edge round to the right
    function rrect(a0, a1, b0, b1, r, n = 5) {
        const out = [], corner = (ca, cb, t0) => { for (let i = 0; i <= n; i++) { const t = t0 + (Math.PI / 2) * (i / n); out.push([ca + r * Math.cos(t), cb + r * Math.sin(t)]); } };
        corner(a1 - r, b0 + r, -Math.PI / 2); corner(a1 - r, b1 - r, 0); corner(a0 + r, b1 - r, Math.PI / 2); corner(a0 + r, b0 + r, Math.PI);
        return out;
    }
    // a row of stitches along a screen polyline: dashes `on` long, `off` apart
    function dashes(g, pts, on, off, color, w, seed) {
        let left = on, draw = true, a = pts[0], run = [a], k = 0;
        for (let i = 1; i < pts.length; i++) {
            const b = pts[i];
            let d = Math.hypot(b[0] - a[0], b[1] - a[1]);
            while (d > left) {
                const u = left / d, m = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
                if (draw) { run.push(m); Cel.line(g, run, { w, color, taper: [0, 0], tip: 1, press: 0, seed: seed + k++ }); }
                a = m; run = [a]; d -= left; draw = !draw; left = draw ? on : off;
            }
            left -= d; a = b; if (draw) run.push(b);
        }
    }
    // a screen polyline moved sideways by d units (side: +1 its right as it runs, on screen)
    function offset(pts, d) {
        return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [p[0] - (dy / l) * d, p[1] + (dx / l) * d]; });
    }
    // a dense Catmull-Rom through points of any dimension
    function spline(ps, n = 8) {
        const out = [];
        for (let i = 0; i < ps.length - 1; i++) {
            const p0 = ps[Math.max(0, i - 1)], p1 = ps[i], p2 = ps[i + 1], p3 = ps[Math.min(ps.length - 1, i + 2)];
            for (let k = 0; k < n; k++) { const u = k / n; out.push(p1.map((_, j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * u * u * u))); }
        }
        out.push(ps[ps.length - 1].slice());
        return out;
    }

    // ------------------------------------------------------------------ the walkman
    function draw(g, c, fr, st = {}) {
        const L = st.L ?? LIGHT, K0 = (n) => (/Shade$/.test(n) ? -0.5 : 0.3);
        const paint = (n, k) => P.css(L(C3(n), k ?? K0(n))), paintA = (n, a, k) => P.css(L(C3(n), k ?? K0(n)), a);
        const INKC = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5));
        const pen = (m = 1) => ({ w: Cel.LINE * m, color: INKC }), fine = (m = 1) => ({ w: Cel.FINE * m, color: INKC });
        const Wp = (u, v, w) => [fr.o[0] + fr.U[0] * u + fr.D[0] * v + fr.N[0] * w, fr.o[1] + fr.U[1] * u + fr.D[1] * v + fr.N[1] * w, fr.o[2] + fr.U[2] * u + fr.D[2] * v + fr.N[2] * w];
        const S = (u, v, w) => proj(c, Wp(u, v, w));
        const X = (u, v, w, k) => pt(S(u, v, w), k);
        const rel = sub(c.eye, fr.o), E = [dot(rel, fr.U), dot(rel, fr.D), dot(rel, fr.N)];
        const faceSeen = E[2] > DEP, topSeen = E[1] < 0, backSeen = E[2] < 0;
        const mm = S(0, HT / 2, DEP)[2] / 1000;          // screen units to a millimetre, at its face
        const dir = (a, b, cc) => add(add(mul(fr.U, a), mul(fr.D, b)), mul(fr.N, cc));
        const LVs = st.LV ? unit(st.LV) : LV, tone = (n) => dot(n, LVs);   // how a face of it takes the light (st.LV: another shot's light)
        const play = clamp(st.play ?? 0), spin = Math.max(0, st.spin ?? 0), t = st.t ?? 0;
        const travel = (name) => KEYS[name].travel * clamp(name === 'play' ? play : st.keys?.[name] ?? 0);
        const plane = (pts, w) => pts.map(([u, v, k]) => X(u, v, w, k));

        // ---- the clip on its back: a spring-steel strip riveted to its back, bent over the belt's
        // top edge and down behind the belt as a tongue with a rounded end (the belt goes between)
        function clip() {
            const hw = 0.0105, r = 0.0037, vc = 0.0042, wc = -0.0049, wIn = wc + r, wOut = wc - r;
            const strip = (w, v0, v1, round) => {
                const out = [[-hw, v0, 1], [hw, v0, 1]];
                if (round) for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI, rr = 0.004; out.push(i === 0 || i === 10 ? [hw * Math.cos(a), v1, 1] : [Math.cos(a) * hw, v1 + Math.sin(a) * rr * (Math.abs(Math.cos(a)) > 0.85 ? 0.4 : 1)]); }
                else out.push([hw, v1, 1], [-hw, v1, 1]);
                return out.map(([u, v, k]) => X(u, v, w, k));
            };
            const inner = () => {
                Cel.piece(g, { shape: strip(wIn, vc, 0.062, true), fill: paint('steel'), line: fine(1.05), seed: 'wci' });
                for (const u of [-0.0055, 0.0055]) Cel.piece(g, { shape: Array.from({ length: 10 }, (_, i) => X(u + 0.0016 * Math.cos((i / 10) * TAU), 0.055 + 0.0016 * Math.sin((i / 10) * TAU), wIn - 0.0003)), fill: paint('steelLight', 0.5), line: fine(0.6), seed: 'wcr' + u });
            };
            const bend = () => {
                const pts = [];
                for (const u of [-hw, hw]) for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; pts.push(S(u, vc - r * Math.sin(a), wc + r * Math.cos(a))); }
                const top = [[-hw, -1], [hw, -1], [hw, 1], [-hw, 1]].map(([u, k]) => X(u, vc - r * 0.96, wc + k * r * 0.35));
                Cel.piece(g, { shape: P.hull(pts).map((q) => [q[0], q[1]]), fill: paint('steel'), line: fine(1.05), seed: 'wcb', shade: [[top, paint('steelLight', 0.6)]] });
            };
            const tongue = () => {
                Cel.piece(g, { shape: strip(wOut, vc, 0.05, true), fill: paint(backSeen ? 'steel' : 'steelShade'), line: fine(1.05), seed: 'wct' });
                Cel.line(g, [X(0, vc + 0.004, wOut - 0.0003), X(0, 0.044, wOut - 0.0003)], { w: Cel.FINE * 0.6, color: paint('steelShade', -0.4), taper: [0.2, 0.2], tip: 0.3, press: 0, seed: 'wcl' });
            };
            if (E[2] < wc) { inner(); tongue(); bend(); } else { tongue(); inner(); bend(); }
        }
        // ---- a short upright cylinder on its top (the plug): u, w its axis; v0 > v1 (up is −v)
        function cylinder(u0, w0, segs, seed) {
            for (const [v0, v1, r0, r1, name, nameS, light] of segs) {
                const n = 24, ring = (v, r) => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU; return { a, p: S(u0 + r * Math.cos(a), v, w0 + r * Math.sin(a)), nn: dir(Math.cos(a), 0, Math.sin(a)), w: Wp(u0 + r * Math.cos(a), v, w0 + r * Math.sin(a)) }; });
                const A = ring(v0, r0), B = ring(v1, r1), hull = P.hull([...A, ...B].map((q) => q.p)).map((q) => [q[0], q[1]]);
                const sees = (q) => dot(q.nn, sub(c.eye, q.w)) > 0, dark = A.map((q, i) => sees(q) && tone(q.nn) < 0.05 && sees(B[i]));
                const sh = [], lt = [];
                const best = A.reduce((m, q, i) => (sees(q) && tone(q.nn) > tone(A[m].nn) ? i : m), 0);
                for (let i = 0; i < n; i++) if (dark[i]) sh.push(i);
                const shape = sh.length > 1 ? [...sh.map((i) => pt(A[i].p)), ...sh.slice().reverse().map((i) => pt(B[i].p))] : null;
                for (const i of [best - 1, best, best + 1].map((j) => (j + n) % n)) lt.push(i);
                const light2 = [...lt.map((i) => pt(A[i].p)), ...lt.slice().reverse().map((i) => pt(B[i].p))];
                Cel.piece(g, { shape: hull, fill: paint(name), line: fine(1.05), seed: seed + v0, shade: [...(shape ? [[shape, paint(nameS)]] : []), ...(light ? [[light2, paint(light, 0.5)]] : [])] });
            }
        }
        function plugDraw() {
            if (st.lead === false) return;
            // sleeve, the moulded body with its grip rings, the strain relief
            cylinder(JACK.u, JACK.w, [[0.0006, -0.0034, 0.0027, 0.0027, 'steel', 'steelShade', 'steelLight'], [-0.0034, -0.0192, 0.0037, 0.0035, 'plug', 'window', 'plugLight'], [-0.0192, -0.0285, 0.0027, 0.0019, 'plug', 'window', null]], 'wpl');
            for (const v of [-0.0085, -0.011, -0.0135]) {
                const n = 12, arc = [];
                for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, q = Wp(JACK.u + 0.0036 * Math.cos(a), v, JACK.w + 0.0036 * Math.sin(a)); if (dot(dir(Math.cos(a), 0, Math.sin(a)), sub(c.eye, q)) > 0) arc.push(pt(proj(c, q))); }
                if (arc.length > 2) Cel.line(g, arc, { ...fine(0.7), taper: [0.2, 0.2], tip: 0.2, seed: 'wgr' + v });
            }
        }
        // ---- the keys, standing on its top
        function keyDraw(name) {
            const K = KEYS[name], tr = travel(name), v0 = -K.h + tr, vb = topSeen ? 0 : 0.004, [u0, u1] = K.u, [w0, w1] = K.w;
            if (v0 >= vb - 0.0002) return;
            const corners = [];
            for (const u of K.u) for (const v of [v0, vb]) for (const w of K.w) corners.push(S(u, v, w));
            const hull = P.hull(corners).map((q) => [q[0], q[1], 1]);
            const base = K.paint, dk = base === 'key' ? 'keyShade' : 'trimShade', lt = base === 'key' ? 'keyLight' : 'trim';
            const faces = [];
            if (E[2] > w1) faces.push([[[u0, v0], [u1, v0], [u1, vb], [u0, vb]].map(([u, v]) => X(u, v, w1, 1)), dir(0, 0, 1), 'n']);
            if (E[2] < w0) faces.push([[[u0, v0], [u1, v0], [u1, vb], [u0, vb]].map(([u, v]) => X(u, v, w0, 1)), dir(0, 0, -1), 'b']);
            if (E[0] > u1) faces.push([[[w1, v0], [w0, v0], [w0, vb], [w1, vb]].map(([w, v]) => X(u1, v, w, 1)), dir(1, 0, 0), 'e']);
            if (E[0] < u0) faces.push([[[w1, v0], [w0, v0], [w0, vb], [w1, vb]].map(([w, v]) => X(u0, v, w, 1)), dir(-1, 0, 0), 'w']);
            if (E[1] < v0) faces.push([[[u0, w0], [u1, w0], [u1, w1], [u0, w1]].map(([u, w]) => X(u, v0, w, 1)), dir(0, -1, 0), 't']);
            const tones = faces.map(([, n]) => tone(n));
            Cel.piece(g, {
                shape: hull, fill: paint(base, 0.3), line: fine(1.15), seed: 'wk' + name,
                shade: faces.map(([f, n], i) => [f, tones[i] < 0.05 ? paint(dk) : tones[i] > 0.6 ? paint(lt, 0.5) : paint(base, 0.3)]),
            });
            // the edges between the faces we see; a light along the top of its face
            for (const [f, , id] of faces) if (id === 'e' || id === 'w') Cel.line(g, [f[0], f[3]].map((q) => [q[0], q[1]]), { ...fine(0.8), taper: [0, 0.2], tip: 0.3, seed: 'wke' + name });
            if (E[2] > w1) Cel.line(g, [X(u0 + 0.0012, v0 + 0.0009, w1), X(u1 - 0.0012, v0 + 0.0009, w1)], { w: Cel.FINE * 0.8, color: paint(lt, 0.6), taper: [0.2, 0.2], tip: 0.2, press: 0, seed: 'wkl' + name });
            // PLAY: a triangle embossed on its face, pointing the way the tape goes
            if (name === 'play' && E[2] > w1) {
                const uc = (u0 + u1) / 2 - 0.0004, vc = v0 + 0.003, h = 0.0021, tri = (du, dv) => [[uc - h + du, vc - h + dv, 1], [uc + h * 1.15 + du, vc + dv, 1], [uc - h + du, vc + h + dv, 1]].map(([u, v, k]) => X(u, v, w1 + 0.0003, k));
                Cel.fill(g, tri(0.00035, 0.0004), paint('keyShade'));
                Cel.piece(g, { shape: tri(0, 0), fill: paint('keyLight', 0.4), line: { w: Cel.FINE * 0.55, color: paint('keyShade', 0) }, seed: 'wtri' });
            }
            if (name === 'play' && E[1] < v0) {
                const uc = (u0 + u1) / 2, wc = (w0 + w1) / 2, h = 0.0032, tri = (du, dw) => [[uc - h + du, wc - h * 0.95 + dw], [uc + h * 1.1 + du, wc + dw], [uc - h + du, wc + h * 0.95 + dw]].map(([u, w]) => X(u, v0 - 0.0002, w, 1));
                Cel.fill(g, tri(0.0004, -0.0004), paint('keyShade'));
                Cel.piece(g, { shape: tri(0, 0), fill: paint('keyLight', 0.4), line: { w: Cel.FINE * 0.6, color: paint('keyShade', 0) }, seed: 'wtrt' });
            }
            // the gap a key leaves when it is down: its slot's dark lip at the top
            if (tr > 0.0002 && topSeen) Cel.line(g, [X(u0, 0, w1 + 0.0004), X(u1, 0, w1 + 0.0004)], { ...fine(0.8), seed: 'wks' + name });
        }

        // ---- the body: its silhouette, the rounded edge round the face, the face
        const levels = [];
        for (const ph of [0, 0.5, 1]) {
            const a = (ph * Math.PI) / 2;
            levels.push([RB - RB * Math.cos(a), RB - RB * Math.sin(a)], [DEP - RE + RE * Math.sin(a), RE - RE * Math.cos(a)]);
        }
        const outline = (w, ins, n = 5) => rrect(-HW + ins, HW - ins, ins, HT - ins, RC - ins, n).map(([u, v]) => S(u, v, w));
        const silhouette = P.hull(levels.flatMap(([w, ins]) => outline(w, ins))).map((q) => [q[0], q[1]]);
        // its sides: each one we see, in the tone the light gives it
        const sides = [];
        const sideQ = (id, n, pts) => { if (dot(n, sub(c.eye, Wp(...pts[4]))) > 0) sides.push([pts.slice(0, 4).map(([u, v, w]) => X(u, v, w)), tone(n), id]); };
        sideQ('e', dir(1, 0, 0), [[HW, -0.01, RB], [HW, HT + 0.01, RB], [HW, HT + 0.01, DEP - RE], [HW, -0.01, DEP - RE], [HW, HT / 2, DEP / 2]]);
        sideQ('w', dir(-1, 0, 0), [[-HW, -0.01, RB], [-HW, HT + 0.01, RB], [-HW, HT + 0.01, DEP - RE], [-HW, -0.01, DEP - RE], [-HW, HT / 2, DEP / 2]]);
        sideQ('t', dir(0, -1, 0), [[-HW - 0.01, 0, RB], [HW + 0.01, 0, RB], [HW + 0.01, 0, DEP - RE], [-HW - 0.01, 0, DEP - RE], [0, 0, DEP / 2]]);
        sideQ('b', dir(0, 1, 0), [[-HW - 0.01, HT, RB], [HW + 0.01, HT, RB], [HW + 0.01, HT, DEP - RE], [-HW - 0.01, HT, DEP - RE], [0, HT, DEP / 2]]);

        if (!backSeen) clip();
        if (!topSeen) { plugDraw(); for (const k of ['stop', 'rew', 'ff', 'play']) keyDraw(k); }
        Cel.piece(g, {
            shape: silhouette, fill: paint('body', 0), line: pen(), seed: 'wbody',
            shade: sides.map(([q, k]) => [q, k < 0.05 ? paint('bodyShade') : paint('body', k > 0.5 ? 0.6 : 0.2)]),
            inside: (gg) => {
                // where a side meets the next: a fine line along the edge's middle
                for (const [q] of sides) Cel.line(gg, [q[0], q[1]], { w: Cel.FINE * 0.6, color: paint('bodyShade', -0.2), taper: [0.1, 0.1], tip: 0.4, press: 0, seed: 'wse' });
            },
        });
        // the seam where its two shells meet, all round its sides, where we see it
        {
            const ring = rrect(-HW, HW, 0, HT, RC, 6), runs = [[]];
            ring.forEach(([u, v], i) => {
                const a = ring[(i + ring.length - 1) % ring.length], b = ring[(i + 1) % ring.length], tu = b[0] - a[0], tv = b[1] - a[1], l = Math.hypot(tu, tv) || 1;
                const nn = dir(tv / l, -tu / l, 0), p = Wp(u, v, 0.0125);
                if (dot(nn, sub(c.eye, p)) > 0) runs[runs.length - 1].push(pt(proj(c, p))); else if (runs[runs.length - 1].length) runs.push([]);
            });
            runs.filter((r) => r.length > 2).forEach((r, i) => Cel.line(g, r, { ...fine(0.75), taper: [0.1, 0.1], tip: 0.3, seed: 'wsm' + i }));
        }
        if (topSeen) {
            for (const K of Object.values(KEYS)) Cel.fill(g, [[K.u[0] - 0.001, K.w[0] - 0.001], [K.u[1] + 0.001, K.w[0] - 0.001], [K.u[1] + 0.001, K.w[1] + 0.001], [K.u[0] - 0.001, K.w[1] + 0.001]].map(([u, w]) => X(u, -0.0001, w, 1)), paint('inside', 0));
            Cel.piece(g, { shape: Array.from({ length: 16 }, (_, i) => X(JACK.u + 0.0042 * Math.cos((i / 16) * TAU), -0.0002, JACK.w + 0.0042 * Math.sin((i / 16) * TAU))), fill: paint('steel'), line: fine(0.7), seed: 'wjr' });
            plugDraw(); for (const k of ['stop', 'rew', 'ff', 'play']) keyDraw(k);
        }

        // ---- its front end (towards his front): the volume wheel through its slot, the hold switch, two screws
        const screw = (u, v, w, axis, seed) => {
            // a small cross-headed screw in a plane: axis 'u' (on an end) or 'w' (on the face)
            const P3 = (a, b) => (axis === 'u' ? X(u, v + a, w + b) : X(u + a, v + b, w));
            const r = 0.00135;
            Cel.piece(g, { shape: Array.from({ length: 10 }, (_, i) => P3(r * Math.cos((i / 10) * TAU), r * Math.sin((i / 10) * TAU))), fill: paint('steel', 0.3), line: fine(0.6), seed, shade: [[[P3(0, -r * 2), P3(r * 2, -r * 2), P3(r * 2, r * 2), P3(-r * 0.2, r * 2), P3(r * 0.5, 0)], paint('steelShade')]] });
            Cel.line(g, [P3(-r * 0.65, -r * 0.2), P3(r * 0.65, r * 0.2)], { w: Cel.FINE * 0.5, color: INKC, taper: [0, 0], tip: 1, press: 0, seed: seed + 'a' });
            Cel.line(g, [P3(-r * 0.2, r * 0.65), P3(r * 0.2, -r * 0.65)], { w: Cel.FINE * 0.5, color: INKC, taper: [0, 0], tip: 1, press: 0, seed: seed + 'b' });
        };
        if (E[0] > HW) {
            const Ue = HW + 0.0001;
            // the hold switch: a recess and its knob, slid to off
            Cel.piece(g, { shape: [[0.03, 0.015], [0.0445, 0.015], [0.0445, 0.022], [0.03, 0.022]].map(([v, w]) => X(Ue, v, w, 1)), fill: paint('inside', 0), line: fine(0.7), seed: 'whr' });
            Cel.piece(g, { shape: [[0.031, 0.0158], [0.0365, 0.0158], [0.0365, 0.0212], [0.031, 0.0212]].map(([v, w]) => X(Ue + 0.0008, v, w, 1)), fill: paint('trim', 0), line: fine(0.6), seed: 'whk', shade: [[[[0.031, 0.0185], [0.0365, 0.0185], [0.0365, 0.023], [0.031, 0.023]].map(([v, w]) => X(Ue + 0.0008, v, w)), paint('trimShade')]] });
            for (const v of [0.0328, 0.0346]) Cel.line(g, [X(Ue + 0.0009, v, 0.0162), X(Ue + 0.0009, v, 0.0208)], { w: Cel.FINE * 0.5, color: INKC, taper: [0, 0], tip: 1, press: 0, seed: 'whg' + v });
            Cel.fill(g, Cel.ellipse(...X(Ue, 0.0475, 0.0185), 1.1 * mm, 1.1 * mm, 0, 8), paint('key', 0.2));        // its orange mark
            // the volume wheel: its slot, and its knurled rim standing out of it
            Cel.piece(g, { shape: [[0.068, 0.0142], [0.0945, 0.0142], [0.0945, 0.0248], [0.068, 0.0248]].map(([v, w]) => X(Ue, v, w, 1)), fill: paint('inside', 0), line: fine(0.8), seed: 'wvs' });
            const rim = [];
            for (const u of [HW - 0.001, HW + 0.0019]) for (const v of [0.0695, 0.093]) for (const w of [0.0158, 0.0232]) rim.push(S(u, v, w));
            const rimShape = P.hull(rim).map((q) => [q[0], q[1], 1]), vol = st.volume ?? 0.55;
            Cel.piece(g, {
                shape: rimShape, fill: paint('wheel', 0.2), line: fine(0.8), seed: 'wvr',
                inside: (gg) => {
                    // its knurling (it turns with the volume), and the light along its rim's lit edge
                    for (let i = -2; i < 16; i++) {
                        const v = 0.0695 + ((i + vol * 5) % 15) * 0.0016;
                        if (v < 0.0698 || v > 0.0928) continue;
                        Cel.line(gg, [X(HW + 0.0019, v, 0.0158), X(HW + 0.0019, v, 0.0232)], { w: Cel.FINE * 0.8, color: paint('wheelLight', 0.5), taper: [0, 0], tip: 1, press: 0, seed: 'wkn' + i });
                    }
                    Cel.line(gg, [X(HW + 0.0019, 0.0697, 0.0229), X(HW + 0.0019, 0.0928, 0.0229)], { w: Cel.FINE * 1.1, color: paint('steelLight', 0.6), taper: [0.2, 0.2], tip: 0.3, press: 0, seed: 'wkr' });
                },
            });
            screw(Ue, 0.011, 0.0068, 'u', 'wsc1');
            screw(Ue, 0.101, 0.0068, 'u', 'wsc2');
        }
        if (E[0] < -HW) screw(-HW - 0.0001, 0.056, 0.0068, 'u', 'wsc3');
        if (backSeen) {
            const B = -0.0001;
            Cel.piece(g, { shape: rrect(-HW + RB, HW - RB, RB, HT - RB, RC - RB).map(([u, v]) => X(u, v, B)), fill: paint('body', 0.1), line: fine(), seed: 'wback' });
            Cel.line(g, rrect(-0.032, 0.032, 0.07, 0.106, 0.003).map(([u, v]) => X(u, v, B)), { ...fine(0.7), closed: true, seed: 'wbat' });      // the battery's lid
            for (const [u, v] of [[-0.036, 0.008], [0.036, 0.008], [-0.036, 0.104], [0.036, 0.104]]) screw(u, v, B, 'w', 'wbs' + u + v);
            clip();
        }

        // ---- the face
        if (faceSeen) {
            const F = DEP + 0.0001, FP = (u, v, k) => X(u, v, F, k);
            const faceO = rrect(-HW + RE, HW - RE, RE, HT - RE, RC - RE, 5).map(([u, v]) => FP(u, v));
            const band = rrect(-HW, HW, 0, HT, RC, 5).map(([u, v]) => X(u, v, DEP - RE));
            // the rounded edge round the face: lit along the top and the back end, in shade along
            // the bottom and the front end
            Cel.piece(g, {
                shape: band, fill: paint('body', 0.55), line: false, seed: 'wband',
                shade: [[[[HW - 0.004, -0.01], [HW + 0.02, -0.01], [HW + 0.02, HT + 0.01], [HW - 0.004, HT + 0.01]].map(([u, v]) => FP(u, v)), paint('bodyShade')], [[[-HW - 0.01, HT - 0.0042], [HW + 0.01, HT - 0.0042], [HW + 0.01, HT + 0.02], [-HW - 0.01, HT + 0.02]].map(([u, v]) => FP(u, v)), paint('bodyShade')]],
            });
            // wear: the paint rubbed off the edge where it knocks (the corners, the lower back end)
            const R = Motion.rng('wwear');
            for (const [u, v, n] of [[-HW + 0.0035, HT - 0.006, 4], [HW - 0.006, 0.004, 3], [-HW + 0.004, 0.02, 3], [0.012, HT - 0.0015, 3], [HW - 0.0015, 0.06, 2]]) {
                for (let i = 0; i < n; i++) {
                    const du = (R() - 0.5) * 0.009, dv = (R() - 0.5) * 0.009, a = R() * TAU, l = 0.0008 + R() * 0.0014;
                    Cel.line(g, [X(u + du, v + dv, DEP - 0.0012), X(u + du + Math.cos(a) * l, v + dv + Math.sin(a) * l, DEP - 0.0012)], { w: Cel.FINE * (0.6 + R() * 0.6), color: paint('trim', 0.6), taper: [0.3, 0.3], tip: 0.2, press: 0, seed: 'wwr' + u + i });
                }
            }
            Cel.piece(g, {
                shape: faceO, fill: paint('body', 0.4), line: fine(0.9), seed: 'wface',
                inside: (gg) => {
                    // the door: brushed metal, its gap round it
                    const door = rrect(DOOR.u[0], DOOR.u[1], DOOR.v[0], DOOR.v[1], DOOR.r, 3).map(([u, v]) => FP(u, v));
                    const win = [[WIN.u[0] + WIN.r, WIN.v[0]], [WIN.u[1] - WIN.cut, WIN.v[0]], [WIN.u[1], WIN.v[0] + WIN.cut], [WIN.u[1], WIN.v[1] - WIN.r], [WIN.u[1] - WIN.r * 0.3, WIN.v[1] - WIN.r * 0.3], [WIN.u[1] - WIN.r, WIN.v[1]], [WIN.u[0] + WIN.r, WIN.v[1]], [WIN.u[0] + WIN.r * 0.3, WIN.v[1] - WIN.r * 0.3], [WIN.u[0], WIN.v[1] - WIN.r], [WIN.u[0], WIN.v[0] + WIN.r], [WIN.u[0] + WIN.r * 0.3, WIN.v[0] + WIN.r * 0.3]];
                    const winK = [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0];
                    const winS = win.map(([u, v], i) => FP(u, v, winK[i]));
                    Cel.piece(gg, {
                        shape: door, fill: paint('metal', 0.4), line: { w: Cel.FINE * 0.85, color: paint('print', -0.4) }, seed: 'wdoor',
                        inside: (g3) => {
                            // the brush's grain along it, and two hard bands of reflected light across it
                            const r = Motion.rng('wbrush');
                            g3.save();
                            g3.lineCap = 'round';
                            for (let i = 0; i < 120; i++) {
                                const v = lerp(DOOR.v[0], DOOR.v[1], (i + r() * 0.8) / 120), u0 = DOOR.u[0] + r() * 0.03, u1 = Math.min(DOOR.u[1], u0 + 0.01 + r() * 0.05), a = FP(u0, v), b = FP(u1, v);
                                g3.strokeStyle = r() < 0.5 ? paintA('metalLight', 0.75, 0.7) : paintA('metalShade', 0.6, 0);
                                g3.lineWidth = 0.5 + r() * 0.6;
                                g3.beginPath(); g3.moveTo(a[0], a[1]); g3.lineTo(b[0], b[1]); g3.stroke();
                            }
                            g3.restore();
                            Cel.fill(g3, [[-0.06, 0.035], [-0.06, 0.05], [0.06, 0.098], [0.06, 0.083]].map(([u, v]) => FP(u, v)), paintA('metalLight', 0.5, 0.6));
                            Cel.fill(g3, [[-0.06, 0.056], [-0.06, 0.0595], [0.06, 0.1075], [0.06, 0.104]].map(([u, v]) => FP(u, v)), paintA('metalLight', 0.85, 0.6));
                            Cel.fill(g3, [[-0.06, 0.0], [-0.06, 0.012], [0.06, 0.06], [0.06, 0.048]].map(([u, v]) => FP(u, v)), paintA('metalShade', 0.35, 0.2));
                            // the band along its top, where the keys' legends are printed
                            Cel.fill(g3, [[DOOR.u[0] - 0.01, DOOR.v[0] - 0.01], [DOOR.u[1] + 0.01, DOOR.v[0] - 0.01], [DOOR.u[1] + 0.01, 0.0158], [DOOR.u[0] - 0.01, 0.0158]].map(([u, v]) => FP(u, v)), paint('trim', 0.5));
                            Cel.line(g3, [FP(DOOR.u[0], 0.0158), FP(DOOR.u[1], 0.0158)], { w: Cel.FINE * 0.6, color: paint('print', -0.2), taper: [0, 0], tip: 1, press: 0, seed: 'wtb' });
                            const ink = paint('print', 0);
                            for (const [name, K] of Object.entries(KEYS)) legend(g3, K.sign, (K.u[0] + K.u[1]) / 2, 0.0117, name === 'play' ? paint('keyShade', 0.2) : ink);
                            // under the window: three grooves, the badge, the lamp
                            for (const v of [0.0935, 0.097, 0.1005]) {
                                Cel.line(g3, [FP(-0.0335, v), FP(-0.0115, v)], { w: Cel.FINE * 0.75, color: paint('metalShade', -0.6), taper: [0.05, 0.05], tip: 0.5, press: 0, seed: 'wgv' + v });
                                Cel.line(g3, [FP(-0.0335, v + 0.0007), FP(-0.0115, v + 0.0007)], { w: Cel.FINE * 0.5, color: paint('metalLight', 0.6), taper: [0.05, 0.05], tip: 0.5, press: 0, seed: 'wgl' + v });
                            }
                            badge(g3, 0.0035, 0.0972);
                            const on = play >= 1, lc = Array.from({ length: 12 }, (_, i) => FP(0.0245 + 0.0015 * Math.cos((i / 12) * TAU), 0.0972 + 0.0015 * Math.sin((i / 12) * TAU)));
                            Cel.piece(g3, { shape: Array.from({ length: 12 }, (_, i) => FP(0.0245 + 0.0022 * Math.cos((i / 12) * TAU), 0.0972 + 0.0022 * Math.sin((i / 12) * TAU))), fill: paint('steelShade', 0.2), line: fine(0.6), seed: 'wledb' });
                            // the lamp: a dull red bead, and when the tape runs, a light of its own (not the
                            // avenue's) with a little glow round it on the metal
                            Cel.piece(g3, { shape: lc, fill: on ? '#ff6a1f' : paint('ledOff', 0), line: false, seed: 'wled' });
                            if (on) {
                                const c0 = FP(0.0245, 0.0972), rr = 0.0042 * mm * 1000, gr = g3.createRadialGradient(c0[0], c0[1], 0, c0[0], c0[1], rr);
                                gr.addColorStop(0, 'rgba(255,150,70,0.55)'); gr.addColorStop(1, 'rgba(255,150,70,0)');
                                g3.fillStyle = gr; g3.beginPath(); g3.arc(c0[0], c0[1], rr, 0, TAU); g3.fill();
                                Cel.fill(g3, Array.from({ length: 8 }, (_, i) => FP(0.0241 + 0.0006 * Math.cos((i / 8) * TAU), 0.0967 + 0.0006 * Math.sin((i / 8) * TAU))), '#fff1d0');
                            }
                            // the volume's wedge, beside the window on the wheel's side
                            Cel.piece(g3, { shape: [[0.0322, 0.066, 1], [0.0329, 0.066, 1], [0.0358, 0.0925, 1], [0.0322, 0.0925, 1]].map(([u, v, k]) => FP(u, v, k)), fill: paint('metal', 0.1), line: { w: Cel.FINE * 0.55, color: ink }, seed: 'wvw' });
                            for (const v of [0.0705, 0.079, 0.0875]) Cel.line(g3, [FP(0.0302, v), FP(0.0316, v)], { w: Cel.FINE * 0.5, color: ink, taper: [0, 0], tip: 1, press: 0, seed: 'wvt' + v });
                            // two scratches in the metal
                            for (const [u0, v0, u1, v1] of [[-0.031, 0.093, -0.022, 0.1015], [0.019, 0.1015, 0.029, 0.099]]) Cel.line(g3, [FP(u0, v0), FP(u1, v1)], { w: Cel.FINE * 0.45, color: paint('metalLight', 0.7), taper: [0.4, 0.4], tip: 0.1, press: 0, seed: 'wsr' + u0 });
                        },
                    });
                    // the window, and the cassette behind it
                    Cel.within(gg, winS, (g3) => cassette(g3));
                    // its rim: a bevel, lit on its upper edge and dark on its lower one, and its line
                    Cel.line(gg, offset(Cel.path(winS, true), -1.3).slice(0, Math.round(Cel.path(winS, true).length * 0.45)), { w: Cel.FINE * 0.8, color: paint('metalLight', 0.7), taper: [0.2, 0.2], tip: 0.2, press: 0, seed: 'wbv' });
                    Cel.piece(gg, { shape: winS, fill: 'rgba(0,0,0,0)', line: fine(0.95), seed: 'wwin' });
                },
            });
        }

        // ---- a key's legend, printed on the band: (u, v) its middle
        function legend(gg, sign, u, v, col) {
            const s = 0.0021, F = DEP + 0.0002, Q = (a, b, k) => X(u + a, v + b, F, k);
            const tri = (a0, dirn) => [[a0, -s * 0.8, 1], [a0 + dirn * s * 1.25, 0, 1], [a0, s * 0.8, 1]].map(([a, b, k]) => Q(a, b, k));
            if (sign === 'stop') { Cel.fill(gg, [[-s * 1.8, -s * 0.75, 1], [-s * 0.3, -s * 0.75, 1], [-s * 0.3, s * 0.75, 1], [-s * 1.8, s * 0.75, 1]].map(([a, b, k]) => Q(a, b, k)), col); Cel.fill(gg, [[s * 0.4, s * 0.25, 1], [s * 1.1, -s * 0.75, 1], [s * 1.8, s * 0.25, 1]].map(([a, b, k]) => Q(a, b, k)), col); Cel.fill(gg, [[s * 0.4, s * 0.45, 1], [s * 1.8, s * 0.45, 1], [s * 1.8, s * 0.75, 1], [s * 0.4, s * 0.75, 1]].map(([a, b, k]) => Q(a, b, k)), col); }
            if (sign === 'rew') { Cel.fill(gg, tri(-s * 0.05, -1), col); Cel.fill(gg, tri(s * 1.2, -1), col); }
            if (sign === 'ff') { Cel.fill(gg, tri(-s * 1.2, 1), col); Cel.fill(gg, tri(s * 0.05, 1), col); }
            if (sign === 'play') Cel.fill(gg, tri(-s * 0.6, 1), col);
        }
        // ---- the badge: an oval of gilt with a wave struck in it (our own mark)
        function badge(gg, u, v) {
            const F = DEP + 0.0003, ov = (rx, ry, du = 0, dv = 0) => Array.from({ length: 16 }, (_, i) => X(u + du + rx * Math.cos((i / 16) * TAU), v + dv + ry * Math.sin((i / 16) * TAU), F));
            Cel.piece(gg, { shape: ov(0.0064, 0.0036), fill: paint('badge', 0.4), line: fine(0.7), seed: 'wbdg', shade: [[ov(0.0066, 0.0036, 0.0012, 0.0013), paint('badgeShade')]] });
            Cel.fill(gg, ov(0.0052, 0.0025, -0.0003, -0.0002), paint('badge', 0.5));
            for (const [dv, a] of [[-0.0008, 1], [0.0006, 0.75]]) {
                const pts = [];
                for (let i = 0; i <= 10; i++) { const s = i / 10; pts.push(X(u - 0.0042 * a + 0.0084 * a * s, v + dv + 0.0007 * Math.sin(s * TAU * 1.5 + 0.5), F)); }
                Cel.line(gg, pts, { w: Cel.FINE * 0.55, color: paint('badgeShade', 0), taper: [0.25, 0.25], tip: 0.2, press: 0, seed: 'wbw' + dv });
            }
        }

        // ---- the cassette, upright: x along it (down the face), y towards its top edge
        function cassette(gg) {
            const Q = (x, y, w = CASS.w, k) => X(CASS.u0 + y, CASS.v0 + x, w, k);
            const ring = (cx, cy, r, n = 22, w = CASS.w, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * TAU; return Q(cx + r * Math.cos(a), cy + r * Math.sin(a), w); });
            const IN = CASS.w - 0.0025, yh = CASS.hubY, hs = [-CASS.hubX, CASS.hubX];
            // the reels turn the same way (counter-clockwise from the label's side); the take-up one
            // steady, the supply one as fast as the packs' sizes give
            const wT = TAPE / CASS.rT, wS = TAPE / CASS.rS, ang = [0.35 + wS * spin, 1.2 + wT * spin], rad = [CASS.rS, CASS.rT];
            // the opening in the label: round round each hub, straight between them
            const open = [];
            for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + (Math.PI * i) / 12; open.push([hs[0] + CASS.open * Math.cos(a), yh + CASS.open * Math.sin(a)]); }
            for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + (Math.PI * i) / 12; open.push([hs[1] + CASS.open * Math.cos(a), yh + CASS.open * Math.sin(a)]); }
            const openS = (w) => open.map(([x, y]) => Q(x, y, w));
            // the walkman's inside, behind it
            Cel.fill(gg, [[-0.08, -0.06], [0.08, -0.06], [0.08, 0.06], [-0.08, 0.06]].map(([x, y]) => Q(x, y, IN - 0.004)), paint('inside', 0));
            // the packs of tape, unevenly wound: rings in them that wobble as they go round, a
            // layer that stands out of the supply pack
            hs.forEach((hx, i) => {
                const r = rad[i], a = ang[i];
                Cel.piece(gg, {
                    shape: ring(hx, yh, r, 40, IN), fill: paint('tape', 0.1), line: { w: Cel.FINE * 0.7, color: paint('tapeDark', -0.3) }, seed: 'wpk' + i,
                    shade: [[ring(hx + 0.0012, yh - 0.0016, r, 40, IN), paint('tape', 0.1)], [[...ring(hx, yh, r * 1.1, 40, IN).slice(20, 40), ...ring(hx + 0.002, yh - 0.0025, r * 0.96, 40, IN).slice(20, 40).reverse()], paint('tapeDark', 0.1)]],
                });
                const rings = i === 0 ? [[0.92, 0.0004, 'tapeLight', 1.1], [0.83, 0.0003, 'tapeDark', 0.6], [0.71, 0.00045, 'tapeLight', 0.6], [0.62, 0.0003, 'tapeDark', 0.5]] : [[0.9, 0.0003, 'tapeLight', 0.7]];
                rings.forEach(([k, e, col, wd], j) => {
                    const cx = hx + e * Math.cos(a + j * 1.9), cy = yh + e * Math.sin(a + j * 1.9);
                    Cel.line(gg, ring(cx, cy, r * k, 40, IN), { closed: true, w: Cel.FINE * wd, color: paint(col, 0.2), press: 0, seed: 'wpr' + i + j });
                });
            });
            // the tape's path: off the supply pack's outer side, round the guide rollers, along the
            // tape edge past the head, up onto the take-up pack
            {
                const ry = -0.0268, rx = 0.0375, rr = 0.0017, tan = (hx, r, side) => { const R0 = [side * (rx + rr), ry], d = [R0[0] - hx, R0[1] - yh], dl = Math.hypot(d[0], d[1]), b = Math.atan2(d[1], d[0]), gm = Math.acos(r / dl), a = side < 0 ? b - gm : b + gm; return [[hx + r * Math.cos(a), yh + r * Math.sin(a)], R0]; };
                const [s0, s1] = tan(hs[0], rad[0], -1), [t0, t1] = tan(hs[1], rad[1], 1);
                const path = [s0, s1, [-rx, ry - rr], [rx, ry - rr], t1, t0].map(([x, y]) => Q(x, y, IN + 0.0005));
                Cel.line(gg, path, { w: Cel.FINE * 0.8, color: paint('tape', -0.2), taper: [0, 0], tip: 1, press: 0, seed: 'wtp' });
                for (const sd of [-1, 1]) {
                    Cel.piece(gg, { shape: ring(sd * rx, ry, rr, 12, IN + 0.0006), fill: paint('hub', 0.2), line: fine(0.55), seed: 'wro' + sd });
                    Cel.fill(gg, ring(sd * rx, ry, rr * 0.35, 8, IN + 0.0007), paint('hubShade', 0));
                }
                // the felt pad on its spring, against the tape's back at the head
                Cel.piece(gg, { shape: [[-0.003, -0.0277], [0.003, -0.0277], [0.003, -0.0262], [-0.003, -0.0262]].map(([x, y]) => Q(x, y, IN + 0.0006, 1)), fill: paint('felt', 0.2), line: fine(0.5), seed: 'wfp' });
                Cel.line(gg, [[-0.0022, -0.0262], [-0.0011, -0.0236], [0, -0.0258], [0.0011, -0.0236], [0.0022, -0.0262]].map(([x, y]) => Q(x, y, IN + 0.0005, 1)), { w: Cel.FINE * 0.5, color: paint('steel', 0.2), taper: [0, 0], tip: 1, press: 0, seed: 'wsp' });
            }
            // the hubs: white, with six teeth round the bore, three windows and the clamp's notch;
            // the spindle in the bore, whose ribs drive the teeth
            hs.forEach((hx, i) => {
                const a = ang[i], H = (r, t, w = IN + 0.0008) => Q(hx + r * Math.cos(a + t), yh + r * Math.sin(a + t), w);
                Cel.piece(gg, { shape: ring(hx, yh, CASS.rHub, 30, IN + 0.0008), fill: paint('hub', 0.3), line: fine(0.6), seed: 'wh' + i, shade: [[ring(hx + 0.0014, yh - 0.0014, CASS.rHub, 30, IN + 0.0008).slice(0, 30), paint('hub', 0.3)], [[...ring(hx, yh, CASS.rHub * 1.2, 30, IN + 0.0008).slice(17, 30), ...ring(hx + 0.0016, yh - 0.0012, CASS.rHub * 0.93, 30, IN + 0.0008).slice(17, 30).reverse()], paint('hubShade')]] });
                for (let k = 0; k < 3; k++) {
                    const t0 = (k * TAU) / 3 + 0.5;
                    Cel.piece(gg, { shape: [H(0.0058, t0 - 0.16), H(0.0084, t0 - 0.11), H(0.0084, t0 + 0.11), H(0.0058, t0 + 0.16)].map((q) => [q[0], q[1], 1]), fill: paint('inside', 0), line: fine(0.45), seed: 'whw' + i + k });
                }
                Cel.fill(gg, [H(0.0089, -0.07), H(0.0103, -0.07), H(0.0103, 0.07), H(0.0089, 0.07)].map((q) => [q[0], q[1], 1]), paint('hubShade', 0));       // the clamp
                Cel.piece(gg, { shape: ring(hx, yh, CASS.rBore, 24, IN + 0.0008).map((q) => q), fill: paint('inside', 0), line: fine(0.55), seed: 'whb' + i });
                // the spindle's shaft and ribs (a little deeper)
                Cel.fill(gg, Array.from({ length: 14 }, (_, k) => H(0.0021, (k / 14) * TAU, IN - 0.001)), paint('spindle', 0.2));
                for (let k = 0; k < 3; k++) { const t0 = (k * TAU) / 3 + Math.PI / 6; Cel.fill(gg, [H(0.0015, t0 - 0.28, IN - 0.001), H(0.0039, t0 - 0.12, IN - 0.001), H(0.0039, t0 + 0.12, IN - 0.001), H(0.0015, t0 + 0.28, IN - 0.001)].map((q) => [q[0], q[1], 1]), paint('spindle', 0.4)); }
                Cel.fill(gg, Array.from({ length: 8 }, (_, k) => H(0.0007, (k / 8) * TAU, IN - 0.0009)), paint('inside', 0));
                for (let k = 0; k < 6; k++) {
                    const t0 = (k * TAU) / 6;
                    Cel.piece(gg, { shape: [H(0.0047, t0 - 0.19), H(0.0031, t0 - 0.11), H(0.0031, t0 + 0.11), H(0.0047, t0 + 0.19)].map((q) => [q[0], q[1], 1]), fill: paint('hub', 0.1), line: { w: Cel.FINE * 0.4, color: paint('hubShade', -0.5) }, seed: 'wht' + i + k });
                }
            });
            // its shell: smoke-clear plastic, its window clear where the label leaves it open
            gg.save();
            gg.beginPath();
            const shellR = rrect(-0.05, 0.05, -0.0318, 0.0318, 0.003, 3).map(([x, y]) => Q(x, y, CASS.w - 0.0004));
            ringPath(gg, shellR); ringPath(gg, openS(CASS.w - 0.0004).reverse());
            gg.fillStyle = paintA('shell', 0.82, 0.55);
            gg.fill('evenodd');
            gg.restore();
            // the shell's moulding along the tape edge, and the capstan's holes
            Cel.line(gg, [[-0.0395, -0.0318], [-0.033, -0.0198], [0.033, -0.0198], [0.0395, -0.0318]].map(([x, y]) => Q(x, y, CASS.w - 0.0003)), { ...fine(0.6), taper: [0.1, 0.1], tip: 0.4, seed: 'wtz' });
            for (const sd of [-1, 1]) Cel.piece(gg, { shape: ring(sd * 0.0272, -0.0236, 0.0013, 10, CASS.w - 0.0003), fill: paint('inside', 0), line: fine(0.45), seed: 'wch' + sd });
            screwC(gg, Q, 0, -0.0222);
            // the label, its window cut round the hubs
            const lab = rrect(-0.0465, 0.0465, -0.0172, 0.029, 0.0018, 3).map(([x, y]) => Q(x, y));
            gg.save();
            gg.beginPath(); ringPath(gg, lab); ringPath(gg, openS(CASS.w).reverse());
            gg.fillStyle = paint('label', 0.4);
            gg.fill('evenodd');
            gg.clip('evenodd');
            // its print: a band of colour along its top edge, a thin line under it, ruled lines
            Cel.fill(gg, [[-0.06, 0.0256], [0.06, 0.0256], [0.06, 0.04], [-0.06, 0.04]].map(([x, y]) => Q(x, y)), paint('rust', 0.3));
            Cel.fill(gg, [[-0.06, 0.0232], [0.06, 0.0232], [0.06, 0.0241], [-0.06, 0.0241]].map(([x, y]) => Q(x, y)), paint('teal', 0.3));
            for (const [x0, y] of [[-0.044, 0.0132], [-0.044, 0.0186], [-0.026, -0.0112], [-0.026, -0.0145]]) Cel.line(gg, [Q(x0, y), Q(0.044, y)], { w: Cel.FINE * 0.45, color: paint('rule', 0.3), taper: [0, 0], tip: 1, press: 0, seed: 'wrl' + y });
            // the side, in a box
            Cel.line(gg, [[-0.0338, -0.016], [-0.0278, -0.016], [-0.0278, -0.0098], [-0.0338, -0.0098]].map(([x, y]) => Q(x, y, CASS.w, 1)), { closed: true, w: Cel.FINE * 0.5, color: paint('rust', 0.1), taper: [0, 0], tip: 1, press: 0, seed: 'wsb' });
            Cel.line(gg, [[-0.0326, -0.0151], [-0.0308, -0.0105, 1], [-0.029, -0.0151]].map(([x, y, k]) => Q(x, y, CASS.w, k)), { w: Cel.FINE * 0.8, color: paint('pen', 0.1), taper: [0.1, 0.1], tip: 0.4, press: 0, seed: 'wsa' });
            Cel.line(gg, [Q(-0.0319, -0.0134), Q(-0.0297, -0.0134)], { w: Cel.FINE * 0.7, color: paint('pen', 0.1), taper: [0.1, 0.1], tip: 0.4, press: 0, seed: 'wsc' });
            // the title, in his hand: «ナツ ミックス» (summer mix), and a gull after it
            {
                const text = 'ナツ ミックス', cw = 0.0077, ch = 0.0091, x0 = -0.0268, yT = 0.0221, pos = [];
                let adv = 0;
                for (const chr of [...text]) { pos.push(adv); adv += chr === ' ' ? 0.5 : 1.04; }
                const cell = (i) => { const x = x0 + pos[i] * cw + (i % 2 ? 0.0002 : -0.0002), y = yT - (i % 3) * 0.0003, o = Q(x, y), e = Q(x + cw, y), d = Q(x, y - ch); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; };
                P.letter(gg, text, cell, { col: L(C3('pen'), 0.1), w: Math.max(1.1, 0.0007 * mm * 1000), seed: 'wtitle', jitter: 0.03 });
                const gx = x0 + adv * cw + 0.002, gy = 0.0165;
                Cel.line(gg, [[gx, gy], [gx + 0.0018, gy + 0.0022], [gx + 0.0036, gy + 0.0004, 1], [gx + 0.0054, gy + 0.0022], [gx + 0.0072, gy]].map(([x, y, k]) => Q(x, y, CASS.w, k)), { w: Cel.FINE * 0.75, color: paint('pen', 0.1), taper: [0.25, 0.3], tip: 0.2, press: 0.1, seed: 'wgull' });
            }
            gg.restore();
            Cel.line(gg, lab.concat([lab[0]]), { w: Cel.FINE * 0.55, color: paint('labelShade' in HEX ? 'labelShade' : 'rule', 0), taper: [0, 0], tip: 1, press: 0, seed: 'wlb' });
            Cel.line(gg, openS(CASS.w), { closed: true, ...fine(0.7), seed: 'wop' });
            // the window's glass: smoke over all of it, its reflections, a scratch
            gg.save();
            gg.globalCompositeOperation = 'multiply';
            gg.fillStyle = paint('window', 1.2);
            gg.globalAlpha = 0.26;
            Cel.fill(gg, [[-0.06, -0.06], [0.06, -0.06], [0.06, 0.06], [-0.06, 0.06]].map(([x, y]) => Q(x, y, DEP)), paint('window', 1.2));
            gg.restore();
            const G = (u, v) => X(u, v, DEP);
            // (two hard streaks of the sky across the glass, as the genre paints a window)
            Cel.fill(gg, [G(-0.04, 0.036), G(-0.04, 0.0425), G(0.04, 0.0185), G(0.04, 0.012)], paintA('metalLight', 0.42, 0.8));
            Cel.fill(gg, [G(-0.04, 0.0465), G(-0.04, 0.0485), G(0.04, 0.0245), G(0.04, 0.0225)], paintA('metalLight', 0.55, 0.8));
            Cel.fill(gg, [G(-0.04, 0.096), G(-0.04, 0.0985), G(0.04, 0.0745), G(0.04, 0.072)], paintA('metalLight', 0.3, 0.8));
            Cel.line(gg, [G(-0.018, 0.071), G(-0.004, 0.0655)], { w: Cel.FINE * 0.45, color: paintA('metalLight', 0.7, 0.6), taper: [0.4, 0.4], tip: 0.1, press: 0, seed: 'wscr' });
            // the door's edge round the window, on the far side
            Cel.line(gg, [G(WIN.u[0] + 0.0004, WIN.v[0] + WIN.r), G(WIN.u[0] + 0.0004, WIN.v[1] - WIN.r)], { w: Cel.FINE * 1.1, color: paint('metalShade', -0.3), taper: [0.1, 0.1], tip: 0.3, press: 0, seed: 'wde' });
        }
        function screwC(gg, Q, x, y) {
            const r = 0.0014, ring = (rr, n = 10, dx = 0, dy = 0) => Array.from({ length: n }, (_, i) => Q(x + dx + rr * Math.cos((i / n) * TAU), y + dy + rr * Math.sin((i / n) * TAU), CASS.w - 0.0002));
            Cel.piece(gg, { shape: ring(r), fill: paint('steel', 0.3), line: fine(0.5), seed: 'wcs', shade: [[ring(r, 10, 0.0006, -0.0006), paint('steelShade')]] });
            Cel.line(gg, [Q(x - r * 0.6, y, CASS.w - 0.0001), Q(x + r * 0.6, y, CASS.w - 0.0001)], { w: Cel.FINE * 0.45, color: INKC, taper: [0, 0], tip: 1, press: 0, seed: 'wcsa' });
            Cel.line(gg, [Q(x, y - r * 0.6, CASS.w - 0.0001), Q(x, y + r * 0.6, CASS.w - 0.0001)], { w: Cel.FINE * 0.45, color: INKC, taper: [0, 0], tip: 1, press: 0, seed: 'wcsb' });
        }
        return { S, X, E };
    }

    // ------------------------------------------------------------------ his body, from the side
    // His own metres as the kit stands him (Mob.rig): a point authored on the standing build
    // [right, up, forward] goes with the pelvis below and the shoulders above (as RikuBack's T).
    const PEL_Y = 0.906, SHO_Y = 1.326;
    const bodies = new Map();
    function body(o = {}) {
        const pose = { ...POSE, ...(o.pose ?? {}) }, key = JSON.stringify(pose);
        if (bodies.has(key)) return bodies.get(key);
        const c = cam(), R = Mob.rig('riku', c.fn, RIKU.x, RIKU.z, pose), K = R.K, on = pose.on ?? 0;
        const sC = mul(add(K.sho[0], K.sho[1]), 0.5), sSl = (K.sho[1][1] - K.sho[0][1]) / (K.sho[1][0] - K.sho[0][0]);
        const pSl = (0.8 * (K.hip[1][1] - K.hip[0][1])) / (K.hip[1][0] - K.hip[0][0]), pC = K.pel;
        const T = (px, py, pz = 0) => {
            const u = clamp((py - PEL_Y) / (SHO_Y - PEL_Y)), cx = lerp(pC[0], sC[0], u), sl = lerp(pSl, sSl, u), oy = lerp(pC[1] - PEL_Y, sC[1] - SHO_Y, u);
            const hip = py < 1.05 && px * on > 0 ? 0.006 * Math.abs(on) * clamp((1.05 - py) / 0.12) : 0;
            return [cx + px + Math.sign(px) * hip, py + oy + sl * px, lerp(pC[2], sC[2], u) + pz];
        };
        const B = { R, K, T, W: (p) => R.F.W(T(p[0], p[1], p[2])) };
        bodies.set(key, B);
        return B;
    }
    // The garments as rings round him: [y, across, deep in front, deep behind, forward], his
    // standing build's metres, the cloth's outer face. The jeans: the waistband as RikuBack's,
    // the seat's fullest at the hip's joint, then the near thigh.
    const JEANS = [[0.6, 0.138, 0.081, 0.082, 0.012], [0.66, 0.143, 0.083, 0.086, 0.011], [0.72, 0.148, 0.085, 0.093, 0.009], [0.76, 0.153, 0.087, 0.101, 0.007], [0.8, 0.159, 0.089, 0.115, 0.003], [0.84, 0.162, 0.093, 0.125, 0], [0.875, 0.159, 0.098, 0.125, 0], [0.91, 0.15, 0.102, 0.117, 0], [0.94, 0.141, 0.104, 0.108, 0], [0.965, 0.137, 0.103, 0.104, 0], [1.0, 0.132, 0.1, 0.1, 0]];
    // the T-shirt, tucked in and bloused over the belt (its lip a little outside the belt)
    const SHIRT = [[0.948, 0.15, 0.111, 0.112, 0], [0.958, 0.156, 0.116, 0.115, 0], [0.985, 0.157, 0.116, 0.112, 0], [1.02, 0.152, 0.111, 0.105, 0], [1.07, 0.153, 0.108, 0.1, 0], [1.12, 0.158, 0.111, 0.099, 0], [1.2, 0.165, 0.118, 0.1, 0], [1.3, 0.17, 0.12, 0.1, 0]];
    const BELT = { top: 0.955, bot: 0.926, out: 0.0042 };
    const rowAt = (rows, y) => {
        let i = 0;
        while (i < rows.length - 2 && rows[i + 1][0] < y) i++;
        const p0 = rows[Math.max(0, i - 1)], p1 = rows[i], p2 = rows[i + 1], p3 = rows[Math.min(rows.length - 1, i + 2)], u = clamp((y - p1[0]) / (p2[0] - p1[0] || 1));
        const out = [];
        for (let j = 1; j < p1.length; j++) out.push(0.5 * (2 * p1[j] + (p2[j] - p0[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * u * u * u));
        return out;
    };
    const sec = (rows, y, th, out = 0) => { const [a, bF, bB, cz] = rowAt(rows, y), b = lerp(bB, bF, smooth(-0.45, 0.45, Math.sin(th))); return [(a + out) * Math.cos(th), y, cz + (b + out) * Math.sin(th)]; };
    // A garment's surface on the shot's camera: a point (y, th, out) → world, screen; its normal;
    // whether we see it; its outline (the least and greatest X along a ring).
    function surface(rows, Bd, c) {
        const at = (y, th, out = 0) => Bd.W(sec(rows, y, th, out));
        const S = (y, th, out = 0) => proj(c, at(y, th, out));
        const X = (y, th, out = 0, k) => pt(S(y, th, out), k);
        const normal = (y, th, out = 0) => { const p = at(y, th, out), a = at(y, th + 0.004, out), b = at(y + 0.003, th, out); return unit(cross(sub(b, p), sub(a, p))); };
        const seen = (y, th, out = 0) => dot(normal(y, th, out), sub(c.eye, at(y, th, out))) > 0;
        const edge = (y, out = 0) => {
            let mn = 1e9, mx = -1e9, b = 0, f = 0;
            for (let j = 0; j < 180; j++) { const th = -Math.PI + (TAU * j) / 180, q = S(y, th, out); if (q[0] < mn) { mn = q[0]; b = th; } if (q[0] > mx) { mx = q[0]; f = th; } }
            const refine = (th0, sg) => { let best = th0, bx = S(y, th0, out)[0]; for (let k = -10; k <= 10; k++) { const th = th0 + k * 0.0035, x = S(y, th, out)[0]; if (sg * x > sg * bx) { bx = x; best = th; } } return best; };
            b = refine(b, -1); f = refine(f, 1);
            return { b, f };
        };
        // the near arc of a ring from one angle to another
        const arc = (y, th0, th1, out = 0, n = 28, yf = null) => Array.from({ length: n + 1 }, (_, i) => { const th = lerp(th0, th1, i / n); return X(yf ? yf(th) : y, th, out); });
        // a line on it through [y, th] points, drawn where we see it
        const runs = (pts, out = 0) => {
            const dense = spline(pts, 6), rs = [[]];
            for (const [y, th] of dense) { if (seen(y, th, out)) rs[rs.length - 1].push(X(y, th, out)); else if (rs[rs.length - 1].length) rs.push([]); }
            return rs.filter((r) => r.length > 1);
        };
        return { at, S, X, normal, seen, edge, arc, runs };
    }

    // ------------------------------------------------------------------ where it hangs
    const frames = new Map();
    function frame(o = {}) {
        const at = o.at ?? PLACE.at, key = JSON.stringify([o.pose ?? null, at]);
        if (frames.has(key)) return frames.get(key);
        const Bd = body(o), th = -Math.PI / 2 + at, yT = PLACE.top;
        // its back's top edge on the belt's face (and the clip's thickness), its foot against the hip
        const top = Bd.W(sec(JEANS, yT, th, BELT.out + 0.0026)), foot = Bd.W(sec(JEANS, yT - HT, th, 0.002));
        const D0 = unit(sub(foot, top)), t0 = Bd.W(sec(JEANS, yT - 0.05, th - 0.03, BELT.out)), t1 = Bd.W(sec(JEANS, yT - 0.05, th + 0.03, BELT.out));
        const U0 = unit(sub(t1, t0)), U = unit(sub(U0, mul(D0, dot(U0, D0)))), N = unit(cross(U, D0));
        const fr = { o: top, U, D: D0, N, th, at };
        frames.set(key, fr);
        return fr;
    }
    const loc = (fr, u, v, w) => add(fr.o, add(mul(fr.U, u), add(mul(fr.D, v), mul(fr.N, w))));
    function key(name, press = 0, fr = frame()) {
        const K = KEYS[name], tr = clamp(press) * K.travel, uc = (K.u[0] + K.u[1]) / 2, wc = (K.w[0] + K.w[1]) / 2;
        return { top: loc(fr, uc, -K.h + tr, wc), front: loc(fr, uc, -K.h + tr, K.w[1]), dir: fr.D.slice(), n: fr.N.slice(), u: fr.U.slice(), size: [K.u[1] - K.u[0], K.w[1] - K.w[0]], travel: K.travel };
    }
    const plug = (fr = frame()) => ({ at: loc(fr, JACK.u, -0.0285, JACK.w), dir: mul(fr.D, -1) });
    function state(t, at = 1.15, o = {}) {
        const run = o.run ?? at + 0.09, tp = twos(t, at);
        const play = t < at - 1e-6 ? 0 : tp < at + 1 / 12 - 1e-6 ? 0.45 : 1;
        return { play, spin: t < run - 1e-6 ? 0 : twos(t, run) - run };
    }

    // ------------------------------------------------------------------ the shot
    function background(g, env, t, st) {
        if (st.back === false) return;
        if (typeof Avenue !== 'undefined' && Avenue.VIEWS && Avenue.VIEWS.hip) { Avenue.back(g, env, 'hip', t, { lit: 1 }); return; }
        // A stand-in until the avenue has its 'hip' view: the far row of shops across the avenue,
        // lit for the evening, far out of focus (their fronts, a column, the paving)
        Motion.sprite('walkman/standin', { x: 0, y: 0, w: 1440, h: 1080 }, env.k, (gg) => {
            const L = (h, k = 0.2) => P.css(LIGHT(P.C(h), k));
            gg.fillStyle = L('#e9cdb0'); gg.fillRect(0, 0, 1440, 1080);
            P.soft(gg, 26, (g2) => {
                g2.fillStyle = L('#c8a790'); g2.fillRect(-100, 0, 1640, 80);
                const fronts = [[-80, 260, '#ffe2b0'], [300, 420, '#f6c98f'], [760, 330, '#ffe9bd'], [1130, 420, '#f2d6a8']];
                for (const [x, w, col] of fronts) {
                    g2.fillStyle = L(col, 0.5); g2.fillRect(x, 90, w, 690);
                    const r = Motion.rng('wsi' + x);
                    for (let i = 0; i < 9; i++) { g2.fillStyle = L(['#e8696a', '#f2a65a', '#9acca2', '#7fb5d0', '#d599a6', '#f4ede6', '#c98f6a'][Math.floor(r() * 7)], 0.3); g2.beginPath(); g2.ellipse(x + 30 + r() * (w - 60), 300 + r() * 420, 30 + r() * 60, 20 + r() * 50, 0, 0, TAU); g2.fill(); }
                }
                for (const x of [250, 715, 1095]) { g2.fillStyle = L('#94705e', -0.2); g2.fillRect(x, 60, 46, 760); }
                g2.fillStyle = L('#a2958a', -0.1); g2.fillRect(-100, 790, 1640, 400);
                g2.fillStyle = L('#d4b8a8', 0.3); g2.fillRect(-100, 780, 1640, 26);
                for (const x of [140, 520, 930, 1290]) { g2.fillStyle = L('#fff0cf', 0.8); g2.beginPath(); g2.ellipse(x, 880, 120, 26, 0, 0, TAU); g2.fill(); }
            });
        }).draw(g);
    }

    function hip(g, env, t, st = {}) {
        const c = cam(), Bd = body(st), L = st.L ?? LIGHT, fr = frame(st);
        // the one shade tone is the paint where the light does not reach (k −0.5: the avenue's
        // light keeps a little cool in it, as the crowd's shade does)
        const K0 = (n) => (/Shade$|In$|Edge$/.test(n) ? -0.5 : 0.3);
        const paint = (n, k) => P.css(L(C3(n), k ?? K0(n)));
        const RK = typeof Riku !== 'undefined' ? Riku.C : HEX;
        const shirt = (shade, k) => P.css(L(P.C(shade ? RK.shirtShade : RK.shirt), k ?? (shade ? -0.5 : 0.3)));
        const INKC = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5));
        const pen = (m = 1) => ({ w: Cel.LINE * m, color: INKC }), fine = (m = 1) => ({ w: Cel.FINE * m, color: INKC });
        const fold = (pts, seed, m = 1) => Cel.line(g, pts, { ...fine(m), seed, taper: [0.3, 0.4], tip: 0.15 });
        const J = surface(JEANS, Bd, c), SH = surface(SHIRT, Bd, c);
        const mmAt = (y, th) => J.S(y, th)[2] / 1000;
        const lipY = (th) => 0.9485 + 0.0024 * Math.sin(th * 7 + 0.6) + 0.0012 * Math.sin(th * 17 + 2);
        background(g, env, t, st);

        // Where a garment turns from the light: per height, the angle round him where it stops
        // taking it (from his front back), smoothed along the height so the edge is a shape of the
        // form, not a staircase of rows.
        const shadeEdge = (surf, yy, EE, t0, out = 0) => {
            const raw = yy.map((y, i) => {
                const f = (th) => dot(surf.normal(y, th, out), LV) - t0;
                let lit = EE[i].b, best = -9;
                for (let j = 0; j <= 30; j++) { const th = lerp(EE[i].b, EE[i].f, j / 30), v = f(th); if (v > best) { best = v; lit = th; } }
                if (f(EE[i].f) >= 0) return EE[i].f;
                if (best < 0) return EE[i].b;
                let a = EE[i].f, b = lit;
                for (let k = 0; k < 22; k++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; }
                return (a + b) / 2;
            });
            return raw.map((_, i) => { let s = 0, w = 0; for (let j = -4; j <= 4; j++) { const k = clamp(i + j, 0, raw.length - 1), ww = 5 - Math.abs(j); s += raw[k] * ww; w += ww; } return s / w; });
        };
        const shadeShape = (surf, yy, EE, ths, out = 0, wob = () => 0) => [...yy.map((y, i) => surf.X(y, ths[i] + wob(y), out)), ...yy.map((y, i) => { const q = surf.X(y, EE[i].f, out); return [q[0] + 90, q[1]]; }).reverse()];
        // a tongue of shade along a fold, from the shade's edge into the light: pts [y, th] from its
        // root to its tip; d its width at the root (metres down the body)
        const tongue = (surf, pts, d, out = 0) => { const dn = spline(pts, 5); return [...dn.map(([y, th]) => surf.X(y, th, out)), ...dn.map(([y, th], i) => surf.X(y - d * (1 - i / (dn.length - 1)) ** 1.4, th, out)).reverse()]; };

        // ---- the walkman's shadow on what is behind it: its outline carried along the light onto
        // the hip (a plane a little behind its back)
        const wmShadow = (() => {
            const p0 = loc(fr, 0, HT / 2, -0.006), ln = dot(LV, fr.N), pts = [];
            for (const [u, v] of rrect(-HW, HW, 0, HT, RC, 3)) for (const w of [0, DEP]) { const p = loc(fr, u, v, w), k = dot(sub(p, p0), fr.N) / ln; pts.push(proj(c, sub(p, mul(LV, k)))); }
            return P.hull(pts).map((q) => [q[0], q[1]]);
        })();

        // ---------------------------------------------------------------- the jeans
        const yB = 0.6, yT = 0.965, n = 46, ys = Array.from({ length: n + 1 }, (_, i) => lerp(yB, yT, i / n)), E = ys.map((y) => J.edge(y));
        const jeansShape = [...ys.map((y, i) => J.X(y, E[i].b)), ...J.arc(yT, E[n].b, E[n].f, 0, 30).slice(1, -1), ...ys.map((y, i) => J.X(y, E[i].f)).reverse()];
        // its one shade: the side that turns to his front, the edge waving with the cloth; tongues
        // of it along the creases where the thigh meets the hip; under the seat's round; the belt's
        // and the walkman's shadows
        const jTh = shadeEdge(J, ys, E, 0.1);
        const jShade = shadeShape(J, ys, E, jTh, 0, (y) => (0.016 * Math.sin(y * 140 + 1.1) + 0.008 * Math.sin(y * 310)) * smooth(0.95, 0.8, y));
        const jAt = (y) => jTh[clamp(Math.round(((y - yB) / (yT - yB)) * n), 0, n)];
        const creases = [[0.826, 0.11, 0.009], [0.808, 0.2, 0.008], [0.79, 0.12, 0.006], [0.845, 0.08, 0.005]];
        const tongues = creases.map(([y, reach, d]) => { const r = jAt(y) + 0.06; return tongue(J, [[y - 0.002, r], [y, r - reach * 0.5], [y + 0.003, r - reach]], d); });
        const seatEdge = (y) => E[clamp(Math.round(((y - yB) / (yT - yB)) * n), 0, n)].b;
        const seat = [...spline([[0.788, seatEdge(0.788) - 0.05], [0.783, seatEdge(0.783) + 0.07], [0.777, seatEdge(0.777) + 0.16], [0.771, seatEdge(0.771) + 0.1], [0.763, seatEdge(0.763) + 0.03], [0.756, seatEdge(0.756) - 0.05]], 5).map(([y, th]) => J.X(y, th)), ...[0.756, 0.788].map((y) => { const q = J.X(y, seatEdge(y)); return [q[0] - 80, q[1]]; })];
        const beltShadow = [...J.arc(BELT.bot + 0.001, E[n].b - 0.3, E[n].f + 0.3, 0, 30), ...J.arc(0, E[n].b - 0.3, E[n].f + 0.3, 0, 30, (th) => 0.9215 - 0.0015 * Math.sin(th * 9 + 1)).reverse()];
        Cel.piece(g, {
            shape: jeansShape, fill: paint('jeans'), line: pen(), seed: 'hjn',
            shade: [[jShade, paint('jeansShade')], ...tongues.map((q) => [q, paint('jeansShade')]), [seat, paint('jeansShade')], [beltShadow, paint('jeansShade')], [wmShadow, paint('jeansShade')]],
            inside: (gg) => {
                // whiskers: the wear where the cloth creases at the front of the hip, a step lighter
                for (const [pts, s] of [[[[0.812, 1.3], [0.816, 1.12], [0.824, 0.96]], 'a'], [[[0.797, 1.28], [0.8, 1.1], [0.807, 0.94]], 'b'], [[[0.782, 1.26], [0.785, 1.1]], 'c'], [[[0.834, 1.3], [0.838, 1.17]], 'd']]) for (const r of J.runs(pts)) Cel.line(gg, r, { w: Cel.FINE * 1.7, color: paint('jeans', 0.7), taper: [0.5, 0.5], tip: 0.1, press: 0.2, seed: 'hwk' + s });
                // the denim's twill: a few faint diagonal threads of a lighter tone over the lit side
                const R = Motion.rng('htw');
                gg.save(); gg.lineCap = 'round';
                for (let i = 0; i < 140; i++) {
                    const y = lerp(0.66, 0.91, R()), th = lerp(-1.4, 0.9, R());
                    if (!J.seen(y, th)) continue;
                    const a = J.S(y, th), b = J.S(y + 0.006, th + 0.03);
                    gg.strokeStyle = paint('jeans', 0.75); gg.globalAlpha = 0.35; gg.lineWidth = 0.7;
                    gg.beginPath(); gg.moveTo(a[0], a[1]); gg.lineTo(b[0], b[1]); gg.stroke();
                }
                gg.restore();
            },
        });
        // (stitching drawn as the genre draws it: a dashed thread of the gold, heavier than a real
        // thread, or the finish's softening takes it)
        const stitchCol = paint('stitch', 0.45);
        const jStitch = (pts, seed, out = 0.0003, gg = g) => { const m = mmAt(pts[0][0], pts[0][1]); for (const r of J.runs(pts, out)) dashes(gg, r, 2.4 * m, 1.3 * m, stitchCol, Cel.FINE * 1.15, seed); };
        const jLine = (pts, seed, m = 1) => { for (const [i, r] of J.runs(pts).entries()) fold(r, seed + i, m); };
        const thFront = E[n].f, thBack = E[n].b;
        // the waistband's lower seam, its stitching
        jLine([[0.917, thBack + 0.05], [0.917, 0], [0.917, thFront - 0.02]], 'hwb', 0.95);
        jStitch([[0.9203, thBack + 0.05], [0.9203, 0], [0.9203, thFront - 0.02]], 'hws');
        // the side seam, with its stitching on the back's side
        const SIDE = 0.07;
        jLine([[0.917, SIDE], [0.86, SIDE - 0.005], [0.78, SIDE - 0.01], [0.6, SIDE - 0.015]], 'hss', 0.95);
        jStitch([[0.914, SIDE - 0.024], [0.86, SIDE - 0.029], [0.78, SIDE - 0.034], [0.6, SIDE - 0.039]], 'hst');
        // the yoke behind, and the outer edge of a back pocket (beyond the walkman)
        jLine([[0.93, -0.22], [0.924, -0.55], [0.916, -0.85], [0.907, -1.15], [0.898, -1.45], [0.894, -1.7]], 'hyk', 0.95);
        jStitch([[0.925, -0.22], [0.919, -0.55], [0.911, -0.85], [0.902, -1.15], [0.893, -1.45], [0.889, -1.7]], 'hys');
        jLine([[0.9, -0.6], [0.86, -0.62], [0.82, -0.655], [0.795, -0.7]], 'hbp', 1);
        jStitch([[0.897, -0.645], [0.86, -0.665], [0.82, -0.7], [0.797, -0.74]], 'hbs');
        // the front pocket: its mouth (the front panel's edge over the facing, a scoop from the
        // waistband down to the side seam), the gap into it, the coin pocket on the facing, the
        // panel's double stitching, rivets at the mouth's ends and the coin pocket's corners
        const MOUTH = [[0.917, 1.0], [0.905, 0.95], [0.89, 0.86], [0.874, 0.73], [0.861, 0.57], [0.851, 0.4], [0.844, 0.23], [0.84, SIDE]];
        {
            const mouth = spline(MOUTH, 6), facing = [...mouth.map(([y, th]) => J.X(y, th)), J.X(0.917, SIDE), ...J.arc(0.917, SIDE, 1.0, 0, 16)];
            Cel.within(g, facing, (gg) => {
                // the coin pocket: its outline, double stitching along its top
                const CP = [0.56, 0.86], cpTop = 0.9112;
                Cel.fill(gg, [...spline([[0.84, CP[0] + 0.012], [cpTop - 0.0015, CP[0] + 0.012], [cpTop - 0.0015, CP[1]]], 4).map(([y, th]) => J.X(y, th)), J.X(cpTop - 0.004, CP[1]), ...spline([[cpTop - 0.004, CP[1]], [cpTop - 0.004, CP[0] + 0.03], [0.84, CP[0] + 0.03]], 4).map(([y, th]) => J.X(y, th))], paint('jeansShade'));
                for (const r of J.runs([[0.84, CP[0]], [0.88, CP[0]], [cpTop, CP[0]], [cpTop, (CP[0] + CP[1]) / 2], [cpTop, CP[1]]])) Cel.line(gg, r, { ...fine(0.9), seed: 'hcp', taper: [0, 0.1], tip: 0.5 });
                jStitch([[cpTop - 0.0028, CP[0] + 0.008], [cpTop - 0.0028, CP[1]]], 'hcs', 0.0003, gg);
                jStitch([[cpTop - 0.0055, CP[0] + 0.008], [cpTop - 0.0055, CP[1]]], 'hct', 0.0003, gg);
                jStitch([[0.84, CP[0] + 0.022], [cpTop - 0.003, CP[0] + 0.022]], 'hcu', 0.0003, gg);
                // the panel's edge stands a little off the facing: the gap's dark, and a little shade above it
                const bell = (i) => Math.sin((Math.PI * i) / (mouth.length - 1)), top = (i) => 1 - i / (mouth.length - 1);
                const gap = [...mouth.map(([y, th]) => J.X(y, th)), ...mouth.map(([y, th], i) => J.X(y + 0.0016 * bell(i) ** 0.6, th - 0.007 * bell(i) ** 0.6)).reverse()];
                const recess = [...mouth.map(([y, th]) => J.X(y, th)), ...mouth.map(([y, th], i) => J.X(y + 0.0045 * bell(i) * top(i) ** 0.5, th - 0.018 * bell(i) * top(i) ** 0.5)).reverse()];
                Cel.fill(gg, recess, paint('jeansShade'));
                Cel.fill(gg, gap, paint('jeansIn', -0.8));
            });
            jLine(MOUTH, 'hpm', 1.25);
            const below = (d) => MOUTH.map(([y, th]) => [y - d * 0.75, th + d * 2.6]);
            jStitch(below(0.0035).slice(0, -1), 'hp1');
            jStitch(below(0.0062).slice(0, -1), 'hp2');
            for (const [y, th] of [[0.912, 0.975], [0.8425, 0.13], [0.9085, 0.575]]) {
                if (!J.seen(y, th)) continue;
                const a = rowAt(JEANS, y)[0], r = 0.0022, disc = (dy, dth, rr, o2) => Array.from({ length: 12 }, (_, i) => J.X(y + dy + rr * Math.sin((i / 12) * TAU), th + (dth + rr * Math.cos((i / 12) * TAU)) / a, o2));
                Cel.piece(g, { shape: disc(0, 0, r, 0.0008), fill: paint('rivet'), line: fine(0.6), seed: 'hrv' + th, shade: [[disc(-0.0009, 0.0009, r, 0.0008), paint('rivet', -0.6)]] });
                Cel.fill(g, disc(0.0006, -0.0006, 0.0007, 0.0009), paint('rivetLight', 0.7));
            }
        }
        // folds: the hip's creases at the front, the gathers under the belt, the seat's crease behind
        jLine([[0.826, 1.3], [0.827, 1.08], [0.833, jAt(0.826) - 0.05]], 'hf1', 1.05);
        jLine([[0.808, 1.26], [0.809, 1.04], [0.815, jAt(0.808) - 0.14]], 'hf2', 0.95);
        jLine([[0.79, 1.22], [0.792, jAt(0.79) - 0.05]], 'hf3', 0.85);
        for (const [th, s] of [[0.24, 'a'], [0.46, 'b'], [-0.8, 'c'], [-1.1, 'd']]) jLine([[0.915, th], [0.906, th + 0.025], [0.899, th + 0.04]], 'hg' + s, 0.85);
        jLine([[0.786, seatEdge(0.786) - 0.04], [0.781, seatEdge(0.781) + 0.08], [0.777, seatEdge(0.777) + 0.2]], 'hsf', 1);
        // where the walkman's weight pulls the cloth below it
        jLine([[0.845, -0.56], [0.838, -0.4], [0.842, -0.22]], 'hwp', 0.85);

        // ---------------------------------------------------------------- the belt
        const BO = (y) => J.edge(y, BELT.out), et = BO(BELT.top), eb = BO(BELT.bot);
        const belt = [...J.arc(BELT.top, et.b, et.f, BELT.out, 32), ...J.arc(BELT.bot, eb.b, eb.f, BELT.out, 32).reverse()];
        // its shade: the shirt's lip throws its shadow on its upper part; the front turns away
        const lipShadow = [...J.arc(BELT.top + 0.01, et.b - 0.2, et.f + 0.2, BELT.out, 32), ...J.arc(0, et.b - 0.2, et.f + 0.2, BELT.out, 32, (th) => lipY(th) - 0.0055 - 0.0025 * Math.sin(th * 5 + 1.3)).reverse()];
        const bys = Array.from({ length: 7 }, (_, i) => lerp(BELT.bot, BELT.top, i / 6)), bE = bys.map((y) => BO(y));
        Cel.piece(g, {
            shape: belt, fill: paint('belt'), line: pen(0.95), seed: 'hbt',
            shade: [[shadeShape(J, bys, bE, shadeEdge(J, bys, bE, 0.08, BELT.out), BELT.out), paint('beltShade')], [lipShadow, paint('beltShade')], [wmShadow, paint('beltShade')]],
            inside: (gg) => {
                // the leather's grain: short faint marks along it, and its top edge worn lighter
                const R = Motion.rng('hlg');
                for (let i = 0; i < 70; i++) { const y = lerp(BELT.bot + 0.003, BELT.top - 0.003, R()), th = lerp(et.b, et.f, R()), l = 0.01 + R() * 0.02; if (!J.seen(y, th, BELT.out)) continue; Cel.line(gg, [J.X(y, th, BELT.out), J.X(y + (R() - 0.5) * 0.002, th + l / 0.14, BELT.out)], { w: Cel.FINE * 0.5, color: paint('belt', 0.75), taper: [0.4, 0.4], tip: 0.1, press: 0, seed: 'hlg' + i }); }
                for (const r of J.runs([[BELT.bot + 0.0012, eb.b + 0.05], [BELT.bot + 0.0012, 0], [BELT.bot + 0.0012, eb.f - 0.02]], BELT.out)) Cel.line(gg, r, { w: Cel.FINE * 0.9, color: paint('belt', 0.8), taper: [0.1, 0.1], tip: 0.3, press: 0, seed: 'hbl' });
            },
        });
        const bStitch = (y) => { const m = mmAt(y, 0); for (const r of J.runs([[y, et.b + 0.05], [y, 0], [y, et.f - 0.03]], BELT.out + 0.0002)) dashes(g, r, 2.2 * m, 1.4 * m, paint('beltStitch', 0.5), Cel.FINE * 1.05, 'hbs' + y); };
        bStitch(BELT.bot + 0.0034);
        bStitch(BELT.top - 0.0035);
        // its creases across it where it bends with him
        for (const [th, s] of [[0.3, 'a'], [0.62, 'b'], [-0.85, 'c']]) for (const r of J.runs([[BELT.top - 0.006, th], [BELT.top - 0.015, th + 0.012], [BELT.bot + 0.005, th + 0.006]], BELT.out)) Cel.line(g, r, { w: Cel.FINE * 0.7, color: paint('beltShade', -1), taper: [0.4, 0.4], tip: 0.1, seed: 'hbc' + s });
        // (its buckle is at his front, under the blousing of the shirt: from this side it does not show)
        // the belt loops: the jeans' cloth over the belt (from under the shirt down to the
        // waistband's seam), stitched across at the foot; its own shade, its shadow on the belt
        for (const th of [-0.98, 0.15, 0.82]) {
            const y0 = 0.962, y1 = 0.9172, a = rowAt(JEANS, 0.94)[0], hw = 0.0055 / a, out = BELT.out + 0.0025;
            if (!J.seen(0.94, th, out)) continue;
            Cel.within(g, belt, (gg) => Cel.fill(gg, [J.X(BELT.top, th + hw * 0.6, BELT.out), J.X(BELT.top, th + hw * 2.3, BELT.out), J.X(BELT.bot, th + hw * 1.9, BELT.out), J.X(BELT.bot, th + hw * 0.6, BELT.out)], paint('beltShade', -1.1)));
            const side = (y, s, o2) => J.X(y, th + s * hw, o2);
            const outAt = (y) => (y > BELT.top ? out - 0.0015 : y > BELT.bot ? out : lerp(0.0012, out, clamp((y - y1) / (BELT.bot - y1))));
            const yy = [y0, BELT.top, BELT.top - 0.004, BELT.bot + 0.004, BELT.bot, y1];
            const lp = [...yy.map((y, i) => pt(side(y, -1, outAt(y)), i === yy.length - 1)), ...yy.slice().reverse().map((y, i) => pt(side(y, 1, outAt(y)), i === 0))];
            Cel.piece(g, {
                shape: lp, fill: paint('jeans'), line: fine(1.05), seed: 'hlp' + th,
                shade: [[yy.map((y) => side(y, 0.35, outAt(y))).concat(yy.slice().reverse().map((y) => side(y, 1.6, outAt(y)))), paint('jeansShade')], [[side(y0 + 0.01, -1.5, out), side(y0 + 0.01, 1.5, out), side(lipY(th) - 0.006, 1.5, out), side(lipY(th) - 0.006, -1.5, out)], paint('jeansShade')]],
            });
            Cel.line(g, [side(y1 + 0.0035, -0.75, outAt(y1 + 0.0035)), side(y1 + 0.0035, 0.75, outAt(y1 + 0.0035))], { w: Cel.FINE * 1.1, color: stitchCol, taper: [0, 0], tip: 1, press: 0, seed: 'hlb' + th });
            Cel.line(g, [side(y1 + 0.0055, -0.75, outAt(y1 + 0.0055)), side(y1 + 0.0055, 0.75, outAt(y1 + 0.0055))], { w: Cel.FINE * 1.1, color: stitchCol, taper: [0, 0], tip: 1, press: 0, seed: 'hlc' + th });
        }

        // ---------------------------------------------------------------- the T-shirt
        const sY = [0.948, 0.955, 0.965, 0.98, 1.0, 1.03, 1.07, 1.11, 1.15, 1.2, 1.25, 1.3], sE = sY.map((y) => SH.edge(y));
        // (the lip stops short of the outline at each side and the outline starts a little above
        // it, so the roll of cloth turns round at the silhouette instead of ending in a point)
        const lip = SH.arc(0, sE[0].b + 0.1, sE[0].f - 0.12, 0, 48, lipY);
        const shirtShape = [...sY.map((y, i) => SH.X(y, sE[i].b)).reverse().slice(0, -2), ...lip, ...sY.map((y, i) => SH.X(y, sE[i].f)).slice(2)];
        const sTh = shadeEdge(SH, sY, sE, 0.16);
        const sShade = shadeShape(SH, sY, sE, sTh, 0, (y) => 0.04 * Math.sin(y * 60 + 0.3) + 0.02 * Math.sin(y * 150));
        // where the blousing turns under, along its lip; the folds it makes as it rises from the
        // belt, each with a little shade on its side away from the light
        const under = [...lip, ...SH.arc(0, sE[0].f - 0.12, sE[0].b + 0.1, 0, 48, (th) => lipY(th) + 0.0032 + 0.0022 * Math.sin(th * 7 + 0.6) + 0.0012 * Math.sin(th * 3 + 2.2))];
        const GATHER = [[-1.05, 0.03], [-0.62, 0.024], [-0.28, 0.03], [0.06, 0.026], [0.32, 0.032], [0.66, 0.026], [1.0, 0.03]];
        const gShade = GATHER.map(([th, h]) => { const y0 = lipY(th) + 0.003; return spline([[y0, th + 0.005], [y0 + h * 0.6, th + 0.022], [y0 + h, th + 0.035]], 4).map(([y, a]) => SH.X(y, a)).concat(spline([[y0 + h * 0.5, th + 0.04], [y0, th + 0.07]], 3).map(([y, a]) => SH.X(y, a))); });
        Cel.piece(g, { shape: shirtShape, fill: shirt(false), line: pen(), seed: 'hsh', shade: [[sShade, shirt(true)], [under, shirt(true)], ...gShade.map((q) => [q, shirt(true)])] });
        const sLine = (pts, seed, m = 1) => { for (const [i, r] of SH.runs(pts).entries()) fold(r, seed + i, m); };
        // its side seam, the gathers' lines, the drape behind and in front
        sLine([[0.962, 0.03], [1.02, 0.025], [1.1, 0.03], [1.2, 0.025], [1.3, 0.03]], 'hss2', 0.9);
        GATHER.forEach(([th, h], i) => sLine([[lipY(th) + 0.003, th], [lipY(th) + h * 0.6, th + 0.02], [lipY(th) + h, th + 0.035]], 'hga' + i, 0.85));
        sLine([[1.12, -1.25], [1.06, -0.98], [1.01, -0.8]], 'hdr', 0.85);
        sLine([[1.08, 0.55], [1.03, 0.76], [0.995, 0.95]], 'hdf', 0.8);
        sLine([[1.2, 0.95], [1.14, 1.1]], 'hdg', 0.75);

        // ---------------------------------------------------------------- the walkman and its lead
        draw(g, c, fr, { ...st, L, t });
        if (st.lead !== false) {
            // up out of the plug, then round his side over the shirt towards his chest; it hangs
            // a little slack and sways with his breath (on threes)
            const pl = plug(fr), sw = 0.0022 * Math.sin(threes(t) * 2.3), pts = [
                pl.at, add(pl.at, add(mul(pl.dir, 0.01), add(mul(fr.U, 0.0015), mul(fr.N, 0.001)))), add(pl.at, add(mul(pl.dir, 0.02), add(mul(fr.U, 0.007), mul(fr.N, 0.003)))),
                SH.at(1.035, -0.42 + sw * 4, 0.006), SH.at(1.075, -0.31 + sw * 5, 0.004), SH.at(1.12, -0.16 + sw * 4, 0.0035), SH.at(1.18, 0.08 + sw * 2, 0.003), SH.at(1.26, 0.33, 0.003), SH.at(1.34, 0.58, 0.003),
            ];
            const dense = spline(pts, 12).map((p) => proj(c, p)), sc = dense[Math.floor(dense.length / 3)][2], wd = 0.0021 * sc;
            const line = dense.map((q) => [q[0], q[1]]);
            // its shadow on the shirt: nearer the cord where it lies on the cloth, fading in where it stands off it
            Cel.within(g, shirtShape, (gg) => Cel.line(gg, line.slice(20).map(([x, y]) => [x + 0.0028 * sc, y + 0.0032 * sc]), { w: wd * 1.15, color: shirt(true), taper: [0.25, 0], tip: 0, press: 0, seed: 'hcs' }));
            Cel.line(g, line, { w: wd + Cel.LINE * 1.1, color: INKC, taper: [0, 0], tip: 1, press: 0, seed: 'hco' });
            Cel.line(g, line, { w: wd, color: paint('plug', 0.2), taper: [0, 0], tip: 1, press: 0, seed: 'hcp2' });
            Cel.line(g, offset(line, -wd * 0.22).slice(4), { w: wd * 0.28, color: paint('plugLight', 0.5), taper: [0.1, 0.1], tip: 0.3, press: 0.2, seed: 'hcl' });
        }
        return { frame: fr, cam: c };
    }

    /** The casing's outline on the screen (its front and back faces hulled; the keys stand above
     *  it and are not in it): what it hides of a thing behind its front face, such as a finger
     *  on a key, which sits half the walkman's depth behind the face. */
    function silhouette(fr = frame(), c = cam()) {
        const pts = [];
        for (const [u, v] of rrect(-HW, HW, 0, HT, RC, 3)) for (const w of [0, DEP]) { const q = proj(c, loc(fr, u, v, w)); pts.push([q[0], q[1]]); }
        return P.hull(pts).map((q) => [q[0], q[1]]);
    }

    /** The walkman tumbling through the air (chorus 3, bar 154: seen from far above, falling away
     *  from the camera down to the store's mat). Its middle at screen (x, y), s logical units a
     *  metre there, rot how far it has turned: it tumbles end over end about a tilted axis, so its
     *  face, its back and its edges come round in turn. o.lead [dx, dy]: from the walkman to the
     *  headphones on the end of their lead, in logical units (they trail behind it, lighter; once it
     *  has landed, to where they lie). o.L, o.LV: the light (Air.light's); o.landed: lying face up,
     *  still (rot is then its turn on the screen); o.glint 0…1: the sun flashing off its window;
     *  o.phones false: no headphones; o.t: for the small life. Its own small pinhole camera, a metre
     *  away, so that it is drawn in perspective at its own size; the headphones are Crossing's. */
    function fall(g, x, y, s, rot, o = {}) {
        if (!(s > 0)) return;
        const L = o.L ?? ((col, k = 0.3) => P.mul(col, 0.92 + 0.12 * k)), LVs = o.LV ?? [0.35, 0.8, -0.5], t = o.t ?? 0;
        const c = P.camera({ eye: [0, 0, -1], target: [0, 0, 0], f: s, cx: x, cy: y });
        // its axes: face up and flat when landed; else turned about a tilted axis
        const turn = (v, ax, an) => { const k = unit(ax), cs = Math.cos(an), sn = Math.sin(an), d = dot(k, v), cr = cross(k, v); return add(add(mul(v, cs), mul(cr, sn)), mul(k, d * (1 - cs))); };
        let U, D, N;
        if (o.landed) {
            const a = rot;
            U = [Math.cos(a), Math.sin(a), 0.15]; D = [-Math.sin(a), Math.cos(a), 0]; N = unit(cross(U, D));
            if (N[2] > 0) N = mul(N, -1);
        } else {
            const ax = [0.42, 0.75, 0.5], ax2 = [0.9, -0.2, 0.3];
            U = turn(turn([1, 0, 0], ax, rot), ax2, 0.35 * Math.sin(rot * 0.5));
            D = turn(turn([0, -1, 0], ax, rot), ax2, 0.35 * Math.sin(rot * 0.5));
            N = unit(cross(U, D));
        }
        const fr = { o: add(add([0, 0, 0], mul(D, -HT / 2)), mul(N, -DEP / 2)), U, D, N };
        const px = s * HT;
        // a small prop's line is thinner as it is smaller on the screen, or its outline eats it
        const thin = (pxs, fn) => {
            const k = clamp(pxs / (Cel.LINE * 30), 0.25, 1);
            if (k > 0.999 || !g.canvas) return fn();
            const m = g.getTransform(), opt0 = (Cel.local(g, 1) * Math.hypot(m.a, m.b)) / (g.canvas.width / 1440);
            Cel.optical(opt0 * k);
            try { return fn(); } finally { Cel.optical(opt0); }
        };
        // so small it is only a fleck: a dab of its body's colour with a point of light
        if (px < 4) {
            P.dab(g, x, y, Math.max(0.8, px * 0.45), Math.max(0.6, px * 0.3), rot, P.css(L(C3('body'), 0.3)), { alpha: 0.9, seed: 'wmf' });
            if (o.glint > 0.05) P.dab(g, x, y, 2.2 * o.glint, 2.2 * o.glint, 0, '#fffbe8', { alpha: 0.9 * o.glint, seed: 'wmg' });
            return;
        }
        // the lead first (from the plug out to the headphones, whipping), then the walkman over it
        const pl = plug(fr), P0 = proj(c, pl.at), P1 = proj(c, add(pl.at, mul(pl.dir, 0.03)));
        const ld = o.lead ?? null;
        let H = null;
        if (ld && o.phones !== false) {
            H = [x + ld[0], y + ld[1]];
            const n = [-(ld[1]), ld[0]], ln = Math.hypot(ld[0], ld[1]) || 1, wob = Math.sin(t * 13.0);
            const pts = [];
            for (let i = 0; i <= 14; i++) {
                const u = i / 14, e = Math.sin(Math.PI * u) * (0.18 * wob + 0.08) * (1 - u * 0.3);
                const bx = (1 - u) * (1 - u) * P0[0] + 2 * u * (1 - u) * P1[0] + u * u * H[0], by = (1 - u) * (1 - u) * P0[1] + 2 * u * (1 - u) * P1[1] + u * u * H[1];
                pts.push([bx + (n[0] / ln) * e * ln * 0.35, by + (n[1] / ln) * e * ln * 0.35]);
            }
            const wd = Math.max(0.6, 0.0024 * s);
            Cel.line(g, pts, { w: wd + Cel.LINE * 0.8, color: Cel.INK, taper: [0, 0], tip: 1, press: 0, seed: 'wfo' });
            Cel.line(g, pts, { w: wd, color: P.css(L(C3('plug'), 0.2)), taper: [0, 0], tip: 1, press: 0, seed: 'wfl' });
        }
        // the headphones on its end, hanging back along it, the band turning
        if (H && typeof Crossing !== 'undefined' && Crossing.phones) {
            const hs = s * 0.92, ang = Math.atan2(ld[1], ld[0]) - Math.PI / 2;
            const ch = P.camera({ eye: [0, 0, -1], target: [0, 0, 0], f: hs, cx: 0, cy: 0 });
            g.save();
            g.translate(H[0], H[1]);
            g.rotate(ang);
            try { Crossing.phones(g, ch, [0, -0.04, 0], 1.1 + rot * 0.6, 1, 0, L, 'wfp', { gy: -9, sh: false }); } catch (e) { /* (an older crossing.js: no headphones) */ }
            g.restore();
        }
        thin(px, () => draw(g, c, fr, { L, LV: LVs, t, play: 0, spin: 0 }));
        // the sun off its window, a flash on twos as it turns
        if (o.glint > 0.05) {
            const q = proj(c, add(fr.o, add(mul(D, HT * 0.45), mul(N, DEP))));
            const r = (6 + 10 * o.glint) * Math.min(1, px / 30);
            g.save();
            g.globalCompositeOperation = 'lighter';
            P.dab(g, q[0], q[1], r, r * 0.25, 0.6, '#fff1c8', { alpha: 0.85 * o.glint, seed: 'wfg1' });
            P.dab(g, q[0], q[1], r * 0.25, r, 0.6, '#fff1c8', { alpha: 0.85 * o.glint, seed: 'wfg2' });
            g.restore();
        }
    }

    return { draw, hip, cam, frame, key, plug, state, body, silhouette, fall, surface: (rows = 'jeans', o = {}) => surface(rows === 'shirt' ? SHIRT : rows === 'jeans' ? JEANS : rows, body(o), cam()), RINGS: { JEANS, SHIRT, BELT }, VIEW, RIKU, POSE, PLACE, KEYS, HEX, SIZE: { w: 2 * HW, h: HT, d: DEP }, LIGHT, LV };
})();
