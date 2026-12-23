Film.segment({ id: 'core', from: -30, to: 10, shots: [[-30, 'wait'], [0, 'pay']], draw(F) {
    Plaza.draw(F); F.cam = { eye: [0.4, 1.6, 6], at: [0.4, 1.25, 0], fov: 0.72 };
    const B = Folk.stand('bap', { p: [1.9, 0, 0.6], yaw: -0.7 }); Folk.grab(B, 'L', [1.15, 1.35, 1.25], { fingers: [-0.8, 0.3, 0.4], palm: [0, 1, 0] });
    Film.folk(F, 'bap', B); Film.tris(F, Tris.play(Tris.stand(), F.beat), {});
} });
