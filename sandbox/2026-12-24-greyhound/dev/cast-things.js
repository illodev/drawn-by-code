// The riches on a sheet: t = 0, 1, 2 the three paints (all of it), t = 3… one thing at a time, large, in deco.
Film.page = (g, t, env) => {
    const n = Math.floor(t + 1e-6), P = ['gouache', 'deco', 'cel'], BG = { gouache: '#23384a', deco: '#1a2f60', cel: '#4a3a5e' };
    const big = [['yacht', 3.4, {}], ['car', 3.3, {}], ['wheel', 4, {}], ['plane', 2.4, {}], ['cup', 3.8, {}], ['vaultDoor', 4, {}], ['watch', 1.65, {}], ['drink', 3, {}], ['hareSide', 2.3, {}], ['pigeon1', 3, {}], ['laurel', 4, {}], ['hareTop', 6, {}], ['watchStrap', 4, {}]];
    if (n < 3) {
        const p = P[n]; g.fillStyle = BG[p]; g.fillRect(0, 0, 1600, 900);
        const put = (d, x, y, k, o = {}) => Cast.put(g, Cast.dog(p, d, { k, ...o }), x, y, k);
        put('yacht', 300, 330, 1.3); put('car', 860, 330, 1.25); put('wheel', 1290, 210, 1); put('plane', 230, 640, 1.05); put('cup', 560, 870, 1.15); put('vaultDoor', 760, 700, 1.05); put('watch', 1000, 640, 0.92); put('drink', 1180, 880, 1); put('hareSide', 1420, 860, 1);
        [1, 2, 3, 4].forEach((i) => put('pigeon' + i, 620 + i * 110 - 60, 470 - (i % 2) * 24, 0.8)); put('laurel', 1500, 400, 0.9);
    } else { const [d, k, o] = big[(n - 3) % big.length]; g.fillStyle = BG.deco; g.fillRect(0, 0, 1600, 900); const s = Cast.dog('deco', d, { k, ...o }); Cast.put(g, s, 800 + (s.at[0] - s.box[0] - s.box[2] / 2) * k, 450 + (s.at[1] - s.box[1] - s.box[3] / 2) * k, k); }
};
