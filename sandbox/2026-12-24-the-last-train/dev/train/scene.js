// Dev sheet of the train, the lamp and the barrier. t=0 the layout, 1 the lamp close, 2 no light.
const DT = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 6, logical: [1600, 900], uses: ['styles/painted-light/paint.js', DT + 'train.js'], fonts: [], shots: [[0, 6, 'train']],
    setup() { return {}; },
    draw(g, t) {
        const P = PaintedLight, G = g.createLinearGradient(0, 0, 0, 600); G.addColorStop(0, '#143a66'); G.addColorStop(1, '#3f93c4');
        g.fillStyle = G; g.fillRect(0, 0, 1600, 900); P.glow(g, 1118, 400, 520, '#7fc0dc', 0.55);
        if (t >= 1 && t < 2) { g.fillStyle = '#12304c'; g.fillRect(0, 0, 1600, 900); for (const [x, s] of [[420, 4.6], [1050, 2], [1330, 0.62]]) { g.save(); g.translate(x, 30); g.scale(s, s); Lamp.light(g, 1); Lamp.draw(g, 1); g.restore(); } return; }
        Train.steam(g, t); 
        g.fillStyle = '#23618f'; g.fillRect(1300, 0, 26, 560); g.fillRect(1430, 0, 16, 560); g.fillStyle = '#1b4f78'; g.fillRect(860, 0, 40, 570);
        Train.draw(g);
        g.fillStyle = '#2a77a6'; g.beginPath(); P.trace(g, [[-50, 600, 1], [500, 575], [900, 566], [1040, 552], [1120, 540], [1220, 548], [1400, 560], [1650, 566, 1], [1650, 950, 1], [-50, 950, 1]]); g.fill();
        if (t < 2 || t >= 3) Train.light(g, 1);
        Barrier.draw(g);
        if (t < 2 || t >= 3) { g.save(); g.translate(638, 170); g.scale(0.8, 0.8); Lamp.light(g, 1); Lamp.draw(g, 1); g.restore(); }
    },
});
