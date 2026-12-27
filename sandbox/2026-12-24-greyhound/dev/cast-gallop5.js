// A stride of the gallop, twelve drawings: t = 0 the new one, 1 the old, 2 the next stride of the new one.
Film.page = (g, t, env) => {
    const pg = Math.floor(t + 1e-6), cam = World.look([0, 0.62, 3.2], [0, 0.55, 0], { mm: 36 }), gy = cam.at(0, 0, 0)[1]; g.fillStyle = '#5a4470'; g.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < 12; i++) { const k = 0.44, x = (i % 4) * 400, y = Math.floor(i / 4) * 300; g.save(); g.translate(x + 200 - 800 * k, y + 262 - gy * k); g.scale(k, k); g.fillStyle = '#e9b46a'; g.fillRect(380, gy, 840, 4);
        World.hound(g, cam, { x: 0, y: 0, z: 0, turn: 0 }, Run.pose(i / 12 + (pg === 2 ? 1 : 0), 980, { wild: pg === 1 ? 0 : 1 }), { style: 'cel', res: env.k * k, lamps: [{ dir: [-0.5, 0.8, 0.5], color: '#ffd0a0', power: 1 }], sky: ['#8878b8', '#5a4470', 0.6] }); g.restore(); }
};
