// The sign. t = 0 him, at rest and with it, from four sides · 1 her standing · 2 her running, looking aside · 3 tired
Film.page = (g, t, env) => {
    const W = World, pg = Math.floor(t + 1e-6), pup = pg === 0, who = pup ? 'puppy' : 'greyhound', spec = Rig.skin(who).spec, J = spec.joints; g.fillStyle = '#23305c'; g.fillRect(0, 0, 1600, 900);
    const lamps = [{ dir: [-0.5, 0.8, 0.6], color: '#ffd9a0', power: 1.3 }, { dir: [0.9, 0.3, -0.4], color: '#7fa0ff', power: 0.9 }], sky = ['#5f86c8', '#8a5a30', 0.35], AZ = [0.1, 0.7, 1.45, -0.8];
    for (let i = 0; i < 8; i++) {
        const col = i % 4, on = i > 3 ? 1 : 0; let P = pup ? Moves.pupPeer(1, { life: 1, blink: 0, tremble: 0, wag: 0 }) : pg === 2 ? Run.pose([0.1, 0.35, 0.6, 0.85][col], 1180, { muzzle: true }) : Moves.stand(1, { mood: pg === 3 ? 'tired' : 'stand', calm: 0.5 }); if (pup) P = { ...P, earR: [1.0, 1.05], earL: [1.35, 0.62] };
        if (on) P = pup ? Sign.his(P, 1) : Sign.hers(pg === 2 ? Sign.glance(P, 1, 0.9) : P, 1, { side: 1, tired: pg === 3 ? 1 : 0 });
        const pl = { x: 0, y: 0, z: 0, turn: 0 }, M = Pose.bones(spec, P), H = W.from(pl, Pose.app(M[Body.ID.head], [J.head[1] + 14, J.head[2], 0])), d = pup ? 1.6 : 2.6, a = AZ[col], cam = W.look([H[0] + Math.cos(a) * d, H[1] + 0.1 * d, H[2] + Math.sin(a) * d], H, { mm: pup ? 75 : 62 });
        g.save(); g.beginPath(); g.rect(col * 400, on * 450, 400, 450); g.clip(); g.translate(col * 400 + 200 - 800, on * 450 + 225 - 450); W.hound(g, cam, pl, P, { who, style: 'deco', res: env.k, lamps, sky }); g.restore();
    }
};
