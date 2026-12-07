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
    };
    C.sleeveIn = P.mix(C.shirtShade, P.C(Cel.INK), 0.35);           // the inside of a sleeve

    // ------------------------------------------------------------------ the body's frame
    // Standing heights of the build (Mob.BUILD.riku) the drawing is authored on: the pelvis'
    // joints, the shoulders' joints.
    const PEL_Y = 0.906, SHO_Y = 1.326, HIP_J = 0.078, SHO_J = 0.134;

    function draw(g, cam, x, z, L, o = {}) {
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

    return { draw };
})();
