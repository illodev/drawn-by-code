// i-ran · Riku and Akane together at the arcade in the solo (sets/night.js): the crane game
// (bars 119–121) and the photo booth (bars 121–123). Loaded after cast/rikufig.js and
// cast/akanefig.js; it adds to their globals:
//   AkaneFig.pressed(g, c, t, { at, laugh, phones, light })   her face pressed to the glass
//   RikuFig.joystick(g, c, t, { at, light })                  his hand on the joystick (and him)
//   AkaneFig.booth(g, cam, x, z, L, { pose, t, phones, camera, seat })
//   RikuFig.booth(g, cam, x, z, L, { pose, t, camera, seat })
// Needs Cel, CelPaint, Song, Hand3, Akane, Riku, Mob, AkaneFig, RikuFig (Night for the light).
//
// THE FACES are the approved close-ups (cast/akane.js, cast/riku.js) drawn as they are, at the
// scale the shot's camera gives a head at their place (a unit of the drawings is a millimetre).
// What these shots need of them that the drawings do not have is done here by intercepting the
// drawings' own pieces as they are drawn (keyed by their seeds; see `intercept`), never by
// redrawing them: an arm that is raised (its hanging drawing left out, the sleeve kept), the
// brows knit or raised, a laughing or pouting mouth, his headphones off him, and on her the
// headphones over her ears (drawn here in her drawing's units, between her hair and her clip).
//
// THE HANDS (hands skill). Every raised arm is cast/hand3.js's arm in the set's own metres, from
// a shoulder put where the drawing's shoulder is (on the camera's ray through it, at its depth
// in the set), seen from the shot's own camera, and drawn over the close-up clipped out of the
// drawing's sleeve, so the arm comes out from under the sleeve's hem.
//   The booth (pose 1, the peace signs). The booth's camera is level, straight in front of the
//   bench at the eyes' height. Riku sits on the left half facing a little to our right (towards
//   her), Akane on the right half facing a little to our left: each raises the near arm (the arm
//   on the outer side of the picture: his right, her left) and holds a V beside the cheek, the
//   palm to the camera, the fingers up and a little out, the elbow down in front of the chest
//   and out (the frame's bottom crosses the forearm just above it). Handedness (Hand3: a right
//   hand's thumb at u × w, a left one's at w × u; x right, y up, z into the picture): u up,
//   w +z (the back of the hand away from us): his right hand's thumb at u × w = +x, towards his
//   face (he is on the left: his hand is outside his face, on our left); her left hand's thumb
//   at w × u = −x, towards her face (she is on the right). The ring and little fingers fold into
//   the palm, the thumb across them; from in front we see the palm, the two fingers' pads, the
//   folded fingers' nails and the thumb lying over them. References (kept out of the repo): a boy
//   holding a V with his right hand beside his face, palm out (Pexels 10184009, «close-up shot
//   of a boy in orange long sleeve making a peace sign»); a girl holding a V with her left hand
//   beside her face, palm out (Pexels 11353073, «smiling girl showing victory sign»).
//   The crane game. The camera is inside the case, among the prizes at its back right, looking
//   out through the front glass and a little up at her face. She leans over the control panel
//   with her face and both palms on the glass: her palms flat on it either side of her head, the
//   fingers up and a little spread, the elbows down and out, the forearms coming up to the glass
//   from below. From inside we see her palms (pressed flat, the fingers' pads), the thumbs
//   towards her face. Handedness: u up, w −z (the back of the hand towards her): her right hand
//   (on +x, our left from inside) has its thumb at u × w = −x, towards her face; her left (on
//   −x) at w × u = +x, towards her face. References: a person's right palm flat on a wet window
//   seen through the glass (Burst, «person holds their hand up to wet glass»); a woman behind
//   fogged glass with both palms up either side of her head (Pexels 3646809, «woman behind
//   glass»). His hand: the right hand, palm over the joystick's ball: the palm on its top, the
//   fingers draped down over its far side (the side towards the cabinet), the thumb along its
//   side. Seen from the cabinet, in front of him and a little above: the backs of the fingers
//   coming over the ball towards us, the knuckles' row on its top, the back of the hand rising
//   to the wrist, the forearm going away and up to his elbow beside him. Handedness: u +z and
//   down (the fingers), w up (the back of the hand): the thumb at u × w = −x, on the ball's
//   side towards his body (our right from inside). References of the grip, seen from the
//   player (Wikimedia Commons «Broomstick Grip», «Open-Hand Grip»): none of this view was found,
//   so the hand is Hand3's body seen from the shot's camera (hands skill, step 4b).
(() => {
    if (typeof AkaneFig === 'undefined' || typeof RikuFig === 'undefined' || typeof Akane === 'undefined' || typeof Riku === 'undefined' || typeof Hand3 === 'undefined') return;
    const P = CelPaint;
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const twos = (t, t0) => (typeof Song !== 'undefined' && Song.twos ? Song.twos(t, t0) : Cel.twos(t));
    const hex2 = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
    const G = (name) => { try { return eval(`typeof ${name} !== 'undefined' ? ${name} : null`); } catch (e) { return null; } };

    // ------------------------------------------------------------------ helpers
    // The set's light on a figure (Night.light: { mul, add }) as a change of a palette: every paint
    // multiplied and lifted; fn runs with the palette changed and it is put back after.
    const lightHex = (hex, Lt) => (typeof hex === 'string' && hex[0] === '#' ? hex2(P.C(hex).map((v, i) => v * Lt.mul[i] + Lt.add[i])) : hex);
    function lit(pals, Lt, fn) {
        if (!Lt || !Lt.mul) return fn();
        const keep = pals.map((C) => ({ ...C }));
        try { for (const C of pals) for (const k of Object.keys(C)) C[k] = lightHex(C[k], Lt); return fn(); } finally { pals.forEach((C, i) => Object.assign(C, keep[i])); }
    }
    // A figure's light function (col, k) → colour, from a set's { mul, add } (k: + lit, − in shade)
    const figLight = (Lt) => (col, k = 0) => { const c = P.C(col); return Lt && Lt.mul ? c.map((v, i) => clamp(v * Lt.mul[i] * (1 + 0.12 * k) + Lt.add[i], 0, 255)) : c; };
    const nightLight = (view, x, y, z, t) => { const N = G('Night'); return N && N.light ? N.light(view, x, y, z, t) : null; };

    // Intercept the kit's calls while fn draws: rule(kind, seed, g, args, keep) returns false (the
    // call is dropped), a replacement for its last argument(s), or nothing (drawn as it is). The
    // kit's own functions call each other directly, so only the drawing's calls come through here.
    function intercept(rule, fn) {
        const keep = { piece: Cel.piece, line: Cel.line, fill: Cel.fill, within: Cel.within, eye: Cel.eye };
        Cel.piece = (g, o) => { const r = rule('piece', o && o.seed, g, o, keep); if (r === false) return; return keep.piece(g, r ?? o); };
        Cel.line = (g, pts, o = {}) => { const r = rule('line', o.seed, g, { pts, o }, keep); if (r === false) return; return keep.line(g, r ? r.pts : pts, r ? r.o : o); };
        Cel.fill = (g, shape, col) => { const r = rule('fill', null, g, { shape, col }, keep); if (r === false) return; return keep.fill(g, r ? r.shape : shape, r ? r.col : col); };
        Cel.eye = (g, E, st) => { const r = rule('eye', null, g, { E, st }, keep); if (r === false) return; return keep.eye(g, r ? r.E : E, r ? r.st : st); };
        try { return fn(); } finally { Object.assign(Cel, keep); }
    }
    // A shut eye laughing: the lid's line an arch (the genre's «^»), its corners where the shut
    // lid's are and its middle raised by h of the eye's width; one flick at the outer corner,
    // down and out along the arch
    function arched(E, h = 0.3) {
        const P = E.shut, a = P[0], b = P[P.length - 1], W = Math.abs(b[0] - a[0]), dir = Math.sign(b[0] - a[0]);
        const shut = P.map((p, i) => { const u = i / (P.length - 1); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - W * h * Math.sin(Math.PI * u) + 1.5, ...p.slice(2)]; });
        const e = shut[shut.length - 1];
        // (the arch is the lash's line: as heavy as the open eye's, his drawn lighter than hers)
        return { ...E, shut, lashW: Math.max(E.lashW ?? 0, 4.4), shutLashes: [[[e[0] - dir * 1.5, e[1] - 1.5], [e[0] + dir * 4.5, e[1] + 4]]] };
    }
    // a closed shape pushed out by d (its own units), as a dense polyline
    function grow(spec, d) {
        const Q = Cel.path(spec, true), n = Q.length;
        let A = 0;
        for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
        const sg = A > 0 ? 1 : -1;
        return Q.map((p, i) => { const a = Q[(i + n - 1) % n], b = Q[(i + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [p[0] + (sg * ty * d) / l, p[1] - (sg * tx * d) / l]; });
    }
    // clip g to everything but the recorded shapes (each [shape, transform], grown by d of its units)
    function clipOut(g, rec, d = 1.6) {
        const M0 = g.getTransform();
        g.beginPath();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.rect(-10000, -10000, 30000, 30000);
        for (const [shape, M] of rec) {
            g.setTransform(M);
            const Q = grow(shape, d);
            g.moveTo(Q[0][0], Q[0][1]);
            for (let i = 1; i < Q.length; i++) g.lineTo(Q[i][0], Q[i][1]);
            g.closePath();
        }
        g.setTransform(M0);
        g.clip('evenodd');
    }
    // A CelPaint camera's ray through a point of the frame, met at the plane z = zw of the world
    // (or at depth d along the camera's axis)
    function unproject(c, X, Y, o) {
        const dir = add(add(c.fwd, mul(c.right, (X - c.cx) / c.F)), mul(c.up, -(Y - c.cy) / c.F));
        const k = o.z !== undefined ? (o.z - c.eye[2]) / dir[2] : o.d;
        return add(c.eye, mul(dir, k));
    }
    const camOfC = (c) => ({ eye: c.eye, right: c.right, up: c.up, fwd: c.fwd, F: c.F, cx: c.cx, cy: c.cy });

    // ------------------------------------------------------------------ the expressions
    // Brows: inner ends dropped (knit > 0: a frown) or raised (knit < 0: surprise), all of a brow
    // lifted by lift. pts of one brow; inner: the x of its inner end, outer: of its outer end.
    function browed(pts, inner, outer, e) {
        const toNose = Math.sign(outer - inner) * -1;
        return pts.map((p) => {
            const u = clamp((p[0] - outer) / (inner - outer));
            return [p[0] + toNose * 1.6 * Math.max(0, e.knit ?? 0) * u, p[1] - (e.lift ?? 0) + (e.knit ?? 0) * u - 0.35 * Math.max(0, e.knit ?? 0) * (1 - u), p[2]];
        });
    }

    // ------------------------------------------------------------------ Akane's close-up
    const AC = Akane.C, RC = Riku.C;
    // her drawing's places (cast/akane.js units: the origin at the near eye's inner corner, she
    // faces screen-left): the neck's middle, the mouth, the shoulder joints (under the sleeves'
    // caps, the hanging arms' axes: body units through BODY = { x 6.25, y −87.2, s 1.075 })
    const AK = { neck: 16, mouth: [-17, 55.5], sho: { near: [137, 141], far: [-90.5, 141] }, eye: [24.5, 0] };
    // Her mouths (units): a laugh, open (the tongue low in it); a pout (the line arched, its
    // corners down); a grin (closed, the corners up)
    const AMOUTH = {
        laugh: { shape: [[-27.5, 51.5, 1], [-17, 54], [-6.5, 50.5, 1], [-8.5, 58.5], [-13, 64], [-18, 65.5], [-23.5, 61.5]], tongue: [[-22, 62, 1], [-17.5, 59.5], [-12.5, 61, 1], [-14, 65.5], [-18.5, 66]], teeth: [[-26.5, 52, 1], [-17, 54.4], [-7.5, 51, 1], [-8.5, 53.2], [-17, 56.2], [-25.6, 54]] },
        pout: [[-22.6, 56.6], [-17.2, 54.2], [-11.6, 55.8]],
        grin: [[-25.5, 51.6], [-21, 55.4], [-16, 56.4], [-11, 55.2], [-7.6, 51.4]],
        o: [[-20.6, 53.8, 1], [-17, 52.6], [-13.2, 53.8, 1], [-13.6, 58.4], [-17, 60.2], [-20.2, 58.4]],
    };
    /**
     * Akane.close at (X, Y, s) as authored, with o: arms ['near', 'far'] (the hanging arms left
     * out: a raised one is drawn after, clipped out of the sleeve), brow { knit, lift }, mouth
     * ('laugh' | 'pout' | 'grin' | 'o'), laughEyes (shut eyes as arches), phones (the headphones on
     * her head), mirror (facing right).
     * Returns the sleeves drawn ({ near, far }: [shape, transform] each) to clip a raised arm by.
     */
    function akaneDraw(g, X, Y, s, st, o = {}) {
        const rec = { near: [], far: [] }, arms = o.arms ?? [], m = o.mouth;
        const rule = (kind, seed, gg, a, keep) => {
            if (kind === 'piece') {
                if (seed === 'an' && arms.includes('near')) return false;
                if (seed === 'af' && arms.includes('far')) return false;
                if (seed === 'sn' || seed === 'cn') rec.near.push([a.shape, gg.getTransform()]);
                if (seed === 'sf' || seed === 'cf') rec.far.push([a.shape, gg.getTransform()]);
                // (the near ear is under the cup)
                if (o.phones && seed === 'er') return false;
                // the headphones go on before the clip: over her hair, under the clip
                if (o.phones && seed === 'cp') akanePhones(gg, keep);
                if (seed === 'mo' && m === 'laugh') return mouthLaugh(gg, keep);
            } else if (kind === 'eye') {
                if (o.laughEyes) return { E: arched(a.E), st: a.st };
            } else if (kind === 'line') {
                if (o.phones && (seed === 'er1' || seed === 'er2')) return false;
                if (seed === 'bw' && o.brow) {
                    const near = a.pts[0][0] > -17;
                    return { pts: near ? browed(a.pts, 3, 47, o.brow) : browed(a.pts, -36, -64, o.brow), o: a.o };
                }
                if (seed === 'mo' && m) {
                    if (m === 'laugh') return mouthLaugh(gg, keep);
                    if (m === 'o') { keep.piece(gg, { shape: AMOUTH.o, fill: AC.mouth, seed: 'mo', line: { w: Cel.FINE }, shade: [[[[-20, 57, 1], [-17, 55.6], [-14, 57, 1], [-14.4, 59.6], [-17, 60.6], [-19.6, 59.6]], '#d98580']] }); return false; }
                    if (AMOUTH[m]) return { pts: AMOUTH[m], o: a.o };
                }
                if (seed === 'lp' && (m === 'laugh' || m === 'o')) return false;
            }
        };
        const mouthLaugh = (gg, keep) => {
            const M = AMOUTH.laugh;
            keep.piece(gg, { shape: M.shape, fill: AC.mouth, seed: 'mo', line: { w: Cel.FINE }, shade: [[M.tongue, '#e08a84'], [M.teeth, AC.white]] });
            return false;
        };
        g.save();
        g.translate(X, Y);
        if (o.mirror) g.scale(-1, 1);
        intercept(rule, () => Akane.close(g, 0, 0, s, st));
        g.restore();
        return rec;
    }

    // ---- the headphones on her head (his: cast/riku.js's paints and make), in her drawing's units.
    // THE VIEW: her head is turned 35° to our left, so the near cup (on her left ear) is seen
    // from in front of it and outside: its outer shell's back is an upright ellipse (a disc 5 cm
    // across, its face turned 55° from us: 0.57 as wide as tall), and between it and her head the
    // cup's depth (2.5 cm, 20 units on the screen) shows on the front side: the orange foam
    // against her ear, then the shell's grey rim. The foam stays behind her cheek's line (her ear
    // is drawn at the cheek: the cup sits behind it, the cheek is never under a pad). The band
    // rises from the yoke on the cup's top, a little back of upright, over her hair (its upper
    // edge on the hair's contour) to the crown, where it goes over the top and out of sight; the
    // far cup is behind her head. The lead from the cup's foot runs down behind the lock on her
    // shoulder and down her front out of the frame (the walkman is at her waist).
    const AP = {
        foam: { c: [86.5, 17], rx: 12.5, ry: 24 }, rim: { c: [93.5, 17], rx: 12.8, ry: 24.6 }, shell: { c: [104.5, 17], rx: 13.6, ry: 25.2 },
        band: [[102, -9], [106.5, -38], [104.5, -72], [93, -104], [72, -128], [44, -144], [14, -151.5], [-8, -152.5]],
        lead: [[102, 41], [106, 70], [108.5, 112], [104, 160], [94, 214], [86, 268], [80, 330], [76, 420], [74, 520]],
    };
    const arcOf = (E, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [E.c[0] + E.rx * Math.cos(a), E.c[1] + E.ry * Math.sin(a)]; });
    function akanePhones(g, keep) {
        const L = (n) => RC[n];
        // the band: a steel strip, its lower side in the steel's shade, a light along its top
        const Q = Cel.path(AP.band), W = 4.6;
        const off = (k) => Q.map((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1; return [p[0] - (ty / tl) * W * k, p[1] + (tx / tl) * W * k]; });
        const A = off(0.5), B = off(-0.5), shape = [...A.map((p, i) => [p[0], p[1], i === 0 || i === A.length - 1 ? 1 : 0]), ...B.reverse().map((p, i, r) => [p[0], p[1], i === 0 || i === r.length - 1 ? 1 : 0])];
        const inner = off(-0.05), lo = off(-0.5);
        keep.piece(g, { shape, fill: L('band'), shade: [[[...lo.map((p, i) => [p[0], p[1], i === 0 || i === lo.length - 1 ? 1 : 0]), ...inner.reverse().map((p, i, r) => [p[0], p[1], i === 0 || i === r.length - 1 ? 1 : 0])], L('bandShade')]], seed: 'apb', line: { w: Cel.FINE } });
        keep.line(g, off(0.22).filter((_, i) => i % 3 === 0), { w: Cel.FINE * 0.8, color: '#ffffff', seed: 'apbl', taper: [0.3, 0.4], tip: 0.1, press: 0 });
        // the slider's notches by the yoke
        for (let i = 0; i < 4; i++) { const q = Cel.along(Q, 0.05 + i * 0.03); keep.line(g, [[q[0] - q[3] * 2.1, q[1] + q[2] * 2.1], [q[0], q[1]], [q[0] + q[3] * 2.1, q[1] - q[2] * 2.1]], { w: Cel.FINE * 0.75, seed: 'apn' + i, taper: [0.2, 0.3], tip: 0.4 }); }
        // the lead from the cup's foot (under the cup)
        keep.line(g, AP.lead, { wLocal: 1.8, color: L('shell'), press: 0, taper: [0, 0], tip: 1, seed: 'apl' });
        // the cup: the foam's crescent on its front side, the shell's rim, the shell's back
        const F = AP.foam, R = AP.rim, S = AP.shell, up = -Math.PI / 2, dn = Math.PI / 2;
        const cres = (E0, E1) => { const a = arcOf(E0, up, Math.PI * 1.5, 16).reverse(), b = arcOf(E1, up, Math.PI * 1.5, 16); return [...a.map((p, i) => [p[0], p[1], i === 0 || i === a.length - 1 ? 1 : 0]), ...b.map((p, i) => [p[0], p[1], i === 0 || i === b.length - 1 ? 1 : 0])]; };
        keep.piece(g, { shape: cres(R, S), fill: L('shell'), seed: 'apr', line: { w: Cel.FINE } });
        keep.piece(g, {
            shape: cres(F, R), fill: L('foam'), seed: 'apf', line: { w: Cel.FINE },
            shade: [[[...arcOf(F, Math.PI * 0.62, Math.PI * 1.0, 8), ...arcOf(R, Math.PI * 1.0, Math.PI * 0.55, 8)], L('foamShade')]],
        });
        keep.piece(g, {
            shape: arcOf(S, 0, Math.PI * 2, 28).slice(0, -1), fill: L('shell'), seed: 'aps', line: { w: Cel.FINE },
            shade: [[[...arcOf({ c: S.c, rx: S.rx * 0.9, ry: S.ry * 0.92 }, Math.PI * 1.08, Math.PI * 1.62, 10), ...arcOf({ c: [S.c[0] + 1.2, S.c[1] + 1.6], rx: S.rx * 0.74, ry: S.ry * 0.8 }, Math.PI * 1.6, Math.PI * 1.1, 10)], L('shellLight')]],
        });
        // a maker's dot of colour on the shell, the yoke on the cup's top, the strain relief at its foot
        keep.piece(g, { shape: Cel.ellipse(S.c[0] + 1, S.c[1] - 2, 2.6, 4.2, 0, 10), fill: L('foam'), seed: 'apd', line: { w: Cel.FINE * 0.8 } });
        keep.piece(g, { shape: [[97, -13, 1], [104, -13.5, 1], [105.5, -5], [103.5, -1, 1], [97.5, -1.5]], fill: L('shell'), shade: [[[[97, -13], [99.5, -13.2], [99.5, -1.4], [97.5, -1.5]], L('shellLight')]], seed: 'apy', line: { w: Cel.FINE } });
        keep.piece(g, { shape: [[99.5, 40.5, 1], [104.5, 40.5, 1], [103.6, 47.5], [100.6, 47.5]], fill: L('shell'), seed: 'apsr', line: { w: Cel.FINE } });
    }

    // ------------------------------------------------------------------ Riku's close-up
    // his drawing's places (cast/riku.js units: the origin at the near eye's inner corner, he faces
    // screen-right): the neck's middle, the shoulder joints (cast/riku.js's rig: SHOULDER)
    const RK = { neck: -25, sho: { near: [-160, 152], far: [98, 154] } };
    const RMOUTH = {
        laugh: { shape: [[6.5, 56.5, 1], [17, 59], [28, 54.5, 1], [25.5, 63.5], [18.5, 68.5], [11, 65]], tongue: [[11.5, 65.5, 1], [16.5, 62.6], [22.5, 63.4, 1], [20, 67.5], [15, 68.6]], teeth: [[7.5, 57, 1], [17, 59.4], [27, 55.2, 1], [26, 57.6], [17, 61.6], [8.5, 59.4]] },
        frown: [[8.8, 61.8], [13.4, 59.9], [18.4, 59.5], [25.6, 61.4]],
    };
    // his headphones and the hanging near arm are left out by seed (cast/riku.js: phones(), band(),
    // leads(), the near cup's shadow on his chest; ARM_NEAR)
    const PHONE_SEEDS = new Set(['srn', 'srf', 'pfh', 'pfs', 'pff', 'pnh', 'pns', 'pnf', 'bn', 'bf', 'bnl', 'bfl', 'wn', 'wf', 'wd']);
    const isPhoneSeed = (s) => typeof s === 'string' && (PHONE_SEEDS.has(s) || /^b[nf]n\d$/.test(s));
    /**
     * Riku.close at (X, Y, s) as authored without his headphones (they are on her head), with o:
     * arms ['near'] (the hanging near arm left out: a raised one is drawn after, clipped out of
     * the sleeve), brow { knit, lift }, mouth ('laugh' | 'frown' | his own), laughEyes (shut eyes as
     * arches), mirror (facing left).
     * Returns { near: [[shape, transform]] }: the near sleeve.
     */
    function rikuDraw(g, X, Y, s, st, o = {}) {
        const rec = { near: [] }, arms = o.arms ?? [], m = o.mouth;
        const rule = (kind, seed, gg, a, keep) => {
            if (kind === 'piece') {
                if (isPhoneSeed(seed)) return false;
                if (seed === 'bd' && a.fill === RC.shell) return false;                 // the leads' bead
                if (seed === 'bd' && a.shade) return { ...a, shade: a.shade.filter((sh) => { const p = sh[0][0]; return !(sh[0].length > 10 && Math.abs(p[0] + 67.5) < 3 && Math.abs(p[1] - 142) < 6); }) };
                if (seed === 'an' && arms.includes('near')) return false;
                if (seed === 'mo' && m === 'laugh') return laugh(gg, keep);
            } else if (kind === 'eye') {
                if (o.laughEyes) return { E: arched(a.E), st: a.st };
            } else if (kind === 'line') {
                if (isPhoneSeed(seed)) return false;
                if (seed === 'an1' && arms.includes('near')) return false;
                if (seed === 'bw' && o.brow) {
                    const near = a.pts[0][0] < 16;
                    return { pts: near ? browed(a.pts, 2, -52.5, o.brow) : browed(a.pts, 30, 65, o.brow), o: a.o };
                }
                if (seed === 'mo' && m === 'laugh') return laugh(gg, keep);
                if (seed === 'mo' && m === 'frown') return { pts: RMOUTH.frown, o: a.o };
                if (seed === 'ml' && m === 'laugh') return false;
            } else if (kind === 'fill') {
                if (a.col === RC.shellLight) return false;                              // the bead's light
                if (a.col === RC.shirt) rec.near.push([a.shape, gg.getTransform()]);     // the near sleeve
            }
        };
        const laugh = (gg, keep) => {
            const M = RMOUTH.laugh;
            keep.piece(gg, { shape: M.shape, fill: RC.mouth, seed: 'mo', line: { w: Cel.FINE }, shade: [[M.tongue, RC.tongue], [M.teeth, RC.tooth]] });
            return false;
        };
        g.save();
        g.translate(X, Y);
        if (o.mirror) g.scale(-1, 1);
        intercept(rule, () => Riku.close(g, 0, 0, s, st));
        g.restore();
        return rec;
    }

    // ------------------------------------------------------------------ the hands' poses
    // (Hand3: [knuckle, middle, last joint, spread to the thumb's side] per finger, degrees)
    // The V: index and middle straight and apart (about 30° between them), ring and little folded
    // into the palm, the thumb across them, its pad on the ring finger's middle bone (fitted by a
    // search: the pad there, no bone of the thumb into the folded fingers or the palm's pad).
    const V = { index: [2, 4, 2, 14], middle: [2, 4, 2, -14], ring: [82, 100, 54, -4], little: [86, 98, 50, -9], thumb: { out: 22, down: 60, nail: [-0.2, 0.7, -0.7], bend: [60, 18] } };
    // A palm pressed flat on glass: the fingers straight and a little apart, their pads on it, the
    // thumb out at the palm's height (not so far out that it reaches her headphones' cup)
    const PRESS = { index: [2, 3, 1, 8], middle: [2, 3, 1, 1], ring: [3, 4, 2, -6], little: [4, 5, 2, -13], thumb: { out: 38, down: 0, nail: [0, 0.45, 0.89], bend: [4, 6] } };
    // A hand over a ball-top stick's ball, fingertips on it (the «claw»): the palm a few millimetres
    // over its top, the middle and ring fingers bent at their middle joints and coming down over
    // its front to just below its middle, the index and the little finger round its sides, the
    // thumb along the side away from him. Fitted on Hand3's bones (no finger in the ball, the pads
    // on it, 8 mm of pad).
    const BALL = { index: [24, 80, 40, 8], middle: [18, 92, 25, 1], ring: [12, 100, 5, -6], little: [21, 60, 40, -13], thumb: { out: 64, down: 36, nail: [0, 0.9, -0.4], bend: [50, 50] } };
    // the ball's centre in the hand's axes (size 1) for a ball of radius r and a hand of size K
    const BALL_AT = (r, K) => [0.07, 0, -0.012 - (r + 0.006) / K];
    const POSES = { V, PRESS, BALL };
    // the point of the hand that lies on what it presses: the skin under the middle of the palm
    // (Hand3's own axes, metres at size 1)
    const PALM = [0.055, -0.004, -0.014];
    const vOf = (side, u, w) => (side === 'left' ? [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]] : [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]);
    const wristAt = (at, u, w, side, K, p = PALM) => { const v = vOf(side, unit(u), unit(w)); return sub(at, add(add(mul(unit(u), p[0] * K), mul(v, p[1] * K)), mul(unit(w), p[2] * K))); };
    const cross = (a, b) => vOf('right', a, b);
    // the figures' arms (cast/rikuarms.js's for him; hers the same make at her size: her hand is
    // 3 W, 140 units, so 0.78 of Hand3's)
    const ARMS = { riku: { upper: 0.25, fore: 0.215, size: 0.85, skin: () => RC.skin, shade: () => RC.skinShade, nail: '#fbe3dc' }, akane: { upper: 0.23, fore: 0.197, size: 0.78, skin: () => AC.skin, shade: () => AC.skinShade, nail: () => AC.nail } };

    // ------------------------------------------------------------------ the photo booth
    // Each sits on the bench (o.seat its top), chest up in the booth's camera; the drawing is set
    // where the camera sees a head at the mark (its neck's middle over the mark, its eye line at the
    // sitting eye's height), leaning in by the pose. Facing the middle: on the left half of the
    // bench a figure faces right, on the right half left (Riku's drawing faces right and Akane's
    // left, so with Riku on the left and her on the right neither is mirrored).
    // The four poses (one each flash, held till the next; deterministic in the pose alone):
    //   0 she is startled by the flash (eyes wide, brows up, a small «o», drawn back a little); he
    //     grins at the camera, used to it
    //   1 the peace signs: his V beside his cheek, hers copying it on her side (a hand check)
    //   2 his frown, and she trying it on: brows knit, his mouth a flat line turned down, hers a pout
    //   3 the two of them laughing, eyes shut in arches, each leaning in to the other from the hips
    const BOOTH = {
        eye: { akane: 0.71, riku: 0.75 },                       // the eye line over the bench, sitting
        lean: [0.0, 0.05, 0.06, 0.07],                          // towards the camera
        akane: [
            { dy: -0.012, dz: 0.02, st: { open: 1, wide: true, look: [4, -1] }, brow: { knit: -5, lift: 6 }, mouth: 'o' },
            { st: { open: 1, look: [4.5, 0] }, brow: { lift: 1 }, mouth: 'grin', arm: 'V' },
            { st: { open: 0.8, look: [5, 1.5] }, brow: { knit: 8, lift: -1.5 }, mouth: 'pout' },
            { lean: 0.05, st: { open: 0 }, brow: { lift: 3 }, mouth: 'laugh', laughEyes: true },
        ],
        riku: [
            { st: { look: [-4, 0], mouth: 'smile' } },
            { st: { look: [-4.5, 0], mouth: 'smile' }, arm: 'V' },
            { st: { look: [-4, 0.5], open: 0.86 }, brow: { knit: 6, lift: -1.5 }, mouth: 'frown' },
            { lean: 0.045, st: { shut: 1 }, mouth: 'laugh', laughEyes: true },
        ],
    };
    // where a figure's drawing goes: the origin (X, Y), its scale, and whether it is mirrored
    function boothPlace(who, c, x, z, o) {
        const pose = clamp(Math.round(o.pose ?? 0), 0, 3), D = BOOTH[who][pose], seat = o.seat ?? 0.45;
        const zf = z - BOOTH.lean[pose] + (D.dz ?? 0), ye = seat + BOOTH.eye[who] + (D.dy ?? 0);
        const q = c.pt([x, ye, zf]), s = c.F / (zf * 1000);
        const mirror = who === 'akane' ? x < 0 : x > 0, dir = mirror ? -1 : 1, neck = who === 'akane' ? AK.neck : RK.neck;
        // (the hips, on the bench at the mark: what a lean turns the drawing about)
        const hip = c.pt([x, seat + 0.08, zf + 0.04]);
        return { pose, D, X: q[0] - dir * neck * s, Y: q[1], s, zf, ye, mirror, dir, seat, hip };
    }
    // a point of a drawing (its units) on the frame, as placed
    const onFrame = (Pl, p) => [Pl.X + Pl.dir * p[0] * Pl.s, Pl.Y + p[1] * Pl.s];
    // The V beside the face, on the drawing's near side (the outer side of the picture). The
    // shoulder is where the drawing's is (on the camera's ray through it, 4 cm behind the face);
    // the hand beside the cheek (hers out past the headphones' cup), the palm to the camera, the
    // fingers up and a little out; the elbow down and forward, in front of the chest under the
    // shoulder: the upper arm goes down from the sleeve, the forearm comes up in front of it.
    // (the hand held a little towards the lens, as one does in a booth: the elbow then comes down
    // to the frame's foot, in front of the chest)
    const VAT = { riku: { out: 0.13, dy: -0.035, dz: -0.1 }, akane: { out: 0.15, dy: -0.03, dz: -0.1 } };
    function boothV(who, Pl, c, side) {
        const A = ARMS[who], K = A.size, sho2 = onFrame(Pl, (who === 'akane' ? AK : RK).sho.near), at = VAT[who];
        const shoulder = unproject(c, sho2[0], sho2[1], { z: Pl.zf + 0.04 });
        // out: the way from the face to the hand on the screen (towards the picture's edge)
        const out = who === 'akane' ? Pl.dir : -Pl.dir;
        const face = unproject(c, ...onFrame(Pl, [who === 'akane' ? -17 : 17, 20]), { z: Pl.zf });
        const u = unit([out * 0.22, 1, -0.08]), w = unit([out * 0.1, 0.06, 1]);
        const palm = add(face, [out * at.out, at.dy, at.dz]);
        const wrist = wristAt(palm, u, w, side, K, [0.05, -0.002, -0.014]);
        return Hand3.place({ shoulder, wrist, u, w, pose: V, side, upper: A.upper, fore: A.fore, size: K, swivel: [-out * 0.4, -1, -0.9] });
    }
    // clip g to what is under the recorded shapes (each [shape, transform]): below their lowest
    // edge at every x across them, and beyond them below their end's
    function underHem(g, rec) {
        const P = [];
        for (const [shape, M] of rec) for (const q of Cel.path(shape, true)) P.push([M.a * q[0] + M.c * q[1] + M.e, M.b * q[0] + M.d * q[1] + M.f]);
        if (P.length < 3) return;
        const x0 = Math.min(...P.map((q) => q[0])), x1 = Math.max(...P.map((q) => q[0])), n = 24, low = [];
        for (let i = 0; i <= n; i++) {
            const xa = x0 + ((x1 - x0) * (i - 0.5)) / n, xb = x0 + ((x1 - x0) * (i + 0.5)) / n, ys = P.filter((q) => q[0] >= xa && q[0] <= xb).map((q) => q[1]);
            low.push([x0 + ((x1 - x0) * i) / n, ys.length ? Math.max(...ys) : null]);
        }
        for (let i = 0; i <= n; i++) if (low[i][1] == null) low[i][1] = low[i - 1]?.[1] ?? low.find((q) => q[1] != null)[1];
        const M0 = g.getTransform();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.beginPath();
        g.moveTo(-1e4, low[0][1]);
        for (const q of low) g.lineTo(q[0], q[1]);
        g.lineTo(1e5, low[n][1]);
        g.lineTo(1e5, 1e5);
        g.lineTo(-1e4, 1e5);
        g.closePath();
        g.setTransform(M0);
        g.clip();
    }
    // a closed polyline pushed out by d (px), turned to go round the same way as all the others
    function offsetPoly(Q, d) {
        const n = Q.length;
        let A = 0;
        for (let i = 0; i < n; i++) { const a = Q[i], b = Q[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
        const P = A > 0 ? Q : [...Q].reverse();
        return P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [p[0] + (ty * d) / l, p[1] - (tx * d) / l]; });
    }
    /**
     * A Hand3 arm on the close-up. rec: the sleeve's shapes ([shape, transform]) it comes out of.
     * o.split: the forearm comes up in front of the sleeve (a bent arm whose elbow is out in front):
     * the arm is drawn once clipped out of the sleeve (the upper arm under it), then again over it
     * inside the forearm's and the hand's own outline only.
     */
    function drawArm(g, arm, c, who, rec, o = {}) {
        const A = ARMS[who], H = Hand3.view(c);
        const opts = {
            fill: A.skin(), shade: A.shade(), nail: typeof A.nail === 'function' ? A.nail() : A.nail, seed: o.seed ?? 'pn' + who,
            light: H.dir(o.light ?? [-0.3, 0.55, -0.78]), shadeAt: o.shadeAt ?? 0.22, behind: o.behind,
        };
        const whole = H.arm({ ...arm, bare: o.bare ?? 0.14 });
        g.save();
        // (split: the upper arm shows only under the sleeve's hem, never beside the sleeve over the chest)
        if (o.split && rec && rec.length) underHem(g, rec);
        if (rec && rec.length) clipOut(g, rec);
        Hand3.draw(g, whole, H.cam, opts);
        g.restore();
        if (o.split && rec && rec.length) {
            const fore = Hand3.drawing(H.arm({ ...arm, bare: 0 }), H.cam, opts);
            g.save();
            g.beginPath();
            for (const Q of fore.skin) { if (Q.length < 3) continue; const R = offsetPoly(Q, Cel.LINE * 0.75); g.moveTo(R[0][0], R[0][1]); for (let i = 1; i < R.length; i++) g.lineTo(R[i][0], R[i][1]); g.closePath(); }
            g.clip('nonzero');
            Hand3.draw(g, whole, H.cam, opts);
            g.restore();
        }
    }
    // the lean of the laugh: the drawing turned about the hips by D.lean (rad) towards the other
    const leanIn = (g, Pl, a) => { if (!a) return; g.translate(Pl.hip[0], Pl.hip[1]); g.rotate(a); g.translate(-Pl.hip[0], -Pl.hip[1]); };

    AkaneFig.booth = function (g, cam, x, z, L, o = {}) {
        const c = o.camera ?? G('Night')?.cam('booth');
        if (!c) return;
        const Pl = boothPlace('akane', c, x, z, o), D = Pl.D, Lt = nightLight('booth', x, Pl.ye, Pl.zf, o.t ?? 0);
        const side = Pl.mirror ? 'right' : 'left';
        lit([AC, RC], Lt, () => {
            g.save();
            // (she faces the way her drawing does: towards him is −dir on the screen)
            leanIn(g, Pl, -(D.lean ?? 0) * Pl.dir);
            const rec = akaneDraw(g, Pl.X, Pl.Y, Pl.s, { lightT: o.t, ...D.st }, { mirror: Pl.mirror, brow: D.brow, mouth: D.mouth, laughEyes: D.laughEyes, phones: o.phones ?? 1, arms: D.arm ? ['near'] : [] });
            if (D.arm === 'V') drawArm(g, boothV('akane', Pl, c, side), c, 'akane', rec.near, { light: [-0.2, 0.45, -0.87], bare: ARMS.akane.upper - 0.03, split: true });
            g.restore();
        });
    };
    RikuFig.booth = function (g, cam, x, z, L, o = {}) {
        const c = o.camera ?? G('Night')?.cam('booth');
        if (!c) return;
        const Pl = boothPlace('riku', c, x, z, o), D = Pl.D, Lt = nightLight('booth', x, Pl.ye, Pl.zf, o.t ?? 0);
        const side = Pl.mirror ? 'left' : 'right';
        lit([RC], Lt, () => {
            g.save();
            leanIn(g, Pl, (D.lean ?? 0) * Pl.dir);
            const rec = rikuDraw(g, Pl.X, Pl.Y, Pl.s, { lightT: o.t, ...D.st }, { mirror: Pl.mirror, brow: D.brow, mouth: D.mouth, laughEyes: D.laughEyes, arms: D.arm ? ['near'] : [] });
            if (D.arm === 'V') drawArm(g, boothV('riku', Pl, c, side), c, 'riku', rec.near, { light: [-0.2, 0.45, -0.87], bare: ARMS.riku.upper - 0.03, split: true });
            g.restore();
        });
    };

    // ------------------------------------------------------------------ the crane game
    // Her face on the glass: the drawing set so that her mouth is where the set breathes its fog
    // (Night.CRANE.mouth, kept as far from o.at as the set's mouth is from its face), at the scale
    // of a head at the glass; she watches the claw (her eyes on the gull) and laughs from the drop
    // (o.laugh 0…1, on twos: the eyes go wide as it falls, then shut in the laugh, the mouth open;
    // her head bobs a little with it on alternate drawings).
    //   Her palms flat on the glass either side of her head at her mouth's height, 20 cm out from
    // her face's middle; her shoulders 20 cm back from the glass (she leans in over the panel, her
    // face forward of them), so the elbows come down under the hands to her chest's height, a few
    // centimetres off the glass, and the forearms go up along it to the hands (the reference: a
    // woman with both palms on a fogged pane).
    const CRANE = { hand: { x: 0.21, dy: -0.06, z: -0.007 }, sho: -0.2, swivel: [0.2, -1, -0.4] };
    AkaneFig.pressed = function (g, c, t, o = {}) {
        const N = G('Night'), CR = N?.CRANE;
        if (!CR) return;
        const at = o.at ?? CR.face, mouth = add(at, sub(CR.mouth, CR.face)), s = c.scaleAt(at) / 1000, mq = c.pt(mouth), k = clamp(o.laugh ?? 0);
        const step = Math.floor(twos(t) * 12 + 1e-6), laughing = k > 0.45, bob = laughing ? (step % 2 ? 1.4 : -0.6) : 0;
        const X = mq[0] - AK.mouth[0] * s, Y = mq[1] - AK.mouth[1] * s + bob * s;
        // her eyes on the gull: the way from her near eye to it on the screen, in a few units
        let look = [-2, 4];
        if (N.clawAt) { const gu = N.clawAt(twos(t)).gull, gq = c.pt(gu.p), ex = X + AK.eye[0] * s, ey = Y + AK.eye[1] * s; look = [clamp((gq[0] - ex) / (s * 40), -5, 5), clamp((gq[1] - ey) / (s * 40), -3, 5)]; }
        const st = k < 0.15 ? { open: 1, look } : !laughing ? { open: 1, wide: true, look: [look[0] * 0.6, look[1] * 0.6] } : { open: 0 };
        const ex = k < 0.15 ? {} : !laughing ? { brow: { knit: -4, lift: 4 }, mouth: 'o' } : { brow: { lift: 3 }, mouth: 'laugh', laughEyes: true };
        const Lt = o.light && o.light.mul ? o.light : nightLight('crane', at[0], at[1], at[2] - 0.05, t);
        lit([AC, RC], Lt, () => {
            const rec = akaneDraw(g, X, Y, s, { lightT: t, ...st }, { ...ex, phones: o.phones ?? 1, arms: ['near', 'far'] });
            pressMarks(g, X, Y, s, laughing);
            // her palms on the glass either side of her head (her left, the drawing's near side, on −x)
            const shoNear = onFrame({ X, Y, s, dir: 1 }, AK.sho.near), shoFar = onFrame({ X, Y, s, dir: 1 }, AK.sho.far);
            for (const [sd, sh2, out, recS] of [['left', shoNear, -1, rec.near], ['right', shoFar, 1, rec.far]]) {
                const shoulder = unproject(c, sh2[0], sh2[1], { z: CRANE.sho });
                const u = unit([out * 0.16, 1, 0]), w = [0, 0, -1], palm = [at[0] + out * CRANE.hand.x, at[1] + CRANE.hand.dy + (laughing ? bob * 0.0008 : 0), CRANE.hand.z];
                const arm = Hand3.place({ shoulder, wrist: wristAt(palm, u, w, sd, ARMS.akane.size), u, w, pose: PRESS, side: sd, upper: ARMS.akane.upper, fore: ARMS.akane.fore, size: ARMS.akane.size, swivel: [out * CRANE.swivel[0], CRANE.swivel[1], CRANE.swivel[2]] });
                drawArm(g, arm, c, 'akane', recS, { light: [0, 0.35, 0.94], shadeAt: 0.28, seed: 'pp' + sd, bare: ARMS.akane.upper - 0.03 });
            }
        });
    };
    // where her face meets the glass: the tip of her nose and the near cheek flattened on it, paler
    // (the skin pressed white), with the glass's own edge of contact a fine line
    function pressMarks(g, X, Y, s, laughing) {
        if (laughing) return;
        g.save();
        g.translate(X, Y);
        g.scale(s, s);
        const pale = hex2(P.C(AC.skin).map((v) => v + (255 - v) * 0.45));
        Cel.fill(g, Cel.ellipse(-31.5, 37.5, 5.2, 3.6, -0.2, 12), pale);
        Cel.fill(g, Cel.ellipse(-62, 22, 5.5, 9, 0.1, 12), pale);
        Cel.line(g, [[-36, 35.2], [-32, 34.2], [-27.4, 35.6]], { w: Cel.FINE * 0.7, color: '#ffffff', seed: 'pmn', taper: [0.3, 0.3], tip: 0.3, press: 0 });
        g.restore();
    }

    // His hand on the ball, and him: the figure (cast/rikufig.js) standing at the panel behind her
    // and to her left (to our right from inside), turned a little towards the stick; his right arm
    // is Hand3's, its hand palm-over on the ball. The stick (a chrome shaft from the boot the set
    // paints, the red ball on it) is drawn here: it leans the way he pushes it.
    //   The steering (the claw's run, Night.clawAt): from bar 119 to its «over» the claw travels from
    //   its home over the chute to the gull: he pushes the ball that way (towards −x), on twos; then
    //   lets it come upright for the drop and the rest of the run (the claw goes home by itself).
    const STICK = { len: 0.1, r: 0.0042, ball: 0.02, tilt: 0.33 };
    // where he stands: from the stick, 21 cm to its −x (his right hand at it) and back from the panel
    const RIKU_AT = { dx: -0.21, z: -0.47, psi: 0.32 };
    // the hand's way over the ball: the fingers towards the cabinet and down, the back of the hand
    // up along the stick; the elbow out to his side and down
    const CLAW = { fist: true, u: [-0.15, 0, 1], swivel: [0.7, -0.6, -0.6] };
    function stickTilt(t) {
        const N = G('Night'), R = N?.clawAt ? N.clawAt(twos(t)).R : null;
        if (!R) return [0, 0];
        const T = twos(t), push = smooth(R.start - 0.08, R.start + 0.12, T) * (1 - smooth(R.over - 0.1, R.over + 0.06, T));
        const wob = push * 0.12 * Math.sin((T - R.start) * 9);
        return [-STICK.tilt * push, 0.05 * push + wob * 0.2];
    }
    RikuFig.joystick = function (g, c, t, o = {}) {
        const N = G('Night'), CR = N?.CRANE;
        if (!CR) return;
        // (o.at: the set's mark for him, [the stick's x, the knob's height, the stick's z])
        const base = o.at ? [o.at[0], CR.stick[1], o.at[2]] : [CR.stick[0], CR.stick[1], CR.stick[2]], [ax, az] = stickTilt(t), RX = base[0] + RIKU_AT.dx;
        const dirS = unit([Math.sin(ax), Math.cos(ax) * Math.cos(az), Math.sin(az)]), ballC = add(base, mul(dirS, (o.at ? o.at[1] : CR.knob) - base[1]));
        const Lt = o.light && o.light.mul ? o.light : nightLight('crane', base[0], 1.2, -0.4, t), Lf = figLight(Lt);
        const camF = (x, y, z) => { const p = c.pt([x, y, z]); return [p[0], p[1], c.scaleAt([x, y, z])]; };
        camF.eye = c.eye; camF.fwd = c.fwd;
        // the hand: palm up under the ball (BALL), the fingers towards the cabinet and a little to
        // +x, the back of the hand down along the stick; the shaft goes down between the middle and
        // ring fingers. Handedness: a right hand's thumb at u × w: u +z, w −y gives +x, the thumb on
        // the ball's side away from him.
        const K = ARMS.riku.size * 1.14;
        const FIST = CLAW.fist, GR = Hand3.GRIP, u = FIST ? unit(sub(CLAW.u, mul(dirS, dot(CLAW.u, dirS)))) : unit(CLAW.u), w = FIST ? cross(dirS, u) : unit(sub(dirS, mul(u, dot(dirS, u))));
        const onShaft = sub(ballC, mul(dirS, STICK.ball + 0.036 * K + 0.002));
        let hand = null;
        const grip = (cups, at) => {
            const arms = [null, null];
            arms[1] = hand = { ...Hand3.place({ shoulder: at.shoulder[1], wrist: FIST ? wristAt(onShaft, u, w, 'right', K, [GR.u, 0, GR.w]) : wristAt(ballC, u, w, 'right', K, BALL_AT(STICK.ball, K)), u, w, pose: FIST ? Hand3.POSES.grip : BALL, side: 'right', upper: Mob.BUILD.riku.upper, fore: Mob.BUILD.riku.fore, size: K, swivel: CLAW.swivel }), few: true };
            return arms;
        };
        // (he watches the claw: his eyes on the gull it is after)
        const gull = N.clawAt ? N.clawAt(twos(t)).gull.p : undefined;
        const q = Mob.standFig(RX, RIKU_AT.z, { psi: RIKU_AT.psi, camera: camOfC(c), t, look: o.look ?? gull });
        const left = q.grip;
        // (the stick is nearer than he is and farther than his fist: it is drawn after him, clipped
        // out of the fist's and the forearm's own outline)
        const drawStick = () => {
            const b0 = c.pt(base), b1 = c.pt(ballC), sc = c.scaleAt(ballC);
            Cel.line(g, [b0, [(b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2], b1], { wLocal: Math.max(2, sc * STICK.r * 2), color: P.css(Lf('#c9ccc6')), seed: 'jsh', taper: [0, 0], tip: 1, press: 0 });
            const R = sc * STICK.ball;
            Cel.piece(g, { shape: Cel.ellipse(b1[0], b1[1], R, R, 0, 18), fill: P.css(Lf('#e04848')), seed: 'jbl', line: { w: Cel.FINE }, shade: [[Cel.ellipse(b1[0] + R * 0.35, b1[1] + R * 0.4, R * 0.85, R * 0.8, 0.4, 14), P.css(Lf('#a82c34'))], [Cel.ellipse(b1[0] - R * 0.35, b1[1] - R * 0.42, R * 0.3, R * 0.2, -0.5, 10), P.css(Lf('#ff9a8a'))]] });
        };
        const opts = { ...q, phones: false, walkman: false, camera: camOfC(c), turn: o.turn ?? 0.05, face: o.face ?? q.face, grip: (cups, at) => { const a = grip(cups, at), l = left ? left(cups, at) : [null, null]; return [l[0], a[1]]; } };
        RikuFig.draw(g, camF, RX, RIKU_AT.z, Lf, opts);
        if (!hand) { drawStick(); return; }
        // (drawn on a sheet of its own, the fist's skin cut out of it: the union of the hand's
        // pieces, which overlap)
        const sheet = new OffscreenCanvas(g.canvas.width, g.canvas.height), h = sheet.getContext('2d');
        h.setTransform(g.getTransform());
        const gg = g;
        g = h;
        drawStick();
        g = gg;
        const H = Hand3.view(c), Rd = Hand3.drawing(H.arm(hand), H.cam, {});
        h.globalCompositeOperation = 'destination-out';
        h.fillStyle = '#000';
        for (const Q of Rd.skin) { if (Q.length < 3) continue; const O = offsetPoly(Q, Cel.LINE * 0.6); h.beginPath(); h.moveTo(O[0][0], O[0][1]); for (let i = 1; i < O.length; i++) h.lineTo(O[i][0], O[i][1]); h.closePath(); h.fill(); }
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(sheet, 0, 0);
        g.restore();
    };

    AkaneFig.PAIR = RikuFig.PAIR = { BOOTH, CRANE, STICK, RIKU_AT, POSES, AP, akaneDraw, rikuDraw, boothPlace };
})();
