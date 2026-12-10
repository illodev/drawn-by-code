// 017a · «The station road» (56.50–58.13 s). A second framing of plate 017: an insert on the
// appliance shop's window and sign, left of the still, no figure in frame (he enters in 017).
// What moves: the camera slides slowly right along the window; the televisions stacked in it show
// static that boils (specks drawn over each screen on twos, a hash of the drawing: no random).
(() => {
    const ID = '017', KEY = '017a', [T0] = Plate.TIMES[KEY];
    // the screens, read under a grid: [x0, y0, x1, y1] inside each set's bezel
    const SCREENS = [[184, 430, 238, 474], [266, 430, 322, 474], [347, 430, 402, 474], [429, 430, 487, 474],
        [184, 496, 247, 544], [268, 496, 322, 544], [353, 496, 412, 544], [440, 496, 492, 544],
        [222, 570, 262, 628], [305, 570, 372, 628], [413, 570, 482, 628]];
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        key: KEY, zmax: 2.3,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), d = Math.round((tt - T0) * 12);
            Plate.cam(g, { z: 2.3, cx: Plate.lerp(322, 368, Plate.ease(u)), cy: 440 }, () => {
                Plate.all(g, ID);
                Plate.px(g, ID, () => statik(g, d));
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
