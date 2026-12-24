// The title: painted letters that light one by one, like the lanterns, with snow lying on them.
//   Title.draw(g, env, u, v)   u: seconds since the first letter lights; v: seconds of the signature
(function (root) {
    const P = PaintedLight, TXT = 'El último tren', SIG = 'illodev × Claude', FONT = '"Fell SC"', SIZE = 150, CX = 800, Y = 246;
    const r = (i, k) => Math.sin(i * 12.9898 + k * 78.233) * 0.5;          // a hand's unevenness, the same every time
    let L = null;
    // where each letter stands: its own size, turn and height, so that no two repeat
    function layout(g) {
        if (L) return L;
        g.save(); g.font = `${SIZE}px ${FONT}`; const out = []; let x = 0;
        [...TXT].forEach((c, i) => { const s = c === ' ' ? 0.8 : 1 + 0.05 * r(i, 1), w = g.measureText(c).width * s; out.push({ c, x: x + w / 2, dy: 7 * r(i, 2), a: 0.05 * r(i, 3), s }); x += w + 5; });
        g.restore(); for (const l of out) l.x -= x / 2; return (L = out);
    }
    // one letter, unlit (0) or lit (1), on its own small sheet: the light is in its edge and in its heart
    function letter(g, env, l, i, on) {
        Motion.sprite(`title:${i}:${on}`, { x: -110, y: -170, w: 220, h: 230 }, env.k * 1.25, (c) => {
            const m = c.getTransform(), w = c.canvas.width, h = c.canvas.height, k = Math.abs(m.a);
            const sheet = (name, fn) => { const q = P.scratch(name, w, h); q.setTransform(m); q.font = `${SIZE * l.s}px ${FONT}`; q.textAlign = 'center'; q.lineJoin = 'round'; fn(q); q.setTransform(1, 0, 0, 1, 0, 0); return q.canvas; };
            const ink = (q, col, dx = 0, dy = 0, fat = 5) => { q.fillStyle = q.strokeStyle = col; q.lineWidth = fat; q.fillText(l.c, dx, dy); if (fat) q.strokeText(l.c, dx, dy); };
            const put = (cv, a = 1, mode = 'source-over') => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.globalCompositeOperation = mode; c.drawImage(cv, 0, 0, w, h, 0, 0, w, h); c.restore(); };
            const band = (col, dx, dy, blur, a) => put(sheet('tA', (q) => { q.fillStyle = col; q.fillRect(-200, -300, 500, 500); q.globalCompositeOperation = 'destination-out'; if (blur) q.filter = `blur(${blur * k}px)`; ink(q, '#000', dx, dy); q.filter = 'none'; q.globalCompositeOperation = 'destination-in'; ink(q, '#000'); }), a);
            // its shade on the air behind, then the letter
            put(sheet('tB', (q) => { q.filter = `blur(${9 * k}px)`; ink(q, '#061226', 2, 9, 12); }), 0.75);
            put(sheet('tC', (q) => { const G = q.createLinearGradient(0, -120, 0, 10); for (const [t, col] of on ? [[0, '#e08a34'], [0.45, '#f6b657'], [1, '#c9702a']] : [[0, '#23507c'], [1, '#17395e']]) G.addColorStop(t, col); ink(q, '#000'); q.globalCompositeOperation = 'source-in'; q.fillStyle = G; q.fillRect(-200, -300, 500, 500); }));
            if (on) { band('#8a3f1c', -7, -3, 4, 0.75); band('#ffe2a0', 6, 2, 2.4, 0.9); band('#fff5d6', 2, 0.6, 0.4, 0.95); } else { band('#0d2440', -7, -3, 4, 0.8); band('#4d8fc4', 4, 1, 1.4, 0.6); }
            // the snow on whatever looks up, thick and with a blue belly
            const cap = (col, d, th, blur) => sheet('tD', (q) => { ink(q, col, 0, -d); q.globalCompositeOperation = 'destination-out'; if (blur) q.filter = `blur(${blur * k}px)`; ink(q, '#000', 0, th); });
            put(cap('#1f5f8e', 5, 5, 0.6), 0.9); put(cap('#a9dcf0', 7, 0.5, 0.8)); put(cap('#eefaff', 8, -3, 0.8), on ? 0.95 : 0.7);
            put(sheet('tE', (q) => { ink(q, '#000'); q.globalCompositeOperation = 'source-in'; q.setTransform(1, 0, 0, 1, 0, 0); q.fillStyle = q.createPattern(P.tooth(1.5 * env.k), 'repeat'); q.fillRect(0, 0, w, h); }), 0.22, 'soft-light');
        }).draw(g);
    }
    function draw(g, env, u, v) {
        const E = Ease, A = layout(g); let n = 0;
        A.forEach((l, i) => {
            if (l.c === ' ') return; const t0 = 0.4 + n++ * 0.085, a = E.out(E.seg(u, 0, 0.5)), on = E.out(E.seg(u, t0, t0 + 0.28)), kick = E.bump(u, t0, 0.35);
            if (a <= 0) return;
            const x = CX + l.x, y = Y + l.dy;
            if (on > 0) P.glow(g, x, y - 42, 150, '#ff9a3c', (0.3 + 0.25 * kick) * on);
            g.save(); g.translate(x, y); g.rotate(l.a); g.globalAlpha = a * (1 - on * 0.999); if (on < 1) letter(g, env, l, i, 0); g.globalAlpha = a * on; if (on > 0) letter(g, env, l, i, 1); g.restore();
        });
        const s = E.inOut(E.seg(v, 0, 0.9)); if (s <= 0) return;
        g.save(); g.globalAlpha = s; g.font = `34px ${FONT}`; g.textAlign = 'center'; g.letterSpacing = '3px'; g.fillStyle = '#061226'; g.fillText(SIG, CX + 1, Y + 78); g.fillStyle = '#cfe6f4'; g.fillText(SIG, CX, Y + 76); g.restore();
    }
    root.Title = { draw };
})(window);
