// 022 · «The light comes down» (77.63–80.88 s). Night over the roofs of the town from high up: a
// green star low over the horizon at the left.
// What moves: the green light falls in a straight line from above the frame to where the still has
// it (drawn in code: a white core, a green glow, two crossed rays, a trail), arrives there and
// becomes the still's own star (split off as the layer `star`, the sky painted in behind it), which
// sinks on along the same line and goes out behind the roofs (clipped to the sky above ROOF, the
// roofline read under a grid where it passes). The camera tilts down a little after it.
(() => {
    const ID = '022', [T0, T1] = Plate.TIMES[ID];
    const AT = [189, 405];                       // the still's star (read under a grid)
    const DIR = [-0.3, 1];                         // the line it falls along: a little leftwards
    const FROM = 560;                              // how far up the line it starts (above the frame)
    const FALL = [0.15, 1.75], SINK = [2.15, 2.95];
    // the roofline where the star goes down behind it (read under a grid), flat beyond
    const ROOF = [[0, 467], [126, 467], [127, 472], [165, 471], [175, 470], [176, 473], [183, 473], [184, 469], [210, 469], [211, 471], [232, 471], [236, 473], [252, 473], [253, 471], [270, 471], [271, 473], [300, 472], [1448, 470]];
    const SKY = [[0, 0], [1448, 0], ...ROOF.slice().reverse()];
    const along = (d) => [AT[0] + DIR[0] * d, AT[1] + DIR[1] * d];
    // the still's halo reaches ~120 px past its star: before the star arrives (and after it has sunk)
    // the sky there is the plate's own sky from DX to the right (the sky's colours change only with
    // height), laid in soft rings and kept above the roofs
    const DX = 300, RINGS = [[150, 0.35], [135, 0.35], [120, 0.35], [105, 0.35], [90, 0.35], [75, 1]];
    const disc = (r, [cx, cy] = AT, low = 465) => Array.from({ length: 40 }, (_, i) => [cx + r * Math.cos(i * Math.PI / 20), Math.min(cy + r * Math.sin(i * Math.PI / 20), low)]);
    // the star layer's own cut (r 57) feathered the same way, so no disc of the still's sky shows as it sinks
    const FEATHER = [[56, 0.3], [48, 0.3], [40, 0.4], [32, 1]];
    const DISCS = RINGS.map(([r, a]) => [disc(r), a]);
    const clipSky = (g) => { g.beginPath(); SKY.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); };
    Plate.shot(ID, {
        zmax: 1.04,
        draw(g, t, u) {
            const s = t - T0;
            // the fall: from FROM above (out of frame) to the still's star, faster as it comes
            const f = Plate.clamp((s - FALL[0]) / (FALL[1] - FALL[0])), d = -FROM * (1 - f * f);
            // the sink: on down the line by 80 px, and out
            const k = Plate.clamp((s - SINK[0]) / (SINK[1] - SINK[0])), sink = 80 * k * k;
            const cy = Plate.lerp(543, 560, Plate.ease((s - 0.2) / 2.6));
            Plate.cam(g, { z: Plate.lerp(1.006, 1.04, Plate.ease(u)), cx: 724, cy }, () => {
                Plate.layer(g, ID, 'bg');
                for (const [clip, alpha] of DISCS) Plate.layer(g, ID, 'bg', { x: -DX, clip, alpha });
                // the still's star: in from its arrival, then down behind the roofs
                const a = Plate.clamp((s - FALL[1]) / 0.3) * (1 - 0.6 * k);
                if (a > 0) {
                    const [x, y] = along(sink);
                    for (const [r, al] of FEATHER) {
                        const clip = disc(r, [x, y], 1e9).map(([px, py]) => [px, Math.min(py, Plate.lerp(467, 473, 0.5))]);
                        Plate.layer(g, ID, 'star', { x: x - AT[0], y: y - AT[1], alpha: a * al, blend: 'lighten', clip });
                    }
                }
                // the falling light: out as the still's star comes in
                const b = s < FALL[0] ? 0 : 1 - Plate.clamp((s - FALL[1]) / 0.3);
                if (b > 0) Plate.px(g, ID, () => { g.save(); clipSky(g); light(g, along(d), b, f); g.restore(); });
            });
        },
    });
    function light(g, [x, y], a, f) {
        g.globalCompositeOperation = 'screen';
        // the trail, back up the line, longer as it speeds up
        const len = 30 + 120 * f, [tx, ty] = [x - DIR[0] * len, y - DIR[1] * len];
        const tr = g.createLinearGradient(x, y, tx, ty);
        tr.addColorStop(0, 'rgba(170,255,190,' + 0.55 * a + ')'); tr.addColorStop(1, 'rgba(170,255,190,0)');
        g.strokeStyle = tr; g.lineWidth = 3; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke();
        const glow = g.createRadialGradient(x, y, 0, x, y, 56);
        glow.addColorStop(0, 'rgba(160,255,160,' + 0.85 * a + ')'); glow.addColorStop(0.3, 'rgba(80,215,95,' + 0.5 * a + ')'); glow.addColorStop(1, 'rgba(60,160,80,0)');
        g.fillStyle = glow; g.fillRect(x - 56, y - 56, 112, 112);
        g.strokeStyle = 'rgba(215,255,200,' + 0.6 * a + ')'; g.lineWidth = 1.4;
        g.beginPath();
        for (const [dx, dy] of [[1, 1], [1, -1]]) { g.moveTo(x - 40 * dx, y - 40 * dy); g.lineTo(x + 40 * dx, y + 40 * dy); }
        g.stroke();
        g.fillStyle = 'rgba(250,255,225,' + a + ')'; g.beginPath(); g.arc(x, y, 3.5, 0, Math.PI * 2); g.fill();
    }
})();
