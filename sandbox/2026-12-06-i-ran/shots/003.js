// 003 · «The town» (12.5–18.5 s). The riverside from above at dusk: houses, the road, the grass
// embankment with its path, the river under the red railway bridge, the sun low in the water.
// What moves: the camera pushes in slowly along the road and the river towards the bridge, where
// they all go; the small white van drives away up the road (a layer slid along the road and
// shrinking with the distance, on twos); the gull at the top right glides slowly left, bobbing;
// the river's sunlit stretch shimmers (glints in code that come and go).
(() => {
    const ID = '003', [T0] = Plate.TIMES[ID];
    // the river, and the sun's track down it, in the still's pixels
    const WATER = [[960, 520], [1100, 520], [1448, 545], [1448, 1086], [1250, 1086], [1150, 900], [1060, 760], [1000, 640], [950, 540]];
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    function glints(g, t) {
        const tt = Plate.twos(t, T0);
        g.save();
        g.beginPath(); WATER.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
        g.globalCompositeOperation = 'screen'; g.lineCap = 'round';
        for (let i = 0; i < 80; i++) {
            const life = 0.45 + 0.5 * hash(i * 3.1), v = ((tt - T0) / life + hash(i)) % 1;
            const k = i * 101 + Math.floor((tt - T0) / life + hash(i)) * 7;
            const y = 540 + 520 * Math.pow(hash(k + 1), 1.2);
            const cx = 1150 + (y - 540) * 0.25, spread = 50 + (y - 540) * 0.35; // the sun's track widens towards us
            const x = cx + (hash(k + 2) - 0.5) * 2 * spread;
            const a = Math.sin(v * Math.PI) * (0.4 + 0.45 * hash(k + 4)) * (1 - Math.abs(x - cx) / (spread * 1.15));
            if (a <= 0.02) continue;
            const len = (5 + 12 * hash(k + 5)) * (0.6 + (y - 540) / 500);
            g.strokeStyle = `rgba(255,${185 + Math.round(45 * hash(k + 6))},130,${a})`;
            g.lineWidth = 1.3 + (y - 540) / 350;
            g.beginPath(); g.moveTo(x - len / 2, y); g.lineTo(x + len / 2, y); g.stroke();
        }
        g.restore();
    }
    Plate.shot(ID, {
        zmax: 1.07,
        draw(g, t, u) {
            const e = Plate.ease(u), tt = Plate.twos(t, T0), ut = (tt - T0) / 6;
            Plate.cam(g, { z: Plate.lerp(1.0, 1.065, e), cx: Plate.lerp(724, 800, e), cy: Plate.lerp(543, 530, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'ground'); // (the land and water traced finer: a layer that does not move)
                Plate.px(g, ID, () => glints(g, t));
                // the van: up the road (its direction, measured along the kerb: 0.42 across for 1 up), smaller as it goes
                Plate.layer(g, ID, 'van', { x: 15 * ut, y: -36 * ut, s: 1 - 0.1 * ut, at: [660, 805] });
                const w = Math.sin(((tt - T0) / 1.4) * Math.PI * 2);
                Plate.layer(g, ID, 'gull', { x: -34 * u, y: -6 * u + 2 * w, r: 0.04 * w, at: [1312, 158] });
            });
        },
    });
})();
