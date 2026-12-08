// i-ran · dev · his right arm in the walkman's hip close-up (RikuFig.reelsArm, RikuFig.tapArm),
// staged as the lead's segments/introb.js hipWalk stages it (the step's sink and the hips' tilt,
// the road behind, softened), on the film's own seconds:
//   54.88–56.51  bar 33, the reels: the arm swings past between us and the walkman
//   74.37–76.00  bar 45, the tape: two taps on the door with index and middle (beats 2 and 3)
// (the reels' slowing and the picture's wobble are the lead's: not here)
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-walk2/hip/scene.js --at 55.1,55.3 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const B = (n, k) => Song.B(n, k), twos = (t, a) => Song.twos(t, a);
    let scratch = null;
    const DBG = true;
    const beatLen = () => (Song.bar(29) - Song.bar(25)) / 16;
    function stepAt(t, from) {
        const ph = (twos(t, from) - from) / beatLen(), u = ph - Math.floor(ph);
        return { beats: ph, sink: 0.5 + 0.5 * Math.cos((u - 0.12) * 2 * Math.PI), turn: (Math.floor(ph) % 2 ? 1 : -1) * Math.sin(Math.PI * u) };
    }
    function roadBehind(g, env, t) {
        const k = env.k, W = Math.round(1440 * k), H = Math.round(1080 * k);
        if (!scratch) scratch = document.createElement('canvas');
        if (scratch.width !== W || scratch.height !== H) { scratch.width = W; scratch.height = H; }
        const sg = scratch.getContext('2d');
        sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, W, H); sg.setTransform(k, 0, 0, k, 0, 0);
        Road.back(sg, env, 'pan', t, { layer: 'back' });
        g.save(); g.filter = `blur(${(16 * k).toFixed(1)}px)`; g.translate(720, 703); g.scale(2.28, 2.28); g.translate(-720, -540); g.drawImage(scratch, 0, 0, 1440, 1080); g.restore();
    }
    // (tuning: variants of the tap's placement, each held at the first tap, at 76.0 + 0.25·i)
    const VARS = [
        {},
        { at: [0.004, 0.04], dir: [0, -1, 0.25], k: 0.9, swivel: [0.75, -0.45, -0.5] },
        { at: [0.004, 0.04], dir: [0, -1, 0.5], k: 0.55, swivel: [0.6, -0.6, -0.5] },
        { at: [0.004, 0.04], dir: [0, -1, 0.0], k: 0.7, swivel: [0.9, -0.3, -0.3] },
    ];
    function hip(g, env, t, from, tap, dev) {
        const { sink, turn, beats } = stepAt(t, from), z = Road.Z(t);
        const st = { ...Walkman.state(t, B(25)), back: false, L: Road.light(-0.6, z, 0.95, t) };
        g.save(); g.translate(0, -7 * sink); roadBehind(g, env, t); g.restore();
        g.save(); g.translate(640, 660); g.rotate(0.007 * turn); g.translate(-640, -660 + 16 * sink);
        const fr = Walkman.hip(g, env, t, st).frame, arm = { frame: fr, cam: Walkman.cam(), L: st.L, beats, from };
        const A = tap ? RikuFig.tapArm(g, env, t, arm) : RikuFig.reelsArm(g, env, t, arm);
        if (DBG && A) {
            const c = Walkman.cam(), F = fr, pts = { sh: A.shoulder, el: A.elbow, wr: A.wrist, wo: F.o };
            g.font = '22px monospace'; g.fillStyle = '#ff0';
            let yy = 30;
            for (const k in pts) { const p = pts[k], q = c.fn(...p); g.fillRect(q[0] - 5, q[1] - 5, 10, 10); g.fillText(k + ' ' + p.map((v) => v.toFixed(3)).join(',') + ' -> ' + q[0].toFixed(0) + ',' + q[1].toFixed(0), 20, (yy += 26)); }
            g.fillText('beats ' + beats.toFixed(3) + ' N ' + F.N.map((v) => v.toFixed(2)).join(','), 20, (yy += 26));
        }
        g.restore();
    }
    Motion.scene({
        fps: 24, duration: 77, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
        ],
        draw(g, t, env) {
            Cel.begin(g, env);
            if (t >= B(33) - 1e-6 && t < B(34) - 1e-6) hip(g, env, t, B(33), false);
            else if (t >= B(45) - 1e-6 && t < B(46) - 1e-6) hip(g, env, t, B(45), true);
            else if (t >= B(46) - 1e-6 && t < 77) { const i = Math.min(3, Math.floor((t - B(46)) * 4)), t0 = B(45) + 2 * beatLen(); hip(g, env, t0, B(45), true, VARS[i]); }
            else { g.fillStyle = '#222'; g.fillRect(0, 0, 1440, 1080); }
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
