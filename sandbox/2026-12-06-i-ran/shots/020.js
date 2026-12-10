// 020 · «The lamps» (71.08–74.38 s). Night falls on a long street: Riku, small, walks towards us
// down the middle of it.
// What moves: the camera pushes in slowly towards the street's far end; the street lamps come on
// one after another towards the vanishing point: the two nearest are lit in the still, and four
// more come on in turn down the same line of poles, smaller as they go (soft discs and rays in
// code, 'screen'), each with a flicker. Riku bobs on twos at a walking pace and grows a little as
// he comes nearer.
(() => {
    const ID = '020', [T0] = Plate.TIMES[ID];
    const FEET = [697, 711];
    // [x, y, core radius, second (into the shot) it comes on]: down the line from the still's two
    // lamps to the vanishing point (720, 600), spaced as equal steps in depth
    const LAMPS = [[781, 547, 5, 0.45], [764, 562, 4, 0.95], [754, 571, 3.2, 1.35], [748, 576, 2.6, 1.7]];
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), s = tt - T0;
            Plate.cam(g, { z: Plate.lerp(1.0, 1.05, Plate.ease(u)), cx: 724, cy: 560 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => lamps(g, s));
                const bob = -1.2 * Math.abs(Math.sin(Math.PI * 1.9 * s));
                Plate.layer(g, ID, 'fig', { y: bob, s: 1 + 0.012 * u, at: FEET });
            });
        },
    });
    // a lamp's light 0 → 1: off, then on, dim, on (a drawing each) and steady
    const light = (s, at) => { const k = Math.floor((s - at) * 12 + 1e-6); return k < 0 ? 0 : k === 1 ? 0.3 : 1; };
    function lamps(g, s) {
        g.save();
        g.globalCompositeOperation = 'screen';
        LAMPS.forEach(([x, y, r, at]) => {
            const a = light(s, at);
            if (a <= 0) return;
            const flash = Math.exp(-(s - at) * 5), halo = r * 5.5 * (1 + 0.4 * flash), k = 0.7 * a + 0.3 * flash;
            const h = g.createRadialGradient(x, y, 0, x, y, halo);
            h.addColorStop(0, 'rgba(255,214,150,' + k + ')'); h.addColorStop(0.3, 'rgba(255,190,120,' + k * 0.5 + ')'); h.addColorStop(1, 'rgba(255,180,110,0)');
            g.fillStyle = h; g.fillRect(x - halo, y - halo, halo * 2, halo * 2);
            // the still's lamps have eight thin rays: these have them too, shorter as they go
            g.strokeStyle = 'rgba(255,205,140,' + 0.3 * a + ')'; g.lineWidth = Math.max(0.6, r * 0.2); g.lineCap = 'round';
            g.beginPath();
            for (let i = 0; i < 8; i++) {
                const an = i * Math.PI / 4, L = r * (i % 2 ? 3.2 : 4.2);
                g.moveTo(x + Math.cos(an) * r * 0.8, y + Math.sin(an) * r * 0.8); g.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L);
            }
            g.stroke();
            g.fillStyle = 'rgba(255,226,170,' + 0.85 * a + ')'; g.beginPath(); g.arc(x, y, r * 0.55, 0, Math.PI * 2); g.fill();
        });
        g.restore();
    }
})();
