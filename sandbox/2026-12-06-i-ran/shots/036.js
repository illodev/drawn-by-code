// 036 · «Time stops». The aisle of the shop: he (his back to us, the magazine in his hand) and
// she (holding a drink, by the fridges) face to face. Time has stopped: nobody moves, nobody
// breathes or blinks, the paper falling by the window hangs in the air.
// What moves: only the camera, a slow push in towards the space between them, and dust motes
// hanging in the light of the tubes, drifting very slowly (drawn in code, a hash per mote).
(() => {
    const ID = '036', [T0] = Plate.TIMES[ID];
    const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const N = 70;
    Plate.shot(ID, {
        zmax: 1.08,
        draw(g, t, u) {
            Plate.cam(g, { z: Plate.lerp(1.0, 1.065, Plate.ease(u)), cx: Plate.lerp(724, 712, Plate.ease(u)), cy: Plate.lerp(543, 600, Plate.ease(u)) }, () => {
                Plate.all(g, ID);
                // the motes: in the cone of light under the tubes (x 450–1150, y 80–760), slow as ash
                Plate.px(g, ID, () => {
                    const tt = Plate.twos(t, T0) - T0;
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (let i = 0; i < N; i++) {
                        const x = 450 + 700 * hash(i, 1) + 6 * Math.sin(tt * 0.6 + 6.3 * hash(i, 2));
                        const y = 80 + 680 * hash(i, 3) + tt * (2 + 4 * hash(i, 4));
                        const r = 1.2 + 2.6 * hash(i, 5) ** 2, a = 0.18 + 0.32 * hash(i, 6);
                        // brighter near the tubes (the top), fading down the aisle
                        const k = a * Plate.clamp(1.25 - (y - 80) / 700);
                        const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.4);
                        gr.addColorStop(0, 'rgba(255,246,222,' + k.toFixed(3) + ')');
                        gr.addColorStop(0.45, 'rgba(255,240,210,' + (k * 0.5).toFixed(3) + ')');
                        gr.addColorStop(1, 'rgba(255,240,210,0)');
                        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.4, 0, 2 * Math.PI); g.fill();
                    }
                    g.restore();
                });
            });
        },
    });
})();
