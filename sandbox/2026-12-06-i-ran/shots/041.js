// 041 · «She picks it up». Night street: Akane, her back to us, kneels on the pavement and picks
// up what he dropped: the walkman in her hand, the headphones lying by her shoe.
// What moves: her long hair, which swung as she knelt, sways and settles (a part cut at the
// shoulders, turned about the cut, a damped swing on twos); her hand and the rest of her do not
// move; the camera eases in a little and down towards her hands; the lamp down the street
// twinkles and the shop's lit window flickers once, faintly.
(() => {
    const ID = '041', [T0, T1] = Plate.TIMES[ID];
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), s = tt - T0;
            const sway = 0.016 * Math.exp(-2.2 * s) * Math.cos(2 * Math.PI * 1.1 * s + 0.3);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.05, Plate.ease(u)), cx: Plate.lerp(724, 800, Plate.ease(u)), cy: Plate.lerp(543, 570, Plate.ease(u)) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    // the street lamp at 1105, 405: a twinkle, on twos
                    const a = 0.22 + 0.1 * Math.sin(s * 23) * Math.sin(s * 7.1);
                    const lg = g.createRadialGradient(1105, 405, 0, 1105, 405, 46);
                    lg.addColorStop(0, 'rgba(255,236,190,' + a.toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,236,190,0)');
                    g.fillStyle = lg; g.fillRect(1059, 359, 92, 92);
                    // the shop window (1170–1420, 420–580): one faint flicker of its tubes
                    const f = s > 0.75 && s < 0.92 ? 0.06 : 0;
                    if (f) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(200,200,215,1)'; g.globalAlpha = 0.35; g.fillRect(1172, 422, 248, 156); }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig');
                Plate.layer(g, ID, 'hand'); // her hand on the walkman, traced finer; it does not move
                Plate.layer(g, ID, 'hair', { r: sway, at: [901, 300] });
            });
        },
    });
})();
