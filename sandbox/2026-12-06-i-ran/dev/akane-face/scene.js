// i-ran · dev · Akane's solo close-ups (cast/akanefig.js: AkaneFig.face with the solo's options),
// called as segments/solo.js calls them, on the film's clock, with the film's finish.
//
//   0–3.25 s     «Her first music» (bars 115–117, 189.50–192.75 s): at night, his headphones on, her
//                eyes go wide on the solo's first note, the rings, a lock of hair on every beat
//   3.25–5 s     «First light» (bars 132–133, 217.29–219.04 s): the two of them at first light, she
//                takes the headphones off and holds them out to him (giveBack 0→1 over bar 132's first
//                three beats); AkaneFig.GIVE marked with a cross when MARK is set
//   5–6 s        the same, the give-back's drawings side by side at k = 0, .15, .3, .46, .62, .8, 1 (four
//                over three, for the hand check)
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/akane-face/scene.js --at 0.1,0.8,1.7,3,3.4,3.9,4.3,4.7,4.95 --size 1440 --out <scratch>
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const B = (n, b) => Song.B(n, b);
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const MARK = false;
    Motion.scene({
        fps: 24, duration: 6, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'sets/videoshop.js', DIR + 'sets/journey.js', DIR + 'sets/night.js', DIR + 'sets/skyev.js', DIR + 'sets/air.js',
            DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js', DIR + 'cast/akanefig.js',
        ],
        shots: [[0, 3.25, 'first music'], [3.25, 5, 'first light'], [5, 6, 'give-back strip']],
        draw(g, t, env) {
            Cel.begin(g, env);
            if (t < 3.25) {
                // segments/solo.js firstMusic
                const tt = B(115) + t, beat = (B(117) - B(113)) / 16, t0 = B(115), tw = Song.twos(tt, t0), b = (tw - t0) / beat;
                AkaneFig.face(g, env, tt, { light: 'night', phones: 1, wide: smooth(0, 0.5, b), rings: clamp((b - 0.5) / 2), lockBeat: b, back: 'night' });
                return;
            }
            if (t < 5) {
                // segments/solo.js firstLight, from bar 132
                const tt = B(132) + (t - 3.25), k = smooth(B(132), B(132, 3), Song.twos(tt, B(132)));
                AkaneFig.face(g, env, tt, { light: 'dawn', phones: 1 - k, giveBack: k, two: true, back: 'dawn' });
                if (MARK) {
                    const q = AkaneFig.GIVE(tt, k);
                    g.strokeStyle = '#ff2050'; g.lineWidth = 3;
                    g.beginPath(); g.moveTo(q.x - 14, q.y); g.lineTo(q.x + 14, q.y); g.moveTo(q.x, q.y - 14); g.lineTo(q.x, q.y + 14); g.stroke();
                }
                return;
            }
            // the give-back's drawings side by side, four over three (each the frame's x 380–1380 at 0.36)
            const KS = [0, 0.15, 0.3, 0.46, 0.62, 0.8, 1], tt = B(132) + 1, S = 0.36;
            g.fillStyle = '#ece6dc'; g.fillRect(0, 0, 1440, 1080);
            KS.forEach((k, i) => {
                const cx = (i % 4) * 360 + (i >= 4 ? 180 : 0), cy = Math.floor(i / 4) * 540;
                g.save();
                g.beginPath(); g.rect(cx + 2, cy + 2, 356, 536); g.clip();
                g.translate(cx - 380 * S, cy);
                g.scale(S, S);
                AkaneFig.face(g, env, tt, { light: 'dawn', phones: 1 - k, giveBack: k, two: 'room', back: (gg) => { gg.fillStyle = '#d9d2c6'; gg.fillRect(0, 0, 1440, 1080); } });
                g.restore();
                g.fillStyle = '#333'; g.font = '20px monospace'; g.fillText('k ' + k, cx + 10, cy + 28);
            });
        },
        post(ctx, t, env) {
            if (t < 5) CelFilm.post(ctx, t, env, { look: 'print' });
        },
    });
})();
