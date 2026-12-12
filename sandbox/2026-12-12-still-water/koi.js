// A fish in two coordinates: s is distance back from the mouth, h is the
// signed distance from the spine. Every stitch, even a barbel root, uses them.
const Koi = (() => {
    const { mix, arc, polar, cubic, gold, straw, bronze } = Goldwork;
    const { sin, cos, PI, atan2, hypot, sqrt, abs } = Math, TAU = 2*PI;
    const red = [[79,7,32], [217,32,28], [255,104,39], [255,225,171]];
    const blue = [[5,32,58], [9,104,133], [42,199,192], [211,242,225]];
    const ink = [9,12,25];
    const clamp = t => Math.max(0,Math.min(1,t));
    const smooth = t => (t = clamp(t), t*t*(3-2*t));

    // Integrate an inextensible spine backwards from the nose. A travelling
    // tangent wave grows towards the caudal peduncle. The two sides of the
    // tail continue to flex after the narrower part reverses direction.
    function swim(t, second) {
        const pulse = TAU*t*.75 + (second ? 2.45 : 0);
        const turn = .535*t + .16*sin(t*1.3) + .032*sin(t*2.22);
        const theta = -1.32 + turn + (second ? PI+.075*sin(t*1.2) : 0);
        const cross = 1-smooth(abs(t-7.5)/2.6);
        const rx = 395-68*cross+27*sin(t*1.04);
        const ry = 282-49*cross+15*cos(t*1.19);
        let x = rx*cos(theta), y = ry*sin(theta), a = theta;
        const spine = [];
        for (let s=0; s<=880; s+=4) {
            const wave = .048+.17*smooth(s/440)+.25*smooth((s-420)/280);
            const tangent = atan2(-ry*cos(a),rx*sin(a)) + wave*sin(pulse-s*.011);
            const dx = cos(tangent), dy = sin(tangent);
            spine.push([x,y,dx,dy]);
            x += 4*dx;
            y += 4*dy;
            a -= 4/hypot(rx*sin(a),ry*cos(a));
        }
        function at(s,h=0) {
            const i = Math.max(0,Math.min(spine.length-2,Math.floor(s/4)));
            const p = spine[i], q = spine[i+1], u = s/4-i;
            return [p[0]+u*(q[0]-p[0])-h*(p[3]+u*(q[3]-p[3])),
                    p[1]+u*(q[1]-p[1])+h*(p[2]+u*(q[2]-p[2]))];
        }
        return { at, pulse, second, palette: second ? blue : red };
    }

    function width(s) {
        if (s < 132) return 80*sqrt(Math.max(0,1-((132-s)/132)**1.39));
        return 81 - 65*smooth((s-152)/350) + 2.5*sin((s-144)/57);
    }

    function veil(b, fish, side, kind) {
        const { at, pulse, palette: [dark, base, light, silk] } = fish;
        const tail = kind === 'tail', pelvic = kind === 'pelvic';
        const beat = sin(pulse-.6*side-(tail ? 4.7 : pelvic ? 3.2 : 1.5));
        const root = tail ? 451 : pelvic ? 293 : 119;
        const extent = tail ? 275 : pelvic ? 107 : 158;
        const spread = tail ? 90 : pelvic ? 56 : 102;
        function map(u,v) {
            let s, h;
            if (tail) {
                const end = .67+.33*sin(u*1.83)+.025*sin(PI*7*u);
                s = root + v*extent*end;
                h = 2+u*13 + spread*(.13+.85*u+.12*beat)*sin(v*2.45)*v**.51
                    + (u-.5)*42*v + 21*sin(5*v+beat)*v*v;
            } else {
                const end = 1-.34*u**2 + .033*sin(17*u);
                s = root + v*extent*(end+.14*beat) + (1-u)*26 - 15*sin(PI*v);
                h = width(root)*.68 + u*10 + spread*(.34+.85*u)*sin(v*2.25)*(.89-.15*beat)
                    + 12*v*sin(5*v+beat);
            }
            return at(s, side*h);
        }
        b.patch(map,(u,v) => {
            const tip = smooth((v+.068*sin(9*u)-.46)*2);
            const shade = .5+.5*cos(u*18+v*2);
            const dye = mix(dark,mix(base,light,shade),smooth(v*3.1));
            return mix(dye,silk,tip*(.65+.35*shade));
        },{ across: 26, along: 35, threads: spread*.53, length: extent, alpha: .98 });
        const n = tail ? 14 : pelvic ? 6 : 10;
        for (let j=0; j<=n; j++) {
            const hem = j===0 || j===n;
            const channel = v => map(j/n + .012*sin(v*PI*2+j)*sin(v*PI),v);
            b.cord(channel,v => hem ? 3.1-.91*v : (1-v*.57)*(j%2 ? 1.94 : 1.15),
                j%2 ? silk : gold, 32, hem ? 1 : .86);
            if (tail && j%3 === 1) {
                const p = channel(1), q = channel(.93);
                const len = 1.6+.74*cos(j);
                const tip = [p[0]+len*(p[0]-q[0]), p[1]+len*(p[1]-q[1])];
                b.cord(cubic(q,p,p,tip), v => 2.4-v,gold,9);
                b.bead(...tip,2.4,straw);
            }
        }
        b.cord(u => map(u,1),2,straw,36);
    }

    function scales(b, fish) {
        const { at, second, palette: [dark, base, light, silk] } = fish;
        // The size of one shingle shrinks with the circumference. Each row
        // covers the root of the next. Reserve whole islands of pearl scales.
        for (let row=15; row>=0; row--) {
            const s = 105+row*21;
            const step = 1/Math.max(1.7,Math.round(width(s)/19));
            for (let i=-5; i<=5; i++) {
                const h = (i+(row%2)*.5)*step;
                if (abs(h)>1.001) continue;
                const shape = (u,v) => {
                    const d = 2*u-1;
                    const x = s + v*(25+13*(1-d*d)) - 4*abs(h);
                    return at(x,width(x)*Math.max(-1,Math.min(1,h+d*step*(.53+.16*(1-v)))));
                };
                const mark = sin(row*.72+2.6*h)+.7*cos(row*.66-h*3.2)+.32*sin(i*11+row*9);
                const white = second ? mark < -.30 : mark > .83;
                const dye = white ? mix(silk,light,.05+.08*sin(i*11+row)) :
                    mix(base,light,.3+.22*cos(row*7+i*2.9));
                const outline = white ? [153,86,41] : dark;
                b.patch(shape,(u,v) => {
                    const face = mix(outline,dye,.46+.54*sin(PI*v*.8));
                    return mix(face,dark,.32*h*h+.13*(2*u-1)**2);
                },{ across: 8, along: 4, threads: 8, length: 38 });
                b.cord(u => shape(u,1),1.9,outline,9);
                b.cord(u => shape(u,.94),v => 1+1.15*sin(PI*v),white ? straw : gold,9,.93);
                if ((i+row*7)%4 === 0) b.bead(...shape(.53,.8),1.4,straw);
            }
        }
    }

    function head(b, fish) {
        const { at, second, pulse, palette: [dark,base,light,silk] } = fish;
        // A cap with the swept back corners of two gill covers.
        const cap = (u,v) => {
            const h = 2*u-1;
            const s = v**1.5*(112+31*sin(PI*abs(h)*.98)+3*cos(6*h));
            return at(s,h*width(s));
        };
        b.patch(cap,(u,v) => {
            const h = u*2-1;
            const blaze = smooth((.46+.085*sin(7*h+5*v)-hypot(h*.8,(v-.62)*1.01))*9);
            const root = mix(base,light,.38+.32*cos(4*h+3*v));
            const face = mix(silk,root,second ? 1-blaze : blaze);
            return mix(face,dark,.35*h*h+.19*v**5);
        },{ across: 32, along: 22, threads: 57, length: 136 });
        for (const side of [-1,1]) {
            const edge = v => cap(.5+side*.5*v,1);
            b.cord(edge,5.6,dark,28);
            b.cord(edge,3.1,gold,28);
            b.cord(v => cap(.5+side*(.13+.36*v),.96-.19*v*v),
                v => 4*sin(PI*v),bronze,24);
            for (let j=0; j<5; j++) {
                b.cord(v => cap(.5+side*(.26+.034*j+.09*v),.73+.17*v+.025*sin(PI*v)),
                    v => 2.1*sin(PI*v),straw,12);
            }
            const [x,y] = at(61,side*width(61)*.923);
            b.shade(x+2,y+4,30,27,.83);
            b.bead(x,y,18,dark);
            b.cord(arc(x,y,16.3),3.7,gold,48);
            b.bead(x,y,13.3,[228,129,28]);
            for (let j=0;j<20;j++) b.cord(v => polar(x,y,9+3.3*v,TAU*j/20),1.2,bronze,2);
            b.bead(x,y,10.7,[5,9,16]);
            b.bead(x-3.6,y-4.9,3.2,[255,249,234]);
            b.bead(x+3,y-6,1.22,straw);
            const nose = at(24,side*24);
            b.bead(...nose,5.4,gold);
            b.bead(...nose,3.2,dark);
            // Paired maxillary and rostral barbels, trailing the current.
            for (let j=0;j<2;j++) {
                const a = 24+j*6, d = side*(1+.07*sin(pulse+j));
                const sweep = cubic(at(10+j*6,side*a), at(4,(60+j*9)*d), at(34,(95+j*19)*d),
                    at(81+j*30,d*(76+j*19+7*cos(pulse))));
                b.cord(sweep, v => 3.4-3.1*v,j ? gold : silk,32);
            }
        }
        b.bead(...cap(.5,1),3.12,gold);
        const lip = u => at(3+15*u*u,39*u);
        b.cord(t => lip(t*2-1),6,dark,24);
        b.cord(t => lip(t*2-1),3.2,gold,24);
    }

    function draw(b,fish) {
        const { at, pulse, palette: [dark,base,light,silk] } = fish;
        for (let s=40; s<681; s+=39) {
            const [x,y] = at(s);
            const r = s>450 ? 67 : width(s)+40;
            b.shade(x+7,y+16,r,r,.56);
        }
        for (const side of [-1,1]) {
            for (const part of ['tail','pelvic','pectoral']) veil(b,fish,side,part);
        }
        const body = (u,v) => {
            const s = v*468;
            return at(s,(u*2-1)*width(s));
        };
        b.patch(body, (u,v) => mix(base,dark,(u*2-1)**2*.67+.23*v),
            { across: 10, along: 68, threads: 54, length: 468 });
        scales(b,fish);
        for (const side of [0,1]) b.cord(v => body(side,v*v),3.4,gold,96);
        // Pleated dorsal fin with a travelling fold.
        const fin = (u,v) => at(159+v*207+18*u, -3+sin(PI*v)**.66 *
            (22*u+9*sin(7*v-pulse)+2.5*sin(39*v)*u));
        b.patch(fin,(u,v) => mix(dark,light,u*.88+.1*cos(28*v)),
            { across: 5, along: 62, threads: 9, length: 207 });
        for (const side of [0,1]) b.cord(v => fin(side,v),2.36,gold,64);
        for (let i=1;i<14;i++) b.cord(u => fin(u,i/14),1.4,silk,8);
        head(b,fish);
    }
    return { swim, draw };
})();
