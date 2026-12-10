// 047 · «The can». Close on the vending machine's tray (the lettering above it says «take out»):
// the can he bought drops into it.
// What moves: the can falls in from the chute above in three drawings (260, 110 and 22 pixels
// high, turning as it comes), lands, bounces a hair (6 pixels) and lies still; the camera jolts
// on the landing (2 drawings, 3 pixels) and then pushes in on the can; the machine's two little
// lamps above the tray glow.
(() => {
    const ID = '047', [T0] = Plate.TIMES[ID];
    const FALL = T0 + 2 / 12; // two drawings of the empty tray first
    const DROP = [[-260, 0.16], [-110, 0.07], [-22, 0.02], [-6, 0]]; // height, turn: per drawing, then 0
    const WINDOW = [[302, 338], [1098, 338], [1098, 800], [302, 800]]; // the tray's opening: the can stays inside it
    // Where the can lies, the background is painted in (a smear of the tray): until it lands, that
    // patch is covered with the tray two tiles away (the same rows of tiles, the tile lines nearly
    // upright there): its left half from the left, its right half from the right, so neither copy
    // takes in the can or the tray's ends
    const PATCH = [
        [[[574, 594], [700, 594], [700, 734], [596, 734], [578, 722], [574, 640]], 160],
        [[[700, 594], [812, 592], [820, 616], [820, 730], [800, 734], [700, 734]], -160],
    ];
    const LAMPS = [[346, 290], [1030, 294]];
    Plate.shot(ID, {
        zmax: 1.08,
        draw(g, t, u) {
            const n = Math.floor((Plate.twos(t, FALL) - FALL) * 12 + 1e-6);
            const [dy, r] = n < 0 ? [null, 0] : n < DROP.length ? DROP[n] : [0, 0];
            const jolt = n === DROP.length - 1 ? 3 : n === DROP.length ? -1.5 : 0;
            Plate.cam(g, { z: Plate.lerp(1.0, 1.07, Plate.ease(u)), cx: Plate.lerp(724, 700, Plate.ease(u)), cy: Plate.lerp(543, 600, Plate.ease(u)) + jolt }, () => {
                Plate.layer(g, ID, 'bg');
                if (dy !== 0) for (const [clip, x] of PATCH) Plate.layer(g, ID, 'bg', { x, clip });
                if (dy !== null) Plate.layer(g, ID, 'can', { y: dy, r, at: [697, 664], clip: WINDOW });
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (const [x, y] of LAMPS) {
                        const lg = g.createRadialGradient(x, y, 0, x, y, 42);
                        lg.addColorStop(0, 'rgba(210,230,255,0.22)'); lg.addColorStop(1, 'rgba(210,230,255,0)');
                        g.fillStyle = lg; g.fillRect(x - 42, y - 42, 84, 84);
                    }
                    g.restore();
                });
            });
        },
    });
})();
