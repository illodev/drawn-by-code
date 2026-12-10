// 075 · «The video shop». Night in the video room: she kneels with the cat in front of the TVs,
// he stands behind her; the only light is the screens'.
// What moves: a slow push in towards her and the big TV; both breathe (the figure layer, on twos);
// the TV's light flickers on the room and on them: a soft 'screen' wash from the big screen whose
// level changes on twos, the screens themselves brightening with it, the small one on its own beat.
(() => {
    const ID = '075', [T0] = Plate.TIMES[ID];
    const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const quad = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    const BIG = [[992, 538], [1146, 534], [1152, 690], [996, 694]], SMALL = [[818, 722], [900, 722], [902, 795], [820, 795]];
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), n = Math.round((tt - T0) * 12);
            const lv = 0.55 + 0.45 * hash(n), lv2 = 0.5 + 0.5 * hash(n * 3 + 7);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.055, Plate.ease(u)), cx: Plate.lerp(724, 760, Plate.ease(u)), cy: 600 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { y: 1.2 * Plate.breath(tt, 3.4) });
                Plate.px(g, ID, () => {
                    g.save();
                    g.globalCompositeOperation = 'screen';
                    // the big screen's light over the room
                    let r = g.createRadialGradient(1070, 615, 40, 960, 700, 560);
                    r.addColorStop(0, `rgba(120,200,170,${0.13 * lv})`);
                    r.addColorStop(0.5, `rgba(70,140,130,${0.06 * lv})`);
                    r.addColorStop(1, 'rgba(40,60,80,0)');
                    g.fillStyle = r; g.fillRect(0, 0, 1448, 1086);
                    // the screens themselves
                    g.fillStyle = `rgba(120,170,140,${0.03 + 0.07 * lv})`; quad(g, BIG); g.fill();
                    g.fillStyle = `rgba(120,180,120,${0.03 + 0.09 * lv2})`; quad(g, SMALL); g.fill();
                    r = g.createRadialGradient(860, 760, 10, 860, 760, 220);
                    r.addColorStop(0, `rgba(110,190,120,${0.07 * lv2})`); r.addColorStop(1, 'rgba(0,0,0,0)');
                    g.fillStyle = r; g.fillRect(600, 500, 520, 520);
                    g.restore();
                });
            });
        },
    });
})();
