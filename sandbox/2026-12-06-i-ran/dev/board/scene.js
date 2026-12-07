// The animatic kit on sheets, to check the rig and the places before a board uses them:
// 0 the figures · 1 close-ups · 2 the avenue at dusk · 3 the avenue at night · 4 the street ·
// 5 the street at night, shut · 6 the store and the town's pieces · 7 the ground, the beam, the aurora · 8 props
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/board/scene.js --at 0,1,2,3,4,5,6,7,8 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 9, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', DIR + 'song.js', DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const B = Board, h = 62, gy = 520, y = gy - B.STAND * h;
            B.paper(g);
            if (t < 1) {
                B.stroke(g, [[0, gy], [1440, gy]], { w: 2 });
                B.fig(g, 'riku', { x: 120, y, h });
                const w = B.stride(0.1, 0);
                B.fig(g, 'riku', { x: 330, y: y + w.bob * h, h, ...w, phones: 'ears' });
                const r = B.stride(0.12, 1);
                B.fig(g, 'riku', { x: 580, y: y - 0.2 * h, h, ...r, eyes: 'wide', mouth: 'gasp', sweat: 0.5 });
                B.fig(g, 'riku', { x: 840, y, h, view: 'front', arms: [[0.12, 0.05], [0.12, 0.05]] });
                B.fig(g, 'riku', { x: 1060, y, h, view: 'back', arms: [[0.12, 0.05], [0.12, 0.05]] });
                B.fig(g, 'extra', { x: 1280, y, h, face: -1, arms: [[0.3, 1.2], [0, 0.1]] });
                const gy2 = 1040, y2 = gy2 - B.STAND * h;
                B.stroke(g, [[0, gy2], [1440, gy2]], { w: 2 });
                B.fig(g, 'akane', { x: 120, y: y2, h });
                B.fig(g, 'akane', { x: 340, y: y2, h, face: -1, hair: 0.9, skirt: 0.3, arms: [[0.5, 1.3], [0, 0.1]] });
                B.fig(g, 'akane', { x: 600, y: y2, h, view: 'front', arms: [[0.1, 0.05], [0.1, 0.05]], mouth: 'smile' });
                B.fig(g, 'akane', { x: 860, y: y2, h, view: 'back', arms: [[0.1, -0.3], [0.1, -0.3]] });
                const r2 = B.stride(0.6, 1);
                B.fig(g, 'akane', { x: 1150, y: y2 - 0.2 * h, h, ...r2, hair: 1.2, skirt: 0.5 });
            } else if (t < 2) {
                B.fig(g, 'riku', { x: 380, y: 1500, h: 330, view: 'front', crop: true, eyes: 'wide', mouth: 'gasp', blush: 1, sweat: 0.6, brow: 'up' });
                B.fig(g, 'akane', { x: 1060, y: 1500, h: 330, face: -1, crop: true, eyes: 'half', gaze: [0.5, 0.6] });
            } else if (t < 4) {
                const night = t >= 3;
                Place.avenue(g, night ? { night: 1, lit: 18, lamps: true, end: B.C.night } : { lit: 7 });
                for (const [d, sx, who] of [[2, -0.3, 'riku'], [4, 0.4, 'extra'], [6.5, -0.1, 'akane']]) {
                    const p = Place.avenueAt(d, sx);
                    B.fig(g, who, { x: p.x, y: p.y - B.STAND * p.h, h: p.h, view: 'front', arms: [[0.1, 0.05], [0.1, 0.05]] });
                }
            } else if (t < 6) {
                const night = t >= 5;
                Place.street(g, 300, night ? { night: 1, shut: true } : {});
                const w = B.stride(0.1, 0), hh = 64;
                B.fig(g, 'riku', { x: 700, y: 900 - B.STAND * hh + w.bob * hh, h: hh, ...w, phones: 'ears' });
            } else if (t < 7) {
                B.sky(g, [[0, B.C.night]]);
                Place.stars(g, 50, { y1: 400 });
                Place.skyline(g, 470, { s: 0.6, lit: 0.5, fill: B.C.t3 });
                Place.bridge(g, 0, 1440, 400, { s: 0.6, water: 470 });
                Place.train(g, 900, 395, { s: 0.6, lit: true });
                Place.poles(g, 560, { s: 0.7 });
                B.rect(g, -20, 560, 1480, 600, { fill: B.C.t2 });
                Place.store(g, 500, 980, 0.62, { open: 0.6, glow: 1 });
                Place.crossing(g, 1010, 990, { s: 0.9, down: 1, blink: 0 });
                Place.vending(g, 1320, 990, { s: 0.8, glow: 1 });
            } else if (t < 8) {
                B.sky(g, [[0, B.C.night]]);
                Place.stars(g, 60);
                Place.aurora(g, t);
                Place.skyline(g, 600, { s: 0.5, fill: B.C.t3, lit: 0.3 });
                Place.ground(g, {});
                B.wash(g, B.C.night, 0.5);
                Place.beam(g, t, 800, 250, 760);
                B.cloud(g, 800, 240, 60, { lit: 1 });
                B.fig(g, 'akane', { x: 800, y: 760 - B.STAND * 40, h: 40, view: 'front', hair: 0.4, arms: [[0.2, 0.1], [0.2, 0.1]] });
            } else {
                Place.walkman(g, 300, 420, 180, { spin: 0.6, play: 1, lead: true });
                Place.walkman(g, 640, 300, 60, { rot: 0.3 });
                Place.cat(g, 800, 700, 200);
                Place.cat(g, 1100, 700, 200, { look: 'up', dir: -1, fill: B.C.white });
                Place.bag(g, 1250, 200, 160);
                B.text(g, 'I RAN', 760, 900, 150, { font: 'title' });
                B.text(g, 'アイ・ラン 遠くまで つづく', 1000, 1000, 50, { font: 'jp' });
                B.arrow(g, [80, 900], [400, 980]);
                B.gull(g, 980, 200, 70, 0.6, 1, { cry: true });
                B.cloud(g, 700, 560, 60);
            }
        },
    });
})();
