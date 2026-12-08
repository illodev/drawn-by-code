// i-ran · dev · where the PLAY finger lands: the film's #09 frame at the press, with the key's
// top (red), the index's round end (blue) and its pad (green) projected over it.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/play-press/scene.js --at 0 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 1, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/videoshop.js', DIR + 'cast/walkman.js',
            DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js', DIR + 'segments/gaze.js',
            DIR + 'segments/open.js', DIR + 'segments/shop.js', DIR + 'segments/b1-intro-a.js', DIR + 'segments/counter.js', DIR + 'segments/street.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        setup() { return { film: Board.film() }; },
        draw(g, t, env) {
            Cel.begin(g, env);
            const T = Song.INTRO.fill + 0.03;
            env.state.film.segAt(T).draw(g, T, env);
            const st = Walkman.state(T, Song.INTRO.fill), fr = Walkman.frame(st), k = Walkman.key('play', st.play, fr), C = Walkman.cam();
            const arm = Seg.street.pressArm(Song.INTRO.fill - 40.3, st.play, fr), B = Hand3.build(arm), tip = B.tips.index;
            const dot = (p, col) => { const q = C.fn(...p); g.fillStyle = col; g.beginPath(); g.arc(q[0], q[1], 3, 0, 7); g.fill(); };
            dot(k.top, '#ff0000'); dot(tip.at, '#0040ff'); dot(tip.pad, '#00c000');
            g.fillStyle = '#000'; g.font = '20px monospace';
            g.fillText(`key ${k.top.map((v) => v.toFixed(4))}  end ${tip.at.map((v) => v.toFixed(4))}  r ${tip.r.toFixed(4)}`, 20, 40);
        },
    });
})();
