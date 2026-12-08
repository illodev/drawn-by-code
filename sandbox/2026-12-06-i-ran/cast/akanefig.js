// i-ran · Akane whole, built from the body up and seen from each shot's camera: her close-up's
// way of drawing her (cast/akane.js: the paints, the hair's tones and streaks, the dress's one shade,
// the collar's stitching, the puffed sleeve's gathers and white band) carried to the whole figure,
// the way cast/rikufig.js carries the boy's. Global: AkaneFig. Needs Cel, CelPaint, Akane (her
// paints and her close-up), Hands (her left hand on the box, seen from in front).
//
// Every part of her is a SURFACE in her own metres ([right, up, forward] from between her feet),
// seen through the shot's camera:
//   - a surface is a grid of points (rows down it, columns round it) with a normal at each;
//   - its outline is the edge of all its cells together (every cell stroked at twice the line's
//     weight, then all filled), so only the line round the whole is left; pieces that are one
//     garment (the bodice and its sleeves) share that outline and keep only their seam;
//   - its shade is where the light turns from it, cut cell by cell where n·light crosses the
//     threshold: one hard-edged tone that follows the form;
//   - gathers and folds are ridges raised on the surface (the shade wraps round them by itself);
//     seams, stitching and strand lines are lines ON the surface, drawn where it faces us;
//   - what overhangs something casts its shadow on it (the sleeve's band on the arm, the skirt's
//     hem on the calves).
// Her face is never built here: from in front she is her close-up itself (view 'aisle', and the
// turn's last drawings), and from behind only the cheek's edge, her left ear and the end of a lash
// show past her hair.
//
//   AkaneFig.draw(g, cam, x, z, L, o)
//     cam: the shot's camera, (x, y, z) → [X, Y, s] in the frame's units (s: px a metre there),
//          with cam.eye (and cam.fwd if it has one). x, z: her mark in the set's metres.
//          L(col, k) → [r, g, b]: the place's light on a paint (k −1 turned from it … 1 facing it).
//     o:
//       view       'over'  her back to us, reading the box at her chest, her head bent over it
//                          (the whole figure from the body up, seen from cam);
//                  'akane' the turn (bars 64–65): see turn. Drawn where her close-up stands as the
//                          gust takes her up, not at her mark (AkaneFig.at('akane'));
//                  'aisle' time stopped, facing him: above the waist she is her close-up itself
//                          (cast/akane.js, the box in her left hand) set on her at the shot's scale;
//                          skirt, legs, sandals, her hair's ends and her far arm drawn here.
//                  anything else: the 'over' pose seen from wherever cam is.
//       t          the film's time (s): hair, breath and turn change drawing on twos (the breath
//                  on threes) on their own clocks from it.
//       turn       'akane' only, 0…1 over 105.42 → 107.08 s (already on twos): she holds the
//                  reading pose, then her head lifts and begins to turn to us while the lock slides
//                  off her shoulder; from AkaneFig.TURN_CLOSE (0.86) on she is her close-up
//                  exactly as gaze.js draws it at 107.08 (Akane.close at (880, 415, 1.75), lids
//                  0.52, eyes on the box, the box in her left hand).
//       at         [x, y, s]: where that close-up stands, if not (880, 415, 1.75).
//       hairWind   0…1, 'aisle': the time stop's wind: her hair alone moves, in slow waves down its
//                  strands (on twos, as if under water); 0 still.
//       draught    0…1 (1 in 'over' and the turn): the fridges' cold draught on the hair's ends.
//       breathe    0…1 (default 1): the rise of her shoulders, on threes.
//       stopped    true: time has stopped (no breath, no draught; only hairWind moves her hair).
//       face       'aisle' and the turn's close-up: the close-up's own options over the defaults
//                  ('aisle': { open: 1, look: [−3, −1] }, eyes on him; e.g. { open, look, mouth }).
//       three      'aisle': how far she is turned from the camera towards screen-left (rad, 0.62:
//                  her close-up's three quarters).
//       psi        her heading (rad, 0 facing +z, the fridges): overrides the view's.
//       bow, roll, yaw, lockOff, letGo: the pose's parts (the head bowed forward, rolled, turned
//                  to her left; the lock 0 on her shoulder … 1 slid off; her right hand 0 on the
//                  box … 1 hanging), set by the views; for a model sheet.
//       figure     true: in 'aisle', the 3D figure instead of the close-up (a model sheet).
//       light      the way to the light in the world (default: the tubes, from above and behind her).
//   Returns { psi, h } (h: her height in px), or { close: true } for the turn's close-up drawings.
//   AkaneFig.at(view): where the close-up stands in that view. AkaneFig.BUILD, HEX, TURN_CLOSE.
const AkaneFig = (() => {
    const P = CelPaint, TAU = Math.PI * 2;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const sg = (v) => (v < 0 ? -1 : 1);
    // a Catmull-Rom through a table's rows (u 0…1 over them), every column at once
    const crow = (rows, u) => {
        const n = rows.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i;
        const p0 = rows[Math.max(0, i - 1)], p1 = rows[i], p2 = rows[i + 1], p3 = rows[Math.min(n, i + 2)];
        return p1.map((_, j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t));
    };
    // a table [[x, y…], …] read at x (linear between rows)
    const tab = (T, x) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < x) i++; const r0 = T[i], r1 = T[i + 1], u = clamp((x - r0[0]) / (r1[0] - r0[0] || 1)); return r0.length > 2 ? r0.slice(1).map((v, j) => lerp(v, r1[j + 1], u)) : lerp(r0[1], r1[1], u); };
    // a deterministic jitter in −1…1
    const jit = (k, s = 0) => Math.sin(k * 12.9898 + s * 78.233) * 43758.5453 % 1;
    // a turn of v about the unit axis ax by a
    const turnAbout = (v, ax, a) => { const c = Math.cos(a), s = Math.sin(a); return add(add(mul(v, c), mul(cross(ax, v), s)), mul(ax, dot(ax, v) * (1 - c))); };

    // ------------------------------------------------------------------ her paints
    // The close-up's own (cast/akane.js), so the same girl in every shot; the sandals' white is the
    // collar's, their soles a cream with a tan edge.
    const AC = Akane.C;
    const HEX = {
        skin: AC.skin, skinShade: AC.skinShade, hair: AC.hair, hairLight: AC.hairLight, hairDark: AC.hairDark, strand: AC.strand,
        dress: AC.dress, dressShade: AC.dressShade, collar: AC.collar, collarShade: AC.collarShade, ribbon: AC.ribbon, ribbonShade: AC.ribbonShade,
        clip: AC.clip, clipShade: AC.clipShade, mouth: AC.mouth, blush: AC.blush, nail: AC.nail,
        box: AC.box, boxShade: AC.boxShade, boxBand: AC.boxBand, boxInk: AC.boxInk, berry: AC.berry, berryShade: AC.berryShade, leaf: AC.leaf,
        sandal: '#fbf7ee', sandalShade: '#d5d7e3', sole: '#efe3cf', soleShade: '#c9b597', soleEdge: '#a98f74',
        dressIn: '#7cc9bc',      // the inside of the skirt and the sleeves, where the eye sees into them
        hairIn: '#6c3027',       // the hair's underside, seen behind her from in front
    };

    // ------------------------------------------------------------------ her build, in her own metres
    // 1.58 m to the top of her hair. Her head on her close-up's numbers (1 unit there ≈ 1 mm): the
    // hair's top 152 above the eye line, the chin 72 under it, the collar 27 under the chin (a short
    // neck), the hair well beyond the face on both sides (252 across at the shoulders). The body
    // under it measured as the skill asks: shoulders with their sleeves about 1.4 times the head
    // with its hair seen square on (her close-up, in three quarters, has 304 against 252); a bare
    // upper arm 0.9 W across (W = 50), a forearm about 1 W, a wrist 0.75 W.
    const BUILD = {
        H: 1.58,
        eyeY: 1.432,
        skull: { c: [0, 1.466, -0.01], a: 0.068, b: 0.097, d: 0.09 },      // the cranium
        jaw: { c: [0, 1.405, 0.022], a: 0.06, b: 0.056, d: 0.064 },        // the face under it
        hair: { c: [0, 1.47, -0.018], a: 0.112, b: 0.112, d: 0.116 },      // the hair's shell over it
        pivot: [0, 1.392, -0.02],                                           // the top of the neck: the head bows about it
        neck: { y0: 1.305, y1: 1.42, rx: 0.029, rz: 0.028, z: -0.006 },
        sho: 0.11, shoY: 1.29,                                             // the shoulder joints
        hip: 0.062, knee: 0.45, ankle: [0.07, 0.072, -0.01],
    };
    // The bodice: [y, half width, behind, in front] from the neckline to the waist seam. Sloping
    // shoulders, a girl's chest, a slim waist.
    const BODICE = [
        [1.352, 0.047, 0.042, 0.045], [1.343, 0.07, 0.05, 0.05], [1.332, 0.092, 0.058, 0.056], [1.318, 0.108, 0.065, 0.062], [1.3, 0.118, 0.071, 0.068],
        [1.276, 0.122, 0.075, 0.075], [1.245, 0.12, 0.077, 0.085], [1.21, 0.116, 0.077, 0.094], [1.175, 0.111, 0.075, 0.095], [1.14, 0.104, 0.072, 0.085],
        [1.105, 0.098, 0.069, 0.076], [1.07, 0.094, 0.067, 0.071], [1.035, 0.092, 0.066, 0.069], [1.0, 0.093, 0.067, 0.07],
    ];
    // The skirt, gathered at the waist seam and falling in an A to the knee:
    // [y, half width, behind, in front, how deep its folds stand].
    const SKIRT = [
        [1.0, 0.095, 0.069, 0.072, 0.001], [0.97, 0.106, 0.078, 0.08, 0.004], [0.93, 0.122, 0.092, 0.091, 0.006], [0.88, 0.138, 0.105, 0.101, 0.008],
        [0.81, 0.152, 0.117, 0.11, 0.01], [0.73, 0.165, 0.128, 0.12, 0.012], [0.65, 0.176, 0.138, 0.13, 0.014], [0.565, 0.186, 0.147, 0.138, 0.016],
        [0.475, 0.195, 0.155, 0.145, 0.018],
    ];
    // a section round the body: θ from the middle of the back towards her right; a little square
    // (a body, not a pipe)
    const EX = 0.88;
    const secXZ = (a, bk, fr, th) => { const s = Math.sin(th), c = Math.cos(th), b = c >= 0 ? bk : fr; return [a * sg(s) * Math.abs(s) ** EX, -b * sg(c) * Math.abs(c) ** EX]; };
    // The calf, from under the knee to the ankle: [y, outer, inner, behind, in front] (it swells
    // higher on its outer side and lower on its inner one, and thins to a slim ankle).
    const CALF = [
        [0.55, 0.042, 0.042, 0.043, 0.042], [0.47, 0.037, 0.036, 0.04, 0.039], [0.42, 0.043, 0.038, 0.048, 0.035], [0.37, 0.046, 0.043, 0.052, 0.032],
        [0.31, 0.04, 0.042, 0.046, 0.029], [0.25, 0.031, 0.034, 0.036, 0.026], [0.19, 0.024, 0.025, 0.028, 0.022], [0.13, 0.019, 0.02, 0.022, 0.019],
        [0.095, 0.02, 0.021, 0.023, 0.02], [0.068, 0.022, 0.022, 0.026, 0.024],
    ];
    const CALF_BY = CALF.map((r) => [-r[0], ...r.slice(1)]);
    const calfAt = (y) => tab(CALF_BY, -y);   // [outer, inner, behind, in front] at a height

    // ------------------------------------------------------------------ poses, one per view
    // the box's middle, the wrists and the elbows (her metres), the head's bow (rad, forward), roll
    const POSE = {
        // reading the back of the box held at her chest in both hands, her head bent over it
        read: {
            box: { c: [0.015, 1.15, 0.165], w: 0.095, h: 0.1, d: 0.03, tilt: 0.45 },
            wrist: [[0.06, 1.09, 0.15], [-0.04, 1.09, 0.15]], elbow: [[0.142, 1.045, -0.012], [-0.142, 1.045, -0.012]],
            bow: 0.4, roll: 0.03,
        },
    };

    // ------------------------------------------------------------------ her close-up, carried whole
    // In 'aisle' she stands as at the end of the style test (her close-up: cast/akane.js, three
    // quarters facing screen-left, the box in her left hand), so above the waist she IS that
    // drawing, set on her at the shot's scale; her skirt, legs and sandals, the ends of her hair
    // and the rest of her far arm are drawn here under the same light. These outlines are the
    // close-up's own (keep them in step with cast/akane.js): its torso and its near arm raised to
    // the box (body units), the place of that hand (Hands.EDGE_HOLD carried to HOLD), the body's
    // offset under the head, the sides of the long hair and of the far arm.
    const CU = {
        BODY: { x: 6.25, y: -87.2, s: 1.075 },
        TORSO: [[-17, 168], [-44, 177], [-70, 188], [-86, 200], [-80, 236], [-74, 270], [-78, 298], [-73, 330], [-60, 372], [-52, 410], [-50, 470], [-52, 600], [96, 600], [92, 470], [90, 410], [96, 360], [104, 300], [108, 250], [112, 204], [80, 188], [38, 172]],
        ARM_NEAR_HOLD: [[145.8, 300], [149, 350], [156, 410], [166, 462], [172, 492], [126, 502], [122, 462], [112, 410], [106, 350], [104.2, 304]],
        HOLD: { to: [72, 396], k: 140 / 128, turn: 0 },
        waist: 30,        // the middle of its torso at the waist (head units)
        cut: 425,         // above this the close-up is drawn whole (its long hair ends in a straight edge at 430)
    };

    // ------------------------------------------------------------------ the drawing
    // Where her close-up stands in 'akane' as the gust takes her up (segments/gaze.js at 107.08 s),
    // and the point of her that the turn's drawings put there (her chest's middle, 1.25 m up, is
    // at the close-up's (21, 182))
    const AT = { akane: [880, 415, 1.75] }, AT_PT = [21, 182];
    const at = (view) => AT[view];
    function draw(g, cam, x, z, L, o = {}) {
        const view = o.view ?? 'over';
        if (view === 'akane') return turning(g, cam, x, z, L, o);
        if (view === 'stop') return stopFig(g, cam, x, z, L, o);
        // the line of a small figure is thin, as rikufig's: its full weight down to 380 px tall
        const h = cam(x, 0.9, z)[2] * 1.62, k = clamp((h * 0.0062) / (Cel.LINE * 0.9), 0.3, 1);
        if (!g || k > 0.999 || !g.canvas) return figure(g, cam, x, z, L, o, view);
        const m = g.getTransform(), opt0 = (Cel.local(g, 1) * Math.hypot(m.a, m.b)) / (g.canvas.width / 1440);
        Cel.optical(opt0 * k);
        try { return figure(g, cam, x, z, L, o, view); } finally { Cel.optical(opt0); }
    }

    // 'akane': she holds the reading pose, then turns her head and body towards us on twos (her head
    // leading, the lock sliding off her shoulder, her right hand leaving the box), and the last
    // drawings are her close-up exactly as the gust takes her up. Her figure is set where that
    // close-up stands: the shot's camera, its picture moved and scaled so her chest lands on the
    // close-up's and her head is its size.
    const TURN_CLOSE = 0.86;
    function turning(g, cam, x, z, L, o) {
        const turn = clamp(o.turn ?? 0), A3 = o.at ?? AT.akane, t = o.t ?? 0;
        if (turn >= TURN_CLOSE) {
            Akane.close(g, A3[0], A3[1], A3[2], { open: 0.52, look: [1.5, 5], lightT: t, hold: 'box', ...(o.face ?? {}) });
            return { close: true };
        }
        const P0 = cam(x, 1.25, z), Ph = cam(x, BUILD.eyeY, z), k = (A3[2] * 1000) / Ph[2], A = [A3[0] + AT_PT[0] * A3[2], A3[1] + AT_PT[1] * A3[2]];
        const fit = (X3, Y3, Z3) => { const r = cam(X3, Y3, Z3); return [A[0] + k * (r[0] - P0[0]), A[1] + k * (r[1] - P0[1]), r[2] * k]; };
        fit.eye = cam.eye; fit.fwd = cam.fwd;
        const u = smooth(0.5, TURN_CLOSE, turn);
        const pose = {
            psi: 0,                                                  // her body holds
            yaw: 0.2 * u,                                            // her head begins to turn to us
            bow: lerp(Q0.bow, 0.18, smooth(0.45, 0.8, turn)),        // lifting from the box
            lockOff: smooth(0.5, 0.84, turn),                        // the lock slides off her shoulder
            letGo: 0,
        };
        return draw(g, fit, x, z, L, { ...o, view: 'turn', back: true, ...pose, psi: o.psi ?? pose.psi });
    }
    const Q0 = POSE.read;
    function figure(g, cam, x, z, L, o, view) {
        const t = o.t ?? 0, Q = POSE.read;
        const psi = o.psi ?? (view === 'aisle' ? (() => {
            // as her close-up stands: three quarters, turned from the camera towards screen-left
            const d = unit([cam.eye[0] - x, 0, cam.eye[2] - z]), f = cam.fwd ?? [-d[0], 0, -d[2]], r = unit([f[2], 0, -f[0]]), th = o.three ?? 0.62;
            return Math.atan2(d[0] * Math.cos(th) - r[0] * Math.sin(th), d[2] * Math.cos(th) - r[2] * Math.sin(th));
        })() : 0);
        const cP = Math.cos(psi), sP = Math.sin(psi);
        const world = (p) => [x + p[0] * cP + p[2] * sP, p[1], z - p[0] * sP + p[2] * cP];
        const worldDir = (d) => [d[0] * cP + d[2] * sP, d[1], -d[0] * sP + d[2] * cP];
        const own = (p) => { const ax = p[0] - x, az = p[2] - z; return [ax * cP - az * sP, p[1], ax * sP + az * cP]; };
        const ownDir = (d) => [d[0] * cP - d[2] * sP, d[1], d[0] * sP + d[2] * cP];
        const eye = own(cam.eye);
        const pj = (p) => cam(...world(p)), X = (p) => { const r = cam(...world(p)); return [r[0], r[1]]; };
        const fromBehind = eye[2] < 0;
        // the light: the tubes over the aisle, a little from the window's side and from behind her
        const LW3 = unit(o.light ?? [-0.3, 0.85, -0.42]), Lo = unit(ownDir(LW3));
        const sc = pj([0, 1.0, 0])[2];
        const lit = (n, k = 0.3) => P.css(L(P.C(HEX[n]), k)), dim = (n, k = -0.5) => P.css(L(P.C(HEX[n]), k));
        const INK = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5)), LW = Cel.LINE * 0.9, FW = Cel.FINE * 0.9;
        const line = (pts, seed, m = 1, col = INK, taper = [0.3, 0.4], tip = 0.15) => { if (pts.length > 1) Cel.line(g, pts, { w: FW * m, color: col, seed, taper, tip }); };

        // ---------------------------------------------------------------- breathing and the clocks
        const still = !!o.stopped;
        const tw = Cel.twos(t), th3 = Cel.threes(t);
        const br = still ? 0 : (o.breathe ?? 1) * (0.5 - 0.5 * Math.cos((TAU * th3) / 3.6));   // a breath every 3.6 s
        const rise = 0.0028 * br;                                                                 // the shoulders up by 3 mm at most

        // ---------------------------------------------------------------- surfaces (rikufig's)
        const mesh = (f, nu, nv, c = null, side = null) => {
            const e = 1e-3, p = [], n = [], s = [];
            for (let j = 0; j <= nu; j++) {
                const u = j / nu, rp = [], rn = [], rs = [];
                for (let i = 0; i <= nv; i++) {
                    const v = i / nv, a = f(u, v), du = sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), dv = sub(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e)));
                    let nn = unit(cross(du, dv));
                    const ref = side ? side(u, v) : sub(a, c(u));
                    if (dot(nn, ref) < 0) nn = mul(nn, -1);
                    rp.push(a); rn.push(nn); const q2 = pj(a); rs.push([q2[0], q2[1]]);
                }
                p.push(rp); n.push(rn); s.push(rs);
            }
            const cf = [];
            for (let j = 0; j < nu; j++) { const r = []; for (let i = 0; i < nv; i++) { const nc = add(add(n[j][i], n[j][i + 1]), add(n[j + 1][i], n[j + 1][i + 1])), pc = mul(add(add(p[j][i], p[j][i + 1]), add(p[j + 1][i], p[j + 1][i + 1])), 0.25); r.push(dot(nc, sub(eye, pc)) > 0); } cf.push(r); }
            return { f, nu, nv, p, n, s, cf };
        };
        const wound = (path, pts) => {
            let ar = 0;
            for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; ar += a[0] * b[1] - b[0] * a[1]; }
            if (Math.abs(ar) < 1e-5) return;
            (ar < 0 ? pts.slice().reverse() : pts).forEach(([px, py], k) => (k ? path.lineTo(px, py) : path.moveTo(px, py)));
            path.closePath();
        };
        const quad = (M, j, i) => [M.s[j][i], M.s[j][i + 1], M.s[j + 1][i + 1], M.s[j + 1][i]];
        const cells = (M, pick = () => true) => { const path = new Path2D(); for (let j = 0; j < M.nu; j++) for (let i = 0; i < M.nv; i++) if (pick(j, i)) wound(path, quad(M, j, i)); return path; };
        const pathOf = (pts) => { const p = new Path2D(); wound(p, pts); return p; };
        // the outline round it all (stroked twice as heavy, then the fill over it)
        const solid = (paths, fill, w = 2 * LW) => {
            const U = new Path2D();
            for (const pth of paths) U.addPath(pth);
            g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = Cel.local(g, w); g.strokeStyle = INK; g.stroke(U);
            if (fill) { g.fillStyle = fill; g.fill(U, 'nonzero'); }
            g.restore();
            return U;
        };
        const paint = (path, color, clip = null) => { g.save(); if (clip) g.clip(clip, 'nonzero'); g.fillStyle = color; g.fill(path, 'nonzero'); g.restore(); };
        // a piece's line only where it lies outside `outs` (itself and what it is sewn to): one
        // outline for one garment
        let OFF = null;
        const outer = (strokes, outs, clip = null, w = 2 * LW) => {
            const cv = g.canvas, Wc = cv.width, Hc = cv.height;
            if (!OFF || OFF.width !== Wc || OFF.height !== Hc) OFF = new OffscreenCanvas(Wc, Hc);
            const o2 = OFF.getContext('2d');
            o2.setTransform(1, 0, 0, 1, 0, 0); o2.globalCompositeOperation = 'source-over'; o2.clearRect(0, 0, Wc, Hc);
            o2.setTransform(g.getTransform()); o2.lineJoin = 'round'; o2.lineCap = 'round'; o2.lineWidth = Cel.local(g, w); o2.strokeStyle = INK;
            for (const p of strokes) o2.stroke(p);
            o2.globalCompositeOperation = 'destination-out'; o2.fillStyle = '#000';
            for (const p of outs) o2.fill(p, 'nonzero');
            o2.globalCompositeOperation = 'source-over';
            g.save(); if (clip) g.clip(clip, 'nonzero'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(OFF, 0, 0); g.restore();
        };
        // where val(j, i) < 0 on the cells picked: cut along val = 0 inside each cell (a hard
        // edge that follows the form)
        const field = (M, val, pick = (j, i) => M.cf[j][i]) => {
            const V = M.p.map((row, j) => row.map((_, i) => val(j, i))), path = new Path2D();
            for (let j = 0; j < M.nu; j++) for (let i = 0; i < M.nv; i++) {
                if (!pick(j, i)) continue;
                const ix = [[j, i], [j, i + 1], [j + 1, i + 1], [j + 1, i]], vs = ix.map(([a, b]) => V[a][b]), xs = ix.map(([a, b]) => M.s[a][b]);
                if (vs.every((v) => v >= 0)) continue;
                if (vs.every((v) => v < 0)) { wound(path, xs); continue; }
                const poly = [];
                for (let q = 0; q < 4; q++) { const a = q, b = (q + 1) % 4; if (vs[a] < 0) poly.push(xs[a]); if ((vs[a] < 0) !== (vs[b] < 0)) { const tt = vs[a] / (vs[a] - vs[b]); poly.push([lerp(xs[a][0], xs[b][0], tt), lerp(xs[a][1], xs[b][1], tt)]); } }
                if (poly.length > 2) wound(path, poly);
            }
            return path;
        };
        const lightK = (M, k, wob = null, pick) => field(M, (j, i) => dot(M.n[j][i], Lo) - k + (wob ? wob(j / M.nu, i / M.nv) : 0), pick);
        // a line on a surface through (u, v) points (made dense), in runs where it faces us
        // (ref: a centre function c(u), or a function (u, v) → the way out)
        const frontAt = (f, u, v, c, k = 0.02) => { const e = 1e-3, a = f(u, v), du = sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), dv = sub(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e))); let nn = unit(cross(du, dv)); const r = c.length >= 2 ? c(u, v) : sub(a, c(u)); if (dot(nn, r) < 0) nn = mul(nn, -1); return dot(nn, unit(sub(eye, a))) > k; };
        const onLine = (f, c, uv, k = 0.02, n = 6) => {
            const pts = [];
            for (let a = 0; a < uv.length - 1; a++) for (let b = 0; b < n; b++) pts.push([lerp(uv[a][0], uv[a + 1][0], b / n), lerp(uv[a][1], uv[a + 1][1], b / n)]);
            pts.push(uv[uv.length - 1]);
            const runs = [[]];
            for (const [u, v] of pts) { if (frontAt(f, u, v, c, k)) runs[runs.length - 1].push(X(f(u, v))); else if (runs[runs.length - 1].length) runs.push([]); }
            return runs.filter((r) => r.length > 1);
        };

        // ---------------------------------------------------------------- the body's axis and the head's pose
        // (the chest rises with the breath; the head rides on it, bowed over the box)
        const up = (p, k = 1) => [p[0], p[1] + rise * k * smooth(1.0, 1.3, p[1]), p[2]];
        // the head's pose: bowed (forward), rolled (its top to her right) and turned (to her left),
        // in that order, about the top of the neck
        const HP = { bow: o.bow ?? Q.bow, roll: o.roll ?? Q.roll, yaw: o.yaw ?? 0 };
        const cb = Math.cos(HP.bow), sb = Math.sin(HP.bow), cr = Math.cos(HP.roll), sr = Math.sin(HP.roll), cy = Math.cos(HP.yaw), sy = Math.sin(HP.yaw), PV = up(BUILD.pivot);
        const hdDir = (d) => {
            const x1 = d[0] * cr + d[1] * sr, y1 = -d[0] * sr + d[1] * cr, z1 = d[2];
            const y2 = y1 * cb - z1 * sb, z2 = y1 * sb + z1 * cb;
            return [x1 * cy - z2 * sy, y2, x1 * sy + z2 * cy];
        };
        const hd = (p) => add(PV, hdDir(sub(p, BUILD.pivot)));   // a point of the head (authored upright) in its pose

        // ---------------------------------------------------------------- the legs and the sandals
        const legs = [1, -1].map((sd) => {
            const top = [sd * BUILD.hip, 0.6, 0], ank = [sd * BUILD.ankle[0], BUILD.ankle[1], BUILD.ankle[2]];
            const axisAt = (y) => lerp3(ank, top, clamp((y - ank[1]) / (top[1] - ank[1])));
            const f = (u, v) => {
                const y = lerp(CALF[0][0], CALF[CALF.length - 1][0], u), [ou, inn, bk, fr] = calfAt(y);
                const th = v * TAU, s = Math.sin(th), c = Math.cos(th), a = s * sd > 0 ? ou : inn, b = c >= 0 ? bk : fr;
                const A = axisAt(y);
                return [A[0] + a * sg(s) * Math.abs(s) ** 0.92, y, A[2] - b * sg(c) * Math.abs(c) ** 0.92];
            };
            return { sd, f, c: (u) => axisAt(lerp(CALF[0][0], CALF[CALF.length - 1][0], u)), M: null };
        });
        legs.forEach((l) => (l.M = mesh(l.f, 22, 28, l.c)));
        // The foot in its sandal: a sole (cream, a tan edge) under a slim foot, an ankle strap with a
        // small buckle on the outer side, a strap up the back of the heel, and two straps across the
        // foot in front. Feet a little apart, toes a little out.
        const feet = [1, -1].map((sd) => {
            const out = sd * 0.16, cf = Math.cos(out), sf = Math.sin(out), hx = sd * 0.088, hz = -0.045;
            const F = (a, y, b) => [hx + a * cf + b * sf, y, hz - a * sf + b * cf];   // a across (her right +), b forward from the heel
            return { sd, F, cf, sf };
        });
        // the foot's shape: [b forward from the heel, half width, top height]
        const FOOT = [[0, 0.027, 0.045], [0.03, 0.032, 0.07], [0.07, 0.036, 0.062], [0.12, 0.041, 0.045], [0.165, 0.043, 0.034], [0.2, 0.038, 0.026], [0.222, 0.026, 0.018], [0.23, 0.01, 0.012]];
        const SOLE = { h: 0.016, out: 0.006 };
        const footF = (ft, out = 0) => (u, v) => {
            const [hw, ht] = tab(FOOT, u * 0.23), b = u * 0.23, th = v * TAU, s = Math.sin(th), c = Math.cos(th);
            // a section round the foot: flat underneath (on the sole), round on top
            const yy = c < 0 ? SOLE.h + 0.004 : SOLE.h + 0.004 + (ht - 0.004 + out) * Math.abs(c) ** 0.7;
            return ft.F((hw + out) * s * (c < 0 ? 1 : 0.96), yy, b + (u < 0.05 ? 0.012 * (1 - Math.abs(c)) * (1 - u / 0.05) : 0) + (u > 0.97 ? out : 0));
        };
        const footSide = (ft) => (u, v) => { const th = v * TAU, d = ft.F(Math.sin(th), Math.cos(th), u < 0.08 ? -1 : u > 0.9 ? 1 : 0), o0 = ft.F(0, 0, 0); return sub(d, o0); };
        const footMesh = (ft) => mesh(footF(ft), 14, 24, null, footSide(ft));
        const soleMesh = (ft) => mesh((u, v) => {
            const b = lerp(-SOLE.out, 0.23 + SOLE.out, u), hw = tab(FOOT, clamp(b, 0, 0.23))[0] + SOLE.out, side = v < 0.5 ? -1 : 1, vv = (v < 0.5 ? v : 1 - v) * 4;
            // round the sole's rim: its top face (vv 0…1) and its edge down to the floor (1…2)
            const rr = u < 0.06 ? Math.sin((u / 0.06) * Math.PI / 2) : u > 0.94 ? Math.sin(((1 - u) / 0.06) * Math.PI / 2) : 1;
            const yy = vv < 1 ? SOLE.h : SOLE.h * (2 - vv);
            return ft.F(side * hw * rr * (vv < 1 ? vv : 1), yy, b);
        }, 18, 16, null, (u, v) => { const vv = (v < 0.5 ? v : 1 - v) * 4; return vv < 1 ? [0, 1, 0] : sub(ft.F(v < 0.5 ? -1 : 1, 0, u < 0.5 ? -1 : 1), ft.F(0, 0, 0)); });

        // ---------------------------------------------------------------- the skirt
        // Soft folds from the gathers at the waist seam down to the hem: ten round her, each its own
        // depth (one amplitude that wanders round her), leaning a little as they fall.
        const NF = 10;
        const foldPh = (th, u) => NF * th + 0.5 * Math.sin(3 * th + 0.4) + 0.6 * u;
        const skirtFolds = (th, u) => (1 + 0.35 * Math.sin(4 * th + 1.3)) * Math.sin(foldPh(th, u));
        // where the k-th trough lies at u (the fold's inner line)
        const troughAt = (k, u) => { let th = (2 * Math.PI * k - Math.PI / 2) / NF; for (let i = 0; i < 4; i++) th -= (foldPh(th, u) - (2 * Math.PI * k - Math.PI / 2)) / (NF + 1.5 * Math.cos(3 * th + 0.4)); return th; };
        const SKY = SKIRT.map((r) => r[0]);
        const skirtAt = (u, v, out = 0) => {
            const y0 = SKY[0], y1 = SKY[SKY.length - 1], [y, a, bk, fr, fd] = crow(SKIRT, u), th = v * TAU;
            const [px, pz] = secXZ(a + out, bk + out, fr + out, th), rr = Math.hypot(px, pz) || 1, f = skirtFolds(th, u) * fd;
            // the hem rises a little over each fold's crest and dips in its trough
            const hemW = u > 0.85 ? (u - 0.85) / 0.15 : 0;
            return [px * (1 + f / rr), y + (u > 0.85 ? 0.005 * skirtFolds(th, 1) * hemW : 0) + (u < 0.06 ? 0 : 0) + (lerp(y0, y1, u) - y) * 0, pz * (1 + f / rr) + 0.004];
        };
        const skirt = mesh(skirtAt, 26, 128, (u) => [0, crow(SKIRT, u)[0], 0.004]);

        // ---------------------------------------------------------------- the bodice
        const bodiceAt = (u, v, out = 0) => {
            const [y, a, bk, fr] = crow(BODICE, u), th = v * TAU, [px, pz] = secXZ(a + out, bk + out, fr + out, th);
            return up([px, y, pz]);
        };
        const bodice = mesh(bodiceAt, 30, 96, (u) => up([0, crow(BODICE, u)[0], 0]));
        // the bodice's surface height over a place (for what lies on the shoulders: the collar)
        const bodiceTop = (px, pz) => {
            let prev = null, best = [1e9, BODICE[0][0]];
            for (const [y, a, bk, fr] of BODICE) {
                const v = Math.abs(px / a) ** (2 / EX) + Math.abs(pz / (pz < 0 ? bk : fr)) ** (2 / EX);
                if (v <= 1) return (prev ? lerp(prev[0], y, (prev[1] - 1) / (prev[1] - v)) : y) + rise;
                if (v < best[0]) best = [v, y];
                prev = [y, v];
            }
            return best[1] + rise;   // past the body's reach: where it comes nearest
        };

        // ---------------------------------------------------------------- the arms
        // Each arm one tube along a smooth bone from inside the sleeve to the wrist, the elbow a
        // soft round where the bones meet (its point to the back), the forearm thinning to the wrist.
        const arms = [0, 1].map((i) => {
            // (o.letGo 0…1: her right hand leaves the box and hangs at her side)
            const lg2 = i === 0 ? clamp(o.letGo ?? 0) : 0;
            const sd = i === 0 ? 1 : -1, S = up([sd * BUILD.sho, BUILD.shoY, -0.008]), E = up(lerp3(Q.elbow[i], [0.15, 1.06, -0.012], lg2), 0.6), W = lerp3(Q.wrist[i], [0.165, 0.84, 0.005], lg2);
            // the bone: shoulder → elbow → wrist, rounded at the elbow
            const ctrl = [S, lerp3(S, E, 0.55), lerp3(S, E, 0.92), E, lerp3(E, W, 0.1), lerp3(E, W, 0.5), W];
            const bone = (s) => crow(ctrl, s);
            const tan = (s) => unit(sub(bone(Math.min(1, s + 0.01)), bone(Math.max(0, s - 0.01))));
            const bend = unit(cross(sub(E, S), sub(W, E)));
            const ref = (s) => { const T = tan(s); let b = sub(mul(unit(sub(S, W)), 1), mul(T, dot(unit(sub(S, W)), T))); b = unit(add(b, mul(unit([sd, 0, 0]), 0.0001))); return b; };
            // radius along it (s 0 shoulder … 1 wrist; the elbow near s 0.5)
            const RAD = [[0, 0.03], [0.15, 0.028], [0.32, 0.026], [0.45, 0.023], [0.5, 0.024], [0.56, 0.0245], [0.68, 0.024], [0.86, 0.02], [1, 0.0172]];
            const f = (u, v) => {
                const s = lerp(0.12, 1, u), c = bone(s), T = tan(s), N1 = unit(cross(bend, T)), N2 = unit(cross(T, N1)), a = v * TAU;
                let r = tab(RAD, s);
                // the elbow's point: a soft bump on its outer side
                const pt = Math.exp(-(((s - 0.5) / 0.05) ** 2)), outw = Math.max(0, -Math.cos(a));
                r += 0.005 * pt * outw ** 2;
                return add(c, add(mul(N1, r * Math.cos(a)), mul(N2, r * Math.sin(a) * 0.92)));
            };
            return { i, sd, S, E, W, bone, tan, f, c: (u) => bone(lerp(0.12, 1, u)), M: null };
        });
        arms.forEach((A) => (A.M = mesh(A.f, 30, 26, A.c)));

        // ---------------------------------------------------------------- the puffed sleeves
        // From the armhole over the shoulder, ballooning out round the upper arm, gathered into a
        // white band: [t down the upper arm from the shoulder joint, radius]; gathers stand at the
        // top (where it is set into the armhole) and at the band.
        const SLV = [[-0.04, 0.01], [-0.03, 0.028], [-0.014, 0.04], [0.008, 0.046], [0.032, 0.048], [0.055, 0.045], [0.075, 0.039], [0.088, 0.033], [0.096, 0.031]];
        const sleeves = arms.map((A) => {
            const ax = unit(sub(A.E, A.S)), side = unit([A.sd, 0.35, 0]), N1 = unit(sub(side, mul(ax, dot(side, ax)))), N2 = cross(ax, N1);
            const f = (u, v) => {
                const t2 = lerp(SLV[0][0], SLV[SLV.length - 1][0], u), r0 = tab(SLV, t2), a = v * TAU;
                const gat = Math.sin(a * 12 + 0.5) * (0.0025 * smooth(0.45, 0.0, u) + 0.002 * smooth(0.7, 1, u));
                const r = r0 + gat, inward = Math.cos(a) < 0 ? 1 - 0.22 * Math.cos(a) ** 2 * smooth(0.0, 0.5, u) : 1;
                return add(add(A.S, mul(ax, t2)), add(mul(N1, r * Math.cos(a) * inward), mul(N2, r * Math.sin(a))));
            };
            const c = (u) => add(A.S, mul(ax, lerp(SLV[0][0], SLV[SLV.length - 1][0], u)));
            const band = (u, v) => { const t2 = lerp(0.094, 0.108, u), a = v * TAU, r = 0.0315; return add(add(A.S, mul(ax, t2)), add(mul(N1, r * Math.cos(a)), mul(N2, r * Math.sin(a)))); };
            const bc = (u) => add(A.S, mul(ax, lerp(0.094, 0.108, u)));
            return { A, ax, N1, N2, f, c, M: mesh(f, 18, 56, c), band, bc, B: mesh(band, 3, 40, bc) };
        });

        // ---------------------------------------------------------------- the collar
        // A round collar in two halves that meet at the front, lying on her shoulders round the
        // whole neck; at the back it is one piece. th from the middle of the back; w across it from
        // the neckline (0) to its outer edge (1). Its width rounds off at the two front corners.
        const NECKR = { a: 0.05, bk: 0.046, fr: 0.047, y: 1.352 };
        const colW = (th) => { const f = Math.abs(Math.atan2(Math.sin(th), Math.cos(th))) / Math.PI, w = lerp(0.03, 0.044, smooth(0.05, 0.45, f)); return w * (f < 0.82 ? 1 : Math.sqrt(Math.max(0, 1 - ((f - 0.82) / 0.18) ** 2))) + 0.001; };
        const collarAt = (u, v, lift = 0.0035) => {
            const th = lerp(-Math.PI + 0.02, Math.PI - 0.02, v), [nx, nz] = secXZ(NECKR.a, NECKR.bk, NECKR.fr, th), rr = Math.hypot(nx, nz), d = [nx / rr, nz / rr];
            const w = colW(th) * u, px = nx + d[0] * w, pz = nz + d[1] * w;
            let y = bodiceTop(px, pz);
            if (u < 0.08) y = Math.max(y, NECKR.y + rise + 0.004 - u * 0.04);
            return [px, y + lift, pz];
        };
        const collar = mesh(collarAt, 8, 120, null, () => [0, 1, 0]);

        // ---------------------------------------------------------------- the neck and the head
        const neckAt = (u, v) => {
            const y = lerp(BUILD.neck.y0, BUILD.neck.y1, u), a = v * TAU, k = smooth(0.3, 1, u);
            const p = [BUILD.neck.rx * Math.sin(a) * (1 + 0.15 * (1 - u)), y, BUILD.neck.z - BUILD.neck.rz * Math.cos(a)];
            return lerp3(up(p), hd(p), k);
        };
        const neck = mesh(neckAt, 10, 32, (u) => lerp3(up([0, lerp(BUILD.neck.y0, BUILD.neck.y1, u), BUILD.neck.z]), hd([0, lerp(BUILD.neck.y0, BUILD.neck.y1, u), BUILD.neck.z]), smooth(0.3, 1, u)));
        const egg = (M, th, v, out = 0) => [M.c[0] + (M.a + out) * Math.cos(v) * Math.sin(th), M.c[1] + (M.b + out) * Math.sin(v), M.c[2] - (M.d + out) * Math.cos(v) * Math.cos(th)];

        // ---------------------------------------------------------------- the hair
        // The long hair is one sheet from the crown down the back to her waist: its columns are
        // strands round the back of the head (a, from her left ear's tuck round the back to her
        // right temple), its rows run down them. Over the head it lies on the hair's shell (with
        // the head's turn and bow); past the nape it falls on its own, behind the shoulders and
        // down the back, out to its widest over the shoulder blades, and parts into seven locks of
        // their own widths and lengths, each narrowing to a point that curls a little its own way.
        // On her left the hair is tucked behind the ear under the clip (the ear shows) and a lock
        // goes forward over the shoulder; on her right it falls over the ear.
        const HS = BUILD.hair, A0 = -1.62, A1 = 1.95;
        const LOCKB = [0, 0.115, 0.25, 0.405, 0.56, 0.705, 0.86, 1];        // where the locks part (v)
        const LOCKL = [0.05, 0.08, 0.098, 0.118, 0.088, 0.104, 0.056];      // each one's point past the notches (m)
        const LOCKC = [-0.009, 0.005, -0.006, 0.002, 0.007, -0.004, 0.01];   // the way its point curls (m, + her right)
        const lockOf = (v) => { let k = 0; while (k < LOCKL.length - 1 && v > LOCKB[k + 1]) k++; return [k, clamp((v - LOCKB[k]) / (LOCKB[k + 1] - LOCKB[k]))]; };
        const notchY = (v) => 1.003 + 0.04 * (2 * v - 1) ** 2;
        const tipY = (v) => { const [k, f] = lockOf(v), d = Math.abs(f - 0.5) * 2; return notchY(v) - LOCKL[k] * (1 - d) ** 1.15; };
        // the draught and the time stop's wind move the hair's lower half (on twos)
        const dr = still ? 0 : (o.draught ?? (view === 'over' || view === 'turn' ? 1 : 0));
        const wind = o.hairWind ?? 0;
        const sway = (u, v) => {
            const kk = smooth(0.34, 1, u) ** 1.15, [lk, lf] = lockOf(v), q = lk + lf, ph = tw * 3.1 + lk * 1.9;
            let dx = 0, dz = 0, dy = 0;
            if (dr) {
                // the cold air falling out of the fridges' doors pushes the ends back towards us and
                // lifts them a little, each lock on its own beat
                dx += dr * 0.0065 * kk * Math.sin(ph) + dr * 0.003 * kk * Math.sin(tw * 5.3 + q * 0.7);
                dz += -dr * 0.016 * kk * (0.55 + 0.45 * Math.sin(ph * 0.7 + 1 + lk));
                dy += dr * 0.004 * kk * kk * (0.5 + 0.5 * Math.sin(ph * 0.9 + lk * 2.3));
            }
            if (wind) {
                // long slow waves down the strands, as under water: the hair spreads and lifts
                const w2 = smooth(0.25, 1, u), ph2 = tw * 1.6 - u * 5.5 + q * 0.45;
                dx += wind * (0.05 * (2 * v - 1) * w2 + 0.022 * w2 * Math.sin(ph2));
                dz += -wind * (0.05 * w2 + 0.025 * w2 * Math.sin(ph2 + 1.2));
                dy += wind * 0.06 * w2 * w2;
            }
            return [dx, dy, dz];
        };
        const UH = 0.3;                                            // the share of the rows over the head
        const LAT0 = -0.3;                                         // where the fall leaves the shell
        // the shell's surface a little uneven where strands part (the outline bumps, never an egg)
        const shellOut = (a, lat) => 0.003 + 0.0035 * Math.max(0, Math.sin(a * 5.2 + 0.7)) * Math.cos(lat) + 0.002 * Math.sin(a * 9 + 2) * Math.cos(lat);
        const tuckK = (a, w) => smooth(-0.95, -1.5, a) * w;     // pulled in behind her left ear
        const sheetAt = (u, v) => {
            const a = lerp(A0, A1, v);
            if (u <= UH) {
                const lat = lerp(Math.PI / 2 - 0.04, LAT0, u / UH), p = egg(HS, a, lat, shellOut(a, lat)), tk = tuckK(a, smooth(0.25, 1, u / UH));
                return hd([p[0] * (1 - 0.14 * tk), p[1], p[2] - 0.016 * tk]);
            }
            const w = (u - UH) / (1 - UH), [k, f] = lockOf(v), vc = lerp(LOCKB[k], LOCKB[k + 1], 0.5);
            // each lock narrows to its point: its columns gather towards its middle
            const ve = lerp(v, vc, 0.3 * smooth(0.74, 1, w) ** 1.6), ae = lerp(A0, A1, ve), s = Math.sin(ae);
            const top = egg(HS, ae, LAT0, shellOut(ae, LAT0)), y1 = tipY(v), y = lerp(top[1], y1, w);
            // across: out to its widest over the shoulder blades, a little in again at the waist
            const half = tab([[0.95, 0.13], [1.1, 0.136], [1.24, 0.134], [1.32, 0.127], [1.4, 0.119], [1.46, 0.113]], y);
            const sx = s * Math.abs(s) ** -0.2 * (ae < 0 ? 0.94 : 1);
            const x2 = lerp(top[0] * (1 - 0.14 * tuckK(ae, 1)), sx * half, smooth(0, 0.42, w)) + LOCKC[k] * smooth(0.62, 1, w) ** 2;
            // depth: off the back of the head, then lying on the shoulder blades
            const back = tab([[0.95, -0.106], [1.1, -0.104], [1.2, -0.102], [1.28, -0.099], [1.36, -0.098], [1.46, -0.105]], y);
            const sideZ = smooth(0.75, 1, Math.abs(s));
            const z2 = lerp(top[2] - 0.016 * tuckK(ae, 1), back + 0.055 * sideZ, smooth(0, 0.45, w));
            const top2 = hd(top), kd = 1 - smooth(0, 0.32, w), sw = sway(u, v);
            return [x2 + (top2[0] - top[0]) * kd + sw[0], up([0, y, 0], 1)[1] + (top2[1] - top[1]) * kd + sw[1], z2 + (top2[2] - top[2]) * kd + sw[2]];
        };
        const sheetSide = (u, v) => { const a = lerp(A0, A1, v); return hdDir([Math.sin(a), u < UH ? 0.7 : 0, -Math.cos(a) - 0.25]); };
        const sheet = mesh(sheetAt, 58, 112, null, sheetSide);
        // the cap over the crown and the forehead (under the sheet from behind; from in front it is
        // the fringe's root)
        // (its lower edge is the hairline: the fringe's points over the brows, longer strands down
        // the temples, straight round the back where the sheet covers it)
        const hairline = (a) => { const fr = smooth(1.75, 2.3, Math.abs(a)), q = (Math.abs(a) * 9.5) % 1, tooth = (1 - Math.abs(q - 0.5) * 2) ** 1.5; return -0.3 + fr * (0.18 - 0.2 * tooth) - 0.22 * smooth(2.1, 1.75, Math.abs(a)) * smooth(1.45, 1.75, Math.abs(a)) * (0.5 + tooth); };
        const cap = mesh((u, v) => { const a = lerp(-Math.PI, Math.PI, v), lat = lerp(Math.PI / 2 - 0.01, hairline(a), u); return hd(egg(HS, a, lat, shellOut(a, lat) - 0.001)); }, 12, 120, () => hd(HS.c));
        // the tuft at the crown: one strand that stands up from above her left eye and curls back
        // (her close-up's TUFTS), as a flat ribbon
        const tuft = (() => {
            const r = egg(HS, -2.75, 1.18, 0.002);
            const C = [r, add(r, [0.002, 0.016, -0.004]), add(r, [0.004, 0.028, -0.016]), add(r, [0.006, 0.031, -0.031])].map(hd);
            return { C, w: [0.0075, 0.0068, 0.0045, 0] };
        })();
        // her left ear, the hair tucked behind it (a shallow shell, its rim out from the head)
        const EARC = [-0.071, 1.413, 0.002];
        const ear = mesh((u, v) => {
            const a = v * TAU, r = 1 - 0.25 * u;
            return hd([EARC[0] - 0.006 - 0.005 * u - 0.002 * Math.cos(a), EARC[1] + 0.024 * r * Math.sin(a) + 0.003, EARC[2] - 0.004 + 0.012 * r * Math.cos(a)]);
        }, 3, 24, null, () => hdDir([-1, 0, -0.2]));
        // the clip above it: a little white cloud lying on the hair
        const clipC = egg(HS, -1.6, 0.16, 0.004), clipN = unit([-1, 0.12, 0.02]), clipT = unit(cross([0, 1, 0], clipN)), clipU = cross(clipN, clipT);
        const CLIPS = [[-14, 0], [-12, -6], [-6, -9], [-1, -5], [5, -8], [12, -4], [13, 2], [7, 5], [-1, 6], [-8, 5], [-13, 3]];
        const clipPts = CLIPS.map(([a2, b2]) => hd(add(clipC, add(mul(clipT, -a2 * 0.001), mul(clipU, -b2 * 0.001)))));
        // the lock that comes from in front of her left ear and falls forward over the shoulder;
        // o.lockOff 0…1 slides it back off the shoulder
        const lockOff = clamp(o.lockOff ?? 0);
        const lockCtl = [
            hd(egg(HS, -1.42, -0.12, 0.004)), hd([-0.098, 1.37, -0.004]),
            lerp3([-0.1, 1.335 + rise, 0.045], [-0.112, 1.335 + rise, -0.055], lockOff),
            lerp3([-0.09, 1.235, 0.096], [-0.122, 1.225, -0.094], lockOff),
            lerp3([-0.083, 1.12, 0.1], [-0.118, 1.11, -0.104], lockOff),
        ];
        const lockAt = (u, v) => {
            const c = crow(lockCtl, u), T = unit(sub(crow(lockCtl, Math.min(1, u + 0.01)), crow(lockCtl, Math.max(0, u - 0.01))));
            const out = unit(sub([c[0], c[1], c[2]], [0, c[1], 0])), B = unit(cross(T, out)), N = unit(cross(B, T)), a = v * TAU;
            const wd = 0.019 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.92)) ** 0.6, th = 0.007 * (1 - u * 0.6);
            return add(c, add(mul(B, wd * Math.cos(a)), mul(N, th * Math.sin(a))));
        };
        const lockM = mesh(lockAt, 20, 16, (u) => crow(lockCtl, u));

        // ---------------------------------------------------------------- her face, from behind and the side
        // Only what shows past the hair when she turns her head from us: the cheek and the jaw
        // round to a small chin (the close-up's wide round face: 136 mm across, the chin 72 under
        // the eye line), flat skin; the outer end of her left eye's upper lash past the cheek.
        const FACE = { c: [0, 1.428, 0.014], a: 0.066, b: 0.07, d: 0.068 };
        const faceM = mesh((u, v) => {
            const a = lerp(-Math.PI * 0.95, Math.PI * 0.95, v) + Math.PI, lat = lerp(0.35, -Math.PI / 2 + 0.05, u);
            const p = egg(FACE, a, lat, 0);
            // the jaw narrows to the chin under the cheeks
            const k = smooth(-0.3, -1.4, lat);
            return hd([p[0] * (1 - 0.3 * k * k), p[1], p[2] + 0.006 * k]);
        }, 16, 40, () => hd(FACE.c));
        const LASH = [[-0.05, 1.44, 0.061], [-0.06, 1.446, 0.05], [-0.07, 1.452, 0.04]];
        // the box of biscuits she reads: its back to her, its printed front away
        const BX = Q.box, bxR = (p) => { const c2 = Math.cos(BX.tilt), s2 = Math.sin(BX.tilt); return [p[0], p[1] * c2 - p[2] * s2, p[1] * s2 + p[2] * c2]; };
        const bxP = (ax, ay, az) => up(add(BX.c, bxR([ax * BX.w / 2, ay * BX.h / 2, az * BX.d / 2])), 0.5);

        // ---------------------------------------------------------------- order and paint
        const sk = (k = 0.3) => lit('skin', k), skSh = lit('skinShade', 0);
        const D = { base: lit('dress', 0.2), sh: lit('dressShade', 0), in: lit('dressIn', -0.3) };
        const H = { base: lit('hair', 0.1), dark: lit('hairDark', 0), light: lit('hairLight', 0.4), strand: lit('strand', 0), in: lit('hairIn', -0.4) };

        // a calf and its foot in the sandal (from behind: the heel, the strap up it, the ankle strap)
        const drawLeg = (l, ft) => {
            const SM = soleMesh(ft), FM = footMesh(ft);
            const SU = cells(SM, (j, i) => SM.cf[j][i]);
            solid([SU], lit('sole', 0.3));
            paint(lightK(SM, 0.25), lit('soleShade', 0), SU);
            // the sole's edge: its lower half a tan line
            const FU = cells(FM, (j, i) => FM.cf[j][i]), LU = cells(l.M, (j, i) => l.M.cf[j][i]);
            solid([FU, LU], sk());
            paint(lightK(FM, 0.15), skSh, FU);
            paint(lightK(l.M, 0.12), skSh, LU);
            // the skirt's hem casts its shadow on the top of the calf, its edge following the folds
            const hemY = SKIRT[SKIRT.length - 1][0];
            paint(field(l.M, (j, i) => { const q = l.M.p[j][i]; return hemY - 0.04 - 0.008 * Math.sin(Math.atan2(q[0], q[2]) * NF) - q[1]; }), skSh, LU);
            // the straps: round the ankle, up the back of the heel, two across the foot
            const strapRing = (y, r0, w, lean = 0) => (u, v) => {
                const a = v * TAU, yy = y + lerp(-w / 2, w / 2, u) + lean * Math.cos(a), [hw] = calfAt(yy);
                const ax = lerp3([l.sd * BUILD.ankle[0], 0, BUILD.ankle[2]], [l.sd * BUILD.hip, 0, 0], clamp(yy / 0.6));
                const s = Math.sin(a), c = Math.cos(a);
                return [ax[0] + (r0 + hw) * s, yy, ax[2] - (r0 + hw + (c > 0 ? 0.003 : 0)) * c];
            };
            const strap = (f, seed, nu = 2, nv = 40) => {
                const M = mesh(f, nu, nv, (u) => l.c(1).map((q, k) => (k === 1 ? f(u, 0)[1] : q)));
                const U = cells(M, (j, i) => M.cf[j][i]);
                solid([U], lit('sandal', 0.4), 2 * LW * 0.8);
                paint(lightK(M, 0.2), lit('sandalShade', 0), U);
                return M;
            };
            strap(strapRing(0.066, 0.004, 0.01, -0.004), 'ank');
            // up the back of the heel from the sole to the ankle strap
            const hs = mesh((u, v) => { const yy = lerp(SOLE.h, 0.062, u), b = lerp(-0.004, 0.0, u) - 0.001; const p = ft.F(lerp(-0.0055, 0.0055, v), yy, b - 0.002 - 0.006 * Math.sin(u * Math.PI)); return p; }, 4, 3, null, () => sub(ft.F(0, 0, -1), ft.F(0, 0, 0)));
            const HU = cells(hs, (j, i) => hs.cf[j][i]);
            if (fromBehind) { solid([HU], lit('sandal', 0.4), 2 * LW * 0.8); paint(lightK(hs, 0.2), lit('sandalShade', 0), HU); }
            // two straps across the foot, and the toes past them
            for (const b0 of [0.128, 0.168]) {
                const fs = footF(ft, 0.0028), M = mesh((u, v) => fs(lerp(b0, b0 + 0.012, u) / 0.23, (((lerp(-0.27, 0.27, v)) % 1) + 1) % 1), 2, 16, null, (u, v) => { const th = lerp(-0.27, 0.27, v) * TAU; return sub(ft.F(Math.sin(th), Math.cos(th) + 0.3, 0), ft.F(0, 0, 0)); });
                if (!M.cf.some((r) => r.some(Boolean))) continue;
                const U = cells(M, (j, i) => M.cf[j][i]);
                solid([U], lit('sandal', 0.4), 2 * LW * 0.8);
                paint(lightK(M, 0.2), lit('sandalShade', 0), U);
            }
            if (!fromBehind) for (const [k, dv] of [[0, -0.07], [1, -0.02], [2, 0.03]]) for (const r of onLine(footF(ft), footSide(ft), [[0.9, (dv * ft.sd + 1) % 1], [0.985, (dv * ft.sd * 1.1 + 1) % 1]], 0.05, 3)) line(r, 'toe' + ft.sd + k, 0.55, INK, [0.2, 0.4]);
        };

        const drawSkirt = () => {
            const U = cells(skirt, (j, i) => skirt.cf[j][i]);
            // the inside of the far hem, where we see into it from above
            const IU = cells(skirt, (j, i) => !skirt.cf[j][i] && j > skirt.nu - 4);
            solid([U, IU], D.in);
            paint(U, D.base);
            paint(lightK(skirt, 0.05), D.sh, U);
            // the fold lines: from the hem up each fold's inner line a way, of their own lengths
            for (let k = 0; k < NF; k++) {
                const len2 = 0.3 + 0.32 * (0.5 + 0.5 * jit(k, 5)), uv = [];
                for (let q = 0; q <= 8; q++) { const u = lerp(1, 1 - len2, q / 8); uv.push([u, (((troughAt(k, u) / TAU) % 1) + 1) % 1]); }
                for (const r of onLine(skirtAt, (u) => [0, crow(SKIRT, u)[0], 0], uv, 0.05, 3)) line(r, 'sf' + k, 0.8, INK, [0.05, 0.7]);
            }
            // the placket of the bodice's buttons, on down the front of the skirt (the close-up's two lines)
            if (!fromBehind) for (const dv of [-0.011, 0.011]) for (const r of onLine(skirtAt, (u) => [0, crow(SKIRT, u)[0], 0], [[0.012, 0.5 + dv], [0.5, 0.5 + dv * 1.1], [0.98, 0.5 + dv * 1.2]], 0.05, 8)) line(r, 'pk' + dv, 0.7, INK, [0.02, 0.1]);
            // the waist seam round her
            for (const r of onLine(skirtAt, () => [0, 1, 0], Array.from({ length: 33 }, (_, i) => [0.012, i / 32]), 0.02)) line(r, 'ws', 0.9, INK, [0.05, 0.05]);
        };

        const drawArm = (A) => {
            const U = cells(A.M, (j, i) => A.M.cf[j][i]);
            solid([U], sk());
            paint(lightK(A.M, 0.12), skSh, U);
            // the sleeve's white band casts its shadow on the arm under it
            paint(field(A.M, (j) => lerp(0.12, 1, j / A.M.nu) - 0.255), skSh, U);
        };

        const drawBodice = () => {
            const BU = cells(bodice, (j, i) => bodice.cf[j][i]);
            const SUs = sleeves.map((S) => cells(S.M, (j, i) => S.M.cf[j][i]));
            outer([BU], [BU, ...SUs]);
            paint(BU, D.base);
            paint(lightK(bodice, 0.08), D.sh, BU);
            return { BU, SUs };
        };
        const drawSleeve = (S, SU, BU) => {
            outer([SU], [SU, BU]);
            paint(SU, D.base);
            paint(lightK(S.M, 0.1), D.sh, SU);
            // the gathers' lines: short ones from the armhole seam and up from the band
            for (let k = 0; k < 14; k++) {
                const v = (k + 0.5) / 14, l1 = 0.18 + 0.12 * (0.5 + 0.5 * jit(k, 7)), l2 = 0.16 + 0.1 * (0.5 + 0.5 * jit(k, 9));
                for (const r of onLine(S.f, S.c, [[0.08, v], [0.08 + l1, v + 0.004]], 0.08)) line(r, 'sg' + S.A.i + k, 0.7, INK, [0.1, 0.6]);
                for (const r of onLine(S.f, S.c, [[1, v + 0.018], [1 - l2, v + 0.014]], 0.08)) line(r, 'sb' + S.A.i + k, 0.7, INK, [0.1, 0.6]);
            }
            // the band
            const BBU = cells(S.B, (j, i) => S.B.cf[j][i]);
            solid([BBU], lit('collar', 0.4), 2 * LW * 0.85);
            paint(lightK(S.B, 0.15), lit('collarShade', 0), BBU);
        };

        const drawCollar = () => {
            const U = cells(collar, (j, i) => collar.cf[j][i]);
            solid([U], lit('collar', 0.4), 2 * LW * 0.9);
            paint(lightK(collar, 0.3), lit('collarShade', 0), U);
            // its stitching, a little in from the outer edge
            for (const r of onLine(collarAt, (u, v) => [0, 1, 0], Array.from({ length: 61 }, (_, i) => [0.78, i / 60]), 0.0, 1)) line(r, 'cs', 0.6, lit('collarShade', -0.2), [0.05, 0.05], 0.5);
        };

        const drawNeck = () => {
            const U = cells(neck, (j, i) => neck.cf[j][i]);
            solid([U], sk());
            paint(lightK(neck, 0.2), skSh, U);
        };

        // the hair: the sheet (its back), then over it the clefts between its locks, the head's
        // shadow on the fall, the light across the back of the head, the strands
        const ribbon = (C, wd, seed, fill, sh) => {
            // a flat strand in the line's weight: its middle line through C (world points), its
            // half widths wd, to a point
            const S = C.map((p) => X(p)), L2 = [], R2 = [];
            for (let i = 0; i < S.length; i++) {
                const a2 = S[Math.max(0, i - 1)], b2 = S[Math.min(S.length - 1, i + 1)], dx = b2[0] - a2[0], dy = b2[1] - a2[1], l = Math.hypot(dx, dy) || 1, k2 = wd[i] * pj(C[i])[2];
                L2.push([S[i][0] - (dy / l) * k2, S[i][1] + (dx / l) * k2]); R2.push([S[i][0] + (dy / l) * k2, S[i][1] - (dx / l) * k2]);
            }
            const shape = [...L2.map((q, i) => (i === 0 ? [q[0], q[1], 1] : q)), ...R2.reverse().map((q, i) => (i === 0 ? [q[0], q[1], 1] : i === R2.length - 1 ? [q[0], q[1], 1] : q))];
            Cel.piece(g, { shape, fill, seed, line: { w: FW * 1.1, color: INK }, shade: sh ? [[sh(L2, R2), H.dark]] : undefined });
        };
        const drawTuft = () => ribbon(tuft.C, tuft.w, 'tuft', H.base, (L2) => [...L2.slice(1), ...L2.slice(1).reverse().map((q, i, arr) => q)]);
        const drawEar = () => {
            const U = cells(ear, (j, i) => ear.cf[j][i]);
            // only where it is seen from its side: edge-on behind the cheek it reads as a stray line
            if (dot(hdDir([-1, 0, -0.2]), unit(sub(eye, hd(EARC)))) < 0.35) return;
            solid([U], sk(), 2 * FW * 1.2);
            // the rim's inner line (the close-up's two lines in the ear)
            const rim = (a2) => hd([EARC[0] - 0.012, EARC[1] + 0.017 * Math.sin(a2) + 0.003, EARC[2] - 0.004 + 0.0085 * Math.cos(a2)]);
            const pts = []; for (let q = 0; q <= 10; q++) pts.push(X(rim(lerp(0.5, 2.6, q / 10))));
            if (dot(hdDir([-1, 0, -0.2]), unit(sub(eye, hd(EARC)))) > 0.55) line(pts, 'ear', 0.8, INK, [0.3, 0.4]);
        };
        const drawClip = () => {
            const n = hdDir(clipN), c0 = hd(clipC);
            if (dot(n, unit(sub(eye, c0))) < 0.25) return;   // edge-on it would read as a dark bar
            Cel.piece(g, { shape: clipPts.map((p) => X(p)), fill: lit('clip', 0.4), seed: 'clip', line: { w: FW, color: INK }, shade: [[clipPts.slice(5, 11).map((p) => X(p)).concat([X(clipPts[0])]), lit('clipShade', 0)]] });
        };
        const drawLock = () => {
            const U = cells(lockM, (j, i) => lockM.cf[j][i]);
            solid([U], H.base, 2 * FW * 1.1);
            paint(lightK(lockM, 0.3), H.dark, U);
            for (const r of onLine(lockAt, (u) => crow(lockCtl, u), [[0.08, 0.02], [0.85, 0.06]], 0.05, 10)) line(r, 'lk', 0.75, H.strand, [0.3, 0.6]);
        };
        const drawFace = () => {
            const U = cells(faceM, (j, i) => faceM.cf[j][i]);
            if (!faceM.cf.some((r) => r.some(Boolean))) return;
            solid([U], lit('skin', 0.3));
            // the lashes' end, where the eye has turned just past the cheek's edge
            const L0 = hd(LASH[0]), n0 = unit(sub(L0, hd(FACE.c))), fc = dot(n0, unit(sub(eye, L0)));
            if (o.lash && fc > -0.12 && fc < 0.12) {
                // the upper lash's outer end, a dark point out past the cheek's line, and one flick
                const P2 = LASH.map((q) => X(hd(q))), dx = P2[2][0] - P2[0][0], dy = P2[2][1] - P2[0][1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, wd = 0.004 * pj(LASH[0])[2];
                Cel.piece(g, { shape: [[P2[0][0] + nx * wd, P2[0][1] + ny * wd, 1], [P2[1][0] + nx * wd * 0.6, P2[1][1] + ny * wd * 0.6], [P2[2][0], P2[2][1], 1], [P2[1][0] - nx * wd * 0.3, P2[1][1] - ny * wd * 0.3], [P2[0][0] - nx * wd, P2[0][1] - ny * wd, 1]], fill: INK, seed: 'lash', line: { w: FW * 0.6 } });
            }
        };
        const drawBox = () => {
            const F6 = [
                [[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], 'box'], [[0, 0, -1], [[-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]], 'box'],
                [[1, 0, 0], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], 'boxShade'], [[-1, 0, 0], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], 'boxShade'],
                [[0, 1, 0], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]], 'boxShade'], [[0, -1, 0], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], 'boxShade'],
            ];
            for (const [n, q, col] of F6) {
                const nw = bxR(n), c0 = bxP(n[0], n[1], n[2]);
                if (dot(nw, sub(eye, c0)) <= 0) continue;
                const pts = q.map((r) => X(bxP(...r)));
                Cel.piece(g, { shape: pts.map((p2) => [p2[0], p2[1], 1]), fill: lit(col, 0.3), seed: 'bx' + n.join(''), line: { w: FW, color: INK } });
                if (n[2] === 1) Cel.fill(g, [[-1, 0.5, 1], [1, 0.5, 1], [1, 1, 1], [-1, 1, 1]].map((r) => { const p2 = X(bxP(...r)); return [p2[0], p2[1], 1]; }), lit('boxBand', 0.3));
            }
        };
        const drawSheet = () => {
            const front = (j, i) => sheet.cf[j][i], backF = (j, i) => !sheet.cf[j][i];
            const U = cells(sheet, front), UB = cells(sheet, backF);
            const capU = cells(cap, (j, i) => cap.cf[j][i]);
            solid([U, UB, capU], H.base);
            paint(UB, H.in);
            paint(capU, H.base);
            // the one shade: where the hair turns from the light, and the clefts between the locks
            // (on the side of each cleft away from the light)
            // (lit by the form's broad normal, the shell's and then the fall's, so small kinks in
            // the sheet leave no stray patches)
            const nS = (u, v) => {
                const a2 = lerp(A0, A1, v), lat = u <= UH ? lerp(Math.PI / 2 - 0.04, LAT0, u / UH) : LAT0, w = u <= UH ? 0 : (u - UH) / (1 - UH);
                return unit(lerp3(hdDir([Math.sin(a2) * Math.cos(lat), Math.sin(lat), -Math.cos(a2) * Math.cos(lat)]), [Math.sin(a2), 0, -Math.cos(a2)], smooth(0, 0.3, w)));
            };
            paint(field(sheet, (j, i) => dot(nS(j / sheet.nu, i / sheet.nv), Lo) - 0.3, front), H.dark, U);
            // each cleft's shade: a wedge on the side of the lock beside it, widening to the ends
            const CL = [0.34, 0.5, 0.3, 0.44, 0.36, 0.28];   // how far up from its notch each cleft runs
            paint(field(sheet, (j, i) => { const u = j / sheet.nu, [k, f] = lockOf(i / sheet.nv); return k === 0 ? 1 : f - 0.22 * smooth(1 - CL[k - 1], 1, u) ** 1.2 + 0.006; }, front), H.dark, U);
            paint(lightK(cap, 0.3), H.dark, capU);
            // the light: streaks across the back of the head, along the strands, each with a thin
            // companion under it (the close-up's LIGHTS)
            const LT = [[0.2, 0.08, 0.06], [0.31, 0.1, 0.075], [0.43, 0.09, 0.07], [0.55, 0.11, 0.08], [0.67, 0.085, 0.065], [0.79, 0.07, 0.05]];
            LT.forEach(([v, u0, l], i) => {
                for (const r of onLine(sheetAt, sheetSide, [[u0, v], [u0 + l, v + 0.006]], 0.12, 5)) Cel.line(g, r, { w: LW * 1.9, color: H.light, seed: 'hl' + i, taper: [0.45, 0.45], tip: 0.1 });
                for (const r of onLine(sheetAt, sheetSide, [[u0 + l * 0.75, v - 0.012], [u0 + l * 1.25, v - 0.01]], 0.12, 4)) Cel.line(g, r, { w: LW * 0.8, color: H.light, seed: 'hm' + i, taper: [0.5, 0.5], tip: 0.1 });
            });
            // the clefts: from each notch up between the locks
            for (let k = 1; k < LOCKB.length - 1; k++) {
                const v = LOCKB[k], uv = [];
                for (let q = 0; q <= 10; q++) uv.push([lerp(1, 1 - CL[k - 1], q / 10), v + 0.002 * q / 10]);
                for (const r of onLine(sheetAt, sheetSide, uv, 0.04, 2)) line(r, 'cl' + k, 0.85, INK, [0.7, 0.04], 0.1);
            }
            // strands: thin lines from the crown down the back, each its own length
            const STR = [[0.06, 0.05, 0.42], [0.17, 0.12, 0.7], [0.29, 0.04, 0.55], [0.335, 0.2, 0.86], [0.47, 0.03, 0.62], [0.505, 0.24, 0.9], [0.63, 0.06, 0.5], [0.655, 0.22, 0.8], [0.77, 0.1, 0.66], [0.93, 0.08, 0.58]];
            // a big picture of her (the turn) gets more of them, as the close-up has
            if (sc > 900) for (let k = 0; k < 22; k++) STR.push([((k * 0.381 + 0.05) % 0.96) + 0.02, 0.03 + 0.18 * (0.5 + 0.5 * jit(k, 11)), 0.35 + 0.5 * (0.5 + 0.5 * jit(k, 13))]);
            STR.forEach(([v, u0, u1], i) => {
                const uv = []; for (let q = 0; q <= 12; q++) uv.push([lerp(u0, u1, q / 12), v + 0.01 * Math.sin(q / 12 * 3 + i)]);
                for (const r of onLine(sheetAt, sheetSide, uv, 0.06, 2)) line(r, 'hs' + i, 0.7, H.strand, [0.35, 0.55], 0.12);
            });
        };

        // ---------------------------------------------------------------- 'aisle': her close-up on her
        const drawClose = () => {
            const lg = legs.map((l, i) => [l, feet[i]]).sort((a, b) => (len(sub(eye, a[0].c(0.5))) < len(sub(eye, b[0].c(0.5))) ? 1 : -1));
            for (const [l, ft] of lg) drawLeg(l, ft);
            // the close-up's units on her: s px a millimetre at her head; its origin on her eye line,
            // its torso's middle over the middle of her waist
            const s = pj([0, BUILD.eyeY, 0])[2] / 1000, W0 = X([0, 1.0, 0]), E0 = X([0, BUILD.eyeY, 0]);
            const ox = W0[0] - CU.waist * s, oy = E0[1], m0 = g.getTransform();
            const st = { open: 1, look: [-3, -1], hold: 'box', lightT: t, ...(o.face ?? {}) };
            if (wind) { const ph = tw * 1.1; st.hair = { amt: wind * (20 + 11 * Math.sin(ph)), phase: ph * 1.6 }; }
            const a = st.hair ? Math.min(1.15, Math.abs(st.hair.amt) / 60) : 0;
            const B2H = (q) => [CU.BODY.x + CU.BODY.s * q[0], CU.BODY.y + CU.BODY.s * q[1]];
            // a polygon pushed out by e (its line's outer half stays inside)
            const grow = (P2, e) => P2.map((q, i) => {
                const pa = P2[(i - 1 + P2.length) % P2.length], pb = P2[(i + 1) % P2.length];
                let ar = 0; for (let k = 0; k < P2.length; k++) { const A2 = P2[k], B3 = P2[(k + 1) % P2.length]; ar += A2[0] * B3[1] - B3[0] * A2[1]; }
                const sgn = ar > 0 ? 1 : -1, n1 = [q[1] - pa[1], pa[0] - q[0]], n2 = [pb[1] - q[1], q[0] - pb[0]], l1 = Math.hypot(...n1) || 1, l2 = Math.hypot(...n2) || 1;
                const nx = n1[0] / l1 + n2[0] / l2, ny = n1[1] / l1 + n2[1] / l2, ln = Math.hypot(nx, ny) || 1;
                return [q[0] - (sgn * e * nx) / ln, q[1] - (sgn * e * ny) / ln];
            });
            const poly = (P2) => pathOf(P2);   // wound as the rect is, so a union stays a union under 'nonzero'
            const forearm = Hands.carry(Hands.EDGE_HOLD, CU.HOLD)(Hands.EDGE_HOLD.fills[0]).map((q) => [q[0], q[1]]);
            const nearArm = [CU.ARM_NEAR_HOLD, forearm].map((P2) => grow(P2.map(B2H), 1.8 / s));
            const inC = (fn) => { g.save(); g.translate(ox, oy); g.scale(s, s); fn(); g.restore(); };
            // under it: the ends of her long hair below its edge, and her far arm down behind the skirt
            inC(() => { hairEnds(a, st.hair); farArm(); });
            // the close-up above the cut, its torso (the skirt goes over it) and its near arm
            g.save(); g.translate(ox, oy); g.scale(s, s);
            const keep = new Path2D(); keep.rect(-600, -600, 1200, 600 + CU.cut);
            keep.addPath(poly(CU.TORSO.map(B2H))); nearArm.forEach((P2) => keep.addPath(poly(P2)));
            g.clip(keep, 'nonzero'); g.setTransform(m0);
            Akane.close(g, ox, oy, s, st);
            g.restore();
            drawSkirt();
            // her near elbow and forearm come in front of the skirt's top
            g.save(); g.translate(ox, oy); g.scale(s, s);
            const arm2 = new Path2D(); nearArm.forEach((P2) => arm2.addPath(poly(P2)));
            g.clip(arm2, 'nonzero'); g.setTransform(m0);
            Akane.close(g, ox, oy, s, st);
            g.restore();
            // the close-up's frame cuts her near arm at the elbow (its upper arm and the forearm that
            // comes with the hand both end in straight edges there): round the elbow off
            inC(() => {
                const cap = [[162, 436], [171, 445], [173, 470], [174, 492], [168, 505], [152, 511], [136, 508], [126, 501], [125, 488], [140, 470], [155, 452]].map(B2H);
                Cel.fill(g, cap.map((q) => [q[0], q[1], 1]), HEX.skin);
                Cel.line(g, cap.slice(1, 8), { w: Cel.LINE, seed: 'elb', taper: [0.05, 0.05] });
            });
        };
        // The ends of the long hair, in the close-up's units: its sides go on from the close-up's
        // (x −117.5 and 133.5 at its cut, pushed screen-right by a gust as its BACK_GUST is), then
        // part into six locks of their own lengths; the middle is in the shade, as its BACK_SHADE.
        const hairEnds = (a, hair) => {
            const ph = hair?.phase ?? 0, xf = (y) => -117.6 + a * 60 + (y - 400) * -0.02, xn = (y) => 133.5 + a * lerp(70, 106, clamp((y - 350) / 80)) + (y - 400) * 0.02;
            const TIP = [[0, 446, 0], [0.17, 470, 0.5], [0.34, 440, 0], [0.5, 494, 0.5], [0.66, 444, 0], [0.82, 482, 0.5], [1, 452, 0]];
            const at = (f, y) => lerp(xf(y), xn(y), f);
            const pts = [[xf(360), 360, 1], [xf(400), 400]];
            for (let k = 0; k < TIP.length; k++) {
                const [f, y] = TIP[k], ys = y + (k % 2 ? 0 : 0), dx = a * 26 * ((y - 425) / 70) * (1 + 0.3 * Math.sin(ph - k));
                pts.push([at(f, ys) + dx + (k % 2 ? 4 * Math.sin(k * 1.7) : 0), ys - Math.abs(a) * 6 * ((y - 425) / 70), 1]);
                if (k < TIP.length - 1) { const fm = (f + TIP[k + 1][0]) / 2, ym = (y + TIP[k + 1][1]) / 2 - 10; pts.push([at(fm, ym) + a * 14, ym]); }
            }
            pts.push([xn(400), 400], [xn(360), 360, 1]);
            const sh = [[at(0.1, 360) + 22, 360], [at(0.12, 440) + 24, 440], [at(0.5, 500), 500], [at(0.9, 440) - 20, 440], [at(0.88, 360) - 18, 360]];
            Cel.piece(g, { shape: pts, fill: HEX.hair, seed: 'he', shade: [[sh, HEX.hairDark]], line: { w: Cel.LINE } });
            Cel.line(g, [[xn(380) - 8, 380], [xn(420) - 10 + a * 8, 420], [at(0.86, 452) + a * 16, 452]], { w: Cel.FINE, color: HEX.strand, seed: 'he1', taper: [0.3, 0.5], tip: 0.15 });
            Cel.line(g, [[xf(380) + 7, 380], [xf(430) + 8, 430]], { w: Cel.FINE, color: HEX.strand, seed: 'he2', taper: [0.3, 0.5], tip: 0.15 });
        };
        // the rest of her far (right) arm, hanging, from where the close-up cuts it to behind the skirt
        const farArm = () => {
            const wf = (bx) => (bx < -70 ? -70 + (bx + 70) * 1.35 : bx);
            const outer = [[-100, 340], [-99, 400], [-95, 470], [-93, 600], [-92, 660]].map(([bx, by]) => [wf(bx), by]);
            const inner = [[-73, 340], [-73, 400], [-71, 470], [-69, 600], [-70, 660]].map(([bx, by]) => [wf(bx), by]);
            const B2H = (q) => [CU.BODY.x + CU.BODY.s * q[0], CU.BODY.y + CU.BODY.s * q[1]];
            const shape = [...outer.map(B2H).map((q, i) => (i === 0 ? [q[0], q[1], 1] : q)), [B2H([-86, 676])[0], B2H([-86, 676])[1]], ...inner.reverse().map(B2H).map((q, i, arr) => (i === arr.length - 1 ? [q[0], q[1], 1] : q))];
            Cel.piece(g, { shape, fill: HEX.skin, seed: 'fa', line: { w: Cel.LINE } });
        };

        // ---------------------------------------------------------------- the picture, back to front
        if (view === 'aisle' && !o.figure) { drawClose(); return { psi, h: sc * BUILD.H }; }
        if (fromBehind) {
            drawBox();
            for (const A of arms) drawArm(A);
            const lg = legs.map((l, i) => [l, feet[i]]).sort((a, b) => len(sub(eye, a[0].c(0.5))) < len(sub(eye, b[0].c(0.5))) ? 1 : -1);
            for (const [l, ft] of lg) drawLeg(l, ft);
            drawSkirt();
            drawLock();
            const { BU, SUs } = drawBodice();
            sleeves.forEach((S, i) => drawSleeve(S, SUs[i], BU));
            drawCollar();
            drawNeck();
            drawFace();
            drawTuft();
            drawEar();
            drawSheet();
            drawClip();
        } else {
            drawSheet();
            const lg = legs.map((l, i) => [l, feet[i]]);
            for (const [l, ft] of lg) drawLeg(l, ft);
            drawSkirt();
            const { BU, SUs } = drawBodice();
            sleeves.forEach((S, i) => drawSleeve(S, SUs[i], BU));
            drawCollar();
            drawNeck();
            for (const A of arms) drawArm(A);
            drawEar();
            drawClip();
            drawLock();
            drawTuft();
        }
        return { psi, h: sc * BUILD.H };
    }


    // ================================================================== 'stop': her whole figure, drawn for its size
    // Time has stopped and she faces him (bars 70–72, the view 'stop'): about 350 px tall, so she
    // is one drawing of her own at that size, not the close-up made small (the line keeps its one
    // weight at every size, so a small close-up reads heavy and its details pile up). Authored
    // point by point in the close-up's units (about a millimetre; the origin on the eye line at
    // the near eye's inner corner, y down), on its construction (W = 50: the eye 1.16 W tall, the
    // nose 0.7 W, the mouth 1.05 W, the chin 1.45 W under the eye line, the hair 3 W above it),
    // and on her build (BUILD: shoulders at 1.29 m, the waist seam at 1.0, the hem at 0.475, the
    // ankles at 0.07). The camera sees her from about 11° to her left, so the face's middle (the
    // nose, the mouth, the chin) sits a little to screen-left of the skull's and the body's.
    // At this size: fewer strands (three between the eyes, two at each temple, four flow lines),
    // one lash flick, no crease, no stitching; the eyes keep their two lights and the iris's ring.
    const SX = -1;                       // the body's middle (her spine) on screen
    const fx = (x) => -16 - (x + 16) * 0.92;   // the far eye: the near one mirrored about the face's middle, a little narrower
    const farOf = (spec) => spec.map((p) => [fx(p[0]), p[1], p[2]]);
    const SE = Akane.EYE_NEAR, SEF = {
        upper: farOf(SE.upper), lower: farOf(SE.lower), brow: farOf(SE.brow), lowerLine: farOf(SE.lowerLine),
        iris: { ...SE.iris, x: fx(SE.iris.x), rx: SE.iris.rx * 0.92 }, flicks: SE.flicks.map(farOf),
    };
    const STOP = {
        // the long hair behind her: past the face on both sides, down behind the shoulders and
        // beside the arms, its ends in points at the small of her back
        back: [[-10, -152], [30, -148], [66, -132], [92, -106], [108, -70], [114, -30], [116, 10], [114, 50], [118, 90], [124, 140], [128, 200], [131, 270], [131, 340], [129, 400],
            [126, 452], [122, 508, 1], [110, 472], [100, 524, 1], [88, 478], [72, 512, 1], [58, 470], [-20, 462], [-80, 470], [-94, 516, 1], [-106, 476], [-119, 527, 1], [-130, 480],
            [-142, 510, 1], [-145, 452], [-147, 400], [-148, 340], [-147, 270], [-144, 200], [-139, 140], [-133, 90], [-129, 50], [-130, 10], [-128, -30], [-120, -72], [-100, -110], [-70, -136], [-40, -149]],
        backShade: [[-104, 44], [-108, 120], [-116, 250], [-128, 540], [114, 540], [110, 250], [104, 120], [100, 44], [60, 20], [-60, 28]],
        backLight: [[104, -22, 1], [110, 24], [106, 68, 1], [100, 24]],
        backLines: [[[-136, 70], [-139, 170], [-138, 270], [-141, 380], [-137, 470]], [[121, 70], [124, 170], [123, 280], [122, 400], [116, 480]], [[-121, 200], [-124, 300], [-126, 420]]],
        tuft: [[-12, -149, 1], [-11, -161], [-4, -171], [9, -175, 1], [0, -166], [-5, -157], [-5, -149, 1]],
        // the cap over the forehead and the fringe's edge, from the far temple to the near one:
        // the hairline arches over each eye, three pointed strands hang between the eyes, two at
        // each temple
        cap: [[112, -42], [113, -70], [94, -108], [60, -136], [20, -148], [-12, -150], [-52, -140], [-90, -112], [-114, -72], [-122, -42]],
        fringe: [[-118, -48], [-110, -30], [-101, -8, 1], [-96, -30], [-90, -46], [-84, -24, 1], [-78, -42], [-70, -56], [-58, -64, 1],
            [-48, -46], [-41, -26], [-37, -11, 1], [-32, -25], [-29, -36, 1], [-25, -20], [-18, -1, 1], [-13, -20], [-10, -34, 1], [-6, -22], [-2, -9, 1],
            [6, -28], [14, -48], [22, -64, 1], [34, -50], [42, -34], [48, -20, 1], [52, -32], [56, -42, 1], [60, -26], [64, -12, 1], [68, -28], [74, -40], [84, -38]],
        strandShade: [[[-37, -11, 1], [-33.5, -22], [-29, -36, 1], [-33, -27], [-35.5, -18]], [[-18, -1, 1], [-14, -18], [-10, -34, 1], [-14.5, -24], [-17, -10]], [[-2, -9, 1], [4.5, -24], [14, -46], [22, -64, 1], [10, -44], [1, -24]]],
        lights: [[[-112, -74, 1], [-98, -104], [-70, -128, 1], [-80, -108], [-95, -86]], [[-40, -138, 1], [-12, -146], [22, -142, 1], [-10, -133]], [[40, -136, 1], [70, -120], [92, -94, 1], [72, -106], [56, -120]]],
        flow: [[[-44, -124], [-50, -96], [-50, -70]], [[-18, -130], [-20, -100], [-19, -66], [-18, -36]], [[30, -126], [32, -98], [30, -70], [28, -48]], [[74, -104], [72, -80], [66, -56], [62, -36]]],
        lockFar: [[-92, -46, 1], [-102, -22], [-108, 8], [-108, 34], [-103, 54], [-96, 68, 1], [-93, 44], [-90, 20], [-88, -4], [-86, -30, 1]],
        wisp: [[56, -40, 1], [58, -12], [60, 12], [63, 34, 1], [66, 10], [68, -14], [70, -40, 1]],
        clip: [[64, -37], [67, -44], [74, -46], [79, -41], [85, -43], [90, -37], [88, -30], [80, -27], [72, -26], [65, -28], [62, -32]],
        // the lock from behind her left ear, forward over her shoulder onto her chest
        lockNear: [[72, 22, 1], [81, 60], [88, 110], [91, 160], [89, 204], [85, 238, 1], [82, 222, 1], [78, 246], [73, 262, 1], [72, 218], [69, 170], [63, 120], [58, 78], [54, 40, 1]],
        lockNearShade: [[88, 110], [91, 160], [89, 204], [85, 238, 1], [83.5, 204], [84, 160], [81, 112]],
        lockNearLine: [[64, 60], [72, 110], [77, 162], [79, 210]],
        // the face: round and wide at the cheeks, a small chin a little to screen-left (the turn)
        face: [[-60, -82], [-80, -56], [-88, -20], [-88, 10], [-84, 32], [-74, 50], [-56, 64], [-34, 72.5], [-12, 75.5], [10, 71], [32, 62], [50, 48], [62, 30], [66, 6], [66, -30], [50, -72], [0, -86]],
        ear: [[62, 2, 1], [67, -6], [75, -2], [78, 14], [74, 31], [67, 40], [62, 34, 1]],
        earIn: [[68, 4], [73, 13], [70, 26]],
        nose: [[-18, 32.5], [-21.5, 39.5, 1], [-17.5, 41]],
        mouth: [[-24, 54.5], [-16, 56.2], [-8.5, 54]],
        neck: [[-32, 58, 1], [-30, 80], [-34, 101, 1], [-25, 124], [-22, 134, 1], [-19, 124], [30, 101, 1], [27, 80], [26, 54, 1]],
        neckShade: [[-32, 58], [26, 54], [22, 70], [-2, 82], [-30, 72]],
        // the dress: its bodice to the waist seam, the puffed sleeves with a white band, the
        // round white collar, the ribbon
        torso: [[-34, 100, 1], [-62, 108], [-92, 120], [-112, 136], [-120, 170], [-122, 210, 1], [-118, 260], [-111, 330], [-105, 392], [-103, 434, 1],
            [101, 434, 1], [103, 392], [109, 330], [116, 260], [120, 210, 1], [118, 170], [110, 136], [90, 120], [60, 108], [30, 100, 1]],
        torsoShade: [
            [[58, 172], [68, 250], [66, 340], [62, 440], [140, 440], [140, 140]],                                   // down her side away from the light
            [[-102, 262, 1], [-80, 279], [-52, 283], [-30, 275, 1], [-48, 292], [-82, 294]],                       // under the bust
            [[-84, 128], [-62, 140], [-30, 142], [-14, 138], [14, 143], [42, 141], [62, 130], [64, 150], [30, 156], [-14, 152], [-60, 154], [-86, 142]], // the collar's shadow
        ],
        placket: [[-11, 150], [-12, 230], [-11, 330], [-10, 432]],
        folds: [[[-112, 214], [-96, 236], [-86, 252]], [[110, 214], [94, 236], [84, 252]], [[-98, 300], [-90, 322]], [[96, 302], [88, 324]]],
        sleeve: [[-90, 116, 1], [-118, 112], [-142, 124], [-160, 148], [-168, 180], [-166, 212], [-159, 236, 1], [-118, 243, 1], [-114, 214], [-116, 180], [-110, 148]],
        sleeveShade: [[-150, 150], [-160, 180], [-160, 214], [-155, 236], [-128, 240], [-140, 214], [-146, 182]],
        gathers: [[[-108, 120], [-118, 132]], [[-128, 120], [-136, 134]], [[-146, 132], [-150, 144]], [[-150, 222], [-150, 234]], [[-136, 226], [-134, 238]], [[-122, 226], [-121, 238]]],
        cuff: [[-160, 228, 1], [-118, 236, 1], [-118, 248, 1], [-160, 240, 1]],
        collarL: [[-40, 96, 1], [-62, 103], [-80, 116], [-84, 130], [-66, 139], [-42, 141], [-23, 133, 1], [-29, 114]],
        collarR: [[22, 96, 1], [40, 103], [56, 116], [58, 130], [42, 140], [14, 142], [-21, 133, 1], [-8, 114]],
        collarRShade: [[-14, 134], [10, 140], [42, 138], [58, 132], [56, 142], [14, 145], [-16, 140]],
        knot: [-22, 136],
        bow: [[[-2, 0, 1], [-24, -12], [-32, 2], [-22, 15, 1]], [[2, 0, 1], [23, -11], [30, 4], [19, 16, 1]],
            [[-3, 3, 1], [-9, 22], [-15, 38, 1], [-10, 36, 1], [-6, 42, 1], [-1, 24], [1, 6, 1]], [[2, 4, 1], [7, 23], [11, 39, 1], [15, 34, 1], [20, 35, 1], [11, 20], [4, 5, 1]]],
        // the skirt: gathered at the waist seam, falling in an A to below the knee; its hem is the
        // front of a ring seen from a little above, waved by the folds the gathers make
        hemY: 920, hemDrop: 34, hemW: 196, waistW: 102,
        // the folds' troughs at the hem: [x, how far up the trough goes (mm), where its line starts]
        troughs: [[-160, 7, 640], [-121, 4, 520], [-74, 8, 700], [-33, 5, 560], [9, 9, 470], [55, 4, 690], [98, 7, 560], [145, 5, 640]],
        // between them, how far each ridge swells under the ring
        ridges: [6, 10, 7, 11, 6, 9, 8, 10, 6],
        gathers: [[-70, 440, 520], [-42, 442, 486], [18, 442, 540], [46, 441, 500], [80, 440, 470]],
        // the legs: [y, outer, inner] half widths about each leg's line, from under the hem to the ankle
        leg: [[880, 33, 30], [960, 32, 29], [990, 31, 30.5], [1030, 35, 30], [1075, 38.5, 33.5], [1120, 36, 34], [1180, 29, 28], [1250, 23, 22], [1310, 19.5, 19], [1352, 20.5, 20]],
        legX: [[880, -58, 56], [1352, -70, 66]],   // each leg's line: [y, far, near]
    };
    // a long thing floating as under water: points move with their distance down it (y0 its root,
    // len its length), each side outwards from the middle xc, a slow wave running down it
    const float = (spec, y0, len0, xc, hw, ph, amp) => spec.map((p) => {
        const d = clamp((p[1] - y0) / len0, 0, 1.4), k = Math.pow(d, 1.35), side = clamp((p[0] - xc) / hw, -1, 1);
        const w = Math.sin(ph - d * 2.6 + side * 0.8);
        return [p[0] + amp * k * (side * (0.55 + 0.25 * w) + 0.3 * Math.sin(ph * 0.7 - d * 3.1)), p[1] - amp * k * d * (0.3 + 0.12 * w), p[2]];
    });
    // a small eye: the white, the iris (dark under the lid, a light crescent, the pupil, its
    // ring), two lights, the lash (the face's heaviest line), one flick, a short lower line
    function eyeSmall(g, E, st, ink) {
        const look = st.look ?? [0, 0], C = Akane.C;
        const hole = [...E.upper.map((p) => [p[0], p[1]]), ...[...E.lower].reverse().slice(1, -1).map((p) => [p[0], p[1]])];
        hole[0][2] = 1; hole[E.upper.length - 1][2] = 1;
        Cel.fill(g, hole, C.white);
        Cel.within(g, hole, () => {
            Cel.fill(g, [...E.upper.map((p) => [p[0], p[1] - 30]), ...E.upper.map((p) => [p[0], p[1] + 8]).reverse()], C.whiteShade);
            const I = E.iris, ix = I.x + look[0], iy = I.y + look[1], iris = Cel.ellipse(ix, iy, I.rx, I.ry, 0, 14);
            Cel.fill(g, iris, C.iris);
            Cel.within(g, iris, () => {
                Cel.fill(g, Cel.ellipse(ix, iy - I.ry * 0.6, I.rx * 1.25, I.ry * 0.95, 0, 14), C.irisDark);
                Cel.fill(g, Cel.ellipse(ix, iy + I.ry * 0.66, I.rx * 0.8, I.ry * 0.36, 0, 12), C.irisLight);
                Cel.fill(g, Cel.ellipse(ix, iy + I.ry * 0.04, I.rx * 0.45, I.ry * 0.45, 0, 12), C.pupil);
            });
            Cel.line(g, iris, { closed: true, w: Cel.FINE * 0.55, color: C.ring, press: 0, seed: 'ir' });
            // the lights come from the upper left on both eyes
            Cel.fill(g, Cel.ellipse(ix - I.rx * 0.42, iy - I.ry * 0.42, I.rx * 0.46, I.ry * 0.34, -0.3, 10), '#ffffff');
            Cel.fill(g, Cel.ellipse(ix + I.rx * 0.4, iy + I.ry * 0.46, I.rx * 0.22, I.ry * 0.14, 0, 8), '#ffffff');
        });
        Cel.line(g, E.lowerLine.slice(1), { w: Cel.FINE * 0.7, color: ink, seed: 'lo', taper: [0.3, 0.3], tip: 0.2 });
        Cel.line(g, E.upper, { w: Cel.LINE, color: ink, profile: (u) => 0.45 + 0.85 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + u * 0.82)), 0.6), seed: 'lash', taper: [0.1, 0.05], tip: 0.35, press: 0.05 });
        Cel.line(g, E.flicks[0], { w: Cel.LINE, color: ink, profile: (u) => 1.1 * (1 - u * 0.7), taper: [0, 0.4], tip: 0.2, seed: 'fl' });
        Cel.line(g, E.brow, { w: Cel.FINE * 0.7, color: C.strand, seed: 'bw', taper: [0.2, 0.4], tip: 0.3 });
    }
    // the box of biscuits at her chest, its front to us, in the figure's units (w, h: its size)
    function boxSmall(g, bx, by, w, h, d, rot, ink) {
        const C = Akane.C;
        g.save(); g.translate(bx, by); g.rotate(rot);
        const hw = w / 2, hh = h / 2;
        Cel.piece(g, { shape: [[-hw + 2, -hh - 6, 1], [hw + d, -hh - 6, 1], [hw, -hh, 1], [-hw, -hh, 1]], fill: C.boxShade, seed: 'sbt', line: { w: Cel.FINE, color: ink } });
        Cel.piece(g, { shape: [[hw, -hh, 1], [hw + d, -hh - 6, 1], [hw + d, hh - 5, 1], [hw, hh, 1]], fill: C.boxShade, seed: 'sbs', line: { w: Cel.FINE, color: ink }, shade: [[[[hw, -hh], [hw + d, -hh - 6], [hw + d, -hh + 22], [hw, -hh + 28]], C.boxInk]] });
        Cel.piece(g, {
            shape: [[-hw, -hh, 1], [hw, -hh, 1], [hw, hh, 1], [-hw, hh, 1]], fill: C.box, seed: 'sbx', line: { w: Cel.LINE, color: ink },
            shade: [[[[-hw, -hh], [hw, -hh], [hw, -hh + 28], [-hw, -hh + 28]], C.boxBand], [[[-hw, hh - 10], [hw, hh - 10], [hw, hh], [-hw, hh]], C.boxBand]],
            inside: (gg) => {
                // the name as a pale stroke in the band, the berry and its leaf, a splash of milk
                Cel.line(gg, [[-hw + 9, -hh + 14], [-hw + 52, -hh + 14]], { w: Cel.FINE * 0.9, color: '#fff6e6', seed: 'snm', taper: [0.1, 0.1] });
                Cel.fill(gg, [[-40, 8], [-30, -2], [-18, 1], [-8, -6], [4, 2], [8, 12], [0, 22], [-16, 25], [-34, 22]], '#fffaf0');
                Cel.fill(gg, Cel.ellipse(-19, 8, 10, 12, 0, 10), C.berry);
                Cel.fill(gg, [[-27, -3, 1], [-19, -7, 1], [-11, -3, 1], [-19, 0, 1]], C.leaf);
            },
        });
        g.restore();
    }
    function stopFig(g, cam, x, z, L, o) {
        const t = o.t ?? 0, tw = Cel.twos(t);
        const to = o.to ?? [0.7, 1.7], f = unit([to[0] - x, 0, to[1] - z]), R = [f[2], 0, -f[0]];
        // the near eye's inner corner on her eye line: 16 mm to her left of her face's middle, 7.5 cm forward
        const O = cam(x - 0.016 * R[0] + 0.075 * f[0], BUILD.eyeY, z - 0.016 * R[2] + 0.075 * f[2]), F0 = cam(x, 0, z);
        const s = O[2] / 1000, sy = (F0[1] - O[1]) / (BUILD.eyeY * 1000);
        const col = (n) => P.css(L(P.C(HEX[n] ?? n), 0.3)), ink = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5));
        const S = STOP, C = Akane.C;
        // her hair alone moves, slowly, as under water: on twos, a wave every 4.6 s
        const ph = (o.hairWind ?? 1) ? tw * (TAU / 4.6) : 0, amp = 30 * (o.hairWind ?? 1);
        const fl = (spec, y0, len0, k = 1) => float(spec, y0, len0, -8, 130, ph, amp * k);
        g.save();
        g.translate(O[0], O[1]);
        g.scale(s, sy);
        const pc = (shape, fill, seed, more = {}) => Cel.piece(g, { shape, fill: col(fill), seed: 'sf' + seed, line: { w: Cel.LINE, color: ink }, ...more });
        const ln = (pts, seed, w = Cel.FINE, color = ink, taper = [0.3, 0.4], tip = 0.15) => Cel.line(g, pts, { w, color, seed: 'sl' + seed, taper, tip });

        // the floor's shadow under her feet
        g.save(); g.globalAlpha = 0.22; Cel.fill(g, Cel.ellipse(SX, 1468, 150, 20, 0, 18), '#3a3f44'); g.restore();
        // the long hair behind her
        const back = fl(S.back, 40, 470);
        pc(back, 'hair', 'bh', { shade: [[fl(S.backShade, 40, 470), col('hairDark')], [S.backLight, col('hairLight')]],
            inside: (gg) => S.backLines.forEach((l, i) => Cel.line(gg, fl(l, 40, 470), { w: Cel.FINE * 0.8, color: col('strand'), seed: 'sbl' + i, taper: [0.3, 0.3], tip: 0.2 })) });
        // her hands hold the box by its lower corners (Hands.EDGE_HOLD, a left hand seen from in
        // front; flipped, her right one), so her forearms come to us from elbows a little out
        const BOX = { x: SX, y: 214, w: 102, h: 107, d: 7, rot: 0 };
        const kH = (140 / 128) * 1.075, H = Hands.EDGE_HOLD, cr = [H.corner[0] - H.at[0], H.corner[1] - H.at[1]];
        const hands = [1, -1].map((sd) => {
            const corner = [BOX.x + sd * BOX.w / 2, BOX.y + BOX.h / 2];
            const T = { to: [corner[0] - sd * cr[0] * kH, corner[1] - cr[1] * kH], k: kH, turn: 0, flip: sd < 0 };
            const m = Hands.carry(H, T), e0 = m([H.fills[0][0]])[0], e1 = m([H.fills[0][H.fills[0].length - 1]])[0];
            return { sd, T, elbow: [(e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2], cut: [e0, e1] };
        });
        // the upper arms, from under the sleeves to round elbows
        for (const h of hands) {
            const sh = [SX + h.sd * 107, 142], e = h.elbow, d = unit([e[0] - sh[0], e[1] - sh[1], 0]), n = [-d[1] * h.sd, d[0] * h.sd];
            const at = (u, w2) => [sh[0] + (e[0] - sh[0]) * u + n[0] * w2, sh[1] + (e[1] - sh[1]) * u + n[1] * w2];
            const arm = [at(0.25, -21), at(0.6, -21.5), at(0.92, -22.5), [e[0] + d[0] * 18 + n[0] * -12, e[1] + d[1] * 18 + n[1] * -12], [e[0] + d[0] * 22, e[1] + d[1] * 22], [e[0] + d[0] * 18 + n[0] * 12, e[1] + d[1] * 18 + n[1] * 12], at(0.92, 22), at(0.6, 21), at(0.25, 20.5)];
            pc(h.sd < 0 ? arm : arm.reverse(), 'skin', 'ua' + h.sd);
        }
        // the legs and the sandals
        for (const sd of [-1, 1]) {
            const lx = (y) => tab(S.legX.map((r) => [r[0], sd < 0 ? r[1] : r[2]]), y);
            const outer = S.leg.map(([y, ou]) => [lx(y) + sd * ou, y]), inner = S.leg.map(([y, , inn]) => [lx(y) - sd * inn, y]);
            const ax = lx(1352);
            const foot = [[ax + sd * 21, 1350], [ax + sd * 24, 1376], [ax + sd * 30, 1406], [ax + sd * 36, 1432], [ax + sd * 32, 1450], [ax + sd * 18, 1458], [ax, 1460], [ax - sd * 18, 1456], [ax - sd * 30, 1446], [ax - sd * 32, 1428], [ax - sd * 27, 1402], [ax - sd * 22, 1376], [ax - sd * 20, 1350]];
            const legShape = [...outer.map((p, i) => (i === 0 ? [p[0], p[1], 1] : p)), ...foot.slice(1, -1), ...inner.reverse().map((p, i, a) => (i === a.length - 1 ? [p[0], p[1], 1] : p))];
            // the sole under the foot, its edge a darker tan
            pc([[ax + sd * 40, 1436], [ax + sd * 38, 1462], [ax + sd * 22, 1472], [ax, 1475], [ax - sd * 22, 1471], [ax - sd * 36, 1460], [ax - sd * 37, 1438]], 'sole', 'so' + sd,
                { shade: [[[[ax + sd * 44, 1458], [ax + sd * 22, 1466], [ax, 1469], [ax - sd * 22, 1466], [ax - sd * 42, 1456], [ax - sd * 42, 1490], [ax + sd * 44, 1490]], col('soleEdge')]] });
            pc(legShape, 'skin', 'lg' + sd);
            // the knee and the ankle's bone: light marks, the toes' partings
            ln([[lx(995) - sd * 13, 994], [lx(1004) - sd * 18, 1004], [lx(1014) - sd * 15, 1015]], 'kn' + sd, Cel.FINE * 0.7);
            ln([[ax - sd * 17, 1340], [ax - sd * 13, 1348]], 'ab' + sd, Cel.FINE * 0.6);
            for (const k of [-0.5, 0, 0.45]) ln([[ax + sd * k * 30, 1446], [ax + sd * k * 31, 1456]], 'to' + sd + k, Cel.FINE * 0.6);
            // the straps: one across the toes, one round the ankle
            pc([[ax - sd * 31, 1408, 1], [ax + sd * 31, 1410, 1], [ax + sd * 35, 1428, 1], [ax - sd * 33, 1426, 1]], 'sandal', 'st' + sd, { line: { w: Cel.FINE, color: ink }, shade: [[[[ax + sd * 10, 1409], [ax + sd * 31, 1410], [ax + sd * 35, 1428], [ax + sd * 12, 1427]], col('sandalShade')]] });
            pc([[ax - sd * 22, 1338, 1], [ax + sd * 23, 1336, 1], [ax + sd * 24, 1347, 1], [ax - sd * 23, 1349, 1]], 'sandal', 'sa' + sd, { line: { w: Cel.FINE, color: ink } });
        }
        // the skirt
        const hy = (xx) => S.hemY + S.hemDrop * Math.sqrt(Math.max(0, 1 - (xx / S.hemW) ** 2));
        const hem = [];
        const TR = S.troughs, xs = [-S.hemW, ...TR.map((q) => q[0]), S.hemW];
        for (let i = 0; i < xs.length - 1; i++) {
            const a = xs[i], b = xs[i + 1];
            if (i > 0) hem.push([a, hy(a) - TR[i - 1][1], 1]);
            for (const u of [0.22, 0.5, 0.78]) { const xx = lerp(a, b, u); hem.push([xx, hy(xx) + S.ridges[i] * Math.sin(Math.PI * u) ** 0.7]); }
        }
        const sideX = (y, sd) => sd * (S.waistW + (S.hemW - S.waistW) * Math.pow(clamp((y - 434) / (S.hemY - 434)), 0.8)) + SX + sd * 8 * Math.sin(Math.PI * clamp((y - 434) / (S.hemY - 434)));
        const sideL = [434, 520, 620, 720, 820].map((y) => [sideX(y, -1), y]), sideR = [820, 720, 620, 520, 434].map((y) => [sideX(y, 1), y]);
        const skirt = [[sideL[0][0], 434, 1], ...sideL.slice(1), [-S.hemW + SX, hy(-S.hemW) - 4, 1], ...hem.map((p) => [p[0] + SX, p[1], p[2]]), [S.hemW + SX, hy(S.hemW) - 4, 1], ...sideR.slice(0, -1), [sideR[4][0], 434, 1]];
        // a fold: from its trough at the hem up the skirt, leaning in towards the waist's gathers
        const foldAt = ([xt, up, top]) => { const lean = (y) => xt * (0.62 + 0.38 * clamp((y - 434) / (S.hemY - 434))); return [[lean(top) + SX, top], [lean((top + 2 * hy(xt)) / 3) + SX, (top + 2 * hy(xt)) / 3], [xt + SX, hy(xt) - up]]; };
        pc(skirt, 'dress', 'sk', {
            shade: [
                [[[60, 436], [72, 540], [92, 680], [112, 820], [128, 990], [260, 990], [260, 436]], col('dressShade')],
                // the turned side of each fold, widening down to its trough
                ...TR.map((q) => { const f2 = foldAt(q); return [[f2[0], f2[1], f2[2], [f2[2][0] - 13, f2[2][1] + 12], [f2[1][0] - 6, f2[1][1]]], col('dressShade')]; }),
            ],
            inside: (gg) => {
                TR.forEach((q, i) => Cel.line(gg, foldAt(q), { w: Cel.FINE * 0.75, color: ink, seed: 'sfd' + i, taper: [0.85, 0.05], tip: 0.1 }));
                // short folds out of the gathers under the waist seam
                S.gathers.forEach(([gx, y0, y1], i) => Cel.line(gg, [[gx + SX, y0], [gx * 1.08 + SX, (y0 + y1) / 2], [gx * 1.16 + SX, y1]], { w: Cel.FINE * 0.65, color: ink, seed: 'sga' + i, taper: [0.1, 0.8], tip: 0.15 }));
            },
        });
        // the bodice
        pc(S.torso, 'dress', 'bd', { shade: S.torsoShade.map((q) => [q, col('dressShade')]) });
        ln(S.placket, 'pl', Cel.FINE * 0.75, ink, [0.2, 0.1]);
        S.folds.forEach((l, i) => ln(l, 'fo' + i, Cel.FINE * 0.7, ink, [0.2, 0.6]));
        ln([[-103, 434], [-50, 438], [0, 439], [50, 438], [101, 434]], 'ws', Cel.FINE * 0.85, ink, [0.05, 0.05]);
        // the sleeves (the far one drawn, the near one its mirror about her middle)
        for (const sd of [-1, 1]) {
            const m = (spec) => spec.map((p) => [sd < 0 ? p[0] : 2 * SX - p[0], p[1], p[2]]);
            pc(m(S.sleeve), 'dress', 'sv' + sd, { shade: sd > 0 ? [[m([[-150, 112], [-170, 160], [-170, 236], [-112, 246], [-112, 200], [-124, 150]]), col('dressShade')]] : [[m(S.sleeveShade), col('dressShade')]] });
            S.gathers.forEach((l, i) => ln(m(l), 'ga' + sd + i, Cel.FINE * 0.7));
            pc(m(S.cuff), 'collar', 'cu' + sd, { line: { w: Cel.FINE, color: ink } });
        }
        // the neck, the collar, the ribbon
        pc(S.neck, 'skin', 'nk', { shade: [[S.neckShade, col('skinShade')]] });
        pc(S.collarL, 'collar', 'cl');
        pc(S.collarR, 'collar', 'cr', { shade: [[S.collarRShade, col('collarShade')]] });
        g.save(); g.translate(S.knot[0], S.knot[1]);
        S.bow.forEach((b, i) => Cel.piece(g, { shape: b, fill: col(i > 1 ? 'ribbonShade' : 'ribbon'), seed: 'sbw' + i, line: { w: Cel.FINE, color: ink } }));
        Cel.piece(g, { shape: Cel.ellipse(0, 1, 4.5, 5, 0, 8), fill: col('ribbon'), seed: 'skn', line: { w: Cel.FINE, color: ink } });
        g.restore();
        // the face
        pc(S.ear, 'skin', 'er');
        ln(S.earIn, 'ei', Cel.FINE * 0.7);
        pc(S.face, 'skin', 'fc');
        ln(S.nose, 'ns', Cel.FINE * 0.85, ink, [0.4, 0.2]);
        ln(S.mouth, 'mo', Cel.FINE * 0.85, ink, [0.25, 0.25]);
        Cel.blush(g, 34, 40, { color: col('blush'), n: 2, len: 9, gap: 6, w: Cel.FINE * 0.8 });
        Cel.blush(g, -62, 40, { color: col('blush'), n: 2, len: 9, gap: 6, w: Cel.FINE * 0.8 });
        const est = { look: o.look ?? [-2, 0] };
        eyeSmall(g, SEF, est, ink);
        eyeSmall(g, SE, est, ink);
        // the hair in front: the far lock, the wisp, the cap and its fringe, the clip
        pc(fl(S.lockFar, -46, 120, 0.4), 'hair', 'lf');
        pc(fl(S.wisp, -40, 76, 0.5), 'hair', 'wp');
        const edge = fl(S.fringe, -64, 70, 0.12);
        Cel.fill(g, [...fl(S.tuft, -150, 30, 0.15).map((p) => [p[0], p[1], 1])], col('hair'));
        Cel.line(g, fl(S.tuft, -150, 30, 0.15).slice(1, -1), { w: Cel.FINE, color: ink, seed: 'stf', taper: [0.05, 0.05] });
        Cel.fill(g, [...S.cap.map((p) => [p[0], p[1], 1]), ...edge], col('hair'));
        S.strandShade.forEach((q) => Cel.fill(g, fl(q, -64, 70, 0.12), col('hairDark')));
        S.lights.forEach((l) => Cel.fill(g, l, col('hairLight')));
        Cel.line(g, edge, { w: Cel.LINE, color: ink, seed: 'sfr' });
        S.flow.forEach((l, i) => ln(fl(l, -64, 70, 0.12), 'fw' + i, Cel.FINE * 0.75, col('strand'), [0.35, 0.5], 0.12));
        // the outline of the head over the top (the mass's own line is behind the cap)
        pc(S.clip, 'clip', 'cp', { line: { w: Cel.FINE, color: ink }, shade: [[[[60, -31], [72, -29.5], [91, -33], [91, -22], [60, -22]], col('clipShade')]] });
        // the lock over her near shoulder
        const lk = fl(S.lockNear, 30, 230, 0.6);
        pc(lk, 'hair', 'ln', { shade: [[fl(S.lockNearShade, 30, 230, 0.6), col('hairDark')]] });
        ln(fl(S.lockNearLine, 30, 230, 0.6), 'lnl', Cel.FINE * 0.75, col('strand'), [0.3, 0.5]);
        // the box, and the hands over it
        boxSmall(g, BOX.x, BOX.y, BOX.w, BOX.h, BOX.d, BOX.rot, ink);
        const lean = { ...H, lines: H.lines.filter((l) => !l.fine || l === H.lines[5]), nails: [] };
        // (a hand 37 px long: its traced lines at three quarters of the line's weight, or its
        // four fingers are four dark bars)
        const m0 = g.getTransform(), opt = (Cel.local(g, 1) * Math.hypot(m0.a, m0.b)) / (g.canvas ? g.canvas.width / 1440 : 1);
        Cel.optical(opt * 0.72);
        for (const h of hands) Hands.draw(g, lean, h.T, { fill: col('skin'), nail: col('nail'), ink, seed: 'sh' + h.sd });
        Cel.optical(opt);
        g.restore();
        return { psi: Math.atan2(f[0], f[2]), h: s * 1580, s, origin: [O[0], O[1]], hands: hands.map((h) => ({ wrist: [O[0] + h.T.to[0] * s, O[1] + h.T.to[1] * sy] })) };
    }

    return { draw, at, BUILD, HEX, TURN_CLOSE };
})();
