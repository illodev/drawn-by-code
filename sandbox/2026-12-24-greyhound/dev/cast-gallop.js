// The gallop on a sheet. Pages (t): 0–2 the eight of the cycle in the three paints, 3–5 with the puppy;
// 10 the strip over one ground line; 11.x a close crop of one drawing; 64–67 and 160–163 the cycle in motion.
//   node tools/shot.mjs cast-gallop --at 0,1 --size 1600   ·   --clip 64-67
Film.page = (g, t, env) => {
    const PAINT = ['gouache', 'deco', 'cel'], BG = { gouache: '#1d2f40', deco: '#1a2c58', cel: '#4a3a5e' }, G = Cast.GALLOP;
    const bg = (p) => { g.fillStyle = BG[p]; g.fillRect(0, 0, 1600, 900); }, txt = (s, x, y) => { g.fillStyle = '#fff'; g.font = '18px sans-serif'; g.fillText(s, x, y); };
    const line = (x0, x1, y) => { g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); };
    if (t < 10) {
        const n = Math.floor(t), paint = PAINT[n % 3], pup = n >= 3; bg(paint);
        G.forEach((p, i) => { const x = 270 + (i % 3) * 530, y = 270 + Math.floor(i / 3) * 290, s = Cast.dog(paint, (pup ? 'carry_' : '') + p, { k: 1.2, number: pup ? undefined : 1, muzzle: paint === 'deco' && !pup }); line(x - 255, x + 255, y); Cast.put(g, s, x, y, 1.2); txt(p, x - 245, y + 20); });
        return;
    }
    if (t < 12) {   // two columns of four: easy to compare with the next
        const paint = PAINT[Math.round((t - 10) * 10) % 3]; bg(paint);
        G.forEach((p, i) => { const x = 420 + (i >= 4 ? 780 : 0), y = 215 + (i % 4) * 222, s = Cast.dog(paint, p, { k: 1.2, number: 1 }); line(x - 380, x + 380, y); g.strokeStyle = 'rgba(255,220,120,.4)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 205); g.stroke(); Cast.put(g, s, x, y, 1.2); txt(p, x - 380, y - 180); });
        return;
    }
    if (t < 40) {   // 20 + i + paint/10: one drawing, large
        const i = Math.floor(t - 20), pup = i >= 8, paint = PAINT[Math.round((t % 1) * 10) % 3], p = (pup ? 'carry_' : '') + G[i % 8]; bg(paint);
        const s = Cast.dog(paint, p, { k: 3.6, number: pup ? undefined : 1, muzzle: paint === 'deco' && !pup }); line(0, 1600, 850); Cast.put(g, s, 760, 850, 3.6); txt(p, 20, 30); return;
    }
    // in motion: she keeps her place, the ground runs under her
    const paint = t < 100 ? 'deco' : 'cel', p = Cast.gallop(t), pup = t >= 100, v = Galga.STRIDE * Song.beats(t); bg(paint);
    [[800, 560, 1.9]].forEach(([x, y, k]) => {
        const s = Cast.dog(paint, (pup ? 'carry_' : '') + p, { k, number: pup ? undefined : 1, muzzle: !pup });
        g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y, 1600, 900 - y);
        for (let i = -2; i < 40; i++) { const X = ((i * 60 - v) * k) % (40 * 60 * k), xx = ((X % 4560) + 4560) % 4560 - 1200; g.fillStyle = i % 4 ? 'rgba(255,255,255,.25)' : '#ffd070'; g.fillRect(xx, y, 5, i % 4 ? 10 : 20); }
        Cast.put(g, s, x, y, k); line(0, 1600, y - 170 * k);
    });
    txt(`${t.toFixed(2)} ${p}`, 20, 30);
};
