// 002 · «Gulls» (6.5–12.5 s). The river at dusk, the red railway bridge across it, three gulls in
// the evening sky.
// What moves: the camera pushes in slowly on the bridge and tilts down a little, from the gulls to
// the water; the three gulls (layers of their own) bob and bank a little on twos as if riding the
// air, the two in the open sky gliding to the right, each at its own pace (the left one, cut out of
// the cloud's edge, stays almost where it is); the water shimmers: small warm glints that
// come and go on the river (code over the plate, thicker towards the bridge's reflection).
(() => {
    const ID = '002', [T0] = Plate.TIMES[ID];
    // each gull: how far it glides (px over the shot), its bob, its bank, where it hangs from. The left one
    // is cut out of the big cloud's edge: what is painted in behind it is a guess, so it hardly leaves its place.
    const GULLS = [
        { name: 'gullL', dx: 7, dy: -2, bob: 1.6, bank: 0.02, period: 1.5, phase: 0.0, at: [540, 240] },
        { name: 'gullM', dx: 46, dy: 6, bob: 2.5, bank: 0.03, period: 1.8, phase: 1.3, at: [678, 142] },
        { name: 'gullR', dx: 30, dy: -6, bob: 2.5, bank: 0.04, period: 1.3, phase: 2.4, at: [808, 185] },
    ];
    // the river, as a polygon of the still (glints only fall on water)
    const WATER = [[330, 652], [1110, 652], [1448, 800], [1448, 1086], [0, 1086], [0, 820]];
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    function glints(g, t) {
        const tt = Plate.twos(t, T0);
        g.save();
        g.beginPath(); WATER.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
        g.globalCompositeOperation = 'screen'; g.lineCap = 'round';
        for (let i = 0; i < 90; i++) {
            const life = 0.5 + 0.5 * hash(i * 3.1), slot = Math.floor((tt - T0) / life + hash(i)), k = i * 101 + slot * 7;
            const v = ((tt - T0) / life + hash(i)) % 1; // 0 → 1 through this glint's life
            const y = 660 + 420 * Math.pow(hash(k + 1), 1.4);
            const spread = 120 + (y - 650) * 1.3; // wider on the near water
            const x = 724 + (hash(k + 2) - 0.5) * 2 * spread * (0.35 + 0.65 * hash(k + 3));
            const a = Math.sin(v * Math.PI) * (0.35 + 0.4 * hash(k + 4)) * (1 - Math.abs(x - 724) / (spread * 1.1));
            if (a <= 0.02) continue;
            const len = (4 + 10 * hash(k + 5)) * (0.6 + (y - 650) / 450);
            g.strokeStyle = `rgba(255,${190 + Math.round(40 * hash(k + 6))},150,${a})`;
            g.lineWidth = 1.4 + (y - 650) / 300;
            g.beginPath(); g.moveTo(x - len / 2, y); g.lineTo(x + len / 2, y); g.stroke();
        }
        g.restore();
    }
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const e = Plate.ease(u), tt = Plate.twos(t, T0);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.055, e), cx: 724, cy: Plate.lerp(543, 575, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => glints(g, t));
                for (const G of GULLS) {
                    const w = Math.sin(((tt - T0) / G.period) * Math.PI * 2 + G.phase);
                    Plate.layer(g, ID, G.name, { x: G.dx * u, y: G.dy * u + G.bob * w, r: G.bank * w, at: G.at });
                }
            });
        },
    });
})();
