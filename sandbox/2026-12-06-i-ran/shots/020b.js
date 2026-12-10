// 020b · «The road» (76.00–77.63 s). A second framing of plate 020, a moment after 020: nearer on
// the far end of the street, where Riku walks towards us under the lamps, all of them on now.
// What moves: a slow push in on the far end; Riku bobs on twos at a walking pace and keeps growing a
// little as he comes nearer (on from where 020 left him); the four lamps 020 turns on are on (the
// same lamps as 020, steady).
(() => {
    const ID = '020', KEY = '020b', [T0] = Plate.TIMES[KEY], FEET = [697, 711];
    // as in 020: [x, y, core radius, second it came on]
    const LAMPS = [[781, 547, 5, -9], [764, 562, 4, -9], [754, 571, 3.2, -9], [748, 576, 2.6, -9]];
    Plate.shot(ID, {
        key: KEY, zmax: 1.68,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), s = tt - T0;
            Plate.cam(g, { z: Plate.lerp(1.6, 1.68, Plate.ease(u)), cx: 730, cy: 580 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => lamps(g, s));
                const bob = -1.2 * Math.abs(Math.sin(Math.PI * 1.9 * s + 0.7));
                Plate.layer(g, ID, 'fig', { y: bob, s: 1.016 + 0.008 * u, at: FEET });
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
