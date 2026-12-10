// 084 · «Light in his hand». Night over the riverside field; a hand made of light goes up into the
// sky, trailing sparks. What moves: the hand (with its glow and trail) drifts up and to the right and
// fades a little as it goes, eased, on ones; motes it sheds fall behind it (in code); the stars twinkle.
(() => {
    const ID = '084', [T0] = Plate.TIMES[ID];
    // the hand and its strands, a little outside them (read under a grid): the layer is kept only inside this, feathered,
    // so the sky it carries up (lighter than the sky it moves into) does not show as a box
    const HAND = [[1240, 140], [1290, 150], [1305, 180], [1305, 215], [1295, 260], [1250, 275], [1200, 295], [1150, 320], [1100, 370], [1030, 440], [960, 500], [890, 555], [830, 585], [800, 560], [820, 500], [880, 430], [950, 360], [1040, 310], [1090, 280], [1140, 220], [1190, 170]];
    // where the plate cuts the hand's layer out (plates/084.args), pushed a few pixels out
    const CUT = [[1115, 108], [1230, 93], [1332, 120], [1337, 260], [1292, 287], [1203, 317], [1155, 352], [1075, 432], [995, 507], [913, 567], [840, 593], [788, 570], [793, 506], [855, 435], [935, 355], [1035, 265], [1078, 197]];
    // the sparks at the head of its trail, read under a grid (the trace makes them ragged blobs): x, y, size
    const SPARKS = [[1318, 59, 1], [1265, 100, 0.7], [1253, 114, 0.6], [1234, 106, 0.45]];
    const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.04,
        draw(g, t, u) {
            const s = t - T0, e = Plate.ease(u);
            Plate.cam(g, { z: 1.03, cx: 724, cy: Plate.lerp(560, 520, e) }, () => {
                Plate.layer(g, ID, 'bg');
                // their blobs painted out with the sky either side of them (they are drawn again, with the hand, below)
                Plate.px(g, ID, () => {
                    const col = (x, y) => Plate.colour(ID, 'bg', x, y).match(/\d+/g).map(Number);
                    // the place the hand leaves: its cut in the plate is filled with the sky either side of it
                    const sky = g.createLinearGradient(0, 90, 0, 600);
                    for (const y of [90, 200, 300, 400, 500, 600]) {
                        const a = col(760, y), b = col(1385, y);
                        sky.addColorStop((y - 90) / 510, `rgb(${a.map((v, i) => Math.round((v + b[i]) / 2)).join(',')})`);
                    }
                    g.save(); g.filter = 'blur(8px)'; g.fillStyle = sky; g.beginPath();
                    CUT.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.restore();
                    g.save(); g.filter = 'blur(7px)';
                    for (const [x, y, k] of SPARKS) {
                        const a = col(x - 28, y), b = col(x + 28, y), r = 9 + 15 * k;
                        g.fillStyle = `rgb(${a.map((v, i) => Math.round((v + b[i]) / 2)).join(',')})`;
                        g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
                    }
                    g.restore();
                });
                const o = { x: 40 * u, y: -70 * u, r: -0.03 * u, alpha: 1 - 0.45 * u * u, at: [1190, 220] };
                // the hand's layer is feathered at its cut (drawn apart, then kept only under a blurred copy of its
                // outline), so the sky it carries melts into the sky behind it
                const off = document.createElement('canvas'); off.width = g.canvas.width; off.height = g.canvas.height;
                const q = off.getContext('2d'); q.setTransform(g.getTransform());
                Plate.layer(q, ID, 'hand', { ...o, alpha: 1 });
                Plate.on(q, ID, 'hand', { x: o.x, y: o.y, r: o.r, at: o.at }, () => {
                    q.globalCompositeOperation = 'destination-in'; q.filter = 'blur(10px)'; q.fillStyle = '#000';
                    q.beginPath(); HAND.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.closePath(); q.fill();
                });
                g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = o.alpha; g.drawImage(off, 0, 0); g.restore();
                Plate.on(g, ID, 'hand', { x: o.x, y: o.y, r: o.r, at: o.at }, () => {
                    // its light: a warm glow round the hand and along the forearm (the trace leaves it pale)
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (const [x, y, r, a] of [[1185, 215, 70, 0.2], [1090, 315, 40, 0.1]]) {
                        const gl = g.createRadialGradient(x, y, 4, x, y, r);
                        gl.addColorStop(0, `rgba(255,170,90,${a * o.alpha})`); gl.addColorStop(1, 'rgba(255,160,80,0)');
                        g.fillStyle = gl; g.fillRect(x - r, y - r, 2 * r, 2 * r);
                    }
                    // the sparks ahead of it, twinkling
                    g.globalCompositeOperation = 'lighter';
                    for (const [i, [x, y, k]] of SPARKS.entries()) {
                        const a = o.alpha * (0.8 + 0.2 * Math.sin(s * 5 + i * 2)), r = 2 + 7 * k;
                        const sp = g.createRadialGradient(x, y, 0, x, y, r);
                        sp.addColorStop(0, `rgba(255,215,120,${a})`); sp.addColorStop(0.3, `rgba(190,110,30,${0.6 * a})`); sp.addColorStop(1, 'rgba(150,80,20,0)');
                        g.fillStyle = sp; g.fillRect(x - r, y - r, 2 * r, 2 * r);
                    }
                    g.restore();
                });
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'lighter';
                    const tt = Plate.twos(t, T0) - T0;
                    // motes shed along the trail, sinking slowly as the hand pulls away
                    for (let i = 0; i < 30; i++) {
                        const k = hash(i), x = 1180 - 300 * k + 40 * u + 10 * hash(i + 4), y = 230 + 280 * k - 70 * u + 25 * tt * hash(i + 8);
                        const a = (0.2 + 0.35 * hash(i * 5 + Math.round(tt * 12))) * (1 - 0.5 * u), rr = 0.35 + 0.45 * hash(i + 2);
                        const r = g.createRadialGradient(x, y, 0, x, y, rr * 3);
                        r.addColorStop(0, `rgba(255,200,120,${a})`); r.addColorStop(1, 'rgba(255,180,100,0)');
                        g.fillStyle = r; g.fillRect(x - rr * 3, y - rr * 3, rr * 6, rr * 6);
                    }
                    // a few stars twinkling
                    for (let i = 0; i < 14; i++) {
                        const x = 60 + 1330 * hash(i + 70), y = 20 + 380 * hash(i + 90), a = 0.35 * Math.max(0, Math.sin(tt * (2 + 3 * hash(i)) + 6 * hash(i + 3)));
                        const r = g.createRadialGradient(x, y, 0, x, y, 4);
                        r.addColorStop(0, `rgba(235,240,255,${a})`); r.addColorStop(1, 'rgba(235,240,255,0)');
                        g.fillStyle = r; g.fillRect(x - 4, y - 4, 8, 8);
                    }
                    g.restore();
                });
            });
        },
    });
})();
