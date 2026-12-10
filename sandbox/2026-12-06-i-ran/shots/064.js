// 064 · «The world changes · 3». He runs past the bus stop by the rice fields; she stands at the stop.
// One of five places in one run cut on the beat (062–066): a held pose. He stays at the same place
// in the frame across the five cuts (the camera's centre is set from his eye, read under a grid),
// travelling right at the same pace in all five: the camera tracks him at a constant speed, the
// set slides left behind him, he bobs on twos at a run's pace (2.9 steps a second, 4 px, the bob's
// phase on the film's clock so it carries across the cuts), faint speed streaks in code behind him.
(() => {
    const ID = '064', [T0] = Plate.TIMES[ID];
    const V = 12, Z = 1.06, EYE = [610, 397];               // plate px a second; his eye in the still
    const CX = EYE[0] + 80, CY = EYE[1] + 120;
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    // a run's bob: up off the ground between footfalls, on twos
    const bob = (tw) => -4 * Math.abs(Math.sin(Math.PI * 2.9 * tw));
    // speed streaks: thin light lines racing left across the set, behind him (on twos)
    function streaks(g, tw) {
        Plate.px(g, ID, () => {
            g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round';
            for (let i = 0; i < 18; i++) {
                const a = hash(i + 11), b = hash(i * 7 + 3), c = hash(i * 13 + 5);
                const y = 120 + (960 - 120) * a, len = 160 + 300 * b, sp = 1300 + 900 * c, span = 2400;
                const x = (((b * span - sp * tw) % span) + span) % span - 500;
                const gr = g.createLinearGradient(x, 0, x + len, 0);
                gr.addColorStop(0, 'rgba(255,255,240,0)'); gr.addColorStop(0.7, 'rgba(255,255,240,' + (0.10 + 0.10 * c).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,255,240,0)');
                g.strokeStyle = gr; g.lineWidth = 1.5 + 2 * a;
                g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y); g.stroke();
            }
            g.restore();
        });
    }
    Plate.shot(ID, {
        zmax: Z,
        draw(g, t) {
            const tw = Plate.twos(t, 0), s = V * (t - T0), b = bob(tw);
            Plate.cam(g, { z: Z, cx: CX + s, cy: CY }, () => {
                Plate.layer(g, ID, 'bg');
                streaks(g, tw);
                Plate.layer(g, ID, 'akane');               // she stands at the stop: with the set
                Plate.layer(g, ID, 'shadow', { x: s });
                Plate.layer(g, ID, 'fig', { x: s, y: b });
            });
        },
    });
})();
