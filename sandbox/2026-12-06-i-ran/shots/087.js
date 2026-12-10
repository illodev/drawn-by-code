// 087 · «Off the ground» (233.88–235.54 s). Close on his sneakers: his feet leave the ground.
// What moves: the figure rises 32 pixels over the shot (eased, on twos) and sways a hair as it
// goes; his shadow stays on the ground and thins a little as he rises; the camera tilts
// up after him a little; a few motes drift up past his feet.
(() => {
    const ID = '087', [T0] = Plate.TIMES[ID];
    const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const glow = (g, x, y, r, a) => {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, `rgba(255,232,180,${a})`); gr.addColorStop(1, 'rgba(255,210,150,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    };
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), uu = Plate.clamp((tt - T0) / (Plate.TIMES[ID][1] - T0)), e = Plate.ease(uu), s = t - T0;
            const rise = -32 * Plate.ease(Plate.clamp(uu * 1.15 - 0.05));
            Plate.cam(g, { z: Plate.lerp(1.006, 1.045, Plate.ease(u)), cx: 724, cy: Plate.lerp(543, 520, Plate.ease(u)) }, () => {
                // the set is out of focus behind his feet (the still's is soft): drawn soft
                Plate.layer(g, ID, 'bg', { soft: 4 });
                // his shadow thins as he rises (faded over the painted-in ground; scaling it would show the layer's rim)
                Plate.layer(g, ID, 'shadow', { soft: 1, alpha: 1 - 0.3 * e });
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (let i = 0; i < 10; i++) {
                        const x = 420 + hs(i, 1) * 900, y = 760 - ((hs(i, 2) * 700 + s * (30 + 30 * hs(i, 3))) % 700);
                        glow(g, x + 6 * Math.sin(t + i), y, 4 + 6 * hs(i, 4), 0.25 + 0.2 * Math.sin(t * 3 + i));
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', { y: rise, r: 0.004 * Math.sin((tt - T0) * 2.4), at: [860, 0] });
            });
        },
    });
})();
