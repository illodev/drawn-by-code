// Dev sheet: the wood's three plates. t = 0 all; 1 the back alone; 2 with stand-ins for train and keeper.
const DW = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 3, logical: [1600, 900], uses: ['styles/painted-light/paint.js', DW + 'wood.js'], fonts: [], shots: [[0, 3, 'wood']],
    setup() { return {}; },
    draw(g, t) {
        Wood.back(g);
        if (t >= 2) { g.fillStyle = '#16293d'; g.fillRect(1043, 250, 150, 330); g.fillRect(1100, 205, 36, 60); g.beginPath(); g.moveTo(1193, 300); g.lineTo(1500, 400); g.lineTo(1500, 560); g.lineTo(1193, 600); g.fill(); g.fillStyle = '#f0c878'; for (let i = 0; i < 9; i++) g.fillRect(1215 + i * 31, 372 + i * 7, 16, 60 - i * 3); }
        if (t < 1 || t >= 2) Wood.mid(g);
        if (t >= 2) { PaintedLight.glow(g, 1118, 372, 300, '#ffe2a0', 0.8); PaintedLight.glow(g, 1118, 372, 60, '#fff6dc', 1); g.fillStyle = '#121b2c'; g.beginPath(); g.moveTo(480, 120); g.lineTo(560, 120); g.lineTo(590, 340); g.lineTo(640, 830); g.lineTo(290, 790); g.lineTo(450, 480); g.lineTo(430, 330); g.fill(); g.fillRect(430, 330, 40, 160); PaintedLight.glow(g, 735, 270, 220, '#ffb050', 0.7); }
        if (t < 1 || t >= 2) Wood.front(g);
    },
});
