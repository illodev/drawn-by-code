// Hands in the cel manner. Global: Hands. Needs Cel.
//
// A hand here is never built from a formula: it is traced on a reference of that grip seen
// from the camera's side (skill «hands»), point by point, in the reference's own pixels, and
// then placed on the character at her size. The references (the user's frames of 1990s TV
// anime and the studies of grips they sent) are kept out of the repo.
//
// The manner, measured on the anime frames:
// - A hand is one skin: the paint is one flat tone with no seams, and the ink is the contour
//   plus the few lines an animator draws inside it: the lines between the fingers, a tick at
//   a knuckle, the edge where the back of the hand turns into its side, the bone at the wrist.
// - Fingers are long and slim and taper to a small round tip (0.12–0.18 of their length
//   wide); the middle finger is longer than the back of the hand.
// - A fingertip is a soft round, never a point and never a blunt stub. A nail is drawn
//   wherever the back of a fingertip shows: a tongue that fills the fingertip and reaches
//   its end (0.7 of the finger's width, about one and a half times as long as wide, a thin
//   rim of finger round it), in a paler paint, with a fine line. A small oval set back from
//   the tip reads as a sticker.
// - The whole hand is about 3 W long (W: the width of the character's near eye), the face's
//   height from chin to hairline; the wrist is two thirds of the knuckles' width.
// - In a medium shot the skin is flat, as the face is; one hard-edged shade tone appears
//   only in a close-up of the hand itself.
const Hands = (() => {
    // --- holding a flat thing by its edge, seen from in front --------------------------------
    // Reference: a study of hands holding books, the hand on the right of the lower book.
    // What it shows: the hand as for a handshake, the thumb up and hidden behind the thing,
    // the four fingers bent at the knuckles and lying across the thing's front with their
    // backs to us, the index on top and a gap between it and the middle finger; below the
    // little finger the side of the hand goes down to the wrist; the forearm leaves towards
    // the lower right.
    // Handedness: the palm faces the thing's edge (screen-left) and the hand points at us and
    // up, so a left hand has its thumb up (N × F) and its index on top: this is a LEFT hand
    // seen from in front of its owner. Flip it for a right hand.
    // Units: the reference's pixels; the hand is 128 from the wrist to the middle fingertip.
    const EDGE_HOLD = {
        at: [483, 648], // the middle of the wrist
        long: 128,
        // the edge of the thing passes under the fingers about here (x), top to bottom
        edge: 467,
        fills: [
            // the forearm, the back of the hand and its side, up to under the fingers' roots
            [[572.3, 689.5, 1], [519, 652.5], [514, 651], [509, 649], [504, 646.5], [500, 643.5], [498.5, 641], [497.5, 636.5], [496, 632], [494.5, 629], [494, 624], [494.5, 617],
                [494.5, 610], [494, 603], [495.5, 597], [496.5, 592], [496, 588.5], [493.5, 586], [491.5, 585.5, 1], [489, 585], [480, 583], [474, 581.5, 1], [466, 587, 1], [461, 598, 1],
                [455.5, 617, 1], [456, 622], [457, 627], [459, 631], [462, 634], [465, 637], [467.5, 639.5], [468, 644], [468.5, 649], [470.5, 652], [474, 655.5], [478, 658.5], [482, 661],
                [485, 662.5], [489, 664], [492, 666], [496, 670.5], [500, 675], [505, 680], [510, 685], [514, 689], [555.8, 724.7, 1]],
            // the little finger
            [[494, 603, 1], [483.5, 602], [479, 603], [474, 604], [468, 603], [463, 601.5], [458.5, 600.5], [455, 601.6], [452.3, 604.8], [450.2, 608.5], [449.3, 612.5], [449.5, 616.6], [450.9, 619.2],
                [453.1, 619.7], [455.2, 617.9], [458, 615.2], [462, 613.7], [468, 615], [472, 617], [474, 618.5, 1], [494.5, 617, 1]],
            // the ring finger
            [[495.5, 597, 1], [492, 595.5], [490, 594], [485, 594.5], [479, 594], [472, 592.5], [466, 590.5], [461, 589], [456, 589.5], [452, 592], [449, 596], [446, 601], [444, 606],
                [442.8, 611], [442.3, 615], [443.1, 617.9], [445.2, 619], [447.6, 618.1], [449.2, 616.4, 1], [449.3, 612.5], [450.2, 608.5], [452.3, 604.8], [455, 601.6], [458.5, 600.5], [463, 601.5],
                [468, 603], [474, 604], [479, 603], [483.5, 602], [494, 603, 1]],
            // the middle finger
            [[496, 588.5, 1], [493.5, 586], [489, 585], [480, 583], [470, 580.5], [463, 579], [459, 578.5], [453, 583], [447, 588], [441, 593], [437, 596.8], [434.6, 599.8], [433.8, 602.3],
                [434.7, 604.1], [436.9, 604.7], [440, 603.7], [444, 601.2], [447.5, 598, 1], [449, 596], [452, 592], [456, 589.5], [461, 589], [466, 590.5], [472, 592.5], [479, 594], [485, 594.5], [490, 594],
                [492, 595.5], [495.5, 597, 1], [496.5, 592, 1]],
            // the index, lifted off the middle finger
            [[491.5, 585.5, 1], [490.5, 584], [490, 580.5], [488, 577.5], [484, 574.5], [480, 570], [477, 565], [474.5, 560.5], [471, 558.5], [465, 558], [460, 557], [455, 555.8],
                [450, 556.7], [445, 557.7], [442.3, 558.6], [440.5, 560], [439.7, 561.6], [440.5, 563.2], [442.3, 564.6], [445, 565.5], [448.5, 566.1], [452, 566], [457, 565.5], [460, 567], [464, 569], [468, 570.5],
                [470.5, 571.5, 1], [472, 576], [474, 581.5, 1], [480, 583], [489, 585, 1]],
        ],
        lines: [
            // the forearm's upper side, the hand's back, round the middle knuckle, along the
            // middle finger to its tip and back to where the ring finger crosses it
            { p: [[572.3, 689.5], [519, 652.5], [514, 651], [509, 649], [504, 646.5], [500, 643.5], [498.5, 641], [497.5, 636.5], [496, 632], [494.5, 629], [494, 624], [494.5, 617],
                [494.5, 610], [494, 603], [495.5, 597], [496.5, 592], [496, 588.5], [493.5, 586], [489, 585], [480, 583], [470, 580.5], [463, 579], [459, 578.5], [453, 583], [447, 588],
                [441, 593], [437, 596.8], [434.6, 599.8], [433.8, 602.3], [434.7, 604.1], [436.9, 604.7], [440, 603.7], [444, 601.2], [447.5, 598]], taper: [0, 0.04] },
            // the index: out of the knuckle, round its tip and back under to the middle finger
            { p: [[490.5, 584], [490, 580.5], [488, 577.5], [484, 574.5], [480, 570], [477, 565], [474.5, 560.5], [471, 558.5], [465, 558], [460, 557], [455, 555.8], [450, 556.7],
                [445, 557.7], [442.3, 558.6], [440.5, 560], [439.7, 561.6], [440.5, 563.2], [442.3, 564.6], [445, 565.5], [448.5, 566.1], [452, 566], [457, 565.5], [460, 567], [464, 569], [468, 570.5], [470.5, 571.5, 1],
                [472, 576], [474, 581.5]], taper: [0.04, 0.04] },
            // between the middle and ring fingers, then the ring finger's outside to its tip
            { p: [[492, 595.5], [490, 594], [485, 594.5], [479, 594], [472, 592.5], [466, 590.5], [461, 589], [456, 589.5], [452, 592], [449, 596], [446, 601], [444, 606], [442.8, 611],
                [442.3, 615], [443.1, 617.9], [445.2, 619], [447.6, 618.1], [449.2, 616.4]], taper: [0.12, 0.04] },
            // between the ring and little fingers, the little finger's tip and its underside
            { p: [[483.5, 602], [479, 603], [474, 604], [468, 603], [463, 601.5], [458.5, 600.5], [455, 601.6], [452.3, 604.8], [450.2, 608.5], [449.3, 612.5], [449.5, 616.6], [450.9, 619.2],
                [453.1, 619.7], [455.2, 617.9], [458, 615.2], [462, 613.7], [468, 615], [472, 617], [474, 618.5]], taper: [0.14, 0.12] },
            // the side of the hand down to the wrist, and the forearm's under side
            { p: [[455.6, 617.6], [456, 622], [457, 627], [459, 631], [462, 634], [465, 637], [467.5, 639.5], [468, 644], [468.5, 649], [470.5, 652], [474, 655.5], [478, 658.5], [482, 661],
                [485, 662.5], [489, 664], [492, 666], [496, 670.5], [500, 675], [505, 680], [510, 685], [514, 689], [555.8, 724.7]], taper: [0.04, 0] },
            // the little finger's knuckle, a crease on the middle one, the edge where the back
            // of the hand turns into its side (broken), the fold under the little finger, the bone
            // at the wrist
            { p: [[482, 604.5], [486, 605], [488, 607], [489, 611], [490, 614.5]], fine: true },
            { p: [[485, 592], [489.5, 591]], fine: true },
            { p: [[470, 618.5], [470, 623], [469.3, 626.5]], fine: true },
            { p: [[469, 631], [468.5, 636], [467.5, 639.5]], fine: true },
            { p: [[471, 616], [475, 621], [477, 623.5]], fine: true },
            { p: [[499.5, 645], [499.5, 649], [498, 652], [497, 653.5]], fine: true },
        ],
        // The nails, as the anime frames draw them: a tongue that fills the fingertip's back
        // and reaches its end, leaving a thin rim of finger round it. end: the nail's far end
        // (just inside the tip), d: the way the fingertip points, long × wide, in: the paint
        // shape (fills[n]) the nail is kept inside when another finger lies over it.
        nails: [
            { end: [440.7, 561.6], d: [-1, 0.02], long: 8.8, wide: 5.7 },
            { end: [435.1, 603.3], d: [-0.72, 0.69], long: 8.8, wide: 5.8 },
            { end: [444.5, 617.7], d: [-0.36, 0.93], long: 7.6, wide: 5.6, in: 2 },
            { end: [451.9, 618.7], d: [-0.3, 0.95], long: 6.6, wide: 5 },
        ],
    };

    /**
     * Where a traced hand goes. T: to [x, y] (where its wrist lands), k (units per traced
     * pixel: the hand's length in the drawing over H.long), turn (radians), flip (the other
     * hand). Returns the function that carries a spec across.
     */
    function carry(H, T) {
        const c = Math.cos(T.turn ?? 0), s = Math.sin(T.turn ?? 0), k = T.k ?? 1, f = T.flip ? -1 : 1;
        return (spec) => spec.map((p) => {
            const x = (p[0] - H.at[0]) * k * f, y = (p[1] - H.at[1]) * k;
            return [T.to[0] + x * c - y * s, T.to[1] + x * s + y * c, p[2]];
        });
    }

    /**
     * A nail in the tracing's units: a tongue from its round base to its end at the fingertip,
     * its sides almost parallel, a little narrower towards the end.
     */
    function tongue(n) {
        const l = Math.hypot(n.d[0], n.d[1]) || 1, dx = n.d[0] / l, dy = n.d[1] / l, L = n.long, h = n.wide / 2;
        // (u: from the base to the end, v: across)
        return [[0, 0], [0.05, -0.56], [0.2, -0.93], [0.5, -1], [0.78, -0.9], [0.93, -0.56], [1, 0], [0.93, 0.56], [0.78, 0.9], [0.5, 1], [0.2, 0.93], [0.05, 0.56]]
            .map(([u, v]) => [n.end[0] - dx * L * (1 - u) - dy * h * v, n.end[1] - dy * L * (1 - u) + dx * h * v]);
    }

    /**
     * Draws a traced hand: the paint as one skin, then its ink, then the nails.
     * o: fill, nail (the two paints), ink, seed, shadow { dx, dy, color, alpha, on } (the
     * fingers' hard shadow on what they hold, laid first; on: the spec it is kept inside).
     */
    function draw(g, H, T, o = {}) {
        const m = carry(H, T);
        if (o.shadow) {
            const lay = () => {
                g.save();
                g.globalAlpha = o.shadow.alpha ?? 0.25;
                g.fillStyle = o.shadow.color;
                g.beginPath();
                for (const sh of H.fills.slice(1)) {
                    const pts = Cel.path(Cel.move(m(sh), o.shadow.dx, o.shadow.dy), true);
                    g.moveTo(pts[0][0], pts[0][1]);
                    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
                    g.closePath();
                }
                g.fill('nonzero'); // one flat shadow: the fingers' shadows must not add up where they overlap
                g.restore();
            };
            if (o.shadow.on) Cel.within(g, o.shadow.on, lay);
            else lay();
        }
        H.fills.forEach((sh) => Cel.fill(g, m(sh), o.fill));
        H.lines.forEach((l, i) => Cel.line(g, m(l.p), {
            w: l.fine ? Cel.FINE * 0.85 : Cel.LINE, color: o.ink, seed: (o.seed ?? 'hd') + i,
            taper: l.taper ?? (l.fine ? [0.3, 0.35] : [0.06, 0.06]), tip: l.fine ? 0.2 : 0.45,
        }));
        (H.nails ?? []).forEach((n, i) => {
            const nail = () => Cel.piece(g, { shape: m(tongue(n)), fill: o.nail, seed: (o.seed ?? 'hd') + 'n' + i, line: { w: Cel.FINE * 0.8 } });
            if (n.in != null) Cel.within(g, m(H.fills[n.in]), nail);
            else nail();
        });
    }

    return { EDGE_HOLD, carry, draw };
})();
