// i-ran · dev · Riku sitting, standing, the pivot and the run's close-ups, in the film's own shots:
// the whole film's timeline as scene.js has it (every block), so a still at a film time is that
// shot as cut, for the figure's agent (kept apart from the lead's renders):
//   the link (bars 81–89): under 133.46–136.79, the can 136.79, nobody 138.42–141.71, the cloud 143.33–146.67
//   verse 2: the cloud 146.67, nearer 159.83–163.13, the pivot 171.33–173.00
//   chorus 1: bar 74's close 121.88, bar 80's postcard 131.75
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-sit/scene.js --at 134.2,139.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    // Past the film's end, the run's options on their shots' cameras (chorus1.js's, copied):
    //   305–307  bar 74's close (side-on, waist up): o.mouth 'open', o.hairWind 1, o.sweat (a bead at 305.6 and 306.6)
    //   307–309  bar 80's postcard (Crossing's 'road' camera, him at its mark): o.postcard
    const camOf = (c, y0 = 0) => { const f = (x, y, z) => { y += y0; const p = c.pt ? c.pt([x, y, z]) : c.P({ x, y, z }); return c.pt ? [p[0], p[1], c.scaleAt([x, y, z])] : [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; f.y0 = y0; return f; };
    let closeCam = null;
    function devShot(g, t, env) {
        const BEAT = 60 / 147.7, tt = Math.floor(t * 12 + 1e-6) / 12;
        if (t < 307) {
            g.fillStyle = '#26315f'; g.fillRect(0, 0, 1440, 1080);
            if (!closeCam) closeCam = CelPaint.camera({ eye: [-1.6, 1.25, 0], target: [0, 1.15, 0], f: 1500, cx: 1440 / 2 - 60, cy: 1080 / 2 });
            const L = (col, k) => Road.light(-0.6, -170, 1, Song.B(75.5))(col, k), s0 = tt >= 306.6 ? 306.6 : 305.6;
            return RikuFig.run(g, camOf(closeCam), 0, 0, L, { psi: 0, ph: ((tt - 305) / BEAT) / 2, camera: closeCam, phones: false, walkman: false, mouth: 'open', hairWind: 1, sweat: tt - s0 });
        }
        if (t >= 309) return devLate(g, t, env);
        const c = Crossing.cam('road'), x = 0.62, z = -123.9, T80 = Song.B(80);
        Crossing.back(g, env, 'road', T80, {});
        RikuFig.run(g, camOf(c), x, z, (col, k) => Crossing.under('road', col, x, z, T80, k), { psi: 0, ph: 0.3, camera: c, phones: false, walkman: false, look: 1, lookYaw: 2.3, postcard: true });
    }
    // Past 309: the solo's and verse 3's poses on their shots' cameras, one variant every half second
    //   309–311  the barrier (Crossing 'barrier', solo.js's call): plain, look, lolly, look and lolly
    function devLate(g, t, env) {
        const k = Math.floor((t - 309) * 2 + 1e-6), sm = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
        const BARE = { phones: false, walkman: false };
        if (t < 311) {
            const v = 'barrier', c = Crossing.cam(v), m = Crossing.VIEWS[v].marks, L = (x, z) => (col, kk) => Crossing.light ? Crossing.light(v, col, x, z, 1.2, 210.5, kk) : CelPaint.C(col);
            Crossing.back(g, env, v, 210.5, {});
            const o = [{}, { look: [m.akane[0], 1.45, m.akane[1]] }, { lolly: 1 }, { lolly: 1, look: [m.akane[0], 1.45, m.akane[1]] }][k];
            const r = RikuFig.stand(g, camOf(c), m.riku[0], m.riku[1], L(m.riku[0], m.riku[1]), { t: 210.5 + (t - 309) * 0.3, camera: c, ...BARE, ...o });
            // (debug: his own +x at shoulder height, red; the lolly wrist's target, blue)
            const dot = (p, col) => { const q = camOf(c)(m.riku[0] + p[0], p[1], m.riku[1] + p[2]); g.fillStyle = col; g.beginPath(); g.arc(q[0], q[1], 8, 0, 6.3); g.fill(); };
            void dot;
            return r;
        }
        //   311–315  the pier, close (Journey 'pierClose', solo.js's kneel): her head a stand-in (a ball
        //            of her hair's red at the kneel's fallback, 0.42 m in front of him at her crouch's
        //            height) until AkaneFig crouches; take 0.5, the walkman in hand (clip 0.3), then
        //            phonesTo 0.33, 0.45, 0.55, 0.62, 0.7, 0.8 (on his ears, off his head, to hers)
        if (t < 315) {
            const v = 'pierClose', c = Journey.back(g, env, v, 188, {}) ?? Journey.cam(v), mk = Journey.MARKS[v], rr = mk.riku, cf = camOf(c);
            const o = [{ take: 0.5 }, { take: 1, clip: 0.3 }, { take: 1, clip: 1, phonesTo: 0.33 }, { take: 1, clip: 1, phonesTo: 0.45 }, { take: 1, clip: 1, phonesTo: 0.55 }, { take: 1, clip: 1, phonesTo: 0.62 }, { take: 1, clip: 1, phonesTo: 0.7 }, { take: 1, clip: 1, phonesTo: 0.8 }][k - 4];
            const hc = cf(rr[0], 0.89, rr[1] + 0.42), s0 = hc[2];
            g.fillStyle = '#7a2f2a'; g.beginPath(); g.ellipse(hc[0], hc[1], 0.1 * s0, 0.135 * s0, 0, 0, 6.3); g.fill();
            return RikuFig.kneel(g, cf, rr[0], rr[1], Journey.light(v, rr[0], rr[1], 0, 188), { psi: rr[2] ?? 0, t: 188, camera: c, ...o });
        }
        //   315–316  postcard 2 (chorus2.js's call on Journey 'pier'): hands 'boards'
        if (t < 316) {
            const v = 'pier', c = Journey.back(g, env, v, 185, {}) ?? Journey.cam(v), m = Journey.MARKS[v].riku;
            return RikuFig.kneel(g, camOf(c), m[0], m[1], Journey.light(v, m[0], m[1], 0, 185), { psi: m[2] ?? 0, camera: c, hands: 'boards' });
        }
        //   316–319  the roof (solo.js's call, Night 'roof' marks), on plain ground from closer cameras:
        //            lean 1 from behind (the shot's side), from the front, from his right, close on the
        //            shoulders from the front; then him alone level with his shoulders from the front
        //            and from behind (her temple's rest a cyan dot: on his left shoulder's top)
        if (t < 319) {
            const m = Night.VIEWS.roof.marks, r = { x: m.riku[0], y: m.riku[1], z: m.riku[2] }, a = { x: m.akane[0], y: m.akane[1], z: m.akane[2] };
            const cams = [
                { eye: [-0.6, 1.3, 1.0], target: [-1.25, 0.55, 3.45], f: 1500 },
                { eye: [-1.25, 0.75, 6.2], target: [-1.25, 0.55, 3.45], f: 1500 },
                { eye: [1.9, 0.75, 3.5], target: [-1.25, 0.55, 3.45], f: 1500 },
                { eye: [-0.9, 0.85, 5.4], target: [-1.25, 0.62, 3.45], f: 3200 },
                { eye: [-1.3, 0.62, 5.6], target: [-1.3, 0.62, 3.45], f: 3200, alone: true },
                { eye: [-1.3, 0.62, 1.3], target: [-1.3, 0.62, 3.45], f: 3200, alone: true },
            ][k - 14];
            const lean = [1, 1, 1, 1, 1, 1][k - 14], c = CelPaint.camera({ ...cams, cx: 720, cy: 540 });
            g.fillStyle = '#3b4466'; g.fillRect(0, 0, 1440, 1080);
            const Lr = (x, y, z) => { const q = Night.light('roof', x, y, z, 214.5); if (typeof q === 'function') return q; return (col, kk = 0) => { const cc = CelPaint.C(col), aa = 1 - 0.6 * kk; return cc.map((u, i) => Math.max(0, Math.min(255, u * q.mul[i] + q.add[i] * aa))); }; };
            const fig = () => RikuFig.sit(g, camOf(c, r.y), r.x, r.z, Lr(r.x, r.y + 0.5, r.z), { psi: 0, t: 214.5, ground: true, camera: c, shoulder: lean, shoulderAt: AkaneFig.SHOULDER_REST?.(a.x, a.z, { y: a.y }), ...BARE });
            const her = () => AkaneFig.draw(g, camOf(c, a.y), a.x, a.z, Lr(a.x, a.y + 0.5, a.z), { view: 'sit', t: 214.5, phones: 1, lean, y: a.y, camera: c });
            // (the nearer one last)
            if (cams.alone) fig();
            else if (Math.hypot(c.eye[0] - a.x, c.eye[2] - a.z) < Math.hypot(c.eye[0] - r.x, c.eye[2] - r.z)) { fig(); her(); } else { her(); fig(); }
            // (debug: her temple's rest, a cyan dot)
            const q = AkaneFig.SHOULDER_REST?.(a.x, a.z, { y: a.y });
            if (q) { const p = camOf(c)(q[0], q[1], q[2]); g.fillStyle = '#00e5ff'; g.beginPath(); g.arc(p[0], p[1], 5, 0, 6.3); g.fill(); }
            return;
        }
    }
    Motion.scene({
        fps: 24, duration: 321, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'sets/skyev.js', DIR + 'sets/journey.js', DIR + 'sets/night.js', DIR + 'sets/air.js', DIR + 'sets/videoshop.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js', DIR + 'cast/akanefig.js', DIR + 'cast/akanesolo.js', DIR + 'cast/pairnight.js', DIR + 'cast/pairsky.js', DIR + 'cast/pairair.js',
            DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js', DIR + 'segments/gaze.js',
            DIR + 'segments/open.js', DIR + 'segments/shop.js', DIR + 'segments/b1-intro-a.js', DIR + 'segments/counter.js', DIR + 'segments/street.js', DIR + 'segments/introb.js', DIR + 'segments/verse1.js', DIR + 'segments/chorus1.js', DIR + 'segments/link.js', DIR + 'segments/verse2.js', DIR + 'segments/chorus2.js', DIR + 'segments/solo.js', DIR + 'segments/verse3.js', DIR + 'segments/chorus3.js', DIR + 'segments/outro.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }, { family: 'Titan One', src: 'fonts/TitanOne-latin.woff2' }],
        audio: { mix: 'private/song.mp3' },

        setup() {
            const film = Board.film();
            this.shots = film.list; // the review's and the player's shot list: whatever is registered
            return { film };
        },
        draw(g, t, env) {
            Cel.begin(g, env);
            if (t >= 305) return devShot(g, t, env);
            env.state.film.segAt(t).draw(g, t, env);
        },
        post(ctx, t, env) {
            if (t >= 305) return CelFilm.post(ctx, t, env, { look: 'print' });
            const film = env.state.film, seg = film.segAt(t);
            if (!seg.board) CelFilm.post(ctx, t, env, { look: 'print', ...seg.post(t) });
            Board.label(ctx, t, env, film.shotAt(t));
        },
    });
})();
