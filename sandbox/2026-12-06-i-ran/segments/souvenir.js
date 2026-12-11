// The last train, empty. Raking light from the carriage window travels
// across corduroy, a punched ticket and the four exposures from bar 121.
// Photos are painted on demand so the shot can be rendered in isolation.
const Souvenir = (() => {
    const { sin, cos } = Math;
    const rect = (g, x, y, w, h, color) => {
        g.fillStyle = color;
        g.fillRect(x, y, w, h);
    };
    function seat(g) {
        const rnd = Motion.rng('upholstery');
        const base = g.createLinearGradient(0, -180, 160, 1230);
        ['#1a1734', '#46375c', '#80445c', '#b55657', '#5a2945'].forEach((col, i) => base.addColorStop(i / 4, col));
        rect(g, -500, -500, 2440, 2080, base);
        g.save();
        g.rotate(-0.15);
        for (let x = -630; x < 2030; x += 8) {
            rect(g, x, -400, 1.8, 2260, '#35143f35');
            rect(g, x + 2, -400, 1.3, 2260, '#ffdaad21');
            for (let j = 0; j < 66; j++) {
                rect(g, x + rnd() * 6, rnd() * 1920 - 300, 1.7, rnd() * 22, rnd() < 0.55 ? '#220d2b30' : '#f7b47838');
            }
        }
        for (const x of [112, 1325]) {
            const seam = g.createLinearGradient(x - 64, 0, x + 48, 0);
            seam.addColorStop(0, '#170c3100'); seam.addColorStop(0.55, '#150c34c5');
            seam.addColorStop(0.65, '#ef9d8155'); seam.addColorStop(1, '#ffc58f00');
            rect(g, x - 64, -600, 112, 2580, seam);
            for (let y = -240; y < 1750; y += 14) rect(g, x + 10, y, 2, 8, '#ed94838c');
        }
        g.restore();
        // Piping curves away from the pool of sunlight at the front edge.
        g.save();
        g.translate(-40, 115); g.rotate(-0.19);
        for (const [y, h, col] of [[-500, 487, '#33173688'], [-14, 14, '#200f2f'], [0, 6, '#ac6a70'], [6, 12, '#5e364e']]) {
            rect(g, -500, y, 2600, h, col);
        }
        g.restore();
    }

    function ticket(g) {
        g.save();
        g.translate(696, 576); g.rotate(0.34);
        const card = new Path2D('M-345 -155H338Q347 -155 347 -146V146Q347 155 338 155H-338Q-347 155 -347 146V64A25 25 0 0 0 -347 14V-146Z');
        g.fillStyle = '#240e2a99'; g.translate(8, 15); g.fill(card); g.translate(-8, -15);
        g.fillStyle = '#ffcb9c'; g.fill(card); g.save(); g.clip();
        for (let i = -500; i < 430; i += 28) {
            for (let j = -150; j < 188; j += 22) {
                g.strokeStyle = '#d9666047'; g.lineWidth = 1.6;
                g.beginPath(); g.ellipse(i + j * 0.25, j, 17, 7, -0.5, 0, 6.29); g.stroke();
            }
        }
        g.restore();
        const ink = '#523341';
        g.fillStyle = ink;
        g.textBaseline = 'middle';
        g.textAlign = 'left';
        g.font = 'bold 29px "Noto Sans CJK JP", "IPAGothic", sans-serif'; g.fillText('普通乗車券', -290, -100);
        g.font = '15px monospace'; g.fillText('KAMOME  LINE', -287, -67);
        g.font = 'bold 57px "Noto Sans CJK JP", "IPAGothic", sans-serif'; g.fillText('海岸前', -298, -5);
        g.font = 'bold 25px "Noto Sans CJK JP", "IPAGothic", sans-serif'; g.fillText('から', -103, 2);
        g.font = 'bold 32px monospace'; g.fillText('8.14   21:48', -292, 92);
        for (const y of [-49, 42]) rect(g, -299, y, 594, 2.3, ink);
        g.restore();
    }

    function paper(g, env) {
        const pics = Seg.solo.negatives(env);
        rect(g, -165, -512, 330, 1024, '#e1cfc7');
        rect(g, -165, -516, 330, 1024, '#fffaf6');
        g.save();
        g.translate(-148, -496);
        for (const pic of pics) {
            g.drawImage(pic.canvas, 0, 0, 296, 222);
            rect(g, 0, 0, 296, 2, '#5a3b594d');
            g.translate(0, 234);
        }
        g.restore();
        g.font = 'bold 26px "Noto Sans CJK JP", "IPAGothic", sans-serif'; g.textAlign = 'center';
        g.fillStyle = '#6f508f'; g.fillText('フォト ポッケ', 0, 465);
        g.font = 'bold 21px monospace'; g.fillStyle = '#eb7441'; g.fillText('8.14', 106, 492);
        for (const x of [-120, 120]) {
            g.save();
            g.translate(x, 455); g.fillStyle = '#ee868a';
            g.fill(new Path2D('M0 10 C-28 -7 -8 -21 0 -9 C8 -21 28 -7 0 10Z'));
            g.restore();
        }
    }

    function draw(g, t, env) {
        const start = Song.B(170), dt = t - start;
        const u = Ease.seg(t, start, Song.B(173)), k = u * u * (3 - 2 * u);
        const scale = 1.04 + 0.86 * k;
        const target = [726 - 45 * k, 520 + 218 * k];
        g.save();
        g.translate(720, 540 + 1.7 * sin(dt * 18));
        g.scale(scale, scale); g.rotate(0.045 - 0.19 * k);
        g.translate(-target[0], -target[1]);
        Motion.sprite('train/seat', { x: -340, y: -290, w: 2150, h: 1760 }, env.k, gg => {
            seat(gg);
            ticket(gg);
        }).draw(g);
        g.save();
        g.translate(860, 514);
        g.rotate(0.58 + 0.006 * sin(8 * dt));
        const edge = 8 + 4 * sin(dt * 6);
        for (const r of [6, 13, 22]) rect(g, -167 + r, -512 + edge + r * 0.85, 334, 1028, '#220f2d5a');
        Motion.sprite('train/print', { x: -166, y: -517, w: 332, h: 1031 }, env.k * 2, gg => paper(gg, env)).draw(g);
        const gloss = g.createLinearGradient(-230, 0, 240, 216);
        const at = 0.15 + 0.77 * u;
        gloss.addColorStop(at - 0.13, '#ffe4dd00'); gloss.addColorStop(at, '#fff2db47');
        gloss.addColorStop(at + 0.02, '#fff4f208'); gloss.addColorStop(1, '#fff4f200');
        rect(g, -165, -516, 330, 1024, gloss);
        g.restore();
        g.save();
        g.rotate(-0.47);
        // Shadows of the bridge trusses, then the open water.
        const x = 1810 - 890 * dt;
        for (const [off, w, opacity] of [[-1260, 1170, 0.48], [45, 122, 0.41], [254, 68, 0.36], [1440, 205, 0.39]]) {
            const shade = g.createLinearGradient(x + off, 0, x + off + w, 0);
            const a = Math.min(0.46, 37 / w);
            for (const q of [0, a, 1 - a, 1]) shade.addColorStop(q, 'rgba(23,16,56,' + (q === 0 || q === 1 ? 0 : opacity) + ')');
            rect(g, x + off, -1300, w, 3600, shade);
        }
        g.restore();
        g.restore();
        g.save(); g.globalCompositeOperation = 'screen';
        CelPaint.glow(g, 1298, 45, 1110, 910, [255, 164, 83], 0.26 + 0.26 * k);
        const rnd = Motion.rng('lint');
        for (let i = 0; i < 74; ++i) {
            const x0 = rnd() * 1530 - 32, y = rnd() * 1230;
            const size = rnd() ** 3;
            g.globalAlpha = (0.25 + 0.25 * sin(i + dt * 3)) * (0.3 + size * 0.7);
            g.fillStyle = '#fff6cb';
            g.beginPath();
            g.arc(x0 + sin(dt + i) * 21, y - dt * (5 + 21 * size), 1.3 + size * 5, 0, 6.29);
            g.fill();
        }
        g.restore();
    }
    return { draw };
})();
