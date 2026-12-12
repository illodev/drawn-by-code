// 2026-12-12-still-water · Goldwork
Motion.scene({
    fps: 24, duration: 16, logical: [1600, 900], bpm: 90,
    uses: ['styles/goldwork/goldwork.js','styles/goldwork/lotus.js',
        'sandbox/2026-12-12-still-water/koi.js',
        'sandbox/2026-12-12-still-water/pool.js'],
    shots: [[0,4,'The eye'],[4,8,'Counterpoint'],[8,12,'Bloom'],[12,16,'Roundel']],
    audio: { mix: 'mix.wav' },
    setup: env => Goldwork.loom(env),
    draw(g,t,{ state: b }) {
        const { sin } = Math;
        const ease = (a,b) => {
            const u = Math.max(0,Math.min(1,(t-a)/(b-a)));
            return u*u*(3-2*u);
        };
        const red = Koi.swim(t,false), blue = Koi.swim(t,true);
        const pull = ease(0,5), push = ease(4.5,7.8), land = ease(8,12.5);
        const [x,y] = red.at(52+pull*94,2*(1-pull));
        const zoom = 0.928+3.68*(1-pull)**2+.81*(push-land);
        b.begin({ x:x*(1-pull),y:y*(1-pull), zoom, light:.2+.4*t, roll:-.16*sin(t*.74) });
        const open = ease(7.88,11.8);
        Pool.current(b,t);
        Pool.knot(b,t,red,blue,open);
        Koi.draw(b,blue);
        Koi.draw(b,red);
        if (open>.002) Lotus.flower(b,0,0,130,open,.23*t);
        Pool.loose(b,t);
        Pool.burst(b,t);
        b.print(g);
    },
});
