// The animatic's stretch b3 on its own: verse 1, chorus 1 and the first stop (bars 57–81; bars 65–70 are the finished shots of gaze.js, black leader here). The rest of the film is black leader here;
// times are the film's (the song's seconds).
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/board-b3/scene.js --at <seconds,…> --size 960
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 304.5, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', DIR + 'song.js', DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js', DIR + 'segments/b3-verse-1.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        audio: { mix: '../../private/song.mp3' },
        setup() {
            const film = Board.film();
            this.shots = film.list;
            return { film };
        },
        draw(g, t, env) {
            Cel.begin(g, env);
            env.state.film.segAt(t).draw(g, t, env);
        },
        post(ctx, t, env) {
            Board.label(ctx, t, env, env.state.film.shotAt(t));
        },
    });
})();
