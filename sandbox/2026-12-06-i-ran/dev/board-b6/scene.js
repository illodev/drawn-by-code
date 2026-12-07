// The animatic's stretch b6 on its own: verse 3, chorus 3 and the third stop (bars 133–165). The rest of the film is black leader here;
// times are the film's (the song's seconds).
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/board-b6/scene.js --at <seconds,…> --size 960
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 304.5, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', DIR + 'song.js', DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js', DIR + 'segments/b6-verse-3.js'],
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
