// 016 · «His face» (58.13–59.75 s). Night, by the shop window: his eyes closed, listening, a faint
// smile; the street lamps behind him.
// What moves: the camera pushes in slowly on his face; he breathes (the whole figure, on twos); his
// head (split along the jaw's ink) nods a little on every other beat of the song; the lamp behind
// him breathes in its glow. No blink: his eyes are closed in the still.
(() => {
    const ID = '016', [T0] = Plate.TIMES[ID];
    const NECK = [625, 560];
    // a nod on the half bar: down quickly on the beat, back up slowly
    const nod = (t) => {
        const ph = (Song.barAt(t) * 2) % 1;
        return (1 - Math.exp(-ph * 22)) * Math.exp(-ph * 3.2);
    };
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), b = Plate.breath(tt, 3.0), n = nod(tt);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.05, Plate.ease(u)), cx: 640, cy: 440 }, () => {
                Plate.layer(g, ID, 'bg');
                // the lamp behind him, over the street (a soft glow that swells and settles)
                Plate.px(g, ID, () => {
                    const a = 0.16 + 0.05 * Math.sin((tt - T0) * 2.3);
                    const r = g.createRadialGradient(1000, 426, 0, 1000, 426, 46);
                    r.addColorStop(0, 'rgba(255,214,150,' + a + ')'); r.addColorStop(1, 'rgba(255,214,150,0)');
                    g.globalCompositeOperation = 'screen'; g.fillStyle = r;
                    g.fillRect(950, 376, 100, 100);
                });
                Plate.layer(g, ID, 'fig', { y: 1.4 * b });
                const head = { y: 1.4 * b + 2.2 * n, r: 0.016 * n, at: NECK };
                Plate.layer(g, ID, 'head', head);
            });
        },
    });
})();
