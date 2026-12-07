// The hand check sheet (skill «hands»): every hand of the film at full size on its real prop,
// from the camera its shot uses, without the finish. Nothing with a hand in it is rendered
// before the user has approved this sheet.
//   0 s  Akane, «the gust» (bars 65–66): the framing proposed for the shot, on the set
//        (a little wider than round 2's, so the box and the wrist stay in frame)
//   1 s  the same hand at three times the size
//   2 s  Riku, «the video shop» (24–29.5 s): his right arm, one arm for both cuts, built from
//        his shoulder (cast/hand3.js) and drawn as the segment draws it (segments/shop.js),
//        each time in the WHOLE frame, since a hand is judged with the body it comes out of:
//        the wide cut, the hand at the shelf beside his shoulder,
//   3 s  the insert, from the camera at his shoulder: the finger running along the row,
//   4 s  stopped on the tape,
//   5 s  and with the tape hooked by its top and tipped out
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/handcheck/scene.js --at 0,1,2,3,4,5 --size 1440
// hands.png is the first two stills side by side (the second cropped to the box and the hand);
// point.png is the other four, whole frames, two by two. The hand's own model sheet (three
// views of each pose, held still) is dev/hand3/scene.js.
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 6, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/videoshop.js', DIR + 'segments/seg.js', DIR + 'segments/shop.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            if (t < 1) {
                Konbini.back(g, env, 'akane', 0, { clock: 21 * 3600 + 47 * 60 + 12, life: false });
                Akane.close(g, 880, 415, 1.75, { open: 1, look: [-2.5, 0.5], lightT: 0, hold: 'box' });
            } else if (t < 2) {
                g.fillStyle = '#cfdcd6';
                g.fillRect(0, 0, env.W, env.H);
                Akane.close(g, 300, -890, 5.25, { open: 1, lightT: 0, hold: 'box' });
            } else {
                // the wide cut and the insert at three of its moments (the film's seconds)
                Seg.shop.draw(g, t < 3 ? 24.3 : t < 4 ? 27.5 : t < 5 ? 28.45 : 29.4, env);
            }
        },
    });
})();
