// i-ran · dev · Riku in intro B (bars 25–57, 41.92–93.91 s), each of his shots on its own time in
// the film, over whatever the sets have of that view (sets/avenue.js 'title', 'side', 'low'; the
// road's, the crossing's and the store's where they are in; a soft stand-in where not). The lead's
// title, credits and cuts are not here: this sheet judges the figure.
//   41.92–48.41  the title: he walks towards us down the avenue's near mouth (Avenue 'title')
//   48.41–51.64  the walk in profile (Avenue's rig 'side'), and 53.25–54.88
//   51.64–53.25  the trainers (Avenue's rig 'low')
//   54.88–56.51  (the reels: the lead's) here the profile walk goes on, for a longer clip
//   58.13–59.75  his face nodding, eyes closed (RikuFig.face: #08's head, on a soft dusk street)
//   74.37–76.00  the tap on the walkman (Walkman's hip view)
//   80.89–84.13  at the level crossing's barrier, nodding (three-quarter front, from across the tracks)
//   84.13–93.91  from behind, small: over the crossing, down the night road, up to the store's doors
//   (past 93.91, dev only: the heads close at 94–99; 99–105.5 the front walk for four bars)
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-walk2/scene.js --at 45,49.5 --size 1440
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-walk2/scene.js --from 48.41 --to 54.9 --size 960
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const B = (n, k) => Song.B(n, k);
    // the walk: a step on every measured beat, 0.62 m a step (RikuFig.walkAt); the pans' camera z
    // slides by the same distance, so his planted feet stay put on the paving (Avenue.sideZ's
    // constant speed would let them slip by the beats' wander); at bar 32 it is where sideZ has it
    const RX = -0.6, W = (t) => RikuFig.walkAt(t, 25);
    const panZ = (t) => 1.5 - (W(t).dist - W(B(32)).dist);
    // a set's camera as the figures want it: (x, y, z) → [X, Y, s] with .eye
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    const avL = (x, z, y = 1) => (col, k) => Avenue.under(col, 1, x, z, y, k);
    const raw = () => globalThis.__raw;
    globalThis.__probe = false;
    // the light his cels are shaded by, the way towards it in the world: the avenue's roof and the
    // lit shops behind the camera, from the upper left of the frame in the pans
    const LIGHT_PAN = [-0.5, 0.75, -0.3];
    // ---- 41.92–48.41: the title (Avenue 'title'): standing where he pressed PLAY, nodding; from
    // bar 28 walking towards us (RikuFig.walker: the call the lead's titleShot makes)
    function title(g, env, t) {
        const c = Avenue.cam('title');
        Avenue.back(g, env, 'title', t, { lit: 1 });
        RikuFig.walker(g, camOf(c), { t, camera: c, L: (x, z) => avL(x, z, 0.9) });
    }
    // ---- the pan: he walks in place at the frame's middle, the avenue slides behind him
    function pan(g, env, t) {
        const zc = panZ(t), w = W(t), c = Avenue.sideBack(g, env, 'side', t, { z: zc, layer: 'back' });
        RikuFig.draw(g, camOf(c), RX, zc, avL(RX, zc), { psi: Math.PI, walk: { ph: w.ph, stride: w.stride }, bag: true, camera: c, light: LIGHT_PAN, hp: { k: 1 }, nod: RikuFig.nodAt(t), floor: true });
        Avenue.sideBack(g, env, 'side', t, { z: zc, layer: 'fore' });
    }
    function low(g, env, t) {
        const zc = panZ(t), w = W(t), c = Avenue.sideBack(g, env, 'low', t, { z: zc, layer: 'back' });
        RikuFig.draw(g, camOf(c), RX, zc, avL(RX, zc), { psi: Math.PI, walk: { ph: w.ph, stride: w.stride }, bag: true, camera: c, light: LIGHT_PAN, hp: { k: 1 }, floor: true });
        Avenue.sideBack(g, env, 'low', t, { z: zc, layer: 'fore' });
    }
    // ---- 58.13–59.75: his face close (RikuFig.face), the station road behind him soft: the road's
    // pan painted on a scratch canvas, blown up and blurred (a stand-in for the lead's background)
    let scratch = null;
    function streetBehind(g, env, t) {
        const k = env.k, Wd = Math.round(1440 * k), Hd = Math.round(1080 * k);
        if (!scratch) scratch = document.createElement('canvas');
        if (scratch.width !== Wd || scratch.height !== Hd) { scratch.width = Wd; scratch.height = Hd; }
        const sg = scratch.getContext('2d');
        sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, Wd, Hd); sg.setTransform(k, 0, 0, k, 0, 0);
        Road.back(sg, env, 'pan', t, { layer: 'back' });
        g.save(); g.filter = `blur(${(22 * k).toFixed(1)}px)`; g.translate(720, 640); g.scale(1.9, 1.9); g.translate(-720, -560); g.drawImage(scratch, 0, 0, 1440, 1080); g.restore();
    }
    const faceShot = (g, env, t) => {
        const C = RikuFig.face(g, env, t, { back: streetBehind });
        if (globalThis.__probe) { const z = Road.Z(t), w = RikuFig.walkAt(Song.twos(t, B(35)), 25), cf = (X, Y, Z) => { const q = C.P({ x: X, y: Y, z: Z }); return [q.x, q.y, q.s]; }; cf.eye = C.eye; const r = RikuFig.draw(null, cf, -0.6, z, (c) => c, { psi: Math.PI, walk: { ph: w.ph, stride: w.stride }, camera: C, measure: true }); g.fillStyle = '#ff0'; g.font = '28px monospace'; g.fillText('z ' + z.toFixed(3) + ' ph ' + w.ph.toFixed(3) + ' eye ' + r.eye.map((v) => v.toFixed(0)).join(','), 20, 40); }
    };
    // ---- dev only (94–100 s, past the film's 93.91): his heads close, to judge each drawing big:
    // from in front, 15° to his left, in profile; the avenue's light, a plain ground
    const close = (yawDeg, walkT = null, d = 1.25, f = 1500, ty = 1.5) => (g, env, t) => {
        g.fillStyle = '#cbbfae'; g.fillRect(0, 0, 1440, 1080);
        const a = (yawDeg * Math.PI) / 180, x = 0, z = 0, e = [x - d * Math.sin(a) * -1, 1.45, z - d * Math.cos(a)];
        const c = CelPaint.camera({ eye: e, target: [x, ty, z], f, cx: 720, cy: 560 });
        const w = walkT == null ? null : W(walkT);
        RikuFig.draw(g, camOf(c), x, z, avL(0.0, 2.0), { psi: Math.PI, ...(w ? { walk: { ph: w.ph, stride: w.stride } } : { on: 1 }), bag: true, camera: c, light: [-0.4, 0.75, -0.55], hp: { k: 1 } });
    };
    // ---- dev only (99–105.5 s): the front walk for four bars, on the title's set and clock: he sets
    // off on bar 25 instead of 28 (walker's setoff), so he walks the whole way towards the camera
    const FW = 99;
    function frontWalk(g, env, t) {
        const tf = B(25) + (t - FW), c = Avenue.cam('title');
        Avenue.back(g, env, 'title', tf, { lit: 1 });
        RikuFig.walker(g, camOf(c), { t: tf, camera: c, setoff: 25, L: (x, z) => avL(x, z, 0.9) });
    }
    let SHOTS = null;
    const list = () => [
        [B(25), B(29), 'title', title],
        [B(29), B(31), 'pan', pan],
        [B(31), B(32), 'trainers', low],
        [B(32), B(35), 'pan', pan],
        [B(35), B(36), 'face', faceShot],
        [94, 95, 'front close', close(0)],
        [95, 96, 'left 15 close', close(-15)],
        [96, 97, 'profile close', close(90, 50.0)],
        [97, 98, 'left 40 close', close(-40)],
        [98, 99, 'front far', close(5, null, 17, 1150, 0.9)],
        [FW, FW + B(29) - B(25), 'front walk', frontWalk],
    ];
    Motion.scene({
        fps: 24, duration: 105.6, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            SHOTS = SHOTS ?? list();
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
            if (!s) { g.fillStyle = '#222'; g.fillRect(0, 0, 1440, 1080); return; }
            s[3](g, env, t);
        },
        post(ctx, t, env) { if (!raw()) CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
