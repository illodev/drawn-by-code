// Dev sheet of the keeper: 0 s line | flat | lit · 1 s the lit figure · 2 s the head · 3 s the hands and elbows.
const DD = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 4, logical: [1600, 1000], uses: ['styles/painted-light/paint.js', DD + 'keeper.js'], fonts: [], shots: [[0, 4, 'keeper']],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t) {
        const G = g.createLinearGradient(0, 0, 0, 1000); G.addColorStop(0, '#174570'); G.addColorStop(1, '#2c77a8'); g.fillStyle = G; g.fillRect(0, 0, 1600, 1000);
        const lamp = (c) => { PaintedLight.glow(c, 0, 110, 260, '#ffb45a', 0.6); PaintedLight.dot(c, 0, 110, 30, 50, 0, '#ffe9b0'); };
        const p = { t: 0.4, look: [1, 0] };
        if (t < 1) for (const [i, m] of ['line', 'flat', 'lit'].entries()) { g.save(); g.fillStyle = ['#b6b797', '#808080', '#0000'][i]; g.fillRect(i * 533, 0, 533, 1000); g.beginPath(); g.rect(i * 533, 0, 533, 1000); g.clip(); g.translate(i * 533 + 255, 930); g.scale(0.54, 0.54); Keeper.draw(g, p, m, m === 'lit' ? lamp : null); g.restore(); }
        else if (t < 2) { g.save(); g.translate(760, 970); g.scale(0.74, 0.74); Keeper.draw(g, p, 'lit', lamp); g.restore(); }
        else if (t < 3) { g.save(); g.translate(640, 900); g.scale(2.5, 2.5); Keeper.head(g, p, 'lit'); g.restore(); }
        else for (const [i, [x, y, s]] of [[370, -1220, 2.7], [90, -880, 2.7], [250, -960, 1.7], [-140, -790, 1.7]].entries()) { const X = i % 2 * 800, Y = i >> 1 ? 500 : 0; g.save(); g.beginPath(); g.rect(X, Y, 796, 496); g.clip(); g.translate(X + 400 - x * s, Y + 250 - y * s); g.scale(s, s); Keeper.draw(g, p, 'lit', lamp); g.restore(); }
    },
});
