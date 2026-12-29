// The light rolls downhill. Petal directions are projected from the
// sepal, turning from an upright bud into a tilted, open flower.
const Orchard=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    function leaves(c,r,x,y,w,h,n){
        for(let i=0;i<n;i++){
            const a=x+r()*w,b=y+r()*h,v=fbm(a*.004,b*.006);
            const z=.41+r()**3*1.6;
            put(c,a,b,z,-.11+r()*.94+.57*v,z);
            D(c,'M0 0Q-16 -23 -5 -64Q-5 -19 6 -4Z',
                v>.05?i%3?'#1e615b':'#3e8471':i%4?'#153b53':'#305d6c');
            L(c,'M1 -5Q-10 -25 -5 -58',i%3?'#76c99945':'#ffe0766d',.94);
            c.restore();
            if(i%3===0)dab(c,a,b,r()**3*39+6,r()**3*3+.4,i%4?'#0c293a':'#93cc7d',1.67+r()*.62);
        }
    }
    function cushion(c){
        const r=rnd('grass at night');
        B(c,-608,-80,3136,1320,R(c,0,0,0,1150,'#1b2147','#123953','#185968','#243955','#0d293e'));
        for(let j=0;j<620;j++){
            const x=r()*2920-549,y=r()*985;
            const size=21+164*r()**4;
            glow(c,x,y,size,j%3?'#3ce1bf2e':'#f59d4854');
            E(c,x,y,size*.27,size*.27,j%3?'#b8ffef13':'#ffb55429');
        }
        leaves(c,r,-500,366,2930,761,8303);
        for(let j=0;j<3757;j++){
            const x=r()*2830-435,y=r()*756+76;
            dab(c,x,y,1+r()*10,r()*2,j%5?'#90e4d76b':'#fede82ab',-.52+.27*r());
        }
        scumble(c,2,1.52);
    }
    function floret(g,id,t,f){
        const r=rnd(132+id);
        put(g,0,0,1,.08*sin(t*4+id)-.31+.25*cos(id));
        for(let i=0;i<14;i++){
            const a=(i-.75)*tau/14+.061*r(),v=f+.043*sin(t*5-i*1.47)*f;
            const radius=82+22*r(),lift=1.38*(1-v)+.23*sin(a*3+id)*(1-v);
            const x=radius*cos(a)*cos(lift),y=radius*(.76*sin(a)*cos(lift)-.65*sin(lift));
            const phi=Math.atan2(y,x),d=Math.hypot(x,y);
            const w=(.59+.51*f)*(.85+.24*r())*(1-.16*sin(a));
            put(g,0,0,d/35,phi,w*2.88);
            Reply.petal(g,1,0,i%3);
            g.restore();
        }
        const col=R(g,-12,-15,2,17,'#fff484','#ffc52a','#e77919','#a34823');
        E(g,0,0,26,21,'#90441d');
        E(g,.7,-1,25,20,col);
        for(let j=0;j<111;j++){
            const v=j*2.399,d=22*Math.sqrt(j/111);
            dab(g,cos(v)*d,sin(v)*d*.84-2,r()*2+1.6,1.61,
                ['#fff8a4','#ea6a29','#fdbd33','#ff9424'][j%4],v);
        }
        L(g,'M-20 -7Q-12 -20 3 -18M-12 -6L-7 -10','#fffbb9',2.52);
        g.restore();
    }
    function shape(x,y,k,id,t,phase){
        const age=t-phase,open=s(.04,.65,age),back=max(0,age-.63);
        const recoil=sin(back*8.6)*Math.exp(-2.87*back);
        const gust=s(.31,.93,age)-s(1.09,2.38,age);
        const wind=22*sin(t*3.13+id)+9*sin(t*5.45+id*.41)-69*gust;
        return {x:x+k*wind,y:y+k*(.002*wind*wind-48*open-17*recoil+6*sin(3*t+id)),
            phase,age,open,recoil,wind};
    }
    function flower(g,x,y,k,id,t,phase,hero=false,deep=false){
        const m=shape(x,y,k,id,t,phase),{age,open,recoil,wind}=m;
        const f=open+.059*recoil;
        put(g,m.x,m.y,k,-.002*wind);
        const stalk=`M0 0Q${-wind-41} 151 ${-wind*1.61} 520`;
        if(deep){
            // Carry the stem into the undergrowth. Lose the edge gradually
            // against the distant grass, including the smallest flowers.
            const path=stalk+`q${-wind*.31+17} 238 8 966`;
            for(const [color,w] of [['#142d37',13],['#548459',9],['#ade690',2]]){
                L(g,path,R(g,0,168,0,1218,color,color+'bc',color+'00'),w);
            }
        }else{
            L(g,stalk,'#142d37',13);L(g,stalk,'#548459',9);L(g,stalk,'#ade690',2);
        }
        for(let i=0;i<(hero?4:2);i++){
            const a=.104+.084*i;
            put(g,-(wind+41)*2*a*(1-a)-1.61*wind*a*a,302*a*(1-a)+520*a*a,
                i%2?-1:1,.17*sin(3.9*t+id+i)+.09*i,1);
            D(g,'M-2 0Q-33 -34 -53 -43L-43 -29Q-74 -54 -91 -49L-81 -41Q-118 -46 -144 -31Q-91 -25 -67 -11L-69 -20Q-38 -1 -2 0Z',
                R(g,0,-12,-132,-47,'#245944','#48834f','#9bbd60'),'#102c30',1.32);
            L(g,'M-2 0Q-60 -34 -128 -33M-79 -29L-91 -39M-58 -21L-68 -15M-41 -17L-51 -29','#c0d56f',1.52);
            g.restore();
        }
        const light=s(-.17,.54,age);
        alpha(g,light,()=>glow(g,0,-37,188,'#ffb6299b'));
        const lean=.26*(1-open)*sin(id)+.048*sin(4*t+id);
        put(g,0,0,1,lean);
        if(open<.91){
            for(let j=-2;j<=2;j++){
                put(g,0,0,.92,j*(.12+.55*open),1-.76*open);
                D(g,'M-1 7Q-25 -11 -17 -49Q-13 -76 -2 -82Q23 -63 15 -31Q11 3 -1 7Z',
                    R(g,-11,-67,6,-3,'#b3ecdb','#589484','#304f59','#193344'),'#173644',1.5);
                L(g,'M-1 -5Q-8 -27 -1 -74M-2 -40L9 -56M-6 -30L-14 -51','#d1edac',1.31);
                g.restore();
            }
        }
        if(open>.001){
            alpha(g,s(.01,.68,open),()=>floret(g,id,t,f));
        }
        g.restore();
        const flash=s(.17,.61,age)*(1-s(.7,1.37,age));
        glow(g,-12,-16,151+63*flash,'#ffbc4418');
        alpha(g,flash,()=>{
            glow(g,0,0,171,'#ffe08699');
            Harbour.gold(g,-7,-13,15+23*flash);
        });
        g.restore();
    }
    function petals(g,t,n,seed,k=1){
        const r=rnd(seed);
        for(let j=0;j<n;j++){
            const v=(t/(1.57+r()*2.9)+r())%1,a=3+6*r();
            const x=1927-v*2304,y=1048*r()+133*sin(v*a+j)-287*v;
            const z=k*(.28+1.9*r()**3),theta=12*v+j;
            if(x< -119||x>1698||y< -104||y>965)continue;
            put(g,x,y,z,theta+.37*sin(16*v),z*(.18+.82*abs(cos(21*v+j))));
            Reply.petal(g,1,0,j%2);
            g.restore();
        }
    }
    function open(g,t,u){
        const slide=563*u;
        put(g,.62*slide,0);
        plate('meadow mulch',-608,-80,3136,1320,.86,cushion).draw(g);
        for(let j=0;j<27;j++){
            const x=2038-96*j;
            flower(g,x,257+194*sin(j*13),.54+.18*sin(j*3),j,t,.077*j-.47,false,true);
        }
        g.restore();
        B(g,0,0,1600,900,R(g,0,0,0,839,'#1716415c','#19395581','#091532b8'));
        const lx=1719-997*t;
        glow(g,lx,528,917,'#ffbb5c89');
        put(g,slide,0);
        for(let j=0;j<13;j++){
            const x=1783-j*192;
            flower(g,x,674+94*cos(j*7.4),.84+.24*sin(j*17.37),58+j,t,-.16+.153*j,false,true);
        }
        g.restore();
        PortraitCel(g,c=>{
            put(c,slide*1.32,0);
            for(const [x,y,k,id,phase] of [[1217,406,1.47,2,.03],[573,447,2.01,18,.73],[169,581,1.58,4,1.14],
                [-205,389,1.95,61,1.39],[-529,656,2.21,17,1.66],[868,826,2.23,7,.33],[188,959,2.88,27,1.53]]){
                flower(c,x,y,k,id,t,phase,true);
            }
            c.restore();
        },{lamp:lx,warm:.74,water:.41});
        alpha(g,s(1.04,2.22,t),()=>petals(g,t,37,48,1.27));
        Dusk.flecks(g,t+9,186);
    }
    function moon(g,x,y,k){
        put(g,x,y,k);
        glow(g,0,9,443,'#7cfff565');glow(g,0,0,212,'#fffcc876');
        plate('pearl',-99,-99,198,198,1.67,c=>{
            const r=rnd('pearl');
            E(c,0,0,93,93,R(c,-69,-42,54,93,'#fffbd9','#fff1b7','#ffc479'));
            for(let i=0;i<1964;i++){
                const v=r()*tau,d=r()**.5*89,a=cos(v)*d,b=sin(v)*d;
                dab(c,a,b,r()**3*6,.31+1.6*r(),noise(a*.041,b*.051)>.02?'#ffe9b782':'#b1785d32',.47);
            }
            L(c,'M-86 28Q-98 -9 -78 -43M-77 -48Q-49 -91 -6 -90','#fffef4',2.4);
            scumble(c,1.16,.93);
        }).draw(g);
        for(let i=0;i<18;i++){
            const a=sin(i*54);
            dab(g,19+183*a,56+73*sin(i*.36),29+108*cos(i*27)**4,.69+4.4*cos(i*17)**6,'#fdebc975',-.03);
        }
        g.restore();
    }
    function wind(g,t,u){
        const gust=s(.14,.83,t)-s(1.05,2.38,t),see=s(.65,1.41,t),up=s(1.09,2.39,t);
        Dusk.sky(g,t+52,1151,153*u,639,1,1);
        moon(g,1335-54*u,433,.85);
        Current.bank(g,1873-327*u,771,.91);
        Current.bank(g,146-586*u,922,1.24,-1);
        petals(g,2.81+t,51,48,.71);
        const o=Movement.pose(90+Math.round(t*24),t+1.27,'pier');
        const tilt=-.21+.32*gust-.13*up;
        Object.assign(o.p,{turn:.024,tilt,look:.72-1.42*gust+.09*see,
            side:.69+.17*up,effort:.47-.19*see,breath:.29+.14*cos(t*5.36)-.34*up,
            brow:.65-1.71*gust,awe:.26+.37*see-.52*up,smile:.39*(1-gust)+.22*up,
            open:Harbour.blink(t,.77)*(1-.56*(s(.59,.86,t)-s(.92,1.23,t))),
            wind:1.04+.56*gust,sweep:o.p.sweep-.63*gust+.28*sin(5*t),seaLight:.81});
        const x=590+183*u-88*gust,y=383+44*gust+1.14*(o.head[1]+532)+7*sin(t*4.6);
        PortraitCel(g,c=>Stride.portrait(c,x,y,4.59-.67*s(1.3,3.98,t),o),
            {lamp:1456-1081*gust,warm:.95,water:.76});
        glow(g,x+312,y-88,448,'#ffd77c2c');
        alpha(g,1-s(.86,3.02,t),()=>petals(g,t+2.86,23,36,1.49));
        Dusk.flecks(g,t+14,105);
    }
    function ground(g,x,y,k,near){
        put(g,x,y,k);
        plate(near?'close meadow':'back meadow',-763,-391,3413,865,1.03,c=>{
            const r=rnd(near?971:5780);
            if(!near){
                D(c,'M-767 -82Q-297 -32 18 -77Q1554 -330 2678 -269V488H-774Z',
                    R(c,0,-179,0,409,'#286470','#152b41','#1f4147','#306962'));
                for(let j=0;j<32000;j++){
                    const a=r()*3376-754,b=r()*532-62-172*s(-63,1925,a);
                    const w=2+r()*13;
                    dab(c,a,b,w,1+r()*3,j%3?'#143d4e':'#418079',-.1-.32*r());
                    if(j%8===0&&b< -19){
                        E(c,a,b,1+r()*5,1+r()*2,r()>.36?'#feaf42':'#ebefe3');
                        if(j%64===0)glow(c,a,b,8+r()*15,'#ffb34689');
                    }
                }
            }else{
                leaves(c,r,-763,157,3401,349,4318);
                for(let j=0;j<4602;j++){
                    const a=r()*3326-750,b=27+r()*127;
                    dab(c,a,b,3+r()*35,1+r()*2.2,j%4?'#234b47':'#689a61',1.22+r());
                }
            }
            scumble(c,1.84,1.32);
        }).draw(g);
        g.restore();
    }
    function landing(n){
        const o=Movement.pose(n,(n-22)/24+4.56,'quay'),k=.98;
        const x=762+(o.x-667)*k/Movement.scale;
        const pan=-(x-762)*.578+115*(1-s(22,86,n));
        const dip=s(25,49,n),lift=s(54,85,n);
        Object.assign(o.p,{turn:.038,look:.72-1.41*dip+.78*lift,
            tilt:-.18+.32*dip-.15*lift,open:Harbour.blink(n/24,2.32),
            wind:.9-.39*dip+.17*sin(n*.21),effort:.42-.31*dip,
            smile:.55-.49*dip+.33*lift,awe:.37,breath:.32+.09*sin(n*.24),side:.79,
            seaLight:.91});
        return {x,pan,o,k};
    }
    function arrive(g,t,u,f){
        const n=f-4111+22,{x,pan,o,k}=landing(n),y=742;
        Dusk.sky(g,t+55,1017,120-.056*pan,696,1,1);
        moon(g,1331+.061*pan,208,.72);
        Current.bank(g,107+.18*pan-42*t,569,.85,-1);
        Current.bank(g,1391+.23*pan-41*t,605,.64);
        ground(g,pan,y,1,false);
        const r=rnd('meadow');
        for(let j=0;j<71;j++){
            const a=r()*2450-572,b=r()*73+6;
            const size=.13+.63*r()**3;
            if(a+pan< -104||a+pan>1756)continue;
            flower(g,a+pan,y-62-b-68*s(374,1619,a),size,j,t,(762-a)/881-.33);
        }
        put(g,pan,y);
        const light=s(15,76,n);
        alpha(g,1-light,()=>{
            for(let i=0;i<18;i++){
                const a=433-i*69;
                D(g,`M${a} -14l66 .2l-45 38h-65Z`,
                    R(g,a,-14,a+22,22,'#bbfedf','#65fffe91','#4cd2f7'));
                glow(g,a,0,122,'#6cffffa1');
            }
        });
        E(g,x-13,5,157,12,'#071522aa');
        for(const leg of o.legs){
            const [px,py]=leg.ankle;
            if(leg.contact){
                E(g,x+px*k,1,58,8,'#0e233a');
                if(x+px*k<530)glow(g,x+px*k,-14,116,'#fff27dd4');
            }
        }
        g.restore();
        PortraitCel(g,c=>Stride.body(c,x+pan,y,k,o),{lamp:1046+pan*.25,warm:.77,water:.64});
        // Read the landing against a dark bed of bent blades, then
        // break the contour of both soles with the same patch of turf.
        ground(g,pan,y,1,true);
        const turf=rnd('heel grass');
        for(let i=0;i<376;i++){
            const a=450+turf()*684,b=turf()*23;
            const fall=clamp(1-abs(x-a)/123);
            const h=(8+17*turf())*(1-.5*fall);
            dab(g,a+pan,y+b+1,h,1.1+turf()*1.34,
                ['#2b593e','#345746','#80aa4d','#91a65a','#1a3943'][i%5],2+.36*sin(a+t*4)-.96*fall);
        }
        const weeds=rnd('verge');
        for(let i=0;i<732;i++){
            const a=weeds()*2337-681,b=weeds()*53;
            const h=7+weeds()**2*53,z=weeds();
            const ph=clamp(1-abs(x-a)/163)*s(17,30,n);
            const lean=-.41+.36*sin(3.21*t+a*.008)+ph;
            dab(g,pan+a,y+16+b,h*.62*(1-.48*ph),1+2*z,i%3?'#397759':'#79a45d',1.67-lean);
        }
        for(const [a,b,z] of [[-496,704,.99],[-243,849,.81],[131,757,1.03],[356,795,.62],
            [615,837,.45],[948,871,1.13],[1242,739,.76],[1461,684,1.12],[1652,748,.82]]){
            if(a+pan< -231||a+pan>1821)continue;
            flower(g,a+pan,b,z,a,t,.13+(547-a)/1274,true);
        }
        const lx=1152-37*u+62*sin(3.37*t),ly=321+74*sin(2*t)+149*s(1.3,3.4,t);
        Reply.letter(g,t+9,lx,ly,.63+.19*u,.14*sin(4*t)+.21*cos(1.55*t),1,1);
        petals(g,t+6,25,48,.57);
        Dusk.flecks(g,t+17,102);
    }
    function drift(g,t,u){
        const lift=s(.52,1.15,u),dip=s(-.17,.44,u)-lift;
        put(g,-85*u,69*lift);
        plate('meadow mulch',-608,-80,3136,1320,.86,cushion).draw(g);
        for(let i=0;i<16;i++){
            const x=i*157-494;
            flower(g,x,356+222*sin(i*7.9),.84+.29*sin(i*11),i,t,-2,false,true);
        }
        g.restore();
        B(g,0,0,1600,900,'#172f57a4');
        for(let j=0;j<9;j++){
            const x=j*232-131-108*u;
            flower(g,x,772+194*sin(j*9.61)+133*lift,1.46+.47*sin(j*2.7),15+j,t,-1.7,false,true);
        }
        const x=541+286*u+299*lift,y=219+183*dip+27*sin(7*t)-175*lift;
        glow(g,x,y,421,'#ffa84855');
        Reply.letter(g,t+12.29,x,y,2.38-.184*lift,.17*cos(3*t)-.22*lift,1,1);
        PortraitCel(g,c=>{
            for(const [a,b,k,i] of [[27,745,2.47,5],[1362,621,2.54,8],[728,814,2.13,18]]){
                flower(c,a-128*u,b+123*lift,k,i,t,i===18?.16:-1,true);
            }
        });
        petals(g,t+11,14,92,.94);
        Dusk.flecks(g,t+11,84);
    }
    function eyes(g,t,u){
        const read=s(.05,.46,t),rise=s(.16,1.25,t),smile=s(.61,1.69,t);
        Dusk.sky(g,61+t,1087,81,356,1,.77);
        Current.bank(g,1370-39*t,736,.86,-1);
        moon(g,1421-21*u,316,.99);
        const o=Movement.pose(146+24*t,t+10,'quay');
        const x=694-47*rise,y=431-26*rise+7*cos(4.4*t);
        Object.assign(o.p,{turn:.043-.033*rise,tilt:.063-.28*rise,
            look:-.28+1.14*read,side:.91,smile:.2+.52*smile,breath:.29-.27*smile,
            awe:.41-.22*rise,effort:.09,brow:1.04-1.6*rise,open:Harbour.blink(t,.23),
            wind:.64+.21*rise,sweep:.45*sin(5*t)+.19*rise,seaLight:.93});
        PortraitCel(g,c=>Stride.portrait(c,x,y,5.75+.18*u,o),
            {lamp:1231-261*rise,warm:.92,water:.76});
        glow(g,1165,538,428,'#ffb35736');
        petals(g,t+11,9,38,.68);
        Dusk.flecks(g,t+13,81);
    }
    function meadow(c){
        const r=rnd('a path to the lamp');
        const edge=x=>537+27*sin(.007*x)-81*s(369,1462,x);
        const road=v=>1145-506*v+259*sin(v*6.2)*v-209*sin(v*9);
        D(c,'M-239 579Q722 516 1105 485Q1492 406 1937 481V1119H-264Z',
            R(c,0,452,0,1020,'#1b4755','#23605e','#19203b'));
        for(let i=0;i<156;i++){
            const x=r()*2041-220;
            Heights.bush(c,r,x,edge(x)+12,83,21+31*r());
        }
        for(let j=0;j<81;j++){
            const v=j/80,y=504+591*v;
            E(c,road(v),y,11+223*v**1.4,8+27*v,'#876264');
            for(let i=0;i<92;i++){
                const x=road(v)+(r()-.5)*(19+433*v**1.4);
                dab(c,x,y-14*r(),3+31*v*r(),1+3*v*r(),i%3?'#572d484f':'#ffce808a',.038*sin(y*.02));
            }
        }
        for(let i=0;i<23596;i++){
            const x=r()*2018-202,v=r(),y=501+591*v;
            if(y<edge(x)||abs(road(v)-x)<(13+201*v**1.38)*(.77+.36*r()))continue;
            const size=1+3.1*v;
            dab(c,x,y,3+9*size*r(),size,i%3?'#41795c':'#76a453',1.8+r()*.64);
            if(i%5===0){
                const w=(.22+v)*(.73+.91*r());
                L(c,`M${x} ${y}l${-7*w} ${-22*w}`,'#b3c05c',1.3);
                E(c,x-7*w,y-22*w,6*w,3*w,r()>.36?'#feeeb9':'#ffb346',r()-.46);
                E(c,x-7*w,y-22*w,2*w,2*w,'#fd8c37');
            }
        }
        scumble(c,1.54,1.34);
    }
    function home(g,t,u){
        const pan=103*u,light=s(.07,.83,u);
        Dusk.sky(g,62.67+t,1123,3+pan*.15,165,1,.96);
        Current.bank(g,293-pan*.39,597,.84);
        Current.bank(g,1763-pan*.53,585,.97,-1);
        Heights.hill(g,t+9,1342-pan*.71,202,.329,.32+.61*light,.39-.216*light);
        put(g,-pan,0);
        plate('summer path',-239,301,2174,854,1.24,meadow).draw(g);
        const o=landing(142+24*t).o;
        Object.assign(o.p,{look:.91,tilt:-.241+.045*sin(t*3),smile:.68,breath:.037,wind:.81});
        E(g,486,741,97,11,'#102233bc');
        glow(g,587,363,371,'#fecd7338');
        PortraitCel(g,c=>Stride.body(c,476,744,.79,o),
            {lamp:807,warm:.93,water:.69});
        const r=rnd('grass up to the ankles');
        for(let i=0;i<196;i++){
            const x=326+306*r(),y=748+28*r();
            dab(g,x,y,7+34*r(),2.1,i%3?'#347859':'#9faf54',2.03+.23*sin(.041*x+t*4));
        }
        for(let i=0;i<64;i++){
            const x=388+r()*176,y=752+r()*16,y2=711+r()*45;
            const tx=x-21-9*sin(4*t+i*.2);
            L(g,`M${x} ${y}Q${x-7} ${y-22} ${tx} ${y2}`,
                i%4?'#436647':'#a0b05a',1.8);
            if(i%4===0)dab(g,tx,y2,4,2.4,i%8?'#ffd472':'#ffb341');
        }
        for(const [x,y,k] of [[82,818,1.53],[298,755,.79],[599,799,.66],[721,904,1.31],[1248,941,1.68],[1541,842,1.37],[1772,672,1.25]]){
            flower(g,x,y,k,x,t+2,-1,true);
        }
        g.restore();
        const x=661+351*u+49*sin(4*t),y=375-176*u+44*sin(4.11*t);
        Reply.letter(g,t+15.54,x,y,.65-.34*u,-.24+.17*cos(t*4.2),1,1);
        Current.trails(g,t,x,y,.55,73);
        glow(g,1240-491*light,313,442,'#ffb04330');
        petals(g,t+11,19,14,.62);Dusk.flecks(g,t+2,91);
    }
    return {open,shape,flower,petals,wind,arrive,landing,drift,eyes,home};
})();
