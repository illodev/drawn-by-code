// Every drawing of the cast on a sheet: page n (t = n) shows drawings 6n … 6n+5 in the three paints' turn.
//   node tools/shot.mjs cast-poses --at 0,1,2 --size 1600
Film.page = (g, t, env) => {
    const names = Object.keys(Galga.D), n = Math.floor(t), paint = ['gouache', 'deco', 'cel'][n % 3];
    g.fillStyle = { gouache: '#1d2f40', deco: '#1a2c58', cel: '#4a3a5e' }[paint]; g.fillRect(0, 0, 1600, 900);
    names.slice(n * 6, n * 6 + 6).forEach((p, i) => { const x = 270 + (i % 3) * 530, y = 400 + Math.floor(i / 3) * 440, s = Cast.dog(paint, p, { k: 1.25, number: Galga.D[p]().jacket ? 1 : undefined, muzzle: paint === 'deco' }); g.strokeStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(x - 250, y); g.lineTo(x + 250, y); g.stroke(); Cast.put(g, s, x, y, 1.25); g.fillStyle = '#fff'; g.font = '20px sans-serif'; g.fillText(p, x - 240, y + 26); });
};
