// 067 · «Postcard 2» (184.58–186.21 s). The pier from afar at night: the two of them crouched at its
// end, the lamp, the sea, and the pink cloud lit from inside.
// What moves: a slow push in towards the pair (1.00 → 1.045); the cloud breathes (its inner glow swells
// and fades, in code); the lamp flickers (its halo and star, on twos); the lamp's light on the water
// shimmers (short glints along its reflection, changing on twos). The pair are tiny and held.
(() => {
    const ID = '067', [T0] = Plate.TIMES[ID];
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const LAMP = [548, 272], CLOUD = [722, 178], WATER = [547, 540, 700]; // read under a grid
    Plate.shot(ID, {
        zmax: 1.045,
        draw(g, t, u) {
            const tw = Plate.twos(t, T0), ts = tw - T0, e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1, 1.045, e), cx: Plate.lerp(724, 730, e), cy: Plate.lerp(543, 580, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    // the cloud's breath: a slow swell of its inner light
                    const br = 0.5 + 0.5 * Math.sin((t - T0) * 2.4 - 1.2);
                    let r = g.createRadialGradient(CLOUD[0], CLOUD[1], 0, CLOUD[0], CLOUD[1], 95);
                    r.addColorStop(0, 'rgba(255,200,150,' + (0.10 + 0.14 * br).toFixed(3) + ')'); r.addColorStop(0.6, 'rgba(255,150,170,' + (0.05 * br).toFixed(3) + ')'); r.addColorStop(1, 'rgba(255,140,170,0)');
                    g.fillStyle = r; g.fillRect(CLOUD[0] - 100, CLOUD[1] - 100, 200, 200);
                    // the lamp: a flicker on twos
                    const fl = 0.75 + 0.25 * hash(Math.round(ts * 12)) * (hash(Math.round(ts * 12) + 40) > 0.6 ? 1 : 0.3);
                    r = g.createRadialGradient(LAMP[0], LAMP[1], 0, LAMP[0], LAMP[1], 46);
                    r.addColorStop(0, 'rgba(255,240,200,' + (0.35 * fl).toFixed(3) + ')'); r.addColorStop(0.3, 'rgba(255,220,160,' + (0.12 * fl).toFixed(3) + ')'); r.addColorStop(1, 'rgba(255,210,150,0)');
                    g.fillStyle = r; g.fillRect(LAMP[0] - 46, LAMP[1] - 46, 92, 92);
                    // its light on the water: glints along the reflection, each drawing a new set
                    const d = Math.round(ts * 12);
                    for (let i = 0; i < 22; i++) {
                        const h = hash(i * 13 + d * 7), y = WATER[1] + (WATER[2] - WATER[1]) * hash(i * 5 + d), w = 6 + 16 * h * (1 - (y - WATER[1]) / 300);
                        g.fillStyle = 'rgba(255,215,140,' + (0.25 + 0.35 * hash(i + d * 3)).toFixed(3) + ')';
                        g.fillRect(WATER[0] - w / 2 + 10 * (hash(i * 9 + d) - 0.5), y, w, 1.6);
                    }
                    g.restore();
                });
            });
        },
    });
})();
