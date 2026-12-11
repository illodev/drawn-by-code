// The same commercial street on the two runs, first still in business,
// then shuttered. A painted elevation behind the runner. Each row of
// the asphalt has its own parallax, going by at his speed at the shoe.
const Shopfronts = (() => {
    const rect = (g, x, y, w, h, c) => {
        g.fillStyle = c;
        g.fillRect(x, y, w, h);
    };
    function line(g, path, color, width = 2) {
        g.lineWidth = width;
        g.strokeStyle = color;
        g.stroke(new Path2D(path));
    }
    function wash(g, x, y, w, h, color) {
        g.save();
        g.translate(x, y);
        g.scale(w, h);
        const a = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        a.addColorStop(0, color);
        a.addColorStop(1, color.slice(0, 7) + '00');
        rect(g, -1, -1, 2, 2, a);
        g.restore();
    }
    function gradient(g, y, h, ...colors) {
        const c = g.createLinearGradient(0, y, 0, y + h);
        colors.forEach((v, i) => c.addColorStop(i / (colors.length - 1), v));
        return c;
    }

    // Brush lettering for the chemist, the video club and the camera shop.
    const signs = [
        'M16 12 Q6 34 -10 42 M9 26 L71 24 Q55 65 6 80 M125 14 Q151 13 187 9 Q172 55 113 79 M160 50 L199 77 M247 13 L248 51 M300 9 Q307 66 263 82',
        'M4 13 L6 60 Q9 82 73 69 M6 44 Q44 39 64 25 M55 4 L66 15 M73 0 L84 11 M128 14 L181 11 M108 39 L195 34 M152 39 Q152 68 123 82 M179 1 L189 12 M198 0 L208 9 M233 34 L318 28 M291 7 L293 78 L275 75 M287 34 Q266 61 235 72',
        'M0 29 L72 25 L61 76 L44 71 M35 5 Q31 55 1 77 M177 6 Q164 54 109 78 M118 25 Q154 44 185 70 M242 15 L304 11 M230 37 L314 33 Q311 70 251 82',
    ];
    function facade(g, n, open, rnd) {
        rect(g, 0, -180, 952, 908, gradient(g, 0, 700, '#26365f', '#455479', '#132245'));
        rect(g, 4, -10, 4, 717, '#132248');
        for (const x of [57, 535]) {
            const lit = open && x === 57;
            rect(g, x - 6, -10, 308, 148, '#151e3b');
            rect(g, x, -10, 293, 134, lit ? gradient(g, 0, 130, '#f1966d', '#ffd87e') : '#192846');
            for (let j = 0; j < 42; j++) rect(g, x + rnd() * 285, 0, 3 + rnd() * 5, 120, '#49335232');
            rect(g, x + 141, 0, 8, 131, '#263145');
            rect(g, x - 8, 128, 312, 4, '#697497');
            if (lit) wash(g, x + 98, 78, 285, 222, '#ffb66159');
        }
        // Condenser and conduit, below the upstairs washing rail.
        rect(g, 380, 36, 119, 108, '#162144');
        rect(g, 377, 30, 119, 104, '#546388');
        for (let j = 0; j < 20; j++) rect(g, 381, 35 + j * 5, 107, 2, '#364568');
        for (const r of [37, 25, 12]) {
            g.beginPath(); g.arc(424, 82, r, 0, 2 * Math.PI);
            g.strokeStyle = '#1f2949'; g.lineWidth = 6; g.stroke();
        }
        line(g, 'M498 105L516 105V-5 M32 0V721', '#192646', 14);
        line(g, 'M518 105V-5 M35 0V721', '#627191', 3);
        rect(g, 0, 189, 945, 535, '#141d39');
        rect(g, 11, 199, 921, 105, open ? '#ffdc94' : '#53658c');
        rect(g, 14, 201, 916, 6, open ? '#fff1be' : '#7784a6');
        g.save();
        g.translate(306, 211);
        g.lineCap = 'round';
        line(g, signs[n], '#233050', 9);
        g.restore();
        if (open) {
            rect(g, 20, 321, 908, 377, gradient(g, 321, 380, '#e58d52', '#ffde8a', '#ef9655'));
            const stock = ['#d76952', '#77a5ae', '#e6985d', '#ffcf83', '#fdf0be', '#9786a5'];
            for (let i = 0; i < 4; i++) {
                const y = 410 + 82 * i;
                for (let x = 26; x < 867;) {
                    const h = 18 + rnd() * 46, w = 12 + rnd() * 45;
                    rect(g, x, y - h, w, h, stock[Math.floor(rnd() * stock.length)]);
                    rect(g, x, y - h + 5, w, 5, '#fff3ba78');
                    rect(g, x, y - h, 5, h, '#6a393c52');
                    x += w + 3 + 19 * rnd();
                }
                rect(g, 21, y, 906, 9, '#b9764f');
                rect(g, 21, y + 8, 906, 5, '#fff2ba');
            }
            for (const x of [74, 396, 774]) {
                line(g, 'M' + x + ' 682l146 -354', '#ffffff29', 54);
                line(g, 'M' + (x + 47) + ' 682l146 -354', '#ffffff30', 11);
            }
            for (const x of [222, 478, 721]) rect(g, x, 319, 11, 379, '#6c5252');
            wash(g, 500, 485, 782, 560, '#ffca6566');
        } else {
            rect(g, 19, 315, 909, 383, gradient(g, 318, 382, '#142142', '#455785', '#233963'));
            for (let y = 321; y < 695; y += 14) {
                rect(g, 20, y, 908, 3, '#0f173794');
                rect(g, 20, y + 3, 909, 1.5, '#92add94e');
            }
            rect(g, 26, 451, 893, 112, '#151f40bf');
            g.save();
            g.translate(255, 462);
            g.scale(1.38, 1);
            line(g, signs[n], '#495880', 11);
            g.restore();
        }
        for (let i = 0; i < 2200; i++) {
            rect(g, rnd() * 942, rnd() * 719, 1 + rnd() * 3, 1 + 34 * rnd() ** 5, rnd() < 0.6 ? '#100e2a23' : '#fffbe51c');
        }
        rect(g, 0, 716, 951, 13, '#465574');
        rect(g, 0, 727, 951, 5, '#13192f');
    }

    function cycle(g) {
        g.save();
        g.translate(65, 646);
        for (const x of [0, 233]) {
            for (let i = 0; i < 10; i++) {
                g.save(); g.translate(x, 0); g.rotate(i * Math.PI / 10);
                line(g, 'M-72 0H72', '#95a1bf69', 1.6); g.restore();
            }
            for (const [r, c, w] of [[69, '#172039', 10], [64, '#9a989e', 2], [6, '#101632', 6]]) {
                g.beginPath(); g.arc(x, 0, r, 0, 7); g.strokeStyle = c; g.lineWidth = w; g.stroke();
            }
        }
        const frame = 'M0 0L83 -89L116 -2H0M92 -69L202 -84L116 -2 M233 0L188 -135L218 -139M67 -128L83 -89';
        line(g, frame, '#0e1728', 10); line(g, frame, '#ae765e', 3);
        line(g, 'M36 -129H95 M181 -137H210 M-63 -86H69', '#161932', 9);
        line(g, 'M115 -2L146 28H165M281 -75H218L203 -132H296Z', '#202039', 5);
        for (let i = 0; i < 7; i++) line(g, 'M' + (219 + 10 * i) + ' -79v-50', '#151f37', 2);
        g.restore();
    }

    function block(g, shut) {
        const rnd = Motion.rng('station road');
        for (let i = -3; i <= 2; i++) {
            g.save();
            g.translate(i * 950, 0);
            facade(g, (i + 3 + Number(shut)) % 3, !shut && i === 0, rnd);
            if (i % 2 === 0) {
                g.save(); g.translate(432, 0); cycle(g); g.restore();
                // Street lamp, cone of insects and reflected light.
                rect(g, 815, 85, 23, 654, '#1a2643');
                rect(g, 818, 85, 3, 644, '#58607c');
                line(g, 'M825 130V95Q825 65 787 65H753', '#192547', 12);
                rect(g, 696, 60, 101, 24, '#111930');
                rect(g, 702, 82, 90, 8, '#fff3aa');
                wash(g, 746, 210, 236, 488, '#ffc35d61');
                wash(g, 746, 90, 122, 114, '#ffb444c0');
                wash(g, 746, 87, 67, 25, '#fffadb');
                for (let j = 0; j < 56; j++) rect(g, 676 + 145 * rnd(), 95 + 112 * rnd(), 2 + rnd(), 1.5, '#fff2a1ab');
            } else {
                // Lit vending machine.
                rect(g, 555, 396, 222, 330, '#101e3d');
                rect(g, 573, 396, 210, 325, '#65779b');
                rect(g, 584, 426, 189, 154, '#fff5c9');
                for (let j = 0; j < 24; j++) {
                    const x = 592 + j % 8 * 23, y = 434 + (j >> 3) * 50;
                    rect(g, x, y, 15, 30, ['#63adda', '#e25a43', '#eb9c41', '#608676'][Math.floor(rnd() * 4)]);
                    rect(g, x, y + 9, 15, 6, '#fff5d5');
                    rect(g, x, y + 37, 14, 5, '#c55945');
                }
                rect(g, 598, 657, 154, 37, '#182743');
                rect(g, 702, 596, 68, 34, '#25365a');
                rect(g, 713, 609, 29, 4, '#73ff8d');
                wash(g, 683, 518, 303, 243, '#ffe4a75d');
            }
            g.restore();
        }
        line(g, 'M-2200 12Q-947 262 16 -40Q824 118 1880 -50 M-2200 22Q-1046 235 16 -40Q824 162 1880 -50', '#15182d', 4);
    }

    function back(g, env, metres, shut) {
        const advance = metres * 212, left = shut ? 185 : -79;
        const row = Motion.sprite('i-ran/shops/' + shut, { x: -2130, y: 0, w: 3910, h: 755 }, env.k, e => block(e, shut));
        rect(g, 0, 0, 1440, 1080, gradient(g, 704, 376, '#162239', '#445176', '#253655', '#2b3350'));
        g.save();
        g.translate(advance + left, 0);
        row.draw(g);
        for (const x of [-1900, 0]) {
            if (!shut && x === 0) wash(g, x + 445, 722, 630, 350, '#ffbc5344');
            wash(g, x + 735, 759, 220, 100, '#ffcc7982');
            wash(g, x + 1630, 754, 288, 79, '#f7d99a58');
        }
        g.restore();

        // Wet asphalt, right down to the scraps of painted lane line.
        const rnd = Motion.rng('wet road');
        for (let i = 0; i < 2450; i++) {
            const y = 734 + 346 * rnd();
            const z = (y - 734) / 266;
            const x = (rnd() * 1800 + metres * (212 + 198 * z)) % 1800 - 200;
            const light = (x - left - advance + 3800) % 1900;
            const lit = light > 600 && light < 870 || light > 1510 && light < 1720;
            rect(g, x, y, 5 + rnd() ** 3 * (74 + 55 * z), 0.6 + rnd() * 2.8,
                lit && rnd() > z ? '#ffca7655' : rnd() < 0.42 ? '#090c293e' : '#c8c0df18');
        }
        const offset = (metres * 448) % 1170;
        for (let x = offset - 1170; x < 1450; x += 1170) {
            rect(g, x, 1054, 637, 15, '#c2bed570');
            rect(g, x, 1058, 638, 3, '#34334a64');
        }
        // Glare in the lens, retained at the position of the moving lamp.
        for (const x of [advance + left - 1154, advance + left + 746]) {
            wash(g, x, 87, 624, 11, '#ffe9b558');
            wash(g, x, 87, 258, 163, '#ffeaba70');
        }
    }
    function fore(g, metres) {
        const x = 560 * metres - 1120;
        if (x < -180 || x > 1620) return;
        // A pole very close to the moving camera. Integrate along its path.
        for (let i = -5; i <= 5; i++) {
            const u = x + 8 * i;
            rect(g, u, 0, 118, 1080, '#12122b48');
            rect(g, u, 543, 119, 300, '#60677727');
            rect(g, u + 91, 0, 6, 1080, '#8e89b41e');
        }
    }
    return { back, fore };
})();
