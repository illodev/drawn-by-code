// The five hauls with stand-ins: plain porters, a gold ball, Tris as the score has her. On the
// film's own clock (seconds): node dev/haul/at.mjs 27,28.5 prints the seconds of those bars.
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
Motion.scene({
    fps: 24, duration: 279.09, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', ...['song.js', 'cast/tris.js', 'cast/folk.js', 'cast/people.js', 'set/plaza.js', 'set/props.js', 'score.js', 'look.js', 'film.js', 'marks.js', 'haul.js', 'dev/haul/section.js'].map((f) => DIR + f)],
    draw(g, t, env) { Film.draw(g, t, env); },
});
