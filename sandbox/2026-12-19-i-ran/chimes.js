// A brass bell below the gallery. The clapper, casting and silk have
// their own inertia. All positions start at the screw in the crossbeam.
const Chimes=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const edge='#291e2d',gold='#ffd77b',gleam='#fff3b5',rust='#a45b35';
    function bronze(c){
        const metal=R(c,-115,0,110,0,'#55677a','#362a39','#84473d','#e19249','#ffc65d','#a05a30','#594139','#246875');
        const outline='M-10 65Q-13 57 -9 51C-29 34 -5 14 9 28Q24 38 11 51L14 64';
        L(c,outline,edge,11);L(c,outline,rust,7);L(c,'M-15 38Q-13 22 4 25M15 44L12 48',gold,3.8);
        const path='M-20 62Q-64 70 -74 126C-80 166 -84 180 -104 204Q-121 219 -116 231C-97 283 93 281 116 231Q122 218 105 205Q83 182 74 126Q64 70 20 62Z';
        c.save();c.clip(D(c,path,metal,edge,4));
                D(c,'M-79 209Q-67 97 -34 88Q-69 161 -58 199L-44 181L-41 195Q26 178 66 199L61 181L74 203L69 170L91 211L123 232L-118 249Z','#261e3a79');
        const r=rnd('Verdigris');
        for(let i=0;i<3910;i++){
            const x=r()*232-116,y=61+r()*172;
            dab(c,x,y,1+r()**4*6,.3+r()**4*2.7,
                fbm(.056*x,.075*y)>.24?'#43b7984f':i%3?'#230d2a27':'#ffce7541',-1+r()*1.7);
        }
        for(const [w,y,h] of [[66,99,-12],[77,112,-13],[92,187,-20],[97,198,-22],[112,210,-21],[118,222,-24]]){
            const d=`M-${w} ${y}q${w} ${h*2} ${w*2} 0`;
            L(c,d,edge,6);L(c,d,metal,3.9);
            L(c,`M-${w*.23} ${y+h-2}q${w*.27} 2 ${w*.6} ${-.076*h}`,gleam,1.9);
        }
        // A gull over two waves, hammered into the brass.
        const bird='M-65 121Q-35 119 -10 142C6 127 21 112 56 113L42 119L63 119Q38 129 16 145L26 144Q8 156 2 157L-11 169L-13 158L-34 154L-24 151Q-37 136 -65 121Z';
        put(c,7,5,.88,-.039,.91);
        D(c,bird,'#3b3735',edge,2);c.translate(0,-2);D(c,bird,'#478884',gold,1.2);
        L(c,'M-52 125Q-27 133 -12 153Q21 124 43 121M-61 157Q-36 162 -26 172M-54 170L-41 174M7 176Q38 144 63 154Q47 152 33 170Q51 158 62 165',gleam,2.1);
        c.restore();
        for(let i=-4;i<=4;i++){
            const x=i*19,y=183+.62*i*i;
            E(c,x,y,3.8,3.8,edge);E(c,x+.6,y-1,2.54,2.63,gold);
        }
        L(c,'M-68 127Q-64 109 -58 103M-76 169L-71 144M-105 213L-94 202','#98e9d8',2.44);
        L(c,'M23 110L36 108M24 173L42 168M-6 233Q26 238 69 227',gleam,2.3);
        c.restore();L(c,path,edge,2);
        // From below, the front of each moulding rises towards the centre.
        // The entire opening is painted before the pendulum passes through it.
        E(c,0,231,117,38,edge);
        E(c,0,231,115,36,R(c,-106,0,108,0,'#427475','#ef8541','#ffe685','#ad6734','#547479'));
        E(c,0,231,107,30,edge);
        E(c,0,231,104,28,R(c,0,200,0,260,'#160f20','#26172c','#472233','#93432b'));
        L(c,'M-104 245Q-86 262 -16 265M9 265Q65 265 98 248',gleam,2.24);
        L(c,'M-77 250Q-61 254 -22 256M17 250Q69 248 83 238','#ca7a42',1.22);
        for(let i=0;i<221;i++){
            const a=r()*PI,v=sin(a);
            dab(c,cos(a)*(83+r()*21),231+v*(15+r()*11),r()*3,.82,i%2?'#ffcd6466':'#34213a80',-.31*cos(a));
        }
        D(c,'M-42 72L-36 58Q1 51 35 58L42 72Q5 64 -42 72Z',metal,edge,2);
        L(c,'M-27 58Q-12 54 19 57M8 65L32 68',gleam,2);
        scumble(c,1.2,1.6);
    }
    function swing(t){
        const v=max(0,t-.54),kick=s(.19,.669,t);
        // The yoke hangs from the pin at (0,32). Coordinates in the
        // casting's drawing space are measured down from that pin.
        const shell=-.382*kick*sin(5.47*v-.4)*Math.exp(-.78*v)-.031*sin(2.98*t);
        const drive=-.95*kick*cos(7.11*v-.42)*Math.exp(-1.03*v);
        const rod=shell+.555*Math.tanh(2.16*drive+.043*sin(4*t));
        const hinge=[-74*sin(shell),32+74*cos(shell)];
        const x=hinge[0]-166*sin(rod),y=hinge[1]+166*cos(rod);
        return {shell,rod,x,y,hinge};
    }
    function silk(g,t,x,y){
        const left=[],right=[],thread=[],hem=[];
        t-=.14;
        let a=x,b=y,lastAngle=0;
        for(let i=0;i<36;i++){
            const u=i/35,v=t-.42*u;
            const angle=.095+.56*u+.163*sin(5.7*v)+.25*sin(7.2*v-.4)*u+
                (.56+.62*u)*s(.21,.62,v)*(1-s(.74,1.6,v))-.28*sin(9.3*t-7*u)*u;
            const w=2+15*s(0,.23,u)*(.73+.24*cos(7*u+6*v));
            const p=z=>`${a+z*w*cos(angle)} ${b-z*w*sin(angle)}`;
            left.push(p(-1));right.push(p(1));thread.push(p(.7));hem.push(p(-.61));
            lastAngle=angle;
            if(i<35){a+=5.76*sin(angle);b+=5.76*cos(angle)}
        }
        D(g,'M'+left.join('L')+'L'+right.reverse().join('L')+'Z',
            R(g,x,y,a,b,'#7b2030','#fb5536','#df3220','#ff8261','#a52932'),edge,1.4);
        L(g,'M'+thread.join('L'),gold,1.4);L(g,'M'+hem.join('L'),'#ffb25d',.87);
        put(g,a,b,1,-lastAngle);
        D(g,'M-10 -3L-13 16L0 6L11 17L10 -3Z','#e84226',edge,1);
        L(g,'M-10 13L0 4L9 11',gold,1.3);g.restore();
    }
    function bell(g,t,x,y,k){
        put(g,x,y,k);
        const {shell,rod,x:a,y:b}=swing(t);
        const diff=rod-shell;
        put(g,0,32,1,shell);g.translate(0,-32);
        plate('little bronze bird',-139,5,278,277,2.21,bronze).draw(g);
        // Start at the actual interior bearing. Only the near edge of
        // the lip hides the shaft. Never guess its exposed length.
        g.save();
        g.clip(new Path2D('M-107 232C-105 192 105 192 107 232V360H-107Z'));
        put(g,0,106,1,diff);
        D(g,'M-6 1H6L5 144L11 154H-11L-6 148Z',
            R(g,-5,0,6,0,'#763634','#ffc166','#8a492b','#35202c'),edge,2.1);
        B(g,-6,77,12,60,R(g,0,93,0,140,'#1a1125','#33182881','#cc623311'));
        for(const y of [135,139,145]){
            E(g,0,y,8,2.4,edge);L(g,`M-6 ${y-1}h9`,gold,1.42);
        }
        g.restore();g.restore();
        L(g,'M-107 232C-105 192 105 192 107 232',edge,2.37);
        L(g,'M-49 203Q-11 196 31 200M46 202L59 204',gleam,2.28);
        g.restore();
        // Lashing turns around a stationary shackle in the timber.
        L(g,'M0 -120V20',edge,16);L(g,'M0 -120V20','#ad3929',12);
        for(let i=-10;i<3;i++)L(g,`M-5 ${i*8}l9 5`,'#fa9553',2);
        L(g,'M-1 16Q-15 33 0 34Q12 33 4 17',edge,7);L(g,'M-1 16Q-15 33 0 34Q12 33 4 17','#f29648',3.3);
        put(g,a,b,1,rod);
        L(g,'M-3 15C-28 43 28 43 3 15',edge,9);
        L(g,'M-3 15C-28 43 28 43 3 15','#c77736',5);
        L(g,'M-8 26Q-11 32 -4 33',gleam,1.61);
        E(g,0,0,22,22,edge);
        E(g,0,0,20,20,Gouache.halo(g,6,-6,27,'#fff699','#ee9b40','#a1482b','#552436','#235168'));
        L(g,'M-18 2Q-8 11 19 5','#582536',2);
        L(g,'M-9 -10Q-4 -16 9 -14M11 6L15 5',gleam,2.4);
        E(g,8,-9,4,3,gleam);
        g.restore();
        const tx=a-34*sin(rod),ty=b+34*cos(rod);
        silk(g,t,tx,ty+1);
        put(g,tx,ty,1,rod*.49);
        D(g,'M-3 -8Q-12 -1 -9 6L-7 11Q-2 16 7 11L10 3L6 -6L4 -1Q0 3 -3 -8Z','#ae2a2a',edge,1.53);
        L(g,'M-6 -3L7 6M-6 5L4 10M5 -4L1 0','#ff9056',2.43);
        L(g,'M-3 -5L-4 -1M-7 2L-4 5',gold,1.45);g.restore();
        const chime=s(.86,1.03,t)*(1-s(1.05,1.49,t));
        glow(g,-112*sin(shell)+33,121,153,'#ffb9412c');
        alpha(g,chime,()=>{
            const bx=a+(a>0?13:-13),by=b-10;
            glow(g,bx,by,118,'#ffcd5caa');Harbour.gold(g,bx,by,34*chime);
        });
        g.restore();
    }
    function beam(c){
        const r=rnd('arbour');
        D(c,'M-711 -285H746V-32L-715 24Z','#13233c',edge,4);
        D(c,'M-717 21L-719 -82L742 -134L742 -35Z',R(c,-8,-101,-5,18,'#211934','#593340','#805045','#251c34'),edge,3);
        for(let i=0;i<2088;i++){
            const x=r()*1518-773,y=-83+r()*91-x*.036-8;
            dab(c,x,y,1+47*r()**3,.4+r()**4*1.41,i%4?'#120f254d':'#eb936640',-.03+.042*r());
        }
        L(c,'M-733 18L731 -37','#ef955c',3.3);
        for(let x=-681;x<731;x+=126){
            E(c,x,-38-.036*x,7,7,edge);E(c,x-1,-40-.036*x,5,5,'#62515a');E(c,x-3,-43-.036*x,3,2,gold);
        }
        for(let x=-677;x<731;x+=54){
            Heights.bush(c,r,x,-133,95,85,true);
            if(abs(x)>170)Heights.vine(c,r,x,-86,127+290*r()**2);
        }
        scumble(c,1.81,1.6);
    }
    function eaves(g,t,x,y,k){
        put(g,x,y,k);
        plate('wind arbour',-797,-301,1591,745,1.46,beam).draw(g);
        bell(g,t,0,-13,1);g.restore();
    }
    function ring(g,t,u){
        const x=958-223*u,y=111+34*sin(PI*u);
        Dusk.sky(g,t+37,1112,56,530,1,.85);
        Current.bank(g,16-37*t,678,.79);
        Heights.town(g,96-91*u,1172,.83);
        B(g,0,0,1600,900,R(g,0,231,0,930,'#22376100','#316e9144','#42234488'));
        eaves(g,t-.12,x,y,1.68);
        if(t<1.6)Reply.letter(g,t+41.42,-439+1761*t,688-155*t+64*sin(t*5.7),2.63-.48*t,-.13-.19*cos(t*5),1,1);
        Current.trails(g,t,764+378*t,638-83*t,.84,42);
        Dusk.flecks(g,t+9,89);
    }
    function post(c){
        const r=rnd('winding stair');
        for(const y of [0,734]){
            const a=y===0?144:74;
            for(let i=0;i<15;i++){
                const x=26+104*i;
                L(c,`M${x} ${y}v${a}`,edge,10);
                L(c,`M${x+3} ${y}v${a}`,'#406576',2.4);
            }
            B(c,7,y+a,1607,12,edge);
            B(c,0,y+a,1606,3,'#567881');
        }
        for(const x of [70,371,1435]){
            B(c,x,-35,41,1083,edge);
            B(c,x+3,-35,34,1083,R(c,x,0,x+40,0,'#274756','#497070','#182037','#182039'));
            for(const y of [17,36,695,803]){
                B(c,x-11,y,63,22,edge);
                B(c,x-10,y+3,60,14,R(c,x-9,y,x+51,y,'#906144','#e9a053','#853e2b','#192139'));
            }
            for(let i=0;i<432;i++)dab(c,x+r()*39,r()*973,1+r()*11,.56,i%3?'#1f162a57':'#97cfcd52',1.57);
        }
        B(c,-2,710,1621,34,edge);B(c,-2,712,1621,8,'#97755f');
        B(c,-2,716,1621,2,'#ffcf80');
        scumble(c,1.67,1.68);
    }
    function mara(g,t,u){
        const turn=s(.19,.62,t),incline=s(.49,1.57,t),sun=s(1.38,3.47,t);
        const x=1007-115*incline-57*u,y=384+47*incline+19*sin(.86+t*2.52)-35*sun;
        Dusk.sky(g,t+40,982,78+39*u,538,1,.96);
        Current.bank(g,411-53*t,716,.98);
        B(g,0,0,1600,900,'#26346533');
        put(g,-91*u,0,1.16);
        plate('bell gallery',-3,-42,1624,1047,1.33,post).draw(g);
        g.restore();
        glow(g,1431,86,450,'#f9b25185');
        Keeper(g,x,y,3.16+.33*u,t+5.73,.11+.27*s(1.57,2.7,t),.11-.91*turn+.24*sun,
            .071-.243*incline+.094*sun,Harbour.blink(t,.45),.38-.63*incline+.24*sun,
            .34-1.11*turn,.033+.46*turn-.37*s(1,2.7,t),{slope:-.019-.02*turn,eyes:2.86*incline-1.48*sun,sun:.26+.53*sun});
        const beam=s(1.62,2.67,t);
        glow(g,1409-1238*beam,337,700,'#ffc25153');
        glow(g,1548-1057*beam,41,477,'#ffca813c');
        alpha(g,beam,()=>{
            E(g,151,226,804,9,'#ffea9b24',.17);
            glow(g,17,223,443,'#ffab476a');
        });
        Dusk.flecks(g,t+2.42,89);
    }
    return {bell,eaves,ring,swing,mara};
})();
