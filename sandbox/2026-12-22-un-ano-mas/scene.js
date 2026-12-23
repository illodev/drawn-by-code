// «Un año más», for the engine's own tools (preview, review, stills). The film is rendered by blender/ and film.py;
// this scene shows its frames: node_modules aside, run
// `python film.py frames 0 960 --no-brand --out out/frames-nb` first (see brief.md → How it is made).
const DIR = '/sandbox/2026-12-22-un-ano-mas/out/frames-nb/';

Motion.scene({
    fps: 24, duration: 40,
    logical: [1080, 1920],
    uses: [],
    bpm: 96, beatOffset: 0,
    shots: [
        [0, 2.5, 'A white page'], [2.5, 5, '1982 to 1991'], [5, 8.75, '1992, the first'], [8.75, 14.375, '2 to 12'], [14.375, 16.25, '13, backwards'],
        [16.25, 20, '14 to 18'], [20, 21.71875, '2010, the first away'], [21.71875, 25, 'The empty shelf'], [25, 30, '2026, the first'], [30, 40, 'The word'],
    ],
    audio: { mix: 'out/mix.wav' },
    async setup() {
        // compressed pictures stay in memory; the browser decodes each one when it is painted
        const frames = new Array(960); let next = 0;
        const load = (i) => new Promise((ok) => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => ok(null); m.src = `${DIR}${String(i).padStart(4, '0')}.jpg`; });
        await Promise.all(Array.from({ length: 16 }, async () => { while (next < 960) { const i = next++; frames[i] = await load(i); } }));
        return { frames };
    },
    draw(g, t, env) {
        const i = Math.min(959, Math.round(t * 24)), m = env.state.frames[i];
        if (m) return g.drawImage(m, 0, 0, 1080, 1920);
        g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, 1080, 1920); g.fillStyle = '#222'; g.font = '34px sans-serif'; g.textAlign = 'center';
        g.fillText('No frames yet: python film.py frames 0 960 --no-brand --out out/frames-nb', 540, 960);
    },
});
