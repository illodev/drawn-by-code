// The film's blocks register themselves here: Seg.<name> = { from, shots, draw(g, t, env), post(t) }.
// One file per block, each wrapped in an IIFE (they share one global scope). Global: Seg, Stage.
const Seg = {};

// What every block shares about the frame: its size, and a rostrum camera (a zoom or a slide
// of the whole photographed artwork: cels and background together, the line growing with it).
const Stage = (() => {
    const W = 1440, H = 1080;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const ease = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
    /** Draw fn under a camera: zoom z about (cx, cy), then a slide of (dx, dy) logical units. */
    function camera(g, z, cx, cy, dx, dy, fn) {
        g.save();
        g.translate(cx + dx, cy + dy);
        g.scale(z, z);
        g.translate(-cx, -cy);
        Cel.optical(z);
        fn();
        Cel.optical(1);
        g.restore();
    }
    // a stretch of the film nobody has drawn yet: black leader with its bar number
    const leader = {
        draw(g, t, env) {
            g.fillStyle = '#1d1a22';
            g.fillRect(0, 0, W, H);
            g.fillStyle = '#4a4552';
            g.font = '28px monospace';
            g.fillText('bar ' + Math.floor(Song.barAt(t)) + ' · ' + Song.sectionAt(t), 60, H - 60);
        },
        post: () => ({ grain: 0.5 }),
    };
    return { W, H, clamp, ease, camera, leader };
})();
