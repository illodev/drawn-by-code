// The drawings section b3 leans on, together: a page to look at them while the cast is being drawn.
//   node tools/shot.mjs cast-b3 --at 0,1,2 --size 1600      (page 4: her standing, with a grid in the units of the drawing; 5: the eye alone)
Film.page = (g, t, env) => {
    if (t >= 6) {   // 6: the hands of B32, turned
        g.fillStyle = '#1a2c58'; g.fillRect(0, 0, 1600, 900); g.font = '20px monospace';
        [['handPhone', 0, 0], ['handPhone', 60, 0], ['handPhone', 85, 0], ['handPhone', 110, 0], ['handCigar', 0, 0], ['handCigar', 0, 1], ['handCigar', 180, 0], ['handCigar', 180, 1]].forEach(([n, a, f], i) => { const x = 200 + (i % 4) * 400, y = 200 + (i >> 2) * 440; g.save(); g.beginPath(); g.rect(x - 198, y - 198, 396, 436); g.clip(); Cast.put(g, Cast.dog('deco', n, { k: 3, pose: { rings: 4 } }), x, y, 3, { rot: a * Math.PI / 180, flip: f }); g.fillStyle = '#fff'; g.fillText(n + ' ' + a + (f ? ' flip' : ''), x - 190, y + 225); g.restore(); }); return;
    }
    if (t >= 4) {
        g.fillStyle = '#1a2c58'; g.fillRect(0, 0, 1600, 900);
        if (t >= 5) { Cast.eye(g, 'deco', 400, 300, 600, { pupil: 0.4, lid: 1 }); Cast.eye(g, 'deco', 1200, 300, 600, { pupil: 0.7, lid: 1.1, reflect: (g, r) => { g.fillStyle = '#345'; g.fillRect(-r, -r, 2 * r, 2 * r); } }); Cast.eye(g, 'deco', 400, 750, 500, { pupil: 0.4, lid: 1, muzzle: 1 }); Cast.eye(g, 'deco', 1200, 750, 500, { pupil: 0.4, lid: 0.7 }); return; }
        const S = Cast.dog('deco', 'stand', { muzzle: 1, k: 6 }), k = 6, X = 195 * k - 1020, Y = 200 * k - 60; g.save(); g.translate(-1080 + 0, 420); Cast.put(g, S, 195 * k, 200 * k, k);
        g.font = '16px monospace'; for (let x = 180; x < 460; x += 20) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x * k, -900); g.lineTo(x * k, 900); g.stroke(); g.fillStyle = '#fff'; g.fillText(x, x * k + 3, -400); } for (let y = -70; y < 100; y += 10) { g.beginPath(); g.moveTo(0, y * k); g.lineTo(3000, y * k); g.stroke(); g.fillText(y, 1090, y * k - 3); } g.restore(); return;
    }
    const P = t > 3.4 ? ['handLead', 'handEmpty', 'handJacket', 'handSnap2', 'handLighter', 'handCigar'] : [['stand', 'sit', 'proud', 'crouch', 'pupStand', 'pupWag1'], ['pupSit', 'pupLie', 'face', 'pupFace', 'drink', 'watch'], ['handSnap1', 'handSnap2', 'handRail', 'handFist', 'handGlove', 'handLighter'], ['handReceiver', 'handPhone', 'handCigar', 'handJacket', 'handLead', 'handGlass', 'handEmpty']][Math.floor(t)] ?? [];
    g.fillStyle = '#1a2c58'; g.fillRect(0, 0, 1600, 900);
    P.forEach((p, i) => { const f = Galga.D[p]; if (!f) return; const o = /^pup(S|W)/.test(p) || p === 'stand' ? { number: 1 } : {}, s = Cast.dog('deco', p, { k: 3, pose: { rings: 4 }, ...o }), b = s.box, k = Math.min(500 / b[2], 400 / b[3], 3), x0 = (i % 3) * 533, y0 = Math.floor(i / 3) * 450; Cast.put(g, s, x0 + 266 + (s.at[0] - b[0] - b[2] / 2) * k, y0 + 225 + (s.at[1] - b[1] - b[3] / 2) * k, k); });
};
