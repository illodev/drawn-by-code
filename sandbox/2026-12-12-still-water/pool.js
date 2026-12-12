// The undertow is stitched with the same wire as the fish. The distant
// whorls stay on the ground, the wake and the loose petals follow the water.
const Pool = (() => {
    const { arc, polar, gold, straw, bronze, mix, cubic } = Goldwork;
    const { sin, cos, PI, abs } = Math, TAU = 2*PI;
    const pine = [7,40,52], kingfisher = [24,98,111], jade = [98,180,158];
    const dark = [3,20,34];
    const rng = Motion.rng('temple pool');
    const dust = Array.from({length: 320},() => [rng()*TAU,rng(),rng(),rng()]);
    const rose = [[120,11,45],[241,57,51],[255,186,109]];
    const cream = [[166,79,51],[255,177,117],[255,236,190]];
    const leaf = [dark,kingfisher,jade];

    function blossom(b,x,y,r,a,colour) {
        b.shade(x+3,y+5,r*1.35,r*1.35,.8);
        for (let j=0;j<5;j++) {
            const angle = j*TAU/5+a;
            const form = (u,v) => {
                const end = 1-.22*(2*u-1)**2-.11*Math.exp(-((u-.5)**2)*70);
                return polar(x,y,r*(.05+v*end),angle+(2*u-1)*(.73-.27*v));
            };
            b.patch(form,(u,v) => mix(mix(colour[0],colour[1],v),colour[2],v**2),
                {across:10,along:4,threads:r*.32,length:r});
            b.cord(u=>form(u,1),1.9,gold,20);
            b.cord(v=>form(0,v),1.8,gold,8);
            for (let k=0;k<3;k++) {
                const ray = v=>form(.25*(k+1),v*(.5+.09*cos(j+k)));
                b.cord(ray,1.3,straw,5);
                b.bead(...ray(1),r*.043,straw);
            }
        }
        b.bead(x,y,r*.155,gold);
    }

    // A scroll of running water, ending in a loose curlicue.
    function wave(b,x,y,r,a,sign,t) {
        const path = (u,v) => {
            const bend = 7.8*v+.08*sin(t+v*6);
            const radius = r*((1-v)**1.5*(1.15+.62*u*Math.min(1,v*6))+.038);
            return polar(x,y,radius,a+sign*bend);
        };
        b.patch(path,(u,v)=>mix(pine,kingfisher,.29+.23*sin(27*u+6*v)+.25*v),
            {across:16,along:64,threads:28,length:4*r,alpha:.82});
        for (let i=0;i<10;i++) {
            const w = i%3 ? 1.7 : 3.1;
            b.cord(v=>path(i/9,v),v=>w*(1-v*.65)*Math.min(1,v*6),i===0?gold:i===9?bronze:jade,84,i===0?.8:.44);
        }
        b.bead(...path(0,1),r*.028,gold);
        for (let j=0;j<13;j++) {
            const v = .15+j*.041;
            b.bead(...path(1.05+.28*sin(6*j)**2,v),r*(.009+.01*cos(4*j)**4),j%3 ? jade : straw,.77);
        }
    }

    function border(b,t) {
        // Point symmetry, as in the two halves of the swim.
        for (const sign of [-1,1]) {
            const turn = sign>0 ? 0 : PI;
            wave(b,sign*699,-sign*235,185,turn-.98,1,t*.36);
            wave(b,sign*618,sign*191,211,turn-.16,-1,t*.42);
            wave(b,sign*457,sign*394,126,turn+.48,-1,t*.31);
            wave(b,sign*821,sign*32,132,turn+2.55,1,t*.27);
            for (let i=0;i<3;i++) {
                const twig = cubic([sign*872,sign*414],[sign*618,sign*(310+15*i)],
                    [sign*803,sign*(95+24*i)],[sign*(548+11*i),-sign*85]);
                b.cord(twig,v => (1.3-v)*4.2,i===1?straw:bronze,58);
                if (i===2) for (let j=0;j<9;j++) {
                    const [x,y] = twig(j/11+.13);
                    Lotus.petal(b,x,y,turn-1.92+(j%2 ? 1.09 : -.83)+.066*cos(t+j),
                        65+19*sin(4*j),19,.33,.2,leaf,1.7);
                }
            }
            blossom(b,sign*707,sign*177,53,turn+.36+.14*sin(t),rose);
            blossom(b,sign*650,sign*61,37,turn+.2*cos(.83*t),cream);
            blossom(b,sign*760,sign*247,24,turn+.5,cream);
            blossom(b,sign*581,-sign*56,22,turn+.55,rose);
            blossom(b,sign*473,sign*354,36,turn+.3*sin(t),rose);
            blossom(b,sign*542,sign*398,18,turn+.19,cream);
        }
    }
    function current(b,t) {
        for (let j=0;j<27;j++) {
            const f = j/26;
            const sweep = f*3.4 + t*(.19+.23*f);
            const radius = 187+f*360;
            const path = v => {
                const a = sweep+v*4.9;
                const r = radius+19*sin(3*a+f*8-t*.78);
                return [r*cos(a)*1.23,r*sin(a)*.85];
            };
            b.cord(path,v=>3*sin(PI*v)**.65,j%7===0?gold:kingfisher,100,j%7===0?.3:.48);
        }
        for (const [a,f,k,l] of dust) {
            const r = 63+f*739+14*cos(t*1.12+l*TAU);
            const angle = a+.18*t+k*.04*t;
            const point = [r*cos(angle)*1.17,r*sin(angle)*.83];
            const glow = .5+.5*sin(l*TAU+t*2);
            const size = .92+2.42*k**4;
            if (l>.93) b.cord(arc(...point,3.8+7*k),1.4,gold,18,.24+.53*glow);
            else b.bead(...point,size,l<.29 ? jade : straw,.36+.64*glow);
        }
        border(b,t);
    }

    // Two lines of bullion run inwards from the swimmers to meet at the bead.
    function knot(b,t,red,blue,open) {
        const reach = Math.min(1,Math.max(0,(t-3.4)/4.6));
        const radius = 34+108*open;
        const fade = Math.max(0,1-open*1.3);
        if (fade>0 && reach>0) for (const fish of [red,blue]) {
            const [x,y] = fish.at(106,-69);
            const a = Math.atan2(y,x);
            for (let j=0; j<3; j++) {
                const curve = v => {
                    const u = v*reach;
                    return polar(0,0,(1-u)**1.4*(Math.hypot(x,y)-12)+12,
                        a-(4.8+.32*j)*u);
                };
                b.cord(curve,v=>1+v*(j===0?3.5:1.55),j===0?gold:jade,85,fade*reach);
                b.bead(...curve(1),5.5-j,straw,fade*reach);
            }
        }
        for (let j=0;j<4;j++) {
            const q = ((t*.41+j*.25)%1);
            b.cord(arc(0,0,radius+184*q),2.3,j===1?gold:jade,135,.62*sin(PI*q)*(1-q*.5));
        }
        Lotus.halo(b,0,0,radius,t*.16);
        b.shade(0,0,74,74,.29+.23*cos(t*3*PI),gold);
        b.bead(0,0,15,straw);
    }
    function loose(b,t) {
        for (let j=0;j<16;j++) {
            const [a,f,k] = dust[j*5];
            const r = 215+f*547 + 33*cos(t+a);
            const [x,y] = polar(0,0,r,a+t*.34+.13*sin(t*.71+j));
            const s = 11+k*20;
            b.shade(x+6,y+7,s,s,.4);
            Lotus.petal(b,x,y,t*1.38+5*a,s,s*.44,.2,.3,j%3?rose:cream,1.12);
        }
    }
    // A soft flash on the knot, then the gold ends fly out in two waves.
    function burst(b,t) {
        const age = t-8;
        if (abs(age)<.62) {
            const light = cos(age/.62*PI/2)**4;
            b.shade(0,0,131,131,.51*light,straw);
            b.shade(0,0,62,62,.91*light,[255,246,216]);
        }
        if (age<0 || age>4.5) return;
        for (let i=0;i<94;i++) {
            const [angle,k,f,l] = dust[i];
            const u = (age-1.6*l**3)/(1.6+1.2*f);
            if (u<=0 || u>=1) continue;
            const r = 17+(131+267*k)*(1-(1-u)**3);
            const a = angle+u*(.5+.6*f);
            const [x,y] = polar(0,0,r,a);
            const glow = sin(PI*u)**1.2, size = 1.8+2.7*f;
            b.shade(x,y,size*4,size*4,.32*glow,gold);
            b.bead(x,y,size,straw,glow);
            if (i%5===0) for (let j=0;j<4;j++) {
                b.cord(v=>polar(x,y,v*size*(j%2 ? 2 : 3.8),a+j*PI/2),
                    v=>2.8*(1-v),straw,1,glow);
            }
        }
    }
    return { current, knot, loose, burst };
})();
