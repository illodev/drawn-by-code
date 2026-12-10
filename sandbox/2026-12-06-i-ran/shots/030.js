// 030 · «The second look» (102.13–105.42 s). Riku's eyes over the top of his magazine: he has looked
// up from it, at her.
// What moves: the camera pushes in slowly on his eyes (6 %); he breathes (on twos, a pixel); he blinks
// once, a little after the middle. The eyes are the shot: nothing else moves.
(() => {
    const ID = '030', [T0] = Plate.TIMES[ID];
    // the eyes' openings, read under a grid (the bangs' strand over the left eye's corner left outside)
    const EYES = [
        [[458, 480], [470, 455], [495, 437], [540, 426], [580, 432], [594, 446], [602, 478], [611, 505], [609, 530], [590, 555], [545, 568], [500, 560], [476, 545], [462, 515]],
        [[736, 470], [745, 440], [770, 428], [800, 427], [825, 440], [838, 470], [840, 505], [832, 535], [810, 556], [772, 561], [745, 540], [736, 505]],
    ];
    // the kit's blink by drawing number (Plate.blink loses its shut drawing to float rounding: u lands a
    // hair under 1/3 on the second drawing): half, shut, half
    const blink = (t, at) => { const n = Math.floor((t - at) * 12 + 1e-6); return n === 0 ? 0.55 : n === 1 ? 1 : n === 2 ? 0.5 : 0; };
    Plate.shot(ID, {
        zmax: 1.07,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), me = { y: 1.0 * Plate.breath(tt, 3.2) };
            Plate.cam(g, { z: Plate.lerp(1.0, 1.06, Plate.ease(u)), cx: 650, cy: 500 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', me);
                const k = blink(t, T0 + 1.9), skin = Plate.colour(ID, 'fig', 525, 592);
                Plate.on(g, ID, 'fig', me, () => { for (const eye of EYES) Plate.lid(g, { eye, k, skin, ink: '#33241f' }); });
            });
        },
    });
})();
