// Painted Fantasy · a golden seed pauses at Brizna's nose.
Motion.scene({
    logical: [1600, 900], fps: 24, duration: 4,
    uses: ['paint', 'water', 'valley', 'pip', 'kit'].map(file => 'styles/painted-fantasy/' + file + '.js'),
    draw(g, t, env) {
        const {sin, cos, tau, s} = Gouache;
        const {frame, sky, meadow, ground} = PaintedFantasy;
        const u = t / env.duration, a = tau*u;
        const sniff = (1-cos(a))/2;
        frame(g, env, () => {
            sky(g, 1.5*sin(a));
            Valley.rock(g, 17, 284+15*cos(a), 196+6*sin(a), .81, .21, t);
            Valley.rock(g, 4, 1340+9*cos(a), 321-4*sin(a), .49, .43, t);
            PaintedFantasy.hills(g, a);
            meadow(g, t, false);
            Pip.animal(g, 718, ground(718), 1.55, t, {
                headTilt: -.22+.29*sniff, reach: .8*sniff, ears: .07*sin(2*a),
                eyes: s(.006,.026,Math.abs(u-.69)), look: 1.7*sniff
            });
            meadow(g, t, true);
            Pip.seed(g, 1040-83*sniff, 288+144*sniff+16*sin(2*a), 1.13, t, -.16+.34*sin(a));
        });
    }
});
