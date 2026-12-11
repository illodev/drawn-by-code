// i-ran · dev · the pose check of the figures that move (segments/link.js: FIG, riku): each of
// the stills' figures on a flat ground, at rest and at the ends of every move it makes in the
// film, one pose a second. Look at every one at full size before a shot is rendered: a tear, a
// part that bends that should be rigid (a hand, a head), an eye that shuts as a patch show here.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/rigcheck/scene.js --at 0.5,1.5,... --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    // [figure, pose, zoom about (cx, cy) of the frame]
    const POSES = [
        ['lean', {}, 3, 378, 716], ['lean', { breath: 1, head: 0 }, 3, 378, 716], ['lean', { breath: 0, head: 4.5 }, 3, 378, 716], ['lean', { breath: 1.1, head: -2.5 }, 3, 378, 716],
        ['rest', {}, 1], ['rest', { breath: 0.3, head: -5.5, bob: -2, lids: 1 }, 1], ['rest', { breath: 0.9, head: -1.2, bob: -0.5, lids: 0.5 }, 1], ['rest', { breath: 0.9 }, 1], ['rest', { lids: 1 }, 1],
        ['sip', {}, 1], ['sip', { can: -5, head: -4.5, breath: 0.9, lids: 1 }, 1], ['sip', { can: -5, head: -4.5, bob: 3, breath: 1.1, lids: 1 }, 1], ['sip', { lids: 1 }, 1], ['sip', { can: -1.4, head: -1.26, breath: 0.35, lids: 0.5 }, 1],
    ];
    Motion.scene({
        fps: 24, duration: POSES.length, logical: [1440, 1080],
        uses: ['styles/cel-anime/film.js', DIR + 'song.js', DIR + 'segments/seg.js', DIR + 'cast/plate.js', ...['046', '048', '049'].map((id) => DIR + 'cast/stills/' + id + '.js'), DIR + 'segments/link.js'],
        setup() {},
        draw(g, t) {
            const [key, pose, z, cx = 720, cy = 540] = POSES[Math.min(POSES.length - 1, Math.floor(t))];
            g.fillStyle = '#d13a8c'; g.fillRect(0, 0, 1440, 1080);
            g.save(); g.translate(720, 540); g.scale(z, z); g.translate(-cx, -cy);
            Seg.link.dev.riku(g, key, pose);
            g.restore();
        },
    });
})();
