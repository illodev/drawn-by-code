// 058 · «In the river» (1.6 s). The aurora seen in the river: its green and violet curtains lie on the
// black water under the bank, where a few people stand watching.
// What moves: the reflections ripple: the water drawn again in thin rows three pixels high, each slid a
// pixel or two left or right in turn, changing on twos; the town's lights on the near water shimmer the
// same way; the camera drifts down a little over the water.
(() => {
    const ID = '058', [T0] = Plate.TIMES[ID];
    const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.04,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), n = Math.round((tt - T0) * 12), e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.04, e), cx: 724, cy: Plate.lerp(543, 570, e) }, () => {
                Plate.layer(g, ID, 'bg');
                for (let y = 242, i = 0; y < 1086; y += 3, i++) {
                    // nearer water (lower) ripples a little wider
                    const amp = 1.0 + 1.2 * (y - 242) / 844, off = amp * (hash(i, n) < 0.5 ? -1 : 1) * (0.5 + 0.5 * hash(i, n + 99));
                    Plate.layer(g, ID, 'bg', { x: off, clip: [[0, y], [1448, y], [1448, y + 3], [0, y + 3]] });
                }
            });
        },
    });
})();
