// 018 · «The station clock» (64.58–66.21 s). Night: the clock in the station's gable, a quarter to six.
// What moves: the camera pushes in slowly on the clock; a second hand (thin, drawn in code about the
// hands' pivot read under a grid, with the shadow the other hands cast) ticks on every second of the
// film; the minute and hour hands are the still's, still.
(() => {
    const ID = '018', [T0] = Plate.TIMES[ID];
    const PIVOT = [735, 561], LEN = 212, TAIL = 52, SHADOW = [5, 11];
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            Plate.cam(g, { z: Plate.lerp(1.0, 1.05, Plate.ease(u)), cx: 735, cy: 561 }, () => {
                Plate.all(g, ID);
                Plate.px(g, ID, () => {
                    // the tick: a jump to the next second with a small overshoot on its first frame
                    const s = Math.floor(t + 1e-6), into = t - s;
                    const a = ((s % 60) + (into < 1 / 24 ? 0.12 : 0)) * Math.PI / 30;
                    const hand = (ox, oy, col) => {
                        const [px, py] = [PIVOT[0] + ox, PIVOT[1] + oy], sx = Math.sin(a), cy = -Math.cos(a);
                        g.strokeStyle = col; g.lineCap = 'round';
                        g.lineWidth = 4.5; g.beginPath(); g.moveTo(px - sx * TAIL, py - cy * TAIL); g.lineTo(px, py); g.stroke();
                        g.lineWidth = 2.6; g.beginPath(); g.moveTo(px, py); g.lineTo(px + sx * LEN, py + cy * LEN); g.stroke();
                        g.fillStyle = col; g.beginPath(); g.arc(px, py, 7, 0, Math.PI * 2); g.fill();
                    };
                    hand(SHADOW[0], SHADOW[1], 'rgba(60,40,30,0.28)');
                    hand(0, 0, '#2a2629');
                });
            });
        },
    });
})();
