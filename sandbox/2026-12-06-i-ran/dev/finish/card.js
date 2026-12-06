// The test card of the cel-anime finish (styles/cel-anime/film.js). Global: FinishCard.
// No characters: a painted sky with soft clouds, flat cel patches (thin dark outline, one hard-edged
// shadow tone), lines of known widths, a pure white and a near-black patch, a grey wedge, small text
// and a few sparkles. Everything the finish is tuned by can be measured on it with the same scripts
// that measured the references: flat fills (grain, mottle), straight high-contrast edges (softness,
// fringe, glow), thin lines (width at half depth), black and white (levels).
//
// The colours are scene colours: what is painted BEFORE the finish. They are the paints sampled on the
// references taken back through each look's grade (CelFilm.paint), so under the look a paint came from
// it must land on the colour measured there (TARGETS below).
const FinishCard = (() => {
    const PAL = {
        ink: '#1d1a22',       // hair black: the darkest paint, the black point of every look
        line: '#3a2a2e',
        white: '#ffffff',
        skin: '#f4d9d7',      // the same paint on the three references (#ffc0b8, #d6aaab, #d6a388 as seen)
        skinShade: '#d6a294',
        pink: '#f490e1',      // reference 3 (seen #ff7cc0)
        pinkShade: '#da82be', // reference 3 (seen #e46ea0)
        teal: '#6bd5c3',      // reference 3 (seen #71bca5)
        khaki: '#847a67',     // reference 1 (seen #786649: olive only under that print's cast)
        denim: '#a7d2d4',     // reference 1 (seen #969d86)
        cream: '#f0eddb',     // reference 1 (seen #ceae8b)
        violet: '#8988bf',    // reference 2 (seen #726595)
    };
    // what each look's own paints were measured as on its reference
    const TARGETS = {
        broadcast: { white: '#fee4dc', ink: '#210d12', skin: '#ffc0b8', pink: '#ff7cc0', pinkShade: '#e46ea0', teal: '#71bca5' },
        tape: { white: '#e8cccf', ink: '#070507', skin: '#d6aaab', violet: '#726595' },
        print: { white: '#daba9f', ink: '#272a21', skin: '#d6a388', khaki: '#786649', denim: '#969d86', cream: '#ceae8b' },
    };
    const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const hex = (c) => '#' + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('');
    // a shadow tone for a paint that has none measured: four fifths of the way from ink, a touch cooler
    const shade = (h) => { const c = rgb(h), k = rgb(PAL.ink); return hex([k[0] + (c[0] - k[0]) * 0.76, k[1] + (c[1] - k[1]) * 0.76, k[2] + (c[2] - k[2]) * 0.82]); };

    // where things are, in the logical 1440×1080 frame (measuring scripts crop by these)
    const BOX = {
        dark: [60, 120, 430, 320],        // near-black panel
        whiteIn: [185, 150, 180, 120],    // pure white inside it (glow, edges): 170 units of ink below it
        white: [530, 130, 230, 190],      // pure white patch
        night: [530, 345, 230, 85],       // a dark blue panel for sparkles
        lines: [800, 130, 580, 300],      // lines on skin
        patches: [60, 480, 1320, 250],    // the row of cel patches
        wedge: [60, 800, 880, 110],       // eight greys
        linesW: [980, 800, 400, 220],     // lines on white
    };
    const LINE_W = [1, 1.5, 2, 3];
    const PATCHES = [['skin', 'skinShade'], ['pink', 'pinkShade'], ['teal'], ['khaki'], ['denim'], ['cream'], ['violet']];

    function sky(b, W, H) {
        // a painted sky: a gradient in steps of brush width, each band a hair off the next
        const stops = [[0, '#7fa6d9'], [0.38, '#a9c3e6'], [0.7, '#e3d3e4'], [1, '#f6dccb']];
        const gr = b.createLinearGradient(0, 0, 0, H);
        for (const [p, c] of stops) gr.addColorStop(p, c);
        b.fillStyle = gr;
        b.fillRect(0, 0, W, H);
        const rnd = Motion.rng('finish-card-sky');
        // soft clouds: heaps of blurred discs, a lit top and a cooler underside
        const cloud = (cx, cy, w, h, seed) => {
            const r = Motion.rng(seed);
            for (const [dy, col, n, al] of [[h * 0.22, '#c9c4e2', 9, 0.8], [0, '#fff8f2', 12, 0.95]]) {
                b.save();
                b.filter = `blur(${Math.round(h * 0.16)}px)`;
                b.globalAlpha = al;
                b.fillStyle = col;
                for (let i = 0; i < n; i++) {
                    const u = i / (n - 1), x = cx + (u - 0.5) * w * 0.9 + (r() - 0.5) * w * 0.1;
                    const rr = h * (0.28 + 0.34 * Math.sin(u * Math.PI) + 0.12 * r());
                    b.beginPath();
                    b.ellipse(x, cy + dy - rr * 0.45 + h * 0.2, rr * 1.25, rr * 0.8, 0, 0, Math.PI * 2);
                    b.fill();
                }
                b.restore();
            }
        };
        cloud(1130, 62, 520, 70, 'c1');
        cloud(330, 80, 380, 52, 'c2');
        cloud(720, 440, 300, 40, 'c3');
        cloud(1260, 770, 320, 46, 'c4');
        cloud(160, 1000, 420, 60, 'c5');
        // a few dry brush streaks, so the background is paint and not a ramp
        b.save();
        b.globalAlpha = 0.07;
        for (let i = 0; i < 70; i++) {
            const x = rnd() * W, y = rnd() * H, w = 120 + rnd() * 320;
            b.fillStyle = rnd() < 0.5 ? '#ffffff' : '#6f8fc4';
            b.beginPath();
            b.ellipse(x, y, w, 2 + rnd() * 5, (rnd() - 0.5) * 0.06, 0, Math.PI * 2);
            b.fill();
        }
        b.restore();
    }

    // a flat cel patch: a tilted rounded tile, one hard-edged shadow tone, a thin line all round
    function patch(b, x, y, w, h, fill, shadeCol, tilt, lw) {
        b.save();
        b.translate(x + w / 2, y + h / 2);
        b.rotate(tilt);
        const path = () => {
            b.beginPath();
            b.roundRect(-w / 2, -h / 2, w, h, [w * 0.32, w * 0.12, w * 0.3, w * 0.1]);
        };
        path();
        b.fillStyle = fill;
        b.fill();
        b.save();
        path();
        b.clip();
        b.fillStyle = shadeCol;
        b.beginPath();                         // the shadow: a hard-edged curved slice of the lower right
        b.moveTo(w * 0.5, -h * 0.2);
        b.bezierCurveTo(w * 0.2, h * 0.02, w * 0.1, h * 0.28, -w * 0.28, h * 0.5);
        b.lineTo(w * 0.5, h * 0.5);
        b.closePath();
        b.fill();
        b.restore();
        path();
        b.strokeStyle = PAL.line;
        b.lineWidth = lw;
        b.lineJoin = 'round';
        b.stroke();
        b.restore();
    }

    function lines(b, [x, y, w, h], ground) {
        b.fillStyle = ground;
        b.fillRect(x, y, w, h);
        b.strokeStyle = PAL.line;
        b.lineCap = 'butt';
        const n = LINE_W.length;
        // vertical lines in the left half, horizontal in the right, 1, 1.5, 2 and 3 units wide
        LINE_W.forEach((lw, i) => {
            b.lineWidth = lw;
            const vx = x + (w / 2) * ((i + 0.5) / n) + 0.25, hy = y + h * ((i + 0.5) / n) + 0.25;
            b.beginPath();
            b.moveTo(vx, y + 14);
            b.lineTo(vx, y + h - 14);
            b.moveTo(x + w / 2 + 20, hy);
            b.lineTo(x + w - 14, hy);
            b.stroke();
        });
        // two slanted strokes and a curve, as a drawing has them
        b.lineWidth = 1.5;
        b.beginPath();
        b.moveTo(x + 14, y + h - 22);
        b.quadraticCurveTo(x + w * 0.25, y + h - 60, x + w * 0.5 - 6, y + h - 18);
        b.stroke();
    }

    function still(b, W, H) {
        sky(b, W, H);
        // near-black panel with pure white inside, and a pure white patch: each turned a hair off the
        // pixel grid (as the patches are), so that their edges are antialiased the way a drawing's are
        // and cross the pixel rows at every phase (an edge that sits on a pixel boundary measures
        // sharper than any edge of a drawing)
        const turned = ([x, y, w, h], a, paint) => {
            b.save();
            b.translate(x + w / 2, y + h / 2);
            b.rotate(a);
            b.translate(-x - w / 2, -y - h / 2);
            paint();
            b.restore();
        };
        turned(BOX.dark, -0.03, () => {
            b.fillStyle = PAL.ink;
            b.fillRect(...BOX.dark);
            b.fillStyle = PAL.white;
            b.fillRect(...BOX.whiteIn);
        });
        turned(BOX.white, 0.03, () => {
            b.fillStyle = PAL.white;
            b.fillRect(...BOX.white);
        });
        b.fillStyle = '#232a52';
        b.fillRect(...BOX.night);
        lines(b, BOX.lines, PAL.skin);
        lines(b, BOX.linesW, PAL.white);
        // the cel patches
        const [px, py, pw, ph] = BOX.patches, n = PATCHES.length, cw = pw / n;
        PATCHES.forEach(([a, s], i) => {
            patch(b, px + i * cw + 16, py + 14, cw - 32, ph - 28, PAL[a], s ? PAL[s] : shade(PAL[a]), (i % 2 ? 1 : -1) * 0.035, i === 0 ? 1 : 1.5);
        });
        // a wedge of eight greys from black to white
        const [wx, wy, ww, wh] = BOX.wedge;
        for (let i = 0; i < 8; i++) {
            const v = Math.round((i / 7) * 255);
            b.fillStyle = `rgb(${v},${v},${v})`;
            b.fillRect(wx + (i * ww) / 8, wy, ww / 8 + 0.5, wh);
        }
        // small text
        b.fillStyle = PAL.ink;
        b.textBaseline = 'alphabetic';
        b.font = '700 30px CardSans';
        b.fillText('CEL-ANIME · FINISH TEST CARD', 60, 100);
        b.font = '700 17px CardSans';
        b.fillText('paint > film > video · sizes are fractions of the frame height', 62, 462);
        b.font = '700 13px CardSans';
        b.fillText('lines 1 · 1.5 · 2 · 3 units', BOX.lines[0], BOX.lines[1] - 8);
        b.fillText('skin   pink   teal   khaki   denim   cream   violet  (lit + one shadow tone)', 62, 760);
        b.fillStyle = PAL.white;
        b.font = '700 22px CardSans';
        b.fillText('1995', 74, 152);
        b.font = '700 12px CardSans';
        b.fillText('white on ink', 72, 430);
        b.fillStyle = PAL.pink;
        b.font = '700 40px CardSans';
        b.fillText('I RAN', 62, 990);
        b.strokeStyle = PAL.line;
        b.lineWidth = 1.2;
        b.strokeText('I RAN', 62, 990);
        b.fillStyle = PAL.line;
        b.font = '700 15px CardSans';
        b.fillText('so far away · 24 frames a second, drawings on twos', 200, 988);
    }

    function draw(g, t, env) {
        const { W, H } = env;
        Motion.sprite('finish-card-still', { x: 0, y: 0, w: W, h: H }, env.k, (b) => still(b, W, H)).draw(g);
        // sparkles on the night panel, on a highlight of a patch, on white and on the sky
        const [nx, ny, nw, nh] = BOX.night;
        CelFilm.sparkle(g, nx + 60, ny + 44, 62, t, { seed: 1 });
        CelFilm.sparkle(g, nx + 150, ny + 30, 30, t, { seed: 2 });
        CelFilm.sparkle(g, nx + 196, ny + 58, 44, t, { seed: 3 });
        CelFilm.sparkle(g, 300, 522, 70, t, { seed: 4 });
        CelFilm.sparkle(g, 760, 1010, 92, t, { seed: 5 });
        CelFilm.sparkle(g, 1296, 70, 40, t, { seed: 6 });
    }

    return { draw, PAL, TARGETS, BOX, LINE_W, PATCHES };
})();
