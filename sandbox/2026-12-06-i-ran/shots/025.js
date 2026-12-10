// 025 · «Night» (84.13–87.38 s). Seen from the overpass: the neighbourhood at dusk, the barriers up,
// Riku small on the road, walking away from us over the crossing.
// What moves: Riku walks away as a held pose (his figure bobs on twos at the pace of a walk, 1.9 steps
// a second, and goes a little up the road and smaller, as he gets further); the camera follows him with
// a slow push in; a street lamp's tube buzzes, and a few stars twinkle.
(() => {
    const ID = '025', [T0] = Plate.TIMES[ID];
    const FEET = [950, 824];
    // stars of the still (read under a grid), each twinkling at its own pace
    const STARS = [[458, 93], [893, 30], [1100, 180], [1300, 250], [600, 140], [1160, 120]];
    const LAMP = [378, 518]; // the street lamp by the tracks at the left
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), w = tt - T0, e = Plate.ease(u);
            const bob = -2.2 * Math.abs(Math.sin(Math.PI * 1.9 * w));
            Plate.cam(g, { z: Plate.lerp(1.0, 1.05, e), cx: Plate.lerp(720, 790, e), cy: Plate.lerp(540, 590, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'sky'); // the sky with its wires and aerials, traced at 2x
                Plate.layer(g, ID, 'fig', { y: bob - 16 * (w / 3.25), s: 1 - 0.05 * (w / 3.25), at: FEET });
                Plate.px(g, ID, () => {
                    g.save();
                    g.globalCompositeOperation = 'screen';
                    // the lamp's tube: now and then it dips and comes back (on twos)
                    const f = Math.floor(w * 12), dip = hash(f) < 0.18 ? 0.35 : 1;
                    const [lx, ly] = LAMP, h = g.createRadialGradient(lx, ly, 2, lx, ly, 30);
                    h.addColorStop(0, `rgba(255,220,160,${0.45 * dip})`); h.addColorStop(1, 'rgba(255,200,140,0)');
                    g.fillStyle = h; g.beginPath(); g.arc(lx, ly, 30, 0, Math.PI * 2); g.fill();
                    STARS.forEach(([x, y], i) => {
                        const a = 0.25 + 0.25 * Math.sin(w * (2.2 + i * 0.7) + i * 1.9);
                        g.fillStyle = `rgba(220,215,255,${Math.max(0, a)})`;
                        g.beginPath(); g.arc(x, y, 1.6, 0, Math.PI * 2); g.fill();
                    });
                    g.restore();
                });
            });
        },
    });
})();
