// The mother on the ground, on a sheet.
//   --at 0,1,2 …    six drawings a page, painted in the three paints' turn
//   --at 20 …       bare contours with their bones (fast): 20 = all, small; 21 … one drawing a page, large, on a grid
//   --at 60         the walk, eight drawings on their own footprints, bare; 61, 62, 63 the same in each paint
//   --at 70         next to strike and lying
//   --at 80 …       one drawing a page at k 4, gouache; 110 … deco; 140 … cel
//   --clip 200-204  the walk over a floor that moves with her feet
Film.page = (g, t, env) => {
    const names = ['walk1', 'walk2', 'walk3', 'walk4', 'walk5', 'walk6', 'walk7', 'walk8', 'stand', 'lieLick1', 'lieLick2', 'lieLick3', 'bendLick1', 'bendLick2', 'bendLick3', 'crouch', 'skid', 'pull1', 'pull2', 'leap', 'lieFlat', 'sit', 'proud', 'pant'].filter((n) => Galga.D[n]), PA = ['gouache', 'deco', 'cel'];
    const BG = { gouache: '#1d2f40', deco: '#1a2c58', cel: '#4a3a5e' }, bg = (p) => { g.fillStyle = BG[p] ?? '#d8d4c8'; g.fillRect(0, 0, 1600, 900); };
    const ground = (x0, x1, y) => { g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); };
    const bare = (n, x, y, k, o = {}) => {
        const d = Galga.D[n](), at = d.at ?? [d.box[0] + d.box[2] / 2, 200]; g.save(); g.translate(x, y); g.scale(k, k); g.translate(-at[0], -at[1]);
        if (o.grid) { g.lineWidth = 0.25; g.font = '5px sans-serif'; for (let u = Math.ceil(d.box[0] / 20) * 20; u < d.box[0] + d.box[2]; u += 20) { g.strokeStyle = u % 100 ? '#9ab' : '#c55'; g.beginPath(); g.moveTo(u, d.box[1]); g.lineTo(u, d.box[1] + d.box[3]); g.stroke(); g.fillStyle = '#246'; g.fillText(u, u + 1, d.box[1] + 5); } for (let v = Math.ceil(d.box[1] / 20) * 20; v < d.box[1] + d.box[3]; v += 20) { g.strokeStyle = v % 100 ? '#9ab' : '#c55'; g.beginPath(); g.moveTo(d.box[0], v); g.lineTo(d.box[0] + d.box[2], v); g.stroke(); g.fillStyle = '#246'; g.fillText(v, d.box[0], v - 1); } }
        for (const p of d.parts) { g.beginPath(); Galga.closed(g, p.p); g.fillStyle = p.far ? '#8d97a5' : p.mat === 'ear' ? '#c98a5c' : 'rgba(246,240,226,.94)'; g.fill(); g.strokeStyle = '#1a1a26'; g.lineWidth = 0.7; g.stroke(); if (o.grid) for (const [x, y] of p.p) { g.fillStyle = '#d22'; g.beginPath(); g.arc(x, y, 0.8, 0, 7); g.fill(); } }
        if (o.grid) { g.strokeStyle = 'rgba(200,30,30,.8)'; g.beginPath(); for (const p of [d.jacket?.p, d.jacket?.hole].filter(Boolean)) Galga.closed(g, p); g.stroke(); g.strokeStyle = 'rgba(200,120,30,.9)'; g.beginPath(); for (const p of [...(d.spots ?? []), ...(d.cap ?? [])]) Galga.closed(g, p); g.stroke(); }
        if (d.dev && o.grid) for (const l of [d.dev.hn, d.dev.fn]) { g.strokeStyle = '#06c'; g.lineWidth = 0.8; g.beginPath(); l.M.slice(1).forEach((m, i) => (i ? g.lineTo(...m.q) : g.moveTo(...m.q))); g.lineTo(...l.tip); g.stroke(); }
        g.restore();
        if (d.dev && o.reach) for (const [i, w] of ['hn', 'hf', 'fn', 'ff'].entries()) if (d.dev[w].reach > 1) { g.fillStyle = '#c00'; g.font = '16px sans-serif'; g.fillText(`${w} ${d.dev[w].reach.toFixed(2)}`, x - 80 + i * 60, y + 36); }
    };
    if (t >= 200) {   // the walk, on a floor that goes with the feet
        const p = PA[Math.floor((t - 200) / 2) % 3], fps = 8, i = Math.floor((t - 200) * fps + 1e-6), k = 2.6, s = Cast.dog(p, 'walk' + (i % 8 + 1), { k, number: 1, muzzle: 1 }); bg(p); const off = (i * Galga.WALK.stride / 8 * k) % 120;
        for (let x = -120; x < 1720; x += 120) { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x - off, 700, 60, 200); } Cast.shadow(g, s, 800, 720, k, { lay: 0.12 }); Cast.put(g, s, 800, 720, k); return;
    }
    if (t >= 80) { const p = PA[Math.floor((t - 80) / 30)], n = names[Math.floor(t - 80) % 30]; bg(p); if (!n) return; const s0 = Cast.dog(p, n, { k: 4, number: Galga.D[n]().jacket && !/Lick|lie/.test(n) ? 1 : undefined }), k = Math.min(1500 / s0.box[2], 860 / s0.box[3]); ground(0, 1600, 20 + (s0.at[1] - s0.box[1]) * k); Cast.put(g, s0, 800 - (s0.box[0] + s0.box[2] / 2 - s0.at[0]) * k, 20 + (s0.at[1] - s0.box[1]) * k, k); return; }
    if (t >= 71) {   // the kiss, with the puppy: 71–73 lying, 74–76 standing (gouache), 77–79 standing in cel
        const i = Math.floor(t - 71), n = (i < 3 ? 'lieLick' : 'bendLick') + (i % 3 + 1), p = i < 6 ? 'gouache' : 'cel', k = 3; bg(p); const s = Cast.dog(p, n, { k }), pup = Cast.dog(p, 'pupKissed', { k }), K = Galga.KISS[i < 3 ? 'lie' : 'bend'], x = 560, y = i < 3 ? 760 : 850; ground(0, 1600, y); Cast.put(g, pup, x + K[0] * k, y + K[1] * k, k, { flip: true }); Cast.put(g, s, x, y, k); return;
    }
    if (t >= 70) { bg('gouache'); [['strike', 1], [names[Math.floor((t - 70) * 24) % names.length], 0], ['lying', 0]].forEach(([n], i) => { ground(20 + i * 530, 510 + i * 530, 700); Cast.put(g, Cast.dog('gouache', n, { k: 1.25 }), 270 + i * 530, 700, 1.25); }); return; }
    if (t >= 60) { const p = PA[Math.floor(t - 61)]; bg(p); for (let i = 0; i < 8; i++) { const x = 230 + (i % 4) * 380, y = 420 + Math.floor(i / 4) * 440, n = 'walk' + (i + 1), k = 1.15; ground(x - 180, x + 180, y); for (let m = -3; m < 5; m++) { g.fillStyle = '#e33'; const q = x + (m * 40 - i * Galga.WALK.stride / 8 % 40) * k; g.fillRect(q, y + 2, 2, 8); } if (p) Cast.put(g, Cast.dog(p, n, { k: 1.25, number: 1 }), x, y, k); else bare(n, x, y, k, { reach: 1 }); g.fillStyle = p ? '#fff' : '#222'; g.font = '18px sans-serif'; g.fillText(n, x - 170, y + 24); } return; }
    if (t >= 45 && t < 60) {   // 45 cel, 46 deco, 47 gouache: crouch … pant · 48 cel, 49 deco: stand … bendLick3
        const p = ['cel', 'deco', 'gouache', 'cel', 'deco'][Math.floor(t - 45)], list = t < 48 ? names.slice(15) : names.slice(8, 15); bg(p); list.forEach((n, i) => { const x = 250 + (i % 3) * 530, y = 280 + Math.floor(i / 3) * 300, k = 1.05; ground(x - 220, x + 260, y); Cast.put(g, Cast.dog(p, n, { k: 2, number: /ick|Flat/.test(n) ? undefined : 1, muzzle: p === 'deco' && /crouch|proud|stand|pant/.test(n) }), x, y, k); g.fillStyle = '#fff'; g.font = '15px sans-serif'; g.fillText(n, x - 220, y + 16); }); return;
    }
    if (t >= 21) { const n = names[Math.floor(t - 21)]; bg(); if (!n) return; const d = Galga.D[n](), k = Math.min(1560 / d.box[2], 860 / d.box[3]); bare(n, 20 + (d.at[0] - d.box[0]) * k, 20 + (d.at[1] - d.box[1]) * k, k, { grid: 1 }); return; }
    if (t >= 20) { bg(); names.forEach((n, i) => { const x = 140 + (i % 6) * 262, y = 200 + Math.floor(i / 6) * 220; g.strokeStyle = '#999'; g.beginPath(); g.moveTo(x - 120, y); g.lineTo(x + 120, y); g.stroke(); bare(n, x, y, 0.66, { reach: 1 }); g.fillStyle = '#222'; g.font = '15px sans-serif'; g.fillText(n, x - 120, y + 16); }); return; }
    const n = Math.floor(t), p = PA[n % 3]; bg(p);
    names.slice(n * 6, n * 6 + 6).forEach((q, i) => { const x = 270 + (i % 3) * 530, y = 400 + Math.floor(i / 3) * 440, s = Cast.dog(p, q, { k: 1.25, number: Galga.D[q]().jacket && !/ick/.test(q) ? 1 : undefined, muzzle: p === 'deco' }); ground(x - 250, x + 250, y); Cast.put(g, s, x, y, 1.25); g.fillStyle = '#fff'; g.font = '20px sans-serif'; g.fillText(q, x - 240, y + 26); });
};
