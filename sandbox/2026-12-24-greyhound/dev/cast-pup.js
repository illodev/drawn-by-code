// The puppy's drawings. Pages: 0–2 all of them in each paint; 3 the run over a ground line; 4 beside its mother;
// 5–7 the jacket in each paint; 8, 9 the kiss, with lieLick and bendLick; 10 + 3i + paint: drawing i, large;
// 60 the run, its drawings one over the other; 61–66 heads and paws close, in the three paints; 81–83 the wag, bare
// and in the jacket; 100 on: the run in time beside her gallop (100 gouache, 101 deco, 102 cel).
//   node tools/shot.mjs cast-pup --at 0,1,2 --size 1600
Film.page = (g, t, env) => {
    const n = Math.floor(t), P = ['gouache', 'deco', 'cel'], names = ['pupLie', 'pupSit', 'pupStand', 'pupLook', 'pupKissed', 'pupFlat', 'pupRun1', 'pupRun2', 'pupRun3', 'pupRun4', 'pupWag1', 'pupWag2', 'pupAsleep', 'pupCarried'];
    const back = (p) => { g.fillStyle = { gouache: '#1d2f40', deco: '#1a2c58', cel: '#4a3a5e' }[p]; g.fillRect(0, 0, 1600, 900); }, line = (y, x0 = 0, x1 = 1600) => { g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); };
    const one = (p, name, x, y, k, o = {}, q = {}) => { Cast.put(g, Cast.dog(p, name, { k, ...o }), x, y, k, q); g.fillStyle = '#fff'; g.font = '18px sans-serif'; if (!q.mute) g.fillText(name, x - 100, y + 24); };
    if (n < 3) { back(P[n]); names.forEach((m, i) => { const x = 160 + (i % 5) * 320, y = 260 + Math.floor(i / 5) * 290; line(y, x - 150, x + 150); one(P[n], m, x, y, 1.8); }); }
    else if (n === 3) P.forEach((p, j) => { if (!j) back('cel'); const y = 270 + j * 290; line(y); for (let i = 0; i < 6; i++) one(p, 'pupRun' + (i % 4 + 1), 150 + i * 262, y, 1.7); });
    else if (n === 4) P.forEach((p, j) => { if (!j) back('gouache'); const y = 280 + j * 295; line(y); one(p, 'strike', 260, y, 1.25); one(p, 'pupRun3', 620, y, 1.25); one(p, 'pupStand', 830, y, 1.25); one(p, 'lying', 1130, y, 1.25); one(p, 'pupSit', 1430, y, 1.25); });
    else if (n < 8) { const p = P[n - 5]; back(p); line(700); one(p, 'pupStand', 290, 700, 3.6, { number: 1 }); one(p, 'pupWag1', 830, 700, 3.6, { number: 1 }); one(p, 'pupSit', 1340, 700, 3.6, { number: 1 }); }
    else if (n === 8 || n === 9) P.forEach((p, j) => {   // the kiss: the puppy turned to the left, at Galga.KISS from her
        if (!j) back('gouache'); const m = n === 8 ? 'lieLick' : 'bendLick', q = Galga.KISS?.[n === 8 ? 'lie' : 'bend'] ?? [209, 0], k = 1.25; for (let i = 0; i < 3; i++) { const x = 230 + i * 530, y = 285 + j * 295; if (!i) line(y); const a = [x + q[0] * k, y + q[1] * k]; one(p, i === 1 ? 'pupKissed2' : 'pupKissed', ...a, k, {}, { flip: 1, mute: 1 }); one(p, m + (i + 1), x, y, k); }
    });
    else if (n > 60 && n < 80) {   // heads and paws, close: 61 … by three
        const c = [['pupStand', [66, -16, 70, 60]], ['pupKissed', [48, -14, 60, 60]], ['pupFlat', [66, 52, 78, 52]], ['pupStand', [6, 58, 110, 46]], ['pupLook', [48, -36, 70, 84]], ['pupRun3', [66, -16, 90, 90]]][n - 61]; if (!c) return;
        P.forEach((p, j) => { const k = Math.min(520 / c[1][2], 800 / c[1][3]), s = Cast.dog(p, c[0], { k, crop: c[1] }); g.fillStyle = { gouache: '#1d2f40', deco: '#1a2c58', cel: '#4a3a5e' }[p]; g.fillRect(j * 534, 0, 534, 900); g.drawImage(s.c, j * 534 + 7, 50, c[1][2] * k, c[1][3] * k); });
    }
    else if (n > 80 && n < 84) { const p = P[n - 81]; back(p); line(420); line(860); ['pupWag1', 'pupStand', 'pupWag2', 'pupStand'].forEach((m, i) => { one(p, m, 220 + i * 390, 420, 2.4); one(p, m, 220 + i * 390, 860, 2.4, { number: 1 }); }); }
    else if (n === 60) { back('cel'); line(420); line(860); for (let i = 1; i < 5; i++) { one('cel', 'pupRun' + i, 800, 420, 3, {}, { alpha: 0.4, mute: 1 }); one('cel', 'pupRun' + i, 220 + (i - 1) * 390, 860, 2.6); } }
    else if (n >= 100) {   // the run in time: t = 100 … (a stride of hers a second, so --sheet 100-101 --every 0.125 shows the eight)
        const u = (t - 100) % 1, p = P[Math.floor((t - 100) / 1) % 3], i = Math.floor(u * 8 + 1e-6), run = 'pupRun' + (1 + i % 4); back(p); line(700); g.strokeStyle = 'rgba(255,255,255,.3)'; for (let x = -200; x < 2000; x += 200) { const X = x - u * 200; g.beginPath(); g.moveTo(X, 700); g.lineTo(X - 60, 760); g.stroke(); }
        one(p, Cast.GALLOP[i], 560, 690, 2.4, {}, { mute: 1 }); one(p, run, 1200, 700, 2.4);
    }
    else if (n >= 10 && n < 60) { const i = Math.floor((n - 10) / 3), p = P[(n - 10) % 3], d = Galga.D[names[i]](), k = Math.min(1500 / d.box[2], 800 / d.box[3]); back(p); line(850); one(p, names[i], 800 + (d.at ? d.at[0] - d.box[0] - d.box[2] / 2 : 0) * k, 850, k); }
};
