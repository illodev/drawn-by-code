// Every join of the film: everybody on their marks and in the pose both sections share.
//   cp dev/probe/joins.js segments/ && node tools/look.mjs joins --bars -6,0,8,25,33,43,51,61,69,87,95,112,121
Film.segment({ id: 'joins', from: -26.4, to: 129.7, shots: [[-26.4, 'join']],
    draw(F) {
        const b = Object.keys(Marks.ALL).map(Number).reduce((a, x) => (Math.abs(x - F.bar) < Math.abs(a - F.bar) ? x : a), 0), w = Score.well(F.bar), M = Marks.at(b), low = b === 95 || b === 104;
        F.cam = low ? { eye: [1.6, 3.6, 5.2], at: [-5.2, 0.9, -1], fov: 0.84 } : b === 61 ? { eye: [-6, 3.6, 10.8], at: [-6.4, 0.9, 1], fov: 1.0 } : { eye: [0.4, 5.6, 10.6], at: [-0.4, 0.7, -1.2], fov: 0.9 };
        Marks.town(F); F.mirrorAt = [0, 1.15 + w, 0];
        if (b === 8) Props.table(F, Marks.TABLE);
        for (const n in M) { if (n === 'tris' || n === 'purl') continue; Gang.show(F, Marks.pose(b, n, F.beat)); }
        if (M.purl) Purl.draw(F.people, Purl.stand({ p: [...M.purl.p], yaw: M.purl.yaw }), Score.n('purl', F.t), { t: F.t });
        const P = Marks.pose(b, 'tris', F.beat); if (low && b === 104) P.guitar = 'none'; Film.tris(F, P);
    } });
