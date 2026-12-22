// The state of the whole film at a glance: everyone round Tris as the score has them. To see it:
//   cp dev/probe/probe.js segments/ && node tools/look.mjs probe --bars 4,20,42,62,80,106,125
Film.segment({ id: 'probe', from: -26.4, to: 129.7, shots: [[-26.4, 'state']],
    draw(F) {
        Plaza.draw(F);
        const w = Score.well(F.bar); if (w < 0) F.hole = [Plaza.WELL.x, Plaza.WELL.z, Plaza.WELL.r, w];
        const all = [...Score.ROW, 'quoin'];
        all.forEach((n, i) => { const a = -2.2 + (i / (all.length - 1)) * 4.4, r = 3.3 + (i % 2) * 0.7, p = [Math.sin(a) * r, 0, -0.2 - Math.cos(a) * r * 0.8 + 1.2]; Film.folk(F, n, Folk.stand(n, { p, yaw: Math.atan2(-p[0], -p[2]) + (F.bar > 38 && F.bar < 39.5 ? Math.PI : 0) + (i % 3 - 1) * 0.5 })); });
        const P = Tris.play(Tris.stand(), F.beat); P.p[1] += w; Film.tris(F, P); F.mirrorAt = [0, 1.15 + w, 0];
        F.cam = { eye: [0.6, 3.1, 8.6], at: [0, 1.0, -0.6], fov: 0.72 };
    } });
