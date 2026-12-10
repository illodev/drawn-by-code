// 104 · «The walkman» (288.33–298.33 s, the film's longest shot). What is left: his walkman and
// headphones on the pavement at sunrise, and a gull beside them, wings raised.
// Beats (s from the shot's start):
//   0.0–2.8  near on the walkman and the headphones (zoom 2.0, framed so the gull is just out of
//            frame at the left), still: the cassette's reels do not turn; the street runs off
//            behind them to the low sun, whose star flickers.
//   2.8–6.3  the camera pulls back (eased) to the still's framing: the gull, wings spread, is
//            discovered standing beside them.
//   6.3–6.9  held on the whole: the gull breathes (its figure a pixel up and down, on twos).
//   6.9–7.6  it turns its head down towards the walkman (the head, split along the back of the head
//            and across the neck, turned 4° about the neck, on twos) and keeps looking at it.
//   8.4      it blinks (a lid in code over its eye, riding on the head); holds to the end.
// Near, the ground is softened (a blurred copy of the background over it, fading out with the pull
// back). The sun's star flickers through the whole shot (soft rays in code, 'screen', deterministic).
// The wings do not move: they are spread in the still, and the only cut that would free them runs
// across the white of the body.
(() => {
    const ID = '104', [T0] = Plate.TIMES[ID];
    const SUN = [618, 517], EYE = [446, 530], PIV = [432, 605];
    const h = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const eye = []; for (let k = 0; k < 16; k++) eye.push([EYE[0] + 10.5 * Math.cos(k * Math.PI / 8), EYE[1] + 10.5 * Math.sin(k * Math.PI / 8)]);
    Plate.shot(ID, {
        zmax: 2.0,
        draw(g, t, u) {
            const s = t - T0, tt = Plate.twos(t, T0) - T0, b = Plate.breath(tt, 2.6);
            const pull = Plate.ease((s - 2.8) / 3.5);
            const z = Plate.lerp(2.0, 1.0, pull), cx = Plate.lerp(905, 724, pull), cy = Plate.lerp(705, 543, pull);
            const turn = 0.07 * Plate.ease((tt - 6.9) / 0.7);
            Plate.cam(g, { z, cx, cy }, () => {
                Plate.layer(g, ID, 'bg');
                // near, the ground's traced patches read as blotches: a softened copy over it while the
                // camera is near, fading out as it pulls back (the still at twice its size is as soft)
                if (pull < 1) Plate.layer(g, ID, 'bg', { soft: 1.2, alpha: 1 - pull });
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    const fl = 0.7 + 0.3 * h(Math.floor(s * 12) + 3);
                    const cg = g.createRadialGradient(SUN[0], SUN[1], 0, SUN[0], SUN[1], 70 * fl);
                    cg.addColorStop(0, 'rgba(255,230,170,0.5)'); cg.addColorStop(1, 'rgba(255,170,100,0)');
                    g.fillStyle = cg; g.fillRect(SUN[0] - 80, SUN[1] - 80, 160, 160);
                    for (let k = 0; k < 6; k++) {
                        const a = k * Math.PI / 3 + 0.3, len = (90 + 70 * h(k + Math.floor(s * 12) * 5)) * fl;
                        const lg = g.createLinearGradient(SUN[0], SUN[1], SUN[0] + Math.cos(a) * len, SUN[1] + Math.sin(a) * len);
                        lg.addColorStop(0, 'rgba(255,215,160,0.32)'); lg.addColorStop(1, 'rgba(255,160,120,0)');
                        g.strokeStyle = lg; g.lineWidth = 2.5;
                        g.beginPath(); g.moveTo(SUN[0], SUN[1]); g.lineTo(SUN[0] + Math.cos(a) * len, SUN[1] + Math.sin(a) * len); g.stroke();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'props');
                const by = 1.2 * b;
                Plate.layer(g, ID, 'fig', { y: by });
                const head = { y: by, r: turn, at: PIV };
                Plate.layer(g, ID, 'head', head);
                const k = Plate.blink(t, T0 + 8.4), skin = Plate.colour(ID, 'head', 425, 522);
                Plate.on(g, ID, 'head', head, () => Plate.lid(g, { eye, k, skin, ink: '#3a3030' }));
            });
        },
    });
})();
