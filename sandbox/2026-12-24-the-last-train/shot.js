// The shot: where everything stands, its lamps and its weather.
const Shot = (() => {
    const { puff } = PaintedLight;
    const STEAM = [[[1196, 192, 15], [1178, 178, 21], [1150, 164, 27], [1118, 146, 34], [1078, 128, 38], [1106, 118, 26], [1030, 104, 42], [1052, 84, 26], [972, 82, 38]], [[1160, 150, 20], [1090, 92, 30], [1000, 60, 40], [930, 58, 46], [868, 34, 40], [948, 26, 34], [800, 20, 36]]];
    const W = Wood, SX = 440, SY = 846, S = 0.94;
    function make() {
        const clear = (x) => x > 770 && x < 1420;
        // (the two farthest rows run on behind the crest of the snow, so that no foot hangs in the air)
        const behind = (row) => row.map(([x, w, y]) => [x, w, Math.max(y, 578)]);
        const rows = [W.trunks('a', behind(W.rowOf('a', 34, -20, 1640, 50, 85, 0.35, 0.7)), '#143a5e', 0.66, -3600, 0), W.trunks('b', behind(W.rowOf('b', 15, -20, 1640, 26, 40, 0.36, 0.72, (x) => x > 850 && x < 1300)), '#143355', 0.50, -3000, 0.1), W.trunks('c', W.rowOf('c', 11, -30, 1640, 13, 18, 0.45, 0.8, (x) => (x > 400 && x < 1440) || x < 150), '#223f63', 0.36, -2200, 0.5)];
        const one = [[1, 0.06, 1, 0, 0.03]], firs = { far1: W.fir('f1', 260, 60, one), far2: W.fir('f2', 180, 44, one), far3: W.fir('f3', 330, 82), far4: W.fir('f4', 230, 54, one), mid: W.fir('mid', 520, 132), near: W.fir('near', 900, 205) };
        const cam = PaintedLight.camera({ eye: [-5.3, W.EYE, 14.6], at: [-5.3, W.EYE, 0], f: W.F, cx: W.VX, cy: W.HOR });
        const lampAt = cam.project([0, 3.37, 0.1]);
        // snow: every flake is a closed formula of t
        const r = Motion.rng('flakes'), flakes = []; for (let i = 0; i < 760; i++) { const k = r() ** 2.2; flakes.push({ x: r() * 1900, y: r() * 1000, k, s: 0.8 + k * 3.0, vx: -(60 + 260 * k) * (0.8 + r() * 0.4), vy: (46 + 150 * k) * (0.8 + r() * 0.4), a: 0.35 + r() * 0.6, p: r() * 7, w: 5 + r() * 14 }); }
        function draw(L, g, t) {
            const fr = Math.round(t * 24), t2 = Math.floor(t * 12 + 1e-6) / 12, flick = 1 + 0.05 * Math.sin(t2 * 23) + 0.04 * Math.sin(t2 * 37 + 1);
            // she lifts the lamp towards the lights, sees that they do not move, blinks, leans in
            const E = Ease, up = E.inOut(E.seg(t2, 0.5, 1.75)), see = E.inOut(E.seg(t2, 2.0, 2.9)), br = Math.sin(t2 * 2.1), bl = [0, 0.5, 1, 1, 0.5][Math.max(0, Math.min(5, Math.round((t2 - 3.25) * 12) + 1))] ?? 0;
            const pose = { x: SX, y: SY, s: S, t: t2, lean: 0.030 + 0.022 * see + 0.004 * br, arm: 0.13 - 0.235 * up + 0.006 * br - 0.02 * E.bump(t2, 1.6, 0.7), nod: 0.05 - 0.075 * up - 0.012 * see, brow: -2.5 * see, sway: 0.03 + 0.05 * Math.sin(t2 * 2.6) + 0.13 * Math.sin(E.seg(t2, 0.6, 2.6) * Math.PI * 2) * (1 - E.seg(t2, 0.6, 3.2)), look: [0.55 + 0.15 * see, 0.25 - 0.22 * up], blink: bl, flick };
            const [fx, fy] = Keeper.place(pose).flame;
            L.begin(); L.piece('sky', W.sky);
            L.piece('ta', rows[0]);
            W.drawFir(L, 'far2', firs.far2, { x: 706, y: 570, z: -3200, far: 0.76 }); W.drawFir(L, 'far4', firs.far4, { x: 338, y: 570, z: -3200, far: 0.74 });
            L.piece('tb', rows[1]);
            W.drawFir(L, 'far1', firs.far1, { x: 640, y: 584, z: -2900, far: 0.60 });
            L.piece('ground', W.ground);
            L.piece('tc', rows[2]);
            W.drawFir(L, 'far3', firs.far3, { bare: true, x: 262, y: 618, z: -2200, far: 0.42 });
            L.piece('f3foot', W.mound([[150, 630, 1], [205, 617], [262, 606], [322, 614], [384, 630, 1], [384, 672, 1], [150, 672, 1]], { side: 0.25, sp: { z: -2150, far: 0.40 } }));
            // the train, from its tail to its nose
            const look = { z: -300, zk: 34, dist: [6, 62], snow: [0.62, 1.4, 0.55, 1], snowC: [0.80, 0.88, 0.95] };
            L.mesh('car2', () => Train.carriage(-24.2, 11.5, 'b'), cam, look); L.mesh('car1', () => Train.carriage(-12.0, 11.5, 'a'), cam, { ...look, keep: true }); L.mesh('engine', Train.engine, cam, { ...look, keep: true });
            // what is left of its steam, torn off by the wind
            for (const [i, x, y, k, a] of [[0, 0, 0, 1, 0.85], [1, 0, 0, 1, 0.7]]) L.piece('steam' + i, W.steam(i, STEAM[i]), { x: x + 6 * Math.sin(t2 * 1.3 + i), y: y + 4 * Math.sin(t2 * 1.7 + i * 2), z: -900, far: 0.30, alpha: a });
            // the drift that has stopped it
            L.piece('drift', W.mound([[700, 566, 1], [790, 556], [860, 540], [930, 533], [1000, 530], [1060, 521], [1104, 514], [1146, 503], [1196, 494], [1246, 506], [1300, 528], [1380, 542], [1500, 540], [1690, 552, 1], [1690, 740, 1], [700, 740, 1]], { side: 0.16, melt: 0.3, sp: { z: -760, far: 0.20, h: 0.4, grid: 200 } }));
            W.drawFir(L, 'mid', firs.mid, { x: 1512, y: 668, z: -500, far: 0.14 });
            L.piece('mfoot', W.mound([[1340, 684, 1], [1400, 672], [1440, 662], [1512, 654], [1590, 660], [1690, 672, 1], [1690, 740, 1], [1340, 740, 1]], { sp: { z: -480, far: 0.1 } }));
            L.piece('trunkL', W.trunk('L', 104, 860), { x: 36, y: 716, z: -260, far: 0.12 });
            Barrier.draw(L, { x: 140, y: 740, s: 0.92, rot: -0.30, z: -200, far: 0.05 });
            L.piece('lfoot', W.mound([[-60, 716, 1], [20, 708], [80, 714], [150, 734], [200, 732], [250, 742], [320, 752], [400, 762, 1], [400, 846, 1], [-60, 846, 1]], { melt: 0.55, sp: { z: -190 } }));
            const m = Keeper.draw(L, pose);
            L.piece('hem', W.mound([[330, 850, 1], [364, 838], [392, 823], [424, 831], [448, 836], [474, 822], [508, 829], [548, 842], [600, 852, 1], [600, 896, 1], [330, 896, 1]], { side: 0.22, sp: { z: 40, h: 0.3 } }));
            // near us, dark: dry stalks on a hump of snow
            L.piece('stalkR', W.stalks('r', 120, 118, 17), { x: 1392, y: 872, z: 120 });
            L.piece('hump', W.mound([[1120, 900, 1], [1210, 874], [1310, 852], [1410, 846], [1510, 856], [1690, 838, 1], [1690, 1000, 1], [1120, 1000, 1]], { melt: 0.95, side: 0.2, sp: { z: -835 * 5 + 14, zs: [0, 5], n: [-0.12, -0.86, 0.5] } }));
            const head = [lampAt[0], lampAt[1]];
            L.render(g, { frame: fr,
                lamps: [{ x: fx, y: fy, z: 190, reach: 330, color: [1, 0.60, 0.24], power: 4.5 * flick, wrap: 0.3, fall: 2, shadow: 0.9, thick: 80 }, { x: head[0] + 20, y: head[1] + 10, z: -560, reach: 170, color: [1, 0.68, 0.32], power: 2.4, wrap: 0.25, shadow: 0.5, thick: 60 }],
                sky: { high: [0.115, 0.32, 0.60], low: [0.028, 0.085, 0.20] }, rim: { dir: [-0.75, -0.65], color: [0.30, 0.80, 1.25], power: 1.5 },
                fog: { color: [0.016, 0.110, 0.250], warm: [0.15, 0.185, 0.215], at: [head[0] - 40, head[1] + 60, 300, 240] },
                glows: [{ x: fx, y: fy, r: 92, color: [1, 0.5, 0.16], power: 0.55 * flick }, { x: head[0], y: head[1], r: 84, color: [1, 0.72, 0.36], power: 0.75 }],
                beam: { x: head[0], y: head[1], dx: 0.90, dy: -0.43, w: 26, open: 0.30, len: 520, power: 0.34, color: [1, 0.76, 0.42] },
                spray: 0.42, bloom: 0.38, vignette: 0.5, exposure: 1.08, saturation: 1.12,
                over(c) { for (const f of flakes) { const x = ((f.x + f.vx * t) % 1900 + 1900) % 1900 - 150, y = ((f.y + f.vy * t + f.w * Math.sin(t * 1.7 + f.p)) % 1000 + 1000) % 1000 - 50, dl = Math.hypot(x - fx, y - fy), dh = Math.hypot(x - head[0], y - head[1]), w = Math.min(1, Math.exp(-dl * dl / 22000) + Math.exp(-dh * dh / 26000)), col = [214 + 41 * w, 236 - 8 * w, 250 - 80 * w].map(Math.round);
                    if (f.k > 0.66) { if (Math.hypot(x - 520, y - 300) < 130) continue; const q = f.s * 2.6, v = c.createRadialGradient(x, y, 0, x, y, q); v.addColorStop(0, `rgba(${col},0.55)`); v.addColorStop(0.45, `rgba(${col},0.28)`); v.addColorStop(1, `rgba(${col},0)`); c.globalAlpha = 0.45 * f.a; c.fillStyle = v; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); } else { c.globalAlpha = Math.min(1, f.a * (0.75 + 0.5 * w)); c.fillStyle = `rgb(${col})`; c.beginPath(); c.ellipse(x, y, f.s * 1.15, f.s * 0.85, 0.6, 0, 7); c.fill(); } } } });
        }
        return { draw };
    }
    return { make };
})();
