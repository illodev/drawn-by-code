// i-ran · Riku seen whole from behind: the protagonist's own drawing of that view (the video
// shop's wide cut, 24–27 s), in place of the crowd's kit. Global: RikuBack. Needs Cel,
// CelPaint, CelFilm, Riku, Mob.
//
// Round 10: the crowd's kit dressed him as it dresses a passer-by (garments as tubes of rings,
// shade as a band down one side of every tube), and from behind, a third of the frame high,
// that read as boxes: square shoulders, a torso with no waist, stick arms, stripes of shade, a
// tube for jeans. The user: the hand came out very well, the body and the clothes are quite
// mediocre. This file draws the same body (the kit's skeleton: Mob.rig, so the shoulder the
// built arm hangs from is the same point) as a drawing of that view, in the manner of the
// reference the user gave for such figures (customers from behind in a shop, round 7):
//   - the silhouette is authored: shoulders that slope from the collar, a back that narrows a
//     little to the waist, a T-shirt that hangs loose from the shoulder blades and blouses over
//     the belt it is tucked into, wide short sleeves, jeans with room in the seat and straight
//     legs;
//   - the body and its sleeves are one outline (every outline twice as heavy first, then the
//     fills: only the line round all of it is left); a bare arm comes out of its sleeve;
//   - one shade tone per paint, his model sheet's (cast/riku.js), in SHAPES that follow the
//     form, never a band of even width down a whole garment: the side that turns from the
//     light, under the sleeves, the inside of a sleeve, the hollow under each buttock, the nape
//     under the hair;
//   - few lines, each where cloth pulls or folds: from the armpit of the raised arm across the
//     back, the gathers above the belt, the jeans' yoke, seat seam, back pockets (one line for
//     the hem, no stitching), side seams, the crease under each buttock and behind the knee.
// Everything is placed in his own metres on the kit's skeleton (shoulders, pelvis, hips,
// knees) and projected by the shot's camera, so the weight going from one leg to the other
// moves the drawing with the body, and horizontal edges (collar, belt, hems) are the near
// halves of rings, as a camera a little above them sees them.
//
//   RikuBack.draw(g, cam, x, z, L, o)
//     cam, x, z, L: as Mob.draw. o: Mob's standing options (psi, feet, on, tilt, turn) and
//     arm: { e, w, draw? } his right arm's elbow and wrist in the world's metres (the built arm
//     of cast/hand3.js: drawn by the shot before this, or by draw(g) at its layer here; the
//     figure hangs its upper arm on that elbow and caps it). Standing, his left hand is in the
//     front pocket of his jeans; walking (o.walk), see below.
const RikuBack = (() => {
    const P = CelPaint;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
    const pc = (c) => P.C(c), rc = (c) => P.C(c);   // the paints as they are: the print finish ages them (see Sky.pc)
    // His paints: the model sheet's for what the close-up shows (shirt, skin, the steel band);
    // the jeans and the belt as the crowd's kit painted them (through the finish's paint map).
    const C = {
        shirt: rc(Riku.C.shirt), shirtShade: rc(Riku.C.shirtShade), rib: rc(Riku.C.rib), ribShade: rc(Riku.C.ribShade),
        skin: rc(Riku.C.skin), skinShade: rc(Riku.C.skinShade), steel: rc(Riku.C.band), steelShade: rc(Riku.C.bandShade),
        shell: rc(Riku.C.shell), shellLight: rc(Riku.C.shellLight), foam: rc(Riku.C.foam), foamShade: rc(Riku.C.foamShade),
        jeans: pc('#adc0d6'), jeansShade: pc('#8fa3c3'), belt: pc('#5c4038'), beltShade: pc('#44302c'),
        hair: rc(Riku.C.hair), hairDark: rc(Riku.C.hairDark), hairLight: rc(Riku.C.hairLight), hairLine: rc(Riku.C.hairLine),
    };
    C.sleeveIn = P.mix(C.shirtShade, P.C(Cel.INK), 0.35);           // the inside of a sleeve

    // ------------------------------------------------------------------ the body's frame
    // Standing heights of the build (Mob.BUILD.riku) the drawing is authored on: the pelvis'
    // joints, the shoulders' joints.
    const PEL_Y = 0.906, SHO_Y = 1.326, HIP_J = 0.078, SHO_J = 0.134;

    function draw(g, cam, x, z, L, o = {}) {
        // standing or walking, one drawing: the figure below, on the kit's skeleton for either
        return walking(g, cam, x, z, L, o);
    }

    // ================================================================== walking
    // Shot #07 «The door bell»: he walks away from the camera, large, to the shop's glass door,
    // pushes it open with his right palm and turns to his right along the window outside, the
    // shop's paper bag pinned under his left arm. The drawing above is a back view authored on
    // the screen; walking, he turns from us as he goes, so here every garment is SECTIONS round
    // his body (half widths across, behind, in front, at the standing build's heights) and what
    // the camera sees of each is worked out from where the camera is: a section's ends on the
    // screen are where it turns away from the camera (the outline), its shade where it turns
    // from the light (the terminator, one tone, its width set per height so the shapes follow
    // the form: wide under the arms, narrow at the small of the back, wider where the shirt
    // blouses). The weight going from leg to leg is the crowd kit's walk (Mob.walk: the pelvis
    // sways over the leg that carries and rises on its side, lists and turns against the
    // shoulders, the body sinks as a heel lands and rises over the leg; what hangs follows
    // late), and everything is placed on it, so the shirt, the jeans, the belt, the sleeves, the
    // bag and the head all go with the walk.
    //
    // The crowd's kit measures near and far by z and picks a head's view by the heading, as a
    // camera looking down +z sees them; the door's camera looks down −z. So the world is turned
    // about the camera's eye until the camera looks straight at him (toward): the same picture,
    // and every view becomes the one the ray to him sees (his back, a lost profile as he turns).
    const WALK = { stride: 1.38, sway: 0.03, list: 0.12, bounce: 1, lean: 0.02, swing: 0.34 };
    const walkOpts = (o) => ({ ...WALK, ...o.walk, psi: o.psi ?? 0 });
    const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
    const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    function toward(cam, x, z) {
        const E = cam.eye, a = Math.atan2(x - E[0], z - E[2]), c = Math.cos(a), s = Math.sin(a);
        const tc = (lx, y, lz) => cam(E[0] + lx * c + lz * s, y, E[2] - lx * s + lz * c);
        tc.eye = [0, E[1], 0];
        return { cam: tc, d: Math.hypot(x - E[0], z - E[2]), a };
    }
    // an arm swinging with the walk, against its leg (the crowd kit's own swing): elbow, wrist
    function armSwing(B, K, i) {
        const sd = i ? 1 : -1, s0 = K.sho[i], U = B.upper, Fo = B.fore, A = K.swing ?? 0.46, al = -A * sd * Math.cos(2 * Math.PI * (K.ph - 0.03)) - 0.03;
        const fw = Math.max(0, al / A), bk = Math.max(0, -al / A), be = 0.14 + 0.5 * smooth(-A, A, al);
        const e = add(s0, [sd * (0.03 + 0.03 * bk), -U * Math.cos(al), U * Math.sin(al)]);
        return { e, w: add(e, [-sd * 0.06 * fw + sd * 0.015 * bk, -Fo * Math.cos(al + be), Fo * Math.sin(al + be)]) };
    }
    // The shop's flat paper bag (VideoShop's counter BAG: 0.23 from its bottom fold to its mouth,
    // 0.30 across, three tape cases in it) pinned under his left arm, in his own metres from the
    // body's axis: its mouth up, flat against his left side (inner sheet at x), its width along
    // him from z0 (just behind his back) to z1 (past his belly), the cases (0.205 × 0.125, three
    // deep: 9 cm) standing on its fold, from c0 to c1 and up to top; above them flat paper.
    const BAG = { x: -0.171, y0: 1.0, y1: 1.23, z0: -0.14, z1: 0.16, th: 0.092, top: 1.128, c0: -0.096, c1: 0.11 };
    // his left hand under the bag's bottom at its front corner: the palm up under the fold, the
    // fingers curled up round the front edge, the thumb up its outer face
    const CUP_POSE = { index: [26, 62, 34, 3], middle: [28, 66, 36, 0], ring: [32, 68, 36, -3], little: [36, 70, 34, -7], thumb: { out: 46, down: 6, nail: [0, 0.55, 0.83], bend: [6, 10] } };
    const WL0 = [-0.232, 1.004, 0.074], UL0 = [0.12, 0.3, 0.95], BL0 = [-0.42, -0.9, 0.08];

    // His head in the round, for the walk (seen from behind and, as he turns, in a lost
    // profile), in metres from the kit's head centre: x to his right, y up, z to his face.
    // The hair is a cap on an egg (HAIR_M) down to its hem (HEM_V: the hem's latitude round
    // the head, low over the nape, at the ears' tops on the sides, high over the forehead)
    // with pointed locks laid on it (LOCKS): their tips hang past the hem and stand off it at
    // the sides and over the forehead, so the outline round all of them is the hair's
    // silhouette from wherever the camera is. A lock: [θ round the head from the back
    // towards his right, latitude, Δθ to its tip, where its tip is, half width, how far
    // its tip lifts off, its curl, layer ('o' the outer, 'u' the dark one under it at the
    // nape)]; where its tip is: > 0, that far past the hem (metres), else its fall in latitude
    // (a lock ending on the head). No two the same size or lean, none evenly spaced.
    const HAIR_M = { c: [0, 0.03, -0.014], a: 0.112, b: 0.13, d: 0.118 };
    const HEM_V = [[0, -0.74], [0.5, -0.66], [1.0, -0.44], [1.45, -0.18], [1.75, -0.14], [2.2, -0.06], [2.7, 0.06], [Math.PI, 0.1]];
    const LOCKS = [
        // the nape: seven locks whose tips make the hem, a darker layer showing between them
        [-1.06, 0.24, -0.13, 0.024, 0.036, 0.012, -0.05, 'o'], [-0.72, 0.32, -0.05, 0.036, 0.04, 0.008, -0.02, 'o'], [-0.37, 0.2, 0.02, 0.021, 0.033, 0.006, 0.0, 'o'],
        [-0.04, 0.3, 0.05, 0.041, 0.042, 0.007, 0.03, 'o'], [0.31, 0.2, 0.06, 0.026, 0.034, 0.007, 0.02, 'o'], [0.63, 0.31, 0.1, 0.032, 0.039, 0.01, 0.05, 'o'], [0.99, 0.2, 0.13, 0.019, 0.032, 0.014, 0.07, 'o'],
        [-0.55, -0.3, -0.02, 0.013, 0.022, 0.004, 0, 'u'], [-0.2, -0.33, 0.01, 0.017, 0.02, 0.004, 0, 'u'], [0.16, -0.31, 0.02, 0.015, 0.023, 0.004, 0, 'u'], [0.47, -0.3, 0.03, 0.011, 0.019, 0.004, 0, 'u'],
        // the sides: flaring out over the ears' tops, one in front of each ear
        [1.27, 0.36, 0.09, 0.022, 0.031, 0.022, 0.1, 'o'], [1.55, 0.46, 0.05, 0.027, 0.028, 0.026, 0.06, 'o'], [1.86, 0.42, 0.08, 0.017, 0.022, 0.012, 0.04, 'o'],
        [-1.31, 0.33, -0.1, 0.025, 0.033, 0.025, -0.08, 'o'], [-1.6, 0.41, -0.04, 0.02, 0.026, 0.019, -0.05, 'o'], [-1.9, 0.37, -0.06, 0.015, 0.023, 0.01, -0.03, 'o'],
        // the fringe, its tips standing off the forehead
        [2.24, 0.62, 0.25, 0.012, 0.028, 0.02, 0.06, 'o'], [2.6, 0.7, 0.2, 0.026, 0.033, 0.025, 0.04, 'o'], [2.94, 0.73, 0.08, 0.018, 0.031, 0.027, 0.02, 'o'],
        [-2.9, 0.69, -0.1, 0.03, 0.03, 0.024, -0.03, 'o'], [-2.5, 0.66, -0.2, 0.015, 0.028, 0.02, -0.05, 'o'], [-2.16, 0.6, -0.2, 0.01, 0.026, 0.016, -0.05, 'o'],
        // over the back of the head, from round the whorl, ending on it: their edges are the strands
        [-0.62, 0.86, -0.18, -0.74, 0.044, 0.0, -0.06, 'o'], [-0.08, 0.92, -0.02, -0.8, 0.046, 0.0, 0.0, 'o'], [0.46, 0.88, 0.16, -0.72, 0.042, 0.0, 0.05, 'o'], [1.05, 0.8, 0.22, -0.6, 0.038, 0.0, 0.06, 'o'], [-1.15, 0.78, -0.24, -0.58, 0.039, 0.0, -0.06, 'o'],
    ];
    // the broken band of light across the back of the head: [θ, latitude of its middle, its
    // length (latitude), half width, lean]
    const SHINE = [[-1.36, 0.29, 0.557, 0.0031, -0.06], [-1.1, 0.27, 0.447, 0.0038, -0.05], [-0.87, 0.34, 0.548, 0.003, -0.04], [-0.63, 0.33, 0.557, 0.0044, -0.03], [-0.41, 0.3, 0.392, 0.0029, -0.02], [-0.17, 0.43, 0.87, 0.0045, 0.0], [0.09, 0.27, 0.209, 0.0024, 0.02], [0.36, 0.42, 0.574, 0.0039, 0.03], [0.62, 0.29, 0.239, 0.0023, 0.04], [0.9, 0.36, 0.585, 0.0036, 0.05], [1.18, 0.25, 0.189, 0.0021, 0.06], [1.48, 0.23, 0.5, 0.0031, 0.05], [1.82, 0.37, 0.47, 0.0034, 0.04], [2.15, 0.38, 0.264, 0.0025, 0.03], [-1.66, 0.3, 0.471, 0.0029, -0.05], [-1.98, 0.4, 0.394, 0.0031, -0.04]];
    const WHORL = [0.13, 1.02];
    // the face under the hair, its sides only (the back of the skull is the hair's and the
    // neck's): narrowing to the chin; and an ear, outlined in its own plane from where it joins
    // the head (a back along the head, b up)
    const FACE_M = { c: [0, -0.01, 0.016], a: 0.071, b: 0.108, d: 0.09 };
    const EAR = [[0.0, 0.03], [0.011, 0.037], [0.025, 0.036], [0.034, 0.025], [0.037, 0.009], [0.034, -0.008], [0.027, -0.023], [0.018, -0.035], [0.009, -0.043], [0.001, -0.042], [-0.002, -0.03]];

    function walking(g, camW, x, z, L, o) {
        const q = o.walk ? walkOpts(o) : { ...o, psi: o.psi ?? 0 }, psi = q.psi, TW = toward(camW, x, z), psiL = psi - TW.a;
        const { B, K, F, s0 } = Mob.rig('riku', TW.cam, 0, TW.d, { ...q, psi: psiL });
        // his own frame [right, up, forward] ↔ the world
        const cP = Math.cos(psi), sP = Math.sin(psi);
        const own = (p) => { const ax = p[0] - x, az = p[2] - z; return [ax * cP - az * sP, p[1], ax * sP + az * cP]; };
        const world = (p) => [x + p[0] * cP + p[2] * sP, p[1], z - p[0] * sP + p[2] * cP];
        const ownDir = (d) => [d[0] * cP - d[2] * sP, d[1], d[0] * sP + d[2] * cP];
        const worldDir = (d) => [d[0] * cP + d[2] * sP, d[1], -d[0] * sP + d[2] * cP];
        const eye = own(camW.eye), S = (p) => F.S(p);
        const xy = (p, k) => (k ? [p[0], p[1], 1] : [p[0], p[1]]), SX = (p, k) => xy(F.S(p), k);
        const lit = (c) => P.css(L(c, 0.3));
        // a shade is its paint where the light does not reach (k −0.5, as the PLAY shot's cloth);
        // the skin's is the skin itself in shade, as the shots paint his hands
        const dim = (c) => P.css(L(c, -0.5)), skinSh = P.css(L(C.skin, -0.9));
        const INKC = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5)), LW = Cel.LINE * 0.9, FW = Cel.FINE * 0.85;
        const pen = (m = 1) => ({ w: LW * m, color: INKC }), fine = (m = 1) => ({ w: FW * m, color: INKC });
        const fold = (pts, seed, m = 1) => { if (pts.length > 1) Cel.line(g, pts, { ...fine(m), seed, taper: [0.3, 0.4], tip: 0.15 }); };
        // the threads: the T-shirt's (its own green, darker), the jeans' gold, the belt's
        const stitchT = P.css(L(P.mix(C.shirtShade, P.C(Cel.INK), 0.3), 0.3)), stitchJ = P.css(L(P.C('#b46d28'), 0.45)), stitchB = P.css(L(P.C('#a28466'), 0.5));
        // stitching as the genre draws it: a dashed thread, `on` long and `off` apart (pixels)
        const dashes = (pts, on, off, color, w, seed) => {
            if (pts.length < 2) return;
            let left = on, draw = true, a = pts[0], run = [a], k = 0;
            for (let i = 1; i < pts.length; i++) {
                const b = pts[i];
                let d = Math.hypot(b[0] - a[0], b[1] - a[1]);
                while (d > left) { const u = left / d, m = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; if (draw) { run.push(m); Cel.line(g, run, { w, color, taper: [0, 0], tip: 1, press: 0, seed: seed + k++ }); } a = m; run = [a]; d -= left; draw = !draw; left = draw ? on : off; }
                left -= d; a = b; if (draw) run.push(b);
            }
            if (draw && run.length > 1) Cel.line(g, run, { w, color, taper: [0, 0], tip: 1, press: 0, seed: seed + k });
        };
        // the light: a way in his frame (o.light: the world's), by default from screen left, above, our side
        const scrR = [Math.cos(psiL), 0, Math.sin(psiL)], toCam = unit(sub(eye, [0, 1.2, 0]));
        const Lo = unit(o.light ? ownDir(o.light) : add(add(mul(scrR, -0.65), [0, 0.6, 0]), mul(toCam, 0.45)));

        // ---------------------------------------------------------------- the body's axis
        // between the pelvis (up to its joints' height) and the shoulders it leans, lists and
        // turns as the walk turns them; T3: a point authored on the standing build at [right,
        // up, forward] from the axis
        const sC = mul(add(K.sho[0], K.sho[1]), 0.5), sSl = (K.sho[1][1] - K.sho[0][1]) / (K.sho[1][0] - K.sho[0][0]);
        const pC = K.pel, pSl = (0.8 * (K.hip[1][1] - K.hip[0][1])) / (K.hip[1][0] - K.hip[0][0]);
        const axis = (py) => { const u = clamp((py - PEL_Y) / (SHO_Y - PEL_Y)); return { x: lerp(pC[0], sC[0], u), y: lerp(pC[1] - PEL_Y, sC[1] - SHO_Y, u), z: lerp(pC[2], sC[2], u), sl: lerp(pSl, sSl, u), yaw: lerp(K.yawP, K.yawC, u) }; };
        const T3 = (px, py, pz) => { const A = axis(py), c = Math.cos(A.yaw), s = Math.sin(A.yaw); return [A.x + px * c - pz * s, py + A.y + A.sl * px, A.z + px * s + pz * c]; };
        const turnN = (py, n) => { const A = axis(py), c = Math.cos(A.yaw), s = Math.sin(A.yaw); return [n[0] * c - n[2] * s, n[1], n[0] * s + n[2] * c]; };

        // ---------------------------------------------------------------- sections
        // a section round the body at height y: a across, bk deep behind, fr in front; dy(φ) a
        // rise of its own; φ goes round it from the middle of the back towards his right
        const sec = (y, a, bk, fr, dy = null) => ({ y, a, bk, fr, dy });
        const onSec = (R, ph, out = 0) => { const c = Math.cos(ph), b = (c >= 0 ? R.bk : R.fr) + out; return T3((R.a + out) * Math.sin(ph), R.y + (R.dy ? R.dy(ph) : 0), -b * c); };
        const nSec = (R, ph) => { const c = Math.cos(ph), b = c >= 0 ? R.bk : R.fr; return turnN(R.y, unit([Math.sin(ph) / R.a, 0, -c / b])); };
        const faces = (R, ph) => dot(nSec(R, ph), sub(eye, onSec(R, ph)));
        const litAt = (R, ph) => dot(nSec(R, ph), Lo);
        // what the camera sees of it: φ at its end on screen left (l) and on screen right (r)
        const NS = 96, DPH = (2 * Math.PI) / NS;
        const seen = (R) => {
            const f = [];
            let jm = 0;
            for (let j = 0; j < NS; j++) { f.push(faces(R, -Math.PI + j * DPH)); if (f[j] > f[jm]) jm = j; }
            const fj = (j) => f[((j % NS) + NS) % NS];
            let j0 = jm, j1 = jm;
            while (fj(j0 - 1) > 0 && jm - j0 < NS / 2) j0--;
            while (fj(j1 + 1) > 0 && j1 - jm < NS / 2) j1++;
            const p0 = -Math.PI + (j0 - fj(j0) / (fj(j0) - fj(j0 - 1) || 1)) * DPH, p1 = -Math.PI + (j1 + fj(j1) / (fj(j1) - fj(j1 + 1) || 1)) * DPH;
            return S(onSec(R, p0))[0] <= S(onSec(R, p1))[0] ? { l: p0, r: p1 } : { l: p1, r: p0 };
        };
        // the same for any ring: Pf(φ) its point, Nf(φ) its normal
        const seenG = (Pf, Nf) => {
            const f = [];
            let jm = 0;
            for (let j = 0; j < NS; j++) { const ph = -Math.PI + j * DPH; f.push(dot(Nf(ph), sub(eye, Pf(ph)))); if (f[j] > f[jm]) jm = j; }
            const fj = (j) => f[((j % NS) + NS) % NS];
            let j0 = jm, j1 = jm;
            while (fj(j0 - 1) > 0 && jm - j0 < NS / 2) j0--;
            while (fj(j1 + 1) > 0 && j1 - jm < NS / 2) j1++;
            const p0 = -Math.PI + (j0 - fj(j0) / (fj(j0) - fj(j0 - 1) || 1)) * DPH, p1 = -Math.PI + (j1 + fj(j1) / (fj(j1) - fj(j1 + 1) || 1)) * DPH;
            return S(Pf(p0))[0] <= S(Pf(p1))[0] ? { l: p0, r: p1 } : { l: p1, r: p0 };
        };
        const litG = (Nf, ph) => dot(Nf(ph), Lo);
        const termG = (Nf, e, f, k, n = 40) => {
            let prev = litG(Nf, e) - k;
            if (prev >= 0) return e;
            for (let i = 1; i <= n; i++) { const ph = lerp(e, f, i / n), cur = litG(Nf, ph) - k; if (cur >= 0) return lerp(e, f, (i - 1 + -prev / (cur - prev)) / n); prev = cur; }
            return f;
        };
        const arc = (R, a, b, n, out = 0) => Array.from({ length: n + 1 }, (_, i) => xy(S(onSec(R, lerp(a, b, i / n), out))));
        // a section between the rows of a table (top to bottom), at height y
        const rowOf = (rows, y) => {
            let i = 0;
            while (i < rows.length - 2 && rows[i + 1].y > y) i++;
            const A = rows[i], C = rows[i + 1], u = clamp((A.y - y) / (A.y - C.y || 1));
            return sec(y, lerp(A.a, C.a, u), lerp(A.bk, C.bk, u), lerp(A.fr, C.fr, u));
        };
        // a place on a table's surface by height and by how far across the back (px, metres)
        const onBack = (rows, y, px, out = 0) => { const R = rowOf(rows, y); return onSec(R, Math.asin(clamp(px / R.a, -1, 1)), out); };
        const vis = (rows, y, px) => { const R = rowOf(rows, y); return faces(R, Math.asin(clamp(px / R.a, -1, 1))) > 0.004; };
        // a fold on a surface, where the camera sees it ([y, px] points)
        const foldOn = (rows, pts, seed, m = 1) => {
            let run = [];
            const flush = () => { if (run.length > 1) fold(run, seed + run.length, m); run = []; };
            for (const [y, px] of pts) { if (vis(rows, y, px)) run.push(SX(onBack(rows, y, px))); else flush(); }
            flush();
        };
        // [y, px] points made dense
        const dens = (pts, k = 4) => { const out = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < k; j++) { const u = j / k; out.push([lerp(pts[i][0], pts[i + 1][0], u), lerp(pts[i][1], pts[i + 1][1], u)]); } out.push(pts[pts.length - 1]); return out; };
        // the side that turns from the light (chosen once for the figure, as a painter would)
        const shadeSide = (() => { const R = sec(1.235, 0.168, 0.098, 0.106), v = seen(R); return litAt(R, v.l) < litAt(R, v.r) ? 'l' : 'r'; })();
        // the terminator on a section: from its shade end towards the other, where the light
        // reaches k (its end itself, if no shade)
        const term = (R, v, k, lf = (ph) => litAt(R, ph)) => {
            const e = shadeSide === 'l' ? v.l : v.r, f = shadeSide === 'l' ? v.r : v.l, n = 40;
            let prev = lf(e) - k;
            if (prev >= 0) return e;
            for (let i = 1; i <= n; i++) {
                const ph = lerp(e, f, i / n), cur = lf(ph) - k;
                if (cur >= 0) return lerp(e, f, (i - 1 + -prev / (cur - prev)) / n);
                prev = cur;
            }
            return f;
        };
        // one tone over a table of sections: the terminator down, the turned-away edge (pushed
        // out past the outline) back up; kOf(y): where the light gives out at that height
        const shadeOf = (rows, kOf, ext = 10) => {
            const vs = rows.map(seen), e = (i) => (shadeSide === 'l' ? vs[i].l : vs[i].r), n = rows.length;
            const tp = rows.map((R, i) => xy(S(onSec(R, term(R, vs[i], kOf(R.y)))))), ep = rows.map((R, i) => xy(S(onSec(R, e(i), 0.05))));
            tp[0] = [tp[0][0], tp[0][1] - ext]; ep[0] = [ep[0][0], ep[0][1] - ext]; tp[n - 1] = [tp[n - 1][0], tp[n - 1][1] + ext]; ep[n - 1] = [ep[n - 1][0], ep[n - 1][1] + ext];
            return [...tp, ...ep.reverse()];
        };
        const tableK = (tab) => (y) => { let i = 0; while (i < tab.length - 2 && tab[i + 1][0] > y) i++; const [y0, k0] = tab[i], [y1, k1] = tab[i + 1]; return lerp(k0, k1, clamp((y0 - y) / (y0 - y1 || 1))); };
        const heavy = { closed: true, w: LW * 2, color: INKC };

        // ---------------------------------------------------------------- the tables
        // the T-shirt's body, collar to belt (the shoulders' round goes on into the sleeves)
        const TEE = [[1.396, 0.068, 0.05, 0.05], [1.385, 0.097, 0.057, 0.054], [1.371, 0.124, 0.064, 0.058], [1.357, 0.146, 0.07, 0.064], [1.344, 0.158, 0.076, 0.07], [1.325, 0.165, 0.083, 0.08], [1.3, 0.168, 0.09, 0.09], [1.27, 0.169, 0.095, 0.1], [1.235, 0.168, 0.098, 0.106], [1.19, 0.165, 0.1, 0.11], [1.13, 0.1605, 0.098, 0.108], [1.07, 0.1555, 0.094, 0.1], [1.01, 0.153, 0.095, 0.098], [0.985, 0.156, 0.102, 0.104]].map((r) => sec(...r));
        const lipWob = (ph) => 0.0035 * Math.sin(ph * 5.4 + 0.6) + 0.002 * Math.sin(ph * 13 + 2);
        const LIP = sec(0.958, 0.152, 0.113, 0.105, (ph) => 0.004 * Math.cos(ph) + lipWob(ph));
        const NECKLINE = sec(1.413, 0.057, 0.054, 0.054, (ph) => { const c = Math.cos(ph); return c > 0 ? 0.012 * c : 0.03 * c; });
        // the jeans' seat, waistband to the fold under the buttocks
        const SEAT = [[0.963, 0.136, 0.104, 0.1], [0.934, 0.146, 0.112, 0.1], [0.908, 0.154, 0.12, 0.098], [0.87, 0.158, 0.126, 0.095], [0.83, 0.156, 0.124, 0.09], [0.8, 0.15, 0.115, 0.085]].map((r) => sec(...r));
        // the neck, from inside the collar up under the hair: it leans from the shoulders to the head
        const NB = [sC[0], 0, sC[2] - 0.012], NT = [K.head[0], 0, K.head[2] - 0.035];
        const neckAt = (y, r, ph, out = 0) => { const u = clamp((y - 1.392) / (1.53 - 1.392)), c = [lerp(NB[0], NT[0], u), y + sC[1] - SHO_Y, lerp(NB[2], NT[2], u)], yaw = K.yawC * (1 - 0.6 * u); return add(c, [(r + out) * Math.sin(ph + 0) * Math.cos(yaw) + (r + out) * Math.cos(ph) * Math.sin(yaw), 0, (r + out) * Math.sin(ph) * Math.sin(yaw) - (r + out) * Math.cos(ph) * Math.cos(yaw)]); };

        // ---------------------------------------------------------------- the arms' joints
        const U = B.upper, FO = B.fore, JL = K.sho[0], JR = K.sho[1];
        // his left arm pins the bag: the elbow out and back over it, the forearm along its
        // bottom, the hand under its front corner (cast/hand3.js, solved from the shoulder)
        const arms = [null, null];
        if (o.bag) {
            const W = T3(...WL0), A = Hand3.place({ shoulder: world(JL), wrist: world(W), u: worldDir(turnN(1, unit(UL0))), w: worldDir(turnN(1, unit(BL0))), pose: CUP_POSE, side: 'left', upper: U, fore: FO, size: 0.97, swivel: worldDir(turnN(1.1, [-0.6, -0.1, -1])) });
            arms[0] = { i: 0, J: JL, E: own(A.elbow), W, hand: A };
        } else if (!o.walk) {
            // standing, his left hand is in the front pocket of his jeans: the wrist at the
            // pocket's mouth, the elbow out and back (a two-bone reach towards out-and-behind)
            const W = [K.pel[0] - 0.122, K.pel[1] - 0.004, 0.085], d0 = sub(W, JL), d = Math.min(len(d0), (U + FO) * 0.99), dir = unit(d0), a = (U * U - FO * FO + d * d) / (2 * d), h = Math.sqrt(Math.max(0, U * U - a * a));
            const pole = [-0.55, 0, -1], per = unit(sub(pole, mul(dir, dot(pole, dir))));
            arms[0] = { i: 0, J: JL, E: add(JL, add(mul(dir, a), mul(per, h))), W, pocket: true };
        } else { const a = armSwing(B, K, 0); arms[0] = { i: 0, J: JL, E: a.e, W: a.w }; }
        if (o.arm) arms[1] = { i: 1, J: JR, E: own(o.arm.e), W: own(o.arm.w), draw: o.arm.draw };
        else if (!o.walk) arms[1] = { i: 1, J: JR, E: add(JR, [0.03, -0.28, 0.0]), W: add(JR, [0.04, -0.525, 0.03]) };
        else { const a = armSwing(B, K, 1); arms[1] = { i: 1, J: JR, E: a.e, W: a.w }; }
        // which side of the body each arm is on, on the screen; whether it is nearer than the
        // body's side there (an arm swung back, or the near arm of a turned body) or beyond it
        const midX = S(T3(0, 1.2, 0))[0];
        for (const A of arms) {
            A.side = S(A.J)[0] >= midX ? 1 : -1;
            const R = rowOf(TEE, clamp(A.E[1], 1.0, 1.29)), v = seen(R), rim = S(onSec(R, A.side > 0 ? v.r : v.l));
            A.over = S(A.E)[3] < rim[3] - 0.005;
        }
        // ---------------------------------------------------------------- the arms in the round
        // A sleeve and a bare upper arm are rings round the bone from the shoulder's joint: what
        // the camera sees of them is the outline round all their rings (a tube seen from anywhere,
        // its far end foreshortened as the arm swings back to us), the hem is the half of its ring
        // on our side (all of it, with the sleeve's inside, where the opening is turned to us),
        // the shade is where the rings turn from the light.
        const HEM = 0.165, DOWN = [0, -1, 0];
        const inPoly = (poly, p) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
        for (const A of arms) {
            A.ua = unit(sub(A.E, A.J)); A.Lr = len(sub(A.E, A.J));
            A.e1 = unit(cross(A.ua, Math.abs(A.ua[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])); A.e2 = cross(A.ua, A.e1);
            const gd = sub(DOWN, mul(A.ua, dot(DOWN, A.ua)));
            A.gd = len(gd) > 0.05 ? unit(gd) : [0, 0, 0];
        }
        const ringC = (A, t, sag = 0) => add(add(A.J, mul(A.ua, t)), mul(A.gd, sag));
        const ringP = (A, t, r, sag = 0) => (a, out = 0) => add(ringC(A, t, sag), add(mul(A.e1, (r + out) * Math.cos(a)), mul(A.e2, (r + out) * Math.sin(a))));
        const ringN = (A) => (a) => add(mul(A.e1, Math.cos(a)), mul(A.e2, Math.sin(a)));
        const ringPts = (A, t, r, sag = 0, n = 24) => { const f = ringP(A, t, r, sag); return Array.from({ length: n }, (_, k) => f((k / n) * 2 * Math.PI)); };
        // the outline round some rings (and discs: [centre, radius]), each screen point tagged with its ring
        const hullOf = (rings, discs = []) => {
            const all = [];
            rings.forEach((R, j) => R.forEach((p) => { const q = S(p); all.push([q[0], q[1], j + 1]); }));
            discs.forEach(([c, r]) => { const q = S(c); for (let k = 0; k < 24; k++) { const a = (k / 24) * 2 * Math.PI; all.push([q[0] + Math.cos(a) * r * q[2], q[1] + Math.sin(a) * r * q[2], 99]); } });
            const h = P.hull(all);
            return { pts: h.map((p) => [p[0], p[1]]), tag: h.map((p) => p[2]) };
        };
        // the shade on a tube: per ring, from where the light gives out (k) to the edge turned from it
        // (its edge waving a little along the tube, as the shirt's does: wob, a share of the way round)
        const tubeShade = (A, rows, k, ext = 6, wob = 0.05) => {
            const tp = [], ep = [];
            for (const [t, r, sg] of rows) {
                const Pf = ringP(A, t, r, sg), Nf = ringN(A), v = seenG(Pf, Nf), sl = litG(Nf, v.l), sr = litG(Nf, v.r), e = sl < sr ? v.l : v.r, f = sl < sr ? v.r : v.l;
                tp.push(xy(S(Pf(termG(Nf, e, f, k) + (f - e) * wob * (Math.sin(t * 47 + 1.3) + 0.5 * Math.sin(t * 113)))))); ep.push(xy(S(Pf(e, 0.03))));
            }
            const n = tp.length, d = sub(tp[n - 1], tp[0]).slice(0, 2), dl = Math.hypot(d[0], d[1]) || 1;
            tp[0] = [tp[0][0] - (d[0] / dl) * ext, tp[0][1] - (d[1] / dl) * ext]; ep[0] = [ep[0][0] - (d[0] / dl) * ext, ep[0][1] - (d[1] / dl) * ext];
            tp[n - 1] = [tp[n - 1][0] + (d[0] / dl) * ext, tp[n - 1][1] + (d[1] / dl) * ext]; ep[n - 1] = [ep[n - 1][0] + (d[0] / dl) * ext, ep[n - 1][1] + (d[1] / dl) * ext];
            return [...tp, ...ep.reverse()];
        };
        // the sleeve, from over the shoulder's round to its hem: wide and short, its underside
        // hanging off the arm a little more towards the hem. [t down the bone, radius, sag]
        const SLV = [[-0.032, 0.026, 0], [-0.014, 0.041, 0], [0.012, 0.052, 0.002], [0.055, 0.059, 0.005], [0.11, 0.064, 0.009], [HEM, 0.067, 0.012]];
        const sleeveHull = (A) => hullOf(SLV.map(([t, r, sg]) => ringPts(A, t, r, sg)));
        // the bare upper arm out of it, to the elbow's round
        // (every 1.2 cm: the deltoid's foot, the round of the biceps and triceps, narrowing to the elbow)
        const armProf = tableK([[0, 0.039], [0.5, 0.0392], [0.62, 0.0395], [0.76, 0.037], [0.9, 0.0335], [1, 0.032]].map(([u, r]) => [-u, r]));
        const armRows = (A) => { const out = []; for (let t = HEM - 0.04; t < A.Lr - 0.01; t += 0.012) out.push([t, armProf(-t / A.Lr), 0]); out.push([A.Lr - 0.004, 0.032, 0]); return out; };
        // a contiguous run of a ring's angles the camera sees (n steps), in order round it
        const visRun = (n, f) => { const ok = Array.from({ length: n }, (_, k) => f((k / n) * 2 * Math.PI)), s0 = ok.findIndex((v, k) => !v && ok[(k + 1) % n]); if (s0 < 0) return ok[0] ? Array.from({ length: n + 1 }, (_, k) => (k / n) * 2 * Math.PI) : []; const out = []; for (let k = 1; k <= n; k++) { const i = (s0 + k) % n; if (!ok[i]) break; out.push((i / n) * 2 * Math.PI); } return out; };
        // the sleeve's shadow on the arm under its hem: deeper where the arm turns from the light
        const sleeveShadow = (A) => {
            const Nf = ringN(A), as = visRun(36, (a) => dot(Nf(a), sub(eye, ringP(A, HEM + 0.01, 0.039)(a))) > -0.004);
            const lo = as.map((a) => xy(S(ringP(A, HEM + 0.007 + 0.022 * (0.5 - 0.5 * dot(Nf(a), Lo)) + 0.003 * Math.sin(a * 3 + 1), 0.0396)(a, 0.002))));
            const up = as.map((a) => xy(S(ringP(A, HEM - 0.025, 0.0396)(a, 0.002))));
            return [...lo, ...up.reverse()];
        };
        const bare = (A, seed, clip = null) => {
            // (an arm whose forearm is hidden, under the bag: its first few centimetres from the elbow, so the bend reads)
            const fd = unit(sub(A.W, A.E)), stub = A.foreDone ? [0.035, 0.07].map((t) => Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * 2 * Math.PI, e1 = unit(cross(fd, [0, 1, 0])), e2 = cross(fd, e1); return add(add(A.E, mul(fd, t)), add(mul(e1, 0.03 * Math.cos(a)), mul(e2, 0.03 * Math.sin(a)))); })) : [];
            const H = hullOf([...armRows(A).map(([t, r]) => ringPts(A, t, r)), ...stub], [[A.E, A.foreDone ? 0.03 : 0.033]]), Es = S(A.E), Ws = S(A.W), dw = unit([Ws[0] - Es[0], Ws[1] - Es[1], 0]);
            const paint = () => {
                Cel.piece(g, { shape: H.pts, fill: lit(C.skin), line: false, shade: [[tubeShade(A, armRows(A), 0.12), skinSh], [sleeveShadow(A), skinSh]] });
                // its outline, but where the forearm goes on from the elbow (there the forearm's own line takes over)
                const keep = H.pts.map((p) => { const dx = p[0] - Es[0], dy = p[1] - Es[1], d = Math.hypot(dx, dy); return !(d < 0.07 * Es[2] && dx * dw[0] + dy * dw[1] > 0.25 * d); });
                let run = [];
                const runs = [];
                const n = H.pts.length;
                let i0 = keep.indexOf(false);
                if (i0 < 0 || A.foreDone) { Cel.line(g, H.pts, { ...pen(), closed: true, seed: seed + 'o' }); }
                else {
                    for (let k = 1; k <= n; k++) { const i = (i0 + k) % n; if (keep[i]) run.push(H.pts[i]); else { if (run.length > 1) runs.push(run); run = []; } }
                    if (run.length > 1) runs.push(run);
                    runs.forEach((r, j) => Cel.line(g, r, { ...pen(), seed: seed + 'o' + j, taper: [0.2, 0.2] }));
                    // the crease where the arm bends, into the elbow from the forearm's side (not when
                    // we see the elbow's point: then the crease is on its far side)
                    const fd0 = unit(sub(A.W, A.E)), bis0 = sub(A.ua, fd0), pointSeen = len(bis0) > 0.45 && dot(unit(bis0), sub(eye, A.E)) > 0;
                    const side = [-dw[1], dw[0]], c0 = [Es[0] + dw[0] * 0.01 * Es[2], Es[1] + dw[1] * 0.01 * Es[2]];
                    const sgn = Math.sign(side[0] * (S(add(A.E, A.e1))[0] - Es[0]) + side[1] * (S(add(A.E, A.e1))[1] - Es[1])) || 1;
                    void sgn;
                    if (!pointSeen) fold([[c0[0] + side[0] * 0.026 * Es[2], c0[1] + side[1] * 0.026 * Es[2]], [c0[0] + side[0] * 0.012 * Es[2] - dw[0] * 0.006 * Es[2], c0[1] + side[1] * 0.012 * Es[2] - dw[1] * 0.006 * Es[2]], [c0[0] + side[0] * 0.002 * Es[2] - dw[0] * 0.008 * Es[2], c0[1] + side[1] * 0.002 * Es[2] - dw[1] * 0.008 * Es[2]]], seed + 'c', 0.9);
                }
            };
            if (clip) Cel.within(g, clip, paint); else paint();
            // the point of the elbow, where the arm bends (on its back, if we see it)
            if (!clip) {
                const fd = unit(sub(A.W, A.E)), bis0 = sub(A.ua, fd);
                if (len(bis0) > 0.45) {
                    const bis = unit(bis0), c0 = add(A.E, mul(bis, 0.026)), per = unit(cross(bis, unit(sub(eye, c0))));
                    if (dot(bis, sub(eye, A.E)) > 0) fold([xy(S(add(add(A.E, mul(bis, 0.02)), mul(per, 0.009)))), xy(S(add(c0, mul(fd, -0.004)))), xy(S(add(add(A.E, mul(bis, 0.02)), mul(per, -0.009))))], seed + 'el', 0.7);
                }
            }
        };
        // the forearm and the hand: the shot's (o.arm.draw), or his left one under the bag
        const skinPaint = { fill: lit(C.skin), shade: skinSh, nail: P.css(L(P.C('#f9e7e2'), 0.5)), ink: INKC };
        const V = o.camera ? Hand3.view(o.camera) : null, LW3 = o.light ?? worldDir(Lo);
        const bagBox = () => { const c = T3(BAG.x - BAG.th / 2, (BAG.y0 + BAG.top) / 2, (BAG.c0 + BAG.c1) / 2), ax = [turnN(1.06, [1, 0, 0]), [0, 1, 0], turnN(1.06, [0, 0, 1])]; return V.box({ c: world(c), ax: ax.map(worldDir), h: [BAG.th / 2 + 0.002, (BAG.top - BAG.y0) / 2 + 0.004, (BAG.c1 - BAG.c0) / 2 + 0.01] }); };
        // a tube from P0 to P1 (for rings round a bone that is not the upper arm)
        const tubeOf = (P0, P1) => { const ua = unit(sub(P1, P0)), e1 = unit(cross(ua, Math.abs(ua[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])); return { J: P0, ua, e1, e2: cross(ua, e1), gd: [0, 0, 0], Lr: len(sub(P1, P0)) }; };
        // his left forearm, standing: from the elbow forward and down round his hip into the pocket
        const pocketFore = (A) => {
            const T = tubeOf(A.E, A.W), rows = Array.from({ length: 13 }, (_, i) => { const t = lerp(-0.01, T.Lr, i / 12); return [t, lerp(0.031, 0.024, (i / 12) ** 1.3) + 0.002 * Math.sin((i / 12) * Math.PI), 0]; }), H = hullOf(rows.map(([t, r]) => ringPts(T, t, r)));
            Cel.piece(g, { shape: H.pts, fill: lit(C.skin), line: pen(), seed: 'fp', shade: [[tubeShade(T, rows, 0.12), skinSh]] });
        };
        const fore = (A) => {
            if (A.pocket) pocketFore(A);
            else if (A.draw) A.draw(g);
            else if (A.hand && V) Hand3.draw(g, V.arm(A.hand), V.cam, { ...skinPaint, seed: 'lh', light: V.dir(LW3), behind: [bagBox()] });
        };
        // the sleeve's paint; withLine: all round (an arm beyond the body), else only where it
        // lies over the body (its outline beyond the body is the one round body and sleeves)
        const sleevePaint = (A, withLine, torsoPoly) => {
            const H = sleeveHull(A), hem = ringPts(A, HEM, 0.067, 0.012, 28), hc = ringC(A, HEM, 0.012), open = dot(A.ua, unit(sub(eye, hc)));
            Cel.piece(g, { shape: H.pts, fill: lit(C.shirt), line: withLine ? pen() : false, seed: 'sv' + A.i, shade: [[tubeShade(A, SLV.slice(1), 0.15), dim(C.shirtShade)]] });
            if (!withLine) {
                // its edge over the body: the outline's runs from the lower rings that lie inside the body's shape
                let run = [];
                const n = H.pts.length, runs = [], ok = (i) => H.tag[i] >= 3 && inPoly(torsoPoly, [(H.pts[i][0] + H.pts[(i + 1) % n][0]) / 2, (H.pts[i][1] + H.pts[(i + 1) % n][1]) / 2]);
                for (let i = 0; i < n; i++) { if (ok(i)) { if (!run.length) run.push(H.pts[i]); run.push(H.pts[(i + 1) % n]); } else if (run.length) { runs.push(run); run = []; } }
                if (run.length) runs.push(run);
                runs.forEach((r, j) => { if (r.length > 1) Cel.line(g, r, { ...pen(), seed: 'si' + A.i + j, taper: [0.25, 0.25] }); });
            }
            const hs = hem.map((p) => xy(S(p)));
            if (open > 0.04) {
                // the opening turned to us: the sleeve's inside round the arm, the arm coming out of it
                Cel.fill(g, hs, lit(C.sleeveIn));
                bare(A, 'ab' + A.i, hs);
                Cel.line(g, hs, { ...pen(0.95), closed: true, seed: 'hm' + A.i });
            } else {
                const near = hem.map((p) => dot(sub(p, hc), sub(eye, hc)) > 0), i0 = near.findIndex((v, i) => v && !near[(i + hem.length - 1) % hem.length]), out = [];
                for (let k = 0; k < hem.length && i0 >= 0; k++) { const i = (i0 + k) % hem.length; if (!near[i]) break; out.push(hs[i]); }
                if (out.length > 1) Cel.line(g, out, { ...pen(), seed: 'hm' + A.i, taper: [0.1, 0.1] });
            }
            // the hem turned up inside (2 cm): its top edge pressed through, its stitching just above the opening
            const sc = S(A.J)[2], nearHalf = (t, r, sg, out = 0.0006) => { const f = ringP(A, t, r, sg), run = [], runs = []; for (let k = 0; k <= 36; k++) { const a = (k / 36) * 2 * Math.PI, p = f(a, out); if (dot(sub(f(a, 0.01), p), sub(eye, p)) > 0 && (!torsoPoly || withLine || !inPoly(torsoPoly, xy(S(p))) || true)) run.push(xy(S(p))); else if (run.length) { runs.push(run.splice(0)); } } if (run.length) runs.push(run); return runs.filter((r) => r.length > 2); };
            nearHalf(HEM - 0.021, 0.0665, 0.0115).forEach((r, j) => fold(r.slice(1, -1), 'ht' + A.i + j, 0.6));
            nearHalf(HEM - 0.013, 0.067, 0.0118).forEach((r, j) => dashes(r.slice(1, -1), 0.0022 * sc, 0.0014 * sc, stitchT, FW * 0.75, 'hs' + A.i + j));
            // the armhole's seam round the top of the shoulder, where we see it, and its stitching
            const Sf = ringP(A, -0.008, 0.045), Nf = ringN(A), v = seenG(Sf, Nf), seam = [], st = [];
            const Sg = ringP(A, 0.0, 0.049);
            for (let k = 0; k <= 12; k++) { const a = lerp(v.l, v.r, k / 12), p = Sf(a); if (torsoPoly && !withLine && !inPoly(torsoPoly, xy(S(p))) && k > 0 && k < 12) continue; seam.push(xy(S(p))); }
            for (let k = 1; k < 24; k++) { const a = lerp(v.l, v.r, k / 24), p = Sg(a, 0.0006); if (torsoPoly && !withLine && !inPoly(torsoPoly, xy(S(p)))) continue; st.push(xy(S(p))); }
            fold(seam.length > 2 ? seam : [], 'ms' + A.i, 0.85);
            dashes(st, 0.0022 * sc, 0.0014 * sc, stitchT, FW * 0.75, 'mst' + A.i);
        };
        const armWhole = (A, withLine, torsoPoly) => { if (!A.foreDone && !A.foreDrawn) fore(A); bare(A, 'a' + A.i); sleevePaint(A, withLine, torsoPoly); };

        // the bag: two sheets of kraft paper, the outer one over the cases; a grid on each,
        // drawn cell by cell so its outline is what the camera sees from wherever it is
        const bag = () => {
            const NU = 26, NV = 20, th = (u, v) => {
                const zz = lerp(BAG.z0, BAG.z1, u), yy = lerp(BAG.y0, BAG.y1, v);
                const tz = zz < BAG.c0 ? (BAG.c0 - zz) / (BAG.c0 - BAG.z0) : zz > BAG.c1 ? (zz - BAG.c1) / (BAG.z1 - BAG.c1) : 0;
                const ty = yy > BAG.top ? (yy - BAG.top) / 0.05 : 0, tb = yy < BAG.y0 + 0.026 ? (BAG.y0 + 0.026 - yy) / 0.026 : 0;
                const k = (1 - smooth(0, 1, tz) ** 0.65) * (1 - smooth(0, 1, ty)) * Math.sqrt(Math.max(0, 1 - tb * tb));
                return 0.003 + BAG.th * k;
            };
            const P3 = (u, v, outer) => T3(BAG.x - (outer ? th(u, v) : 0) + (outer ? 0 : 0.001), lerp(BAG.y0, BAG.y1, v), lerp(BAG.z0, BAG.z1, u));
            const sheets = [true, false].map((outer) => Array.from({ length: NV + 1 }, (_, j) => Array.from({ length: NU + 1 }, (_, i) => P3(i / NU, j / NV, outer))));
            const scr = sheets.map((G) => G.map((row) => row.map((p) => xy(S(p)))));
            const paper = P.mix(P.C('#cfae84'), P.C('#9a7058'), 0.3), paperShade = P.mix(P.mix(paper, P.C('#000000'), 0.08), P.C('#6e5f57'), 0.3), edge = P.mix(paper, P.C('#3a3236'), 0.65);
            const cells = [];
            sheets.forEach((G, si) => {
                for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
                    const a = G[j][i], b = G[j][i + 1], c = G[j + 1][i + 1], d = G[j + 1][i];
                    let n = cross(sub(c, a), sub(d, b));
                    if (si === 1) n = mul(n, -1);      // the outer sheet faces out (−x), the inner one in (+x)
                    n = unit(n);
                    const m = mul(add(add(a, b), add(c, d)), 0.25);
                    cells.push({ si, i, j, n, see: dot(n, sub(eye, m)) > 0, lt: dot(n, Lo), q: [scr[si][j][i], scr[si][j][i + 1], scr[si][j + 1][i + 1], scr[si][j + 1][i]] });
                }
            });
            const wound = (path, qq) => {
                let ar = 0;
                qq.forEach((p, k) => { const n2 = qq[(k + 1) % qq.length]; ar += p[0] * n2[1] - n2[0] * p[1]; });
                if (Math.abs(ar) < 1e-6) return;
                (ar < 0 ? qq.slice().reverse() : qq).forEach(([px, py], k) => (k ? path.lineTo(px, py) : path.moveTo(px, py)));
                path.closePath();
            };
            const all = new Path2D(), shade = new Path2D();
            for (const c of cells) { wound(all, c.q); if (c.see && c.lt < 0.02) wound(shade, c.q); }
            g.save();
            // the outline round all of it: every cell's edge heavy, the fills over them
            g.lineWidth = LW * 2; g.lineJoin = 'round'; g.strokeStyle = P.css(L(edge, 0)); g.stroke(all);
            g.fillStyle = lit(paper); g.fill(all, 'nonzero');
            g.clip(all, 'nonzero');
            g.fillStyle = lit(paperShade); g.fill(shade, 'nonzero');
            // the print on the faces we see: the shop's mark in its pink ring, its name
            for (const si of [0, 1]) {
                const pr = (px, py) => xy(S(P3(lerp(0.18, 0.82, px), lerp(0.84, 0.2, py), si === 0)));
                const nf = cells.find((c) => c.si === si && c.i === NU >> 1 && c.j === NV >> 1);
                if (!nf || !nf.see || si === 1) continue;           // (the face against him is plain)
                const ring = Array.from({ length: 20 }, (_, i) => { const t = (i / 20) * Math.PI * 2; return pr(0.5 + 0.17 * Math.cos(t), 0.3 + 0.22 * Math.sin(t)); });
                Cel.fill(g, ring, lit(P.C('#dfa6ae')));
                Cel.fill(g, [pr(0.42, 0.2), pr(0.58, 0.2), pr(0.58, 0.4), pr(0.42, 0.4)], lit(paper));
                Cel.fill(g, [pr(0.25, 0.62), pr(0.75, 0.62), pr(0.75, 0.72), pr(0.25, 0.72)], lit(P.C('#f4eee0')));
                Cel.fill(g, [pr(0.3, 0.8), pr(0.7, 0.8), pr(0.7, 0.92), pr(0.3, 0.92)], lit(P.C('#3e4a70')));
            }
            g.restore();
            // the paper creased round the cases: from their corners out to the seams and the mouth
            const cr = (pts, seed) => {
                const run = [];
                for (const [z0, y0] of pts) {
                    const u = (z0 - BAG.z0) / (BAG.z1 - BAG.z0), v = (y0 - BAG.y0) / (BAG.y1 - BAG.y0), c = cells.find((cc) => cc.si === 0 && cc.i === Math.min(NU - 1, Math.floor(u * NU)) && cc.j === Math.min(NV - 1, Math.floor(v * NV)));
                    if (c && c.see) run.push(xy(S(P3(u, v, true))));
                }
                if (run.length > 1) Cel.line(g, run, { w: FW * 0.85, color: P.css(L(edge, 0)), seed, taper: [0.3, 0.4], tip: 0.15 });
            };
            cr([[BAG.c0 + 0.004, BAG.top - 0.01], [BAG.c0 - 0.02, BAG.top + 0.02], [BAG.z0 + 0.006, BAG.top + 0.05]], 'bc1');
            cr([[BAG.c0 + 0.002, BAG.y0 + 0.03], [BAG.c0 - 0.022, BAG.y0 + 0.016], [BAG.z0 + 0.004, BAG.y0 + 0.006]], 'bc2');
            cr([[BAG.c0 - 0.004, BAG.y0 + 0.07], [BAG.c0 - 0.026, BAG.y0 + 0.064], [BAG.z0 + 0.006, BAG.y0 + 0.07]], 'bc3');
            cr([[BAG.c0 + 0.02, BAG.top + 0.004], [0.0, BAG.top + 0.012], [BAG.c1 - 0.02, BAG.top + 0.004]], 'bc4');
            cr([[BAG.c1 - 0.004, BAG.top - 0.01], [BAG.c1 + 0.02, BAG.top + 0.022], [BAG.z1 - 0.006, BAG.top + 0.05]], 'bc5');
        };

        // ---------------------------------------------------------------- 1 · what is beyond the body
        const bagBehind = psiL > -0.1;
        // his left hand under the bag: beyond the bag and the body from wherever this camera sees him
        if (o.bag && bagBehind && arms[0].hand) { fore(arms[0]); arms[0].foreDone = true; }
        // standing, his left forearm goes round his hip into the pocket: the jeans cover its end
        if (arms[0].pocket) { fore(arms[0]); arms[0].foreDrawn = true; }
        if (o.bag && bagBehind) bag();
        for (const A of arms) if (!A.over) armWhole(A, true, null);

        // ---------------------------------------------------------------- 2 · the jeans
        // the seat, then each leg (the far one first): the outline round all of them is one;
        // the near leg's own sides are lines over the far one
        const legs = [0, 1].map((i) => ({ i, d: S(K.knee[i])[3] + S(K.hip[i])[3] }));
        const near = legs[0].d < legs[1].d ? 0 : 1;
        const legPt = (i, part, t, a, k) => {
            const A = part === 'thigh' ? K.hip[i] : K.knee[i], Bb = part === 'thigh' ? K.knee[i] : K.ank[i], d = unit(sub(Bb, A)), p = add(A, mul(d, t)), sp = S(p), sq = S(add(p, mul(d, 0.05)));
            let nx = -(sq[1] - sp[1]), ny = sq[0] - sp[0];
            const nl = Math.hypot(nx, ny) || 1;
            nx /= nl; ny /= nl;
            const so = S(add(p, [(i ? 1 : -1) * 0.05, 0, 0]));
            if ((so[0] - sp[0]) * nx + (so[1] - sp[1]) * ny < 0) { nx = -nx; ny = -ny; }
            return xy([sp[0] + nx * a * sp[2], sp[1] + ny * a * sp[2]], k);
        };
        const OUT_T = [[-0.04, 0.085], [0.05, 0.083], [0.13, 0.082], [0.22, 0.079], [0.3, 0.075], [0.37, 0.07], [0.424, 0.066]], OUT_S = [[0.08, 0.062], [0.25, 0.059], [0.42, 0.058]];
        const IN_S = [[0.42, -0.056], [0.25, -0.056], [0.08, -0.059]], IN_T = [[0.424, -0.061], [0.33, -0.064], [0.24, -0.068], [0.16, -0.07], [0.08, -0.07], [-0.04, -0.06]];
        const legShape = (i) => [...OUT_T.map(([t, a]) => legPt(i, 'thigh', t, a)), ...OUT_S.map(([t, a], j) => legPt(i, 'shin', t, a, j === 2)), ...IN_S.map(([t, a], j) => legPt(i, 'shin', t, a, j === 0)), ...IN_T.map(([t, a]) => legPt(i, 'thigh', t, a))];
        // the shade down a leg: on the side from the light, as wide as a round leg turns from it there
        const legShade = (i) => {
            const sdL = shadeSide === 'r' ? 1 : -1, pts = [], rim = [];
            for (const [part, t, r] of [['thigh', -0.04, 0.085], ['thigh', 0.1, 0.082], ['thigh', 0.22, 0.079], ['thigh', 0.34, 0.072], ['shin', 0.05, 0.062], ['shin', 0.3, 0.058], ['shin', 0.42, 0.058]]) {
                const A = part === 'thigh' ? K.hip[i] : K.knee[i], Bb = part === 'thigh' ? K.knee[i] : K.ank[i], d = unit(sub(Bb, A)), p = add(A, mul(d, t));
                const tc = unit(sub(sub(eye, p), mul(d, dot(sub(eye, p), d)))), sr = unit(cross([0, 1, 0], tc).map((v) => -v));     // to us, and to screen right, square to the leg
                let best = sdL;
                for (let k = 0; k <= 20; k++) { const u = sdL * (1 - k / 20), n = add(mul(sr, u), mul(tc, Math.sqrt(1 - u * u))); if (dot(n, Lo) < -0.02 + 0.12 * (part === 'thigh' ? 1 : 0)) best = u; else break; }
                const sp = S(p), so = S(add(p, mul(sr, 0.05))), nx = (so[0] - sp[0]) / 0.05 / sp[2], ny = (so[1] - sp[1]) / 0.05 / sp[2];
                pts.push([sp[0] + nx * best * r * sp[2], sp[1] + ny * best * r * sp[2]]);
                rim.push([sp[0] + nx * sdL * (r + 0.04) * sp[2], sp[1] + ny * sdL * (r + 0.04) * sp[2]]);
            }
            return [...pts, ...rim.reverse()];
        };
        const seatV = SEAT.map(seen), wb = arc(SEAT[0], seatV[0].l, seatV[0].r, 16), seatBot = arc(SEAT[SEAT.length - 1], seatV[SEAT.length - 1].l, seatV[SEAT.length - 1].r, 16);
        const seat = [...wb.map((p, i) => xy(p, i === 0 || i === 16)), ...SEAT.slice(1).map((R, i) => SX(onSec(R, seatV[i + 1].r))), ...seatBot.slice().reverse(), ...SEAT.slice(1).map((R, i) => SX(onSec(R, seatV[i + 1].l))).reverse()];
        const kSeat = tableK([[0.963, 0.1], [0.9, 0.0], [0.84, 0.04], [0.8, 0.12]]);
        // the hollow under each buttock: the lowest round of the seat turned down, deeper on the
        // leg that is behind (the hip opened), all but gone on the one that steps forward
        const ext = (i) => clamp((K.hip[i][2] - K.knee[i][2]) / 0.2, -1, 1);     // > 0: the leg is behind the body
        const crease = (i) => {
            const sd = i ? 1 : -1, e = ext(i), d = unit(sub(K.knee[i], K.hip[i])), bk = unit(sub([0, 0, -1], mul(d, dot([0, 0, -1], d)))), lat = unit(cross(d, bk).map((v) => v * -sd));
            const at = (t, th, r = 0.084) => add(add(K.hip[i], mul(d, t)), add(mul(bk, r * Math.cos(th)), mul(lat, -sd * sd * r * Math.sin(th))));
            const t0 = 0.124 + 0.012 * e, bow = 0.012 + 0.012 * Math.max(0, e);
            return { line: [-1.25, -0.6, 0, 0.7, 1.15].map((th, k) => at(t0 + (k === 2 ? bow * 0.4 : Math.abs(th) * 0.008), th * sd)), hollow: [[-1.2, 0], [-0.6, 0.006], [0, 0.01], [0.6, 0.006], [1.1, 0]].map(([th, dt]) => at(t0 - 0.004 - dt, th * sd)).concat([[1.1, 0], [0.6, 0.01 + 0.01 * Math.max(0, e)], [0, 0.015 + 0.015 * Math.max(0, e)], [-0.6, 0.01 + 0.01 * Math.max(0, e)], [-1.2, 0]].map(([th, dt]) => at(t0 - 0.004 - dt, th * sd))), e };
        };
        {
            const order = [1 - near, near], shapes = order.map(legShape);
            Cel.line(g, seat, { ...heavy, seed: 'js' });
            shapes.forEach((s, j) => Cel.line(g, s, { ...heavy, seed: 'jl' + j }));
            const jn = lit(C.jeans), jd = dim(C.jeansShade);
            // the denim's twill: short faint diagonal threads a step lighter (as the PLAY shot's)
            const twill = (seed, n, at) => (gg) => { const R = Motion.rng(seed); gg.save(); gg.lineCap = 'round'; gg.strokeStyle = P.css(L(C.jeans, 0.75)); gg.globalAlpha = 0.35; gg.lineWidth = 0.7; for (let k = 0; k < n; k++) { const ab = at(R(), R()); if (!ab) continue; gg.beginPath(); gg.moveTo(ab[0][0], ab[0][1]); gg.lineTo(ab[1][0], ab[1][1]); gg.stroke(); } gg.restore(); };
            const legTw = (i) => twill('rjl' + i, 160, (u, v) => { const part = u < 0.5 ? 'thigh' : 'shin', t = (u < 0.5 ? u * 2 : u * 2 - 1) * 0.42, a = (v - 0.5) * 0.16; return [legPt(i, part, t, a), legPt(i, part, t - 0.006, a + 0.004)]; });
            order.forEach((i, j) => Cel.piece(g, { shape: shapes[j], fill: jn, line: false, shade: [[legShade(i), jd], [crease(i).hollow.map((p) => xy(S(p))), jd]], inside: legTw(i) }));
            // the walkman's shadow on his hip, below and beside it (it hangs on the belt behind his right hip)
            // (its outline on the hip carried along the light by the 2.5 cm it stands off it)
            const wmSh = (() => { const p0 = 0.55, w = 0.27, A2 = (y, ph) => SX(onSec(rowOf(SEAT, y), ph, 0.004)), c = onSec(rowOf(SEAT, 0.89), p0), d = sub(S(sub(c, mul(Lo, 0.025))), S(c)); return [A2(0.946, p0 - w), A2(0.946, p0 + w), A2(0.838, p0 + w * 0.95), A2(0.836, p0 - w * 0.95)].map((q) => [q[0] + d[0], q[1] + d[1]]); })();
            Cel.piece(g, { shape: seat, fill: jn, line: false, shade: [[shadeOf(SEAT, kSeat), jd], [wmSh, jd]], inside: twill('rjs', 140, (u, v) => { const y = lerp(0.8, 0.96, u), px = lerp(-0.15, 0.15, v); return vis(SEAT, y, px) ? [SX(onBack(SEAT, y, px)), SX(onBack(SEAT, y + 0.006, px + 0.004))] : null; }) });
            // the near leg's sides over the far one, from the seat down
            const nl = order[1], OUT = OUT_T.slice(2).map(([t, a]) => legPt(nl, 'thigh', t, a)).concat(OUT_S.map(([t, a]) => legPt(nl, 'shin', t, a))), INN = IN_T.slice(0, 4).reverse().map(([t, a]) => legPt(nl, 'thigh', t, a)).concat(IN_S.slice().reverse().map(([t, a]) => legPt(nl, 'shin', t, a)));
            Cel.line(g, OUT, { ...pen(), seed: 'no', taper: [0.3, 0] });
            Cel.line(g, INN, { ...pen(), seed: 'ni', taper: [0.3, 0] });
            // the seat seam, the yoke's V, a back pocket each side (a pentagon with round
            // corners, its hem a line under its top), the fold under each buttock, the side seams
            foldOn(SEAT, [[0.958, 0.0], [0.92, 0.0], [0.87, 0.0], [0.83, 0.002], [0.802, 0.0]], 'jss', 1.05);
            foldOn(SEAT, [[0.932, -0.15], [0.917, -0.1], [0.904, -0.05], [0.894, 0.0]], 'jy0', 1.05);
            foldOn(SEAT, [[0.894, 0.0], [0.904, 0.05], [0.917, 0.1], [0.932, 0.15]], 'jy1', 1.05);
            // the gold stitching: the yoke's and the seat seam's double rows, the waistband's
            const sj = S(T3(0, 0.9, 0))[2], dJ = (pts, seed, out = 0.0008) => { let run = [], n = 0; const flush = () => { if (run.length > 1) dashes(run, 0.0024 * sj, 0.0013 * sj, stitchJ, FW * 1.05, seed + n++); run = []; }; for (const [y, px] of dens(pts, 6)) { if (vis(SEAT, y, px)) run.push(SX(onBack(SEAT, y, px, out))); else flush(); } flush(); };
            for (const d of [0.004, 0.0075]) { dJ([[0.932 - d, -0.15], [0.917 - d, -0.1], [0.904 - d, -0.05], [0.894 - d, 0.0], [0.904 - d, 0.05], [0.917 - d, 0.1], [0.932 - d, 0.15]], 'jys' + d); dJ([[0.89 - d * 0.3, d], [0.85, d], [0.81, d + 0.002]], 'jss' + d); }
            dJ([[0.9205, -0.145], [0.9205, 0], [0.9205, 0.145]], 'jws');
            for (const sd of [-1, 1]) {
                const i = sd > 0 ? 1 : 0, e = ext(i), dy = -0.006 * e, ok = vis(SEAT, 0.84, sd * 0.08);
                if (!ok) continue;
                const pq = (px, py, k) => xy(S(onBack(SEAT, py + dy * (0.9 - py) / 0.12, sd * px, 0.002)), k), pk = [pq(0.028, 0.889, 1), pq(0.08, 0.894), pq(0.133, 0.9, 1), pq(0.131, 0.84), pq(0.126, 0.802), pq(0.08, 0.788, 1), pq(0.035, 0.8), pq(0.031, 0.84)];
                Cel.line(g, pk, { ...fine(1.15), closed: true, seed: 'pk' + sd });
                fold([pq(0.031, 0.874), pq(0.08, 0.879), pq(0.132, 0.885)], 'ph' + sd, 0.9);
                // its stitching just inside its edge, the hem's, and the two arcs across it
                const on = 0.0024 * sj, off = 0.0013 * sj, w = FW * 1.05;
                dashes([pq(0.036, 0.872), pq(0.034, 0.842), pq(0.038, 0.806), pq(0.08, 0.794), pq(0.121, 0.807), pq(0.126, 0.842), pq(0.127, 0.882)], on, off, stitchJ, w, 'pks' + sd);
                dashes([pq(0.033, 0.878), pq(0.08, 0.883), pq(0.13, 0.889)], on, off, stitchJ, w, 'pkh' + sd);
                for (const d of [0, 0.006]) dashes([pq(0.042, 0.856 - d), pq(0.06, 0.845 - d), pq(0.08, 0.853 - d), pq(0.1, 0.845 - d), pq(0.119, 0.858 - d)], on, off, stitchJ, w * 0.9, 'pka' + sd + d);
                // a bartack at each top corner, the thread packed across it
                for (const [x0, y0, x1, y1] of [[0.033, 0.882, 0.041, 0.883], [0.12, 0.89, 0.128, 0.891]]) Cel.line(g, [pq(x0, y0), pq(x1, y1)], { w: FW * 1.6, color: stitchJ, taper: [0, 0], tip: 1, press: 0, seed: 'pkb' + sd + x0 });
            }
            for (const i of [0, 1]) { const c = crease(i), pts = c.line.filter((p) => dot(sub(eye, p), sub(p, add(K.hip[i], mul(unit(sub(K.knee[i], K.hip[i])), 0.11)))) > 0).map((p) => xy(S(p))); if (c.e > -0.6) fold(pts, 'jc' + i, 0.95); }
            for (const i of [0, 1]) {
                const sd = i ? 1 : -1, seam = [[0.06, 0.08], [0.15, 0.079], [0.25, 0.076], [0.34, 0.07], [0.42, 0.066]].map(([t, r]) => { const d = unit(sub(K.knee[i], K.hip[i])), lat = unit(sub([sd, 0, 0], mul(d, dot([sd, 0, 0], d)))), p = add(add(K.hip[i], mul(d, t)), mul(lat, r)); return { p, ok: dot(sub(eye, p), lat) > 0.02 }; });
                const pts = seam.filter((s) => s.ok).map((s) => xy(S(s.p)));
                fold(pts, 'jm' + i, 0.85);
            }
            // the leg that carries pulls the cloth from the seat down its back
            const ci = K.foot[1].air ? 0 : K.foot[0].air ? 1 : ext(0) > ext(1) ? 0 : 1, sc = ci ? 1 : -1;
            fold([legPt(ci, 'thigh', 0.15, -0.05), legPt(ci, 'thigh', 0.24, -0.016), legPt(ci, 'thigh', 0.31, 0.008)].map((p) => [p[0], p[1]]), 'jp', 0.8);
            void sc;
        }

        // ---------------------------------------------------------------- 3 · the belt
        {
            const R0 = sec(0.955, 0.139, 0.107, 0.107, (ph) => 0.004 * Math.cos(ph)), R1 = sec(0.926, 0.139, 0.107, 0.107, (ph) => 0.004 * Math.cos(ph));
            const v0 = seen(R0), v1 = seen(R1), b0 = arc(R0, v0.l, v0.r, 18), b1 = arc(R1, v1.l, v1.r, 18);
            const band = [...b0.map((p, i) => xy(p, i === 0 || i === 18)), ...b1.slice().reverse().map((p, i) => xy(p, i === 0 || i === 18))];
            const sb = S(T3(0, 0.93, 0))[2], lipSh = [...b0.map((p, i) => [p[0], p[1] + (0.006 + 0.0025 * Math.sin(i * 1.3 + 0.5)) * sb]), ...b0.slice().reverse().map((p) => [p[0], p[1] - 6])];
            Cel.piece(g, { shape: band, fill: lit(C.belt), line: pen(0.9), seed: 'bt', shade: [[[...b1.map((p) => [p[0], p[1] - 0.009 * sb]), ...b1.slice().reverse().map((p) => [p[0], p[1] + 4])], dim(C.beltShade)], [shadeOf([R0, R1], () => -0.1, 4), dim(C.beltShade)], [lipSh, dim(C.beltShade)]],
                inside: (gg) => {
                    // the leather's grain: short faint marks along it; its lower edge worn lighter
                    const R = Motion.rng('rbg'), Rm = sec(0.94, 0.139, 0.107, 0.107), vm = seen(Rm);
                    for (let i = 0; i < 46; i++) { const y = lerp(0.929, 0.952, R()), ph = lerp(vm.l, vm.r, R()), l = (0.012 + R() * 0.02) / 0.14, Rr = sec(y, 0.139, 0.107, 0.107, (q) => 0.004 * Math.cos(q)); if (faces(Rr, ph) < 0.01) continue; Cel.line(gg, [xy(S(onSec(Rr, ph, 0.0005))), xy(S(onSec(Rr, ph + l, 0.0005)))], { w: FW * 0.5, color: P.css(L(C.belt, 0.75)), taper: [0.4, 0.4], tip: 0.1, press: 0, seed: 'rbg' + i }); }
                    Cel.line(gg, arc(sec(0.9268, 0.139, 0.107, 0.107, (q) => 0.004 * Math.cos(q)), v1.l, v1.r, 30, 0.0005).slice(1, -1), { w: FW * 0.9, color: P.css(L(C.belt, 0.8)), taper: [0.1, 0.1], tip: 0.3, press: 0, seed: 'rbl' });
                } });
            for (const yb of [0.9515, 0.9295]) { const Rb = sec(yb, 0.139, 0.107, 0.107, (ph) => 0.004 * Math.cos(ph)), vb = seen(Rb); dashes(arc(Rb, vb.l, vb.r, 40, 0.0006).slice(2, -2), 0.0022 * sb, 0.0014 * sb, stitchB, FW * 0.9, 'bs' + yb); }
            const R2 = sec(0.917, 0.14, 0.108, 0.108, (ph) => 0.004 * Math.cos(ph)), v2 = seen(R2);
            fold(arc(R2, v2.l, v2.r, 16).slice(1, 16), 'wb', 0.9);
            // belt loops: the jeans' cloth over the belt, at the back seam and over each pocket
            for (const px of [-0.105, 0, 0.132]) {
                if (!vis([R0, R1], 0.94, px)) continue;
                const lq = (dx, py, out = 0.004) => xy(S(onBack([sec(0.97, 0.142, 0.11, 0.11), sec(0.91, 0.142, 0.11, 0.11)], py, px + dx, out)), 1);
                Cel.piece(g, { shape: [lq(-0.0065, 0.963), lq(0.0065, 0.963), lq(0.0065, 0.918), lq(-0.0065, 0.918)], fill: lit(C.jeans), line: fine(1.05), seed: 'lp' + px, shade: [[[lq(0.002, 0.97), lq(0.012, 0.97), lq(0.012, 0.91), lq(0.002, 0.91)], dim(C.jeansShade)]] });
                // stitched across at its foot (the bartack), twice
                for (const yy of [0.9212, 0.9236]) Cel.line(g, [lq(-0.0048, yy, 0.0045), lq(0.0048, yy, 0.0045)].map((p) => [p[0], p[1]]), { w: FW * 1.05, color: stitchJ, taper: [0, 0], tip: 1, press: 0, seed: 'lb' + px + yy });
            }
        }

        // ---------------------------------------------------------------- the head in the round
        // (HAIR_M, LOCKS, FACE_M, EAR above): it turns a little with the shoulders, rolls with
        // the step, and the locks' tips follow the walk late
        const HEAD = (() => {
            const hy = 0.3 * (K.yawC ?? 0) + (o.turn ?? 0), ch = Math.cos(hy), sh = Math.sin(hy), rho = 1.5 * (K.drop ?? 0) - (o.tilt ?? 0), cr = Math.cos(rho), sr = Math.sin(rho);
            const rot = (p) => { const x1 = p[0] * ch - p[2] * sh, z1 = p[0] * sh + p[2] * ch; return [x1 * cr - p[1] * sr, x1 * sr + p[1] * cr, z1]; };
            const PV = [0, -0.1, -0.02], at = (p) => add(add(K.head, rot(sub(p, PV))), PV), sp = (p, k) => xy(S(at(p)), k);       // (turning on the neck's top)
            const lagX = (K.lagX ?? 0) * 0.45, lagY = (K.lagY ?? 0) * 0.011;
            const yaw = psiL + hy, ay = Math.abs(Math.atan2(Math.sin(yaw), Math.cos(yaw))), lost = ay > 0.6, cheek = ay > 0.42;
            const egg = (M, th, v) => [M.c[0] + M.a * Math.cos(v) * Math.sin(th), M.c[1] + M.b * Math.sin(v), M.c[2] - M.d * Math.cos(v) * Math.cos(th)];
            const eggN = (M, th, v) => unit([(Math.cos(v) * Math.sin(th)) / M.a, Math.sin(v) / M.b, (-Math.cos(v) * Math.cos(th)) / M.d]);
            const hemV = (th) => { const t = Math.abs(Math.atan2(Math.sin(th), Math.cos(th))); let i = 0; while (i < HEM_V.length - 2 && HEM_V[i + 1][0] < t) i++; const [t0, v0] = HEM_V[i], [t1, v1] = HEM_V[i + 1]; return lerp(v0, v1, clamp((t - t0) / (t1 - t0))); };
            const seesL = (pL, nL, k = 0) => dot(rot(nL), unit(sub(eye, at(pL)))) > k;
            const ltL = (nL) => dot(rot(nL), Lo);
            const lit0 = (c, k) => P.css(L(c, k));
            const hairC = lit0(C.hair, 0.1), darkC = lit0(C.hairDark, 0), lightC = lit0(C.hairLight, 0.4), lineC = lit0(C.hairLine, 0);
            // a surface as a grid of cells (Pf(u, v) local, u and v 0..1): the ones we see, their light
            const grid = (Pf, NU, NV, c0, wrap) => {
                const G = Array.from({ length: NV + 1 }, (_, j) => Array.from({ length: NU + 1 }, (_, i) => Pf(i / NU, j / NV)));
                const Sx = G.map((row) => row.map((p) => sp(p))), cells = new Map();
                for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
                    const a = G[j][i], b = G[j][i + 1], c = G[j + 1][i + 1], d = G[j + 1][i], m = mul(add(add(a, b), add(c, d)), 0.25);
                    let n = cross(sub(c, a), sub(d, b));
                    if (dot(n, sub(m, c0)) < 0) n = mul(n, -1);
                    n = unit(n);
                    cells.set(j * 1000 + i, { i, j, n, see: seesL(m, n), lt: ltL(n), q: [Sx[j][i], Sx[j][i + 1], Sx[j + 1][i + 1], Sx[j + 1][i]] });
                }
                // its outline: edges between a cell we see and one we don't; hem: its first row's lower edge
                const segs = [];
                for (const c of cells.values()) {
                    if (!c.see) continue;
                    for (const [di, dj, e0, e1] of [[0, -1, 0, 1], [1, 0, 1, 2], [0, 1, 2, 3], [-1, 0, 3, 0]]) {
                        let ni = c.i + di;
                        const nj = c.j + dj;
                        if (wrap) ni = (ni + NU) % NU;
                        const nb = cells.get(nj * 1000 + ni);
                        if (nb ? !nb.see : wrap === 'hem' && dj === -1) segs.push([c.q[e0], c.q[e1]]);
                    }
                }
                return { cells: [...cells.values()], segs };
            };
            const wound = (path, qq) => {
                let ar = 0;
                qq.forEach((p, k) => { const n2 = qq[(k + 1) % qq.length]; ar += p[0] * n2[1] - n2[0] * p[1]; });
                if (Math.abs(ar) < 1e-3) return;
                (ar < 0 ? qq.slice().reverse() : qq).forEach(([px, py], k) => (k ? path.lineTo(px, py) : path.moveTo(px, py)));
                path.closePath();
            };
            const stroke = (segs, w, col) => { g.save(); g.beginPath(); for (const [a, b] of segs) { g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.stroke(); g.restore(); };
            const fillCells = (cells, col, pick = () => true) => { const p = new Path2D(); for (const c of cells) if (c.see && pick(c)) wound(p, c.q); g.fillStyle = col; g.fill(p, 'nonzero'); return p; };

            // the face's sides and jaw: seen past the neck from behind, its cheek's line in a lost profile
            const face = () => {
                const fa = (v) => FACE_M.a * (1 - 0.55 * smooth(-0.05, -1.3, v)), fd = (v) => FACE_M.d * (1 - 0.1 * smooth(-0.3, -1.4, v));
                const faceAt = (th, v) => [FACE_M.c[0] + fa(v) * Math.cos(v) * Math.sin(th), FACE_M.c[1] + FACE_M.b * Math.sin(v), FACE_M.c[2] - fd(v) * Math.cos(v) * Math.cos(th)];
                const Pf = (u, t) => faceAt(lerp(0.95, 2 * Math.PI - 0.95, u), lerp(-Math.PI / 2 + 0.02, 0.55, t));
                const Gf = grid(Pf, 30, 16, FACE_M.c, false);
                fillCells(Gf.cells, lit(C.skin));
                fillCells(Gf.cells, skinSh, (c) => c.lt < 0.1 && c.n[1] < -0.3);          // under the jaw
                stroke(Gf.segs, LW, INKC);
            };
            // the ears: from behind their backs, as he turns the near one's bowl and rim
            const ears = () => {
                for (const sd of [-1, 1]) {
                    if (dot(rot([sd, 0, 0]), unit(sub(eye, at([sd * 0.07, 0, 0])))) < 0.3) continue;        // behind the head, or (from behind) behind the locks over the nape
                    const fl = 0.42, eA = [sd * Math.sin(fl), 0, -Math.cos(fl)], eU = unit([0, 1, 0.12]), root = [sd * 0.07, -0.02, 0.004];
                    const nF = unit(cross(eA, eU).map((q) => q * sd)), front = seesL(root, nF);
                    const E3 = (a, b, k) => sp(add(root, add(mul(eA, a), add(mul(eU, b), mul(nF, 0.004 * Math.sin((a / 0.033) * Math.PI))))), k);
                    const shape = EAR.map(([a, b], i) => E3(a, b, i === 0 || i === EAR.length - 1));
                    const sh = front ? [[0.006, 0.02], [0.02, 0.022], [0.024, 0.006], [0.02, -0.014], [0.012, -0.026], [0.004, -0.024]].map(([a, b]) => E3(a, b)) : [[-0.01, 0.03], [0.009, 0.03], [0.012, 0.0], [0.009, -0.03], [-0.01, -0.04]].map(([a, b]) => E3(a, b));
                    Cel.piece(g, { shape, fill: lit(C.skin), line: pen(0.9), seed: 'er' + sd, shade: [[sh, skinSh]] });
                    if (front) fold([E3(0.025, 0.022), E3(0.028, 0.004), E3(0.022, -0.016), E3(0.013, -0.027)], 'ei' + sd, 0.85);
                    else fold([E3(0.006, 0.022), E3(0.008, 0.0), E3(0.005, -0.026)], 'eb' + sd, 0.8);
                }
            };
            // a lock: its middle line on the hair (below the hem it goes on down, off the head), its two edges
            const hairAt = (th, v) => {
                const vh = hemV(th) + 0.08;
                if (v >= vh) return { p: egg(HAIR_M, th, v), n: eggN(HAIR_M, th, v) };
                const p0 = egg(HAIR_M, th, vh), n0 = eggN(HAIR_M, th, vh), T = unit(add(unit(sub(egg(HAIR_M, th, vh - 0.01), p0)), [0, -1.1, 0]));
                return { p: add(p0, mul(T, (vh - v) * HAIR_M.b)), n: n0 };
            };
            const lockOf = (Lk, idx) => {
                const [th, v, dth, tip, w, lift, curl, layer] = Lk, n = 10, Cm = [], Nm = [], E0 = [], E1 = [];
                const dv = tip > 0 ? hemV(th + dth + curl) + 0.08 - tip / HAIR_M.b - v : tip;
                for (let k = 0; k <= n; k++) {
                    const s = k / n, H = hairAt(th + dth * s + curl * s * s, v + dv * s);
                    Cm.push(add(add(H.p, mul(H.n, 0.003 + lift * s * s)), [lagX * s * s, lagY * s * s, 0])); Nm.push(H.n);
                }
                for (let k = 0; k <= n; k++) {
                    const s = k / n, dir = unit(sub(Cm[Math.min(n, k + 1)], Cm[Math.max(0, k - 1)])), ac = unit(cross(Nm[k], dir)), ww = w * Math.pow(Math.sin((Math.PI / 2) * Math.min(1, 0.08 + s / 0.3)), 0.7) * Math.pow(1 - Math.pow(s, 1.7), 0.85) * (1 + 0.12 * Math.sin(Math.PI * s));
                    E0.push(add(Cm[k], mul(ac, ww))); E1.push(add(Cm[k], mul(ac, -ww)));
                }
                const mid = Cm[5], nM = Nm[5], ac = unit(cross(nM, unit(sub(Cm[7], Cm[3]))));
                const poly = [sp(E0[0], 1), ...E0.slice(1, n).map((p) => sp(p)), sp(Cm[n], 1), ...E1.slice(1, n).reverse().map((p) => sp(p)), sp(E1[0], 1)];
                const away = dot(rot(ac), Lo) < 0 ? 0 : 1;           // the edge turned from the light
                const half = [...(away ? E1 : E0).map((p) => sp(p)), ...Cm.slice().reverse().map((p) => sp(p))];
                return { idx, layer, Cm, Nm, E: [E0, E1], poly, half, away, face: dot(rot(nM), unit(sub(eye, at(mid)))), lt: ltL(nM), depth: S(at(mid))[3] };
            };
            const hair = () => {
                const Pc = (u, t) => { const th = -Math.PI + 2 * Math.PI * u, v = lerp(hemV(th), Math.PI / 2 - 0.002, t); return egg(HAIR_M, th, v); };
                const Gc = grid(Pc, 44, 14, HAIR_M.c, 'hem');
                const locks = LOCKS.map(lockOf).filter((l) => l.face > -0.4);
                const KD = -0.06;
                // the cowlick at the crown: two thin tips standing up and back
                const cows = [];
                for (const [dt, ln, w, b] of [[0.0, 0.019, 0.0075, 0.016], [0.16, 0.013, 0.0055, 0.008]]) {
                    const t0 = WHORL[0] + 0.15 + dt, r0 = egg(HAIR_M, t0, 1.2), up = eggN(HAIR_M, t0, 1.2), n = 6, e0 = [], e1 = [];
                    if (!seesL(r0, up, -0.3)) continue;
                    for (let k = 0; k < n; k++) {
                        const s = k / n, p = add(add(r0, mul(up, ln * s)), [0, 0, -(b * s * s + 0.01 * s)]), ww = w * (1 - s);
                        e0.push(sp(add(p, [ww, 0, 0]), k === 0)); e1.push(sp(add(p, [-ww, 0, 0]), k === 0));
                    }
                    cows.push([...e0, sp(add(add(r0, mul(up, ln)), [0, 0, -(b + 0.01)]), 1), ...e1.reverse()]);
                }
                // the outline round all of it (every outline heavy first, the fills over them)
                stroke(Gc.segs, LW * 2, INKC);
                for (const l of locks) Cel.line(g, l.poly, { ...heavy, seed: 'hk' + l.idx });
                cows.forEach((c, i) => Cel.line(g, c, { ...heavy, seed: 'cw' + i }));
                for (const l of locks) if (l.layer === 'u') Cel.fill(g, l.poly, darkC);
                for (const l of locks) if (l.layer === 'o' && l.face < 0.06) Cel.fill(g, l.poly, hairC);
                const capPath = fillCells(Gc.cells, hairC);
                fillCells(Gc.cells, darkC, (c) => c.lt < KD - 0.22);            // the cap's own shade only where it turns well away: the locks' shapes carry the rest
                cows.forEach((c) => Cel.fill(g, c, hairC));
                const near = locks.filter((l) => l.layer === 'o' && l.face >= 0.06).sort((a, b) => b.depth - a.depth);
                for (const l of near) {
                    Cel.fill(g, l.poly, l.lt < KD ? darkC : hairC);
                    if (l.lt >= KD && l.lt < KD + 0.32) Cel.fill(g, l.half, darkC);
                }
                // the light: streaks along the hair's fall, where the light and we both reach
                const clip = new Path2D(capPath);
                for (const l of near) wound(clip, l.poly.map((p) => [p[0], p[1]]));
                g.save();
                g.clip(clip, 'nonzero');
                for (const [th, vc, ln, w, lean] of SHINE) {
                    const n = 8, cm = [], ok = [];
                    for (let k = 0; k <= n; k++) { const s = k / n, t = th + lean * (s - 0.5), v = vc + ln * (0.5 - s), nL = eggN(HAIR_M, t, v), p = add(egg(HAIR_M, t, v), mul(nL, 0.0035)); cm.push([p, nL]); ok.push(seesL(p, nL, 0.12) && ltL(nL) > 0.02); }
                    if (ok.filter(Boolean).length < n * 0.7) continue;
                    const e0 = [], e1 = [];
                    for (let k = 0; k <= n; k++) {
                        const s = k / n, [p, nL] = cm[k], dir = unit(sub(cm[Math.min(n, k + 1)][0], cm[Math.max(0, k - 1)][0])), ac = unit(cross(nL, dir)), ww = w * Math.pow(Math.sin(Math.PI * s), 0.8) * (1 + 0.5 * (1 - s));
                        e0.push(sp(add(p, mul(ac, ww)), k === 0 || k === n)); e1.push(sp(add(p, mul(ac, -ww))));
                    }
                    Cel.fill(g, [...e0, ...e1.slice(1, n).reverse()], lightC);
                }
                g.restore();
                // the strands: each lock's edge turned from the light, from its middle to its tip
                // (where one lock lies over the next); from the whorl, lines out to the locks' roots
                const hl = (pts, seed, m = 0.78) => { if (pts.length > 1) Cel.line(g, pts, { w: LW * m, color: lineC, seed, taper: [0.25, 0.45], tip: 0.15 }); };
                for (const l of near) {
                    const E = l.E[l.away], run = [];
                    for (let k = 3; k <= 10; k++) { if (seesL(E[k], l.Nm[k], 0.04)) run.push(sp(E[k])); else break; }
                    hl(run, 'hs' + l.idx);
                }
                for (const [j, Lk] of LOCKS.entries()) {
                    const [th, v, , , , , , layer] = Lk;
                    if (layer !== 'o' || v < 0.15 || v > 0.8 || Math.abs(th) > 1.5) continue;
                    const run = [];
                    for (let k = 1; k <= 7; k++) { const s = k / 7, t = lerp(WHORL[0], th, s), vv = lerp(WHORL[1], v - 0.05, s), nL = eggN(HAIR_M, t, vv); if (seesL(egg(HAIR_M, t, vv), nL, 0.1)) run.push(sp(add(egg(HAIR_M, t, vv), mul(nL, 0.004)))); }
                    hl(run, 'hw' + j, 0.7);
                }
                // the whorl
                const wp = [];
                for (let k = 0; k <= 9; k++) { const a = k * 0.75, r = 0.004 + 0.0022 * k, t = WHORL[0] + (r * Math.cos(a)) / 0.08, vv = WHORL[1] + (r * Math.sin(a)) / 0.12, nL = eggN(HAIR_M, t, vv); if (seesL(egg(HAIR_M, t, vv), nL, 0.1)) wp.push(sp(add(egg(HAIR_M, t, vv), mul(nL, 0.004)))); }
                hl(wp, 'hwh', 0.7);
            };
            // the hair's shadow on the nape: the locks over it and the cap's hem, carried a little
            // down the neck (the hair, drawn over it later, leaves the band below its edge)
            const napeShade = (col) => {
                const sc = S(at([0, -0.08, -0.06]))[2], dy = 0.024 * sc, dx = (shadeSide === 'r' ? 1 : -1) * 0.005 * sc;
                LOCKS.forEach((Lk, j) => { if (Math.abs(Lk[0]) > 1.7) return; const l = lockOf(Lk, j); if (l.face > -0.1) Cel.fill(g, l.poly.map(([px, py]) => [px + dx, py + dy]), col); });
                const hem = Array.from({ length: 25 }, (_, i) => { const th = lerp(-1.7, 1.7, i / 24), q = sp(egg(HAIR_M, th, hemV(th))); return [q[0] + dx, q[1] + dy]; });
                Cel.fill(g, [...hem, ...hem.slice().reverse().map(([px, py]) => [px, py - 0.2 * sc])], col);
            };
            return { lost, cheek, face, ears, hair, napeShade };
        })();

        // ---------------------------------------------------------------- 4 · the headphones' cups, the neck
        // The cups hang on his chest from the band round his neck, their foam up to his chin;
        // the top of each shows over his shoulder beside his neck (the shirt, drawn after, covers
        // the rest): the back of the shell, the orange foam's rim round it, the hinge.
        const CUP = { x: 0.097, y: 1.384, z: 0.04, r: 0.031 };
        for (const sd of [-1, 1]) {
            const c = T3(sd * CUP.x, CUP.y, CUP.z), n = unit(turnN(CUP.y, [-sd * 0.35, 0.8, 0.5])), e1 = unit(cross(n, [0, 0, 1])), e2 = cross(n, e1);
            const disc = (cc, r, k = 1, n0 = 18) => Array.from({ length: n0 }, (_, i) => { const a = (i / n0) * Math.PI * 2; return xy(S(add(cc, add(mul(e1, r * Math.cos(a)), mul(e2, r * k * Math.sin(a)))))); });
            const shellSide = dot(n, sub(eye, c)) < 0, foamC = add(c, mul(n, 0.011)), shellC = add(c, mul(n, -0.006));
            const foam = () => Cel.piece(g, { shape: disc(foamC, CUP.r * 1.08), fill: lit(C.foam), line: pen(0.9), seed: 'cf' + sd, shade: [[disc(add(foamC, mul(n, -0.004)), CUP.r * 1.16).map((p) => [p[0], p[1] + 3]), lit(C.foamShade)]] });
            const shell = () => Cel.piece(g, { shape: disc(shellC, CUP.r * 0.96), fill: lit(C.shell), line: pen(0.9), seed: 'cs' + sd, shade: [[disc(add(shellC, mul(e2, 0.012)), CUP.r * 0.45, 0.6, 10), lit(C.shellLight)]] });
            if (shellSide) { foam(); shell(); } else { shell(); foam(); }
            const hq = (dx, py) => xy(S(T3(sd * (CUP.x + dx), py, CUP.z - 0.012)), 1);
            Cel.piece(g, { shape: [hq(-0.007, 1.422), hq(0.007, 1.422), hq(0.006, 1.403), hq(-0.006, 1.403)], fill: lit(C.steelShade), line: fine(1.1), seed: 'ch' + sd });
        }
        // the steel band round the back of his neck, hinge to hinge: the part beyond the neck first
        const bandPts = (() => {
            const y0 = 1.391, a0 = CUP.x, b0 = 0.068, rise = 0.014, th = 0.0095, n = 24, top = [], bot = [], fc = [];
            for (let i = 0; i <= n; i++) {
                const ph = -Math.PI / 2 + (Math.PI * i) / n, p = T3(a0 * Math.sin(ph), y0 + rise * Math.cos(ph), -b0 * Math.cos(ph));
                top.push(add(p, [0, th, 0])); bot.push(p);
                fc.push(dot(turnN(y0, unit([Math.sin(ph) / a0, 0, -Math.cos(ph) / b0])), sub(eye, p)) > 0);
            }
            return { top, bot, fc, n };
        })();
        const bandPart = (front) => {
            const { top, bot, fc, n } = bandPts;
            let run = [];
            const out = [];
            for (let i = 0; i <= n; i++) { if (fc[i] === front) run.push(i); else if (run.length) { out.push(run); run = []; } }
            if (run.length) out.push(run);
            for (const r of out) {
                if (r.length < 2) continue;
                const T0 = r.map((i) => xy(S(top[i]))), B0 = r.map((i) => xy(S(bot[i]))), M0 = r.map((i) => xy(S(mul(add(top[i], bot[i]), 0.5))));
                Cel.piece(g, { shape: [...T0.map((p, i) => xy(p, i === 0 || i === T0.length - 1)), ...B0.reverse().map((p, i) => xy(p, i === 0 || i === B0.length - 1))], fill: lit(C.steel), line: fine(1.15), seed: 'hb' + front + r[0], shade: [[[...M0, ...r.map((i) => xy(S(bot[i]))).reverse().map((p) => [p[0], p[1] + 3])], lit(C.steelShade)]] });
            }
        };
        bandPart(false);
        // the face's sides from behind, under the neck (in a lost profile it is over it: below)
        if (!HEAD.lost && HEAD.cheek) HEAD.face();
        // the neck: from inside the collar up into the hair; the nape in the hair's shade
        {
            const rows = [[1.53, 0.05], [1.5, 0.051], [1.47, 0.052], [1.445, 0.053], [1.425, 0.054], [1.392, 0.058]];
            const nv = (y, r) => { const f = (ph) => dot(sub(neckAt(y, r, ph, 0.01), neckAt(y, r, ph)), sub(eye, neckAt(y, r, ph))); let best = 0, bv = -1e9; for (let j = 0; j < 48; j++) { const ph = -Math.PI + (j * 2 * Math.PI) / 48, v = f(ph); if (v > bv) { bv = v; best = ph; } } let l = best, r2 = best; while (f(l - 0.05) > 0 && best - l < Math.PI) l -= 0.05; while (f(r2 + 0.05) > 0 && r2 - best < Math.PI) r2 += 0.05; return S(neckAt(y, r, l))[0] < S(neckAt(y, r, r2))[0] ? [l, r2] : [r2, l]; };
            const ends = rows.map(([y, r]) => nv(y, r)), Lp = rows.map(([y, r], i) => xy(S(neckAt(y, r, ends[i][0])))), Rp = rows.map(([y, r], i) => xy(S(neckAt(y, r, ends[i][1]))));
            const neck = [xy(Lp[0], 1), xy(Rp[0], 1), ...Rp.slice(1, -1), xy(Rp[rows.length - 1], 1), xy(Lp[rows.length - 1], 1), ...Lp.slice(1, -1).reverse()];
            const hs = S(T3(0, 1.5, 0))[2];
            const naped = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => { const u = k / 8, ph = lerp(ends[2][0], ends[2][1], u), p = xy(S(neckAt(1.468 - (k % 2 ? 0.0 : 0.009) - 0.004 * Math.sin(k * 2.1), 0.053, ph))); return p; });
            const nape = [[Lp[0][0] - 0.02 * hs, Lp[0][1] - 0.02 * hs], [Rp[0][0] + 0.02 * hs, Rp[0][1] - 0.02 * hs], ...naped.slice().reverse()];
            const sdN = shadeSide === 'r' ? 1 : -1, sideSh = rows.map(([y, r], i) => { const ph = lerp(ends[i][0], ends[i][1], sdN > 0 ? 0.74 : 0.26); return xy(S(neckAt(y, r, ph))); });
            const sideRim = rows.map((_, i) => (sdN > 0 ? [Rp[i][0] + 0.03 * hs, Rp[i][1]] : [Lp[i][0] - 0.03 * hs, Lp[i][1]]));
            // the collar's shadow round the neck's foot, a little higher at the back where the band stands
            const vN = seen(NECKLINE), cTop = arc(NECKLINE, vN.l, vN.r, 18), collarSh = [...cTop.map(([px, py], i) => [px, py - (0.007 + 0.002 * Math.sin(i * 0.9 + 0.4)) * hs]), ...cTop.slice().reverse().map(([px, py]) => [px, py + 0.01 * hs])];
            Cel.piece(g, { shape: neck, fill: lit(C.skin), line: false, shade: [[[...sideSh, ...sideRim.reverse()], skinSh], [collarSh, skinSh]] });
            void nape;
            Cel.within(g, neck, () => HEAD.napeShade(skinSh));
            Cel.line(g, Lp.slice(1), { ...pen(), seed: 'nl', taper: [0.3, 0] });
            Cel.line(g, Rp.slice(1), { ...pen(), seed: 'nr', taper: [0.3, 0] });
        }

        // ---------------------------------------------------------------- 5 · the T-shirt
        const vT = TEE.map(seen), vLip = seen(LIP), vCol = seen(NECKLINE);
        const colA = arc(NECKLINE, vCol.l, vCol.r, 14), lipA = arc(LIP, vLip.l, vLip.r, 28);
        const torso = [...colA.map((p, i) => xy(p, i === 0 || i === 14)), ...TEE.map((R, i) => SX(onSec(R, vT[i].r))), ...lipA.slice().reverse().map((p, i, r) => xy(p, i === 0 || i === r.length - 1)), ...TEE.map((R, i) => SX(onSec(R, vT[i].l))).reverse()];
        // Its shade comes from the form: per height (every 1.5 cm), where the light gives out
        // round the body, smoothed along the height so the edge is a shape and not a staircase,
        // waving a little with the cloth; wider under the arms and where it blouses, narrow at the
        // small of the back. Then the shadows and the tongues of shade along the folds.
        const raise = (A) => clamp((A.E[2] - A.J[2]) / U, -1, 1);           // > 0: the arm forward
        // The back under the shirt: the shoulder blades it lies on (out and up as the arm goes
        // forward, in as it goes back) and the hollow it bridges over the spine, as heights off
        // the sections; the light is taken on that surface (and on the shoulders' slope up to the
        // collar), so the shade's edge bulges round the blade on the shade side and dips under it.
        const blades = arms.map((A) => { const r = raise(A), s2 = A.i ? 1 : -1; return { px: s2 * (0.082 + 0.016 * r), y: 1.268 + 0.008 * r, h: 0.012 + 0.005 * Math.max(0, r) }; });
        const hBack = (y, px) => { let h = 0; for (const b of blades) { const dx = (px - b.px) / 0.045, dy = (y - b.y) / (y < b.y ? 0.035 : 0.06); h += b.h * Math.exp(-dx * dx - dy * dy); } return h - 0.005 * Math.exp(-((px / 0.02) ** 2)) * smooth(0.99, 1.08, y) * smooth(1.36, 1.26, y); };
        const surfB = (y, ph) => { const R = rowOf(TEE, y); return add(onSec(R, ph), mul(nSec(R, ph), hBack(y, R.a * Math.sin(ph)))); };
        const nBack = (y, ph) => { const a = sub(surfB(y, ph + 0.02), surfB(y, ph - 0.02)), b = sub(surfB(y + 0.008, ph), surfB(y - 0.008, ph)), n0 = nSec(rowOf(TEE, y), ph), n = unit(cross(a, b)); return dot(n, n0) < 0 ? mul(n, -1) : n; };
        const kTee = tableK([[1.4, 0.1], [1.36, 0.2], [1.31, 0.32], [1.26, 0.4 + 0.08 * Math.max(0, raise(arms[shadeSide === 'r' ? 1 : 0]))], [1.2, 0.42], [1.14, 0.4], [1.07, 0.34], [1.0, 0.36], [0.96, 0.4]]);
        const shadeDense = (rows, kOf, y0, y1, wob = () => 0, ext = 10, lfOf = null) => {
            const n = Math.max(6, Math.round((y0 - y1) / 0.015)), ys = Array.from({ length: n + 1 }, (_, i) => lerp(y0, y1, i / n)), Rs = ys.map((y) => rowOf(rows, y)), vs = Rs.map(seen);
            const raw = Rs.map((R, i) => term(R, vs[i], kOf(ys[i]), lfOf ? lfOf(ys[i]) : undefined)), e = (i) => (shadeSide === 'l' ? vs[i].l : vs[i].r);
            const sm = raw.map((_, i) => { let t = 0, w = 0; for (let j = -3; j <= 3; j++) { const k = clamp(i + j, 0, n), ww = 4 - Math.abs(j); t += raw[k] * ww; w += ww; } return t / w; });
            const sg = shadeSide === 'l' ? -1 : 1, tp = Rs.map((R, i) => xy(S(onSec(R, sm[i] + sg * wob(ys[i]))))), ep = Rs.map((R, i) => xy(S(onSec(R, e(i), 0.05))));
            tp[0] = [tp[0][0], tp[0][1] - ext]; ep[0] = [ep[0][0], ep[0][1] - ext]; tp[n] = [tp[n][0], tp[n][1] + ext]; ep[n] = [ep[n][0], ep[n][1] + ext];
            return [...tp, ...ep.reverse()];
        };
        const shadeT = shadeDense(TEE, kTee, 1.396, 0.985, (y) => 0.035 * Math.sin(y * 52 + 0.7) + 0.018 * Math.sin(y * 131), 10, (y) => (ph) => dot(nBack(y, ph), Lo));
        const sLip = lipA.map((p) => [p[0], p[1] - 0.009 * S(T3(0, 0.96, 0))[2]]).concat(lipA.slice().reverse().map((p) => [p[0], p[1] + 6]));
        // under each sleeve, the shadow it throws on the body's side
        // (carried along the light by the 2–3 cm it stands off the body)
        const armpit = (A) => { const d = sub(S(sub(A.J, mul(Lo, 0.028))), S(A.J)); return sleeveHull(A).pts.map((p) => [p[0] + d[0], p[1] + d[1]]); };
        // a line on the shirt through [y, px] points, made dense; a tongue of shade under it,
        // from its root to its tip (d: its depth at the root, metres down the back)
        const tongue = (rows, pts, d) => { const dn = dens(pts), m = dn.length - 1; return [...dn.map(([y, px]) => xy(S(onBack(rows, y, px)))), ...dn.map(([y, px], i) => xy(S(onBack(rows, y - d * (1 - i / m) ** 1.4, px)))).reverse()]; };
        // a sliver of shade beside a line (towards the shade side), thickest in its middle
        const beside = (rows, pts, d) => { const dn = dens(pts), m = dn.length - 1, sg = shadeSide === 'l' ? -1 : 1; return [...dn.map(([y, px]) => xy(S(onBack(rows, y, px)))), ...dn.map(([y, px], i) => xy(S(onBack(rows, y, px + sg * d * Math.sin((Math.PI * i) / m) ** 0.8)))).reverse()]; };
        // the folds: an arm swung forward (or pushing) pulls the cloth from its armpit across the
        // back towards the other hip; one swung back bunches it at the armpit; at rest it hangs
        // from the armpit. The shoulder blades show as the arms move them (out as the arm goes
        // forward, in as it goes back); the bag pinned under his left arm presses the cloth into
        // folds below the armpit; the gathers rise from the belt where it is tucked; the hollow of
        // the spine above the belt.
        const folds = [], tongues = [];
        const addF = (pts, seed, m, d = 0.012) => { folds.push([pts, seed, m]); if (d) tongues.push(tongue(TEE, pts, d)); };
        for (const A of arms) {
            const r = raise(A), s2 = A.i ? 1 : -1;
            if (r > 0.12) {
                const k = clamp((r - 0.12) / 0.5);
                addF([[1.24, s2 * 0.15], [1.24 - 0.04 * k, s2 * (0.15 - 0.04 * k)], [1.24 - 0.075 * k, s2 * (0.15 - 0.08 * k)], [1.24 - 0.11 * k, s2 * (0.15 - 0.115 * k)]], 'fa' + A.i, 1.05, 0.014);
                if (k > 0.4) addF([[1.195, s2 * 0.148], [1.16, s2 * 0.115], [1.125, s2 * 0.085]], 'fb' + A.i, 0.95, 0.01);
            } else if (r < -0.08) {
                addF([[1.25, s2 * 0.152], [1.232, s2 * 0.135], [1.226, s2 * 0.118]], 'fk' + A.i, 0.9, 0.008);
                addF([[1.21, s2 * 0.15], [1.198, s2 * 0.132]], 'fl' + A.i, 0.85, 0.006);
            } else addF([[1.225, s2 * 0.148], [1.18, s2 * 0.13], [1.13, s2 * 0.124]], 'fc' + A.i, 0.95, 0.01);
            // the shoulder blade's lower edge: its inner border and the point under it
            if (r < 0.45 && !(o.bag && A.i === 0)) {
                const sh = 0.016 * r, bl = [[1.29, s2 * (0.044 + sh)], [1.255, s2 * (0.052 + sh)], [1.228, s2 * (0.07 + sh)], [1.222, s2 * (0.094 + sh)]];
                folds.push([bl, 'sb' + A.i, 0.75]);
                tongues.push(beside(TEE, bl, 0.011));
            }
        }
        if (o.bag) {
            addF([[1.205, -0.153], [1.172, -0.136], [1.142, -0.126]], 'bp1', 0.95, 0.009);
            addF([[1.15, -0.154], [1.118, -0.14], [1.09, -0.136]], 'bp2', 0.85, 0.007);
        }
        for (const [px, h, dx] of [[-0.11, 0.035, -0.006], [-0.052, 0.05, 0.004], [0.062, 0.045, 0.006], [0.118, 0.03, 0.004]]) addF([[0.968, px], [0.968 + h * 0.6, px + dx * 0.5], [0.968 + h, px + dx]], 'fg' + px, 0.9, 0);
        for (const [px, h, dx] of [[-0.11, 0.035, -0.006], [-0.052, 0.05, 0.004], [0.062, 0.045, 0.006], [0.118, 0.03, 0.004]]) tongues.push(beside(TEE, [[0.968, px], [0.968 + h * 0.6, px + dx * 0.5], [0.968 + h, px + dx]], 0.008));
        const spine = [[1.12, 0.002], [1.085, 0.004], [1.05, 0.0], [1.015, -0.003]];
        folds.push([spine.slice(1), 'fs', 0.85]);
        tongues.push(beside(TEE, spine, 0.009));
        // the bag's shadow on his side below the arm (the light from that side)
        const shadows = [];
        if (o.bag && shadeSide === 'r') shadows.push([...dens([[1.215, -0.168], [1.12, -0.17], [1.02, -0.166]]).map(([y, px]) => xy(S(onBack(TEE, y, px, 0.01)))), ...dens([[1.02, -0.156], [1.07, -0.149], [1.12, -0.146], [1.17, -0.151], [1.215, -0.158]]).map(([y, px]) => xy(S(onBack(TEE, y, px))))]);
        // the headphones' band throws its shadow on the shirt below it, along the light
        const bandSh = (() => { const { top, bot, fc, n } = bandPts, ii = Array.from({ length: n + 1 }, (_, i) => i).filter((i) => fc[i]); return ii.length > 1 ? [...ii.map((i) => xy(S(sub(top[i], mul(Lo, 0.004))))), ...ii.slice().reverse().map((i) => xy(S(sub(bot[i], mul(Lo, 0.02 + 0.004 * Math.sin(i * 1.7))))))] : null; })();
        if (bandSh) shadows.push(bandSh);
        // the cloth hanging from the shoulder blades to where it is tucked: long soft drapes
        for (const [pts, seed] of [[[[1.2, 0.086], [1.13, 0.097], [1.07, 0.092], [1.01, 0.101]], 'dr'], [[[1.18, -0.078], [1.11, -0.087], [1.05, -0.082], [1.0, -0.09]], 'dl']]) { folds.push([pts, seed, 0.8]); tongues.push(beside(TEE, pts, 0.009)); }
        const overs = arms.filter((A) => A.over);
        Cel.line(g, torso, { ...heavy, seed: 'to' });
        for (const A of overs) Cel.line(g, sleeveHull(A).pts, { ...heavy, seed: 'sh' + A.i });
        const shd = dim(C.shirtShade);
        Cel.piece(g, { shape: torso, fill: lit(C.shirt), line: false, shade: [[shadeT, shd], [sLip, shd], ...arms.map((A) => [armpit(A), shd]), ...tongues.map((q) => [q, shd]), ...shadows.map((q) => [q, shd])] });
        // the lip of the blousing is the shirt's own edge, over the belt
        Cel.line(g, lipA, { ...pen(), seed: 'lip' });
        // an arm beyond the body: the body's side is a line over its sleeve, up into the armpit
        for (const A of arms) if (!A.over) { const e = (R, v) => (A.side > 0 ? v.r : v.l); Cel.line(g, [1.3, 1.27, 1.235, 1.19, 1.15].map((y) => { const R = rowOf(TEE, y); return xy(S(onSec(R, e(R, seen(R))))); }), { ...pen(), seed: 'ax' + A.i, taper: [0.25, 0] }); }
        for (const [pts, seed, m] of folds) foldOn(TEE, pts, seed, m);
        // the side seams, from the armpit down, where we see them
        for (const sd of [-1, 1]) foldOn(TEE, [[1.215, sd * 0.161], [1.15, sd * 0.157], [1.07, sd * 0.152], [0.99, sd * 0.15]], 'ss' + sd, 0.8);

        // ---------------------------------------------------------------- 6 · the bag in front, the walkman, the near arms
        if (o.bag && !bagBehind) bag();
        Mob.draw(g, TW.cam, 'riku', 0, TW.d, L, { ...q, psi: psiL, only: ['walkman'] });
        for (const A of overs) armWhole(A, false, torso);

        // ---------------------------------------------------------------- 7 · the collar, the band, the head
        {
            const R0 = NECKLINE, R1 = sec(1.397, 0.069, 0.064, 0.064, (ph) => { const c = Math.cos(ph); return c > 0 ? 0.012 * c : 0.03 * c; });
            const v0 = seen(R0), v1 = seen(R1), r0 = arc(R0, v0.l, v0.r, 16), r1 = arc(R1, v1.l, v1.r, 16);
            const band = [...r0.map((p, i) => xy(p, i === 0 || i === 16)), ...r1.slice().reverse().map((p, i) => xy(p, i === 0 || i === 16))];
            // its shade where the ring turns from the light (from the form, as the shirt's)
            const t0 = term(R0, v0, 0.1), t1 = term(R1, v1, 0.1), e0 = shadeSide === 'l' ? v0.l : v0.r, e1 = shadeSide === 'l' ? v1.l : v1.r;
            const sh = [...arc(R0, t0, e0, 8, 0.004), ...arc(R1, e1, t1, 8, 0.004)];
            Cel.piece(g, { shape: band, fill: lit(C.rib), line: pen(0.9), seed: 'cr', shade: [[sh, dim(C.ribShade)], ...(bandSh ? [[bandSh, dim(C.ribShade)]] : [])] });
            // the ribbing: its ribs across the band, one every 5 mm round it, where we see them
            const ribC = P.css(L(P.mix(C.ribShade, P.C(Cel.INK), 0.2), 0.3)), nR = Math.max(6, Math.round(((v0.r - v0.l) * 0.066) / 0.005));
            for (let k = 1; k < nR; k++) {
                const u = k / nR, a0 = lerp(v0.l, v0.r, u), a1 = lerp(v1.l, v1.r, u), p0 = onSec(R0, a0), p1 = onSec(R1, a1);
                if (faces(R0, a0) < 0.006 || faces(R1, a1) < 0.006) continue;
                Cel.line(g, [xy(S(lerp3(p0, p1, 0.12))), xy(S(lerp3(p0, p1, 0.88)))], { w: FW * 0.55, color: ribC, taper: [0.2, 0.2], tip: 0.4, press: 0, seed: 'rb' + k });
            }
            // the seam where the rib is sewn to the shirt, its stitching just below
            const RS = sec(1.389, 0.074, 0.068, 0.066, (ph) => { const c = Math.cos(ph); return c > 0 ? 0.012 * c : 0.03 * c; }), vS = seen(RS), sc = S(T3(0, 1.39, 0))[2];
            dashes(arc(RS, vS.l, vS.r, 40, 0.001).slice(2, -2), 0.0022 * sc, 0.0014 * sc, stitchT, FW * 0.75, 'cst');
        }
        bandPart(true);
        if (HEAD.lost) HEAD.face();
        HEAD.ears();
        HEAD.hair();
        return { s0, psi: psiL };
    }

    /** His shoulders' joints in the world's metres, [left, right], standing (o as draw's) or walking (o.walk). */
    const shoulders = (x, z, o = {}) => Mob.shoulders('riku', x, z, o.walk ? walkOpts(o) : o);
    /** His arms swinging with the walk: [left, right], each { shoulder, e, w } in the world's metres. */
    function swing(x, z, o = {}) {
        const q = walkOpts(o), B = Mob.BUILD.riku, K = Mob.walk(B, q.ph ?? 0, q), c = Math.cos(q.psi), s = Math.sin(q.psi);
        const W = (p) => [x + p[0] * c + p[2] * s, p[1], z - p[0] * s + p[2] * c];
        return [0, 1].map((i) => { const a = armSwing(B, K, i); return { shoulder: W(K.sho[i]), e: W(a.e), w: W(a.w) }; });
    }
    /** Where his right elbow goes (Hand3's swivel), in the world's metres: k 0 swinging (back and a little out), 1 pushing a door (down and out). */
    function pole(o = {}, k = 0) {
        const psi = o.psi ?? 0, c = Math.cos(psi), s = Math.sin(psi), d = [lerp(0.25, 0.7, k), lerp(-0.3, -1, k), lerp(-1, -0.15, k)];
        return [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c];
    }

    return { draw, shoulders, swing, pole, WALK, BAG };
})();
