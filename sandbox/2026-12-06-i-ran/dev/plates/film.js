// i-ran · the film on plates: what the film's scene and every dev scene of a batch of plates are
// built from. A scene file reads this one and calls
//   PlateFilm({ plates: ['010', ...], shots: ['010', ...], label: true })
// plates: the files of plates/ it needs; shots: the files of shots/ (a shot's file registers its
// segment with Plate.shot). A second nobody has drawn shows black leader with its bar number.
// label: the shot's key, name and time burnt in at the bottom (dev scenes only).
function PlateFilm(o) {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    let segs = [];
    const files = (dir, ids) => ids.map((id) => DIR + dir + '/' + id + '.js');
    // (a cut's time is written to four decimals: the frame on the cut is the new shot's, to a thousandth)
    const segAt = (t) => segs.filter((s) => t >= s.from - 1e-3 && t < s.to - 1e-3).pop() ?? Stage.leader;
    Motion.scene({
        fps: 24, duration: 304.5, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'segments/seg.js', DIR + 'cast/plate.js', DIR + 'plates/timeline.js',
            ...files('plates', o.plates), ...(o.uses ?? []), ...files('shots', o.shots),
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }, { family: 'Titan One', src: 'fonts/TitanOne-latin.woff2' }],
        audio: { mix: 'private/song.mp3' },
        setup() {
            segs = Object.values(Seg).sort((p, q) => p.from - q.from);
            this.shots = segs.flatMap((s) => s.shots);
            return {};
        },
        draw(g, t, env) {
            Cel.begin(g, env);
            segAt(t).draw(g, t, env);
        },
        post(ctx, t, env) {
            const seg = segAt(t);
            CelFilm.post(ctx, t, env, { look: 'cel', ...seg.post(t) });
            if (!o.label || !seg.shots) return;
            const k = env.width / 1440 || ctx.canvas.width / 1440;
            ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0);
            ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 1044, 1440, 36);
            ctx.fillStyle = '#fff'; ctx.font = '22px monospace';
            ctx.fillText((seg.plate ?? '') + ' · ' + seg.shots[0][2] + ' · ' + seg.from.toFixed(2) + '–' + seg.to.toFixed(2) + ' s · t ' + t.toFixed(2), 16, 1070);
            ctx.restore();
        },
    });
}
