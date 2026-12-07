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
//     arm: { e, w } his right arm's elbow and wrist in the world's metres (the built arm of
//     cast/hand3.js, drawn by the shot before this: the figure hangs its upper arm on that
//     elbow and caps it). His left hand is in the front pocket of his jeans.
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
        if (o.walk) return walking(g, cam, x, z, L, o);
        const { K, F, s0 } = Mob.rig('riku', cam, x, z, o), psi = o.psi ?? 0;
        // paints under the shot's light: lit (the model sheet's colour where the light is) and
        // its one shade tone (the model sheet's shade paint, under the same light)
        const lit = (c) => P.css(L(c, 0.3));
        const INKC = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5)), LW = Cel.LINE * 0.9, FW = Cel.FINE * 0.85;
        const pen = (m = 1) => ({ w: LW * m, color: INKC }), fine = (m = 1) => ({ w: FW * m, color: INKC });
        const fold = (pts, seed, m = 1) => Cel.line(g, pts, { ...fine(m), seed, taper: [0.3, 0.4], tip: 0.15 });
        const xy = (q, k) => (k ? [q[0], q[1], 1] : [q[0], q[1]]);

        // The torso, from the pelvis (up to its joints' height) to the shoulders: a point
        // authored on the standing build at [right, up, forward] goes with the pelvis below,
        // with the shoulders above, and between them leans and tilts as the body does.
        const sC = mul(add(K.sho[0], K.sho[1]), 0.5), sSl = (K.sho[1][1] - K.sho[0][1]) / (K.sho[1][0] - K.sho[0][0]);
        const pSl = 0.8 * (K.hip[1][1] - K.hip[0][1]) / (K.hip[1][0] - K.hip[0][0]), pC = K.pel;
        const on = o.on ?? 0;
        const T = (px, py, pz = 0) => {
            const u = clamp((py - PEL_Y) / (SHO_Y - PEL_Y)), cx = lerp(pC[0], sC[0], u), sl = lerp(pSl, sSl, u), oy = lerp(pC[1] - PEL_Y, sC[1] - SHO_Y, u);
            // the hip the weight is on stands out a little more than the joints' shift says
            const hip = py < 1.05 && px * on > 0 ? 0.006 * Math.abs(on) * clamp((1.05 - py) / 0.12) : 0;
            return F.S([cx + px + Math.sign(px) * hip, py + oy + sl * px, lerp(pC[2], sC[2], u) + pz]);
        };
        const TS = (pts) => pts.map(([px, py, k]) => xy(T(px, py), k));
        // a point on the BACK of a section: half widths a (across) and b (deep) at that height
        const back = (px, py, a, b) => T(px, py, -b * Math.sqrt(Math.max(0, 1 - (px / a) ** 2)));
        // the near half of a ring at height y (a across, b deep, rise: how much higher its back
        // is than its sides), from its left end to its right end, n points
        const ring = (y, a, b, rise = 0, n = 14, wob = null) => {
            const out = [];
            for (let i = 0; i <= n; i++) {
                const th = Math.PI + (Math.PI * i) / n, c = Math.cos(th), sn = Math.sin(th), w = wob ? wob(i / n) : 0;
                out.push(T(a * c, y - rise * sn + w, b * sn));
            }
            return out;
        };
        // world → his own frame
        const own = (p) => { const c = Math.cos(psi), sn = Math.sin(psi), ax = p[0] - x, az = p[2] - z; return [ax * c - az * sn, p[1], ax * sn + az * c]; };

        // ---- the arms' joints
        const JL = K.sho[0], JR = K.sho[1], U = 0.285, FO = 0.248;
        // his left hand is in the front pocket of his jeans: the wrist at the pocket's mouth, the
        // elbow out and back (a two-bone reach, the elbow towards out-and-behind)
        const WL = [pC[0] - 0.122, pC[1] - 0.004, 0.085];
        const EL = (() => {
            const d0 = sub(WL, JL), d = Math.min(len(d0), (U + FO) * 0.99), dir = unit(d0), a = (U * U - FO * FO + d * d) / (2 * d), h = Math.sqrt(Math.max(0, U * U - a * a));
            const pole = [-0.55, 0, -1], per = unit(sub(pole, mul(dir, dot(pole, dir))));
            return add(JL, add(mul(dir, a), mul(per, h)));
        })();
        const ER = o.arm ? own(o.arm.e) : add(JR, [0.06, -0.27, 0.05]);
        // a limb on screen: from joint A to joint B (own frame), a point t metres down it and
        // a metres out from its axis (out: away from the body's middle on screen)
        const limb = (A, B, side) => {
            const a = F.S(A), b = F.S(B), Lr = len(sub(B, A)), dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1, ux = dx / dl, uy = dy / dl;
            let nx = -uy, ny = ux;
            if (nx * side < 0) { nx = -nx; ny = -ny; }
            const sc = (a[2] + b[2]) / 2;
            const at = (t, off, k) => xy([a[0] + dx * (t / Lr) + nx * off * sc, a[1] + dy * (t / Lr) + ny * off * sc], k);
            return { at, a, b, Lr, ux, uy, nx, ny, sc };
        };
        const armL = limb(JL, EL, -1), armR = limb(JR, ER, 1), foreL = limb(EL, WL, -1);

        // ---------------------------------------------------------------- 1 · his left forearm
        // From the elbow, forward and down round his hip to the pocket: behind the body from
        // where it passes the hip's side, so it is drawn first and the jeans cover its end.
        {
            const f = foreL, pts = [f.at(-0.01, 0.031), f.at(0.06, 0.03), f.at(0.14, 0.027), f.at(0.24, 0.025, 1), f.at(0.24, -0.025, 1), f.at(0.14, -0.026), f.at(0.06, -0.029), f.at(-0.01, -0.03)];
            const sh = [f.at(-0.02, -0.006), f.at(0.12, -0.009), f.at(0.26, -0.008), f.at(0.26, -0.04), f.at(-0.02, -0.04)];
            Cel.piece(g, { shape: pts, fill: lit(C.skin), line: pen(), seed: 'fl', shade: [[sh, lit(C.skinShade)]] });
        }

        // ---------------------------------------------------------------- 2 · the jeans
        // the legs: a point t metres down a bone from its upper joint, a metres out from it
        const legPt = (i, part, t, a, k) => {
            const sd = i ? 1 : -1, A = part === 'thigh' ? K.hip[i] : K.knee[i], B = part === 'thigh' ? K.knee[i] : K.ank[i], d = unit(sub(B, A));
            let n = [d[1], -d[0], 0]; const nl = Math.hypot(n[0], n[1]) || 1; n = [n[0] / nl, n[1] / nl, 0];
            if (n[0] * sd < 0) n = mul(n, -1);
            return xy(F.S(add(add(A, mul(d, t)), mul(n, a))), k);
        };
        // the outer side of a leg from the hip down, then its inner side up to the crotch
        const outer = (i) => [[0.05, 0.083], [0.13, 0.082], [0.22, 0.079], [0.3, 0.075], [0.37, 0.07], [0.424, 0.066, 'k']].map(([t, a]) => legPt(i, 'thigh', t, a))
            .concat([[0.08, 0.062], [0.25, 0.059], [0.42, 0.058, 1]].map(([t, a, k]) => legPt(i, 'shin', t, a, k)));
        const inner = (i) => [[0.42, -0.056, 1], [0.25, -0.056], [0.08, -0.059]].map(([t, a, k]) => legPt(i, 'shin', t, a, k))
            .concat([[0.424, -0.061], [0.33, -0.064], [0.24, -0.068], [0.16, -0.07]].map(([t, a]) => legPt(i, 'thigh', t, a)));
        const WB = { top: 0.963, a: 0.136, b: 0.104 };          // the jeans' waistband
        const seatL = TS([[-0.154, 0.908], [-0.146, 0.934]]), seatR = TS([[0.146, 0.934], [0.154, 0.908]]);
        const crotch = xy(T(0, 0.79));
        const jeans = [
            ...ring(WB.top, WB.a, WB.b, 0.004, 14).map((q, i, r) => xy(q, i === 0 || i === r.length - 1)),
            ...seatR, ...outer(1), ...inner(1), crotch, ...inner(0).reverse(), ...outer(0).reverse(), ...seatL,
        ];
        // its shade: the side of each leg that turns from the light (screen right), from a sliver at
        // the hip to a hand's width at the thigh's middle and narrower again at the knee, ending
        // in a point; the hollow between the legs under the crotch; under each buttock
        const rightSide = (i) => {
            const sd = i ? 1 : -1, edge = (t, w) => (sd > 0 ? legPt(i, 'thigh', t, 0.083 - w) : legPt(i, 'thigh', t, -0.07 + w)), rim = (t) => (sd > 0 ? legPt(i, 'thigh', t, 0.12) : legPt(i, 'thigh', t, -0.08));
            const ts = sd > 0 ? [0.0, 0.08, 0.18, 0.28, 0.36, 0.44] : [0.14, 0.2, 0.28, 0.36, 0.44];
            const ws = sd > 0 ? [0.004, 0.014, 0.026, 0.03, 0.026, 0.02] : [0.006, 0.02, 0.03, 0.028, 0.022];
            return [...ts.map((t, j) => edge(t, ws[j])), legPt(i, 'shin', 0.12, sd > 0 ? 0.04 : -0.035), legPt(i, 'shin', 0.12, sd > 0 ? 0.1 : -0.1), ...ts.slice().reverse().map(rim)];
        };
        const under = (i) => {      // the lowest round of the seat, turned down: in shade above its crease
            const sd = i ? 1 : -1, q = (px, py) => xy(back(sd * px, py, 0.16, 0.125));
            return [q(0.008, 0.792), q(0.04, 0.782), q(0.08, 0.776), q(0.118, 0.784), q(0.15, 0.8), q(0.15, 0.758), q(0.08, 0.748), q(0.03, 0.756), q(0.005, 0.77)];
        };
        const crotchShade = [xy(T(-0.01, 0.8)), xy(T(0.012, 0.8)), legPt(1, 'thigh', 0.3, -0.05), legPt(1, 'thigh', 0.424, -0.05), legPt(0, 'thigh', 0.424, -0.03), legPt(0, 'thigh', 0.3, -0.035)];
        Cel.piece(g, { shape: jeans, fill: lit(C.jeans), line: pen(), seed: 'jn', shade: [[rightSide(0), lit(C.jeansShade)], [rightSide(1), lit(C.jeansShade)], [crotchShade, lit(C.jeansShade)], [under(0), lit(C.jeansShade)], [under(1), lit(C.jeansShade)]] });
        {
            const SB = (px, py) => xy(back(px, py, 0.158, 0.125));
            // the seat seam, from the waistband to the crotch
            fold([SB(0, 0.92), SB(0, 0.87), SB(0.002, 0.83), xy(T(0, 0.795))], 'js', 1.05);
            // the yoke: a V from each hip to the seam
            fold([SB(-0.15, 0.93), SB(-0.1, 0.917), SB(-0.05, 0.904), SB(0, 0.894)], 'jy0', 1.05);
            fold([SB(0, 0.894), SB(0.05, 0.904), SB(0.1, 0.917), SB(0.15, 0.93)], 'jy1', 1.05);
            // a back pocket on each side: a pentagon with round corners, tilted out a little, its
            // hem one line under its top
            for (const sd of [-1, 1]) {
                const q = (px, py, k) => xy(SB(sd * px, py), k), pk = [q(0.028, 0.889, 1), q(0.08, 0.894), q(0.133, 0.9, 1), q(0.131, 0.84), q(0.126, 0.792), q(0.08, 0.768, 1), q(0.035, 0.786), q(0.031, 0.84)];
                Cel.line(g, pk, { ...fine(1.15), closed: true, seed: 'pk' + sd });
                fold([q(0.031, 0.874), q(0.08, 0.879), q(0.132, 0.885)], 'ph' + sd, 0.9);
            }
            // the crease under each buttock, from the inner thigh out
            for (const i of [0, 1]) { const sd = i ? 1 : -1, q = (px, py) => xy(back(sd * px, py, 0.16, 0.125)); fold([q(0.01, 0.765), q(0.05, 0.754), q(0.1, 0.756), q(0.128, 0.77)], 'jc' + i); }
            // a side seam down each leg, close to its outer side
            for (const i of [0, 1]) fold([[0.1, 0.07], [0.2, 0.068], [0.3, 0.064], [0.38, 0.059], [0.42, 0.056]].map(([t, a]) => legPt(i, 'thigh', t, a)), 'jm' + i, 0.85);
            // behind each knee: the cloth bunches when the knee gives (the leg off the weight more)
            for (const i of [0, 1]) {
                const sd = i ? 1 : -1, easy = clamp(-sd * on + 0.3), q = (t, a) => legPt(i, 'thigh', t, a * sd);
                fold([q(0.395, -0.045), q(0.405 + 0.01 * easy, -0.005), q(0.398, 0.04)], 'kb' + i, 0.9);
                if (easy > 0.5) fold([q(0.43, -0.035), q(0.444, 0.005), q(0.438, 0.03)], 'kc' + i, 0.85);
            }
            // where the leg with the weight pulls the cloth from the seat
            const ci = on >= 0 ? 1 : 0, sc = ci ? 1 : -1;
            fold([legPt(ci, 'thigh', 0.17, -0.045 * sc), legPt(ci, 'thigh', 0.26, -0.012 * sc), legPt(ci, 'thigh', 0.33, 0.01 * sc)], 'jp', 0.8);
        }

        // ---------------------------------------------------------------- 3 · the belt
        {
            const b0 = ring(0.955, 0.139, 0.107, 0.004, 16), b1 = ring(0.926, 0.139, 0.107, 0.004, 16);
            const band = [...b0.map((q, i) => xy(q, i === 0 || i === 16)), ...b1.slice().reverse().map((q, i) => xy(q, i === 0 || i === 16))];
            Cel.piece(g, { shape: band, fill: lit(C.belt), line: pen(0.9), seed: 'bt', shade: [[[...b1.map((q) => [q[0], q[1] - 0.008 * q[2]]), ...b1.slice().reverse().map((q) => [q[0], q[1] + 4])], lit(C.beltShade)]] });
            // the waistband's seam under it
            fold(ring(0.917, 0.14, 0.108, 0.004, 14).slice(1, 14).map((q) => xy(q)), 'wb', 0.9);
            // belt loops: the jeans' cloth over the belt, at the back seam and over each pocket
            for (const px of [-0.105, 0, 0.132]) {
                const q = (dx, py) => xy(back(px + dx, py, 0.142, 0.11)), lp = [q(-0.0065, 0.963, 1), q(0.0065, 0.963, 1), q(0.0065, 0.918, 1), q(-0.0065, 0.918, 1)];
                Cel.piece(g, { shape: lp, fill: lit(C.jeans), line: fine(1.05), seed: 'lp' + px, shade: [[[q(0.002, 0.97), q(0.012, 0.97), q(0.012, 0.91), q(0.002, 0.91)], lit(C.jeansShade)]] });
            }
        }

        // ---------------------------------------------------------------- 4 · the headphones' cups
        // They hang on his chest from the band round his neck, their foam to his chin; from
        // behind, the top of each shows over his shoulder beside his neck (the shoulders, drawn
        // after them, cover the rest): the back of the shell, the orange foam's rim round its top,
        // the hinge the band comes down into.
        const CUP = { x: 0.097, y: 1.384, z: 0.04, r: 0.031 };
        for (const sd of [-1, 1]) {
            const el = (rx, ry, dy = 0, n = 16) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return xy(T(sd * CUP.x + rx * Math.cos(a), CUP.y + dy + ry * Math.sin(a), CUP.z)); });
            Cel.piece(g, { shape: el(CUP.r * 1.1, CUP.r * 0.92, 0.005), fill: lit(C.foam), line: pen(0.9), seed: 'cf' + sd, shade: [[el(CUP.r * 1.2, CUP.r * 0.5, -0.006), lit(C.foamShade)]] });
            Cel.piece(g, { shape: el(CUP.r * 0.94, CUP.r * 0.78, -0.001), fill: lit(C.shell), line: pen(0.9), seed: 'cs' + sd, shade: [[el(CUP.r * 0.5, CUP.r * 0.3, 0.012, 10).map((q) => [q[0] - sd * 3, q[1]]), lit(C.shellLight)]] });
            const hq = (dx, py) => xy(T(sd * (CUP.x + dx), py, CUP.z - 0.01), 1);
            Cel.piece(g, { shape: [hq(-0.007, 1.42), hq(0.007, 1.42), hq(0.006, 1.403), hq(-0.006, 1.403)], fill: lit(C.steelShade), line: fine(1.1), seed: 'ch' + sd });
        }

        // ---------------------------------------------------------------- 4b · the neck
        let neckShape = null;
        // From inside the collar up into the hair; it leans with the head. The nape is in the
        // hair's shade.
        {
            const tilt = o.tilt ?? 0, hsx = 0.45 * 0.25 * Math.sin(tilt);
            const q = (px, py, k) => { const u = clamp((py - 1.4) / 0.12), p = T(px + hsx * u, py, -0.035); return xy(p, k); };
            const neck = (neckShape = [q(-0.063, 1.392, 1), q(-0.056, 1.425), q(-0.052, 1.47), q(-0.05, 1.53, 1), q(0.05, 1.53, 1), q(0.052, 1.47), q(0.056, 1.425), q(0.063, 1.392, 1)]);
            const nape = [q(-0.07, 1.54), q(0.07, 1.54), q(0.07, 1.452), q(0.04, 1.441), q(0.018, 1.449), q(-0.006, 1.437), q(-0.03, 1.446), q(-0.05, 1.436), q(-0.07, 1.445)];
            Cel.piece(g, { shape: neck, fill: lit(C.skin), line: false, shade: [[nape, lit(C.skinShade)], [[q(0.03, 1.38), q(0.07, 1.38), q(0.07, 1.54), q(0.038, 1.54), q(0.04, 1.45)], lit(C.skinShade)]] });
            Cel.line(g, [q(-0.051, 1.5), q(-0.055, 1.44), q(-0.062, 1.4)], { ...pen(), seed: 'nl', taper: [0.3, 0] });
            Cel.line(g, [q(0.051, 1.5), q(0.055, 1.44), q(0.062, 1.4)], { ...pen(), seed: 'nr', taper: [0.3, 0] });
        }

        // ---------------------------------------------------------------- 5 · the T-shirt
        // Its body: the collar's opening, the shoulders' slope, the sides (the raised arm lifts
        // its armpit), and its lower edge, bloused over the belt it is tucked into.
        const COL = { y: 1.413, a: 0.057, b: 0.054, rise: 0.012 };
        const lipWob = (u) => 0.0035 * Math.sin(u * 17 + 0.6) + 0.002 * Math.sin(u * 41 + 2);
        const lip = ring(0.958, 0.152, 0.113, 0.004, 22, lipWob);
        const sideR = [[0.068, 1.396], [0.097, 1.385], [0.124, 1.371], [0.149, 1.357], [0.169, 1.344], [0.184, 1.327], [0.188, 1.306], [0.181, 1.282], [0.17, 1.262], [0.164, 1.21], [0.16, 1.14], [0.155, 1.07], [0.152, 1.01], [0.155, 0.985]];
        const sideL = [[-0.068, 1.396], [-0.097, 1.385], [-0.124, 1.371], [-0.149, 1.357], [-0.17, 1.343], [-0.186, 1.325], [-0.191, 1.3], [-0.184, 1.272], [-0.172, 1.246], [-0.165, 1.2], [-0.161, 1.13], [-0.156, 1.06], [-0.153, 1.005], [-0.156, 0.982]];
        const collarIn = ring(COL.y, COL.a, COL.b, COL.rise, 12);
        const torso = [...collarIn.map((q, i) => xy(q, i === 0 || i === 12)), ...TS(sideR), ...lip.slice().reverse().map((q, i, r) => xy(q, i === 0 || i === r.length - 1)), ...TS(sideL.slice().reverse())];

        // the sleeves, round the upper arms (t: metres down the arm from the shoulder's joint; a:
        // out from its axis; negative a is the side towards the body). Wide and short, the hem a
        // little above the middle of the upper arm; the raised arm's sleeve sags under it.
        const HEM = 0.165;
        const sleeveL = [armL.at(-0.03, -0.03), armL.at(-0.02, 0.005), armL.at(0.0, 0.035), armL.at(0.025, 0.052), armL.at(0.065, 0.061), armL.at(0.115, 0.067), armL.at(HEM, 0.071, 1), armL.at(HEM + 0.01, 0.02), armL.at(HEM + 0.006, -0.03), armL.at(HEM - 0.004, -0.058, 1), armL.at(0.11, -0.057), armL.at(0.06, -0.052), armL.at(0.02, -0.048)];
        const sleeveR = [armR.at(-0.03, -0.03), armR.at(-0.02, 0.01), armR.at(0.0, 0.038), armR.at(0.04, 0.052), armR.at(0.09, 0.06), armR.at(HEM - 0.01, 0.066, 1), armR.at(HEM + 0.004, 0.02), armR.at(HEM + 0.012, -0.03), armR.at(HEM + 0.008, -0.074, 1), armR.at(0.12, -0.078), armR.at(0.07, -0.072), armR.at(0.02, -0.058)];
        // its seam over each shoulder, from the top of the shoulder round to the armpit
        const seamL = [armL.at(-0.03, 0.05), armL.at(-0.012, 0.012), armL.at(0.0, -0.025), armL.at(0.01, -0.05)];
        const seamR = [armR.at(-0.03, 0.05), armR.at(-0.014, 0.012), armR.at(-0.004, -0.025), armR.at(0.004, -0.055)];

        // A bare upper arm comes out of its sleeve and ends at its elbow with a round cap (the left
        // one over its own forearm, the right one over the built forearm the shot drew). Its shade:
        // the band the sleeve throws on it under the hem, and the side away from the light (r: the
        // sign of a on that side).
        // The elbow's point is on the side away from where the forearm goes (p: the sign of a
        // there): the cap is inked only on that side, round to the forearm's own contour; on the
        // other side the line stops short of the bend, and a crease goes into it.
        const bare = (A, r, wrist, seed) => {
            const e = A.Lr, w = F.S(wrist), toW = (w[0] - A.b[0]) * A.nx + (w[1] - A.b[1]) * A.ny, p = toW > 0 ? -1 : 1;
            const prof = [[0.12, 0.038, 0.037], [0.18, 0.037, 0.036], [0.235, 0.035, 0.034], [e - 0.01, 0.032, 0.031]];
            const sideP = prof.map(([t, ao, ai]) => [t, p > 0 ? ao : -ai]), sideI = prof.map(([t, ao, ai]) => [t, p > 0 ? -ai : ao]);
            const cap = [[e + 0.012, 0.022 * p], [e + 0.02, 0.0], [e + 0.014, -0.02 * p]];
            const pts = [...sideP.map(([t, a]) => A.at(t, a)), ...cap.map(([t, a]) => A.at(t, a)), ...sideI.slice().reverse().map(([t, a]) => A.at(t, a))];
            const hem = [A.at(0.1, -0.06), A.at(0.1, 0.06), A.at(HEM + 0.026, 0.06), A.at(HEM + 0.034, 0.0), A.at(HEM + 0.026, -0.06)];
            const side = [A.at(HEM, 0.014 * r), A.at(0.22, 0.016 * r), A.at(e - 0.01, 0.013 * r), A.at(e + 0.03, 0.012 * r), A.at(e + 0.03, 0.06 * r), A.at(HEM, 0.06 * r)];
            Cel.piece(g, { shape: pts, fill: lit(C.skin), line: false, shade: [[hem, lit(C.skinShade)], [side, lit(C.skinShade)]] });
            Cel.line(g, [...sideP.map(([t, a]) => A.at(t, a)), A.at(e + 0.012, 0.022 * p), A.at(e + 0.021, 0.004 * p)], { ...pen(), seed: seed + 'p', taper: [0, 0.3] });
            Cel.line(g, sideI.slice(0, 3).map(([t, a]) => A.at(t, a)).concat([A.at(e - 0.022, sideI[3][1] * 0.97)]), { ...pen(), seed: seed + 'i', taper: [0, 0.5] });
            fold([A.at(e - 0.02, -0.03 * p), A.at(e - 0.004, -0.018 * p), A.at(e + 0.004, -0.006 * p)], seed + 'c', 0.95);
        };
        const hemLine = (A, a0, a1, t0, t1, seed) => Cel.line(g, [A.at(t0, a0), A.at(HEM + 0.008, a0 * 0.3), A.at(HEM + 0.008, a1 * 0.4), A.at(t1, a1)], { ...pen(), seed });

        // One outline for the body and its hanging sleeve: their outlines first, twice as heavy,
        // then their paints over them, so only the line round both is left.
        const heavy = { closed: true, w: LW * 2, color: INKC };
        Cel.line(g, torso, { ...heavy, seed: 'to' });
        Cel.line(g, sleeveL, { ...heavy, seed: 'sl' });
        // The raised arm goes forward to the shelf: the back's side is nearer than the underside
        // of its sleeve, so the arm and its sleeve go first and the body is painted over them; the
        // body's side is then a line over the sleeve, up into the armpit.
        bare(armR, 1, o.arm ? own(o.arm.w) : ER, 'ar');
        {
            const shadeSR = [armR.at(-0.01, 0.03), armR.at(0.05, 0.04), armR.at(0.1, 0.044), armR.at(HEM + 0.02, 0.046), armR.at(HEM + 0.03, 0.1), armR.at(-0.01, 0.1)];
            Cel.piece(g, { shape: sleeveR, fill: lit(C.shirt), line: pen(), seed: 'sr', shade: [[shadeSR, lit(C.shirtShade)]] });
            // the sleeve sags under the arm and stands off it: its inside shows between them
            Cel.piece(g, { shape: [armR.at(HEM + 0.004, -0.034), armR.at(HEM + 0.011, -0.07), armR.at(HEM - 0.006, -0.06)], fill: lit(C.sleeveIn), line: false });
            hemLine(armR, 0.064, -0.074, HEM - 0.01, HEM + 0.008, 'hr');
            fold([armR.at(0.05, -0.052), armR.at(0.1, -0.045), armR.at(0.15, -0.05)], 'sg', 0.9);
        }
        // the body's paint. Its shade: the right side, which turns from the light (wide under the
        // raised arm, narrow at the small of the back, wider again where it blouses); the
        // underside of the blousing; under the hanging sleeve.
        const shadeR = TS([[0.2, 1.31], [0.185, 1.28], [0.16, 1.255], [0.128, 1.225], [0.122, 1.19], [0.13, 1.15], [0.14, 1.1], [0.143, 1.06], [0.142, 1.02], [0.132, 0.99], [0.12, 0.965], [0.2, 0.95]]);
        const shadeLip = lip.map((q) => [q[0], q[1] - 0.009 * q[2]]).concat(lip.slice().reverse().map((q) => [q[0], q[1] + 6]));
        const shadeArmpit = TS([[-0.19, 1.29], [-0.175, 1.26], [-0.158, 1.23], [-0.148, 1.17], [-0.146, 1.12], [-0.2, 1.12]]);
        Cel.piece(g, { shape: torso, fill: lit(C.shirt), line: false, shade: [[shadeR, lit(C.shirtShade)], [shadeLip, lit(C.shirtShade)], [shadeArmpit, lit(C.shirtShade)]] });
        Cel.line(g, TS([[0.184, 1.3], [0.178, 1.28], [0.17, 1.262], [0.165, 1.225], [0.163, 1.19]]), { ...pen(), seed: 'ax', taper: [0.25, 0] });
        // the lip of the blousing is the shirt's own edge, over the belt
        Cel.line(g, lip.map((q) => xy(q)), { ...pen(), seed: 'lip' });
        // its folds: from the armpit of the raised arm across the back towards the other hip
        // (the cloth pulled by the arm); one from the hanging arm's armpit; the gathers that rise
        // from the belt where it is tucked; the hollow of the spine above the belt
        const SH = (px, py) => xy(back(px, py, 0.17, 0.1));
        fold([SH(0.15, 1.24), SH(0.11, 1.205), SH(0.07, 1.165), SH(0.035, 1.13)], 'fa', 1.05);
        fold([SH(0.148, 1.195), SH(0.115, 1.16), SH(0.085, 1.125)], 'fb', 0.95);
        fold([SH(-0.148, 1.225), SH(-0.13, 1.18), SH(-0.124, 1.13)], 'fc', 0.95);
        for (const [px, h, dx] of [[-0.11, 0.035, -0.006], [-0.058, 0.05, 0.004], [0.012, 0.028, 0.0], [0.07, 0.045, 0.006], [0.118, 0.03, 0.004]]) fold([SH(px, 0.964 + lipWob((px + 0.152) / 0.304) * 0.5), SH(px + dx * 0.5, 0.964 + h * 0.6), SH(px + dx, 0.964 + h)], 'fg' + px, 0.9);
        fold([SH(0.004, 1.085), SH(0.0, 1.05), SH(-0.003, 1.015)], 'fs', 0.85);

        // the hanging arm over the body's side, then its sleeve's paint over the arm's top: its
        // shade on the side towards the body, its hem, its inner side where it lies over the back
        bare(armL, -1, WL, 'al');
        {
            const shadeSL = [armL.at(0.05, -0.05), armL.at(0.1, -0.036), armL.at(HEM - 0.01, -0.026), armL.at(HEM + 0.02, -0.024), armL.at(HEM + 0.02, -0.08), armL.at(0.05, -0.08)];
            Cel.piece(g, { shape: sleeveL, fill: lit(C.shirt), line: false, shade: [[shadeSL, lit(C.shirtShade)]] });
            hemLine(armL, 0.071, -0.058, HEM, HEM - 0.004, 'hl');
            Cel.line(g, [armL.at(HEM - 0.004, -0.058), armL.at(0.11, -0.057), armL.at(0.06, -0.052), armL.at(0.025, -0.048)], { ...pen(), seed: 'il', taper: [0, 0.35] });
            fold([armL.at(0.03, -0.045), armL.at(0.09, -0.028), armL.at(0.14, -0.024)], 'sh', 0.85);
        }
        // the seams over the shoulders, from the top of each round to the armpit
        fold(seamL, 'ml', 0.9); fold(seamR.slice(0, 3), 'mr', 0.9);

        // ---------------------------------------------------------------- 8 · the collar
        // a ribbed band lying round the foot of the neck: the near half of a ring, a little
        // higher at the back
        {
            const r0 = collarIn, r1 = ring(COL.y - 0.016, COL.a + 0.012, COL.b + 0.01, COL.rise, 12);
            const band = [...r0.map((q, i) => xy(q, i === 0 || i === 12)), ...r1.slice().reverse().map((q, i) => xy(q, i === 0 || i === 12))];
            Cel.piece(g, { shape: band, fill: lit(C.rib), line: pen(0.9), seed: 'cr', shade: [[[...r0.slice(8).map((q) => xy(q)), ...r1.slice(8).reverse().map((q) => xy(q))], lit(C.ribShade)]] });
        }

        // ---------------------------------------------------------------- 9 · the headphones' band
        // A steel band round the back of his neck from one cup's hinge to the other: it rests on
        // the collar at the back, and is held just over the slope of his shoulders at the sides.
        {
            const y0 = 1.414, a0 = CUP.x, b0 = 0.085, rise = 0.013, th = 0.0095, n = 18;
            const top = [], bot = [];
            for (let i = 0; i <= n; i++) {
                const ang = Math.PI + (Math.PI * i) / n, c = Math.cos(ang), sn = Math.sin(ang);
                top.push(T(a0 * c, y0 - rise * sn + th, b0 * sn));
                bot.push(T(a0 * c, y0 - rise * sn, b0 * sn));
            }
            const band = [...top.map((q, i) => xy(q, i === 0 || i === n)), ...bot.slice().reverse().map((q, i) => xy(q, i === 0 || i === n))];
            const mid = top.map((q, i) => [lerp(q[0], bot[i][0], 0.5), lerp(q[1], bot[i][1], 0.5)]);
            Cel.piece(g, { shape: band, fill: lit(C.steel), line: fine(1.15), seed: 'hb', shade: [[[...mid, ...bot.slice().reverse().map((q) => [q[0], q[1] + 3])], lit(C.steelShade)]] });
        }
        return { s0 };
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
    const WL0 = [-0.236, 0.976, 0.082], UL0 = [0.12, 0.3, 0.95], BL0 = [-0.42, -0.9, 0.08];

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
        const q = walkOpts(o), psi = q.psi, TW = toward(camW, x, z), psiL = psi - TW.a;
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
        const INKC = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5)), LW = Cel.LINE * 0.9, FW = Cel.FINE * 0.85;
        const pen = (m = 1) => ({ w: LW * m, color: INKC }), fine = (m = 1) => ({ w: FW * m, color: INKC });
        const fold = (pts, seed, m = 1) => { if (pts.length > 1) Cel.line(g, pts, { ...fine(m), seed, taper: [0.3, 0.4], tip: 0.15 }); };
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
        // the side that turns from the light (chosen once for the figure, as a painter would)
        const shadeSide = (() => { const R = sec(1.235, 0.168, 0.098, 0.106), v = seen(R); return litAt(R, v.l) < litAt(R, v.r) ? 'l' : 'r'; })();
        // the terminator on a section: from its shade end towards the other, where the light
        // reaches k (its end itself, if no shade)
        const term = (R, v, k) => {
            const e = shadeSide === 'l' ? v.l : v.r, f = shadeSide === 'l' ? v.r : v.l, n = 40;
            let prev = litAt(R, e) - k;
            if (prev >= 0) return e;
            for (let i = 1; i <= n; i++) {
                const ph = lerp(e, f, i / n), cur = litAt(R, ph) - k;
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
        } else { const a = armSwing(B, K, 0); arms[0] = { i: 0, J: JL, E: a.e, W: a.w }; }
        if (o.arm) arms[1] = { i: 1, J: JR, E: own(o.arm.e), W: own(o.arm.w), draw: o.arm.draw };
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
        const tubeShade = (A, rows, k, ext = 6) => {
            const tp = [], ep = [];
            for (const [t, r, sg] of rows) {
                const Pf = ringP(A, t, r, sg), Nf = ringN(A), v = seenG(Pf, Nf), sl = litG(Nf, v.l), sr = litG(Nf, v.r), e = sl < sr ? v.l : v.r, f = sl < sr ? v.r : v.l;
                tp.push(xy(S(Pf(termG(Nf, e, f, k))))); ep.push(xy(S(Pf(e, 0.03))));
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
        const armRows = (A) => [[HEM - 0.04, 0.039, 0], [0.17, 0.038, 0], [0.21, 0.036, 0], [A.Lr - 0.035, 0.034, 0], [A.Lr - 0.005, 0.032, 0]];
        const bare = (A, seed, clip = null) => {
            // (an arm whose forearm is hidden, under the bag: its first few centimetres from the elbow, so the bend reads)
            const fd = unit(sub(A.W, A.E)), stub = A.foreDone ? [0.035, 0.07].map((t) => Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * 2 * Math.PI, e1 = unit(cross(fd, [0, 1, 0])), e2 = cross(fd, e1); return add(add(A.E, mul(fd, t)), add(mul(e1, 0.03 * Math.cos(a)), mul(e2, 0.03 * Math.sin(a)))); })) : [];
            const H = hullOf([...armRows(A).map(([t, r]) => ringPts(A, t, r)), ...stub], [[A.E, A.foreDone ? 0.03 : 0.033]]), Es = S(A.E), Ws = S(A.W), dw = unit([Ws[0] - Es[0], Ws[1] - Es[1], 0]);
            const paint = () => {
                Cel.piece(g, { shape: H.pts, fill: lit(C.skin), line: false, shade: [[tubeShade(A, armRows(A), 0.06), lit(C.skinShade)], [hullOf([ringPts(A, HEM - 0.01, 0.05, 0.012), ringPts(A, HEM + 0.028, 0.05, 0.004)]).pts, lit(C.skinShade)]] });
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
                    // the crease where the arm bends, into the elbow from the forearm's side
                    const side = [-dw[1], dw[0]], c0 = [Es[0] + dw[0] * 0.01 * Es[2], Es[1] + dw[1] * 0.01 * Es[2]];
                    const sgn = Math.sign(side[0] * (S(add(A.E, A.e1))[0] - Es[0]) + side[1] * (S(add(A.E, A.e1))[1] - Es[1])) || 1;
                    void sgn;
                    fold([[c0[0] + side[0] * 0.026 * Es[2], c0[1] + side[1] * 0.026 * Es[2]], [c0[0] + side[0] * 0.012 * Es[2] - dw[0] * 0.006 * Es[2], c0[1] + side[1] * 0.012 * Es[2] - dw[1] * 0.006 * Es[2]], [c0[0] + side[0] * 0.002 * Es[2] - dw[0] * 0.008 * Es[2], c0[1] + side[1] * 0.002 * Es[2] - dw[1] * 0.008 * Es[2]]], seed + 'c', 0.9);
                }
            };
            if (clip) Cel.within(g, clip, paint); else paint();
        };
        // the forearm and the hand: the shot's (o.arm.draw), or his left one under the bag
        const skinPaint = { fill: lit(C.skin), shade: lit(C.skinShade), nail: P.css(L(P.C('#f9e7e2'), 0.5)), ink: INKC };
        const V = o.camera ? Hand3.view(o.camera) : null, LW3 = o.light ?? worldDir(Lo);
        const bagBox = () => { const c = T3(BAG.x - BAG.th / 2, (BAG.y0 + BAG.top) / 2, (BAG.c0 + BAG.c1) / 2), ax = [turnN(1.06, [1, 0, 0]), [0, 1, 0], turnN(1.06, [0, 0, 1])]; return V.box({ c: world(c), ax: ax.map(worldDir), h: [BAG.th / 2 + 0.002, (BAG.top - BAG.y0) / 2 + 0.004, (BAG.c1 - BAG.c0) / 2 + 0.01] }); };
        const fore = (A) => {
            if (A.draw) A.draw(g);
            else if (A.hand && V) Hand3.draw(g, V.arm(A.hand), V.cam, { ...skinPaint, seed: 'lh', light: V.dir(LW3), behind: [bagBox()] });
        };
        // the sleeve's paint; withLine: all round (an arm beyond the body), else only where it
        // lies over the body (its outline beyond the body is the one round body and sleeves)
        const sleevePaint = (A, withLine, torsoPoly) => {
            const H = sleeveHull(A), hem = ringPts(A, HEM, 0.067, 0.012, 28), hc = ringC(A, HEM, 0.012), open = dot(A.ua, unit(sub(eye, hc)));
            Cel.piece(g, { shape: H.pts, fill: lit(C.shirt), line: withLine ? pen() : false, seed: 'sv' + A.i, shade: [[tubeShade(A, SLV.slice(1), 0.04), lit(C.shirtShade)]] });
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
            // the armhole's seam round the top of the shoulder, where we see it
            const Sf = ringP(A, -0.008, 0.045), Nf = ringN(A), v = seenG(Sf, Nf), seam = [];
            for (let k = 0; k <= 12; k++) { const a = lerp(v.l, v.r, k / 12), p = Sf(a); if (torsoPoly && !withLine && !inPoly(torsoPoly, xy(S(p))) && k > 0 && k < 12) continue; seam.push(xy(S(p))); }
            fold(seam.length > 2 ? seam : [], 'ms' + A.i, 0.85);
        };
        const armWhole = (A, withLine, torsoPoly) => { if (!A.foreDone) fore(A); bare(A, 'a' + A.i); sleevePaint(A, withLine, torsoPoly); };

        // the bag: two sheets of kraft paper, the outer one over the cases; a grid on each,
        // drawn cell by cell so its outline is what the camera sees from wherever it is
        const bag = () => {
            const NU = 26, NV = 20, th = (u, v) => {
                const zz = lerp(BAG.z0, BAG.z1, u), yy = lerp(BAG.y0, BAG.y1, v);
                const tz = zz < BAG.c0 ? (BAG.c0 - zz) / (BAG.c0 - BAG.z0) : zz > BAG.c1 ? (zz - BAG.c1) / (BAG.z1 - BAG.c1) : 0;
                const ty = yy > BAG.top ? (yy - BAG.top) / 0.05 : 0, tb = yy < BAG.y0 + 0.014 ? (BAG.y0 + 0.014 - yy) / 0.014 : 0;
                const k = (1 - smooth(0, 1, tz) ** 0.8) * (1 - smooth(0, 1, ty)) * Math.sqrt(Math.max(0, 1 - tb * tb) * 0.85 + 0.15 * (1 - tb));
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
            for (const c of cells) { wound(all, c.q); if (c.see && c.lt < 0.12) wound(shade, c.q); }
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
            const t0 = 0.112 + 0.012 * e, bow = 0.012 + 0.012 * Math.max(0, e);
            return { line: [-1.25, -0.6, 0, 0.7, 1.15].map((th, k) => at(t0 + (k === 2 ? bow * 0.4 : Math.abs(th) * 0.008), th * sd)), hollow: [[-1.2, 0], [-0.6, 0.006], [0, 0.01], [0.6, 0.006], [1.1, 0]].map(([th, dt]) => at(t0 - 0.004 - dt, th * sd)).concat([[1.1, 0], [0.6, 0.016 + 0.02 * Math.max(0, e)], [0, 0.024 + 0.026 * Math.max(0, e)], [-0.6, 0.016 + 0.02 * Math.max(0, e)], [-1.2, 0]].map(([th, dt]) => at(t0 - 0.004 - dt, th * sd))), e };
        };
        {
            const order = [1 - near, near], shapes = order.map(legShape);
            Cel.line(g, seat, { ...heavy, seed: 'js' });
            shapes.forEach((s, j) => Cel.line(g, s, { ...heavy, seed: 'jl' + j }));
            const jn = lit(C.jeans), jd = lit(C.jeansShade);
            order.forEach((i, j) => Cel.piece(g, { shape: shapes[j], fill: jn, line: false, shade: [[legShade(i), jd]] }));
            Cel.piece(g, { shape: seat, fill: jn, line: false, shade: [[shadeOf(SEAT, kSeat), jd], ...[0, 1].map((i) => [crease(i).hollow.map((p) => xy(S(p))), jd])] });
            // the near leg's sides over the far one, from the seat down
            const nl = order[1], OUT = OUT_T.slice(2).map(([t, a]) => legPt(nl, 'thigh', t, a)).concat(OUT_S.map(([t, a]) => legPt(nl, 'shin', t, a))), INN = IN_T.slice(0, 4).reverse().map(([t, a]) => legPt(nl, 'thigh', t, a)).concat(IN_S.slice().reverse().map(([t, a]) => legPt(nl, 'shin', t, a)));
            Cel.line(g, OUT, { ...pen(), seed: 'no', taper: [0.3, 0] });
            Cel.line(g, INN, { ...pen(), seed: 'ni', taper: [0.3, 0] });
            // the seat seam, the yoke's V, a back pocket each side (a pentagon with round
            // corners, its hem a line under its top), the fold under each buttock, the side seams
            foldOn(SEAT, [[0.958, 0.0], [0.92, 0.0], [0.87, 0.0], [0.83, 0.002], [0.802, 0.0]], 'jss', 1.05);
            foldOn(SEAT, [[0.932, -0.15], [0.917, -0.1], [0.904, -0.05], [0.894, 0.0]], 'jy0', 1.05);
            foldOn(SEAT, [[0.894, 0.0], [0.904, 0.05], [0.917, 0.1], [0.932, 0.15]], 'jy1', 1.05);
            for (const sd of [-1, 1]) {
                const i = sd > 0 ? 1 : 0, e = ext(i), dy = -0.006 * e, ok = vis(SEAT, 0.84, sd * 0.08);
                if (!ok) continue;
                const pq = (px, py, k) => xy(S(onBack(SEAT, py + dy * (0.9 - py) / 0.12, sd * px, 0.002)), k), pk = [pq(0.028, 0.889, 1), pq(0.08, 0.894), pq(0.133, 0.9, 1), pq(0.131, 0.84), pq(0.126, 0.802), pq(0.08, 0.788, 1), pq(0.035, 0.8), pq(0.031, 0.84)];
                Cel.line(g, pk, { ...fine(1.15), closed: true, seed: 'pk' + sd });
                fold([pq(0.031, 0.874), pq(0.08, 0.879), pq(0.132, 0.885)], 'ph' + sd, 0.9);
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
            Cel.piece(g, { shape: band, fill: lit(C.belt), line: pen(0.9), seed: 'bt', shade: [[[...b1.map((p) => [p[0], p[1] - 0.009 * S(T3(0, 0.93, 0))[2]]), ...b1.slice().reverse().map((p) => [p[0], p[1] + 4])], lit(C.beltShade)], [shadeOf([R0, R1], () => -0.1, 4), lit(C.beltShade)]] });
            const R2 = sec(0.917, 0.14, 0.108, 0.108, (ph) => 0.004 * Math.cos(ph)), v2 = seen(R2);
            fold(arc(R2, v2.l, v2.r, 16).slice(1, 16), 'wb', 0.9);
            // belt loops: the jeans' cloth over the belt, at the back seam and over each pocket
            for (const px of [-0.105, 0, 0.132]) {
                if (!vis([R0, R1], 0.94, px)) continue;
                const lq = (dx, py, out = 0.004) => xy(S(onBack([sec(0.97, 0.142, 0.11, 0.11), sec(0.91, 0.142, 0.11, 0.11)], py, px + dx, out)), 1);
                Cel.piece(g, { shape: [lq(-0.0065, 0.963), lq(0.0065, 0.963), lq(0.0065, 0.918), lq(-0.0065, 0.918)], fill: lit(C.jeans), line: fine(1.05), seed: 'lp' + px, shade: [[[lq(0.002, 0.97), lq(0.012, 0.97), lq(0.012, 0.91), lq(0.002, 0.91)], lit(C.jeansShade)]] });
            }
        }

        // ---------------------------------------------------------------- the head in the round
        // (HAIR_M, LOCKS, FACE_M, EAR above): it turns a little with the shoulders, rolls with
        // the step, and the locks' tips follow the walk late
        const HEAD = (() => {
            const hy = 0.3 * (K.yawC ?? 0) + (o.turn ?? 0), ch = Math.cos(hy), sh = Math.sin(hy), rho = 1.5 * (K.drop ?? 0), cr = Math.cos(rho), sr = Math.sin(rho);
            const rot = (p) => { const x1 = p[0] * ch - p[2] * sh, z1 = p[0] * sh + p[2] * ch; return [x1 * cr - p[1] * sr, x1 * sr + p[1] * cr, z1]; };
            const at = (p) => add(K.head, rot(p)), sp = (p, k) => xy(S(at(p)), k);
            const lagX = (K.lagX ?? 0) * 0.45, lagY = (K.lagY ?? 0) * 0.011;
            const yaw = psiL + hy, lost = Math.abs(Math.atan2(Math.sin(yaw), Math.cos(yaw))) > 0.6;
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
                fillCells(Gf.cells, lit(C.skinShade), (c) => c.lt < 0.1 && c.n[1] < -0.3);          // under the jaw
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
                    Cel.piece(g, { shape, fill: lit(C.skin), line: pen(0.9), seed: 'er' + sd, shade: [[sh, lit(C.skinShade)]] });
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
            return { lost, face, ears, hair };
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
            const y0 = 1.391, a0 = CUP.x, b0 = 0.068, rise = 0.021, th = 0.0095, n = 24, top = [], bot = [], fc = [];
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
        if (!HEAD.lost) HEAD.face();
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
            Cel.piece(g, { shape: neck, fill: lit(C.skin), line: false, shade: [[nape, lit(C.skinShade)], [[...sideSh, ...sideRim.reverse()], lit(C.skinShade)]] });
            Cel.line(g, Lp.slice(1), { ...pen(), seed: 'nl', taper: [0.3, 0] });
            Cel.line(g, Rp.slice(1), { ...pen(), seed: 'nr', taper: [0.3, 0] });
        }

        // ---------------------------------------------------------------- 5 · the T-shirt
        const vT = TEE.map(seen), vLip = seen(LIP), vCol = seen(NECKLINE);
        const colA = arc(NECKLINE, vCol.l, vCol.r, 14), lipA = arc(LIP, vLip.l, vLip.r, 28);
        const torso = [...colA.map((p, i) => xy(p, i === 0 || i === 14)), ...TEE.map((R, i) => SX(onSec(R, vT[i].r))), ...lipA.slice().reverse().map((p, i, r) => xy(p, i === 0 || i === r.length - 1)), ...TEE.map((R, i) => SX(onSec(R, vT[i].l))).reverse()];
        // its shade: where it turns from the light (wider under the arms and where it blouses,
        // narrow at the small of the back); the underside of the blousing; under each sleeve
        const raise = (A) => clamp((A.E[2] - A.J[2]) / U, -1, 1);           // > 0: the arm forward
        const kTee = tableK([[1.4, -0.2], [1.36, -0.12], [1.31, -0.03], [1.26, 0.04 + 0.1 * Math.max(0, raise(arms[shadeSide === 'r' ? 1 : 0]))], [1.2, 0.08], [1.14, 0.02], [1.07, -0.08], [1.0, -0.02], [0.96, 0.1]]);
        const shadeT = shadeOf(TEE, kTee);
        const sLip = lipA.map((p) => [p[0], p[1] - 0.009 * S(T3(0, 0.96, 0))[2]]).concat(lipA.slice().reverse().map((p) => [p[0], p[1] + 6]));
        // under each sleeve, the shadow it throws on the body's side
        const armpit = (A) => { const sc = S(A.J)[2]; return sleeveHull(A).pts.map((p) => [p[0] - A.side * 0.01 * sc, p[1] + 0.03 * sc]); };
        const overs = arms.filter((A) => A.over);
        Cel.line(g, torso, { ...heavy, seed: 'to' });
        for (const A of overs) Cel.line(g, sleeveHull(A).pts, { ...heavy, seed: 'sh' + A.i });
        Cel.piece(g, { shape: torso, fill: lit(C.shirt), line: false, shade: [[shadeT, lit(C.shirtShade)], [sLip, lit(C.shirtShade)], ...arms.map((A) => [armpit(A), lit(C.shirtShade)])] });
        // the lip of the blousing is the shirt's own edge, over the belt
        Cel.line(g, lipA, { ...pen(), seed: 'lip' });
        // an arm beyond the body: the body's side is a line over its sleeve, up into the armpit
        for (const A of arms) if (!A.over) { const e = (R, v) => (A.side > 0 ? v.r : v.l); Cel.line(g, [1.3, 1.27, 1.235, 1.19, 1.15].map((y) => { const R = rowOf(TEE, y); return xy(S(onSec(R, e(R, seen(R))))); }), { ...pen(), seed: 'ax' + A.i, taper: [0.25, 0] }); }
        // its folds: an arm swung forward pulls the cloth from its armpit across the back
        // towards the other hip; one swung back bunches it at the armpit; the gathers that rise
        // from the belt where it is tucked; the hollow of the spine above the belt
        for (const A of arms) {
            const sd = A.side * (shadeSide ? 1 : 1), r = raise(A), s2 = (A.i ? 1 : -1);
            if (r > 0.12) {
                const k = clamp((r - 0.12) / 0.5);
                foldOn(TEE, [[1.24, s2 * 0.15], [1.24 - 0.04 * k, s2 * (0.15 - 0.04 * k)], [1.24 - 0.075 * k, s2 * (0.15 - 0.08 * k)], [1.24 - 0.11 * k, s2 * (0.15 - 0.115 * k)]], 'fa' + A.i, 1.05);
                if (k > 0.4) foldOn(TEE, [[1.195, s2 * 0.148], [1.16, s2 * 0.115], [1.125, s2 * 0.085]], 'fb' + A.i, 0.95);
            } else if (r < -0.08) {
                foldOn(TEE, [[1.25, s2 * 0.152], [1.232, s2 * 0.135], [1.226, s2 * 0.118]], 'fk' + A.i, 0.9);
                foldOn(TEE, [[1.21, s2 * 0.15], [1.198, s2 * 0.132]], 'fl' + A.i, 0.85);
            } else foldOn(TEE, [[1.225, s2 * 0.148], [1.18, s2 * 0.13], [1.13, s2 * 0.124]], 'fc' + A.i, 0.95);
            void sd;
        }
        for (const [px, h, dx] of [[-0.11, 0.035, -0.006], [-0.058, 0.05, 0.004], [0.012, 0.028, 0.0], [0.07, 0.045, 0.006], [0.118, 0.03, 0.004]]) foldOn(TEE, [[0.968, px], [0.968 + h * 0.6, px + dx * 0.5], [0.968 + h, px + dx]], 'fg' + px, 0.9);
        foldOn(TEE, [[1.085, 0.004], [1.05, 0.0], [1.015, -0.003]], 'fs', 0.85);

        // ---------------------------------------------------------------- 6 · the bag in front, the walkman, the near arms
        if (o.bag && !bagBehind) bag();
        Mob.draw(g, TW.cam, 'riku', 0, TW.d, L, { ...q, psi: psiL, only: ['walkman'] });
        for (const A of overs) armWhole(A, false, torso);

        // ---------------------------------------------------------------- 7 · the collar, the band, the head
        {
            const R0 = NECKLINE, R1 = sec(1.397, 0.069, 0.064, 0.064, (ph) => { const c = Math.cos(ph); return c > 0 ? 0.012 * c : 0.03 * c; });
            const v0 = seen(R0), v1 = seen(R1), r0 = arc(R0, v0.l, v0.r, 16), r1 = arc(R1, v1.l, v1.r, 16);
            const band = [...r0.map((p, i) => xy(p, i === 0 || i === 16)), ...r1.slice().reverse().map((p, i) => xy(p, i === 0 || i === 16))];
            const sh = shadeSide === 'r' ? [...r0.slice(11), ...r1.slice(11).reverse()] : [...r0.slice(0, 6), ...r1.slice(0, 6).reverse()];
            Cel.piece(g, { shape: band, fill: lit(C.rib), line: pen(0.9), seed: 'cr', shade: [[sh, lit(C.ribShade)]] });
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
