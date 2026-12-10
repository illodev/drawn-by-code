// 043 · «At the crossing». A level crossing at dusk: he walks across the tracks away from us,
// the bag in his hand; she stands waiting on the far side. A held pose (one drawing of a walk).
// What moves: he bobs at a walk's pace on twos (1.9 steps a second, 2 pixels) and draws away a
// little (sliding up the frame and shrinking 2 %, about his foot); she breathes; the crossing's
// red lamps blink in turn (each signal's two lamps alternating, on twos); the camera tilts up a
// touch and pushes in towards her.
(() => {
    const ID = '043', [T0, T1] = Plate.TIMES[ID];
    const FOOT = [382, 1025];
    // the signals' lamp pairs (dark red in the still), measured under a grid
    // `fig` is painted in under Akane (a split part's parent goes on under it): drawn without her box,
    // so what is painted in there does not slide with him (the frame, with her box notched out)
    const NOT_AKANE = [[0, 0], [1448, 0], [1448, 1086], [0, 1086], [0, 536], [554, 536], [554, 752], [632, 752], [632, 536], [0, 536]];
    const LAMPS = [[[75, 456], [130, 456]], [[990, 457], [1046, 457]]];
    Plate.shot(ID, {
        zmax: 1.07,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), s = tt - T0, uu = s / (T1 - T0);
            const bob = -2 * Math.abs(Math.sin(Math.PI * 1.9 * s));
            Plate.cam(g, { z: Plate.lerp(1.0, 1.06, Plate.ease(u)), cx: Plate.lerp(724, 640, Plate.ease(u)), cy: Plate.lerp(543, 560, Plate.ease(u)) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'lighter';
                    const on = Math.floor(s * 2.6) % 2; // which lamp of each pair is lit
                    for (const pair of LAMPS) {
                        const [x, y] = pair[on];
                        const gr = g.createRadialGradient(x, y, 0, x, y, 34);
                        gr.addColorStop(0, 'rgba(255,90,60,0.85)'); gr.addColorStop(0.3, 'rgba(230,40,30,0.45)'); gr.addColorStop(1, 'rgba(200,20,20,0)');
                        g.fillStyle = gr; g.fillRect(x - 34, y - 34, 68, 68);
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', { y: bob - 8 * uu, s: 1 - 0.02 * uu, at: FOOT, clip: NOT_AKANE });
                Plate.layer(g, ID, 'akane', { y: 0.8 * Plate.breath(tt, 3.0) });
            });
        },
    });
})();
