// Aurora · the complete, unlabelled cut. dev/introb keeps the labelled work print.
// From the repo root, with the original album recording in private/song.mp3:
// node engine/render.mjs sandbox/2026-12-06-i-ran/scene.js --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 7304 / 24, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', 'styles/cel-anime/trace.js',
            DIR + 'cast/cels/riku-close.js', DIR + 'cast/cels/riku-back.js', DIR + 'cast/cels/riku-seat.js', DIR + 'cast/cels/riku-window.js', DIR + 'cast/phonescel.js', DIR + 'cast/rikucel.js', DIR + 'cast/cels/akane-close.js', DIR + 'cast/cels/akane-box.js', DIR + 'cast/cels/akane-window.js', DIR + 'cast/akanecel.js', DIR + 'cast/cels/pair-air.js', DIR + 'cast/paircel.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/shopfronts.js', DIR + 'sets/crossing.js', DIR + 'sets/videoshop.js', DIR + 'sets/journey.js', DIR + 'sets/night.js', DIR + 'sets/skyev.js', DIR + 'sets/air.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js', DIR + 'cast/rikuclose.js', DIR + 'cast/akanefig.js', DIR + 'cast/akanesolo.js', DIR + 'cast/pairnight.js', DIR + 'cast/pairsky.js', DIR + 'cast/pairair.js',
            DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js', DIR + 'segments/gaze.js',
            DIR + 'cast/stride.js', DIR + 'cast/plate.js', DIR + 'cast/stills/046.js', DIR + 'cast/stills/048.js', DIR + 'cast/stills/049.js', DIR + 'segments/open.js', DIR + 'segments/shop.js', DIR + 'segments/b1-intro-a.js', DIR + 'segments/counter.js', DIR + 'segments/street.js', DIR + 'segments/introb.js', DIR + 'segments/verse1.js', DIR + 'segments/chorus1.js', DIR + 'segments/link.js', DIR + 'segments/verse2.js', DIR + 'segments/chorus2.js', DIR + 'segments/solo.js', DIR + 'segments/verse3.js', DIR + 'segments/chorus3.js', DIR + 'segments/souvenir.js', DIR + 'segments/outro.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }, { family: 'Titan One', src: 'fonts/TitanOne-latin.woff2' }],
        audio: { mix: 'private/song.mp3' },

        setup() {
            Board.state.label = false;
            const film = Board.film();
            // Resolve the edit with the same clock as playback. The early
            // pencil tests overlap finished shots and some cuts are between
            // frames. Rounding each endpoint separately shifts PLAY by a frame.
            this.shots = [];
            let previous;
            for (let frame = 0; frame < this.duration * this.fps; frame++) {
                const t = frame / this.fps;
                const shot = film.segAt(t).shots?.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
                if (!shot) throw new Error('Missing shot at frame ' + frame);
                if (shot === previous) continue;
                if (previous) this.shots.at(-1)[1] = t;
                this.shots.push([t, this.duration, shot[2]]);
                previous = shot;
            }
            return { film };
        },
        draw(g, t, env) {
            Cel.begin(g, env);
            env.state.film.segAt(t).draw(g, t, env);
        },
        post(ctx, t, env) {
            const film = env.state.film, seg = film.segAt(t);
            if (!seg.board) CelFilm.post(ctx, t, env, { look: 'cel', ...seg.post(t) });
        },
    });
})();
