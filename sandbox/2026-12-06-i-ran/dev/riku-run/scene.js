// i-ran · dev · Riku running (chorus 1, bars 73–81): his figure on the crowd rig's run (cast/mob.js
// Mob.run, RikuFig.run), on a plain night-blue ground with a floor line, one camera a second:
//    0–1   (a) side-on, full figure, running screen-left (his left side to us): camera 1.2 m high, f 1000
//    1–2   (b) close side-on, waist up (bar 74's): f 1400 at 1.75 m
//    2–3   (c) from the front, low (0.6 m), 4 m ahead, running at us (bar 77's)
//    3–4   (d) from behind, running away (bar 78's)
//    4–6   (e) the skid, three quarters from behind (bars 78, 79): a stride and a half, then the
//              skid's drawings on twos (0.4, 0.75, 1) as he slides to a stop
//    6–7   (f) the look back, three quarters from behind his left (bar 80's still): mid-stride,
//              the head and the shoulders turning back over his left shoulder (look 0 → 1 in 0.5 s)
//    7–8   the fists alone, big (the hand check's model sheet): from his side, in front, behind
//    8–9   (e') the skid from bar 78's camera (high, 12 m behind, a long lens)
//    9–10  (e'') bar 79's skid with the look back, three quarters from behind his left
//    10–11 the hand check's fists from their shots' eyes, five times nearer
//    11–12 the crowd's runner (Mob.draw with o.run): side, front, behind, and a cycle with a skid
//    12–13 the skid's held drawing (skid 1) from four sides: his left, in front, behind, his right
//    13–14 (e''') bar 79's skid and look from the film's own camera (sets/crossing.js 'bridge':
//              low, 0.45 m, behind his right at 38°, f 760, the horizon under the frame)
// He runs in place (the camera runs with him); the floor's marks slide by at his speed, so his
// planted foot stays put on them. One step a beat (2.0 m), on twos: ph = beats / 2.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-run/scene.js --at 0.5,1.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const BEAT = 60 / 147.7, STEP = 2.0, SPEED = STEP / BEAT;
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    // the light: the avenue's (the approved walk's, dev/riku-walk2's close-ups), so the paint is
    // judged against it 1:1; NIGHT the road's at bar 75 (the film's)
    const NIGHT = () => !!globalThis.__night;
    const L0 = (col, k) => (NIGHT() && typeof Road !== 'undefined' ? Road.light(-0.6, -170, 1, Song.B(75.5))(col, k) : Avenue.under(col, 1, 0.0, 2.0, 1, k));
    const LIGHT = [-0.4, 0.75, -0.55];
    // the ground: night blues, the floor's line where it meets the sky, marks every metre along his
    // way sliding by at his speed (d: how far he has run)
    function ground(g, c, d, along) {
        const gr = g.createLinearGradient(0, 0, 0, 1080);
        gr.addColorStop(0, '#141a3c'); gr.addColorStop(0.55, '#26316a'); gr.addColorStop(1, '#2d3a72');
        g.fillStyle = gr; g.fillRect(-40, -40, 1520, 1160);
        // the floor: a plane, its far edge 60 m off
        const far = (s) => c.P({ x: along[0] * s + along[2] * 0, y: 0, z: along[1] * s });
        const hz = c.P({ x: c.eye[0] + c.fwd[0] * 400, y: 0, z: c.eye[2] + c.fwd[2] * 400 }).y;
        g.fillStyle = '#3b4a86'; g.fillRect(-40, Math.min(1080, hz), 1520, 1200);
        g.strokeStyle = '#8f9bd0'; g.lineWidth = 2; g.beginPath(); g.moveTo(-40, hz); g.lineTo(1480, hz); g.stroke();
        // marks across his way every metre, and two lines along it
        g.strokeStyle = 'rgba(150,165,220,0.55)'; g.lineWidth = 1.5;
        const fx = along, side = [fx[1], 0, -fx[0]];
        const P = (u, v) => { const p = c.P({ x: u * fx[0] + v * side[0], y: 0, z: u * fx[1] + v * side[2] }); return p; };
        const seen = (u, v) => { const x = u * fx[0] + v * side[0], z = u * fx[1] + v * side[2]; return (x - c.eye[0]) * c.fwd[0] + (z - c.eye[2]) * c.fwd[2] > 0.3; };
        for (let k = -30; k <= 30; k++) {
            const u = k - (d % 1);
            if (!seen(u, -1.5) || !seen(u, 1.5)) continue;
            const a = P(u, -1.5), b = P(u, 1.5);
            g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
        }
        for (const v of [-0.45, 0.45]) {
            g.beginPath(); let on = false;
            for (let u = -30; u <= 30; u += 0.25) { if (!seen(u, v)) { on = false; continue; } const p = P(u, v); if (on) g.lineTo(p.x, p.y); else { g.moveTo(p.x, p.y); on = true; } }
            g.stroke();
        }
    }
    // the run's clock on twos from a start: beats, ph (cycles), distance
    const runAt = (t, t0, ph0 = 0) => { const tt = t0 + Math.floor((t - t0) * 12 + 1e-6) / 12, beats = (tt - t0) / BEAT; return { tt, beats, ph: ph0 + beats / 2, d: beats * STEP }; };
    // Riku at (0, 0) heading +z (psi 0), drawn by RikuFig.run on the camera c
    const riku = (g, c, o) => RikuFig.run(g, camOf(c), 0, 0, L0, { psi: 0, camera: c, light: LIGHT, phones: false, walkman: false, floor: true, ...o });
    const cam = (eye, target, f, cx = 720, cy = 540) => CelPaint.camera({ eye, target, f, cx, cy });
    // ---- the views (each a function of t within its second)
    const VIEWS = {
        // (a) side-on, full figure: the camera on his left 2.9 m off, 1.2 m high
        side: (g, t, t0) => { const r = runAt(t, t0), c = cam([-2.9, 1.2, 0], [0, 0.92, 0], 1000, 720, 560); ground(g, c, r.d, [0, 1]); riku(g, c, { ph: r.ph }); },
        // (b) close side-on, waist up (bar 74's frame)
        close: (g, t, t0) => { const r = runAt(t, t0), c = cam([-1.75, 1.25, 0.05], [0, 1.15, 0.05], 1400, 680, 520); ground(g, c, r.d, [0, 1]); riku(g, c, { ph: r.ph }); },
        // (c) from in front, low: 4 m ahead of him, 0.6 m up, running back at his speed
        front: (g, t, t0) => { const r = runAt(t, t0), c = cam([0.25, 0.6, 4.0], [0, 0.95, 0], 1250, 720, 520); ground(g, c, r.d, [0, 1]); riku(g, c, { ph: r.ph }); },
        // (d) from behind, running away: 4 m behind, 1.2 m up
        back: (g, t, t0) => { const r = runAt(t, t0), c = cam([0.3, 1.2, -4.0], [0, 0.95, 0], 1250, 720, 540); ground(g, c, r.d, [0, 1]); riku(g, c, { ph: r.ph }); },
        // (e) the skid, three quarters from behind his right: running for a stride and a half,
        // then the skid's drawings (0.4, 0.75, 1 on twos) as he slides to a stop
        skid: (g, t, t0) => skidShot(g, t, t0, 3 * BEAT, cam([1.9, 1.3, -3.2], [0, 0.85, 0.2], 1150, 720, 560)),
        // (e') the same, from bar 78's camera: high (4 m) and 12 m behind him, 2.2 m to his right, a
        // long lens (sets/crossing.js's 'crossing' view, f 1900, the horizon high in the frame)
        skid78: (g, t, t0) => skidShot(g, t, t0, 0.42, cam([2.2, 4.0, -12], [0, 1, 0], 1900, 720, 300)),
        // (e'') bar 79's: the skid with the look back (skid and look both 1 at the end), three
        // quarters from behind his left; the right foot lands as the skid starts (chorus 1's ph 0),
        // so it leads: the body turns to his left, the side he looks back over
        skidlook: (g, t, t0) => skidShot(g, t, t0, 0.42, cam([-2.7, 1.25, -1.5], [0, 0.9, 0], 1000, 720, 560), true, 1 - 0.42 / BEAT / 2),
        // (e''') bar 79's own camera, put in his frame: sets/crossing.js's 'bridge' eye is 2.44 m
        // from him, 1.49 m to his right and 1.93 m behind, 0.45 m up, looking 29° left of his way
        skid79: (g, t, t0) => skidShot(g, t, t0, 0.42, cam([1.49, 0.45, -1.925], [0.31, 0.45, 0.2], 760, 720, 1150), true, 1 - 0.42 / BEAT / 2),
        // (f) the look back, full figure, three quarters from behind his left (35° behind his side):
        // running away, his face turned back to us over his left shoulder
        look: (g, t, t0) => { const ph = 0.38, c = cam([-2.7, 1.25, -1.5], [0, 0.95, 0], 1000, 720, 560); ground(g, c, ph * 2 * STEP, [0, 1]); riku(g, c, { ph, look: Math.min(1, (t - t0) * 2) }); },
    };
    // a run, then from S0 the skid's drawings (0.4, 0.75, 1 on twos) as he slides to a stop
    // (decelerating at DEC m/s²: the floor's marks slow down under him); look: the look back too;
    // ph0: the run's phase at t0
    function skidShot(g, t, t0, S0, c, look = false, ph0 = 0) {
        const r = runAt(t, t0, ph0), DEC = 9, into = r.tt - t0 - S0, k = into < 0 ? 0 : [0.4, 0.75, 1][Math.min(2, Math.floor(into * 12 + 1e-6))], sl = Math.min(Math.max(0, into), SPEED / DEC);
        ground(g, c, into < 0 ? r.d : (S0 / BEAT) * STEP + SPEED * sl - 0.5 * DEC * sl * sl, [0, 1]);
        riku(g, c, { ph: into < 0 ? r.ph : ph0 + S0 / BEAT / 2, skid: k, ...(look ? { look: k } : {}) });
    }
    // ---- the fists alone: cast/hand3.js's arms as the run puts them (Mob.run's arms, Mob's
    // RUN_FIST), big, each from the way a shot sees it: bars 74–75 from his left (the near fist,
    // his left, at the front and at the back of its swing; the far one, his right, at the front,
    // past his chest), bar 77 from in front and below (his right fist at the front of its swing
    // and at the back, by the hip), bar 78 from behind and above (his right at the back of its
    // swing, under the elbow). Arm i is forward at ph 0.04 + 0.5·i, back half a cycle on. The
    // cameras here are level (CelPaint's are), from the shots' directions.
    function fists(g, t) {
        g.fillStyle = '#cbbfae'; g.fillRect(0, 0, 1440, 1080);
        const B = Mob.BUILD.riku, SIDE = [-1, 0.12, 0.05], FRONT = [0.06, -0.08, 1], BEHIND = [0.08, 0.15, -1];
        const views = [
            ['74-75 near (left), front', 0, 'front', SIDE],
            ['74-75 near (left), back', 0, 'back', SIDE],
            ['74-75 far (right), front', 1, 'front', SIDE],
            ['77 front: right, front', 1, 'front', FRONT],
            ['77 front: right, back', 1, 'back', FRONT],
            ['78 behind: right, back', 1, 'back', BEHIND],
        ];
        views.forEach(([name, i, sw, d], j) => {
            const ph = 0.04 + 0.5 * i + (sw === 'back' ? 0.5 : 0), K = Mob.run(B, ph % 1, {}), A = K.armAt[i], W = A.w, sh = K.sho[i];
            const dn = Math.hypot(...d), tg = [W[0] + A.fist.u[0] * 0.02, W[1] + A.fist.u[1] * 0.02, W[2] + A.fist.u[2] * 0.02];
            const px = 480 * (j % 3), py = 540 * Math.floor(j / 3);
            const h = Math.hypot(d[0], d[2]), c = CelPaint.camera({ eye: [tg[0] + (d[0] / h) * 0.8, tg[1], tg[2] + (d[2] / h) * 0.8], target: tg, f: 1300, cx: px + 240, cy: py + 290 });
            const V = Hand3.view(c), arm = Hand3.place({ shoulder: sh, wrist: W, u: A.fist.u, w: A.fist.n, pose: Mob.RUN_FIST, side: i ? 'right' : 'left', upper: B.upper, fore: B.fore, size: 0.97, swivel: [A.e[0] - sh[0], A.e[1] - sh[1], A.e[2] - sh[2]] });
            g.save(); g.beginPath(); g.rect(px, py, 480, 540); g.clip();
            Hand3.draw(g, V.arm(arm), V.cam, { fill: '#f3d2b8', shade: '#d9a98c', seed: 'fv' + j, light: V.dir([-0.4, 0.75, -0.55]) });
            g.restore();
            g.strokeStyle = '#8a7f70'; g.lineWidth = 2; g.strokeRect(px, py, 480, 540);
            g.fillStyle = '#333'; g.font = '22px monospace'; g.fillText(name, px + 14, py + 34);
        });
    }
    // ---- the fists of the hand check's frames, from their shots' own eyes but five times nearer
    // (the close shot's twice)
    // (the same drawing, magnified as a drawing, not as pixels): [label, shot eye, t in its shot, arm]
    function fistZoom(g, t) {
        g.fillStyle = '#cbbfae'; g.fillRect(0, 0, 1440, 1080);
        const B = Mob.BUILD.riku, Z = [
            ['a 0.42: far (right)', [-2.9, 1.2, 0], 0.42, 1], ['b 1.25: far (right)', [-1.75, 1.25, 0.05], 0.25, 1, 0.5],
            ['c 2.42: right', [0.25, 0.6, 4.0], 0.42, 1], ['c 2.67: left', [0.25, 0.6, 4.0], 0.67, 0],
            ['d 3.33: left', [0.3, 1.2, -4.0], 0.33, 0], ['d 3.42: right', [0.3, 1.2, -4.0], 0.42, 1],
        ];
        Z.forEach(([name, E, tt, i, near = 0.2], j) => {
            const ph = runAt(tt, 0).ph, K = Mob.run(B, ph, {}), A = K.armAt[i], W = A.w, sh = K.sho[i], px = 480 * (j % 3), py = 540 * Math.floor(j / 3);
            const eye = [W[0] + (E[0] - W[0]) * near, W[1] + (E[1] - W[1]) * near, W[2] + (E[2] - W[2]) * near], c = cam(eye, [W[0], eye[1], W[2]], 1100, px + 240, py + 290 + 1100 * (W[1] - eye[1]) / Math.hypot(W[0] - eye[0], W[2] - eye[2]));
            const V = Hand3.view(c), arm = Hand3.place({ shoulder: sh, wrist: W, u: A.fist.u, w: A.fist.n, pose: Mob.RUN_FIST, side: i ? 'right' : 'left', upper: B.upper, fore: B.fore, size: 0.97, swivel: [A.e[0] - sh[0], A.e[1] - sh[1], A.e[2] - sh[2]] });
            g.save(); g.beginPath(); g.rect(px, py, 480, 540); g.clip();
            Hand3.draw(g, V.arm(arm), V.cam, { fill: '#f3d2b8', shade: '#d9a98c', seed: 'fz' + j, light: V.dir([-0.4, 0.75, -0.55]) });
            g.restore();
            g.strokeStyle = '#8a7f70'; g.lineWidth = 2; g.strokeRect(px, py, 480, 540);
            g.fillStyle = '#333'; g.font = '22px monospace'; g.fillText(name, px + 14, py + 34);
        });
    }
    // ---- the crowd's runner (Mob.draw with o.run, the kit's own figure and fists): from his
    // side, in front, behind, two drawings each; under them the side's cycle small and a skid
    function crowd(g, t) {
        g.fillStyle = '#2d3a72'; g.fillRect(0, 0, 1440, 1080);
        const L = (col, k) => L0(col, k);
        [[-3, 1.2, 0], [0.3, 0.8, 4], [0.3, 1.2, -4]].forEach((e, j) => {
            const c = cam(e, [0, 0.9, 0], 900, 240 + 480 * j, 520);
            for (const ph of [0.1, 0.6]) { const o = (ph < 0.5 ? -0.4 : 0.4) * (j ? 1 : 0), w = (ph < 0.5 ? 0.6 : -0.6) * (j ? 0 : 1); Mob.draw(g, camOf(c), 'riku', o, w, L, { psi: 0, run: { ph, stride: 4 }, shade: 1 }); }
        });
        for (let k = 0; k < 6; k++) { const c = cam([-3, 1.2, 0], [0, 0.9, 0], 420, 130 + 236 * k, 960); Mob.draw(g, camOf(c), 'riku', 0, 0, L, { psi: 0, run: { ph: k / 6, skid: k === 5 ? 1 : 0 }, shade: 1 }); }
    }
    // ---- the skid's held drawing (skid 1, the left foot leading and the right) from four sides,
    // a quarter of the frame each: his left side, in front, behind, three quarters from his right
    function skidPose(g, t) {
        const E = [[-3.2, 1.1, 0.1], [0.2, 1.1, 3.2], [0.3, 1.3, -3.2], [2.4, 1.1, 2.2]];
        E.forEach((e, j) => {
            const px = 720 * (j % 2), py = 540 * Math.floor(j / 2), c = cam(e, [0, 0.8, 0], 560, px + 360, py + 300);
            g.save(); g.beginPath(); g.rect(px, py, 720, 540); g.clip();
            ground(g, c, 0, [0, 1]);
            riku(g, c, { ph: t < 12.5 ? 0.5 : 0, skid: 1 });
            g.restore();
            g.strokeStyle = '#8f9bd0'; g.lineWidth = 2; g.strokeRect(px, py, 720, 540);
        });
    }
    const SHOTS = [[0, 1, 'side'], [1, 2, 'close'], [2, 3, 'front'], [3, 4, 'back'], [4, 6, 'skid'], [6, 7, 'look'], [7, 8, 'fists'], [8, 9, 'skid78'], [9, 10, 'skidlook'], [10, 11, 'fistzoom'], [11, 12, 'crowd'], [12, 13, 'skidpose'], [13, 14, 'skid79']];
    Motion.scene({
        fps: 24, duration: 14, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6) ?? SHOTS[SHOTS.length - 1];
            if (s[2] === 'fists') return fists(g, t);
            if (s[2] === 'fistzoom') return fistZoom(g, t);
            if (s[2] === 'crowd') return crowd(g, t);
            if (s[2] === 'skidpose') return skidPose(g, t);
            VIEWS[s[2]](g, t, s[0]);
        },
        post(ctx, t, env) { if (!globalThis.__raw) CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
