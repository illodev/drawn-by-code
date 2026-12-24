// The drawings section a2 uses, in gouache: page n shows six of them.
Film.page = (g, t, env) => {
    const names = ['handLever1', 'handLever2', 'handLead', 'crouch', 'hareSide', 'pupLook'], n = Math.floor(t);
    g.fillStyle = '#1d2f40'; g.fillRect(0, 0, 1600, 900);
    names.slice(n * 6, n * 6 + 6).forEach((p, i) => { const x = 270 + (i % 3) * 530, y = 400 + Math.floor(i / 3) * 440, s = Cast.dog('gouache', p, { k: 1.3 }); g.strokeStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(x - 250, y); g.lineTo(x + 250, y); g.stroke(); Cast.put(g, s, x, y, 1.3); g.fillStyle = '#fff'; g.font = '20px sans-serif'; g.fillText(p + (Galga.D[p] ? '' : ' (missing)'), x - 240, y + 26); });
};
