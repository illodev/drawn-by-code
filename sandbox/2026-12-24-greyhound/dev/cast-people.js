// People on a sheet: legs and shoes, then the hands. Page n = t.
//   node tools/shot.mjs cast-people --at 0,1,2 --size 1600
//   0–2 legs and shoes (gouache, deco, cel) · 3–5 the walk, two legs over a ground · 6–26 the hands at 400 px, 3 a page, each page three times (one a paint)
//   27–29 beside the dog, for size · 30–32 the walk laid over itself: a planted foot must fall on itself · handSheet, for the user: the pages 6–26 plus a half (6.5, 7.5…), without the red cross
Film.page = (g, t, env) => {
    const n = Math.floor(t + 1e-6), PAINTS = ['gouache', 'deco', 'cel'], BG = { gouache: '#2b4356', deco: '#20376a', cel: '#5d4a72' }, D = Galga.D, paint = PAINTS[n % 3];
    g.fillStyle = BG[paint]; g.fillRect(0, 0, 1600, 900);
    const say = (s, x, y) => { g.fillStyle = '#fff'; g.font = '18px sans-serif'; g.fillText(s, x, y); }, line = (y) => { g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, y); g.lineTo(1600, y); g.stroke(); };
    const cross = (x, y) => { g.strokeStyle = '#ff4d4d'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x + 9, y); g.moveTo(x, y - 9); g.lineTo(x, y + 9); g.stroke(); };
    if (n < 3) {
        line(470); line(860);
        ['walkShoe1', 'walkShoe2', 'walkShoe3', 'walkShoe4', 'walkShoe5', 'walkShoe6'].forEach((p, i) => { if (!D[p]) return; const x = 150 + i * 262; Cast.put(g, Cast.dog(paint, p, { k: 1.25 }), x, 470, 1.25); cross(x, 470); say(p, x - 60, 494); });
        ['shoeOxford', 'shoeSpat', 'shoeHeel', 'bootWork'].forEach((p, i) => { if (!D[p]) return; const x = 220 + i * 390; Cast.put(g, Cast.dog(paint, p, { k: 2 }), x, 860, 2); say(p, x - 150, 884); });
    } else if (n < 6) {
        // the walk: the body goes on evenly, a stride is 500 units; the feet must stay where they come down
        const k = 1.1; line(420); line(850);
        for (let i = 0; i < 12; i++) { const y = i < 6 ? 420 : 850, a = i % 6 + 1, b = (i + 3) % 6 + 1, X = 160 + (i % 6) * 258, near = Cast.dog(paint, 'walkShoe' + a, { k }), far = Cast.dog(paint, 'walkShoe' + b, { k }); Cast.put(g, far, X, y, k, { tint: ['#0c1330', 0.4] }); Cast.put(g, near, X, y, k); }
    } else if (n >= 30) {
        const k = 0.95, U = 500 / 6 * k; line(430); line(860);
        for (let i = 0; i < 13; i++) { const s = Cast.dog(paint, 'walkShoe' + (i % 6 + 1), { k }); Cast.put(g, s, 240 + i * U, 430, k, { alpha: 0.45 }); }
        for (let i = 0; i < 6; i++) { const X = 200 + i * 240; Cast.put(g, Cast.dog(paint, 'walkShoe' + ((i + 3) % 6 + 1), { k }), X, 860, k, { tint: ['#0c1330', 0.4] }); Cast.put(g, Cast.dog(paint, 'walkShoe' + (i + 1), { k }), X, 860, k); }
    } else if (n >= 27) {
        const k = 1.9; line(450); line(870); const P = (p, x, y, pose) => { const s = Cast.dog(paint, p, { k, pose }); Cast.put(g, s, x, y, k); };
        P('strike', 330, 450); P('shoeOxford', 760, 450); P('handLead', 960, 160, { lead: [-150, 60] }); P('bootWork', 1180, 450); P('handLever1', 1420, 200);
        P('lying', 330, 870); P('shoeHeel', 700, 870); P('handEmpty', 930, 640, { lead: 0 }); P('handPhone', 1190, 700); P('handGlass', 1420, 660);
    } else {
        // the hands at the size the user judges them: a hand is 75 units, 400 px; three a page in each paint
        const names = Object.keys(D).filter((p) => /^hand/.test(p)).flatMap((p) => (p === 'handPhone' ? [[p, { press: 0 }], [p, { press: 1 }]] : p === 'handRail' ? [[p, { rings: 0 }], [p, { rings: 4 }]] : [[p, {}]])), k = 5.4, p0 = Math.floor((n - 6) / 3) * 3;
        names.slice(p0, p0 + 3).forEach(([p, pose], i) => { const x0 = i * 533, s = Cast.dog(paint, p, { k, pose }), c = s.d.hand ?? s.at; g.save(); g.beginPath(); g.rect(x0 + 2, 0, 529, 900); g.clip(); const X = x0 + 266 + (s.at[0] - c[0]) * k, Y = 450 + (s.at[1] - c[1]) * k; Cast.put(g, s, X, Y, k); if (t - n < 0.25) cross(X, Y); say(p + (pose.press !== undefined ? ' press ' + pose.press : pose.rings !== undefined ? ' rings ' + pose.rings : ''), x0 + 14, 24); g.restore(); });
    }
};
