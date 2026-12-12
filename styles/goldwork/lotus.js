// A radial embroidery pattern. Each petal owns its grain, selvedge and veins.
const Lotus = (() => {
    const { polar, mix, arc, gold, straw, bronze } = Goldwork;
    const { sin, cos, PI } = Math, TAU = 2*PI;
    const pearl = [255,238,197], berry = [143,15,54], coral = [247,75,83];
    const clamp = t => Math.max(0, Math.min(1, t));
    const smooth = t => (t = clamp(t), t*t*(3-2*t));

    function petal(b, x, y, a, r, w, bend, curl, palette, gauge) {
        const [root, mid, lip] = palette;
        const map = (u, v) => {
            const s = 2*u-1;
            const l = r*(.06 + .94*v);
            const breadth = w*(.014+sin(PI*v)**.82)*(.52+.92*v);
            const dx = l - s*s*breadth*.14;
            const dy = breadth*s + r*bend*sin(PI*v)*v + curl*r*v**3;
            return [x+cos(a)*dx-sin(a)*dy, y+sin(a)*dx+cos(a)*dy];
        };
        b.patch(map, (u,v) => {
            const s = 2*u-1;
            const t = clamp(v+.13*s*s+.04*sin(8*u));
            const colour = mix(mix(root, mid, smooth(t*1.6)), lip, smooth((t-.45)*1.8));
            return mix(colour, root, .19*(.5+.5*cos(s*5*PI+v*1.2))+.28*Math.abs(s)**4);
        }, { across: 16, along: 22, threads: Math.max(7, w*.58), length: r });
        for (const side of [0,1]) {
            b.cord(v => map(side,v), t => gauge*(.35+.72*sin(PI*t)**.4), side ? gold : straw, 22);
        }
        for (let j = -3; j <= 3; j++) {
            const reach = .58+.25*cos(j*2.7+a);
            b.cord(v => map(.5+j*(.035+.08*v),v*reach), v => gauge*(1-v)*.68,
                j === 0 ? straw : gold, 12, .85);
        }
        b.cord(v => map(.48+.09*sin(v*PI),.64+.35*v), v => gauge*.5*sin(PI*v), pearl, 10);
    }

    function flower(b, x, y, r, open = 1, angle = 0) {
        const g = Math.max(.85, r/81);
        b.shade(x+5,y+12,1.22*r*open,1.22*r*open,.82);
        const palettes = [
            [[72,12,39], [201,30,61], [255,131,99]],
            [[126,8,47], [227,41,54], [255,197,137]],
            [berry, [255,128,98], pearl],
            [coral, [255,179,128], [255,249,217]],
        ];
        [13, 11, 9, 7].forEach((n, k) => {
            const lift = smooth((open-k*.116)*1.54);
            const len = r*(1-.185*k)*(.11+.89*lift);
            for (let j = 0; j < n; j++) {
                const a = angle + TAU*j/n + k*.76 + .25*(1-lift);
                const l = len*(1+.035*sin(4*a+k));
                petal(b, x, y, a, l, l*(.27+.057*k), .11*cos(3*a), .063*sin(j*27+k),
                    palettes[k], g*(.35+.65*lift));
            }
        });
        const c = r*(.054+.11*open);
        b.shade(x,y,c*1.9,c*1.9,.76);
        for (let j=0; j<38; j++) {
            const a = angle+j*TAU/38, l = c*(1.17+.29*sin(7*j));
            b.cord(v => polar(x,y,c*.36+l*.82*v,a-.13*v), g*.66, gold, 6);
            b.bead(...polar(x,y,c*.36+l*.82,a-.13), g*(.65+.56*sin(j*1.17)**2), straw);
        }
        b.cord(arc(x,y,c*.89), g*1.8, gold, 48);
        for (let j = 0; j < 17; j++) b.bead(...polar(x,y,c*.69,angle+j*TAU/17),c*.122,straw);
        b.bead(x,y,c*.56,pearl);
    }
    function halo(b, x, y, r, phase) {
        for (const [k,w,col] of [[.93,1.25,bronze],[1,3,gold],[1.026,1.2,straw]]) {
            b.cord(arc(x,y,r*k),w,col,180,.88);
        }
        for (let j = 0; j < 96; j++) {
            const a = j*TAU/96 + phase, major = j%12 === 0;
            const p = k => polar(x,y,r*k,a);
            if (major) {
                b.cord(arc(...p(1),r*.035),2,gold,24);
                b.bead(...p(1),r*.022,pearl);
            } else {
                b.bead(...p(.965),j%3 ? 1.5 : 3.2,gold);
            }
        }
    }
    return { flower, halo, petal };
})();
