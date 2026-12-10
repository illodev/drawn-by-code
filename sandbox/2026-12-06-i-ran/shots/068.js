// 068 · «The headphones · 1» (186.21–188.25 s). On the pier at night he kneels facing her, the
// headphones round his neck; she sits on her heels, looking at him. Same framing as 069, a moment before.
// What moves: a slow push in on the pair (1.00 → 1.03), which 069 carries on from exactly where it
// ends; each of them breathes on twos at a pace of their own (she is split off along the gap between
// them); the lamp flickers and its light shimmers on the water (in code).
(() => {
    const ID = '068', [T0] = Plate.TIMES[ID];
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    // the lamp's glare is the plate's own (a smooth field in the trace); in code only its flicker on
    // twos (a small soft core of light, breathing with the hash) and glints along its reflection on
    // the water, a new set each drawing
    function lights(g, ts, LAMP, WATER) {
        Plate.px(g, ID, () => {
            g.save(); g.globalCompositeOperation = 'screen';
            const d = Math.round(ts * 12), fl = 0.75 + 0.25 * hash(d) * (hash(d + 40) > 0.6 ? 1 : 0.3);
            const r = g.createRadialGradient(LAMP[0], LAMP[1], 0, LAMP[0], LAMP[1], 34);
            r.addColorStop(0, 'rgba(255,240,210,' + (0.35 * fl).toFixed(3) + ')'); r.addColorStop(1, 'rgba(255,220,180,0)');
            g.fillStyle = r; g.fillRect(LAMP[0] - 34, LAMP[1] - 34, 68, 68);
            for (let i = 0; i < 24; i++) {
                const h = hash(i * 13 + d * 7), y = WATER[1] + (WATER[2] - WATER[1]) * hash(i * 5 + d), w = 8 + 22 * h;
                g.fillStyle = 'rgba(255,215,140,' + (0.25 + 0.35 * hash(i + d * 3)).toFixed(3) + ')';
                g.fillRect(WATER[0] - w / 2 + 14 * (hash(i * 9 + d) - 0.5), y, w, 2);
            }
            g.restore();
        });
    }
    Plate.shot(ID, {
        zmax: 1.03,
        draw(g, t, u) {
            const tw = Plate.twos(t, T0), ts = tw - T0, e = Plate.ease(u);
            // the camera: 069 starts where this ends (z 1.03, centre 712, 556)
            Plate.cam(g, { z: Plate.lerp(1, 1.03, u), cx: Plate.lerp(724, 712, u), cy: Plate.lerp(543, 556, u) }, () => {
                Plate.layer(g, ID, 'bg');
                lights(g, ts, [1096, 120], [1100, 645, 800]);
                Plate.layer(g, ID, 'fig', { y: 1.5 * Plate.breath(tw, 3.4) });
                Plate.layer(g, ID, 'akane', { y: 1.2 * Plate.breath(tw + 1.1, 3.0) });
            });
        },
    });
})();
