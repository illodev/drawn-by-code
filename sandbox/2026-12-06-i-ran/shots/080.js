// 080 · «First light · 2». Close on her, his shoulder in the foreground: she holds the headphones
// out to give them back. What moves: a slow push in on her; each breathes on twos (the headphones in
// her hands go with her, the hands are the still's); she blinks once in the middle; the town's far
// lights twinkle behind them.
(() => {
    const ID = '080', [T0] = Plate.TIMES[ID];
    const EYES = [
        [[856, 468], [868, 460], [885, 458], [897, 465], [900, 480], [896, 498], [884, 508], [868, 506], [858, 492]],
        [[955, 462], [970, 452], [992, 450], [1010, 456], [1014, 470], [1005, 488], [990, 498], [972, 500], [960, 490], [955, 476]],
    ];
    const LIGHTS = [[450, 42], [522, 170], [332, 237], [1030, 158], [1118, 185], [1160, 243], [1245, 262], [1297, 230], [560, 122], [598, 123], [355, 205]];
    const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), n = Math.round((tt - T0) * 12);
            const her = { y: 1.3 * Plate.breath(tt + 0.8, 3.1) }, him = { y: 1.6 * Plate.breath(tt, 3.4) };
            Plate.cam(g, { z: Plate.lerp(1.0, 1.05, Plate.ease(u)), cx: Plate.lerp(724, 800, Plate.ease(u)), cy: Plate.lerp(543, 520, Plate.ease(u)) }, () => {
                Plate.layer(g, ID, 'bg', { soft: 3 }); // out of focus behind her
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    LIGHTS.forEach(([x, y], i) => {
                        const a = 0.12 + 0.22 * hash(i * 31 + Math.floor((n + i) / 2));
                        const r = g.createRadialGradient(x, y, 1, x, y, 16);
                        r.addColorStop(0, `rgba(255,200,120,${a})`); r.addColorStop(1, 'rgba(255,190,110,0)');
                        g.fillStyle = r; g.fillRect(x - 16, y - 16, 32, 32);
                    });
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', her);
                Plate.on(g, ID, 'fig', her, () => {
                    const k = Plate.blink(t, T0 + 0.5), skin = Plate.colour(ID, 'fig', 930, 520);
                    for (const eye of EYES) Plate.lid(g, { eye, k, skin, ink: '#3a2420' });
                });
                Plate.layer(g, ID, 'riku', him);
            });
        },
    });
})();
