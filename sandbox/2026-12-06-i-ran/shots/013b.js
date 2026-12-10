// 013b · «Out of the avenue» (53.25–54.88 s). A second framing of plate 013: nearer on Riku, waist
// up, still walking right along the fence.
// A held pose: he bobs on twos at a walking pace and the camera travels right with him, so the
// street behind slides left; at this size the street is drawn a little soft (it is far behind him
// and its trace is coarse).
(() => {
    const ID = '013', KEY = '013b', [T0] = Plate.TIMES[KEY];
    Plate.shot(ID, {
        key: KEY, zmax: 1.75,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), dx = 14 * u;
            const bob = -2.5 * Math.abs(Math.sin(Math.PI * 1.9 * (tt - T0) + 0.8));
            Plate.cam(g, { z: 1.75, cx: 745 + dx, cy: 580 }, () => {
                Plate.layer(g, ID, 'bg', { soft: 2 });
                Plate.layer(g, ID, 'fig', { x: dx, y: bob });
            });
        },
    });
})();
