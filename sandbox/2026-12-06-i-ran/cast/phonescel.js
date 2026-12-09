// i-ran · cast · his headphones worn, drawn on a traced close-up. Global: PhonesCel.
// Depends on styles/cel-anime/cel.js.
//
// The two close-ups' stills (cast/cels/akane-close.js, riku-window.js) have no headphones on a
// head: she wears his from the pier to first light, and he walks with them on through intro B.
// They are built on the head the still shows, in the still's pixels. Of the pair only the ear
// turned to us has its cup in sight (the other is behind the head): seen from in front and a
// little from outside, it is a cylinder on the ear's axis, each of its sections an ellipse at
// its depth: the foam's edge against the ear, the housing's side, its back as a narrow ellipse.
// The steel band goes up from the joint on the housing along the arc of the plane through both
// ears; the lead hangs from the cup.
const PhonesCel = (() => {
    const lerp = (a, b, u) => a + (b - a) * u, PI = Math.PI;
    // the model sheet's paints (cast/akanesolo.js's PH)
    const PAINTS = { foam: '#f08c3a', foamShade: '#c9642a', foamLight: '#f9b168', shell: '#3a3a44', shellLight: '#6f7180', band: '#b9bcc6', bandShade: '#7c8090' };
    /**
     * PhonesCel.draw(g, P, o), inside the drawing's coordinates (CelTrace.frame).
     *   P.cup   { x, y, R, Rf, sin, cos, foam, deep, side }: the ear's middle, the housing's and the
     *           foam's radii, the sine and cosine of the angle its axis is turned towards us, how
     *           deep the foam and the whole cup are along that axis, and which way it points on
     *           the screen (1: right, her left ear; -1: left, his right ear)
     *   P.band  { x, y, a, b, from, to, w0, w1 }: the ellipse the band follows (its centre between
     *           the ears, its half-axes), the angles it is drawn between, its width at each end
     *   P.lead  the row its lead hangs down to
     *   o.light (paint, k) => colour: the scene's light on a paint; o.paints: other paints than
     *           the model sheet's (a still that has the headphones gives its own)
     *   o.warp  (x, y) => [x, y], the field the drawing under it is moved by
     *   o.hair  the hair's shade, for the line the band presses into it (none: no line)
     *   o.sway  the lead's swing at its lower end, in pixels; o.seed
     */
    function draw(g, P, o = {}) {
        const K = P.cup, B = P.band, sd = K.side ?? 1, seed = o.seed ?? 'ph', wp = o.warp ?? ((x, y) => [x, y]);
        const C = { ...PAINTS, ...(o.paints ?? {}) }, lit = o.light ?? ((c) => c), col = (c, k = 0.3) => lit(C[c], k);
        const W = (pts) => pts.map((q) => [...wp(q[0], q[1]), ...q.slice(2)]);
        // a section of the cup `dp` out from the ear along its axis, of radius r: a is the angle
        // round it (0 its nearest point, on the head's side; PI/2 its top)
        const arc = (dp, r, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [K.x + sd * (dp * K.cos - r * K.sin * Math.cos(a)), K.y - r * Math.sin(a), i === 0 || i === n ? 1 : 0]; });
        const wall = (d0, d1, r) => [...arc(d0, r, PI / 2, -PI / 2), ...arc(d1, r, -PI / 2, PI / 2)];
        // the band: a tube along its arc, thinner as it goes away
        const bandAt = (u) => { const th = lerp(B.from, B.to, u); return [B.x + sd * B.a * Math.cos(th), B.y - B.b * Math.sin(th)]; };
        const N = 22, mid = [], inn = [], out = [], core = [];
        for (let i = 0; i <= N; i++) {
            const u = i / N, p = bandAt(u), q = bandAt(Math.min(1, u + 0.01)), q0 = bandAt(Math.max(0, u - 0.01));
            const tx = q[0] - q0[0], ty = q[1] - q0[1], n = Math.hypot(tx, ty) || 1, nx = (-ty / n) * sd, ny = (tx / n) * sd, w = lerp(B.w0, B.w1, u) / 2;
            mid.push(p); inn.push([p[0] + nx * w, p[1] + ny * w]); out.push([p[0] - nx * w, p[1] - ny * w]); core.push([p[0] - nx * w * 0.25, p[1] - ny * w * 0.25]);
        }
        const ends = (pts) => pts.map((q, i) => [q[0], q[1], i === 0 || i === pts.length - 1 ? 1 : 0]);
        // where the band presses the hair: a line of the hair's shade along its inner side
        if (o.hair) Cel.fill(g, W([...ends(inn.map((q) => [q[0] - 5 * sd, q[1] + 3])), ...ends([...mid].reverse())]), o.hair);
        Cel.piece(g, { shape: W([...ends(inn), ...ends([...out].reverse())]), fill: col('band', 0.2), seed: seed + 'band', line: { w: Cel.FINE }, shade: [[W([...ends(core), ...ends([...out].reverse())]), col('bandShade', 0.5)]] });
        // the lead, from under the cup down: it swings a little, its top held
        const lx = K.x + sd * (K.foam + 26) * K.cos, ly = K.y + K.R - 6, lead = [];
        for (let i = 0; i <= 8; i++) { const u = i / 8; lead.push([lx - sd * (4 + 16 * Math.sin(u * 2.2)) + (o.sway ?? 0) * u * u, lerp(ly, P.lead ?? ly + 380, u)]); }
        Cel.line(g, W(lead), { w: 4.5, color: col('shellLight', 0.3), taper: [0, 0], tip: 1, seed: seed + 'lead' });
        // the foam against the ear, the housing, and its back
        Cel.piece(g, { shape: W(wall(0, K.foam + 4, K.Rf)), fill: col('foam', 0.2), seed: seed + 'foam', line: { w: Cel.FINE }, shade: [[W([...arc(0, K.Rf, -0.1, -PI / 2, 8), ...arc(K.foam + 4, K.Rf, -PI / 2, -0.25, 8)]), col('foamShade', 0.4)], [W([...arc(6, K.Rf - 5, 1.2, 0.5, 6), ...arc(13, K.Rf - 5, 0.5, 1.2, 6)]), col('foamLight', 0.2)]] });
        Cel.piece(g, { shape: W(wall(K.foam, K.deep, K.R)), fill: col('shell', 0.3), seed: seed + 'shell', line: { w: Cel.LINE }, shade: [[W([...arc(K.foam + 7, K.R - 5, 1.3, 0.35, 8), ...arc(K.foam + 13, K.R - 5, 0.35, 1.3, 8)]), col('shellLight', 0.2)]] });
        const bx = K.x + sd * K.deep * K.cos, back = (k, n = 20) => Cel.ellipse(bx, K.y, K.R * K.sin * k, K.R * k, 0, n);
        Cel.piece(g, { shape: W(back(1)), fill: col('shell', 0.3), seed: seed + 'back', line: { w: Cel.LINE }, shade: [[W(Cel.ellipse(bx - sd * K.R * 0.12, K.y - K.R * 0.38, K.R * 0.06, K.R * 0.26, sd * 0.12, 10)), col('shellLight', 0.2)]] });
        Cel.line(g, W(back(0.62, 16)), { w: Cel.FINE, color: col('shellLight', 0.2), closed: true, seed: seed + 'ring' });
        // the joint the band goes into, on top of the housing
        const jx = K.x + sd * ((K.foam + K.deep) / 2) * K.cos, jy = K.y - K.R, j = K.R / 116;
        Cel.piece(g, { shape: W([[jx - sd * 17 * j, jy + 7, 1], [jx - sd * 13 * j, jy - 24 * j, 1], [jx + sd * 13 * j, jy - 26 * j, 1], [jx + sd * 18 * j, jy + 7, 1]]), fill: col('shell', 0.3), seed: seed + 'joint', line: { w: Cel.FINE }, shade: [[W([[jx - sd * 11 * j, jy + 4, 1], [jx - sd * 8 * j, jy - 20 * j, 1], [jx - sd * 3 * j, jy - 20 * j, 1], [jx - sd * 5 * j, jy + 4, 1]]), col('shellLight', 0.2)]] });
    }
    return { draw, PAINTS };
})();
