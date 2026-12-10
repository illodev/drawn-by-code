// 012 · «Title» (41.92–48.42 s). The gate of the arcade at dusk, the long covered street running
// away to the light, and the film's title lettered over its roof. The drums come in on the cut.
// What moves: the camera pushes in slowly down the arcade; the title (the still's own lettering, a
// layer cut out along its border) is there from the first frame, as in the still, and hits one beat
// after the cut, on the frame of the beat: it swells to 1.045 of its size and settles back in a few
// drawings. It never shrinks below its size: what is painted in behind it (the roof, and a ghost of
// the subtitle's outline) is a guess, so it is never shown — coming in from 0.9 was tried and showed it.
(() => {
    const ID = '012', [T0] = Plate.TIMES[ID];
    const IN = Song.B(25, 1); // the second beat of bar 25 (the cut is on its downbeat)
    const AT = [735, 300]; // the title grows from the middle of its lettering
    function title(tt) {
        const v = (tt - IN) / 0.5;
        const s = v < 0 || v >= 1 ? 1 : 1 + 0.045 * (v < 1 / 6 ? 1 : Math.pow(1 - (v - 1 / 6) / (5 / 6), 2)); // hit, then settle
        return { s, at: AT };
    }
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const e = Plate.ease(u), tt = Plate.twos(t, T0);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.05, e), cx: 724, cy: Plate.lerp(543, 560, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig');
                Plate.layer(g, ID, 'title', title(tt));
            });
        },
    });
})();
