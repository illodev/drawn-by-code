// Pieces of section c1 by themselves, on a plain ground.   node tools/shot.mjs cast-c1 --with b1,c1 --at 0,10
{ const W = World, LAMPS = [{ dir: [-0.12, 0.42, -0.9], color: '#ff9a4c', power: 1.1 }, { dir: [0.5, 0.7, 0.6], color: '#9a90e0', power: 0.42 }], SKY = ['#8f86d8', '#ff8a3a', 0.3];
const PAGES = {
    // 0: how she carries the puppy at a run: six moments of the stride; 1: the next six
    0(g, u, env) { for (let i = 0; i < 6; i++) { const X = 30 + (i % 3) * 530, Y = floor(i / 3) * 440, f = (i + floor(u) * 0.5) / 6, cam = W.look([0.72, 0.55, 2.1], [0.72, 0.55, 0], { f: 1100, cx: X + 240, cy: 230 + Y }), o = { style: 'cel', res: env.k, lamps: LAMPS, sky: SKY }; g.save(); g.beginPath(); g.rect(X, Y, 510, 430); g.clip(); const w = Film.shared.hang(f), q = Moves.both({ x: 0, z: 0, turn: 0 }, w), H = W.hound(null, cam, q.her, w.her, o), h = W.hound(null, cam, q.pup, w.pup, { ...o, ...Moves.inShade(-1), who: 'puppy' }); Moves.pelt(h); Rig.together(g, [H, h], { shade: 0.45, color: [44, 20, 60], reach: 7 }); Moves.nape({ g, cam }, q.pup, w, h, H, { side: -1 }); g.restore(); } },
    // 10 + n: the jacket comes off (C02), twelve moments of its second
    1(g, u, env) { const T = floor(u) ? [0.5, 0.54, 0.58, 0.62, 0.7, 0.8] : [0, 0.12, 0.2, 0.3, 0.4, 0.46]; T.forEach((t, i) => { const X = 30 + (i % 3) * 530, Y = floor(i / 3) * 440, cam = W.look([-39.0, 0.42, 3.6], [-39.0, 0.42, 1.6], { f: 720, cx: X + 255, cy: 215 + Y }); g.save(); g.beginPath(); g.rect(X, Y, 510, 430); g.clip(); Film.shared.strip(g, cam, t, { style: 'cel', res: env.k, lamps: LAMPS, sky: SKY }); g.restore(); }); },
    // 20 deco, 21 … cel: the drawing where B42 ends and C01 begins (Film.shared.leap, --with b1); 22 … 27: how it goes on
    2(g, u, env) { const S = Film.shared, v = floor(u); S.leap(g, env, v ? 'cel' : 'deco', S.leapEnd + [0, 0, 0.1, 0.2, 0.35, 0.5, 0.7, 0.9][v]); },
};
const { floor } = Math; Film.page = (g, t, env) => { const n = floor(t / 10 + 1e-6); g.fillStyle = '#4a3558'; g.fillRect(0, 0, 1600, 900); PAGES[n](g, t - n * 10, env); }; }
