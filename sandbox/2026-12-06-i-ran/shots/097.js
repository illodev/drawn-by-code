// 097 · «The coast» (261.96–265.25 s). From high up: the coast, the islands and the fields at
// sunset, the pair tiny against the sky, running.
// What moves: the camera drifts slowly along the coast (up it, towards the hills, pushing in a
// little); the pair (a figure added to the plate by hand, the model misses them) bobs on twos at a
// run's pace and drifts left with their run; the sea glints in the low sun (sparks in 'screen'
// that flash and fade, where the still's sea catches the light).
(() => {
    const ID = '097', [T0, T1] = Plate.TIMES[ID];
    const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const STEP = 1 / 2.9;
    Plate.shot(ID, {
        zmax: 1.09,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), uu = (tt - T0) / (T1 - T0), e = Plate.ease(u), s = t - T0;
            Plate.cam(g, { z: Plate.lerp(1.006, 1.085, e), cx: Plate.lerp(724, 690, e), cy: Plate.lerp(543, 505, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    // glints: each lives 0.5 s, on twos, at a hashed place on the lit water
                    for (let i = 0; i < 70; i++) {
                        const life = 0.5, ph = hs(i, 1) * life, k = Math.floor((s + ph) / life), v = ((s + ph) % life) / life;
                        const y = 380 + hs(i + k * 97, 2) * 600, x = hs(i + k * 97, 3) * (330 - (y - 380) * 0.18);
                        const a = Math.sin(Math.PI * Math.floor(v * 6) / 6) * (0.3 + 0.4 * hs(i + k * 97, 4)) * (1 - (y - 380) / 900);
                        const r = 1.2 + 1.8 * hs(i + k * 97, 5);
                        g.fillStyle = `rgba(255,226,170,${a})`;
                        g.fillRect(x - r * 2.5, y - r * 0.35, r * 5, r * 0.7);
                        const gl = g.createRadialGradient(x, y, 0, x, y, r * 3);
                        gl.addColorStop(0, `rgba(255,230,180,${a * 0.6})`); gl.addColorStop(1, 'rgba(255,230,180,0)');
                        g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 3, 0, Math.PI * 2); g.fill();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', { x: -6 * uu, y: -1.2 * Math.abs(Math.sin(Math.PI * (tt - T0) / STEP)) });
            });
        },
    });
})();
