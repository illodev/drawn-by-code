// 051 · «The cloud» (3.3 s). A small pink cloud, lit from below, alone among the stars over the bridge.
// What moves: the cloud drifts slowly to the right (a layer slid) and the camera follows it, pushing in
// on it from the still's framing (it is the subject); the stars twinkle (the trace drops them as
// specks: they are put back in code where the still has them, the lower ones read under a grid); the
// lamp at the foot of the bridge glints (drawn as light over the plate's glow).
(() => {
    const ID = '051', [T0, T1] = Plate.TIMES[ID];
    const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    // a star: a soft point that twinkles (its phase a hash of its index)
    function stars(g, list, tt) {
        g.save(); g.globalCompositeOperation = 'screen';
        list.forEach(([x, y, v], i) => {
            const ph = hash(i, 3), a = (v / 255) * (0.72 + 0.28 * Math.sin(tt * (2.2 + 2.5 * ph) + ph * 40)), r = 0.7 + 0.9 * (v / 255);
            const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.2);
            gr.addColorStop(0, `rgba(240,236,250,${a.toFixed(3)})`); gr.addColorStop(0.35, `rgba(220,215,240,${(a * 0.55).toFixed(3)})`); gr.addColorStop(1, 'rgba(200,200,240,0)');
            g.fillStyle = gr; g.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
        });
        g.restore();
    }
    const STARS = [[1005, 57, 203], [835, 400, 201], [918, 20, 201], [584, 131, 201], [1161, 59, 201], [275, 220, 200], [828, 333, 200], [829, 42, 200], [1148, 234, 200], [333, 118, 199], [937, 70, 199], [1126, 233, 199], [606, 805, 190], [942, 844, 170], [974, 825, 160], [1086, 884, 170], [923, 971, 200], [906, 984, 150], [763, 933, 150], [411, 814, 150], [1219, 971, 190]];
    Plate.shot(ID, {
        zmax: 1.22,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), dx = 40 * (t - T0) / (T1 - T0), e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.22, e), cx: Plate.lerp(724, 547 + dx, e), cy: Plate.lerp(543, 505, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => stars(g, STARS, tt));
                // the lamp at the foot of the bridge (bottom edge): its glint, drawn as light over the plate's glow
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    const f = 0.94 + 0.06 * Math.sin(tt * 9);
                    const gr = g.createRadialGradient(745, 1076, 0, 745, 1076, 46);
                    gr.addColorStop(0, `rgba(255,236,190,${(0.9 * f).toFixed(3)})`); gr.addColorStop(0.2, `rgba(255,190,120,${(0.35 * f).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,170,100,0)');
                    g.fillStyle = gr; g.fillRect(699, 1030, 92, 56);
                    g.lineWidth = 1.6;
                    for (const a of [0.5, 0.5 + Math.PI / 2]) {
                        const dx = Math.cos(a) * 34, dy = Math.sin(a) * 34, lg = g.createLinearGradient(745 - dx, 1076 - dy, 745 + dx, 1076 + dy);
                        lg.addColorStop(0, 'rgba(255,240,200,0)'); lg.addColorStop(0.5, `rgba(255,244,210,${(0.7 * f).toFixed(3)})`); lg.addColorStop(1, 'rgba(255,240,200,0)');
                        g.strokeStyle = lg; g.beginPath(); g.moveTo(745 - dx, 1076 - dy); g.lineTo(745 + dx, 1076 + dy); g.stroke();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'cloud', { x: dx, y: -0.15 * dx });
            });
        },
    });
})();
