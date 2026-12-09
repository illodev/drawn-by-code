// i-ran · chorus 1 (bars 73–81, 120.21–133.46 s): he runs from her. Staged in brief.md
// («Chorus 1, staged»): out through the store's doors (the walkman left on the mat), the run
// against speed lines, the road at speed, she picks the walkman up, the run towards us, she is
// at the crossing, she is on the footbridge, and on the band's stop a painted still.
//
// This file is the block: its cuts (on bar lines, from Song.B), its joins, the speed lines and
// the painted still. The places are sets/crossing.js's and sets/road.js's; Riku running is his
// figure's (cast/rikufig.js on the crowd rig's run); Akane hers (cast/akanefig.js). A shot whose
// view is not painted yet is left out (the film shows the leader there); a figure not drawn yet
// stands in as the crowd kit's (Mob), for the lead's stills only.
//
// Needs Cel, CelPaint, CelFilm, Song, Seg/Stage, Crossing, Road, Mob, Akane; RikuFig and AkaneFig
// when they are in; AkaneCel (her traced close-up) for the face in the still's sky.
(() => {
    const B = Song.B, twos = Song.twos, W = 1440, H = 1080;
    const T73 = B(73), T74 = B(74), T75 = B(75), T76 = B(76), T77 = B(77), T78 = B(78), T79 = B(79), T80 = B(80), T81 = B(81);
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const hh = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    const has = (view) => typeof Crossing !== 'undefined' && !!(Crossing.VIEWS ?? {})[view];

    // ------------------------------------------------------------------ where he is
    // Out of the doors on bar 73's downbeat and back up the road (towards +z): a step of RSTRIDE
    // on every beat (the music's drive), about 4.9 m/s; on twos. (The figure's phase: a cycle is
    // two steps.)
    const beat = (B(77) - B(73)) / 16, RSTRIDE = 2.0, RUN = RSTRIDE / beat, RX = -0.6;
    const DOOR = [-8.15, -205.2];
    const NEAR = 1.2;   // metres in front of a camera's eye: nearer than this a figure is out of the shot
    function runAt(t) {
        const tt = twos(t, T73), d = Math.max(0, (tt - T73) * RUN);
        // from the doors out to the road's line in the first 4 m, then straight up it
        const k = clamp(d / 4), x = lerp(DOOR[0], RX, k * k * (3 - 2 * k)), z = DOOR[1] + d;
        return { x, z, d, ph: d / (2 * RSTRIDE), psi: k < 1 ? Math.atan2(RX - DOOR[0], 4) : 0 };
    }
    // Riku running: his figure on the crowd rig's run when it is in, the crowd kit's stand-in until then
    // (from bar 74 on he has neither the headphones nor the walkman: torn off at the doors)
    function runner(g, c, w, L, o = {}) {
        const cam = camOf(c);
        o = { phones: false, walkman: false, ...o };
        if (typeof RikuFig !== 'undefined' && RikuFig.run) return RikuFig.run(g, cam, w.x, w.z, L, { psi: w.psi, ph: w.ph, camera: c, ...o });
        Mob.draw(g, cam, 'riku', w.x, w.z, L, { psi: w.psi, ph: w.ph, stride: 1.4, shade: 1, ...o });
    }
    // Akane where a shot puts her: her figure when it is in, the kit's stand-in until then
    function akane(g, c, x, z, L, o = {}) {
        if (typeof AkaneFig !== 'undefined' && AkaneFig.draw) return AkaneFig.draw(g, camOf(c), x, z, L, o);
        Mob.draw(g, camOf(c), 'girl', x, z, L, { psi: o.psi ?? 0, shade: 1 });
    }
    const crossL = (view, x, z, t) => (col, k) => Crossing.under(view, col, x, z, t, k);

    // ------------------------------------------------------------------ bar 73: out
    // The store's front from outside (bars 55–57's view): the doors were shut behind him; they
    // start to open just before the downbeat and he is through the gap on it, towards us.
    function out(g, t, env) {
        const w = runAt(t), o = { doorAt: T73 - 0.2, riku: [w.x, w.z], walkman: { at: T73 + 2 / 12 } };
        Crossing.back(g, env, 'front', t, o);
        // (he runs past the camera, out of frame; alongside the lens he is not drawn: a body a
        // few centimetres in front of the eye projects as a flat frame of his shirt, then of his jeans)
        const c = Crossing.cam('front'), depth = (w.x - c.eye[0]) * c.fwd[0] + (w.z - c.eye[2]) * c.fwd[2];
        if (depth > NEAR) runner(g, c, { ...w, psi: Math.atan2(-4.4 - DOOR[0], -200.2 - DOOR[1]) }, crossL('front', w.x, w.z, t));
        Crossing.fore(g, env, 'front', t, o);
    }

    // ------------------------------------------------------------------ bar 74: speed lines
    // The 1990s run against nothing: the background is streaks in the night's blues streaming
    // the other way (he runs screen-left, they stream screen-right), drawn new on every drawing,
    // two street lamps smeared into warm lines over his head.
    const STREAK = ['#56619c', '#7480ba', '#9aa3d6', '#c7cbee'];
    function speedLines(g, t) {
        const tt = twos(t, T74), fr = Math.round((tt - T74) * 12);
        const gr = g.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, '#171c45');
        gr.addColorStop(0.5, '#28326a');
        gr.addColorStop(1, '#36427c');
        g.fillStyle = gr;
        g.fillRect(-40, -40, W + 80, H + 80);
        // the lines: each its own height, weight, length and speed; a few new ones every drawing
        for (let i = 0; i < 150; i++) {
            const y = hh(i + 0.11) * H, wt = 1 + 7 * hh(i + 0.37) ** 2.2, len = 260 + 1500 * hh(i + 0.71), v = 2600 + 4200 * hh(i + 0.93);
            const span = W + len + 200, x = ((hh(i + 0.53) * span + (tt - T74) * v) % span) - len - 100 + 18 * (hh(i * 7 + fr) - 0.5);
            const col = CelPaint.C(STREAK[Math.floor(hh(i + 0.29) * 4)]), a = 0.18 + 0.6 * hh(i + 0.83) * (0.7 + 0.3 * hh(i + fr * 3.1));
            const lg = g.createLinearGradient(x, 0, x + len, 0);
            lg.addColorStop(0, CelPaint.css(col, 0));
            lg.addColorStop(0.25, CelPaint.css(col, a));
            lg.addColorStop(0.85, CelPaint.css(col, a * 0.8));
            lg.addColorStop(1, CelPaint.css(col, 0));
            g.fillStyle = lg;
            g.fillRect(x, y - wt / 2, len, wt);
        }
        // the lamps: two warm smears high up, one passing every half beat
        g.save();
        g.globalCompositeOperation = 'screen';
        for (let j = 0; j < 4; j++) {
            const ph = (tt - T74) / (beat * 2) + j * 0.5, x = ((ph % 1) * (W + 1600)) - 1200, y = 70 + 120 * (j % 2);
            const lg = g.createLinearGradient(x, 0, x + 1200, 0);
            lg.addColorStop(0, 'rgba(255,214,150,0)');
            lg.addColorStop(0.7, 'rgba(255,220,160,0.55)');
            lg.addColorStop(0.95, 'rgba(255,240,205,0.9)');
            lg.addColorStop(1, 'rgba(255,240,205,0)');
            g.fillStyle = lg;
            g.fillRect(x, y - 3, 1200, 6);
            CelPaint.glow(g, x + 1100, y, 260, 34, CelPaint.C('#ffcf8a'), 0.32);
        }
        g.restore();
    }
    // a close camera at his side, waist up: the eye 1.6 m to his left at chest height
    let closeCam = null;
    function close(g, t, env) {
        speedLines(g, t);
        if (!closeCam) closeCam = CelPaint.camera({ eye: [-1.6, 1.25, 0], target: [0, 1.15, 0], f: 1500, cx: W / 2 - 60, cy: H / 2 });
        const tt = twos(t, T74), ph = ((tt - T74) * RUN) / (2 * RSTRIDE);
        // lit as he is on the road at that moment (the road's night and its lamps sweeping over him), as in the next shot
        const w = runAt(t), L = typeof Road !== 'undefined' && Road.light ? Road.light(RX, w.z, 1, t) : (col) => CelPaint.C(col);
        // running hard: mouth open, hair in the wind, a bead of sweat flying off his near temple
        // from the shot's third beat (its age in seconds; the figure draws it on twos and drops it)
        const bead = tt - (T74 + 2 * beat);
        runner(g, closeCam, { x: 0, z: 0, ph, psi: 0 }, L, { mouth: 'open', hairWind: 1, ...(bead >= 0 ? { sweat: bead } : {}) });
    }

    // ------------------------------------------------------------------ bar 75: the road at speed
    // The walk's pan, the same camera, the other way: he runs screen-left up the road between the
    // store and the crossing (sets/road.js paints those lots for the pan).
    function road(g, t, env) {
        const w = runAt(t), c = Road.back(g, env, 'pan', t, { z: w.z, run: RUN });
        runner(g, c, { ...w, x: RX, psi: 0 }, Road.light(RX, w.z, 1, t));
        Road.fore(g, env, 'pan', t, { z: w.z, run: RUN });
    }

    // ------------------------------------------------------------------ bar 76: she picks it up
    // Low by the doors, up the road: she kneels for the walkman in the foreground; far up the
    // road he is still running.
    function mat(g, t, env) {
        // the walkman leaves the mat when her hand has it (her figure's own time for that)
        const w = runAt(t), gone = typeof AkaneFig !== 'undefined' && AkaneFig.MAT ? AkaneFig.MAT.gone : T76 + 0.73;
        const held = typeof AkaneFig !== 'undefined' && AkaneFig.MAT ? AkaneFig.MAT.held : undefined;
        const o = { riku: [RX, w.z], walkman: { at: T73 + 2 / 12, gone, held } };   // held: the walkman in her hand from gone on (the set draws its lead to it)
        Crossing.back(g, env, 'mat', t, o);
        runner(g, Crossing.cam('mat'), { ...w, x: RX, psi: 0 }, crossL('mat', RX, w.z, t));
        const k = clamp((twos(t, T76) - T76) / (T77 - T76)), M = Crossing.VIEWS.mat.marks, A = M.akane;
        akane(g, Crossing.cam('mat'), A[0], A[1], crossL('mat', A[0], A[1], t), { view: 'mat', t, kneel: k, psi: M.akanePsi ?? 0.25 });
        Crossing.fore(g, env, 'mat', t, o);
    }

    // ------------------------------------------------------------------ bar 77: towards us
    // Low in front of him: he runs in place, foreshortened, and the painting behind him is
    // pushed in about its vanishing point (the 90s background track-in).
    function run(g, t, env) {
        const u = (twos(t, T77) - T77) / (T78 - T77), c = Crossing.cam('run'), v = c.P({ x: RX, y: c.eye[1], z: -400 });
        g.save();
        g.translate(v.x, v.y);
        g.scale(1 + 0.12 * u, 1 + 0.12 * u);
        g.translate(-v.x, -v.y);
        Crossing.back(g, env, 'run', t, {});
        g.restore();
        const z = c.eye[2] - 4.2, ph = ((twos(t, T77) - T77) * RUN) / (2 * RSTRIDE);
        runner(g, c, { x: RX, z, ph, psi: 0 }, crossL('run', RX, z, t));
        Crossing.fore(g, env, 'run', t, {});
    }

    // ------------------------------------------------------------------ bar 78: at the crossing
    // From the store side (bars 49–51's view): he runs in from under the camera towards the
    // crossing and skids; she stands between the barriers on the tracks, facing him.
    // (the view is high, 4 m up, on a long lens: he comes into the frame's bottom about 9.7 m
    // ahead of it, runs on to the near rails and skids there; she stands past the far rails)
    const SKID = T78 + 0.42, Z0 = -124.6;
    function atCrossing(g, t, env) {
        const c = Crossing.cam('crossing'), tt = twos(t, T78);
        const d = tt < SKID ? (tt - T78) * RUN : (SKID - T78) * RUN + RUN * 0.18 * (1 - Math.exp(-(tt - SKID) / 0.18));
        const w = { x: RX, z: Z0 + d, ph: Math.min(d, (SKID - T78) * RUN) / (2 * RSTRIDE), psi: 0 }, AK = [0.3, -116.4];   // (the legs freeze where the skid starts: the figure's skid is a pose on that phase)
        const o = { riku: [w.x, w.z], noTrain: true, akane: AK };
        Crossing.back(g, env, 'crossing', t, o);
        akane(g, c, AK[0], AK[1], crossL('crossing', AK[0], AK[1], t), { view: 'crossing', t, psi: Math.PI, hold: 'walkman' });
        runner(g, c, w, crossL('crossing', w.x, w.z, t), tt >= SKID ? { skid: clamp((tt - SKID) / 0.5) } : {});
        Crossing.fore(g, env, 'crossing', t, o);
    }

    // ------------------------------------------------------------------ bar 79: the footbridge
    function bridge(g, t, env) {
        const c = Crossing.cam('bridge'), m = Crossing.VIEWS.bridge.marks ?? {};
        Crossing.back(g, env, 'bridge', t, {});
        // she stands on the deck: her figure through the camera lifted by the deck's height
        if (m.akane) akane(g, Crossing.cam('bridge', m.akaneY ?? 0), m.akane[0], m.akane[1], crossL('bridge', m.akane[0], m.akane[1], t), { view: 'bridge', t, psi: m.akanePsi ?? 0, y: m.akaneY });
        if (m.riku) runner(g, c, { x: m.riku[0], z: m.riku[1], ph: 0, psi: m.rikuPsi ?? 0 }, crossL('bridge', m.riku[0], m.riku[1], t), { skid: clamp((twos(t, T79) - T79) / 0.6), look: 1 });
        Crossing.fore(g, env, 'bridge', t, {});
    }

    // ------------------------------------------------------------------ bar 80: postcard 1
    // The band's stop: the frame becomes a painting (the 90s «harmony»: the last drawing repainted
    // by the background painter, the cel modelled in paint). The road at night from the crossing,
    // down to the store where she is (crossing.js's 'road'); in the sky between the eaves her face
    // as a vision, light in the sky and nothing solid (no fill, no outline of the head, the stars
    // through it, stars in her irises, the lights of her eyes the two brightest stars); him in the
    // foreground running towards us, looking back over his shoulder at it. Painted once, held with
    // a slow push-in, her eyes' stars twinkling on twos (a still that does not move reads as a fault).
    const FACE = { x: 760, y: 196, s: 3.4 };       // her eyes' line in the sky: the near eye's inner corner, the scale
    const RIKU80 = { x: 0.62, z: -123.9 };         // where he runs, 2.4 m from the road view's eye (the postcard's hero: knees to hair)
    let faceCv = null;
    const scratch = (cv) => {
        if (!faceCv || faceCv.width !== cv.width || faceCv.height !== cv.height) { faceCv = document.createElement('canvas'); faceCv.width = cv.width; faceCv.height = cv.height; }
        const e = faceCv.getContext('2d');
        e.setTransform(1, 0, 0, 1, 0, 0);
        e.globalCompositeOperation = 'source-over';
        e.globalAlpha = 1;
        e.filter = 'none';
        e.clearRect(0, 0, faceCv.width, faceCv.height);
        return e;
    };
    // the vision: her close-up, mapped from its values onto the night sky's lights (dark → nothing,
    // light → a pale blue-violet glow), faded out from her eyes so no edge of her head is ever
    // seen, softened, and laid on the sky with screen. The drawing is the traced one of «Her eyes»
    // (cast/akanecel.js), placed by measurement: its eyes are 390 apart and the sky between the
    // eaves, right of the pole with the transformer (x 573), is 590…1030 wide at their height, so
    // at 0.66 both eyes are whole and no pole crosses one. Its whites and the lights of its
    // irises are the still's peach, a tone off the skin: here they are the vision's white, so
    // the eyes carry it and the skin stays a breath. Her hair is as dark as her lashes, and a
    // dark is no light at all: the fringe that hangs to her eyes would swallow the lashes, so
    // each hair paint is given a value of its own under the skin's (its lights above its shades),
    // and the lashes are the only nothing. (cast/akane.js's rig drawing if the cel is not loaded.)
    const GLOW = [[0.0, [0, 0, 0]], [0.4, [16, 18, 52]], [0.75, [74, 80, 156]], [0.92, [150, 156, 228]], [1.0, [232, 234, 255]]];
    const VISION = { s: 0.66, at: [757, 521], x: 806, y: 176, look: [-8, 10] };   // she looks down the road, at him
    const HAIR_VALUE = { '#a7441f': '#808080', '#67301c': '#6e6e6e', '#552d1c': '#5e5e5e', '#ee854c': '#a6a6a6', '#cb693a': '#939393' };
    const traced = () => (typeof AkaneCel !== 'undefined' && AkaneCel.ready?.() ? AkaneCel : null);
    let lift = null;
    const lifted = (A) => (c) => {
        if (!lift) lift = new Map([[A.paint('#f6c19a'), '#ffffff'], [A.paint(A.C.light), '#ffffff'], ...Object.entries(HAIR_VALUE).map(([k, v]) => [A.paint(k), v])]);
        return lift.get(c) ?? c;
    };
    // her eyes in the frame: each iris's centre, radii and first light, the near (larger) eye first
    function visionEyes() {
        const A = traced();
        if (A) return ['eyeR', 'eyeL'].map((nm) => { const E = A.eye(nm), l = E.lights[0], [lx, ly] = VISION.look, c = A.point(VISION, [E.x + lx, E.y + ly]), q = A.point(VISION, [E.x + lx + l.x, E.y + ly + l.y]); return { x: c[0], y: c[1], rx: E.rx * VISION.s, ry: E.ry * VISION.s, light: q }; });
        const { x, y, s } = FACE;
        return [Akane.EYE_NEAR, Akane.EYE_FAR].map((E) => { const I = E.iris, l = E.lights[0]; return { x: x + I.x * s, y: y + I.y * s, rx: I.rx * s, ry: I.ry * s, light: [x + (I.x + l.x) * s, y + (I.y + l.y) * s] }; });
    }
    function faceInSky(g) {
        const cv = g.canvas, m = g.getTransform(), e = scratch(cv), { x, y, s } = FACE, A = traced();
        e.setTransform(m);
        if (A) A.close(e, { ...VISION, open: 1, blush: 0, lightT: T80, tint: lifted(A) });
        else Akane.close(e, x, y, s, { detail: 1, open: 1, look: [0.15, 0.05], lightT: T80, hair: { amt: 6, phase: 0.3 } });
        const im = e.getImageData(0, 0, cv.width, cv.height), px = im.data, sc = Math.hypot(m.a, m.b);
        const sk = CelPaint.C(A ? A.paint('#f0aa83') : Akane.C.skin), sh = CelPaint.C(A ? A.paint('#bc7d66') : Akane.C.skinShade);
        const F = A ? { x: VISION.x, y: VISION.y + 14, rx: 470, ry: 330 } : { x: x - 7 * s, y: y + 6 * s, rx: 150 * s, ry: 120 * s };
        const cx = F.x * sc + m.e, cy = F.y * sc + m.f, rx = F.rx * sc, ry = F.ry * sc;
        for (let i = 0; i < px.length; i += 4) {
            if (!px[i + 3]) continue;
            const j = i / 4, X = j % cv.width, Y = (j - X) / cv.width;
            const d = Math.hypot((X - cx) / rx, (Y - cy) / ry), fade = d < 0.22 ? 1 : d > 1 ? 0 : Math.pow(1 - (d - 0.22) / 0.78, 1.8);
            // her skin only a breath of light (the face is there, faintly); her eyes and hair carry the vision
            const ds = Math.min(Math.hypot(px[i] - sk[0], px[i + 1] - sk[1], px[i + 2] - sk[2]), Math.hypot(px[i] - sh[0], px[i + 1] - sh[1], px[i + 2] - sh[2]));
            const skin = 0.72 + 0.28 * clamp((ds - 12) / 40);
            const l = (0.3 * px[i] + 0.59 * px[i + 1] + 0.11 * px[i + 2]) / 255;
            let k = 1; while (k < GLOW.length - 1 && GLOW[k][0] < l) k++;
            const [l0, c0] = GLOW[k - 1], [l1, c1] = GLOW[k], u = clamp((l - l0) / (l1 - l0));
            px[i] = lerp(c0[0], c1[0], u); px[i + 1] = lerp(c0[1], c1[1], u); px[i + 2] = lerp(c0[2], c1[2], u);
            px[i + 3] = Math.round(px[i + 3] * fade * skin);
        }
        e.putImageData(im, 0, 0);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'screen';
        g.filter = `blur(${(1.4 * sc).toFixed(2)}px)`;
        g.globalAlpha = 0.66;
        g.drawImage(faceCv, 0, 0);
        g.filter = 'none';
        g.restore();
        // stars in her irises: small ones scattered in each, as the night's are
        g.save();
        g.globalCompositeOperation = 'screen';
        for (const [E, n] of visionEyes().map((E, i) => [E, i ? 16 : 26])) {
            for (let i = 0; i < n; i++) {
                const a = hh(i * 3.1 + n) * Math.PI * 2, r = Math.sqrt(hh(i * 5.7 + n)) * 0.86;
                const X = E.x + Math.cos(a) * E.rx * r, Y = E.y + Math.sin(a) * E.ry * r, rr = 0.7 + 2.2 * hh(i * 1.3 + n) ** 3;
                g.fillStyle = `rgba(238,236,255,${(0.45 + 0.5 * hh(i * 2.9 + n)).toFixed(2)})`;
                g.beginPath(); g.arc(X, Y, rr, 0, Math.PI * 2); g.fill();
            }
        }
        g.restore();
    }
    // the lights of her eyes, two stars with their crosses (redrawn live: they twinkle)
    function eyeStars(g, k = 1) {
        for (const [E, size] of visionEyes().map((E, i) => [E, i ? 78 : 110])) CelFilm.sparkle(g, E.light[0], E.light[1], size * k, T80, { seed: 7, alpha: 0.85, thick: 0.06, core: 0.3 });
    }
    // The harmony on a cel: the figure drawn flat, then modelled in paint over its own shape: the
    // store's light behind him laid as a warm rim on his top and left edges, the night's cold fill
    // deepening down his body to his feet, and the background painter's gouache on it all.
    // the rim: his shape minus itself moved away from the light (the store, down the road at the
    // frame's middle: to his left on screen), so only the edges that face it catch it
    const RIM = [-2.2, 0.9];
    let celCv = null;
    function harmony(g, drawCel) {
        const cv = g.canvas, m = g.getTransform(), sc = Math.hypot(m.a, m.b);
        if (!celCv || celCv.width !== cv.width) { celCv = document.createElement('canvas'); celCv.width = cv.width; celCv.height = cv.height; }
        const e = celCv.getContext('2d');
        e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-over'; e.clearRect(0, 0, cv.width, cv.height);
        e.setTransform(m);
        drawCel(e);
        // the rim: his shape minus itself moved away from the light, lit warm
        const rim = scratch(cv);
        rim.drawImage(celCv, 0, 0);
        rim.globalCompositeOperation = 'source-in';
        rim.fillStyle = 'rgb(255,196,128)';
        rim.fillRect(0, 0, cv.width, cv.height);
        rim.globalCompositeOperation = 'destination-out';
        rim.drawImage(celCv, RIM[0] * sc, RIM[1] * sc);
        // the fill: a cold shade down his body, multiplied onto the cel
        e.setTransform(1, 0, 0, 1, 0, 0);
        e.globalCompositeOperation = 'source-atop';
        const bb = { y0: 0, y1: cv.height };
        const gr = e.createLinearGradient(0, bb.y0 + cv.height * 0.35, 0, bb.y1);
        gr.addColorStop(0, 'rgba(40,46,96,0)');
        gr.addColorStop(1, 'rgba(40,46,96,0.42)');
        e.fillStyle = gr;
        e.fillRect(0, 0, cv.width, cv.height);
        e.globalCompositeOperation = 'source-over';
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(celCv, 0, 0);
        g.globalCompositeOperation = 'screen';
        g.filter = `blur(${(0.6 * sc).toFixed(2)}px)`;
        g.globalAlpha = 0.55;
        g.drawImage(faceCv, 0, 0);
        g.restore();
    }
    // him: running towards us down the road's middle, looking back over his left shoulder
    function him(g) {
        const c = Crossing.cam('road'), w = { x: RIKU80.x, z: RIKU80.z, ph: 0.3, psi: 0 };   // heading +z: at the camera
        harmony(g, (e) => runner(e, c, w, crossL('road', w.x, w.z, T80), { postcard: true }));
    }
    function painting(g, env) {
        Crossing.back(g, env, 'road', T80, { between: (gg) => faceInSky(gg) });
        Crossing.fore(g, env, 'road', T80, {});
        him(g);
        CelPaint.gouache(g, 1);
    }
    function postcard(g, t, env) {
        const u = (t - T80) / (T81 - T80), z = 1 + 0.025 * u, tw = Math.floor((twos(t, T80) - T80) * 12);
        const sp = Motion.sprite('i-ran/chorus1/postcard', { x: 0, y: 0, w: W, h: H }, env.k ?? 1, (gg) => painting(gg, env));
        g.save();
        g.translate(W * 0.5, H * 0.3);
        g.scale(z, z);
        g.translate(-W * 0.5, -H * 0.3);
        sp.draw(g);
        // her eyes' stars twinkle on twos
        g.globalCompositeOperation = 'screen';
        eyeStars(g, 0.9 + 0.12 * Math.sin(tw * 1.9));
        g.restore();
    }

    const SHOTS = [
        [T73, T74, 'Out', out, () => has('front')],
        [T74, T75, 'The run', close, () => true],
        [T75, T76, 'The road at speed', road, () => typeof Road !== 'undefined'],
        [T76, T77, 'She picks it up', mat, () => has('mat')],
        [T77, T78, 'Towards us', run, () => has('run')],
        [T78, T79, 'At the crossing', atCrossing, () => has('crossing')],
        [T79, T80, 'The footbridge', bridge, () => has('bridge')],
        [T80, T81, 'Postcard 1', postcard, () => typeof Akane !== 'undefined' && has('road')],
    ].filter((s) => s[4]());
    Seg.chorus1 = {
        from: T73, to: T81,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
            if (s) s[3](g, t, env);
            else Stage.leader.draw(g, t, env);
        },
        post: () => ({}),
        dev: { runAt, speedLines, painting, harmony, FACE, RIKU80 },
    };
})();
