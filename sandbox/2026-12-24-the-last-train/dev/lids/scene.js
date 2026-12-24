// Dev: the eyelids of everybody, at 4×. One sheet per second; in each, four people (columns) and four states (rows).
//   t 0–4   rows: shut and half shut in a warm room · shut and half shut at night, with a weak lamp and a blue sky
//   t 5–9   rows: shut and half shut lit from below · shut and half shut with the light behind them
//   t 10–14 rows: open · a quarter shut · three quarters shut, in a warm room · open at night
// dev/lids/try/scene.js is this same scene with the patched copies (python3 dev/lids/apply.py --try)
// Order: keeper girl baker postman | smith grandfather teacher woodcutter | mother boy conductor violinist | sailor couple1 couple2 merchant | nurse child
const DL = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 15, logical: [1600, 900], fonts: [], shots: [[0, 15, 'lids']],
    uses: ['styles/painted-light/paint.js', ...['film/time.js', 'figure.js', 'wood.js', 'train.js', 'keeper.js', 'keeper-pose.js', 'cast/neighbours.js', 'cast/passengers.js', 'cast/girl.js'].map((f) => DL + f)],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t) {
        const N = (id, x, y) => [id, x, y, (c, h) => Neighbours[id].head(c, h, 'lit')], Q = (id, x, y) => [id, x, y, (c, h) => Passengers.heads[id](c, h, 'lit')];
        const who = [['keeper', 20, -142, (c, h) => Keeper.head(c, h, 'lit')], ['girl', 20, -106, (c, h) => Girl.head(c, h, 'lit')], N('baker', 23, -131), N('postman', 17, -165), N('smith', 17, -135), N('grandfather', 17, -137), N('teacher', 20, -140), N('woodcutter', 20, -150), N('mother', 20, -141), N('boy', 20, -132),
            Q('conductor', 30, -140), Q('violinist', 17, -139), Q('sailor', 22, -144), Q('couple1', 16, -144), Q('couple2', 22, -114), Q('merchant', 17, -146), Q('nurse', 22, -136), Q('child', 28, -106)];
        const LT = [[Figure.light({ to: [1, -0.2], w: 1, cool: 0.15 }), 0], [Figure.light({ to: [1, -0.1], w: 0.35, cool: 1 }), 1], [Figure.light({ to: [0.5, 0.85], w: 1, cool: 0.4 }), 0], [Figure.light({ to: [-1, -0.3], w: 0.9, cool: 0.6 }), 0]], s = Math.floor(t + 1e-6), page = s % 5, set = s >= 5 && s < 10 ? 2 : 0, BL = s < 10 ? [1, 0.5, 1, 0.5] : [0, 0.25, 0.75, 0];
        g.fillStyle = '#1b4168'; g.fillRect(0, 0, 1600, 900);
        who.slice(page * 4, page * 4 + 4).forEach(([id, x, y, draw], i) => { for (let r = 0; r < 4; r++) {
            const [L] = LT[s < 10 ? set + (r >> 1) : r === 3 ? 1 : 0];
            g.save(); g.beginPath(); g.rect(i * 400 + 3, r * 225 + 3, 394, 219); g.clip(); g.translate(i * 400 + 200 - x * 3.3, r * 225 + 112 - y * 3.3); g.scale(3.3, 3.3); draw(g, { t: 0.4, look: [2, 0], blink: BL[r], L }); g.restore();
            if (!r) { g.fillStyle = '#fff'; g.font = '20px sans-serif'; g.fillText(id, i * 400 + 12, 26); }
        } });
    },
});
