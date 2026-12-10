// 101b · «The crossing, after» (281.71–285.00 s). A second framing of plate 101: the same crossing
// once the train has gone, nearer, on the road climbing away beyond the tracks into the low sun.
// What moves: very little, on purpose (the air is still): the camera drifts in slowly on the road
// (zoom 1.38 → 1.44, a few pixels up the road). The lamps hold steady as the still has them, lit, and
// the barriers stay down: the plate has no drawing of them dark or raised.
(() => {
    const ID = '101', KEY = '101b';
    Plate.shot(ID, {
        key: KEY,
        zmax: 1.44,
        draw(g, t, u) {
            const e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1.38, 1.44, e), cx: 700, cy: Plate.lerp(440, 428, e) }, () => {
                Plate.all(g, ID);
            });
        },
    });
})();
