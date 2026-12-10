// i-ran · dev · the cel check of the figures taken from the reference stills (cast/stills/*.js):
// each on a flat ground no figure has a paint of, at the size of the still, with no finish. What
// the cut carries of the still's own set (a rim of its background, a poster behind the hair)
// shows here at once and nowhere else; look at it at full size before a figure goes into a shot.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/stills/scene.js --at 0.5,1.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/', IDS = ['048', '049'];
    Motion.scene({
        fps: 24, duration: IDS.length, logical: [1440, 1080],
        uses: ['styles/cel-anime/film.js', DIR + 'cast/plate.js', ...IDS.map((id) => DIR + 'cast/stills/' + id + '.js')],
        setup() {},
        draw(g, t) {
            const id = IDS[Math.min(IDS.length - 1, Math.floor(t))];
            g.fillStyle = '#d13a8c'; g.fillRect(0, 0, 1440, 1080);
            Plate.cel(g, id, Plate.order(id), {});
        },
    });
})();
