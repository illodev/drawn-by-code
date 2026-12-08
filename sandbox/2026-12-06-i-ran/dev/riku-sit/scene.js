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
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    let closeCam = null;
    function devShot(g, t, env) {
        const BEAT = 60 / 147.7, tt = Math.floor(t * 12 + 1e-6) / 12;
        if (t < 307) {
            g.fillStyle = '#26315f'; g.fillRect(0, 0, 1440, 1080);
            if (!closeCam) closeCam = CelPaint.camera({ eye: [-1.6, 1.25, 0], target: [0, 1.15, 0], f: 1500, cx: 1440 / 2 - 60, cy: 1080 / 2 });
            const L = (col, k) => Road.light(-0.6, -170, 1, Song.B(75.5))(col, k), s0 = tt >= 306.6 ? 306.6 : 305.6;
            return RikuFig.run(g, camOf(closeCam), 0, 0, L, { psi: 0, ph: ((tt - 305) / BEAT) / 2, camera: closeCam, phones: false, walkman: false, mouth: 'open', hairWind: 1, sweat: tt - s0 });
        }
        const c = Crossing.cam('road'), x = 0.62, z = -123.9, T80 = Song.B(80);
        Crossing.back(g, env, 'road', T80, {});
        { const cc = camOf(c); console.log('DBG eye', JSON.stringify(cc.eye), 'own', JSON.stringify([cc.eye[0] - x, cc.eye[1], cc.eye[2] - z])); }
        RikuFig.run(g, camOf(c), x, z, (col, k) => Crossing.under('road', col, x, z, T80, k), { psi: 0, ph: 0.3, camera: c, phones: false, walkman: false, look: 1, lookYaw: 2.3, postcard: t >= 308 ? true : [{ ph: 0.54, pump: 1.6 }, { ph: 0.54, pump: 1.6, lookTwist: 0.55 }, { ph: 0.54, pump: 1.9, lookTwist: 0.55 }, { ph: 0.5, pump: 1.6, lookTwist: 0.55 }][Math.min(3, Math.floor((t - 307) * 4 + 1e-6))] });
    }
    Motion.scene({
        fps: 24, duration: 309, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'sets/videoshop.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js', DIR + 'cast/akanefig.js',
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
