// 024 · «The level crossing · 2» (82.92–84.13 s). The barrier is down and the train goes by, Riku at
// one of its windows; the near crossing post stands in front of it.
// What moves: the train (its two layers, on ones: a train is not drawn on twos) slides right at a
// steady speed, from the still's place. The camera holds (the train is the motion).
// The train is longer than the frame: what comes in at the left is car A's own body again (its part
// left of the post, x 300-1150, which has no Riku in it), so the frame is covered for the whole shot.
// Where the post's outline was cut out of the train (it slides away from under the post) the train's
// body shows through, from a copy of car A further along.
(() => {
    const ID = '024', [T0] = Plate.TIMES[ID];
    const V = 380; // pixels a second
    const LAMP = [1216, 620]; // the lit lamp's centre, read under a grid
    // the fillers only below the roof line (above it their roof cover would show over the sky)
    const BODY = [[0, 310], [1440, 310], [1440, 932], [0, 932]];
    const CUT = 1150; // car A's layer ends here; the tile before it is car A again, shifted by CUT
    Plate.shot(ID, {
        zmax: 1.0,
        draw(g, t) {
            const D = V * (t - T0);
            Plate.cam(g, { z: 1, cx: 720, cy: 540 }, () => {
                Plate.layer(g, ID, 'bg');
                // the train's body under the holes the post's outline leaves (two copies, one for each tile)
                for (const k of [0, 1]) Plate.layer(g, ID, 'trainA', { x: D + 300 - CUT * k, clip: BODY });
                Plate.layer(g, ID, 'trainA', { x: D - CUT }); // the car coming in at the left
                Plate.layer(g, ID, 'trainA', { x: D });
                Plate.layer(g, ID, 'trainB', { x: D });
                Plate.layer(g, ID, 'post');
                // the lit lamp's glow and its star (a lens's, so it stays put): the still's own slides away with the train
                Plate.px(g, ID, () => {
                    const [x, y] = LAMP;
                    g.save();
                    g.globalCompositeOperation = 'screen';
                    const h = g.createRadialGradient(x, y, 6, x, y, 70);
                    h.addColorStop(0, 'rgba(255,170,140,0.9)'); h.addColorStop(0.3, 'rgba(220,70,60,0.35)'); h.addColorStop(1, 'rgba(220,70,60,0)');
                    g.fillStyle = h; g.beginPath(); g.arc(x, y, 70, 0, Math.PI * 2); g.fill();
                    g.lineCap = 'round';
                    for (const [a, len] of [[0.79, 120], [2.36, 120], [3.93, 120], [5.5, 120], [0, 45], [Math.PI, 45]]) {
                        const r = g.createLinearGradient(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len);
                        r.addColorStop(0, 'rgba(255,190,160,0.75)'); r.addColorStop(1, 'rgba(240,90,80,0)');
                        g.strokeStyle = r; g.lineWidth = 2.2;
                        g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
                    }
                    g.restore();
                });
            });
        },
    });
})();
