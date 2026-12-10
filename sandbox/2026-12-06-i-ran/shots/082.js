// 082 · «She fades · 1». By the river in the column's light, they stand face to face, his hand at
// her cheek, her eyes closed. What moves: a slow push in on them; she grows lighter over the shot (a
// white veil over her figure, from nothing to about half by the cut, on twos), with a few motes of light
// leaving her; he breathes and blinks once; the column of light on the left shimmers. His hand is the
// still's and stays where it is.
(() => {
    const ID = '082', [T0] = Plate.TIMES[ID];
    const EYE = [[731, 498], [738, 492], [748, 491], [754, 496], [754, 508], [748, 515], [738, 515], [732, 508]];
    const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), uu = Plate.clamp((tt - T0) / (Plate.TIMES[ID][1] - T0));
            const him = { y: 1.2 * Plate.breath(tt, 3.4) };
            Plate.cam(g, { z: Plate.lerp(1.0, 1.055, Plate.ease(u)), cx: Plate.lerp(724, 800, Plate.ease(u)), cy: Plate.lerp(543, 580, Plate.ease(u)) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    // the column's core over it, warm, its brightness wavering
                    const a = 0.85 + 0.1 * Math.sin((tt - T0) * 4.3) + 0.05 * hash(Math.round((tt - T0) * 12));
                    const h = g.createLinearGradient(205, 0, 365, 0);
                    h.addColorStop(0, 'rgba(255,190,120,0)'); h.addColorStop(0.32, `rgba(240,160,100,${0.1 * a})`);
                    h.addColorStop(0.5, `rgba(255,185,130,${0.32 * a})`); h.addColorStop(0.68, `rgba(240,160,100,${0.1 * a})`); h.addColorStop(1, 'rgba(255,190,120,0)');
                    g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = h; g.fillRect(205, 0, 160, 1086);
                    // the cross-filter star in the sky (the trace makes it a square)
                    g.globalCompositeOperation = 'lighter';
                    const st = 0.55 + 0.25 * Math.sin((tt - T0) * 3.7), sg = g.createRadialGradient(607, 341, 0, 607, 341, 10);
                    sg.addColorStop(0, `rgba(255,225,180,${st})`); sg.addColorStop(0.4, `rgba(255,170,110,${st * 0.5})`); sg.addColorStop(1, 'rgba(255,160,100,0)');
                    g.fillStyle = sg; g.fillRect(597, 331, 20, 20);
                    // four long rays on the diagonals and four short ones square, tapering out (as the still's filter draws it)
                    for (const [ang, len, w] of [[0.6, 30, 2.2], [2.55, 30, 2.2], [0, 11, 1.4], [Math.PI / 2, 11, 1.4]]) {
                        const dx = Math.cos(ang) * len, dy = Math.sin(ang) * len;
                        const rg = g.createLinearGradient(607 - dx, 341 - dy, 607 + dx, 341 + dy);
                        rg.addColorStop(0, 'rgba(255,190,130,0)'); rg.addColorStop(0.5, `rgba(255,220,175,${Math.min(1, st * 1.3)})`); rg.addColorStop(1, 'rgba(255,190,130,0)');
                        g.strokeStyle = rg; g.lineWidth = w;
                        g.beginPath(); g.moveTo(607 - dx, 341 - dy); g.lineTo(607 + dx, 341 + dy); g.stroke();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', him);
                Plate.on(g, ID, 'fig', him, () => {
                    const k = Plate.blink(t, T0 + 1.55), skin = Plate.colour(ID, 'fig', 725, 520);
                    Plate.lid(g, { eye: EYE, k, skin, ink: '#1f1a1c', w: 2 });
                });
                // her, and the light she is turning into
                const veil = 0.5 * Plate.ease(uu * 1.05);
                Plate.layer(g, ID, 'akane');
                if (veil > 0) Plate.layer(g, ID, 'akane', { alpha: veil, filter: 'brightness(0) invert(1) sepia(0.35)' });
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'lighter';
                    for (let i = 0; i < 26; i++) {
                        const born = hash(i) * 2.6, age = tt - T0 - born;
                        if (age < 0) continue;
                        const x = 850 + 170 * hash(i + 11) + 20 * Math.sin(age * 2 + i), y = 980 - 520 * hash(i + 23) - 45 * age;
                        const a = Math.min(1, age * 2) * 0.55 * (0.6 + 0.4 * hash(i * 3 + Math.round(tt * 12)));
                        const r = g.createRadialGradient(x, y, 0, x, y, 6);
                        r.addColorStop(0, `rgba(255,235,190,${a})`); r.addColorStop(1, 'rgba(255,220,170,0)');
                        g.fillStyle = r; g.fillRect(x - 6, y - 6, 12, 12);
                    }
                    g.restore();
                });
            });
        },
    });
})();
