// Brizna, seen from the windward side. Body coordinates start at the foot line.
const Pip=(()=>{
    const {sin,cos,floor,PI,exp,sqrt,abs,min,max,pow,tau,clamp,mix,s,rnd,put,alpha,draw,
        stroke,spot,box,ramp,halo,glow,plate,noise,fbm,dab}=Gouache;
    const ink='#4c322b';
    const line=(g,d,c,w=1.12)=>draw(g,d,c,ink,w);
    function fur(g,shape,count,left,top,w,h,angle,seed) {
        const r=rnd(seed);
        g.save();g.clip(shape);
        for(let i=0;i<count;i++){
            const x=left+r()*w,y=top+r()*h,a=angle+sin(x*.06+y*.04)*.35+r()*.33;
            const size=.6+r()**3*6;
            dab(g,x,y,size,.18+r()*.59,r()>.47?'#ffe5ac30':'#502b2428',a);
        }
        g.restore();
    }
    function brush(g,t,o) {
        // Rebuild every Bezier from the tail spine. The tip follows the base
        // with a delay, a stronger bend in flight and recoil on landing.
        const {cycle,run,leap,flight}=o;
        const bend=path=>path.replace(/(-?\d+) (-?\d+)/g,(m,u,v)=>{
            const x=+u,y=+v,s0=clamp((-x-.36*y)/245);
            const sway=12*sin(3.43*t-2.9*s0)+7*sin(1.86*t-1.6*s0);
            const flex=run*(1-leap)*24*cos(cycle*tau-3*s0)+leap*26*cos(flight*PI-2.3*s0);
            const dist=(sway+flex)*s0*s0;
            return (x-.52*dist)+' '+(y+.78*dist);
        });
        const color=(d,c)=>draw(g,bend(d),c);
        const d=line(g,bend(`M8 16 Q-32 31 -62 12 L-55 19 C-110 8 -138 -29 -149 -67
            L-150 -55 Q-163 -72 -166 -105 Q-173 -129 -192 -139 L-179 -136
            Q-184 -163 -213 -182 Q-191 -186 -158 -172 Q-171 -181 -173 -189
            C-142 -174 -130 -185 -94 -161 L-101 -171 Q-80 -167 -67 -147
            Q-42 -113 -49 -86 L-43 -95 C-35 -72 -48 -51 -22 -35 Q-6 -26 18 -25Z`),
            ramp(g,-112,-181,-175,3,'#ffad4c','#e4752f','#a54c26'));
        g.save();g.clip(d);
        color('M-196 -157 Q-115 -41 -76 -44 L-92 -57 Q-54 -24 -20 -21 L-20 -6 L20 4 V35 H-211Z','#a34524');
        color('M-161 -87 Q-133 -53 -89 -24 L-113 -33 Q-57 1 -37 -1 L-47 4 Q-14 3 6 -5 L32 28 L-147 47Z','#7333246b');
        color(`M-204 -67 Q-160 -52 -133 -73 L-137 -92 L-116 -75 L-125 -96 Q-105 -74 -90 -70
            Q-101 -81 -105 -98 L-93 -90 L-99 -104 Q-80 -83 -63 -77 L-71 -90 L-43 -75 L-37 -198 L-233 -215Z`,
            ramp(g,-85,-173,-158,-61,'#ffedc8','#fbdca8','#bd936e'));
        color('M-196 -146 Q-182 -141 -168 -133 L-174 -143 Q-141 -112 -134 -95 L-143 -100 L-118 -77 L-114 -65 H-188Z','#8a584450');
        color('M-224 -178 Q-184 -180 -156 -155 L-160 -161 Q-98 -161 -65 -124 L-71 -141 Q-51 -125 -44 -96 L-17 -181 L-92 -204 H-235Z','#fff2c5ad');
        color('M-87 -145 Q-55 -126 -59 -102 Q-65 -129 -87 -145 M-79 -148 L-67 -136 L-66 -131Z','#fff1d2');
        g.restore();fur(g,d,395,-203,-183,189,208,.72,37);
        stroke(g,'M-90 2 l-10 -7 M-128 -24 l-9 -16 M-134 -32 l-4 -9 M-145 -121 l-5 -6 M-161 -165 l-9 -3 M-116 -163 l-8 -4 M-151 -84 l-2 -6','#5b382750',.87);
    }
    function earPaint(g,rear) {
        const d=line(g,`M-10 5 C-48 0 -81 -59 -75 -122 Q-72 -142 -72 -154 Q-45 -132 -17 -119
             L-24 -117 Q-8 -115 2 -100 L0 -106 Q27 -88 28 -55 Q30 -17 14 -5 Q6 4 -10 5Z`,
            rear?ramp(g,0,-154,-58,-3,'#809336','#456f3a','#14433f','#13343f'):
                 ramp(g,-9,-136,-44,-10,'#8d9f37','#498040','#22634e','#12404b'));
        g.save();g.clip(d);
        draw(g,'M-73 -160 Q-73 -113 -52 -79 L-61 -92 Q-44 -62 -37 -59 L-43 -58 Q-23 -45 -18 -37 L-26 -45 Q-3 -18 -5 0 L-45 3 L-95 -45Z',rear?'#142d3c':'#124745');
        draw(g,'M-75 -156 Q-46 -111 -18 -108 L-22 -100 Q19 -89 29 -41 L49 -128Z',rear?'#b4b049':'#cbd154');
        draw(g,'M-66 -139 C-49 -85 -8 -84 -3 -20 C-15 -84 -48 -67 -66 -139','#e6ce60');
        draw(g,'M-32 -73 Q-48 -78 -58 -76 Q-47 -81 -32 -73 M-20 -57 Q-12 -75 -23 -94 Q-11 -79 -20 -57','#ebdc7c');
        draw(g,'M7 -16 L4 -42 L8 -34 Q11 -69 -10 -78 L-6 -72 L-15 -74 Q-4 -60 0 -45Z','#b4c957');
        spot(g,15,-42,2.4,6.1,'#d7dc5c',-.23);
        spot(g,10,-53,1.9,3.8,'#dedf6f',-.41);
        stroke(g,'M-40 -88 Q-47 -93 -57 -104 M-33 -77 Q-31 -89 -39 -107 M-17 -53 Q-35 -60 -46 -54','#eff19099',.9);
        stroke(g,'M-51 -134 Q-37 -123 -25 -122 M-50 -40 Q-43 -30 -38 -28','#eae69162',1.22);
        for(let i=0;i<14;i++)stroke(g,`M${-35+i*2} ${-31+i*1.5} l${-14-6*sin(i)} ${-23+4*cos(i)}`,'#142d394d',.88);
        g.restore();fur(g,d,168,-82,-155,113,159,.90,23);
    }
    function leaf(g,x,y,a,k,rear) {
        put(g,x,y,k,a);
        plate('auricle'+rear,-80,-166,120,186,2.25,c=>earPaint(c,rear)).draw(g);
        g.restore();
    }
    function face(g) {
        const d=line(g,`M-55 -14 C-51 -50 -25 -69 1 -67 L-9 -73 Q6 -73 17 -69 L8 -76
           Q33 -75 48 -54 Q58 -41 63 -23 Q68 -14 86 -14 C98 -15 96 -2 89 9
           Q76 39 35 46 L19 51 L24 53 Q8 59 -16 53 L-9 58 Q-26 57 -37 50 L-29 57 Q-62 52 -74 32
           L-66 32 Q-78 26 -83 18 L-72 18 Q-66 2 -55 -14Z`,
            ramp(g,39,-75,0,42,'#fbb359','#ed8b39','#d16a2a','#bc5024'));
        g.save();g.clip(d);
        draw(g,'M-70 -59 Q-62 -85 -17 -53 L-6 -32 Q-10 -8 -38 -3 L-26 -2 Q-43 19 -76 24Z','#a84621');
        draw(g,`M-86 10 Q-66 13 -46 7 L-57 4 Q-31 6 -15 -10 L-22 -2
           Q-8 -12 7 -10 Q-1 -9 -6 -3 Q12 -10 18 -2 Q36 12 49 1 C61 -21 79 -15 92 -14
           L119 56 L-17 74 L-78 48Z`,ramp(g,0,3,-4,54,'#ffe8b9','#ffe0ac','#d6ae88'));
        draw(g,'M-81 19 Q-36 45 4 41 L-8 46 Q38 45 63 36 Q-5 76 -67 47Z','#9160454f');
        draw(g,'M34 -73 Q47 -54 49 -46 L44 -50 Q55 -36 57 -25 Q54 -31 50 -30 Q64 -16 73 -15 L82 -20 L76 -60Z','#ffc953');
        draw(g,'M12 -43 Q24 -59 34 -53 Q38 -46 23 -43 Q15 -40 12 -43Z','#ffde91');
        for(const [x,y,z] of [[-12,-19,3.2],[-20,-12,2.5],[-8,-10,1.48],[-2,-16,1.7]])
            spot(g,x,y,z*1.3,z,'#ffde97',-.4);
        g.restore();fur(g,d,180,-72,-66,164,126,-.47,56);
        draw(g,'M84 -14 Q89 -18 94 -13 Q96 -7 90 -5 Q85 -5 82 -10 Q81 -13 84 -14','#37232a');
        spot(g,90,-12.1,1.72,.94,'#ffdc9e',-.12);
        stroke(g,'M87 -5 Q86 -2 85 -1 M82 2 Q74 13 65 8',ink,1.49);
        draw(g,'M64 6 Q68 12 75 9 Q68 14 64 6',ink);
        for(const [x,y] of [[22,11],[29,14],[18,16],[15,9]])spot(g,x,y,1.37,1.12,'#71452f');
        stroke(g,'M10 10 Q-27 17 -54 34 M7 15 Q-32 25 -55 46 M16 20 Q-7 29 -24 42','#603b2c',.78);
        stroke(g,'M78 -1 q15 -9 28 -8 M79 3 q18 -2 27 3','#4c302778',.73);
    }
    function eye(g,t,open,look) {
        put(g,35,-18,1,-.12);
        // The lids move over a round eye. The pupil and both catches retain
        // their shape even in the middle of a blink.
        const a=open;
        const top=`M-16 5 C-20 ${9-23*a} -7 ${10-39*a} 6 ${8-26*a} Q16 ${6-13*a} 15 6`;
        const under=`Q2 ${14+10*a} -16 5Z`;
        if(a>.045){
            const d=line(g,top+under,'#fff2cd',1.04);
            g.save();g.clip(d);
            put(g,1.05+look*.53,-1.62-.28*look,1,-.10);
            spot(g,0,0,13.61,18.55,'#301e21');
            spot(g,.08,.23,12.76,17.4,ramp(g,0,-12,-4,17,'#241925','#723f24','#e19335','#ffe495'));
            for(let i=0;i<18;i++){
                const v=.17+i*.157;
                dab(g,11.35*cos(v),15.6*sin(v),1.37,.37,'#ffe9ac80',v);
            }
            spot(g,.98,-2,9.4,14.54,'#211926');
            draw(g,'M-10 5 Q-11 13 -1 16 Q-6 12 -10 5','#ffe296');
            g.restore();
            draw(g,'M-16 -23 H21 V-2 Q6 -12 -15 -3Z','#26162c50');
            spot(g,4.2,-10,3.54,5.57,'#fffce7',-.37);
            spot(g,-6.2,6.7,1.97,2.52,'#ffe6b7');
            spot(g,-9,3.3,.73,.77,'#fffbe7');
            g.restore();
        }
        stroke(g,top,ink,1.8);
        if(a>.1){
            draw(g,`M-19 4 Q-14 ${8-31*a} -2 ${9-32*a} Q10 ${10-31*a} 14 ${7-15*a} Q3 ${10-32*a} -5 ${10-28*a} Q-14 ${8-21*a} -16 5Z`,'#341d21');
            stroke(g,'M-13 12 q5 4 9 4','#7b47369b',.7);
        }else stroke(g,'M-16 5 Q-6 12 15 6',ink,2.52);
        g.restore();
    }
    function skull(g,t,opts) {
        const {ears,headTilt,eyes,look,mouth,run}=opts;
        const twitch=Ease.bump(t,1.05,.26)-.34*Ease.bump(t,1.3,.28)+.64*Ease.bump(t,3.12,.28);
        leaf(g,9,-46,.44+.54*ears-.32*run-.19*twitch+.038*cos(5*t)+opts.spring*.68,.91,true);
        plate('face-fur',-91,-87,208,162,2.35,face).draw(g);
        eye(g,t,eyes,look);
        if(mouth>.05) {
            put(g,74,9,1,-.19,mouth);
            line(g,'M-10 -1 Q-3 3 8 -4 Q1 14 -10 -1','#943d32',1.09);
            spot(g,-1,3.3,3.65,1.55,'#fa8d77');g.restore();
        }
        leaf(g,-34,-33,-.43+ears-.51*run-.24*twitch+.059*sin(4*t)+opts.spring,1.015,false);
    }

    // Over each stance interval dX/dphase is exactly minus the stride
    // length, so the support paw stays planted as the body passes above.
    const hindKeys=[
        [0,-19.44,0,0],[.16,-82.16,0,0],[.24,-109,-10,.41],
        [.43,-135,-48,1.12],[.59,-104,-47,1.49],[.72,-43,-35,1.38],
        [.86,11,-22,.94],[.93,8,0,0],[1,-19.44,0,0]];
    const foreKeys=[
        [0,-12,-32,1.12],[.14,8,-36,1.51],[.26,41,-33,1.24],
        [.42,116,-35,-.29],[.51,138,-26,-.58],[.59,127,-9,-.31],
        [.65,105,0,0],[.86,22.68,0,0],[.92,1,-18,.54],[1,-12,-32,1.12]];
    function stride(p,hind) {
        const keys=hind?hindKeys:foreKeys,j=keys.findIndex(q=>q[0]>p);
        const b=keys[j],a=keys[j-1],z=(p-a[0])/(b[0]-a[0]);
        return [mix(a[1],b[1],z),mix(a[2],b[2],z),mix(a[3],b[3],z)];
    }
    // The stifle leads the hock. Vary the bend as the ankle moves away
    // from the hip. The upper edge blends into the coat of the trunk.
    function haunch(g,A,B,dx,dy,outline,back) {
        const L=Math.hypot(dx,dy),turn=Math.atan2(-dx,dy);
        const heel=clamp((L-31)/31);
        const n=1-heel;
        put(g,A,B,1,turn);
        const h=L*.69,cut=-13-5*heel;
        const tint=back?'#944128':ramp(g,-15,-35,7,48,'#df762d','#e3772d','#dd6829','#bc5026');
        const left=`M-30 -15 C-36 4 -29 ${h*.44} ${cut} ${h-5}
            L${cut-2} ${h+1} L${cut+2} ${h-1} Q-14 ${h+7} -9 ${L+3}`;
        const right=`M10 ${L+3} Q8 ${h+2} 17 ${h-3}
            C${33+6*n} ${h-15} ${31+5*n} -5 22 -14`;
        const d=draw(g,left+` L10 ${L+3}`+right.slice(right.indexOf(' Q'))+' Q-8 -36 -30 -15Z',tint);
        g.save();g.clip(d);
        draw(g,`M-34 -11 Q-19 ${h*.46} -3 ${h*.43} L-9 ${h*.28}
             Q3 ${h*.64} 20 ${h*.54} Q11 ${h*.73} 8 ${h*.7}
             L13 ${h*.75} Q4 ${h*.95} 2 ${L+2} H-42Z`,back?'#793625':'#bf5125');
        draw(g,`M-30 -12 Q-24 ${h*.8} -3 ${L*.84} L-20 ${L}Z`,'#6e292347');
        g.restore();
        // The contour at the rump is already inked on the torso at rest.
        const join=s(.09,.65,abs(turn));
        stroke(g,left,ramp(g,0,-12,0,10,outline+Math.round(255*join).toString(16).padStart(2,'0'),outline),1.14);
        stroke(g,right,outline,1.06);
        stroke(g,`M-29 1 l2 6 M-23 5 l2 5 M-12 9 l5 4 M17 0 l1 4`,'#7d392743',.9);
        fur(g,d,91,-33,-17,63,L+17,1.47,269);g.restore();
    }
    function limb(g,hind,back,o,A,B) {
        const {cycle,run,crouch,reach,leap,flight,dy}=o;
        const p=(cycle+(back?.079:0))%1;
        const [X,Y,angle]=stride(p,hind);
        const arch=(!hind&&!back)?reach:0;
        const land=s(.47,.98,flight);
        const target=mix(X,hind?-137+44*land+(back?29:0):144-26*land-(back?27:0),leap);
        let tip=mix((hind?-64:34)+(back?32:0)+arch*12,target,run);
        const step=mix(Y,hind?-40-12*land+(back?16:0):-48+46*land+(back?19*(1-land):0),leap);
        let y=mix(-arch*40,step,run);
        let a=mix(angle,hind?.85+.25*land:-.39+.35*land,leap)*run+.97*arch;
        // Front pads meet the slope in succession. The far one then takes
        // a short step while the hind feet catch up under the body.
        const touch=o.touch;
        if(touch>-.14){
            const hold=hind?(back?.145:.193):(back?0:.064);
            const reach=s(hold-(hind?.153:.14),hold,touch);
            const reset=!hind&&back?s(.103,.299,touch):1;
            const planted=(hind?-64:34)+(back?32:0);
            const fixed=!hind&&back?mix(-7,planted,reset):planted;
            tip=mix(tip,fixed+o.remaining,reach);
            a=mix(a,.64*sin(PI*reset),reach);
            y=mix(y,-22*sin(PI*reset),reach);
        }
        const low=(back?-4:0)+y+o.ground(tip)*(1-leap);
        const X2=tip+sin(a)*14,Y2=low-cos(a)*14;
        const dx=X2-A,dy0=Y2-B,len=Math.hypot(dx,dy0)||1;
        const nx=dy0/len,ny=-dx/len;
        const L=83,fold=sqrt(max(0,L*L-len*len))*.36;
        const hockX=mix(A,X2,.72)-(fold*.19)*nx;
        const hockY=mix(B,Y2,.72)-(fold*.19)*ny;
        const kneeX=mix(A,X2,.39)+(-fold*.74)*nx;
        const kneeY=mix(B,Y2,.39)+(-fold*.74)*ny;
        // Tapered shapes are drawn from a single contour, including the hock.
        const point=(x,y,w)=>`${x+nx*w} ${y+ny*w}`;
        const W=15.8;
        const d=`M${point(A,B-9,-W)}
            Q${point(kneeX,kneeY,-W-2)} ${point(hockX,hockY,-12)}
            Q${point(hockX,hockY+6,-12)} ${point(X2,Y2,-10)}
            L${point(X2,Y2,10)}
            Q${point(hockX,hockY+4,10)} ${point(hockX,hockY,11)}
            Q${point(kneeX,kneeY,W+4)} ${point(A,B-11,W)}`;
        const outline=back?'#493035':ink;
        const tint=back?'#984428':ramp(g,A,B-14,A,B+45,'#e4772f','#de6b27','#c95724');
        if(hind)haunch(g,A,B,dx,dy0,outline,back);
        else {
            const leg=draw(g,d,tint,outline,1.12);
            g.save();g.clip(leg);
            draw(g,`M${point(A,B-15,-22)} Q${point(kneeX,kneeY,-9)} ${point(X2,Y2,4)} L${point(X2,Y2,-22)}Z`,'#843b2848');
            g.restore();
        }
        put(g,tip,low,1,a);
        const boot=back?'#502c28':'#723623';
        const paw=draw(g,`M-11 -22 L-8 -25 L-4 -21 L1 -26 L5 -21 L10 -25 L11 -13
           Q15 -12 17 -10 Q22 -8 21 -3 Q20 .4 14 0 Q11 1 5 .4 Q-1 1 -7 0 Q-13 -.8 -12 -12Z`,boot);
        draw(g,'M-11 -20 Q-3 -18 -3 -12 Q-2 -4 5 -3 Q16 -2 23 -6 L20 0 L-7 0 Q-12 -3 -11 -20Z','#2e1d2463');
        stroke(g,'M-11 -19 Q-15 -1 -7 0 Q-2 .9 5 0 Q11 1 14 0 Q20 1 21 -3 Q22 -9 16 -10 Q15 -12 11 -13 L10 -21 M6 -.5 Q8 -6 3 -8 M14 0 Q16 -5 11 -8',outline,1.1);
        draw(g,'M-2 -10 Q2 -14 5 -10 Q2 -11 -2 -10 M8 -10 Q11 -13 14 -10Z','#ca7152ab');
        g.restore();
    }
    function trunk(g) {
        const p=draw(g,'M-86 -62 Q-95 -111 -40 -127 Q-15 -134 9 -146 L3 -149 Q46 -154 69 -120 C94 -89 66 -51 39 -44 Q0 -21 -52 -47',
           ramp(g,-17,-150,-69,-35,'#f9a550','#da732a','#bb5222'));
        g.save();g.clip(p);
        draw(g,'M-99 -84 Q-39 -53 3 -72 L-8 -63 Q18 -64 42 -87 L85 -110 L72 -23 L-97 -20Z','#944128');
        draw(g,'M-63 -32 Q11 -46 24 -67 L24 -63 L61 -91 L81 -9 L-53 -18Z','#d4ab7f');
        draw(g,'M-80 -117 Q-35 -112 -10 -132 L-27 -131 Q-9 -134 7 -149 L-54 -148Z','#ffc567');
        g.restore();fur(g,p,166,-80,-126,148,88,-.6,489);
        stroke(g,'M-86 -62 Q-95 -111 -40 -127 Q-15 -134 9 -146 L3 -149 Q46 -154 69 -120 C94 -89 66 -51 39 -44 Q0 -21 -52 -47',ink,1.15);
    }
    function ruff(g) {
        const p=line(g,`M-12 -148 Q-21 -121 -52 -120 Q-48 -114 -39 -113 L-55 -109 Q-36 -98 -22 -106
            L-35 -97 Q-30 -89 -4 -89 L-12 -82 Q-7 -74 19 -73 L13 -66 Q27 -62 35 -66 L34 -59 Q48 -61 54 -73 L53 -64
            Q75 -72 82 -96 L86 -90 Q97 -105 85 -133 L57 -160`,ramp(g,14,-135,24,-65,'#d7ad84','#ffefc2','#f9d79c'));
        draw(g,'M-39 -115 Q-6 -109 16 -113 L3 -108 Q43 -99 76 -114 L80 -121 Q32 -139 -6 -133Z','#8a593f57');
        draw(g,'M-26 -99 Q-1 -100 0 -97 Q-18 -91 -26 -99 M39 -69 Q62 -87 60 -93 L55 -84 L44 -81Z','#aa765053');
        fur(g,p,83,-48,-133,121,68,-.46,331);
    }
    const reachAdvance=a=>a.reach*8;
    function animal(g,x,y,k,t,o={}) {
        const a={run:0,tilt:0,headTilt:0,eyes:1,crouch:0,mouth:0,ears:0,look:1,reach:0,leap:0,cycle:.48,dy:0,flight:0,ground:()=>0,...o};
        const {run,tilt,headTilt,crouch,dy,cycle,leap}=a,breath=2.2*sin(4*t+.45);
        put(g,x,y,k);
        const flex=run*(1-leap)*cos(tau*(cycle-.44));
        const w=1.018+.12*run+.084*flex+.035*crouch,h=1-.16*crouch-.053*flex;
        const bodyY=13*crouch+breath*.58+2.75*flex;
        const hip=-54*w,shoulder=42*w,up=-70+bodyY;
        const arc=(1-leap)*sin(tau*cycle+1.3);
        const recoil=Ease.bump(t,8.52,.38)-.4*Ease.bump(t,8.9,.45);
        a.spring=.079*run*arc-.18*recoil+.09*Ease.bump(t,2.7,.32);
        put(g,hip-7,up-5+tilt*hip,1,.072-.67*run+.091*sin(t*2.56)+.1*run*arc+.17*crouch+.21*recoil);
        brush(g,t,a);g.restore();
        limb(g,true,true,a,hip+17,up+tilt*hip,dy);
        limb(g,false,true,a,shoulder+13,up-9+tilt*shoulder,dy);
        put(g,0,up,w,tilt,h);
        g.translate(0,68);
        plate('trunk',-105,-161,199,151,2.1,trunk).draw(g);
        g.restore();
        limb(g,false,false,a,shoulder-4,up-16+tilt*shoulder,dy);
        limb(g,true,false,a,hip,up+tilt*hip,dy);
        put(g,9*run,up,1,tilt+.09*run+.018*sin(3.43*t),h);
        g.translate(0,68);
        plate('ruff',-60,-171,163,120,2,ruff).draw(g);g.restore();
        put(g,51+run*37-5*crouch+reachAdvance(a),-154+breath+run*18+crouch*32+tilt*53-4*flex,1,headTilt+tilt*.56);
        skull(g,t,a);g.restore();
        g.restore();
    }

    function seed(g,x,y,k,t,tilt=0) {
        put(g,x,y,k,tilt+.12*sin(t*4.8));
        glow(g,0,0,92,'#ffb63182');glow(g,0,0,48,'#ffe774b7');
        const r=rnd(769);
        for(let i=0;i<31;i++){
            const phase=(t*.97+r())%1,a=tau*r(),d=30+r()*74;
            const x1=cos(a)*d-46*phase,y1=sin(a)*d+32*phase;
            alpha(g,sin(phase*PI)*.88,()=>{
                glow(g,x1,y1,6,'#ffdf67b4');
                spot(g,x1,y1,1.75,1,'#fff6b8',a);
            });
        }
        stroke(g,'M1 -5 Q-10 -34 0 -69','#966124',2.92);
        stroke(g,'M1 -5 Q-10 -34 0 -69','#fff5a9',1.72);
        draw(g,'M-4 -21 C-5 -9 -24 9 -5 20 Q12 29 16 11 C18 -2 0 -7 -4 -21Z',ramp(g,-13,1,14,9,'#d97117','#febe1c','#fffa84'),'#b96319',1.41);
        draw(g,'M-2 -10 Q13 1 11 8 Q7 16 3 8Z','#fffcd7');
        stroke(g,'M-12 8 Q-11 20 2 20','#ffdfa0',1.3);
        put(g,0,-68,1,sin(t*4)*.11);
        glow(g,0,-26,86,'#fff5b548');
        for(let i=0;i<29;i++) {
            const a=tau*i/29, p=.72+.32*r(),u=sin(a)*p*73,v=(cos(a)*22-41)*p;
            const yy=v+5*sin(3.9*t+2*a);
            const d=`M0 0 Q${u*.41} ${yy*.91} ${u} ${yy}`;
            stroke(g,d,'#94542272',2.13);
            stroke(g,d,'#fffceb',1.31);
            spot(g,u,yy,3.8,1.42,'#fffaf0',Math.atan2(yy*.45,u));
        }
        spot(g,0,0,4,3,'#fffebd');g.restore();g.restore();
    }
    return {animal,seed};
})();
