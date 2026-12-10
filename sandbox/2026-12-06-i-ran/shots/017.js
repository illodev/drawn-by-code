// 017 · «The road» (59.75–64.58 s). Night: Riku walks right past the appliance shop (its stacked
// televisions full of static) towards the vending machine and the empty lot.
// A held pose: he bobs on twos at a walking pace and the camera travels right with him (a pan of
// 20 px with a 7 % push in), so the street slides left behind him; he is slid over the painted-in
// background by exactly the pan (kept short: what shows of it is a smear). The world: the static
// on the shop's screens boils (as in 017a).
(() => {
    const ID = '017', [T0] = Plate.TIMES[ID], W = 1448, H = 1086;
    const fit = (c, z, span) => Plate.clamp(c, span / (2 * z), span - span / (2 * z));
    const SCREENS = [[184, 430, 238, 474], [266, 430, 322, 474], [347, 430, 402, 474], [429, 430, 487, 474],
        [184, 496, 247, 544], [268, 496, 322, 544], [353, 496, 412, 544], [440, 496, 492, 544],
        [222, 570, 262, 628], [305, 570, 372, 628], [413, 570, 482, 628]];
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.07,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), d = Math.round((tt - T0) * 12), z = 1 + 0.07 * u;
            const cx = fit(W / 2 + 20 * u, z, W), dx = cx - W / 2;
            const bob = -2.5 * Math.abs(Math.sin(Math.PI * 1.9 * (tt - T0) + 2.1));
            Plate.cam(g, { z, cx, cy: H / 2 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'shop');
                Plate.px(g, ID, () => statik(g, d));
                Plate.layer(g, ID, 'fig', { x: dx, y: bob });
            });
        },
    });
    function statik(g, d) {
        g.save();
        g.globalCompositeOperation = 'screen';
        SCREENS.forEach(([x0, y0, x1, y1], k) => {
            g.fillStyle = 'rgba(150,175,170,' + (0.05 + 0.07 * hash(k * 31 + d)) + ')';
            g.fillRect(x0, y0, x1 - x0, y1 - y0);
            const n = Math.round((x1 - x0) * (y1 - y0) / 14);
            for (let i = 0; i < n; i++) {
                const a = hash(d * 7919 + k * 613 + i * 3.1), b = hash(d * 104729 + k * 37 + i * 1.7 + 0.5);
                g.fillStyle = 'rgba(225,235,232,' + (0.25 + 0.5 * hash(i * 13 + d * 5 + k)) + ')';
                g.fillRect(x0 + a * (x1 - x0 - 2), y0 + b * (y1 - y0 - 2), 1.6, 1.3);
            }
        });
        g.restore();
    }
})();
