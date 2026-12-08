// i-ran · dev · Riku's two close-ups in verse 2 (cast/rikuclose.js): «His face» (bars 96–97,
// RikuFig.faceLit) and «In his eyes» (bar 103's second half, RikuFig.eyesClose), as the block
// segments/verse2.js plays them (its events, its background out of focus), under the film's finish.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/rikuclose/scene.js --at 158.3,159,159.7,170.6,171.1 --size 1440
(() => {
    const PROBE = [{"yaw": 40, "d": 1.05, "below": 0, "f": 2000, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0}, {"yaw": 40, "d": 1.05, "below": 0, "f": 2000, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0.2}, {"yaw": 40, "d": 1.05, "below": 0.25, "f": 2000, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0}, {"yaw": 40, "d": 1.05, "below": 0.25, "f": 2000, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0.2}, {"yaw": 40, "d": 1.05, "below": 0.62, "f": 2000, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0}, {"yaw": 40, "d": 1.05, "below": 0.62, "f": 2000, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0.2}, {"yaw": 40, "d": 1.2, "below": 0, "f": 2300, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0}, {"yaw": 40, "d": 1.2, "below": 0, "f": 2300, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0.2}, {"yaw": 40, "d": 1.2, "below": 0.25, "f": 2300, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0}, {"yaw": 40, "d": 1.2, "below": 0.25, "f": 2300, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0.2}, {"yaw": 40, "d": 1.2, "below": 0.62, "f": 2300, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0}, {"yaw": 40, "d": 1.2, "below": 0.62, "f": 2300, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0.2}, {"yaw": 40, "d": 2.4, "below": 0, "f": 4560, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0}, {"yaw": 40, "d": 2.4, "below": 0, "f": 4560, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0.2}, {"yaw": 40, "d": 2.4, "below": 0.25, "f": 4560, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0}, {"yaw": 40, "d": 2.4, "below": 0.25, "f": 4560, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0.2}, {"yaw": 40, "d": 2.4, "below": 0.62, "f": 4560, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0}, {"yaw": 40, "d": 2.4, "below": 0.62, "f": 4560, "at": [640, 380], "light": [0, -0.5, 1], "nod": 0.2}];
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 304.5, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'sets/videoshop.js', DIR + 'sets/journey.js', DIR + 'sets/night.js', DIR + 'sets/skyev.js', DIR + 'sets/air.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js', DIR + 'cast/rikuclose.js', DIR + 'cast/akanefig.js', DIR + 'cast/akanesolo.js', DIR + 'cast/pairnight.js', DIR + 'cast/pairsky.js', DIR + 'cast/pairair.js',
            DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js', DIR + 'segments/gaze.js',
            DIR + 'segments/open.js', DIR + 'segments/shop.js', DIR + 'segments/b1-intro-a.js', DIR + 'segments/counter.js', DIR + 'segments/street.js', DIR + 'segments/introb.js', DIR + 'segments/verse1.js', DIR + 'segments/chorus1.js', DIR + 'segments/link.js', DIR + 'segments/verse2.js', DIR + 'segments/chorus2.js', DIR + 'segments/solo.js', DIR + 'segments/verse3.js', DIR + 'segments/chorus3.js', DIR + 'segments/outro.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }, { family: 'Titan One', src: 'fonts/TitanOne-latin.woff2' }],
        setup() {
            const film = Board.film();
            this.shots = film.list;
            return { film };
        },
        draw(g, t, env) {
            Cel.begin(g, env);
            RikuFig._dev = { diag: true };
            env.state.film.segAt(t).draw(g, t, env);
        },
        post(ctx, t, env) {
            const film = env.state.film, seg = film.segAt(t);
            if (!seg.board) CelFilm.post(ctx, t, env, { look: 'print', ...seg.post(t) });
        },
    });
})();
