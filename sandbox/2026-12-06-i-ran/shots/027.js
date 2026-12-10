// 027 · «The doors» (90.67–93.92 s). Riku walks right along the lit store front, towards its automatic
// doors, the bag under his arm.
// What moves: a held pose: his figure bobs on twos at the pace of a walk (1.9 steps a second, 2.5
// pixels) and goes a little right (5 pixels: further bares the background painted in behind
// him); the camera pans right with him and pushes in a little, towards the doors. The doors do not
// open: behind them there is nothing traced to show.
(() => {
    const ID = '027', [T0] = Plate.TIMES[ID];
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), w = tt - T0, ph = Math.PI * 1.9 * w;
            const bob = -2.5 * Math.abs(Math.sin(ph)), e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.05, e), cx: Plate.lerp(720, 770, e), cy: Plate.lerp(540, 560, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { x: 5 * (w / 3.25), y: bob });
            });
        },
    });
})();
