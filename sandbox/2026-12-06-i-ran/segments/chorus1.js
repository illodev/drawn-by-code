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
// when they are in.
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
        if (typeof RikuFig !== 'undefined' && RikuFig.run) return RikuFig.run(g, cam, w.x, w.z, L, { psi: w.psi, ph: w.ph, ...o });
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
        runner(g, Crossing.cam('front'), { ...w, psi: Math.atan2(-4.4 - DOOR[0], -200.2 - DOOR[1]) }, crossL('front', w.x, w.z, t));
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
        const L = (col) => (typeof Crossing !== 'undefined' && Crossing.nightCol ? Crossing.nightCol(col) : CelPaint.C(col));
        runner(g, closeCam, { x: 0, z: 0, ph, psi: 0 }, L);
    }

    // ------------------------------------------------------------------ bar 75: the road at speed
    // The walk's pan, the same camera, the other way: he runs screen-left up the road between the
    // store and the crossing (sets/road.js paints those lots for the pan).
    function road(g, t, env) {
        const w = runAt(t), c = Road.back(g, env, 'pan', t, { z: w.z, run: true });
        runner(g, c, { ...w, x: RX, psi: 0 }, Road.light(RX, w.z, 1, t));
        Road.fore(g, env, 'pan', t, { z: w.z, run: true });
    }

    // ------------------------------------------------------------------ bar 76: she picks it up
    // Low by the doors, up the road: she kneels for the walkman in the foreground; far up the
    // road he is still running.
    function mat(g, t, env) {
        const w = runAt(t), o = { riku: [RX, w.z] };
        Crossing.back(g, env, 'mat', t, o);
        runner(g, Crossing.cam('mat'), { ...w, x: RX, psi: 0 }, crossL('mat', RX, w.z, t));
        const k = clamp((twos(t, T76) - T76) / (T77 - T76));
        akane(g, Crossing.cam('mat'), -7.6, -204.4, crossL('mat', -7.6, -204.4, t), { view: 'mat', t, kneel: k, psi: 0.2 });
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
        const w = { x: RX, z: Z0 + d, ph: d / (2 * RSTRIDE), psi: 0 }, AK = [0.3, -116.4];
        const o = { riku: [w.x, w.z], noTrain: true, akane: AK };
        Crossing.back(g, env, 'crossing', t, o);
        akane(g, c, AK[0], AK[1], crossL('crossing', AK[0], AK[1], t), { view: 'crossing', t, psi: Math.PI, hold: 'walkman' });
        runner(g, c, w, crossL('crossing', w.x, w.z, t), tt >= SKID ? { skid: clamp((tt - SKID) / 0.5) } : {});
        Crossing.fore(g, env, 'crossing', t, o);
    }

    // ------------------------------------------------------------------ bar 79: the footbridge
    function bridge(g, t, env) {
        const c = Crossing.cam('bridge'), m = c.view?.marks ?? {};
        Crossing.back(g, env, 'bridge', t, {});
        if (m.akane) akane(g, c, m.akane[0], m.akane[1], crossL('bridge', m.akane[0], m.akane[1], t), { view: 'bridge', t, psi: m.akanePsi ?? 0 });
        if (m.riku) runner(g, c, { x: m.riku[0], z: m.riku[1], ph: 0, psi: m.rikuPsi ?? 0 }, crossL('bridge', m.riku[0], m.riku[1], t), { skid: clamp((twos(t, T79) - T79) / 0.6), look: 1 });
        Crossing.fore(g, env, 'bridge', t, {});
    }

    // ------------------------------------------------------------------ bar 80: the painted still
    // The band drops out and the frame is a painting (the «harmony» frame of 1980s–90s anime: the
    // last drawing repainted by the background painter, the line kept, the cels modelled in
    // gouache): the night sky over the roofs, her eyes vast across it with the stars in them, and
    // him small at the bottom right in mid-stride, looking back. Painted once, then held with a
    // slow push-in and the stars' twinkle on twos (a still that does not move reads as a fault).
    const SKY = ['#10143a', '#222a62', '#43407e', '#7a5a8e', '#c98a8c'];
    function sky(g) {
        const gr = g.createLinearGradient(0, 0, 0, H);
        SKY.forEach((c, i) => gr.addColorStop([0, 0.38, 0.62, 0.8, 0.93][i], c));
        g.fillStyle = gr;
        g.fillRect(0, 0, W, H);
    }
    // her eyes across the sky: her close-up (cast/akane.js, the style test's drawing) at about nine
    // times the eyes' size, cut to a soft band round the eyes and laid on in the sky's light
    let eyeCv = null;
    function eyesInSky(g, k) {
        const s = 9.6, ox = W / 2 + 7.25 * s, oy = 330 + 8 * s, cv = g.canvas;
        if (!eyeCv || eyeCv.width !== cv.width) { eyeCv = document.createElement('canvas'); eyeCv.width = cv.width; eyeCv.height = cv.height; }
        const e = eyeCv.getContext('2d');
        e.setTransform(1, 0, 0, 1, 0, 0);
        e.globalCompositeOperation = 'source-over';
        e.clearRect(0, 0, cv.width, cv.height);
        e.setTransform(g.getTransform());
        Akane.close(e, ox, oy, s, { detail: 1, open: 1, look: [0, 0], lightT: T80 });
        // only the eyes: a feathered ellipse round each (lid, lashes, brow's end), the rest of
        // her (skin, hair) gone, and the skin inside the ellipses keyed out to the sky
        e.globalCompositeOperation = 'destination-in';
        e.save();
        e.setTransform(1, 0, 0, 1, 0, 0);
        const m = g.getTransform(), sc = Math.hypot(m.a, m.b), mk = document.createElement('canvas');
        mk.width = cv.width; mk.height = cv.height;
        const mg = mk.getContext('2d');
        mg.setTransform(m);
        for (const [cx, cy, rx, ry] of [[26, 0, 36, 42], [-49.5, 0, 27, 40]]) {
            const rg = mg.createRadialGradient(0, 0, 0, 0, 0, 1);
            rg.addColorStop(0, 'rgba(0,0,0,1)');
            rg.addColorStop(0.62, 'rgba(0,0,0,1)');
            rg.addColorStop(1, 'rgba(0,0,0,0)');
            mg.save();
            mg.translate(ox + cx * s, oy + cy * s);
            mg.scale(rx * s, ry * s);
            mg.fillStyle = rg;
            mg.fillRect(-1, -1, 2, 2);
            mg.restore();
        }
        e.drawImage(mk, 0, 0);
        const im = e.getImageData(0, 0, cv.width, cv.height), px = im.data, sk = CelPaint.C(Akane.C.skin), sh = CelPaint.C(Akane.C.skinShade);
        for (let i = 0; i < px.length; i += 4) {
            if (!px[i + 3]) continue;
            const d = Math.min(Math.hypot(px[i] - sk[0], px[i + 1] - sk[1], px[i + 2] - sk[2]), Math.hypot(px[i] - sh[0], px[i + 1] - sh[1], px[i + 2] - sh[2]));
            const a = Math.max(0, Math.min(1, (d - 14) / 40));
            px[i + 3] = Math.round(px[i + 3] * a);
        }
        e.putImageData(im, 0, 0);
        // in the sky's own blues, so they are a vision in it and not a picture laid on it
        e.globalCompositeOperation = 'source-atop';
        e.fillStyle = 'rgba(72,82,172,0.38)';
        e.fillRect(0, 0, cv.width, cv.height);
        e.restore();
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = 0.3 * k;
        g.drawImage(eyeCv, 0, 0);
        g.globalAlpha = 0.5 * k;
        g.globalCompositeOperation = 'screen';
        g.drawImage(eyeCv, 0, 0);
        g.restore();
        // the lights in her eyes as two stars
        for (const [E, size] of [[Akane.EYE_NEAR, 240], [Akane.EYE_FAR, 170]]) {
            const l = E.lights[0];
            CelFilm.sparkle(g, ox + (E.iris.x + l.x) * s, oy + (E.iris.y + l.y) * s, size, T80, { seed: 7, alpha: 0.8 * k, thick: 0.06, core: 0.3 });
        }
    }
    const STARS = Array.from({ length: 220 }, (_, i) => ({ x: hh(i + 0.17) * W, y: hh(i + 0.61) * H * 0.7, r: 0.6 + 1.6 * hh(i + 0.43) ** 3, a: 0.4 + 0.6 * hh(i + 0.07) }));
    function stars(g, tw) {
        for (const [i, s] of STARS.entries()) {
            const a = s.a * (tw ? 0.75 + 0.25 * Math.sin(i * 1.7 + tw * 2.3) : 1);
            g.fillStyle = `rgba(240,236,255,${a.toFixed(3)})`;
            g.beginPath();
            g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            g.fill();
        }
    }
    // the town along the bottom: roofs, a water tank, poles and their wires, a few lit windows
    function town(g) {
        const r = (i) => hh(i + 0.123);
        const ink = '#0d1030', far = '#1b1f4a';
        g.fillStyle = far;
        g.beginPath();
        g.moveTo(0, H);
        let x = 0;
        for (let i = 0; x < W; i++) { const w = 60 + 90 * r(i), h = 820 + 60 * r(i + 50); g.lineTo(x, h); g.lineTo(x + w * 0.5, h - 22 * r(i + 9)); g.lineTo(x + w, h); x += w; }
        g.lineTo(W, H);
        g.fill();
        g.fillStyle = ink;
        g.beginPath();
        g.moveTo(0, H);
        x = -30;
        for (let i = 0; x < W; i++) { const w = 110 + 150 * r(i + 20), h = 890 + 70 * r(i + 70); g.lineTo(x, h); g.lineTo(x + w * 0.5, h - 40 - 30 * r(i + 31)); g.lineTo(x + w, h); x += w + 6; }
        g.lineTo(W, H);
        g.fill();
        for (let i = 0; i < 26; i++) {
            const wx = 40 + r(i + 300) * (W - 80), wy = 920 + r(i + 400) * 120;
            g.fillStyle = `rgba(255,214,150,${(0.55 + 0.4 * r(i + 500)).toFixed(2)})`;
            g.fillRect(wx, wy, 10, 13);
        }
        // the water tank on its legs, and the poles with their sagging wires
        g.fillStyle = ink;
        g.fillRect(210, 760, 120, 80);
        for (const lx of [222, 312]) g.fillRect(lx, 838, 7, 70);
        g.strokeStyle = ink;
        g.lineWidth = 4;
        const poles = [80, 520, 980, 1380];
        for (const px of poles) { g.fillRect(px - 5, 640, 10, 420); g.fillRect(px - 38, 668, 76, 6); }
        g.lineWidth = 1.4;
        for (let k = 0; k < 3; k++) {
            g.beginPath();
            for (let i = 0; i < poles.length - 1; i++) {
                const a = poles[i], b = poles[i + 1], y = 670 + k * 2;
                g.moveTo(a - 30 + k * 30, y);
                g.quadraticCurveTo((a + b) / 2, y + 60, b - 30 + k * 30, y);
            }
            g.stroke();
        }
    }
    // him in the foreground, mid-stride, looking back over his left shoulder
    let stillCam = null;
    function him(g) {
        if (!stillCam) stillCam = CelPaint.camera({ eye: [3.4, 0.9, 0], target: [0, 1.0, 1.0], f: 1100, cx: W / 2, cy: H / 2 + 80 });
        const L = (col) => CelPaint.C(col);
        runner(g, stillCam, { x: -0.35, z: 0.4, ph: 0.3, psi: Math.PI / 2 + 0.5 }, L, { look: 1 });
    }
    function painting(g) {
        sky(g);
        stars(g, 0);
        eyesInSky(g, 1);
        town(g);
        him(g);
        CelPaint.gouache(g, 2);
    }
    function postcard(g, t, env) {
        const u = (t - T80) / (T81 - T80), z = 1 + 0.025 * u, tw = Math.floor((twos(t, T80) - T80) * 12);
        const sp = Motion.sprite('i-ran/chorus1/postcard', { x: 0, y: 0, w: W, h: H }, env.k ?? 1, painting);
        g.save();
        g.translate(W * 0.62, H * 0.45);
        g.scale(z, z);
        g.translate(-W * 0.62, -H * 0.45);
        sp.draw(g);
        g.restore();
        // the stars twinkle on twos over the painting
        g.save();
        g.globalCompositeOperation = 'screen';
        g.globalAlpha = 0.35;
        stars(g, tw + 1);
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
        [T80, T81, 'Postcard 1', postcard, () => typeof Akane !== 'undefined'],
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
        dev: { runAt, speedLines, painting },
    };
})();
