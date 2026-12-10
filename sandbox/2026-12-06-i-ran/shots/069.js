// 069 · «The headphones · 2» (188.25–189.50 s). The same framing a moment later: he leans over and
// puts the headphones on her, both hands at her ears.
// What moves: the push in carries on from where 068 ends (1.03 → 1.05, same line), so the cut joins;
// the two of them breathe together on twos (his hands are on her: one layer, never split); the lamp
// flickers and its light shimmers on the water (in code).
(() => {
    const ID = '069', [T0] = Plate.TIMES[ID];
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
        zmax: 1.05,
        draw(g, t, u) {
            const tw = Plate.twos(t, T0), ts = tw - T0;
            // the same speed as 068's push (0.03 in 2.04 s), on from its last framing
            Plate.cam(g, { z: Plate.lerp(1.03, 1.0484, u), cx: Plate.lerp(712, 704.6, u), cy: Plate.lerp(556, 564, u) }, () => {
                Plate.layer(g, ID, 'bg');
                lights(g, ts, [1092, 122], [1100, 645, 800]);
                Plate.layer(g, ID, 'fig', { y: 1.4 * Plate.breath(tw, 3.4) });
            });
        },
    });
})();
