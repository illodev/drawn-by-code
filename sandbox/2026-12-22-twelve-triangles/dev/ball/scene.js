// The golden ball. 0–3 she meets herself (far, near, cheek, touching) · 10–17 eight frames of the
// last approach · 20–23 the hoist · 24–25 the tower · 30–37 putting it on · 40–47 eight frames of
// that · 50–57 taking it off · 60–63 the same from the side and behind · 64, 65 the
// glass with a hole and with a clip · 66 half a ball on its rope · 70–77 eight frames of taking it off.
// node engine/render.mjs …/dev/ball/scene.js --at 0,1,2,3 --size 720
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
const ez = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }, unit = (a) => a.map((v) => v / Math.hypot(...a)), mixv = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
function blank(bar) { const nil = () => EarlyCG.soup(); return { t: Score.T(bar), bar, ground: [], still: [], cast: [], live: nil(), people: nil(), loose: nil(), air: nil(), lines: EarlyCG.wires(), xray: EarlyCG.wires(), mirrorAt: null, inside: '#4a3560', cam: null }; }
const round = (az, d = 5.6, y = 1.55, o = {}) => ({ eye: [-1.62 + d * Math.sin(az), y, 1.4 + d * Math.cos(az)], at: [-1.62, 1.16, 1.4], fov: 0.44, ...o });
// she comes up to the metal: her face to it, then her cheek
function facing(F, gap, s, o = {}) {
    const C = Ball.REST, P = Tris.stand({ guitar: 'none', hands: { R: Tris.rest(-1), L: Tris.rest(1) }, ...o });
    if (s !== null) Tris.walk(P, s);
    return Ball.lay(P, C, unit([1, 0.04, 0.12]), { side: 'front', gap });
}
function cheek(F, gap, o = {}) {
    const C = Ball.REST, P = Tris.stand({ guitar: 'none', hands: { L: Tris.rest(1) }, ...o });
    Ball.lay(P, C, Ball.rim(C, F.cam.eye, 0.35), { side: 'R', gap });
    return Ball.palm(P, 'R', C, unit([0.34, 0.8, 0.5]), gap * 0.6, { fingers: [-1, 0.25, 0.1] });
}
const SHOTS = {
    0: (F) => { F.cam = round(0.42, 6.4, 1.6, { at: [-1.4, 1.1, 1.4] }); Ball.meet(F, facing(F, 0.95, 0.35)); },
    1: (F) => { F.cam = round(0.36); Ball.meet(F, facing(F, 0.28, null, { look: [0, -0.1] })); },
    2: (F) => { F.cam = round(0.12); Ball.meet(F, cheek(F, 0.1, { look: [-0.9, 0.1] })); },
    3: (F) => { F.cam = round(0); Ball.meet(F, cheek(F, 0, { look: [-0.4, -0.3], lid: 0.55 })); },
};
for (let k = 0; k < 8; k++) SHOTS[10 + k] = (F) => { const u = ez(k / 7); F.cam = round(0.1 * (1 - u)); Ball.meet(F, cheek(F, 0.22 * (1 - u), { look: [-0.9 + 0.5 * u, 0.1 - 0.4 * u], lid: 1 - 0.45 * u })); };
[0.35, 1.4, 4, 9].forEach((h, k) => (SHOTS[20 + k] = (F) => {
    const p = [-2.4, Ball.R + h, 1.4]; F.bar = -9 + 0.4 * k; F.cam = { eye: [p[0] + 0.7, p[1] - 0.1, p[2] + 4.4], at: [p[0] + 0.25, p[1] - 0.12, p[2]], fov: 0.52 };
    const P = Tris.stand({ p: [-0.95, 0, 1.45], yaw: -0.9, guitar: 'none', tilt: [-0.22 - 0.1 * k, 0, 0], look: [-0.3, 1], hands: { R: { p: [-0.7, 1.5 + 0.1 * k, 0.5], r: [-0.4, 0, 0.3], curl: 0.1, spread: 1 }, L: Tris.rest(1) } }); Ball.meet(F, P, { p }); Ball.rope(F.lines, p, [p[0], p[1] + 9, p[2]]);
}));
SHOTS[24] = (F) => { F.bar = 125.5; const p = Ball.TOP, e = [p[0] - 2.3, p[1] + 0.64, p[2] + 0.31]; F.cam = { eye: e, at: [e[0] + 1.31, e[1] - 0.9, e[2] + 0.56], fov: 1.02 }; Ball.meet(F, Tris.play(Tris.stand(), 1.3), { p, grow: 3.5 }); };
SHOTS[25] = (F) => { F.bar = -7; const p = Ball.TOP; F.cam = { eye: [p[0] + 0.2, p[1] + 2.3, p[2] - 1.0], at: [p[0] + 0.7, p[1] - 1.5, p[2] + 1.6], fov: 1.1 }; Ball.meet(F, Tris.stand({ guitar: 'none', hands: { R: Tris.rest(-1), L: Tris.rest(1) }, look: [-0.6, 1] }), { p, grow: 1.7 }); };
// bar 30: riding the load, she grows in the metal · 27..29 she steps out of the ball at bar 121
SHOTS[26] = (F) => { F.bar = 30.4; F.t = Score.T(30); const p = [0.1, 1.75, -2.6]; F.cam = { eye: [1.9, 2.15, 0.6], at: [0.1, 1.7, -2.6], fov: 0.72 }; Ball.meet(F, Tris.stand({ yaw: 3.3 }), { p, grow: 1.5 }); };
[0.55, 0.95, 1.5].forEach((x, k) => (SHOTS[27 + k] = (F) => { F.bar = 121; F.t = Score.T(121); F.cam = { eye: [2.6, 1.8, 6.4], at: [0.4, 1.3, 0], fov: 0.5 }; Ball.meet(F, Tris.stand({ p: [x, 0, 0.35 * x], yaw: 0.5 }), { p: [0, 1.24, 0] }); }));
// 64, 65 the glass with a hole in the square and with a clip · 66 half a ball on its rope ·
// 4..7 from her face to her cheek
SHOTS[64] = (F) => { F.cam = round(0.12); Ball.meet(F, cheek(F, 0.1)); F.hole = [-2.4, 1.4, 0.8, -0.35]; };
SHOTS[65] = (F) => { F.cam = round(0.12); Ball.meet(F, cheek(F, 0.1)); F.clip = [0, 1, 0, 1.35]; };
SHOTS[66] = (F) => { F.cam = { eye: [-0.4, 2.2, 6], at: [-0.4, 1.5, 0], fov: 0.6 }; const p = [-1.2, 1.6, 0], tilt = [0, 0.3]; Ball.draw(F, { p, tilt, spin: 0.4, rings: 9 }); Ball.rope(F.lines, p, [-1.2, 5, 0], { tilt }); };
const wearing = (bar, up, cam) => (F) => {
    F.bar = bar; F.t = Score.T(Math.floor(bar)) + (Score.T(Math.floor(bar) + 1) - Score.T(Math.floor(bar))) * (bar % 1); F.cam = cam ?? { eye: [0.55, 1.75, 6.6], at: [0.05, 1.32, 0], fov: 0.5 };
    const P = Tris.play(Tris.stand(), bar * 4); Ball.dress(F, P); const n = Ball.wear(blank(bar), P, Ball.progress(F.t), { up });
    if (up && F.her !== Score.count(F.t)) console.log(bar, 'her', F.her, Score.count(F.t));
    if (n !== Math.round(Score.n('ball', F.t))) throw new Error(`rings: ${n} drawn, the score says ${Score.n('ball', F.t)}`);
};
[31.05, 31.3, 31.55, 31.8, 32.05, 32.3, 32.55, 32.8].forEach((b, k) => (SHOTS[30 + k] = wearing(b, 0)));
for (let k = 0; k < 4; k++) SHOTS[4 + k] = (F) => { const u = ez((k + 0.5) / 4); F.cam = round(0.36 - 0.24 * u); const A = facing(F, 0.28, null, { look: [0, -0.1] }), B = cheek(F, 0.1, { look: [-0.9, 0.1] }); Ball.meet(F, Tris.blend(A, B, u)); };
for (let k = 0; k < 8; k++) { SHOTS[40 + k] = wearing(31.9 + k / 43, 0); SHOTS[70 + k] = wearing(120.12 + k / 43, 1); }
[119.4, 119.6, 119.85, 120.1, 120.35, 120.6, 120.8, 121].forEach((b, k) => (SHOTS[50 + k] = wearing(b, 1)));
[[1.57, 31.9], [2.6, 31.9], [1.57, 120.2], [-2.4, 120.2]].forEach(([a, b], k) => (SHOTS[60 + k] = (F) => { F.skip = ['leaves', 'trunk', 'orange*', 'basin', 'water', 'column', 'bowl', 'jets', 'lamp']; wearing(b, k > 1 ? 1 : 0, { eye: [5 * Math.sin(a), 1.9, 5 * Math.cos(a)], at: [0, 1.3, 0], fov: 0.6 })(F); }));
// every frame of the two changes of clothes: as many rings as the score says
function sweep() {
    let bad = 0, n = 0; const P = Tris.play(Tris.stand(), 1);
    for (const [a, b, up] of [[31, 33.1, 0], [119, 121, 1]]) for (let f = Math.ceil(Score.T(a) * Film.FPS); f <= Score.T(b) * Film.FPS; f++) { const t = f / Film.FPS, F = blank(-10), k = Ball.wear(F, P, Ball.progress(t), { up }); n++; if (k !== Math.round(Score.n('ball', t))) { bad++; console.log('rings', up, t.toFixed(3), k, Score.n('ball', t)); } }
    console.log(`rings: ${n} frames, ${bad} wrong`);
}
Motion.scene({
    fps: 1, duration: 80, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', ...['song.js', 'cast/tris.js', 'cast/folk.js', 'cast/people.js', 'cast/gang.js', 'set/plaza.js'].map((f) => DIR + f), ...['set/ball.js', 'score.js', 'look.js', 'film.js'].map((f) => DIR + f)],
    setup(env) { if (Ball.mesh().n !== 2592 || Ball.N !== 2592) throw new Error('the ball has ' + Ball.mesh().n); sweep(); return { R: EarlyCG.renderer(env) }; },
    draw(g, t, env) {
        const i = Math.floor(t + 0.01), F = blank(-10);
        (SHOTS[i] ?? SHOTS[0])(F, i); Plaza.draw(F, { skip: F.skip ?? [] });
        env.state.R.frame(g, { cam: F.cam, ground: F.ground, still: [...F.still, ...F.cast], shadowStill: F.cast, liveSet: F.loose, castSet: F.people, live: F.live, lines: F.lines, xray: F.xray, mirrorAt: F.mirrorAt, glass: F.glass, clip: F.clip, hole: F.hole, inside: F.inside, style: Look.at(F.bar), seed: i });
    },
});
