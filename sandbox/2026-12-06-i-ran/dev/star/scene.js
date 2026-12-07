// i-ran · dev · the falling star's spacing chart: its place at every frame over the shot's own
// picture (a dot a frame, a ring every half second with its time), to judge the motion on a still:
// where the dots crowd it is slow, where they part it is fast.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/star/scene.js --at 0 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/', ST = 'styles/cel-anime/';
    Motion.scene({
        fps: 24, duration: 1, logical: [1440, 1080],
        uses: [ST + 'cel.js', ST + 'paint.js', ST + 'film.js', DIR + 'song.js', DIR + 'cast/gull.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'segments/seg.js', DIR + 'segments/open.js'],
        draw(g, t, env) {
            const d = Seg.open.dev, at = 3.6;
            Town.back(g, env, 'sky', at, { t0: 0, dur: 6.5 });
            for (let f = Math.round(d.star.IN * 24); f <= Math.round(d.star.LAND * 24) + 2; f++) {
                const [x, y] = d.fallAt(f / 24), half = f % 12 === 0;
                g.fillStyle = half ? '#201030' : '#0a7a4a';
                g.beginPath(); g.arc(x, y, half ? 7 : 3.2, 0, 6.2832); g.fill();
                if (half) { g.font = '17px monospace'; g.fillText((f / 24).toFixed(1), x + 12, y - 8); }
            }
        },
    });
})();
