// twelve-triangles · style early-cg · the film: 279 s cut to one song, 24 fps, 4:3.
// What it is made of is in files.js; who does what, in script.md and sections.md.
Motion.scene({
    fps: 24,
    duration: 279.09,
    logical: [1440, 1080],
    uses: ['sandbox/2026-12-22-twelve-triangles/files.js'],
    draw: (g, t, env) => Film.draw(g, t, env),
});
