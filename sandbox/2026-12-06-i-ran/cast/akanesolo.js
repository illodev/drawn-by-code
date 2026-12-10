// i-ran · Akane in the solo (bars 113–133) and in chorus 2's journey: the views the solo's
// places need, added to cast/akanefig.js's AkaneFig (load this file after it). The same girl:
// her 3D figure (akanefig.js's, copied below with a few hooks), her head as her own drawings
// draw it (the turn's profile and lost profile, the close-up's head turned), his headphones on
// her head (the hair under the band, the pads over her ears), Hand3 hands.
//
//   AkaneFig.draw(g, cam, x, z, L, o) with o.view one of:
//     'crouch'      (Journey 'pierClose') crouched in front of him, holding his walkman out in both
//                   hands. holdOut 1 → 0 (he takes it: her hands go to her knees), tilt 0 → 1 (her
//                   head tilts up to the headphones), phones 1 (she wears them). psi (default π).
//     'window'      (Night 'train') kneeling on the bench, both hands flat on the glass, seen from
//                   behind. y: the bench top (her ground). Faces the glass (+z) whatever psi says
//                   (o.facing to turn her).
//     'floor'       (VideoShop 'night') sitting on her heels among the tapes, the shop's cat (Mob.cat)
//                   on her lap, her right hand on its back. psi default VIEWS.night.face.akane.
//     'chest'       (Konbini 'chest') leaning over the ice-cream chest: lid 0…1 (her left palm
//                   flat on the near pane just past its pull bar, pushing it; past half way she lets
//                   it coast and the hand comes back to the near rim), pick 0…1 (her right hand in
//                   for the two soda lollies, Konbini.chest.taken()), holdUp 0…1 (she holds them up
//                   at her right, turned to him). layer: 'inside' draws only her right arm and hand,
//                   and only while it is in the chest (pick > 0.3, holdUp < 0.5); otherwise nothing.
//     'barrier'     (Crossing 'barrier') standing at the barrier eating a soda ice lolly (drawn
//                   with her, in her right hand; the bite comes and goes with t).
//     'sit'         (Night 'roof') sitting on the deck against the stand's tie, knees up; lean 0 → 1
//                   her head drops onto his shoulder (to her right). y: the deck's height if lifted.
//     'groundDawn'  (Town 'groundDawn') standing on the ground, lookUp 0 → 1 at the round cloud;
//                   lift 0…1 (the beam lifts her hair and skirt), fade 0…1 (she goes clear from the
//                   edges inwards).
//     'journey'     (chorus 2) standing at the mark holding his walkman out to the runner in both
//                   hands (faces −x whatever psi says; o.facing to turn her). Pass camera: the shot's
//                   CelPaint camera; without one she is drawn from the camera function's eye.
//   Every view: t, phones (1: his headphones on her head), camera (the set's CelPaint camera, for
//   Hand3; default: the view's set camera), light (the way to the light, world).
//   AkaneFig.HELD(x, z, o) → the walkman's middle in her hands (world [x, y, z], with .frame
//     { o, U, D, N, ctr } as Walkman.draw takes it), or null when she does not hold it.
//   AkaneFig.EARS(x, z, o) → { l, r, crown, out } her ears (where the cups go) and the band's top,
//     world, for the pose o gives (tilt included).
//   AkaneFig.SHOULDER_REST(x, z, o) → where her head rests on his shoulder in 'sit' at lean 1 (her
//     right temple, world): his left shoulder's top goes there.
//
// Needs Cel, CelPaint, Akane, AkaneFig, Hand3; Walkman, Mob, Riku and the sets when they are in.
(() => {
    if (typeof AkaneFig === 'undefined' || typeof Akane === 'undefined') return;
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
    // her arm for Hand3 (a posed arm, o.pose.arms): the bones' lengths, the hand's size (Hand3's is a
    // slim boy's, 0.18 m from the wrist to the middle fingertip: hers is 0.165)
    const ARM = { upper: 0.265, fore: 0.232, hand: 0.92 };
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


    function fig3(g, cam, x, z, L, o, view) {
        const t = o.t ?? 0, Q = POSE.read;
        // ---------------------------------------------------------------- a pose of the whole body (o.pose)
        // (none: she stands reading the box.) drop: the pelvis lowered (m); lean: the upper body
        // forward about the hips, side: its top to her left, twist: turned to her right (rad);
        // legs: [right, left], each { hip, knee, ankle, toe, top }: the joints in her metres, the way
        // the toes point and the way the instep faces; arms: [right, left], each { E, W } (her
        // metres) and hand (a Hand3 arm in the world: the forearm and the hand drawn by it, one
        // skin with the bare upper arm); skirt: { swing: [dx, dz] at the hem, drape: 0…1 lying
        // over the folded legs and on the floor }; noBox: the box is not in her hands
        const PO = o.pose ?? null, PIV = [0, 0.84, 0];
        const PIV1 = PO ? [PO.dx ?? 0, PIV[1] - (PO.drop ?? 0), PO.dz ?? 0] : PIV;
        const tw0 = PO?.twist ?? 0, sd0 = PO?.side ?? 0, ln0 = PO?.lean ?? 0;
        const rB = (d) => {
            if (!PO) return d;
            const x1 = d[0] * Math.cos(tw0) + d[2] * Math.sin(tw0), z1 = -d[0] * Math.sin(tw0) + d[2] * Math.cos(tw0), y1 = d[1];
            const x2 = x1 * Math.cos(sd0) - y1 * Math.sin(sd0), y2 = x1 * Math.sin(sd0) + y1 * Math.cos(sd0);
            return [x2, y2 * Math.cos(ln0) - z1 * Math.sin(ln0), y2 * Math.sin(ln0) + z1 * Math.cos(ln0)];
        };
        const TB = (p) => (PO ? add(PIV1, rB(sub(p, PIV))) : p);
        // a frame (a along a bone, b its front) carried onto another: the turn that does it
        const frameMap = (a0, b0, a1, b1) => {
            const x0 = unit(a0), y0 = unit(sub(b0, mul(x0, dot(b0, x0)))), z0 = cross(x0, y0);
            const x1 = unit(a1), y1 = unit(sub(b1, mul(x1, dot(b1, x1)))), z1 = cross(x1, y1);
            return (d) => { const p = dot(d, x0), q = dot(d, y0), r = dot(d, z0); return add(add(mul(x1, p), mul(y1, q)), mul(z1, r)); };
        };
        // each leg posed: the thigh's part about the knee with the thigh, the shin with the shin,
        // the foot about the ankle (blended over the joints, so a knee and an ankle bend round)
        const LEG0 = (sd) => ({ H: [sd * 0.085, 0.84, 0], K: [sd * 0.064, BUILD.knee, -0.003], A: [sd * BUILD.ankle[0], BUILD.ankle[1], BUILD.ankle[2]] });
        const frontOf = (bone, other, fb) => {
            // a bone's front: away from the other bone of the joint, square to it (straight: fb)
            const b = unit(bone), vp = sub(other, mul(b, dot(other, b))), m = len(vp), w = smooth(0.004, 0.03, m), f2 = sub(fb, mul(b, dot(fb, b)));
            return unit(add(mul(unit(vp), -w), mul(unit(f2), 1 - w)));
        };
        const RIG = PO?.legs ? [1, -1].map((sd, i) => {
            const L0 = LEG0(sd), Lp = PO.legs[i], fb = Lp.front ?? [0, 0, 1];
            const th = sub(Lp.knee, Lp.hip), sh = sub(Lp.ankle, Lp.knee);
            const Rt = frameMap(sub(L0.K, L0.H), [0, 0, 1], th, frontOf(th, sh, fb));
            const Rs = frameMap(sub(L0.A, L0.K), [0, 0, 1], sh, frontOf(sh, mul(th, -1), fb));
            const out = sd * 0.16, Rf = frameMap([Math.sin(out), 0, Math.cos(out)], [0, 1, 0], Lp.toe, Lp.top);
            const leg = (p) => {
                const r = sub(p, L0.K), wt = smooth(0.43, 0.52, p[1]), a = add(Lp.knee, lerp3(Rs(r), Rt(r), wt));
                const wf = smooth(0.088, 0.06, p[1]);
                return wf > 0 ? lerp3(a, add(Lp.ankle, Rf(sub(p, L0.A))), wf) : a;
            };
            return { leg, foot: (p) => add(Lp.ankle, Rf(sub(p, L0.A))) };
        }) : null;
        const legP = (sd, p) => (RIG ? RIG[sd > 0 ? 0 : 1].leg(p) : p);
        const footP = (sd, p) => (RIG ? RIG[sd > 0 ? 0 : 1].foot(p) : p);
        const psi = o.psi ?? 0;
        const cP = Math.cos(psi), sP = Math.sin(psi);
        const world = (p) => [x + p[0] * cP + p[2] * sP, p[1], z - p[0] * sP + p[2] * cP];
        const worldDir = (d) => [d[0] * cP + d[2] * sP, d[1], -d[0] * sP + d[2] * cP];
        const own = (p) => { const ax = p[0] - x, az = p[2] - z; return [ax * cP - az * sP, p[1], ax * sP + az * cP]; };
        const ownDir = (d) => [d[0] * cP - d[2] * sP, d[1], d[0] * sP + d[2] * cP];
        const eye = own(cam.eye);
        const pj = (p) => cam(...world(p)), X = (p) => { const r = cam(...world(p)); return [r[0], r[1]]; };
        const fromBehind = o.behind ?? eye[2] < 0;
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
        const up0 = (p, k = 1) => [p[0], p[1] + rise * k * smooth(1.0, 1.3, p[1]), p[2]], up = (p, k = 1) => TB(up0(p, k));
        // the head's pose: bowed (forward), rolled (its top to her right) and turned (to her left),
        // in that order, about the top of the neck
        const HP = { bow: o.bow ?? Q.bow, roll: o.roll ?? Q.roll, yaw: o.yaw ?? 0 };
        const cb = Math.cos(HP.bow), sb = Math.sin(HP.bow), cr = Math.cos(HP.roll), sr = Math.sin(HP.roll), cy = Math.cos(HP.yaw), sy = Math.sin(HP.yaw), PV = up(BUILD.pivot);
        const hdDir = (d) => {
            const x1 = d[0] * cr + d[1] * sr, y1 = -d[0] * sr + d[1] * cr, z1 = d[2];
            const y2 = y1 * cb - z1 * sb, z2 = y1 * sb + z1 * cb;
            return rB([x1 * cy - z2 * sy, y2, x1 * sy + z2 * cy]);
        };
        const hd = (p) => add(PV, hdDir(sub(p, BUILD.pivot)));   // a point of the head (authored upright) in its pose
        // (o.dry: only the head's pose, for the hand-overs: where her ears and her held things are)
        if (o.dry) return { hd, hdDir, world, worldDir, own, ownDir, up, TB };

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
            return { sd, f: RIG ? (u, v) => legP(sd, f(u, v)) : f, c: (u) => legP(sd, axisAt(lerp(CALF[0][0], CALF[CALF.length - 1][0], u))), M: null };
        });
        legs.forEach((l) => (l.M = mesh(l.f, 22, 28, l.c)));
        // The foot in its sandal: a sole (cream, a tan edge) under a slim foot, an ankle strap with a
        // small buckle on the outer side, a strap up the back of the heel, and two straps across the
        // foot in front. Feet a little apart, toes a little out.
        const feet = [1, -1].map((sd) => {
            const out = sd * 0.16, cf = Math.cos(out), sf = Math.sin(out), hx = sd * 0.088, hz = -0.045;
            const F = (a, y, b) => footP(sd, [hx + a * cf + b * sf, y, hz - a * sf + b * cf]);   // a across (her right +), b forward from the heel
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
            const b = lerp(-SOLE.out, 0.23 + SOLE.out, u), hw = tab(FOOT, clamp(b, 0, 0.23))[0] + SOLE.out, side = v < 0.5 ? -1 : 1, vv = (v < 0.5 ? v : 1 - v) * 6;
            // round the sole's rim: its top face (vv 0…1), its edge down to the floor (1…2) and its
            // underside back in (2…3: seen when the foot is folded under her)
            const rr = u < 0.06 ? Math.sin((u / 0.06) * Math.PI / 2) : u > 0.94 ? Math.sin(((1 - u) / 0.06) * Math.PI / 2) : 1;
            const yy = vv < 1 ? SOLE.h : vv < 2 ? SOLE.h * (2 - vv) : 0;
            return ft.F(side * hw * rr * (vv < 1 ? vv : vv < 2 ? 1 : 3 - vv), yy, b);
        }, 18, 24, null, (u, v) => { const vv = (v < 0.5 ? v : 1 - v) * 6; return sub(vv < 1 ? ft.F(0, 1, 0) : vv < 2 ? ft.F(v < 0.5 ? -1 : 1, 0, u < 0.5 ? -1 : 1) : ft.F(0, -1, 0), ft.F(0, 0, 0)); });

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
        // ---- the skirt posed (o.pose.skirt): carried by the hips, swung by the legs as she walks, or
        // draped: lying over the folded legs, tucked under her seat at the back, its sides down to
        // the floor beside her (the cloth falls from the waist under its own weight, slides over
        // what it meets and keeps its folds)
        const SKP = PO?.skirt ?? {}, DRP = clamp(SKP.drape ?? 0);
        // (each leg's push on the hem: where the leg is at the hem's height against where it stood)
        const hemPush = RIG ? [1, -1].map((sd) => { const q = [sd * 0.0645, SKIRT[SKIRT.length - 1][0], -0.003], a = legP(sd, q); return [a[0] - q[0], 0, a[2] - q[2]]; }) : null;
        const swungAt = (u, v, out = 0) => {
            const p = TB(skirtAt(u, v, out));
            if (!PO) return p;
            const th = v * TAU, w = Math.pow(u, 1.4), sw = SKP.swing ?? [0, 0];
            let dx = sw[0] * Math.pow(u, 1.6), dz = sw[1] * Math.pow(u, 1.6);
            if (hemPush) [Math.PI / 2, -Math.PI / 2].forEach((tl, i) => { const k = (0.5 + 0.5 * Math.cos(th - tl)) ** 2 * 0.85 * w; dx += hemPush[i][0] * k; dz += hemPush[i][2] * k; });
            return [p[0] + dx, p[1], p[2] + dz];
        };
        let DT = null;
        if (DRP > 0 && PO?.legs) {
            const NT = 160, NS = 44;
            // The cloth falls from the waist under its own weight: at each height it stands out as
            // far as the widest of what is under it there and above (it slides over the seat, the
            // thighs, the knees, and drops straight from them), never closer in than the skirt
            // hangs on its own; at the floor it runs out a little way and the rest of its length
            // is taken up in folds. At the back, tucked under her (o.pose.skirt.tuck), it follows
            // her seat round under it and ends there, so the soles of her feet show beneath.
            const hipC = lerp3(PO.legs[0].hip, PO.legs[1].hip, 0.5), seat = { c: add(hipC, [0, -0.012, -0.045]), r: [0.152, 0.098, 0.112] };
            const caps = [];
            for (const Lp of PO.legs) caps.push([Lp.hip, Lp.knee, 0.075, 0.052], [Lp.knee, Lp.ankle, 0.048, 0.03], [Lp.ankle, add(Lp.ankle, mul(unit(Lp.toe), 0.17)), 0.036, 0.024]);
            const CLR = 0.011, FLOOR = SKP.floor ?? 0.06, YF = CLR;
            const Cw = TB([0, SKY[0], 0]);
            // how far out (from the waist's middle, along r) the seat reaches at the height y, and the legs
            const seatAt = (r, y) => {
                const s = 1 - ((y - seat.c[1]) / seat.r[1]) ** 2;
                if (s <= 0) return -1;
                const a = seat.r[0] * Math.sqrt(s), b = seat.r[2] * Math.sqrt(s);
                return (seat.c[0] - Cw[0]) * r[0] + (seat.c[2] - Cw[2]) * r[2] + Math.hypot(a * r[0], b * r[2]);
            };
            const OVER = !!SKP.over;
            const legsAt = (r, y) => {
                let m = -1;
                for (const [a, b, ra, rb] of caps) for (let k = 0; k <= 14; k++) {
                    const t2 = k / 14, cy = lerp(a[1], b[1], t2), rr = lerp(ra, rb, t2), dy = y - cy;
                    if (Math.abs(dy) >= rr) continue;
                    const px = lerp(a[0], b[0], t2) - Cw[0], pz = lerp(a[2], b[2], t2) - Cw[2], rs = Math.sqrt(rr * rr - dy * dy);
                    // (over the knees: a leg beside this line of cloth holds it up less the further
                    // it is to the side, so between the knees the cloth hangs in)
                    const pd = OVER ? Math.abs(px * r[2] - pz * r[0]) : 0;
                    m = Math.max(m, px * r[0] + pz * r[2] + rs - (pd > rs ? 0.8 * (pd - rs) : 0));
                }
                return m;
            };
            // a line of cloth down from the waist: its points, laid out again evenly along it
            // (o.pose.skirt.clear: { c: [x, z], r }, a thing on the floor beside her the cloth stops
            // short of, not lying over it: the walkman under her hand)
            const CL = SKP.clear, rhoMax = (r) => {
                if (!CL) return Infinity;
                const rx = CL.c[0] - Cw[0], rz = CL.c[1] - Cw[2], t2 = rx * r[0] + rz * r[2], pd = Math.abs(rx * r[2] - rz * r[0]), R = CL.r;
                return t2 > 0 && pd < R ? t2 - Math.sqrt(R * R - pd * pd) : Infinity;
            };
            const column = (W0, r, Ls, standR, tuck) => {
                const pts = [W0.slice()], DY = 0.003, RM = rhoMax(r);
                let s = 0, y = W0[1], rho = Math.hypot(W0[0] - Cw[0], W0[2] - Cw[2]), m = -1, prev = W0;
                const yEnd = tuck ? seat.c[1] - 0.8 * seat.r[1] : -1;
                // over the knees (squatting, the knees as high as her waist): the cloth goes from the
                // waist up over the thigh to the knee's top (the steepest way it can see from the
                // waist), round to the knee's front, and falls from there
                if (OVER && !tuck) {
                    let T = null, ang = -Infinity, O = null, best = -1;
                    for (let yy = YF + 0.01; yy < y + 0.2; yy += 0.004) {
                        const f2 = legsAt(r, yy);
                        if (f2 <= rho + 0.004) continue;
                        const a2 = Math.atan2(yy - y, f2 - rho);
                        if (a2 > ang) { ang = a2; T = [f2 + CLR, yy + CLR]; }
                        if (f2 > best) { best = f2; O = [f2 + CLR, yy]; }
                    }
                    if (T) for (const [rr, yy] of (O && O[0] > T[0] + 0.002 && O[1] < T[1] ? [T, O] : [T])) {
                        const q = [Cw[0] + rr * r[0], yy, Cw[2] + rr * r[2]];
                        s += len(sub(q, prev)); pts.push(q); prev = q; rho = rr; y = yy;
                    }
                    if (T) m = best;
                }
                while (s < Ls && y > YF) {
                    const y2 = Math.max(YF, y - DY);
                    m = Math.max(m, seatAt(r, y2), tuck ? -1 : legsAt(r, y2));
                    // tucked: round under the seat, not straight down from it
                    const under = tuck && y2 < seat.c[1] ? seatAt(r, y2) : m;
                    const rho2 = Math.min(RM, Math.max(standR(s), under + CLR, tuck && y2 < seat.c[1] ? 0 : rho));
                    const q = [Cw[0] + rho2 * r[0], y2, Cw[2] + rho2 * r[2]], d = len(sub(q, prev));
                    if (s + d > Ls) { pts.push(lerp3(prev, q, (Ls - s) / d)); s = Ls; break; }
                    s += d; pts.push(q); prev = q; rho = rho2; y = y2;
                    if (tuck && y2 <= yEnd) break;
                }
                // on the floor: out a little way along it, the rest of its length in folds
                if (!tuck && s < Ls) { const run = Math.max(0, Math.min(Ls - s, FLOOR, RM - rho)), q = [prev[0] + r[0] * run, YF, prev[2] + r[2] * run]; if (run > 1e-3) pts.push(q); }
                const cum = [0];
                for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + len(sub(pts[i], pts[i - 1])));
                const T = cum[cum.length - 1] || 1, out = [];
                let j = 0;
                for (let i = 0; i <= NS; i++) {
                    const want = (i / NS) * T;
                    while (j < pts.length - 2 && cum[j + 1] < want) j++;
                    const seg = cum[j + 1] - cum[j] || 1;
                    out.push(lerp3(pts[j], pts[j + 1] ?? pts[j], clamp((want - cum[j]) / seg)));
                }
                return out;
            };
            const cols = [];
            for (let it = 0; it < NT; it++) {
                const v = it / NT, th = v * TAU;
                // the column's length and how far out it hangs on its own: the standing skirt's
                let Ls = 0, q0 = skirtAt(0, v);
                const sR = [[0, Math.hypot(...secXZ(SKIRT[0][1], SKIRT[0][2], SKIRT[0][3], th))]];
                for (let k = 1; k <= 12; k++) { const q1 = skirtAt(k / 12, v), [, a, bk, fr] = crow(SKIRT, k / 12); Ls += len(sub(q1, q0)); q0 = q1; sR.push([Ls, Math.hypot(...secXZ(a, bk, fr, th))]); }
                const standR = (s) => { let i = 0; while (i < sR.length - 2 && sR[i + 1][0] < s) i++; return lerp(sR[i][1], sR[i + 1][1], clamp((s - sR[i][0]) / (sR[i + 1][0] - sR[i][0] || 1))); };
                const W0 = TB(skirtAt(0, v)), rh = [W0[0] - Cw[0], 0, W0[2] - Cw[2]], r = len(rh) > 1e-4 ? unit(rh) : unit([Math.sin(th), 0, -Math.cos(th)]);
                const free = column(W0, r, Ls, standR, false);
                // at the back the cloth is tucked under her as she sits back on her heels
                const wt = smooth(1.25, 0.35, Math.abs(Math.atan2(Math.sin(th), Math.cos(th)))) * (SKP.tuck ?? 1);
                const tk = wt > 0.001 ? column(W0, r, Ls, standR, true) : null;
                cols.push(tk ? free.map((q, i) => lerp3(q, tk[i], wt)) : free);
            }
            // smoothed round her (neighbouring lines that met the body differently)
            for (let pass = 0; pass < 2; pass++) {
                const prev = cols.map((c) => c.map((q) => q.slice()));
                for (let it = 0; it < NT; it++) for (let i = 1; i <= NS; i++) {
                    const a = prev[(it + NT - 1) % NT][i], b = prev[it][i], c2 = prev[(it + 1) % NT][i];
                    cols[it][i] = [(a[0] + 2 * b[0] + c2[0]) / 4, (a[1] + 2 * b[1] + c2[1]) / 4, (a[2] + 2 * b[2] + c2[2]) / 4];
                }
            }
            DT = { NT, NS, cols };
        }
        const drapeCore = (u, v) => {
            const { NT, NS, cols } = DT, f = (((v % 1) + 1) % 1) * NT, i0 = Math.floor(f), tt = f - i0;
            const col = (k) => crow(cols[((i0 + k) % NT + NT) % NT], u);
            return crow([col(-1), col(0), col(1), col(2)], (1 + tt) / 3);
        };
        // the draped cloth's way out (for the folds and the side the cells face)
        const drapeOut = (u, v) => {
            const e = 0.004, a = drapeCore(Math.max(0, u - e), v), b = drapeCore(Math.min(1, u + e), v), c1 = drapeCore(u, v - e), c2 = drapeCore(u, v + e);
            let n = unit(cross(sub(b, a), sub(c2, c1)));
            const th = v * TAU, ref = add(rB([Math.sin(th), 0, -Math.cos(th)]), [0, 0.6, 0]);
            return dot(n, ref) < 0 ? mul(n, -1) : n;
        };
        const skirtP = (u, v, out = 0) => {
            if (!DT) return swungAt(u, v, out);
            const th = v * TAU, fd = crow(SKIRT, u)[4], f = skirtFolds(th, u) * fd * (1 + 0.6 * smooth(0.5, 1, u)) + out;
            const dp = add(drapeCore(u, v), mul(drapeOut(u, v), f));
            return DRP >= 1 ? dp : lerp3(swungAt(u, v, out), dp, DRP);
        };
        const skirtSide = (u, v) => (DT ? drapeOut(u, v) : sub(skirtP(u, v), TB([0, crow(SKIRT, u)[0], 0.004])));
        const skirt = PO ? mesh(skirtP, DT ? 34 : 26, 128, null, skirtSide) : mesh(skirtAt, 26, 128, (u) => [0, crow(SKIRT, u)[0], 0.004]);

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
            const sd = i === 0 ? 1 : -1, S = up([sd * BUILD.sho, BUILD.shoY, -0.008]);
            let E = up(lerp3(Q.elbow[i], [0.15, 1.06, -0.012], lg2), 0.6), W = lerp3(Q.wrist[i], [0.165, 0.84, 0.005], lg2), H3 = null;
            // (a posed arm: its wrist, and its hand built by Hand3 from her shoulder, the elbow its)
            const AP = PO?.arms?.[i];
            if (AP) {
                W = AP.W;
                if (AP.hand && typeof Hand3 !== 'undefined') {
                    const h = AP.hand;
                    H3 = Hand3.place({ shoulder: world(S), wrist: world(W), u: worldDir(unit(h.u)), w: worldDir(unit(h.w)), pose: typeof h.pose === 'string' ? Hand3.POSES[h.pose] : h.pose, side: i === 0 ? 'right' : 'left', upper: ARM.upper, fore: ARM.fore, size: h.size ?? ARM.hand, swivel: worldDir(h.swivel ?? [sd * 0.35, -1, -0.15]) });
                    E = own(H3.elbow);
                } else E = AP.E;
            }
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
            return { i, sd, S, E, W, bone, tan, f, c: (u) => bone(lerp(0.12, 1, u)), M: null, H3, hand: AP?.hand };
        });
        arms.forEach((A) => (A.M = mesh(A.f, 30, 26, A.c)));

        // ---------------------------------------------------------------- the puffed sleeves
        // From the armhole over the shoulder, ballooning out round the upper arm, gathered into a
        // white band: [t down the upper arm from the shoulder joint, radius]; gathers stand at the
        // top (where it is set into the armhole) and at the band.
        const SLV = [[-0.04, 0.01], [-0.03, 0.028], [-0.014, 0.04], [0.008, 0.046], [0.032, 0.048], [0.055, 0.045], [0.075, 0.039], [0.088, 0.033], [0.096, 0.031]];
        const sleeves = arms.map((A) => {
            const ax = unit(sub(A.E, A.S)), side = unit(rB([A.sd, 0.35, 0])), N1 = unit(sub(side, mul(ax, dot(side, ax)))), N2 = cross(ax, N1);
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
        const collarAt0 = (u, v, lift = 0.0035) => {
            const th = lerp(-Math.PI + 0.02, Math.PI - 0.02, v), [nx, nz] = secXZ(NECKR.a, NECKR.bk, NECKR.fr, th), rr = Math.hypot(nx, nz), d = [nx / rr, nz / rr];
            const w = colW(th) * u, px = nx + d[0] * w, pz = nz + d[1] * w;
            let y = bodiceTop(px, pz);
            if (u < 0.08) y = Math.max(y, NECKR.y + rise + 0.004 - u * 0.04);
            return [px, y + lift, pz];
        };
        const collarAt = (u, v, lift) => TB(collarAt0(u, v, lift));
        const collar = mesh(collarAt, 8, 120, null, () => rB([0, 1, 0]));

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
        // (o.pose.hairUp: the ends raised by so much (m), to the middle of her back; o.pose.hairBreak:
        // the lower edge broken into many small points, the back view's drawn ends)
        const HUP = PO?.hairUp ?? 0, HBR = PO?.hairBreak ?? 0;
        const notchY = (v) => 1.003 + HUP + 0.04 * (2 * v - 1) ** 2;
        const brk = (v) => {
            if (!HBR) return 0;
            const x = v * 21 + 0.35 * Math.sin(v * 37), n = Math.floor(x), f2 = x - n, amp = 0.018 + 0.026 * (0.5 + 0.5 * Math.sin(n * 12.9898 + 1.7));
            return HBR * amp * (1 - Math.abs(2 * f2 - 1)) ** 0.85;
        };
        const tipY = (v) => { const [k, f] = lockOf(v), d = Math.abs(f - 0.5) * 2; return notchY(v) - LOCKL[k] * (1 - d) ** 1.15 - brk(v); };
        // the draught and the time stop's wind move the hair's lower half (on twos)
        const dr = still ? 0 : (o.draught ?? (view === 'over' ? 1 : 0));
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
        // Leaning forward, the hair's free part hangs from her nape (its weight, not her back): the
        // locks at her sides slide off her shoulders and fall straight past them, the middle ones
        // stay lying on her back (o.pose.hang: how much, 1 by default)
        // Bowing further, it parts down her back at the cleft nearest the middle (PART_V) and each
        // half slides away to its side, so the back of her dress shows between them.
        const NAPE = TB(up0([0, 1.36, -0.085]));
        const PART_V = 0.405, PART = PO ? smooth(0.2, 0.6, ln0) * (PO.part ?? 1) : 0, sideW = rB([1, 0, 0]);
        const hang = (p, s, w, v) => {
            if (!PO || ln0 < 0.03) return p;
            const side = smooth(0.42, 0.9, Math.abs(s)), k = ln0 * (PO.hang ?? 1) * (0.2 + 0.8 * side) * smooth(0.04, 0.45, w);
            const r = sub(p, NAPE), c = Math.cos(k), sn = Math.sin(k);
            const q = add(NAPE, [r[0], r[1] * c + r[2] * sn, -r[1] * sn + r[2] * c]);
            if (!PART || v == null) return q;
            return add(q, mul(sideW, (v < PART_V ? -1 : 1) * PART * 0.04 * (1 - 0.6 * smooth(0.3, 0.8, Math.abs(s))) * smooth(0.16, 0.5, w)));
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
            // (carried by the upper body as it lies on her back; the head's own turn and bow carry its top)
            const pT = TB([x2, up0([0, y, 0], 1)[1], z2]), tT = TB(top);
            return hang([pT[0] + (top2[0] - tT[0]) * kd + sw[0], pT[1] + (top2[1] - tT[1]) * kd + sw[1], pT[2] + (top2[2] - tT[2]) * kd + sw[2]], s, w, v);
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
            TB(lerp3([-0.1, 1.335 + rise, 0.045], [-0.112, 1.335 + rise, -0.055], lockOff)),
            TB(lerp3([-0.09, 1.235, 0.096], [-0.122, 1.225, -0.094], lockOff)),
            TB(lerp3([-0.083, 1.12, 0.1], [-0.118, 1.11, -0.104], lockOff)),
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
            if (!PO) paint(field(l.M, (j, i) => { const q = l.M.p[j][i]; return hemY - 0.04 - 0.008 * Math.sin(Math.atan2(q[0], q[2]) * NF) - q[1]; }), skSh, LU);
            if (PO) {
                // posed (the walk seen from low behind, the legs large): the inner side of each leg,
                // towards the other, in shade, and the crease behind the knee
                paint(field(l.M, (j, i) => 0.55 - dot(l.M.n[j][i], unit([-l.sd, 0, 0.15]))), skSh, LU);
                for (const r of onLine(l.f, l.c, [[0.19, -0.08], [0.18, 0], [0.19, 0.08]], 0.04, 6)) line(r, 'kn' + l.sd, 0.7, INK, [0.4, 0.4]);
            }
            // the straps: round the ankle, up the back of the heel, two across the foot
            const strapRing = (y, r0, w, lean = 0) => (u, v) => {
                const a = v * TAU, yy = y + lerp(-w / 2, w / 2, u) + lean * Math.cos(a), [hw] = calfAt(yy);
                const ax = lerp3([l.sd * BUILD.ankle[0], 0, BUILD.ankle[2]], [l.sd * BUILD.hip, 0, 0], clamp(yy / 0.6));
                const s = Math.sin(a), c = Math.cos(a);
                return legP(l.sd, [ax[0] + (r0 + hw) * s, yy, ax[2] - (r0 + hw + (c > 0 ? 0.003 : 0)) * c]);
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
            // the sole's underside, when it faces us (her feet behind her, soles up): the tread in the
            // sole's tan, the heel a darker block with its front edge across, a line of wear
            const o0 = ft.F(0, 0, 0.11), dn = unit(sub(ft.F(0, -1, 0.11), o0));
            if (dot(dn, unit(sub(eye, o0))) > 0.12) {
                const rim = (b0, b1, n2 = 10) => {
                    const L2 = [], R2 = [];
                    for (let q = 0; q <= n2; q++) { const b = lerp(b0, b1, q / n2), hw = tab(FOOT, clamp(b, 0, 0.23))[0] + SOLE.out; L2.push(X(ft.F(-hw, -0.0008, b))); R2.push(X(ft.F(hw, -0.0008, b))); }
                    return [...L2, ...R2.reverse()];
                };
                const tread = rim(-SOLE.out, 0.23 + SOLE.out, 16), heel = rim(-SOLE.out, 0.062, 6);
                Cel.piece(g, { shape: tread, fill: lit('soleShade', 0.25), seed: 'tr' + ft.sd, line: { w: FW * 1.3, color: INK } });
                Cel.piece(g, { shape: heel, fill: lit('soleEdge', 0.1), seed: 'hl' + ft.sd, line: { w: FW * 1.1, color: INK } });
                line([0.09, 0.13, 0.17].map((b) => X(ft.F(0, -0.0009, b))), 'tw' + ft.sd, 0.5, lit('soleEdge', 0), [0.3, 0.3]);
            }
        };

        const drawSkirt = () => {
            const U = cells(skirt, (j, i) => skirt.cf[j][i]);
            // the inside of the far hem, where we see into it from above
            // (posed, from low behind as she walks past: all of its inside, where the eye sees up into
            // it between the hems, in its shade over the legs)
            const IU = cells(skirt, (j, i) => !skirt.cf[j][i] && (PO || j > skirt.nu - 4));
            solid([U, IU], D.in);
            paint(U, D.base);
            paint(lightK(skirt, 0.05), D.sh, U);
            // the fold lines: from the hem up each fold's inner line a way, of their own lengths
            for (let k = 0; k < NF; k++) {
                const len2 = 0.3 + 0.32 * (0.5 + 0.5 * jit(k, 5)), uv = [];
                for (let q = 0; q <= 8; q++) { const u = lerp(1, 1 - len2, q / 8); uv.push([u, (((troughAt(k, u) / TAU) % 1) + 1) % 1]); }
                for (const r of PO ? onLine(skirtP, skirtSide, uv, 0.05, 3) : onLine(skirtAt, (u) => [0, crow(SKIRT, u)[0], 0], uv, 0.05, 3)) line(r, 'sf' + k, 0.8, INK, [0.05, 0.7]);
            }
            // the placket of the bodice's buttons, on down the front of the skirt (the close-up's two lines)
            if (!fromBehind) for (const dv of [-0.011, 0.011]) for (const r of PO ? onLine(skirtP, skirtSide, [[0.012, 0.5 + dv], [0.5, 0.5 + dv * 1.1], [0.98, 0.5 + dv * 1.2]], 0.05, 8) : onLine(skirtAt, (u) => [0, crow(SKIRT, u)[0], 0], [[0.012, 0.5 + dv], [0.5, 0.5 + dv * 1.1], [0.98, 0.5 + dv * 1.2]], 0.05, 8)) line(r, 'pk' + dv, 0.7, INK, [0.02, 0.1]);
            // the waist seam round her
            for (const r of PO ? onLine(skirtP, skirtSide, Array.from({ length: 33 }, (_, i) => [0.012, i / 32]), 0.02) : onLine(skirtAt, () => [0, 1, 0], Array.from({ length: 33 }, (_, i) => [0.012, i / 32]), 0.02)) line(r, 'ws', 0.9, INK, [0.05, 0.05]);
        };

        const drawArm = (A) => {
            const U = cells(A.M, (j, i) => A.M.cf[j][i]);
            solid([U], sk());
            paint(lightK(A.M, 0.12), skSh, U);
            // the sleeve's white band casts its shadow on the arm under it
            paint(field(A.M, (j) => lerp(0.12, 1, j / A.M.nu) - 0.255), skSh, U);
        };

        // an arm Hand3 builds (o.pose.arms[i].hand): the forearm, the hand and the bare upper arm up
        // under the sleeve's band are one skin, seen from the shot's own camera (o.pose.camera);
        // hand.behind: things it goes behind (Hand3 boxes in the world), hand.before(g): what it holds,
        // drawn first
        const drawHand3 = (A) => {
            const C3 = PO.camera, h = A.hand;
            if (!C3) return drawArm(A);
            const V = Hand3.view(C3);
            if (h.before) h.before(g);
            Hand3.draw(g, V.arm({ ...A.H3, bare: ARM.upper - 0.1, few: h.few }), V.cam, {
                fill: sk(), shade: skSh, nail: lit('nail', 0.5), ink: INK, seed: 'ah3' + A.i, light: V.dir(LW3),
                behind: (h.behind ?? []).map((b) => V.box(b)), armBand: h.band ?? 0.3,
            });
        };

        const drawBodice = (skip = []) => {
            const BU = cells(bodice, (j, i) => bodice.cf[j][i]);
            const SUs = sleeves.map((S) => cells(S.M, (j, i) => S.M.cf[j][i]));
            outer([BU], [BU, ...SUs.filter((_, i) => !skip.includes(i))]);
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
            for (const r of onLine(collarAt, (u, v) => rB([0, 1, 0]), Array.from({ length: 61 }, (_, i) => [0.78, i / 60]), 0.0, 1)) line(r, 'cs', 0.6, lit('collarShade', -0.2), [0.05, 0.05], 0.5);
        };

        // (half: cut at the half of the neckline nearer the camera. The neck's cylinder starts 5 cm under
        // the neckline, so below that half of the collar's inner edge it is cut away: it goes into
        // the dress instead of standing over the collar as a box)
        const drawNeck = (half) => {
            const U = cells(neck, (j, i) => neck.cf[j][i]);
            g.save();
            if (half) {
                const wv = (v) => ((v % 1) + 1) % 1, ringP = (v) => TB(collarAt0(0, wv(v), 0.002));
                let v0 = 0, best = 1e9;
                for (let q = 0; q < 48; q++) { const d = Math.hypot(...sub(ringP(q / 48), eye)); if (d < best) { best = d; v0 = q / 48; } }
                const vs = []; for (let q = 0; q <= 24; q++) vs.push(v0 - 0.25 + q / 48);
                const ring = vs.map((v) => X(ringP(v)));
                const dn = (v) => { const c0 = collarAt0(0, wv(v), 0); return X(TB([c0[0] * 1.8, c0[1] - 0.6, c0[2]])); };
                const poly = [...ring, dn(vs[vs.length - 1]), dn(vs[0])], ex = new Path2D();
                ex.rect(-1e5, -1e5, 2e5, 2e5);
                poly.forEach(([px, py], k) => (k ? ex.lineTo(px, py) : ex.moveTo(px, py))); ex.closePath();
                g.clip(ex, 'evenodd');
            }
            solid([U], sk());
            paint(lightK(neck, 0.2), skSh, U);
            g.restore();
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
            // (parted: the cells across the parting are not hair)
            const gap = (j, i) => PART > 0.02 && i === Math.floor(PART_V * sheet.nv) && j >= Math.ceil((UH + 0.17 * (1 - UH)) * sheet.nu);
            const front = (j, i) => sheet.cf[j][i] && !gap(j, i), backF = (j, i) => !sheet.cf[j][i] && !gap(j, i);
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
            if (sc > 900 || PO?.strands) for (let k = 0; k < 22; k++) STR.push([((k * 0.381 + 0.05) % 0.96) + 0.02, 0.03 + 0.18 * (0.5 + 0.5 * jit(k, 11)), 0.35 + 0.5 * (0.5 + 0.5 * jit(k, 13))]);
            STR.forEach(([v, u0, u1], i) => {
                const uv = []; for (let q = 0; q <= 12; q++) uv.push([lerp(u0, u1, q / 12), v + 0.01 * Math.sin(q / 12 * 3 + i)]);
                for (const r of onLine(sheetAt, sheetSide, uv, 0.06, 2)) line(r, 'hs' + i, PO?.strands ? 0.62 : 0.7, PO?.strands ? INK : H.strand, [0.35, 0.55], 0.12);
            });
        };

        // ---------------------------------------------------------------- the picture, back to front
        const api = { g, X, pj, hd, hdDir, world, worldDir, own, ownDir, eye, sc, lit, dim, INK, LW, FW, line, mesh, cells, solid, paint, outer, lightK, field, Lo, LW3, arms, fromBehind, PV, HP, TB, rB, up };
        // (o.onlyArm: that arm alone, e.g. the hand in the chest drawn again over its inside)
        if (o.onlyArm != null) { const A = arms[o.onlyArm]; if (A) (A.H3 ? drawHand3(A) : drawArm(A)); return { psi, h: sc * BUILD.H }; }
        if (fromBehind) {
            o.before?.(api);
            if (!PO?.noBox) drawBox();
            for (const A of arms) (A.H3 ? drawHand3(A) : drawArm(A));
            const lg = legs.map((l, i) => [l, feet[i]]).sort((a, b) => len(sub(eye, a[0].c(0.5))) < len(sub(eye, b[0].c(0.5))) ? 1 : -1);
            for (const [l, ft] of lg) drawLeg(l, ft);
            drawSkirt();
            drawLock();
            const { BU, SUs } = drawBodice();
            sleeves.forEach((S, i) => drawSleeve(S, SUs[i], BU));
            drawCollar();
            drawNeck(true);
            drawFace();
            drawTuft();
            drawEar();
            drawSheet();
            drawClip();
            o.after?.(api);
        } else {
            const H2 = o.head2d;
            // (with a head of the turn's drawings, an arm on the far side of her goes behind her)
            const ce = unit([eye[0], 0, eye[2]]), far = (A) => !!H2 && dot(ce, [A.sd, 0, 0]) < -0.35;
            const farI = arms.filter(far).map((A) => A.i);
            o.before?.(api);
            if (H2) H2.back?.(api); else drawSheet();
            const lg = legs.map((l, i) => [l, feet[i]]).sort((a, b) => len(sub(eye, a[0].c(0.5))) < len(sub(eye, b[0].c(0.5))) ? 1 : -1);
            for (const [l, ft] of lg) drawLeg(l, ft);
            drawSkirt();
            for (const A of arms) if (far(A)) (A.H3 ? drawHand3(A) : drawArm(A));
            const BU0 = cells(bodice, (j, i) => bodice.cf[j][i]);
            farI.forEach((i) => drawSleeve(sleeves[i], cells(sleeves[i].M, (j, k) => sleeves[i].M.cf[j][k]), BU0));
            const { BU, SUs } = drawBodice(farI);
            sleeves.forEach((S, i) => { if (!farI.includes(i)) drawSleeve(S, SUs[i], BU); });
            drawCollar();
            drawNeck(true);
            if (H2) H2.front?.(api);
            o.mid?.(api);
            for (const A of arms) if (!far(A)) (A.H3 ? drawHand3(A) : drawArm(A));
            if (!H2) { drawEar(); drawClip(); }
            if (!H2 || H2.lock3) drawLock();
            if (!H2) drawTuft();
            o.after?.(api);
        }
        return { psi, h: sc * BUILD.H };
    }

    const PIV = [0, 82];
    const bowPts = (spec, a) => (a ? spec.map((p) => {
        const w = clamp((150 - p[1]) / 90), c = Math.cos(a * w), s = Math.sin(a * w), dx = p[0] - PIV[0], dy = p[1] - PIV[1];
        return [PIV[0] + dx * c - dy * s, PIV[1] + dx * s + dy * c, p[2]];
    }) : spec);
    // the fridges' draught in the hair's ends (on twos): the points move with their depth down the fall
    const drift = (spec, y0, L, amt, ph) => (amt ? spec.map((p) => {
        const d = clamp((p[1] - y0) / L), k = d * d;
        return [p[0] + amt * k * Math.sin(ph - d * 2.2), p[1], p[2]];
    }) : spec);
    const TK = {};
    // like the mob's (cast/mob.js SIDE.faceF) and set on the close-up's measures (the nose's point 37
    // under the eye line, the mouth 54, the chin 72); the eye in profile is the close-up's height, its
    // front edge upright and the iris against it, set back from the nose.
    const EYE_SIDE = {
        upper: [[-62.5, 4], [-62.5, -11.2], [-60.1, -21.6], [-53.7, -27.2], [-44.9, -25.6], [-36.9, -19.2], [-32.1, -9.6]],
        lower: [[-62.5, 4], [-61.7, 16.8], [-57.7, 26.4], [-52.1, 29.6], [-44.9, 25.6], [-37.7, 11.2], [-32.1, -9.6]],
        shut: [[-62.5, 12], [-61, 19], [-57, 24.5], [-50.5, 26.5], [-44, 24], [-37.5, 16], [-32.1, 5]],
        iris: { x: -54, y: 1, rx: 7.5, ry: 21.5 }, pupil: { rx: 0.5, ry: 0.5 }, col: Akane.C, shadow: 0,
        lights: [{ x: -2.5, y: -10, rx: 2.4, ry: 6, rot: -0.2 }, { x: 2, y: 10, rx: 1.2, ry: 2.2 }],
        lash: (u) => 0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.75)), lashW: 4.4, flickW: 1.5,
        flicks: [[[-36, -20], [-27, -26]], [[-33, -12], [-24, -14]]],
        shutLashes: [[[-36, 14], [-29, 18]]],
        lowerLine: [[-55, 28.5], [-45, 25], [-38, 14]],
    };
    TK[3] = {
        th: 88, bow: 0,
        hair: [[-60, -120], [-20, -148], [20, -152], [60, -142], [96, -118], [122, -80], [134, -34], [136, 10], [141, 60], [151, 130], [170, 200], [198, 262], [232, 320, 1], [206, 326], [214, 380, 1], [190, 384], [196, 430, 1],
            [60, 430, 1], [48, 340], [36, 250], [28, 170], [22, 110], [21, 62], [27, 40], [30, 18], [29, 0], [25, -12], [12, -26], [-6, -34], [-22, -38], [-44, -40],
            [-62, -19, 1], [-66, -38], [-80, -25, 1], [-82, -46], [-91, -40, 1], [-88, -66], [-80, -96]],
        hairShade: [[[100, -20], [134, -34], [136, 10], [141, 60], [152, 130], [172, 200], [200, 262], [232, 320], [206, 326], [214, 380], [190, 384], [196, 430], [124, 430], [112, 300], [100, 150], [88, 40]]],
        hairLight: [[[-56, -118, 1], [-14, -142], [26, -145, 1], [-12, -134]], [[50, -136, 1], [88, -116], [112, -86, 1], [86, -106]], [[-82, -78, 1], [-74, -100], [-62, -112, 1], [-70, -96]]],
        hairLines: [[[-40, -110], [-62, -72], [-74, -48]], [[0, -128], [-22, -88], [-32, -50]], [[60, -122], [48, -72], [38, -34]], [[100, -92], [98, -30], [104, 40], [116, 140], [136, 250], [166, 340]],
            [[62, -36], [60, 60], [70, 180], [88, 300], [106, 420]], [[34, 120], [44, 240], [62, 380]], [[124, 0], [132, 100], [152, 190], [182, 270]]],
        tuft: [[-6, -143, 1], [-7.5, -156], [-15, -166], [-28, -170, 1], [-19.5, -162.5], [-14.5, -153], [-13.5, -143, 1]],
        torso: [[-36, 96], [-60, 104], [-78, 120], [-87, 150], [-86, 190], [-80, 235], [-75, 300], [-76, 360], [-78, 430, 1], [100, 430, 1], [100, 96, 1]],
        torsoShade: [[[-86, 190], [-80, 235], [-76, 262], [-58, 250], [-60, 214], [-72, 200]], [[22, 120], [40, 200], [50, 300], [60, 430], [40, 430], [30, 300], [22, 200]]],
        collar: [[[-14, 92, 1], [-32, 97], [-52, 104], [-70, 114], [-76, 125], [-58, 129], [-38, 121], [-18, 110, 1]]],
        sleeve: [[-10, 100, 1], [-36, 102], [-60, 114], [-76, 140], [-80, 176], [-75, 204, 1], [-46, 214], [-16, 209, 1], [-8, 180], [-6, 140]],
        sleeveShade: [[[-16, 209], [-8, 180], [-6, 140], [-20, 152], [-30, 190], [-42, 212]]],
        sleeveLines: [[[-14, 108], [-40, 110], [-62, 126]], [[-70, 188], [-71, 200]], [[-56, 198], [-56, 210]], [[-40, 199], [-39, 211]], [[-78, 158], [-78, 174]]],
        cuff: [[-77, 198, 1], [-16, 204, 1], [-15, 216, 1], [-78, 210, 1]],
        arm: [[-66, 208, 1], [-68, 280], [-66, 350], [-62, 440, 1], [-29, 440, 1], [-28, 350], [-25, 280], [-18, 212, 1]],
        armShade: [[[-68, 210], [-18, 214], [-18, 226], [-68, 224]]],
        lock: [[24, 34, 1], [10, 64], [-14, 90], [-44, 102], [-72, 114], [-92, 134], [-100, 170], [-101, 215], [-95, 260, 1], [-90, 236], [-89, 200], [-88, 168], [-80, 144], [-62, 128], [-36, 116], [-8, 104], [14, 82], [30, 50, 1]],
        lockShade: [[[-101, 200], [-95, 260], [-92, 236], [-92, 200]]],
        lockLines: [[[14, 62], [-20, 98], [-60, 120], [-88, 150], [-94, 200], [-94, 236]]],
        neck: [[-40, 64, 1], [-38, 84], [-42, 102], [-48, 114, 1], [16, 114, 1], [18, 30, 1]],
        neckShade: [[-44, 70], [-28, 68], [-10.5, 62], [8, 49.5], [12.5, 39], [24, 40], [24, 72], [0, 80], [-30, 80]],
        skin: [[-56, -70], [-71, -43.5], [-74, -26.5], [-71.5, -13], [-69, -2.5], [-71.5, 12], [-76.5, 28], [-80.5, 36, 1], [-75, 41.5], [-70.5, 44, 1], [-71, 49.5], [-68.5, 53.5, 1], [-70, 57], [-67, 61], [-66.5, 65.5], [-60.5, 70], [-47.5, 71], [-28, 68], [-10.5, 62], [0.5, 56.5], [8, 49.5], [12.5, 39, 1], [30, 0], [20, -70]],
        eye: EYE_SIDE, look: [-2, 5],
        brow: [[-72, -33], [-63, -38.5], [-52, -39.5], [-42, -36]],
        mouth: [[-69, 53.8], [-65, 55], [-61.5, 54.4]],
        blush: [-46, 34, 3],
        ear: [[4, -5, 1], [10.5, -10.5], [20, -8], [26, 2], [26, 18.5], [21.5, 33.5], [16, 43], [11, 41.5], [8, 32.5], [5.5, 16.5, 1]],
        earLines: [[[8, -2], [15, -4.5], [21, 2], [21.5, 16.5], [18, 30.5]], [[8.5, 10], [14, 14.5], [14.5, 26]]],
        wisp: [[-14, -36, 1], [-12, -8], [-9, 16], [-4, 36, 1], [-2, 14], [0, -10], [4, -34, 1]],
        clip: Cel.move([[64, -37], [67, -44], [74, -46], [79, -41], [85, -43], [90, -37], [88, -30], [80, -27], [72, -26], [65, -28], [62, -32]], -58, 0),
        clipDx: -58,
    };


    // ---- K2: lost profile (her head 105°, her body 128°): the brow and the nose's point on the
    // contour, the eye behind the cheek with only its lashes past it, a long jaw line from the ear
    // down to the chin; the ear halfway across the head
    TK[2] = {
        ...TK[3], th: 105, eye: null, mouth: [[-59.5, 54.5], [-56.5, 55.4]],
        lash: [[-53, -1], [-61, 1.5], [-70, 6]], lash2: [[-56, -7], [-66, -9.5]],
        brow: [[-62, -36], [-55, -39.5], [-46, -38.5]], blush: [-46, 32, 2],
        hair: [[-60, -120], [-20, -148], [20, -152], [60, -142], [96, -118], [122, -80], [132, -34], [134, 10], [137, 60], [144, 130], [156, 200], [172, 262], [194, 318, 1], [176, 326], [182, 380, 1], [164, 384], [170, 430, 1],
            [30, 430, 1], [24, 340], [16, 250], [10, 170], [6, 110], [4, 62], [6, 42], [8, 20], [8, 0], [4, -12], [-8, -26], [-24, -34], [-38, -38], [-50, -38],
            [-60, -18, 1], [-64, -36], [-76, -22, 1], [-80, -44], [-92, -38, 1], [-92, -62], [-84, -96]],
        hairShade: [[[100, -20], [132, -34], [134, 10], [137, 60], [144, 130], [156, 200], [172, 262], [194, 318], [176, 326], [182, 380], [164, 384], [170, 430], [110, 430], [100, 300], [90, 150], [80, 40]]],
        hairLines: [[[-40, -110], [-62, -72], [-74, -48]], [[0, -128], [-22, -88], [-32, -50]], [[60, -122], [46, -72], [30, -34]], [[100, -92], [98, -30], [104, 40], [112, 140], [128, 250], [150, 340]],
            [[50, -36], [48, 60], [56, 180], [70, 300], [86, 420]], [[20, 120], [28, 240], [42, 380]], [[124, 0], [128, 100], [142, 190], [164, 270]]],
        torso: [[-30, 94], [-56, 102], [-76, 116], [-88, 140], [-92, 180], [-88, 235], [-84, 300], [-84, 360], [-86, 430, 1], [100, 430, 1], [100, 94, 1]],
        torsoShade: [[[-92, 184], [-88, 235], [-84, 258], [-66, 248], [-70, 210], [-80, 198]], [[-10, 120], [4, 200], [14, 300], [24, 430], [6, 430], [-4, 300], [-12, 200]]],
        collar: [[[-12, 90, 1], [-30, 96], [-50, 104], [-66, 114], [-70, 124], [-52, 127], [-34, 119], [-16, 108, 1]]],
        sleeve: [[-28, 102, 1], [-54, 104], [-80, 118], [-98, 144], [-102, 178], [-96, 206, 1], [-66, 216], [-36, 210, 1], [-28, 182], [-26, 142]],
        sleeveShade: [[[-36, 210], [-28, 182], [-26, 142], [-40, 152], [-50, 190], [-62, 214]]],
        sleeveLines: [[[-32, 108], [-58, 110], [-80, 126]], [[-90, 188], [-91, 200]], [[-76, 198], [-76, 210]], [[-60, 199], [-59, 211]], [[-100, 158], [-100, 174]]],
        cuff: [[-98, 200, 1], [-36, 206, 1], [-35, 218, 1], [-99, 212, 1]],
        arm: [[-93, 210, 1], [-95, 280], [-93, 350], [-89, 440, 1], [-56, 440, 1], [-55, 350], [-51, 280], [-42, 214, 1]],
        armShade: [[[-95, 212], [-42, 216], [-42, 228], [-95, 226]]],
        lock: [[2, 34, 1], [-10, 62], [-32, 88], [-60, 104], [-86, 120], [-104, 146], [-110, 190], [-108, 240], [-102, 264, 1], [-98, 236], [-97, 196], [-96, 160], [-86, 138], [-62, 122], [-36, 108], [-14, 90], [4, 72], [10, 46, 1]],
        lockShade: [[[-110, 200], [-102, 264], [-99, 236], [-99, 200]]],
        lockLines: [[[-8, 62], [-40, 98], [-80, 124], [-102, 160], [-104, 210], [-104, 240]]],
        neck: [[-34, 66, 1], [-32, 84], [-36, 102], [-44, 114, 1], [16, 114, 1], [16, 30, 1]],
        neckShade: [[-38, 70], [-30, 68], [-18, 60], [-8, 50], [-4, 42], [16, 42], [16, 72], [-4, 80], [-30, 80]],
        skin: [[-50, -70], [-62, -44], [-65, -28], [-62, -14], [-59, -4], [-61, 8], [-64, 20], [-69, 32, 1], [-64, 37], [-62, 44], [-60, 52], [-56, 60], [-50, 67], [-42, 72, 1], [-30, 68], [-18, 60], [-8, 50], [-4, 42, 1], [14, 0], [6, -70]],
        ear: [[4, -5, 1], [10.5, -10.5], [20, -8], [26, 2], [26, 18.5], [21.5, 33.5], [16, 43], [11, 41.5], [8, 32.5], [5.5, 16.5, 1]].map((p) => [-5 + (p[0] - 15) * 0.85, p[1], p[2]]),
        earLines: [[[8, -2], [15, -4.5], [21, 2], [21.5, 16.5], [18, 30.5]], [[8.5, 10], [14, 14.5], [14.5, 26]]].map((l) => l.map((p) => [-5 + (p[0] - 15) * 0.85, p[1]])),
        wisp: [[-32, -36, 1], [-30, -8], [-27, 16], [-22, 36, 1], [-20, 14], [-18, -10], [-14, -34, 1]],
        clip: Cel.move([[64, -37], [67, -44], [74, -46], [79, -41], [85, -43], [90, -37], [88, -30], [80, -27], [72, -26], [65, -28], [62, -32]], -83, 0), clipDx: -83,
    };

    // one drawing of the turn, in the close-up's units (g already set where the close-up stands)

    const CUH = (() => {
        const wideN = (spec) => spec.map((q) => (q[0] > 99 ? [99 + (q[0] - 99) * 1.3, q[1], q[2]] : q));
        const FACE = [[-58, -72], [-72, -44], [-75, -12], [-74.5, 8], [-70, 30], [-58, 50], [-39, 65.5], [-18, 72.5], [4, 69.5], [29, 61], [52, 48], [65, 34], [70, 8], [70, -32], [52, -70], [0, -82]];
        const EAR = [[66, 4, 1], [73, -5], [83, 0], [87, 16], [83, 33], [74, 43], [66, 37, 1]];
        const BACK_SHADE = [[-70, 44], [-74, 120], [-84, 220], [-92, 430], [110, 430], [102, 220], [94, 120], [96, 40], [60, 20], [-40, 30]];
        const LOCK_FAR = [[-74, -46, 1], [-86, -22], [-93, 8], [-94, 34], [-89, 54], [-81, 66, 1], [-77, 44], [-73, 20], [-70, -4], [-68, -30, 1]];
        const WISP = [[54, -40, 1], [56.5, -12], [59.5, 12], [63, 34, 1], [66.5, 10], [69.5, -14], [72, -40, 1]];
        const CLIP = [[64, -37], [67, -44], [74, -46], [79, -41], [85, -43], [90, -37], [88, -30], [80, -27], [72, -26], [65, -28], [62, -32]];
        const FRINGE_EDGE = [
                [-80, -52], [-73, -38], [-64.5, -21, 1],
                [-58, -34], [-54, -50], [-52, -61, 1],
                [-45, -44], [-39, -26], [-36, -12, 1], [-32, -24], [-30, -36, 1], [-26.5, -20], [-21, -3, 1], [-15.5, -20], [-13, -35, 1], [-9, -22], [-4, -9, 1],
                [3, -24], [12, -46], [20, -65, 1],
                [32, -52], [41, -36], [46, -20, 1], [50, -32], [53, -45, 1], [57.5, -28], [61, -12, 1], [65, -28], [70, -40], [80, -36],
            ];
        const CAP_TOP = [[112, -42], [113, -70], [94, -110], [58, -139], [20, -149], [-14, -150], [-56, -139], [-90, -108], [-106, -66], [-104, -44]];
        const STRANDS = [
                [[-52, -61], [-53, -84], [-45, -108]], [[-30, -36], [-31, -58], [-27, -80]],
                [[-13, -35], [-12, -58], [-9, -80]], [[20, -65], [22, -90], [27, -113]], [[53, -45], [61, -68], [64, -92]],
            ];
        const LIGHTS = [
                [[-95, -78, 1], [-83, -108], [-56, -132, 1], [-65, -111], [-79, -88]],
                [[-36, -134, 1], [-8, -143], [26, -139, 1], [-6, -130]],
                [[45, -135, 1], [76, -121], [99, -93, 1], [77, -107], [60, -121]],
                [[108, -30, 1], [114, 20], [110, 74, 1], [104, 20]],
            ];
        const LIGHTS2 = [
                [[-88, -64, 1], [-80, -85], [-66, -101, 1], [-73, -87], [-82, -70]],
                [[-20, -124, 1], [0, -128.5], [18, -125, 1], [0, -122.5]],
                [[65, -107, 1], [82, -97], [93, -80, 1], [81, -91], [70, -100]],
            ];
        const FLOW = [
                [[-40, -122], [-46, -94], [-45, -70]], [[-21, -128], [-23, -100], [-21.5, -66], [-21, -34]],
                [[40, -124], [43, -96], [45.5, -66], [46, -44]], [[70, -106], [69, -82], [64, -56], [61.5, -36]],
                [[-33, -30], [-35, -22], [-35.5, -16]], [[-7, -28], [-5.5, -20], [-4.5, -14]], [[43, -40], [45, -31], [45.5, -25]],
                [[88, -86], [92, -64], [90, -48]], [[-86, -70], [-90, -52], [-87, -42]],
            ];
        const STRAND_SHADE = [
                [[-36, -12, 1], [-32.5, -23], [-30, -36, 1], [-33.6, -27], [-35.6, -18]],
                [[-21, -3, 1], [-16, -19], [-13, -35, 1], [-17.2, -24], [-20.2, -10]],
                [[-4, -9, 1], [2.5, -23], [12, -46], [20, -65, 1], [8.5, -44], [-0.5, -24]],
                [[46, -20, 1], [49.6, -31], [53, -45, 1], [49, -36], [46.6, -26]],
                [[61, -12, 1], [64.6, -27], [70, -40], [80, -36, 1], [69, -34.5], [64, -24]],
            ];
        const TUFTS = [
                [[19, -143, 1], [20.5, -156], [28, -166], [41, -170, 1], [32.5, -162.5], [27.5, -153], [26.5, -143, 1]],
            ];
        const BACK_LINES = [
                [[112, -30], [116, 40], [112, 110], [116, 190], [124, 262], [130, 340]], [[101, 28], [104, 86], [101, 150], [104, 214]],
                [[-101, -18], [-105, 44], [-100, 104], [-104, 176], [-110, 262]], [[-92, 64], [-95, 124], [-99, 204]], [[-84, 150], [-88, 220], [-93, 300]],
            ];
        const BACK_TOP = [[-14, -152], [20, -151], [56, -142], [90, -118], [112, -80]], BACK_FAR = [[-110, 10], [-112, -24], [-108, -66], [-90, -112], [-54, -142]];
        const BACK_REST = [...BACK_TOP,
                [122, -34], [125, 10], [124, 34], [123, 56, 1], [122.5, 64], [122, 72, 1], [120, 104], [120, 150, 1], [120, 158], [120.5, 168, 1], [123, 210], [127, 256, 1], [128, 266], [129, 284, 1], [132.5, 345], [134, 430, 1],
                [-118, 430, 1], [-116, 320], [-110, 220], [-104, 150], [-104, 100], [-107, 50], ...BACK_FAR];
        const BACK_GUST = [...BACK_TOP,
                [124, -34], [131, 8], [156, 36], [194, 50, 1], [162, 72], [134, 74, 1], [172, 116], [240, 146, 1], [190, 170], [146, 174, 1], [192, 226], [264, 246, 1], [214, 276], [166, 290, 1], [200, 352], [240, 430, 1],
                [-58, 430, 1], [-64, 320], [-76, 220], [-88, 150], [-98, 100], [-106, 50], ...BACK_FAR];
        const TIPS = [8, 12, 16];
        const NECK = [[-7, 60, 1], [-6, 80], [-9, 98, 1], [42, 100, 1], [39, 80], [38, 50, 1]];
        const TORSO = [[-17, 168, 1], [-44, 177], [-70, 188], [-86, 200, 1], [-80, 236], [-74, 270, 1], [-78, 298], [-73, 330], [-60, 372], [-52, 410], [-50, 470], [-52, 600, 1], [96, 600, 1], [92, 470], [90, 410], [96, 360], [104, 300, 1], [108, 250], [112, 204, 1], [80, 188], [38, 172, 1]];
        const SLEEVE_NEAR = wideN([[80, 188, 1], [104, 195], [127, 211], [141, 238], [143, 268], [137, 292, 1], [100, 301, 1], [97, 272], [101, 242], [99, 214]]);
        const CUFF_NEAR = wideN([[139, 288, 1], [99, 297.5, 1], [100, 309, 1], [140, 299.5, 1]]);
        const ARM_NEAR = wideN([[135, 300, 1], [137, 360], [135, 430], [129, 500], [125, 600, 1], [97, 600, 1], [99, 500], [101, 430], [103, 360], [103, 304, 1]]);
        const ARM_NEAR_HOLD = [[145.8, 300, 1], [149, 350], [156, 410], [166, 462], [172, 492, 1], [126, 502, 1], [122, 462], [112, 410], [106, 350], [104.2, 304, 1]];
        const LOCK_NEAR = [[78, 22, 1], [88, 60], [97, 110], [101, 160], [99, 200], [95, 232, 1], [92, 214, 1], [88, 236], [83, 256, 1], [82, 215], [79, 170], [73, 122], [65, 80], [58, 44, 1]];
        const LOCK_NEAR_SHADE = [[97, 110], [101, 160], [99, 200], [95, 232, 1], [93.5, 200], [94, 160], [90.5, 112]];
        const LOCK_NEAR_LINES = [[[70, 58], [78, 108], [84, 162], [86, 214]], [[80, 52], [88, 100], [91, 140]]];
        const COLLAR_L = [[-18, 164, 1], [-38, 172], [-56, 186], [-60, 200], [-44, 208], [-20, 210], [-4, 204, 1], [-12, 186]];
        const COLLAR_R = [[38, 170, 1], [60, 178], [80, 194], [82, 210], [58, 220], [22, 220], [-4, 204, 1], [20, 190]];
        const BOW = [
        [[-5, 207, 1], [-24, 196], [-31, 208], [-23, 220, 1]], [[-3, 207, 1], [18, 198], [25, 210], [16, 222, 1]],
        [[-7, 210, 1], [-12, 226], [-17, 240, 1], [-12.5, 238, 1], [-9, 245, 1], [-5, 228], [-2, 214, 1]], [[-2, 211, 1], [3, 228], [8, 243, 1], [11.5, 238, 1], [16, 238, 1], [9, 224], [3, 212, 1]],
        ];
        return { FACE, EAR, BACK_SHADE, LOCK_FAR, WISP, CLIP, FRINGE_EDGE, CAP_TOP, STRANDS, LIGHTS, LIGHTS2, FLOW, STRAND_SHADE, TUFTS, BACK_LINES, BACK_REST, BACK_GUST, TIPS,
            NECK, TORSO, SLEEVE_NEAR, CUFF_NEAR, ARM_NEAR, ARM_NEAR_HOLD, LOCK_NEAR, LOCK_NEAR_SHADE, LOCK_NEAR_LINES, COLLAR_L, COLLAR_R, BOW };
    })();
    const DEG = Math.PI / 180, TH0 = 35 * DEG;
    const SURF = {
        eyeN: (xo) => 43 - 0.327 * (xo - 20.5), eyeF: (xo) => 43 - 0.327 * (-xo - 20.5),
        browN: (xo) => 48 - 0.327 * (xo - 20.5), browF: (xo) => 48 - 0.327 * (-xo - 20.5),
        nose: () => 62, mouth: () => 45, face: (xo) => 50 * Math.sqrt(Math.max(0, 1 - (xo / 90) ** 2)) - 10,
        ear: () => -5, clip: () => -10, wisp: () => 10, fringe: (xo) => 62 - 0.0045 * xo * xo,
    };
    // the warp from the close-up (35°) to th degrees: w(group, spec), group a surface's name, 'shell',
    // 'farc', or a function of the point giving one
    function headWarp(thDeg) {
        const th = thDeg * DEG, c = Math.cos(th), s = Math.sin(th), d = th - TH0;
        const cyl = (x, R) => 8 + R * Math.sin(Math.asin(clamp((x - 8) / R, -1, 1)) - d);
        // the hair's shell: an ellipse 132 across and 113 deep about (−10, −14.5), fitted on the close-up
        // and the profile; its outline is carried to the new one, the points inside it in proportion
        const shellC = 8 - 10.2 * c + 14.5 * s, shellK = Math.sqrt(132 * 132 * c * c + 113.5 * 113.5 * s * s) / 126;
        const px = (x, grp) => {
            if (!d) return x;
            if (grp === 'shell') return shellC + (x - 8) * shellK;
            if (grp === 'farc') return cyl(x, 83);
            const zf = SURF[grp];
            let xo = (x - 8) / Math.cos(TH0);
            for (let i = 0; i < 10; i++) xo = (x - 8 + zf(xo) * Math.sin(TH0)) / Math.cos(TH0);
            return 8 + xo * c - zf(xo) * s;
        };
        const w = (grp, spec) => (d ? spec.map((p) => [px(p[0], typeof grp === 'function' ? grp(p) : grp), p[1], p[2]]) : spec);
        w.x = px;
        // the front hair: on the forehead in the middle, on the shell at the sides
        w.front = (spec) => spec.map((p) => { const u = clamp((Math.abs(p[0] - 8) - 58) / 28); return [lerp(px(p[0], 'fringe'), px(p[0], 'shell'), u), p[1], p[2]]; });
        // an eye and its brow
        w.eye = (E, ge, gb) => {
            const m = (sp) => sp && w(ge, sp), k = (px(E.iris.x + 3, ge) - px(E.iris.x - 3, ge)) / 6;
            return { ...E, upper: m(E.upper), lower: m(E.lower), shut: m(E.shut), lowerLine: m(E.lowerLine), crease: m(E.crease), brow: E.brow && w(gb, E.brow),
                flicks: E.flicks?.map(m), shutLashes: E.shutLashes?.map(m), iris: { ...E.iris, x: px(E.iris.x, ge), rx: E.iris.rx * k },
                lights: E.lights?.map((h) => ({ ...h, x: h.x * k, rx: h.rx * Math.max(0.6, k) })) };
        };
        return w;
    }
    // the long hair's fall: points below the neck carried sideways (far edge by L, near by R), and
    // the swing behind the turn (the close-up's gust drawing, its locks out to screen-right)
    const fall = (spec, L, R, yL = [30, 220]) => spec.map((p) => { const u = p[0] < 10 ? smooth(yL[0], yL[1], p[1]) : smooth(30, 220, p[1]); return [p[0] + u * (p[0] < 10 ? L : R), p[1], p[2]]; });
    function cuHair(g, w, st) {
        const a = st.swing ? Math.min(1.15, st.swing / 60) : 0, ph = st.ph ?? 0;
        const top = (p) => (p[1] < 60 ? 'shell' : null);
        const wb = (spec) => fall(w((p) => top(p) ?? 'shell', spec).map((q, i) => (spec[i][1] < 60 ? q : [lerp(q[0], spec[i][0], smooth(40, 110, spec[i][1])), q[1], q[2]])), st.fallL ?? 0, st.fallR ?? 0, st.fallY);
        CUH.TUFTS.forEach((t, i) => Cel.piece(g, { shape: w('shell', t), fill: C.hair, seed: 'ctf' + i, line: { w: Cel.FINE } }));
        let shape = Cel.mix(CUH.BACK_REST, CUH.BACK_GUST, a);
        if (a) CUH.TIPS.forEach((k, i) => {
            const dx = a * 9 * Math.sin(ph + i * 2.1), dy = a * 13 * Math.sin(ph * 0.8 + i * 1.3 + 1);
            shape[k] = [shape[k][0] + dx, shape[k][1] + dy, 1];
            for (const j of [k - 1, k + 1]) shape[j] = [shape[j][0] + dx * 0.5, shape[j][1] + dy * 0.5];
        });
        shape = wb(shape);
        Cel.piece(g, {
            shape, fill: C.hair, seed: 'cbh',
            shade: [[wb(CUH.BACK_SHADE), C.hairDark], [wb(CUH.LIGHTS[3]), C.hairLight]],
            inside: (gg) => CUH.BACK_LINES.forEach((l, i) => Cel.line(gg, wb(l), { w: Cel.FINE, color: C.strand, seed: 'cbs' + i, taper: [0.3, 0.3], tip: 0.2 })),
        });
        Cel.fill(g, w('shell', [[19.6, -143, 1], [19.9, -149, 1], [26.6, -149, 1], [25.9, -143, 1]]), C.hair);
        return shape;
    }
    function cuFace(g, w, st) {
        const fg = (p) => (p[1] < -40 ? 'fringe' : p[0] > -17 ? 'face' : 'farc');
        Cel.piece(g, { shape: w('ear', CUH.EAR), fill: C.skin, seed: 'cer' });
        Cel.line(g, w('ear', [[73, 3], [80, 10], [80, 24], [73, 33]]), { w: Cel.FINE, seed: 'cer1', taper: [0.25, 0.3] });
        Cel.line(g, w('ear', [[75, 13], [77, 20], [74.5, 27]]), { w: Cel.FINE, seed: 'cer2', taper: [0.4, 0.4] });
        const face = st.face ?? w(fg, CUH.FACE);
        Cel.piece(g, { shape: face, fill: C.skin, seed: 'cfc' });
        g.save();
        Cel.within(g, face, () => {
            const bw = Math.max(Cel.local(g, Cel.FINE), 1.9), prof = (u) => 0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, 0.1 + u));
            if (!st.noFar) Cel.line(g, w('browF', Akane.EYE_FAR.brow), { wLocal: bw, profile: prof, color: C.strand, seed: 'cbwf', taper: [0.15, 0.4], tip: 0.3 });
            else if (st.farBrow) Cel.line(g, st.farBrow, { wLocal: bw, profile: prof, color: C.strand, seed: 'cbwf', taper: [0.4, 0.15], tip: 0.3 });
            Cel.line(g, w('browN', Akane.EYE_NEAR.brow), { wLocal: bw, profile: prof, color: C.strand, seed: 'cbwn', taper: [0.15, 0.4], tip: 0.3 });
            if (!st.noNose) Cel.line(g, w('nose', [[-27, 32.5], [-31, 39.5, 1], [-27, 40.8]]), { w: Cel.FINE, seed: 'cns', taper: [0.4, 0.2] });
            Cel.line(g, st.mouth ?? w('mouth', [[-24, 54], [-17, 55.8], [-10, 53.6]]), { w: Cel.FINE, seed: 'cmo', taper: [0.25, 0.25] });
            Cel.line(g, w('mouth', [[-19.5, 61.4], [-16.6, 62.2], [-13.6, 61.2]]), { w: Cel.FINE * 0.8, color: C.mouth, seed: 'clp', taper: [0.4, 0.4] });
            const bw2 = Math.max(Cel.local(g, Cel.FINE * 1.15), 0.95);
            Cel.blush(g, w.x(37, 'face'), 41, { color: C.blush, n: 3, len: 7, gap: 5 * (st.blushK ?? 1), wLocal: bw2 });
            if (!st.noFar) Cel.blush(g, w.x(-58, 'farc'), 38, { color: C.blush, n: 2, len: 6.5, gap: 4.5, wLocal: bw2 });
            const es = { noBrow: true, open: st.open ?? 0.52, look: st.look ?? [1.5, 5], lightT: st.t };
            if (!st.noFar) Cel.eye(g, w.eye(Akane.EYE_FAR, 'eyeF', 'browF'), { ...es, look: [es.look[0] * 0.7, es.look[1]] });
            Cel.eye(g, w.eye(Akane.EYE_NEAR, 'eyeN', 'browN'), es);
        });
        g.restore();
    }
    function cuFront(g, w, st) {
        const f = w.front;
        if (!st.noFar) Cel.piece(g, { shape: w('shell', CUH.LOCK_FAR), fill: C.hair, seed: 'clf' });
        Cel.piece(g, { shape: w('wisp', CUH.WISP), fill: C.hair, seed: 'cwp' });
        const edge = f(CUH.FRINGE_EDGE);
        Cel.fill(g, [...w('shell', CUH.CAP_TOP).map((p) => [p[0], p[1], 1]), ...edge], C.hair);
        CUH.STRAND_SHADE.forEach((sh) => Cel.fill(g, f(sh), C.hairDark));
        CUH.LIGHTS.slice(0, 3).forEach((l) => Cel.fill(g, f(l), C.hairLight));
        CUH.LIGHTS2.forEach((l) => Cel.fill(g, f(l), C.hairLight));
        Cel.line(g, edge, { seed: 'cfr' });
        CUH.STRANDS.forEach((s, i) => Cel.line(g, f(s), { w: Cel.FINE, color: C.strand, seed: 'cfs' + i, taper: [0.05, 0.7], tip: 0.15 }));
        CUH.FLOW.forEach((s, i) => Cel.line(g, f(s), { w: Cel.FINE, color: C.strand, seed: 'cfl' + i, taper: [0.35, 0.5], tip: 0.12 }));
        Cel.piece(g, { shape: w('clip', CUH.CLIP), fill: C.clip, shade: [[w('clip', [[60, -31], [72, -29.5], [91, -33], [91, -22], [60, -22]]), C.clipShade]], seed: 'ccp', line: { w: Cel.FINE } });
    }


    const legAng = (sd, H, th, kn, be) => {
        const a = th * DEG, b = (th - kn) * DEG, p = be * DEG, o2 = sd * 0.16;
        const K = add([sd * 0.066, H[1], H[2]], [0, -0.39 * Math.cos(a), 0.39 * Math.sin(a)]), A = add([sd * 0.07, K[1], K[2]], [0, -0.378 * Math.cos(b), 0.378 * Math.sin(b)]);
        return { hip: H, knee: K, ankle: A, toe: [Math.sin(o2) * Math.cos(p), Math.sin(p), Math.cos(o2) * Math.cos(p)], top: [-Math.sin(o2) * Math.sin(p), Math.cos(p), -Math.cos(o2) * Math.sin(p)] };
    };
    // the floor points of a posed foot: the heel's, the ball's, the toes' (her metres)
    const footOn = (Lg) => {
        const be = Math.asin(clamp(Lg.toe[1], -1, 1)), rel = (y, z) => [Lg.ankle[0], Lg.ankle[1] + y * Math.cos(be) + z * Math.sin(be), Lg.ankle[2] - y * Math.sin(be) + z * Math.cos(be)];
        return { heel: rel(-0.072, -0.035), ball: rel(-0.072, 0.13), toe: rel(-0.062, 0.186) };
    };
    // both legs from their angles, the pelvis' height set so that the stance foot is on the
    // floor; both: the other foot pitched so that its toes are on it too (the heel up)
    const lowOf = (Lg) => { const f = footOn(Lg); return Math.min(f.heel[1], f.ball[1], f.toe[1]); };
    const walkLegs = (R, Lf, stance, both = false) => {
        const mk = (hy, r = R, l = Lf) => [legAng(1, [0.085, hy, 0], ...r), legAng(-1, [-0.085, hy, 0], ...l)];
        const si = stance === 'R' ? 0 : 1, hy = 0.84 - lowOf(mk(0.84)[si]);
        let r = R, l = Lf;
        if (both) {
            const q0 = si ? R : Lf;
            let lo = -80, hi = 30;
            for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, q = [q0[0], q0[1], m], L2 = si ? mk(hy, q, Lf)[0] : mk(hy, R, q)[1]; if (lowOf(L2) < 0) lo = m; else hi = m; }
            if (si) r = [R[0], R[1], hi]; else l = [Lf[0], Lf[1], hi];
        }
        return { hy, legs: mk(hy, r, l) };
    };
    // an arm hanging and swinging (a forward, rad) from the shoulder: the wrist's place from it,
    // the hand easy, the palm to the thigh, the back of the hand out and a little back
    const hangArm = (sd, a, bend = 0.22) => {
        const E = [sd * 0.016, -0.265 * Math.cos(a), 0.265 * Math.sin(a)], W = add(E, [sd * 0.008, -0.232 * Math.cos(a + bend), 0.232 * Math.sin(a + bend)]);
        return { Wrel: W, hand: { u: unit(add(sub(W, E), [0, 0, 0.05])), w: [sd, 0, -0.3], pose: 'open', swivel: [sd * 0.3, -0.3, -1] } };
    };
    // seiza: knelt on her heels, the shins on the mat, the feet's tops on it and their soles up,
    // the toes in a little
    const SEIZA = (sd, hy = 0.22, hz = 0) => ({ hip: [sd * 0.085, hy, hz], knee: [sd * 0.07, 0.055, 0.36], ankle: [sd * 0.072, 0.078, -0.02], toe: unit([-sd * 0.1, -0.2, -0.97]), top: unit([0, -0.98, 0.2]) });
    const SQUAT = (sd) => ({ hip: [sd * 0.085, 0.36, -0.02], knee: [sd * 0.08, 0.32, 0.36], ankle: [sd * 0.075, 0.14, 0.03], toe: [Math.sin(sd * 0.12) * Math.cos(-28 * DEG), Math.sin(-28 * DEG), Math.cos(sd * 0.12) * Math.cos(-28 * DEG)], top: [0, Math.cos(28 * DEG), Math.sin(28 * DEG)] });
    const HANDS_LAP = [{ W: [0.1, 0.29, 0.2], hand: { u: [0.05, -0.35, 1], w: [0.15, 1, 0.3], pose: 'flat', swivel: [0.5, -0.2, -1] } }, { W: [-0.1, 0.29, 0.2], hand: { u: [-0.05, -0.35, 1], w: [-0.15, 1, 0.3], pose: 'flat', swivel: [-0.5, -0.2, -1] } }];
    // the drawings: k at which each starts, its pose (o.pose and the head's), where the left

    // still skin (warm, cooled a little towards the light), not the lavender the night grade turns
    // a pale paint (the close-up's rule, beamCol); the same for the cream soles of her sandals
    const WARM = new Set(['skin', 'skinShade', 'nail', 'blush', 'mouth', 'sole', 'soleShade', 'soleEdge'].map((n) => P.C(HEX[n]).map(Math.round).join()));
    const skinKept = (L) => (col, k) => {
        const v = L(col, k), c = typeof col === 'string' ? P.C(col) : col;
        if (!Array.isArray(c) || !WARM.has(c.slice(0, 3).map(Math.round).join())) return v;
        const Y = (a) => 0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2], s = Y(v) / Math.max(1, Y(c));
        return c.slice(0, 3).map((x, i) => x * s + (v[i] - x * s) * 0.18);
    };

    // ================================================================== the solo's views
    // (everything above is copied from cast/akanefig.js: her build, her 3D figure (fig3, with hooks:
    // o.head2d, o.before, o.after, o.behind, o.dry), the turn's head drawings and the close-up's
    // head turned; keep them in step with it)
    const DEG2 = Math.PI / 180;
    const inHead = (spec, dx = 0, kx = 1, cx = 0) => spec.map((p) => { const x = p[0] * 1.075 + 6.25; return [cx + (x - cx) * kx + dx, p[1] * 1.075 - 87.2, p[2]]; });
    // the lock over her near shoulder: its root goes with her head (r), its fall with her body (b)
    const lockAt = (spec, r, bdx) => spec.map((p) => [p[0] + lerp(r, bdx, clamp((p[1] - 40) / 120)), p[1], p[2]]);
    let C = Akane.C;                            // the close-up's paints, lit for the shot while a head is drawn
    const eyeLit = (E) => (E ? { ...E, col: C } : E);
    const G = (name) => { try { return eval(`typeof ${name} !== 'undefined' ? ${name} : null`); } catch (e) { return null; } };
    const litPal = (L) => Object.fromEntries(Object.entries(Akane.C).map(([k, v]) => [k, typeof v === 'string' && v[0] === '#' ? P.css(L(P.C(v), 0.3)) : v]));
    const RC = G('Riku')?.C ?? {};
    const PH = { foam: RC.foam ?? '#f08c3a', foamShade: RC.foamShade ?? '#c9642a', foamLight: RC.foamLight ?? '#f9b168', shell: RC.shell ?? '#3a3a44', shellLight: RC.shellLight ?? '#6f7180', band: RC.band ?? '#b9bcc6', bandShade: RC.bandShade ?? '#7c8090' };
    const WSZ = G('Walkman')?.SIZE ?? { w: 0.088, h: 0.112, d: 0.03 };

    // ---------------------------------------------------------------- cameras
    // the set's own camera for each view (Hand3 sees her arms through it), lowered by lift when her
    // ground is above the set's (kneeling on the bench, the ground's terrace)
    const lifted = (c, lift) => {
        if (!c || !lift) return c;
        const E = c.eye, f = c.fwd;
        return P.camera({ eye: [E[0], E[1] - lift, E[2]], target: [E[0] + f[0], E[1] - lift + f[1], E[2] + f[2]], f: c.F, cx: c.cx, cy: c.cy, level: false });
    };
    // (her ground's height in the set: the bench top, the deck, the mound; the shot passes it as y)
    const groundY = (view, o) => {
        if (view === 'window') return o.y ?? 0.44;
        if (view === 'sit') return o.y ?? 0;
        if (view === 'groundDawn') return o.y ?? G('Town')?.VIEWS?.groundDawn?.marks?.y ?? 0;
        return o.y ?? 0;
    };
    const setCam = (view, o) => {
        const lift = groundY(view, o);
        if (o.camera) return lifted(o.camera, lift);
        try {
            if (view === 'crouch') return G('Journey').cam('pierClose');
            if (view === 'window') return lifted(G('Night').cam('train'), lift);
            if (view === 'floor') return G('VideoShop').cam('night');
            if (view === 'chest') return G('Konbini').cam('chest');
            if (view === 'barrier') return G('Crossing').cam('barrier');
            if (view === 'sit') return lifted(G('Night').cam('roof'), lift);
            if (view === 'groundDawn') return lifted(G('Town').cam('groundDawn'), lift);
        } catch (e) { return null; }
        return null;
    };

    // (no set camera: one made from the shot's camera function, which carries its eye and its
    // forward: the picture's middle and its scale are where a point ahead of the eye lands)
    const camFromFn = (f, lift = 0) => {
        if (!f || !f.eye || !f.fwd) return null;
        const E = f.eye, d = f.fwd, q = f(E[0] + d[0], E[1] + d[1] - lift, E[2] + d[2]);
        return lifted(P.camera({ eye: E, target: [E[0] + d[0], E[1] + d[1], E[2] + d[2]], f: q[2], cx: q[0], cy: q[1], level: false }), lift);
    };

    // ---------------------------------------------------------------- her headphones (his), on her head
    // In her head's own metres (authored upright, as hd() takes them): the cups over her ears, outside
    // the hair (the hair goes under the band and under the pads), the band over the crown. The
    // model sheet's: small orange foam pads in shallow dark shells, a steel band (rikufig.js).
    const CUPS = { x: 0.106, y: 1.416, z: -0.016, r: 0.027 };
    const FOAMP = [[0, 0.86], [-0.002, 0.95], [-0.0045, 1.0], [-0.0075, 0.99], [-0.0098, 0.92], [-0.0112, 0.78], [-0.0118, 0.45], [-0.0118, 0]];
    const SHELLP = [[-0.0022, 1.0], [-0.0012, 1.08], [0.0012, 1.1], [0.005, 1.08], [0.0088, 1.0], [0.0115, 0.84], [0.0128, 0.55], [0.0132, 0]];
    const bandAt = (u) => { const a = Math.PI * u; return [CUPS.x * Math.cos(a) * (1 + 0.02 * Math.sin(a)), CUPS.y + 0.03 + 0.142 * Math.sin(a), CUPS.z + 0.006 * Math.sin(a)]; };
    const cupC = (sd) => [sd * CUPS.x, CUPS.y, CUPS.z];
    // which of the two cups the head hides (its pad's outer face turned from the camera)
    const cupFar = (A, sd) => dot(A.hdDir([sd, 0, 0]), unit(sub(A.eye, A.hd(cupC(sd))))) < -0.2;
    function drawPhones(A, L, which) {
        const { g, X, pj, hd, hdDir, mesh, cells, solid, paint, lightK, Lo, LW, FW, INK } = A;
        const col = (c, k = 0.3) => P.css(L(P.C(c), k));
        const cup = (sd) => {
            const c = hd(cupC(sd)), n = hdDir([sd, 0, 0]), a = hdDir([0, 1, 0]), b = hdDir([0, 0, 1]);
            const ring = (prof) => (u, v) => { const [t, rr] = crow(prof, u), q = v * TAU; return add(add(c, mul(n, t)), add(mul(a, rr * CUPS.r * Math.cos(q)), mul(b, rr * CUPS.r * Math.sin(q)))); };
            const fF = ring(FOAMP), fS = ring(SHELLP), mF = add(c, mul(n, -0.005)), mS = add(c, mul(n, 0.005));
            const F = mesh(fF, 8, 32, null, (u, v) => sub(fF(u, v), mF)), S = mesh(fS, 8, 32, null, (u, v) => sub(fS(u, v), mS)), FU = cells(F), SU = cells(S);
            const foam = () => { solid([FU], col(PH.foam), 2 * FW); paint(lightK(F, 0.15), col(PH.foamShade, 0), FU); };
            const shell = () => {
                solid([SU], col(PH.shell, 0.2), 2 * FW);
                paint(lightK(S, -0.35), col(PH.shellLight, 0.4), SU);
                // the grille: a ring of vents round a boss on its back
                const out = dot(n, unit(sub(A.eye, c))) > 0.3;
                if (out) {
                    const q = (rr, ang, t = 0.0133) => X(add(add(c, mul(n, t)), add(mul(a, rr * CUPS.r * Math.cos(ang)), mul(b, rr * CUPS.r * Math.sin(ang)))));
                    const ps = pj(c)[2];
                    if (ps > 600) for (let k = 0; k < 10; k++) { const ang = (k / 10) * TAU; Cel.line(g, [q(0.38, ang), q(0.7, ang)], { w: FW * 0.6, color: INK, seed: 'pg' + sd + k, taper: [0.2, 0.2] }); }
                    Cel.fill(g, Array.from({ length: 14 }, (_, k) => q(0.22, (k / 14) * TAU)), col(PH.shellLight, 0.3));
                }
            };
            if (dot(n, sub(A.eye, c)) > 0) { foam(); shell(); } else { shell(); foam(); }
        };
        const band = () => {
            // a strip of spring steel over the crown; only where the head does not hide it
            const pts = [], N = 28;
            for (let k = 0; k <= N; k++) pts.push(hd(bandAt(k / N)));
            const hc = hd([0, 1.47, -0.018]);
            const vis = pts.map((p) => { const toE = unit(sub(A.eye, p)), out = unit(sub(p, hc)); return dot(toE, out) > -0.05; });
            let run = [];
            const flush = () => {
                if (run.length > 1) {
                    const S2 = run.map((p) => X(p)), w = Math.max(1.2, 0.0055 * pj(run[0])[2]);
                    Cel.line(g, S2, { wLocal: Cel.local(g, w + 2 * LW * 0.5), color: INK, seed: 'pb0', taper: [0, 0], press: 0 });
                    Cel.line(g, S2, { wLocal: Cel.local(g, w), color: col(PH.band, 0.4), seed: 'pb1', taper: [0, 0], press: 0 });
                }
                run = [];
            };
            pts.forEach((p, i) => { if (vis[i]) run.push(p); else flush(); });
            flush();
        };
        if (which === 'far') { for (const sd of [-1, 1]) if (cupFar(A, sd)) cup(sd); return; }
        band();
        for (const sd of [-1, 1]) if (!cupFar(A, sd)) cup(sd);
    }

    // ---------------------------------------------------------------- the 2D heads on the 3D body
    // The head is drawn as her drawings draw it (the turn's keys, the close-up's head turned), set on
    // the 3D head: the close-up's units (1 ≈ 1 mm) with the turn's axis (x = 8 on the eye line) on the
    // head's axis, turned with its up, mirrored when the camera is on her right (the drawings see her
    // from her left: her clip then goes to the far side, under the hair).
    function headPlace(A) {
        const P0 = A.hd([0, BUILD.eyeY, -0.01]), q = A.pj(P0), up = A.X(add(P0, mul(A.hdDir([0, 1, 0]), 0.1)));
        const toC = unit(sub(A.eye, P0)), f = dot(toC, A.hdDir([0, 0, 1])), r = dot(toC, A.hdDir([1, 0, 0]));
        const th = Math.atan2(Math.abs(r), f) / DEG2;
        return { x: q[0], y: q[1], s: q[2] / 1000, rot: Math.atan2(up[0] - q[0], q[1] - up[1]), mir: r > 0, th };
    }
    const inPlace = (g, H, fn) => {
        g.save();
        g.translate(H.x, H.y);
        g.rotate(H.rot);
        g.scale(H.mir ? -H.s : H.s, H.s);
        g.translate(-8, 0);
        try { fn(); } finally { g.restore(); }
    };
    // the turn's profile (K3, 88°) and lost profile (K2, 105°): the head's own parts (its body is the
    // 3D one); st.cut: the long hair cut off (y in its units) where the 3D sheet goes on
    function keyHead(g, K, st) {
        const pc = (shape, fill, seed, more = {}) => Cel.piece(g, { shape, fill, seed: 'kh' + seed, ...more });
        const ln = (pts, seed, o = {}) => Cel.line(g, pts, { w: Cel.FINE, seed: 'khl' + seed, taper: [0.3, 0.4], ...o });
        pc(K.skin, C.skin, 'sk', { shade: K.neckShade ? [[K.neckShade, C.skinShade]] : [] });
        if (K.jaw) ln(K.jaw, 'jw', { taper: [0.5, 0.2] });
        if (K.lash) ln(K.lash, 'la', { w: Cel.LINE * 1.5, color: Cel.INK, taper: [0.2, 0.9], tip: 0.1 });
        if (K.lash2) ln(K.lash2, 'la2', { w: Cel.LINE, color: Cel.INK, taper: [0.2, 0.9], tip: 0.1 });
        if (K.brow) Cel.line(g, K.brow, { wLocal: Math.max(Cel.local(g, Cel.FINE), 1.9), profile: (u) => 0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, 0.1 + u)), color: C.strand, seed: 'khbw', taper: [0.15, 0.4], tip: 0.3 });
        if (K.mouth) ln(st.mouth ?? K.mouth, 'mo', { taper: [0.25, 0.25] });
        if (K.eye) Cel.eye(g, eyeLit(K.eye), { noBrow: true, open: st.open ?? 0.62, look: st.look ?? K.look ?? [0, 5], lightT: st.t });
        if (K.blush) Cel.blush(g, K.blush[0], K.blush[1], { color: C.blush, n: K.blush[2], len: 5.5, gap: 4.5, wLocal: Math.max(Cel.local(g, Cel.FINE * 1.15), 0.95) });
        if (!st.noLock) {
            pc(K.lock, C.hair, 'lk', { shade: K.lockShade.map((s) => [s, C.hairDark]) });
            K.lockLines.forEach((l, i) => ln(l, 'lk' + i, { color: C.strand, tip: 0.15 }));
        }
        pc(K.tuft, C.hair, 'tf', { line: { w: Cel.FINE } });
        const hair = () => pc(K.hair, C.hair, 'hr', {
            shade: [...K.hairShade.map((s) => [s, C.hairDark]), ...K.hairLight.map((s) => [s, C.hairLight])],
            inside: (gg) => K.hairLines.forEach((l, i) => Cel.line(gg, l, { w: Cel.FINE, color: C.strand, seed: 'kht' + i, taper: [0.3, 0.3], tip: 0.2 })),
        });
        if (st.cut != null) { g.save(); g.beginPath(); g.rect(-400, -400, 900, 400 + st.cut); g.clip(); hair(); g.restore(); } else hair();
        if (!st.phones) {
            pc(K.ear, C.skin, 'er');
            K.earLines.forEach((l, i) => ln(l, 'er' + i, { taper: [0.3, 0.3] }));
        }
        if (K.wisp) pc(K.wisp, C.hair, 'wp');
        if (!st.mir) pc(K.clip, C.clip, 'cp', { line: { w: Cel.FINE }, shade: [[Cel.move([[60, -31], [72, -29.5], [91, -33], [91, -22], [60, -22]], K.clipDx ?? -112, 0), C.clipShade]] });
    }
    // the close-up's head (cast/akane.js, carried in CUH) turned to th degrees (35 is the close-up's own)
    function cuHead(g, part, th, st) {
        const w = headWarp(th);
        if (part === 'back') return cuHair(g, w, st);
        cuFace(g, w, st);
        cuFront(g, w, st);
        // the lock that falls forward over her near shoulder (the close-up's), from under the hair
        if (!st.noLock) {
            const lk = (spec) => w((p) => (p[1] < 60 ? 'shell' : 'shell'), inHead(spec)).map((q, i) => { const p = inHead(spec)[i]; return p[1] < 60 ? q : [lerp(q[0], p[0], smooth(40, 110, p[1])), q[1], q[2]]; });
            Cel.piece(g, { shape: lk(CUH.LOCK_NEAR), fill: C.hair, seed: 'cln', shade: [[lk(CUH.LOCK_NEAR_SHADE), C.hairDark]] });
            CUH.LOCK_NEAR_LINES.forEach((l, i) => Cel.line(g, lk(l), { w: Cel.FINE, color: C.strand, seed: 'cln' + i, taper: [0.3, 0.5], tip: 0.15 }));
        }
    }
    // His headphones on a drawn head, in its units (1 ≈ 1 mm, x to her left, the turn's axis at x = 8):
    // the cups over her ears (lateral 96 from the middle, the foam on the ear, the shell 13 out from
    // it), the band over the crown; th the drawing's angle (88 the profile, 105 the lost profile, the
    // close-up's 35). part 'back': what the head hides (the far cup, the far half of the band);
    // 'front': the near half of the band and the near cup, over the hair (never over the face: the
    // cup sits where her ear is, behind the cheek's line).
    function phones2d(g, part, th, L) {
        const col = (c, k = 0.3) => P.css(L(P.C(c), k));
        const c = Math.cos(th * DEG2), s = Math.sin(th * DEG2);
        const at = (X, y, Z = -6) => [8 + X * c - Z * s, y];
        const R = 27, CY = 16;
        const ell = (cx, cy, rx, ry, n = 24) => Array.from({ length: n }, (_, k) => [cx + rx * Math.cos((k / n) * TAU), cy + ry * Math.sin((k / n) * TAU)]);
        const band = (a0, a1, seed) => {
            const pts = [];
            for (let k = 0; k <= 16; k++) { const a = lerp(a0, a1, k / 16); pts.push(at(100 * Math.cos(a), CY - R + 2 - 150 * Math.sin(a), -10)); }
            Cel.line(g, pts, { wLocal: Cel.local(g, Cel.LINE) + 6.5 * 1 + 1.6, color: Cel.INK, seed: seed + 'k', taper: [0, 0], press: 0 });
            Cel.line(g, pts, { wLocal: 6.5, color: col(PH.band, 0.4), seed: seed, taper: [0, 0], press: 0 });
        };
        const cup = (sd) => {
            const X0 = sd * 96, rx = Math.max(2.5, R * s), side = sd * c;   // (side: how far one mm outwards moves across the picture)
            const f = at(X0 - sd * 7, CY), o = at(X0 + sd * 13, CY), m = at(X0, CY);
            // the foam on the ear, then the shell's drum from the foam out to its face, then its face
            Cel.piece(g, { shape: ell(f[0], f[1], rx * 0.98, R * 0.97), fill: col(PH.foam), seed: 'pf' + sd, line: { w: Cel.FINE },
                shade: [[ell(f[0] - side * 3, f[1] + 3, rx * 0.8, R * 0.8), col(PH.foamShade, 0)]] });
            const top = (p) => [p[0], p[1] - R * 1.06], bot = (p) => [p[0], p[1] + R * 1.06];
            Cel.piece(g, { shape: [...ell(m[0], m[1], rx * 1.06, R * 1.06, 16).map((q) => [q[0], q[1]]), ...[bot(o), top(o)]], fill: col(PH.shell, 0.2), seed: 'ps' + sd, line: { w: Cel.FINE } });
            Cel.fill(g, [[...top(m), 1], [...top(o), 1], [...bot(o), 1], [...bot(m), 1]], col(PH.shell, 0.2));
            Cel.piece(g, { shape: ell(o[0], o[1], rx * 1.06, R * 1.06), fill: col(PH.shell, 0.1), seed: 'po' + sd, line: { w: Cel.FINE },
                shade: [[ell(o[0] - side * 2, o[1] - 4, rx * 0.75, R * 0.72), col(PH.shellLight, 0.3)], [ell(o[0], o[1], rx * 0.3, R * 0.3), col(PH.shell, 0)]] });
        };
        if (part === 'back') {
            band(Math.PI * 0.5, Math.PI, 'pbb');
            if (th < 70) cup(-1);
            return;
        }
        band(0, Math.PI * 0.5, 'pbf');
        cup(1);
    }
    // the head for a pose seen from where the camera is: { back, front } for fig3's o.head2d
    function head2d(L, st) {
        let H = null;
        const draw = (A, part) => {
            H = H ?? headPlace(A);
            const C0 = C;
            C = litPal(L);
            try {
                inPlace(A.g, H, () => {
                    const s2 = { ...st, mir: H.mir };
                    const k3 = st.key === 'K3' || (!st.key && H.th > 74 && H.th <= 97), k2 = !k3 && (st.key === 'K2' || (!st.key && H.th > 97));
                    const thD = k3 ? 88 : k2 ? 105 : clamp(st.th ?? H.th, 0, 66);
                    if (k3 || k2) { if (part === 'front') keyHead(A.g, TK[k3 ? 3 : 2], { ...s2, noLock: true }); }
                    else cuHead(A.g, part, thD, { ...s2, noFar: H.th > 58 });
                    if (st.phones) phones2d(A.g, part, thD, L);
                });
            } finally { C = C0; }
        };
        return { back: (A) => draw(A, 'back'), front: (A) => draw(A, 'front'), place: () => H };
    }

    // ---------------------------------------------------------------- props
    // the walkman (cast/walkman.js) in a frame: ctr its middle, U across, D down its face, N out of its face
    // (o.catch: how much of its own paint the walkman keeps against the scene's light, so that its
    // silver and its orange key read where she is small or in the dark: it catches the lamp)
    function drawWm(g, c, F, L, t, o = {}) {
        const W = G('Walkman');
        if (!W || !c) return;
        const og = sub(sub(F.ctr, mul(F.D, WSZ.h / 2)), mul(F.N, WSZ.d / 2));
        const Lw = (col, k) => { const cc = typeof col === 'string' ? P.C(col) : col, lc = L(cc, k); return o.catch ? P.mix(lc, P.mul(cc, 0.96 + 0.1 * (k ?? 0)), o.catch) : lc; };
        W.draw(g, c, { o: og, U: F.U, D: F.D, N: F.N }, { L: Lw, LV: o.LV ?? [0.2, 0.8, -0.5], t, play: o.play ?? 0, spin: 0 });
        // Where she is small the PLAY key is a few pixels across and the film's chroma (sigma about
        // 3 px at 1080) washes its orange out to grey: there it is painted bigger than it is, as an
        // animator would, a spot at least 8 px across on its top so it reads as the orange key
        if (o.catch && W.key && c.cc) {
            const k = W.key('play', o.play ?? 0, { o: og, U: F.U, D: F.D, N: F.N }), q = c.cc(k.top);
            if (q[2] > 0.05) {
                const S = (p) => { const r = c.cc(p); return [c.cx + (c.F * r[0]) / r[2], c.cy - (c.F * r[1]) / r[2]]; };
                const m = S(add(k.top, mul(k.dir, -0.001))), a2 = S(add(k.top, mul(k.u, k.size[0] / 2))), b2 = S(add(k.top, mul(k.n, k.size[1] / 2)));
                const ru = Math.hypot(a2[0] - m[0], a2[1] - m[1]), rn = Math.hypot(b2[0] - m[0], b2[1] - m[1]);
                if (ru < 6) {
                    const rot = Math.atan2(a2[1] - m[1], a2[0] - m[0]), rx = Math.max(ru, 5.5), ry = Math.max(rn, 3.4);
                    Cel.piece(g, { shape: Cel.ellipse(m[0], m[1], rx, ry, rot, 12).map((pp) => [pp[0], pp[1], 1]), fill: P.css(Lw('#ec8a44', 0.4)), line: { w: Cel.FINE * 0.45, color: P.css(Lw('#c4672f', -0.3)) }, seed: 'wplay' });
                }
            }
        }
    }
    const CATCH = { crouch: 0.9, journey: 0.8 };
    // the light it catches: from over the camera's shoulder and above, so its face and top read
    const catchLV = (b) => { const ctr = b.held?.ctr, e = b.cam?.eye; return ctr && e ? unit(add(mul(unit(sub(e, ctr)), 0.55), [0, 0.8, 0])) : [0.2, 0.8, -0.5]; };
    // an ice lolly on its stick (world): base the stick's foot, ax up the stick, n its face's way;
    // wrapped: still in its crimped wrapper (from the chest); bite: a bite off its top corner
    function drawLolly(g, cam, base, ax, n, L, o = {}) {
        const X = (p) => { const r = cam(p[0], p[1], p[2]); return [r[0], r[1]]; };
        const s = cam(...base)[2], sideV = unit(cross(ax, n)), col = (c, k = 0.3) => P.css(L(P.C(c), k));
        const at = (u, v) => add(base, add(mul(ax, v), mul(sideV, u)));
        const w = 0.024, hS = 0.055, hB = 0.085;
        if (o.wrapped) {
            const pts = [[-w - 0.004, hS - 0.035, 1], [w + 0.004, hS - 0.035, 1], [w + 0.004, hS + hB + 0.012, 1], [-w - 0.004, hS + hB + 0.012, 1]].map((q) => [...X(at(q[0], q[1])), 1]);
            const band = [hS + 0.02, hS + 0.05].map((v0, i) => [at(-w - 0.004, v0), at(w + 0.004, v0), at(w + 0.004, v0 + 0.022), at(-w - 0.004, v0 + 0.022)].map((p) => [...X(p), 1]))[0];
            Cel.piece(g, { shape: pts, fill: col('#78bfe3'), seed: 'lw' + (o.seed ?? ''), line: { w: Cel.FINE }, shade: [[band, col('#f4f6ef')]] });
            // the maker's word on the band (a navy stroke at this size), the crimp at each end
            if (s > 350) Cel.line(g, [X(at(-w * 0.55, hS + 0.031)), X(at(w * 0.55, hS + 0.031))], { w: Cel.FINE * 0.8, color: col('#1e4a86', 0), seed: 'lt' + (o.seed ?? ''), taper: [0.1, 0.1] });
            for (const v of [hS - 0.028, hS + hB + 0.005]) Cel.line(g, [X(at(-w - 0.002, v)), X(at(w + 0.002, v))], { w: Cel.FINE * 0.7, color: col('#1e4a86', 0), seed: 'lc' + v, taper: [0.1, 0.1] });
            return;
        }
        // the stick, then the ice: a rounded slab with a bite out of its corner, its light down one side
        const st = [[-0.0045, -0.002, 1], [0.0045, -0.002, 1], [0.0045, hS + 0.01, 1], [-0.0045, hS + 0.01, 1]].map((q) => [...X(at(q[0], q[1])), 1]);
        Cel.piece(g, { shape: st, fill: col('#e9cf9c'), seed: 'ls' + (o.seed ?? ''), line: { w: Cel.FINE } });
        const r = 0.012, bite = o.bite ?? 0;
        const out = [[-w, hS, 1], [w, hS, 1], [w, hS + hB - r], [w - r * 0.3, hS + hB - r * 0.3], [w - r, hS + hB, 1]];
        if (bite > 0) out.push([w - r - 0.01, hS + hB - 0.004], [w - r - 0.016, hS + hB - 0.012], [w - r - 0.024, hS + hB - 0.006], [w - r - 0.03, hS + hB, 1]);
        out.push([-w + r, hS + hB, 1], [-w + r * 0.3, hS + hB - r * 0.3], [-w, hS + hB - r]);
        const shp = out.map((q) => (q[2] ? [...X(at(q[0], q[1])), 1] : X(at(q[0], q[1]))));
        Cel.piece(g, { shape: shp, fill: col(o.ice ?? '#8ccfe8'), seed: 'li' + (o.seed ?? ''), line: { w: Cel.FINE },
            shade: [[[[-w, hS], [-w + 0.008, hS], [-w + 0.008, hS + hB - 0.01], [-w, hS + hB - r]].map((q) => X(at(q[0], q[1]))), col(o.iceShade ?? '#5fb1d6', 0)],
                [[[w - 0.011, hS + 0.012], [w - 0.006, hS + 0.012], [w - 0.006, hS + hB - 0.02], [w - 0.011, hS + hB - 0.024]].map((q) => [...X(at(q[0], q[1])), 1]), col('#e6f6fb', 0.6)]] });
        if (s > 500) for (let k = 0; k < 3; k++) Cel.line(g, [X(at(-w * 0.5 + k * 0.012, hS + 0.015)), X(at(-w * 0.5 + k * 0.012 + 0.003, hS + 0.035))], { w: Cel.FINE * 0.6, color: col('#e6f6fb', 0.6), seed: 'lf' + k, taper: [0.3, 0.3] });
    }

    // ---------------------------------------------------------------- the views' poses
    // Each returns the fig3 options for her (pose in her own metres, head, hooks) at o.
    const lerpA = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
    // a walkman held in her own metres: its middle, and its face turned to her front (towards him)
    const wmOwn = (ctr, tilt = 0.12, yaw = 0) => {
        const cy = Math.cos(yaw), sy = Math.sin(yaw), ry = (d) => [d[0] * cy - d[2] * sy, d[1], d[0] * sy + d[2] * cy];
        const N = ry(unit([0, Math.sin(tilt), Math.cos(tilt)])), D = ry(unit([0, -Math.cos(tilt), Math.sin(tilt)])), U = cross(D, N);
        return { ctr, U, D, N };
    };
    // the cradle (her grip on his walkman since the mat): it stands in both cupped hands, its foot in
    // the palms, the fingers round its lower corners onto its face, the thumbs up its sides (cast/
    // akanefig.js 'crossing'). In the walkman's axes: each wrist under and beside its foot, the
    // fingers along its foot towards the middle and up its face, the back of the hand out and down.
    const cradle = (F, sd, k = 1) => {
        const p = (a, b, c) => add(F.ctr, add(add(mul(F.U, a), mul(F.D, b)), mul(F.N, c)));
        const d = (a, b, c) => add(add(mul(F.U, a), mul(F.D, b)), mul(F.N, c));
        return { W: p(-sd * 0.062, 0.062, -0.022), hand: { u: d(sd * 0.75, -0.2, 0.62), w: d(-sd * 0.55, 0.78, -0.1), pose: Hand3.blend(Hand3.POSES.open, Hand3.POSES.drag, k), swivel: [sd * 0.25, -1, -0.3] } };
    };
    // an arm hanging from her (standing) shoulder, swung forward by a
    const hang = (sd, a) => { const H = hangArm(sd, a); return { W: add([sd * BUILD.sho, BUILD.shoY, -0.008], H.Wrel), hand: H.hand }; };
    // the arms in a pose's own metres from a cradle in her metres
    const armsFromCradle = (F) => [cradle(F, 1), cradle(F, -1)];
    // hands resting on her knees (crouched): the palms on the knees, the fingers over them
    const onKnees = (sd, kn) => ({ W: [sd * 0.1, kn[1] + 0.06, kn[2] - 0.06], hand: { u: [-sd * 0.15, -0.45, 1], w: [sd * 0.3, 1, 0.25], pose: 'flat', swivel: [sd * 0.5, -0.4, -1] } });

    const V = {};
    // ---- crouch: on the pier's end in front of him, holding the walkman out to him in both hands
    // (holdOut 1); he takes it (→ 0: her hands go to her knees); she tilts her head at the
    // headphones he lifts (tilt), and wears them (phones 1)
    // (the walkman's face turned 50° to her left: to him and to the camera on her left side, so
    // that it reads; straight at him it would be edge-on)
    // A deep squat on the balls of her feet, knees together and high (the hips 0.28 up, the knees
    // 0.47), her back fairly upright: her face stays a forearm's length short of his chest, in
    // profile, with the walkman held out in the space between them. The skirt lies over her
    // thighs to the knees and falls from them (o.pose.skirt.over), so the knees show.
    const SQ2 = (sd) => ({ hip: [sd * 0.09, 0.28, -0.06], knee: [sd * 0.095, 0.47, 0.25], ankle: [sd * 0.085, 0.085, 0.02], toe: unit([sd * 0.1, -0.3, 1]), top: unit([0, 1, 0.3]) });
    const CROUCH = { drop: 0.56, dz: 0, lean: 0.14, wm: [0.0, 0.64, 0.36], tilt: -0.45, yaw: 1.15 };
    // the gift's hold (the references': a box held out in both hands): each hand at a side of it,
    // the palm on the side's lower half, the fingers spread up it and round onto the face's
    // corner, the thumb behind on its back
    const SPREAD = { index: [8, 12, 5, 9], middle: [8, 12, 5, 0], ring: [10, 14, 6, -8], little: [12, 16, 6, -16], thumb: { out: 40, down: 22, nail: [0, 0.75, 0.66], bend: [8, 10] } };
    const sq = (a, b) => unit(sub(a, mul(b, dot(a, b))));
    const giveHold = (F, sd) => {
        const s = -sd, P2 = (a, b, c) => add(F.ctr, add(add(mul(F.U, a), mul(F.D, b)), mul(F.N, c))), Dd = (a, b, c) => add(add(mul(F.U, a), mul(F.D, b)), mul(F.N, c));
        const u = unit(Dd(-s * 0.12, -0.85, 0.3)), w = sq(Dd(s, 0.15, 0), u), palm = P2(s * (WSZ.w / 2 + 0.012), 0.058, -0.002);
        return { W: add(sub(palm, mul(u, 0.074)), mul(w, 0.026)), hand: { u, w, pose: SPREAD, swivel: [sd * 0.45, -1, -0.25] } };
    };
    V.crouch = (o) => {
        const ho = clamp(o.holdOut ?? 1), tl = clamp(o.tilt ?? 0);
        const F = wmOwn(CROUCH.wm, CROUCH.tilt, CROUCH.yaw);
        const kn = SQ2(1).knee;
        const arms = [0, 1].map((i) => {
            const sd = i ? -1 : 1, held = giveHold(F, sd), rest = onKnees(sd, kn);
            if (ho >= 0.999) return held;
            if (ho <= 0.001) return rest;
            return { W: lerpA(rest.W, held.W, ho), hand: { ...rest.hand, u: lerpA(rest.hand.u, held.hand.u, ho), w: lerpA(rest.hand.w, held.hand.w, ho), pose: Hand3.blend(Hand3.POSES.flat, held.hand.pose, ho) } };
        });
        return {
            pose: { part: 0, drop: CROUCH.drop, dz: CROUCH.dz, lean: CROUCH.lean, legs: [SQ2(1), SQ2(-1)], skirt: { drape: 1, tuck: 0.5, floor: 0.03, over: true }, arms, noBox: true },
            bow: 0.18 - 0.5 * tl, roll: -0.2 * tl, yaw: 0, held: ho > 0.001 ? F : null, draught: 0.3,
        };
    };
    // ---- window: kneeling on the bench seat facing the window, both hands flat on the glass
    const KNEEL = (sd) => ({ hip: [sd * 0.085, 0.5, 0.03], knee: [sd * 0.085, 0.06, 0.08], ankle: [sd * 0.075, 0.075, -0.3], toe: unit([-sd * 0.08, -0.2, -0.97]), top: unit([0, -0.98, 0.2]) });
    V.window = (o) => {
        const sw = 0.006 * Math.sin(Cel.twos(o.t ?? 0) * 1.7);
        // (the hands wide of her head, so the camera behind her right shoulder sees both past her
        // hair; the elbows down, not winged out; the left a little higher)
        const glass = (sd) => ({ W: [sd * 0.25, sd > 0 ? 0.88 : 0.92, 0.295], hand: { u: [sd * 0.15, 1, 0.0], w: [0, 0, -1], pose: 'flat', swivel: [sd * 0.35, -1, -0.35] } });
        // (from behind her hair is most of her: drawn as the back view draws it, to the middle of
        // her back, its strands inked and its ends broken into points)
        return { pose: { part: 0, drop: 0.34, lean: 0.14 + sw, legs: [KNEEL(1), KNEEL(-1)], skirt: { drape: 1, tuck: 0.3 }, arms: [glass(1), glass(-1)], noBox: true, hairUp: 0.21, hairBreak: 1, strands: 1 }, bow: -0.12, yaw: 0.18, roll: 0.04, draught: 0 };
    };
    // ---- floor: sitting on her heels among the tapes, the shop's cat on her lap, a hand on its back
    // (the cat sits on her lap turned to her right, its head tipped up into her hand: her right
    // palm flat on its crown between its ears, the fingers over the top of its head and down its
    // far side, as the reference strokes a cat's head; Mob.cat's head is up there at
    // headY·size over its seat, 0.056·size forward)
    // (sitting as a cat sits, its head a little up into her hand: stretched right up it was a tall blob)
    const CAT = { turn: 1.2, size: 0.6, up: 0.25 };
    const catHead = (x, z, psi) => {
        const NV = G('VideoShop')?.VIEWS?.night, mk = NV?.marks?.cat, cy = NV?.catY ?? 0.27;
        const c = Math.cos(psi), s = Math.sin(psi), own = mk ? [(mk[0] - x) * c - (mk[1] - z) * s, 0, (mk[0] - x) * s + (mk[1] - z) * c] : [0, 0, 0.25];
        const fc = [Math.sin(CAT.turn), 0, Math.cos(CAT.turn)], k = CAT.size, f = 0.056 * k;
        return [own[0] + fc[0] * f, cy + (0.382 + 0.022 * CAT.up) * k + 0.044, own[2] + fc[2] * f];
    };
    V.floor = (o, x, z, psi) => {
        const ph = Cel.twos(o.t ?? 0), st = 0.004 * Math.sin(ph * 2.2);
        const crown = catHead(x, z, psi), u = unit([-0.15, -0.42, 0.9]), w = unit(sub([0, 1, 0], mul(u, dot([0, 1, 0], u))));
        const palm = add(crown, [st, 0.01, 0]), W = add(sub(palm, mul(u, 0.07)), mul(w, 0.026));
        return {
            pose: { drop: 0.62, lean: 0.06, legs: [SEIZA(1), SEIZA(-1)], skirt: { drape: 1, tuck: 0.45 }, noBox: true,
                arms: [{ W, hand: { u, w, pose: Hand3.blend(Hand3.POSES.flat, Hand3.POSES.drag, 0.3), swivel: [0.6, -0.6, -0.5] } },
                    // (her left hand rests on her thigh: held out over her lap, where the cat was, it hung in the air)
                    { W: [-0.13, 0.25, 0.17], hand: { u: [0.3, -0.5, 1], w: [-0.3, 1, 0.2], pose: 'open', swivel: [-0.5, -0.3, -1] } }] },
            bow: 0.16, yaw: 0, roll: 0, draught: 0, cat: true,
        };
    };
    // ---- chest: leaning over the ice-cream chest, her left hand on the near pane's pull bar as it
    // slides (lid), her right hand in for two lollies (pick), then holding one up to him (holdUp)
    V.chest = (o, x, z, psi) => {
        const K = G('Konbini')?.chest?.PLAN, lid = clamp(o.lid ?? 0), pick = clamp(o.pick ?? 0), up = clamp(o.holdUp ?? 0);
        const toOwn = (p) => { const ax = p[0] - x, az = p[2] - z, c = Math.cos(psi), s = Math.sin(psi); return [ax * c - az * s, p[1], ax * s + az * c]; };
        const xBar = (K?.x0 ?? 2.5) + 0.12, yBar = (K?.trackA ?? 0.902) + 0.012;
        // (the palm flat on the pane just past its pull bar, pushing it along: from inside the chest
        // the camera sees the palm and five fingers pressed on the glass. Past half way she lets it
        // coast and the hand comes back to the near rim at her left, so the arm never trails after
        // the pane over the camera)
        const LET = 0.55, zPush = (K?.z0 ?? -2.75) + (K?.slide ?? 0.6) * Math.min(lid, LET);
        const onPane = toOwn([xBar + 0.05, yBar + 0.012, zPush + 0.09]);
        const pane = { W: onPane, hand: { u: [0.15, -0.03, 1], w: [0, 1, 0.03], pose: 'flat', swivel: [-0.5, -0.4, -1] } };
        const rim = { W: [-0.21, (K?.top ?? 0.86) + 0.024, 0.3], hand: { u: [0.2, -0.08, 1], w: [0.05, 1, 0.06], pose: 'flat', swivel: [-0.6, -0.4, -1] } };
        const kr = Math.max(smooth(LET, LET + 0.3, lid), smooth(0, 0.35, pick)), push = smooth(0, LET, lid) * (1 - kr), left = kr <= 0 ? pane : { W: lerpA(pane.W, rim.W, kr), hand: kr < 0.5 ? pane.hand : rim.hand };
        const taken = G('Konbini')?.chest?.taken?.() ?? [[2.62, 0.62, -2.6], [2.62, 0.62, -2.56]];
        const lo = toOwn(taken[0]);
        const reach = { W: add(lo, [0.0, 0.07, -0.08]), hand: { u: [0, -0.8, 0.6], w: [0, 0.6, 0.8], pose: 'pinch', swivel: [0.5, -0.5, -1] } };
        const rest = { W: [0.17, (K?.top ?? 0.86) + 0.024, 0.3], hand: { u: [-0.2, -0.08, 1], w: [-0.05, 1, 0.06], pose: 'flat', swivel: [0.6, -0.4, -1] } };
        // (held up high at her right, clear of her face: the lollies stand up out of her fist)
        const upW = { W: [0.19, 1.36, 0.24], hand: { u: [-0.35, 0.35, 0.85], w: [0.85, 0.2, 0.2], pose: 'grip', swivel: [0.8, -0.5, -0.3] } };
        const rp = pick < 1 ? (pick > 0 ? { ...reach, W: lerpA(rest.W, reach.W, pick) } : rest) : up > 0 ? { ...upW, W: lerpA(reach.W, upW.W, up), hand: up > 0.5 ? upW.hand : reach.hand } : reach;
        const lefthand = left;
        return {
            pose: { lean: 0.38 - 0.2 * up, twist: -0.32 * push - 0.4 * up, side: 0.12 * push, legs: null, arms: [rp, lefthand], noBox: true },
            bow: 0.45 - 0.5 * up, yaw: 0.5 * up, roll: 0, draught: 0, lollies: pick >= 1 ? (up > 0.5 ? 'up' : 'hand') : null,
        };
    };
    // ---- barrier: standing at the barrier eating an ice lolly (her right hand to her mouth)
    V.barrier = (o) => {
        const ph = Cel.twos(o.t ?? 0), bite = 0.5 + 0.5 * Math.sin(ph * 1.6), k = smooth(0, 0.55, bite);
        // (the bar's top at her lips, the bite out of its corner; the fist just under it at her
        // chin, the stick standing up out of it; between bites a little lower and out. The lips
        // are where her drawn head has them: 4.5 cm in front of the head's axis, not the 3D jaw's
        // 9.6. As lolly2.jpg holds it: the curled fingers to us, one under the other in four steps
        // round the stick, the thumb up along it on the side towards her, the back of the hand to
        // her right)
        const top = lerpA([0.0, 1.372, 0.1], [0.0, 1.4, 0.066], k), palm = lerpA([0.004, 1.234, 0.163], [0.004, 1.266, 0.128], k);
        const v = unit(sub(top, palm)), u0 = [0.35, -0.12, 0.93], u = unit(sub(u0, mul(v, dot(u0, v)))), w = cross(v, u);
        const W = add(add(palm, mul(u, -0.074)), mul(w, 0.026));
        return {
            pose: { arms: [{ W, hand: { u, w, pose: STICK, swivel: [0.6, -1, -0.1] } }, hang(-1, 0.02)], noBox: true },
            bow: 0.08 + 0.05 * k, yaw: 0, roll: 0.03, draught: 0.3, lolly: true,
        };
    };
    // a fist round a stick, its four fingers stepped (each a little more closed than the one above
    // it), the thumb straight up along the stick
    const STICK = { index: [58, 84, 52, 3], middle: [66, 90, 56, 0], ring: [73, 93, 56, -2], little: [80, 95, 54, -5], thumb: { out: 44, down: 26, nail: [0.4, 0, -0.92], bend: [14, 20] } };
    // ---- sit: on the roof's deck against the tank stand's low tie, knees up, beside him; lean:
    // her head drops onto his shoulder (to her right)
    const SITL = (sd) => ({ hip: [sd * 0.085, 0.1, 0], knee: [sd * 0.1, 0.4, 0.33], ankle: [sd * 0.09, 0.075, 0.52], toe: unit([sd * 0.1, -0.05, 1]), top: [0, 1, 0] });
    V.sit = (o) => {
        const le = clamp(o.lean ?? 0);
        return {
            pose: { part: 0, drop: 0.74, lean: -0.12 + 0.04 * le, side: -0.12 * le, legs: [SITL(1), SITL(-1)], skirt: { drape: 1, tuck: 0.3, floor: 0.02 }, noBox: true,
                arms: [{ W: [0.07, 0.36, 0.3], hand: { u: [-0.3, -0.3, 1], w: [0.3, 1, 0], pose: 'open', swivel: [0.6, -0.4, -1] } }, { W: [-0.07, 0.38, 0.3], hand: { u: [0.3, -0.3, 1], w: [-0.3, 1, 0], pose: 'open', swivel: [-0.6, -0.4, -1] } }] },
            bow: 0.05 + 0.15 * le, yaw: -0.1 * le, roll: 0.55 * le, draught: 0,
        };
    };
    // ---- groundDawn: standing on the ground at first light, looking up at the round cloud
    V.groundDawn = (o) => {
        const lu = clamp(o.lookUp ?? 0), lift = clamp(o.lift ?? 0);
        return {
            pose: { arms: [hang(1, -0.05 - 0.2 * lift), hang(-1, -0.05 - 0.2 * lift)], skirt: { swing: [0, -0.03 * lift] }, noBox: true },
            bow: 0.05 - 0.75 * lu, yaw: 0, roll: 0, draught: 0.4 + 1.2 * lift, hairWind: lift,
        };
    };
    // ---- journey: standing at the world's mark holding the walkman out to him as he runs past
    // (held out to the runner at arm's reach below her chest, the forearms out from her body
    // towards him: each hand on a side of it, the palm on the side, the fingers round its front
    // corner, the thumb over its top edge. Its face is turned half a radian from him towards the
    // camera and tipped a little down, so that its silver face and its top with the orange PLAY
    // key both read at chorus 2's distance)
    const SIDES = { index: [30, 40, 18, 3], middle: [33, 42, 18, 0], ring: [36, 44, 18, -3], little: [40, 44, 16, -7], thumb: { out: 35, down: 12, nail: [0.3, -0.07, 0.95], bend: [12, 14] } };
    const sideHold = (F, sd) => {
        const s = -sd, P2 = (a, b, c) => add(F.ctr, add(add(mul(F.U, a), mul(F.D, b)), mul(F.N, c)));
        const u = unit(F.N), w = sq(mul(F.U, s), u), palm = P2(s * (WSZ.w / 2 + 0.011), 0.012, -0.006);
        return { W: add(sub(palm, mul(u, 0.074)), mul(w, 0.026)), hand: { u, w, pose: SIDES, swivel: [sd * 0.6, -1, 0.1] } };
    };
    V.journey = (o) => {
        const F = wmOwn([0, 1.12, 0.5], -0.4, -0.5);
        return { pose: { lean: 0.05, arms: [sideHold(F, 1), sideHold(F, -1)], noBox: true }, bow: 0.1, yaw: 0, roll: 0, held: F, draught: 0.6 };
    };

    // the heading each view takes when the shot gives none (or gives one that turns her from the thing
    // she acts on)
    const HEAD = {
        crouch: (o) => o.psi ?? Math.PI,
        window: (o) => o.facing ?? 0,               // to the glass (+z in the car)
        floor: (o) => o.psi ?? G('VideoShop')?.VIEWS?.night?.face?.akane ?? -1.41,
        chest: (o) => o.psi ?? G('Konbini')?.VIEWS?.chest?.face?.akane ?? Math.PI / 2,
        barrier: (o) => o.psi ?? G('Crossing')?.VIEWS?.barrier?.marks?.akanePsi ?? 0.12,
        sit: (o) => o.psi ?? 0,
        groundDawn: (o) => o.psi ?? 0,
        journey: (o) => o.facing ?? -Math.PI / 2 - 0.8,  // to the camera, turned towards where he comes from
    };
    const LIGHT = { window: [0.3, 0.5, 0.8], sit: [0.4, 0.6, 0.7], floor: [-0.9, 0.4, -0.2], chest: [0.2, -0.6, 0.6], barrier: [0.2, 0.6, 0.8], journey: [-0.5, 0.7, 0.3], crouch: [0.4, 0.7, -0.4], groundDawn: [0.3, 0.5, 0.8] };

    // the full options for fig3, and the walkman's world frame when she holds it
    function build(view, x, z, o) {
        const psi = HEAD[view](o), D = V[view](o, x, z, psi), cam = setCam(view, o) ?? camFromFn(o.fnCam, groundY(view, o));
        const c = Math.cos(psi), s = Math.sin(psi), wd = (d) => [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c];
        const lift = groundY(view, o);
        const W = (p) => [x + p[0] * c + p[2] * s, p[1] + lift, z - p[0] * s + p[2] * c];
        const held = D.held ? { ctr: W(D.held.ctr), U: wd(D.held.U), D: wd(D.held.D), N: wd(D.held.N) } : null;
        const fo = { t: o.t, psi, pose: { ...D.pose, camera: cam }, bow: D.bow, yaw: D.yaw, roll: D.roll, draught: D.draught, hairWind: D.hairWind, light: o.light ?? wd(LIGHT[view] ?? [-0.3, 0.85, -0.42]) };
        return { D, fo, psi, cam, held, W, wd };
    }
    // the world point (and frame) of the walkman in her hands, for his hands to take it
    function HELD(x, z, o = {}) {
        const view = o.view ?? 'crouch';
        if (!V[view]) return null;
        const b = build(view, x, z, { ...o, camera: o.camera ?? { eye: [0, 0, 0], fwd: [0, 0, 1], F: 1000, cx: 720, cy: 540 } });
        if (!b.held) return null;
        const p = [...b.held.ctr];
        p.frame = { ...b.held, o: sub(sub(b.held.ctr, mul(b.held.D, WSZ.h / 2)), mul(b.held.N, WSZ.d / 2)) };
        return p;
    }
    const dryCam = (() => { const f = () => [0, 0, 1]; f.eye = [0, 1, 50]; return f; })();
    // her head's pose in the world for a view: l, r (where his headphones' cups go over her ears),
    // crown (the band's top)
    function EARS(x, z, o = {}) {
        const view = o.view ?? 'crouch';
        if (!V[view]) return null;
        const b = build(view, x, z, o), lift = groundY(view, o);
        const A = fig3(null, dryCam, x, z, (cc) => cc, { ...b.fo, dry: true }, view);
        const Wl = (p) => { const q = A.world(A.hd(p)); return [q[0], q[1] + lift, q[2]]; };
        return { l: Wl(cupC(-1)), r: Wl(cupC(1)), crown: Wl(bandAt(0.5)), out: { l: A.worldDir(A.hdDir([-1, 0, 0])), r: A.worldDir(A.hdDir([1, 0, 0])) } };
    }
    // where her head rests on his shoulder ('sit' at lean 1): her right temple, out over his shoulder
    function SHOULDER_REST(x, z, o = {}) {
        const b = build('sit', x, z, { ...o, lean: 1 });
        const A = fig3(null, dryCam, x, z, (cc) => cc, { ...b.fo, dry: true }, 'sit');
        const q = A.world(A.hd([0.1, 1.44, -0.01])), lift = o.y ?? 0;
        return [q[0], q[1] + lift, q[2]];
    }

    // ---------------------------------------------------------------- drawing a view
    function solo(g, cam, x, z, L, o) {
        const view = o.view, b = build(view, x, z, { ...o, fnCam: cam }), D = b.D, fo = b.fo;
        // (a shot's camera without its eye (a wrapper): the set camera's, lowered as hers is)
        if (!cam.eye && b.cam) { const c0 = cam; cam = (X, Y, Z) => c0(X, Y, Z); cam.eye = b.cam.eye; cam.fwd = b.cam.fwd; }
        const phones = !!o.phones, LL = view === 'barrier' || view === 'chest' ? skinKept(L) : L;
        // her face: the turn's drawings or the close-up's head, as the camera sees it (the views
        // seen from behind keep the 3D head)
        const faced = { crouch: 1, floor: 1, chest: 1, barrier: 1, journey: 1 }[view];
        const st = { t: o.t, phones, open: view === 'chest' && (o.holdUp ?? 0) < 0.5 ? 0.42 : 0.6, look: view === 'chest' && (o.holdUp ?? 0) < 0.5 ? [0, 9] : undefined };
        if (view === 'crouch') st.look = [-3, -2 - 5 * clamp(o.tilt ?? 0)];
        if (view === 'floor') { st.key = 'K2'; st.look = [-2, 3]; }
        if (view === 'barrier') st.mouth = null;
        const H2 = faced ? head2d(LL, st) : null;
        if (H2) fo.head2d = H2;
        if (faced) fo.behind = false;
        // the chest's inside (o.layer 'inside', unclipped): only her right arm, while its hand is in the chest
        if (o.layer === 'inside') {
            if (view !== 'chest' || !(clamp(o.pick ?? 0) > 0.3 && clamp(o.holdUp ?? 0) < 0.5)) return null;
            fo.onlyArm = 0;
            fo.head2d = null;
        }
        // what she holds: the walkman (before her hands: it is in them), the lollies, the cat
        // (the walkman goes in just before the first hand drawn in front of her: an arm on her far
        // side is drawn before her body, behind it)
        const ce = (() => { const ax = cam.eye[0] - x, az = cam.eye[2] - z, c = Math.cos(b.psi), s = Math.sin(b.psi); return unit([ax * c - az * s, 0, ax * s + az * c]); })();
        const isFar = (i) => !!faced && dot(ce, [i ? -1 : 1, 0, 0]) < -0.35;
        const order = [0, 1].filter(isFar).concat([0, 1].filter((i) => !isFar(i)));
        const wmAt = b.held ? order.find((i) => !isFar(i) && fo.pose.arms?.[i]?.hand) ?? order[0] : -1;
        if (fo.pose.arms) fo.pose.arms = fo.pose.arms.map((A, i) => {
            if (!A || !A.hand) return A;
            const h = { ...A.hand };
            if (i === wmAt) h.before = (gg) => drawWm(gg, b.cam, b.held, LL, o.t ?? 0, CATCH[view] ? { LV: catchLV(b), catch: CATCH[view] } : { LV: fo.light });
            if (i === 0 && view === 'barrier') h.before = (gg) => lollyIn(gg, cam, fo, b, LL, 'eat', o);
            if (i === 0 && view === 'chest' && D.lollies) h.before = (gg) => lollyIn(gg, cam, fo, b, LL, D.lollies, o);
            if (b.held) h.behind = [{ c: b.held.ctr, ax: [b.held.U, b.held.D, b.held.N], h: [WSZ.w / 2, WSZ.h / 2, WSZ.d / 2] }];
            return { ...A, hand: h };
        });
        // the headphones: the far cup behind her head, the band and the near cup over it
        if (phones && !faced) {
            fo.before = (A) => drawPhones(A, LL, 'far');
            fo.after = (A) => drawPhones(A, LL, 'near');
        }
        if (D.cat) fo.mid = (A) => catOn(A.g, cam, A, b, LL, o);
        return fig3(g, cam, x, z, LL, fo, view);
    }
    // the lolly in her right hand: in the fist, its stick down through it, the ice up towards her
    // mouth ('eat'), or the two from the chest ('hand', 'up')
    function lollyIn(g, cam, fo, b, L, how, o) {
        const arm = fo.pose.arms[0], h = arm.hand;
        // (her right hand: Hand3's v = u × w, the thumb's side)
        const u = unit(h.u), w = unit(sub(h.w, mul(u, dot(h.w, u)))), v = cross(u, w);
        // the fist: the stick runs across the palm along v (out at the thumb's side), as Hand3's
        // 'grip' holds a handle (u 0.08, w −0.028 from the wrist, her hand 0.92 of its size)
        const palm = add(arm.W, add(mul(u, 0.074), mul(w, -0.026)));
        const Wp = (p) => b.W(p), Wd = (d) => b.wd(d);
        const ec = cam.eye ? sub(cam.eye, Wp(palm)) : Wd([0, 0, 1]), ecU = unit(sub(ec, mul(Wd(v), dot(ec, Wd(v)))));
        const nF = unit(add(mul(ecU, 0.7), mul(Wd(mul(w, -1)), 0.3)));
        if (how === 'eat') return drawLolly(g, cam, Wp(add(palm, mul(v, -0.002))), Wd(v), nF, L, { bite: 1, seed: 'e' });
        // (the two wrapped bars fanned a little, their broad faces turned to the camera as the
        // eaten one's is: edge-on they read as two blue blades, not as ice lollies)
        drawLolly(g, cam, Wp(add(palm, mul(v, -0.03))), Wd(v), nF, L, { wrapped: true, seed: 'a' });
        drawLolly(g, cam, Wp(add(add(palm, mul(v, -0.025)), mul(w, 0.012))), Wd(unit(add(v, mul(u, 0.3)))), nF, L, { wrapped: true, seed: 'b' });
    }
    // the shop's cat (cast/mob.js) lying on her lap
    function catOn(g, cam, A, b, L, o) {
        const M = G('Mob');
        if (!M?.cat) return;
        const NV = G('VideoShop')?.VIEWS?.night, mk = NV?.marks?.cat, lap = mk ? [mk[0], 0, mk[1]] : b.W([0, 0, 0.22]), y0 = NV?.catY ?? 0.27;
        const cc = (x, y, z) => cam(x, y + y0, z);
        cc.eye = cam.eye ? [cam.eye[0], cam.eye[1] - y0, cam.eye[2]] : undefined; cc.fwd = cam.fwd;
        M.cat(g, cc, lap[0], lap[2], L, { psi: b.psi + CAT.turn, shade: 1, size: CAT.size, coat: 'calico', up: CAT.up });
    }

    // the fade (verse 3): she goes clear from her edges inwards
    function faded(g, fade, cx, cy, r, fn) {
        if (!(fade > 0.001) || !g?.canvas) return fn(g);
        if (fade >= 0.999) return null;
        const cv = g.canvas, off = new OffscreenCanvas(cv.width, cv.height), o2 = off.getContext('2d');
        o2.setTransform(g.getTransform());
        const res = fn(o2);
        o2.globalCompositeOperation = 'destination-in';
        const k = 1 - fade, gr = o2.createRadialGradient(cx, cy, r * k * 0.4, cx, cy, r * (0.15 + k));
        gr.addColorStop(0, `rgba(0,0,0,${Math.min(1, k * 1.6)})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
        o2.fillStyle = gr; o2.fillRect(-4000, -4000, 9000, 9000);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(off, 0, 0); g.restore();
        return res;
    }

    const base = AkaneFig.draw;
    const MINE = Object.fromEntries(Object.keys(V).map((k) => [k, (g, cam, x, z, L, o) => {
        // the line of a small figure is thin (as draw() has it)
        const h = cam(x, (o.y ?? 0) + 0.9, z)[2] * 1.62, kk = clamp((h * 0.0062) / (Cel.LINE * 0.9), 0.3, 1);
        const run = (gg) => solo(gg, cam, x, z, L, { ...o, view: k });
        const go = (gg) => {
            if (!gg || kk > 0.999 || !gg.canvas) return run(gg);
            const m = gg.getTransform(), opt0 = (Cel.local(gg, 1) * Math.hypot(m.a, m.b)) / (gg.canvas.width / 1440);
            Cel.optical(opt0 * kk);
            try { return run(gg); } finally { Cel.optical(opt0); }
        };
        if (o.fade) { const c0 = cam(x, 0.8, z); return faded(g, o.fade, c0[0], c0[1], c0[2] * 1.1, go); }
        return go(g);
    }]));
    AkaneFig.draw = (g, cam, x, z, L, o = {}) => (MINE[o.view] ? MINE[o.view](g, cam, x, z, L, o) : base(g, cam, x, z, L, o));
    AkaneFig.HELD = HELD;
    AkaneFig.EARS = EARS;
    AkaneFig.SHOULDER_REST = SHOULDER_REST;
    AkaneFig.SOLO = { views: Object.keys(V), build, HEAD };
})();
