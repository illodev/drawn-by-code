// (scratch probe: the mat's light on her paints; removed before the report)
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 1, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'cast/walkman.js',
            DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'cast/akanefig.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            g.fillStyle = '#808080'; g.fillRect(0, 0, 1440, 1080);
            const tt = Song.B(76) + 0.6, cols = ['#f4d9d8', '#e1baae', '#b6fdf1', '#8fdfd1', '#a04e36', '#fbf7ee'], ks = [-0.5, 0, 0.3, 0.6, 1];
            cols.forEach((c, i) => ks.forEach((k, j) => { const v = Crossing.under('mat', c, -7.55, -204.75, tt, k); g.fillStyle = CelPaint.css(v); g.fillRect(40 + j * 120, 40 + i * 120, 110, 110); }));
            const out = [];
            cols.forEach((c) => out.push(ks.map((k) => Crossing.under('mat', c, -7.55, -204.75, tt, k).map(Math.round).join(',')).join(' | ')));
            g.fillStyle = '#000'; g.font = '20px monospace'; out.forEach((s, i) => g.fillText(cols[i] + ' ' + s, 700, 80 + i * 40));
            [-205.8, -205.4, -205.0, -204.75, -204.4, -204.0, -203.0].forEach((z, i) => { const a = Crossing.under('mat', '#f4d9d8', -7.55, z, tt, 0.3), b = Crossing.under('mat', '#f4d9d8', -7.55, z, Song.B(70), 0.3), c2 = Crossing.under('mat', '#f4d9d8', -7.75, z, tt, 0.3); g.fillText(z + ' ' + a.map(Math.round) + ' | b70 ' + b.map(Math.round) + ' | x-7.75 ' + c2.map(Math.round), 40, 820 + i * 30); });
            g.fillText('front ' + Crossing.PLAN.XBAR.front + ' t ' + tt.toFixed(2), 40, 800);
        },
    });
})();
