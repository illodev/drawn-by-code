// c2's bench: the puppy hung by the nape, alone and large, from C12's own lens.
//   node tools/shot.mjs cast-c2 --at 0 --size 1600     183.10, 183.45 and 184.30 (Moves.limp, Moves.pelt, Moves.nape)
//   node tools/shot.mjs cast-c2 --at 1 --size 1600     from her side, from the other, from behind
//   node tools/shot.mjs cast-c2 --at 2 --size 1600     where its skin comes from (Moves.pelt { map })
//   node tools/shot.mjs cast-c2 --at 3 --size 1600     C31's machine in front: whole, held, broken on the road
{ const W = World, M = Moves, fr = (x) => x - Math.floor(x), { sin, PI, max } = Math, TAU = 2 * PI, SKY = ['#6a5ac0', '#8a4a3a', 0.2], LAMPS = [{ at: [-6.2, 1.0, 0], color: '#ff8a34', power: 2.6, reach: 9 }, { at: [-3, 1.5, 1.38], color: '#ffd9a0', power: 0.5, reach: 3 }];
const LOOK = () => M.inShade(-1), HOLD = { yaw: -0.72, roll: 0.24, drop: 15, gz: -3, side: 0.16, k: 0.16 };
// one pair, its nape at (X, Y) of the stage
const pair = (g, env, eye, to, mm, X, Y, ph, o = {}) => { const place = { x: 0, y: 0, z: 0.16, turn: 0 }, w = M.limp({ ...Run.pose(ph, 1180), jaw: 0.07, tongue: 0 }, ph, HOLD), q = M.both(place, w), U = W.UNIT, h = w.pup.hang.at, at = [(h[0] - 205) * U, h[1] * U, 0.16 + h[2] * U], c0 = W.look(eye, to, { mm, cx: 0, cy: 0 }), p = c0.at(...at), cam = W.look(eye, to, { mm, cx: X - p[0], cy: Y - p[1] }), k = { style: 'cel', res: env.k, lamps: LAMPS, sky: SKY, rimLight: 1.2 };
    const H = W.hound(null, cam, q.her, w.her, k), P = M.pelt(W.hound(null, cam, q.pup, w.pup, { ...k, ...LOOK(), who: 'puppy' }), o); Rig.together(g, [H, P].filter(Boolean), { shade: 0.45, color: [44, 20, 60], reach: 7 }); (M.nape ?? (() => 0))({ g, cam }, q.pup, w, P, H); };
const cell = (g, i, n, draw, name) => { const w = 1600 / n; g.save(); g.beginPath(); g.rect(w * i, 0, w - 2, 900); g.clip(); draw(w * (i + 0.5)); g.restore(); g.fillStyle = '#fff'; g.font = '20px sans-serif'; g.fillText(name, w * i + 10, 24); };
const PAGES = {
    0(g, u, env, o) { [183.10, 183.45, 184.30].forEach((t, i) => { const s = (t - 182.458) / 2, b = (t - 155.33) / (60 / 119.44); cell(g, i, 3, (X) => pair(g, env, [2.35 - 0.4 * s, 0.56, 0.66], [-1.4, 0.71, -0.62], 70, X - 90, 250, fr(b), o), t.toFixed(2)); }); },
    1(g, u, env) { [[[0.4, 0.6, 3], [0.4, 0.55, 0]], [[0.4, 0.6, -3], [0.4, 0.55, 0]], [[-1.6, 0.7, 2.2], [0.45, 0.5, 0]]].forEach(([e, to], i) => cell(g, i, 3, (X) => pair(g, env, e, to, 90, X, 330, 0.3), ['her right', 'her left', 'behind'][i])); },
    2(g, u, env) { PAGES[0](g, u, env, { map: 1 }); },
    3(g, u, env) { const { junk, cable, steel } = Film.shared, L = [{ dir: [-0.55, 0.75, 0.35], color: '#9fb6e8', power: 0.9 }, { dir: [0.75, 0.55, -0.35], color: '#dcecff', power: 1.4 }], see = (X, Y, k, place, lie, eye, mm) => { const cam = W.look(eye, [place.x, place.y, place.z], { mm, cx: X, cy: Y }); W.shoot([...W.put(junk(k, max(0, lie)), { ...place, s: 1.22 }), ...(lie < 0 ? [] : cable(place, lie))], cam, { style: 'cel', mats: { ...Props.mats('cel', cam, { search: 0, eye: 0.25 }), ...steel(1) }, lamps: L, sky: ['#4a5c90', '#2a3050', 0.5], res: env.k })?.put(g); };
        see(420, 230, 0, { x: 0, y: 0.6, z: 0, ry: 2.6 }, -1, [-1.6, 1.0, 0.5], 60); see(1200, 230, 1, { x: 0, y: 0.6, z: 0, ry: 2.2, rx: 0.3, rz: 0.3 }, 0, [-1.6, 0.7, 0.5], 60); see(420, 680, 1, { x: 0, y: 0.12, z: 0, ry: 2.55, rx: -0.24, rz: -0.10 }, 1, [-3.35, 0.80, -1.0], 110); see(1200, 680, 1, { x: 0, y: 0.12, z: 0, ry: 0.4, rx: -0.24, rz: -0.10 }, 1, [-1.35, 1.40, -0.6], 60); },
};
Film.page = (g, t, env) => { const m = Math.floor(t + 1e-6); g.fillStyle = '#6a3a2a'; g.fillRect(0, 0, 1600, 900); PAGES[m]?.(g, t - m, env); }; }
