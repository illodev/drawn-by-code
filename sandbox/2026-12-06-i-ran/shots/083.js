// 083 · «She fades · 2». He is alone, his hands still out where she was; what is left of her is light.
// What moves: a slow push in on his hands; sparks rise from where she stood, drifting up and away to
// the right (in code, on twos), a few twinkling; the column of light on the left wavers. He does not
// move at all: his hands are the still's, held where they are.
(() => {
    const ID = '083', [T0] = Plate.TIMES[ID];
    const FLARE = [1243, 790]; // the lens flare on the water, read under a grid
    const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.07,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), s = tt - T0;
            Plate.cam(g, { z: Plate.lerp(1.0, 1.06, Plate.ease(u)), cx: Plate.lerp(724, 800, Plate.ease(u)), cy: Plate.lerp(543, 480, Plate.ease(u)) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    const a = 0.85 + 0.1 * Math.sin(s * 4.3) + 0.05 * hash(Math.round(s * 12));
                    const h = g.createLinearGradient(195, 0, 315, 0);
                    h.addColorStop(0, 'rgba(255,190,120,0)'); h.addColorStop(0.5, `rgba(255,190,130,${0.2 * a})`); h.addColorStop(1, 'rgba(255,190,120,0)');
                    g.fillStyle = h; g.fillRect(195, 0, 120, 1086);
                    // the lens flare on the water: a glow and a four-point star, breathing
                    // (the trace makes the flare a ragged blob: it is painted over first with the water either side of it)
                    const [fx, fy] = FLARE, fl = 0.75 + 0.15 * Math.sin(s * 2.7);
                    g.globalCompositeOperation = 'source-over';
                    const col = (x, y) => Plate.colour(ID, 'bg', x, y).match(/\d+/g).map(Number);
                    const wg = g.createLinearGradient(0, fy - 75, 0, fy + 75);
                    for (const dy of [-75, -25, 25, 75]) {
                        const l = col(fx - 110, fy + dy), r = col(fx + 110, fy + dy);
                        wg.addColorStop((dy + 75) / 150, `rgb(${l.map((v, i) => Math.round((v + r[i]) / 2)).join(',')})`);
                    }
                    g.save(); g.filter = 'blur(14px)'; g.fillStyle = wg;
                    g.beginPath(); g.ellipse(fx, fy, 78, 62, 0, 0, 7); g.fill(); g.restore();
                    g.globalCompositeOperation = 'screen';
                    let fg = g.createRadialGradient(fx, fy, 0, fx, fy, 70);
                    fg.addColorStop(0, `rgba(170,135,100,${0.7 * fl})`); fg.addColorStop(0.5, `rgba(140,105,70,${0.45 * fl})`); fg.addColorStop(0.8, `rgba(120,85,55,${0.12 * fl})`); fg.addColorStop(1, 'rgba(120,85,55,0)');
                    g.globalCompositeOperation = 'lighter';
                    g.fillStyle = fg; g.fillRect(fx - 70, fy - 70, 140, 140);
                    // its rays: long ones on the diagonals, short ones square, tapering out
                    for (const [ang, len, w] of [[0.75, 58, 3], [2.39, 58, 3], [0, 30, 2], [Math.PI / 2, 30, 2]]) {
                        const dx = Math.cos(ang) * len, dy = Math.sin(ang) * len;
                        const rg = g.createLinearGradient(fx - dx, fy - dy, fx + dx, fy + dy);
                        rg.addColorStop(0, 'rgba(255,200,140,0)'); rg.addColorStop(0.5, `rgba(200,160,110,${0.4 * fl})`); rg.addColorStop(1, 'rgba(255,200,140,0)');
                        g.strokeStyle = rg; g.lineWidth = w;
                        g.beginPath(); g.moveTo(fx - dx, fy - dy); g.lineTo(fx + dx, fy + dy); g.stroke();
                    }
                    // sparks: born round his hands and where she stood, rising and drifting right, fading as they go
                    g.globalCompositeOperation = 'lighter';
                    for (let i = 0; i < 46; i++) {
                        const life = 1.6 + 1.6 * hash(i + 5), ph = s / life + hash(i), age = ph - Math.floor(ph), gen = Math.floor(ph);
                        const sx = 820 + 160 * hash(i * 13 + gen), sy = 420 + 330 * hash(i * 17 + gen);
                        const x = sx + 90 * age + 14 * Math.sin(age * 6 + i), y = sy - 260 * age;
                        const tw = 0.6 + 0.4 * hash(i * 7 + Math.round(s * 12));
                        const al = Math.sin(Math.PI * age) * 0.6 * tw, rr = 0.6 + 1.0 * hash(i + 31);
                        const r = g.createRadialGradient(x, y, 0, x, y, rr * 3.5);
                        r.addColorStop(0, `rgba(255,226,180,${al})`); r.addColorStop(1, 'rgba(255,200,150,0)');
                        g.fillStyle = r; g.fillRect(x - rr * 3.5, y - rr * 3.5, rr * 7, rr * 7);
                    }
                    g.restore();
                });
            });
        },
    });
})();
