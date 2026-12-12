// Goldwork · the bloom, the dial and a small inscription laid in metal.
Motion.scene({
    fps: 24, duration: 4, logical: [1600, 900],
    uses: ['styles/goldwork/goldwork.js', 'styles/goldwork/lotus.js'],
    setup: env => Goldwork.loom(env),
    draw(g, t, { state: b, W, H, duration }) {
        const a = 2*Math.PI*t/duration;
        const { polar, gold, straw } = Goldwork;
        b.begin({ zoom: Math.min(W, H)/900, light: .69+.7*Math.sin(a) });
        Lotus.halo(b, 0, -34, 314, .08*Math.sin(a));
        for (let i=0; i<32; i++) {
            const angle = Math.PI*i/16;
            const point = r => polar(0,-34,r,angle);
            const end = 353+18*Math.cos(angle*8+a);
            b.cord(v => point(326+(end-326)*v), v => 2.4*(1-v), gold, 2);
            if (i%2 === 0) b.bead(...point(end),3,straw);
        }
        // Mirrored sprigs of silk and fluted wire.
        for (const side of [-1,1]) {
            for (const flip of [-1,1]) {
                const stem = Goldwork.cubic([416*side,-34],[422*side,-34+226*flip],
                    [582*side,-34+343*flip],[845*side,-34+377*flip]);
                b.cord(stem,4,gold,48);
                for (let k=0; k<10; k++) {
                    const [x,y] = stem(.06+.099*k);
                    const direction = (.96-k*.093)+(k%2?-.89:.75)+.056*Math.sin(a+k);
                    const r = 62+38*Math.sin(k*.28);
                    Lotus.petal(b,x,y,side<0 ? Math.PI-flip*direction : flip*direction,
                        r,r*.19,side*flip*.32,0,[[6,26,40],[19,96,106],[132,205,186]],1.6);
                    b.bead(x,y,4.6,straw);
                }
                for (let j=0; j<3; j++) {
                    const spiral = t => polar(side*624,-34+flip*84, (168+j*10)*(1-t)**1.4+6,
                        Math.PI*(side<0?0:1)+flip*side*(t*9.5-.72));
                    b.cord(spiral,t => (1-t*.7)*(j===0 ? 4 : 1.65),gold,130);
                    if (j===0) b.bead(...spiral(1),5,straw);
                }
            }
        }
        Lotus.flower(b,0,-34,286,.72-.28*Math.cos(a),.12*Math.sin(a));
        // Single-stroke capitals, laid one length of bullion at a time.
        const letters = [
            [[1,.2],[.8,0],[.2,0],[0,.2],[0,.8],[.2,1],[.8,1],[1,.8],[1,.54],[.52,.54]],
            [[.8,0],[.2,0],[0,.2],[0,.8],[.2,1],[.8,1],[1,.8],[1,.2],[.8,0]],
            [[0,0],[0,1],[1,1]], [[0,1],[0,0],[.6,0],[1,.28],[1,.72],[.6,1],[0,1]],
            [[-.2,0],[.1,1],[.5,.4],[.9,1],[1.2,0]], null,
            [[0,1],[0,0],[.7,0],[1,.18],[1,.38],[.72,.56],[0,.56],[.46,.56],[1,1]],
            [[0,0],[0,1],[0,.57],[1,0],[.08,.54],[1,1]],
        ];
        letters.forEach((letter,i) => {
            const path = (letter || letters[1]).map(([u,v]) => [(i-3.5)*57+(u-.5)*24,350+v*33]);
            for (let j=1; j<path.length; j++) {
                b.cord(v => path[j-1+v],3.8,straw,1);
                b.bead(...path[j],2.1,straw);
            }
        });
        b.print(g);
    },
});
