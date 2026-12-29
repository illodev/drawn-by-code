// The island from below. The same row of houses runs behind the spring,
// under the eaves and across the base of the lantern hill.
const Heights=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const ink='#131b37',copper='#fca351',cream='#fff0ae';
    function bush(c,r,x,y,w,h,blossom=false){
        E(c,x,y,w*.91,h*.87,'#0e2038');
        for(let i=0;i<238;i++){
            const a=tau*r(),d=Math.sqrt(r()),u=d*cos(a),v=d*sin(a);
            const l=-.52*u-.76*v+r()*.63+fbm(4+u*3,v*3)*.65;
            const col=l>1.41?'#83b593':l>1.11?'#438f82':l>.82?'#27616b':l>.21?'#1e404e':'#101e3a';
            dab(c,x+w*u,y+h*v,1+w*(.03+.111*r()),h*.07+1,col,a*.81+.44*r());
            if(blossom&&v<.04&&r()>.72){
                const b=2+r()*min(7,w/13);
                E(c,x+w*u,y+h*v,b,b,'#af4755');
                dab(c,x+w*u-b*.27,y+h*v-b*.33,b*.94,b*.55,r()<.5?'#ffcd83':'#ff7162');
            }
        }
    }
    function window(c,r,x,y,lit){
        put(c,x,y);
        const frame='M-14 3V-32Q-14 -47 1 -47Q14 -46 14 -33V3Z';
        D(c,frame,lit?R(c,-11,-34,4,0,'#e47839','#ffbd5b','#fff5a8'):R(c,-11,-34,5,0,'#14223c','#315577','#5691a0'),ink,4);
        for(const d of [-1,1]){
            put(c,16*d,0,d,0,1);
            D(c,'M1 0V-39L10 -41V-1Z','#29475a',ink,1.3);
            for(let j=3;j<=35;j+=4)L(c,`M2 -${j}l7 -1`,'#12233c',1.25);
            L(c,'M1 -40V-2',lit?'#dc8350':'#70a6ac',1.1);c.restore();
        }
        L(c,'M0 -46V2M-13 -31H14M-13 -15H14M-18 2H18',lit?'#784540':'#11213b',2.4);
        L(c,'M-17 1H17',lit?cream:'#70a9b5',1.7);
        if(lit){
            E(c,r()*12-5,-3,4,3,'#894535');
            glow(c,0,-13,56,'#ffa73772');glow(c,0,-14,99,'#ff81532b');
        }
        c.restore();
    }
    function house(c,r,x,y,k){
        put(c,x,y,k);
        const roof=r()>.32,facade=['#91625a','#837080','#416688','#7d5361'][Math.floor(r()*4)];
        D(c,'M-122 5V-165L-38 -254L40 -160V6Z',R(c,-85,-191,-26,4,'#423351',facade,'#443451'),ink,3);
        D(c,'M40 -165L134 -177V-13L40 6Z',R(c,40,-167,82,0,'#182042','#3a3b58','#282139'),ink,3);
        D(c,'M-124 -162L-38 -251L45 -156L44 -128L-37 -218L-122 -123Z','#1b1b3d9d');
        L(c,'M-115 -162L-116 1M32 -163V4M-120 -87L41 -87L137 -97M-38 -240V-156',ink,4);
        for(let i=0;i<184;i++){
            const a=r()*247-118,b=r()*138-150;
            dab(c,a,b,1+r()*7,.8+r()*1.7,i%3?'#1d103924':'#ffba762a',a<40?0:-.12);
        }
        const lit=r()>.4;
        for(const a of [-79,-.5])for(const b of [-21,-100])window(c,r,a,b,b===-21?lit:r()>.3);
        window(c,r,-38,-156,r()>.5);
        put(c,85,-13,.72,-.06,.96);
        window(c,r,0,-17,!lit);window(c,r,0,-92,r()>.5);c.restore();
        D(c,'M-49 -254L50 -259L149 -184L43 -164Z',roof?'#632d45':'#202f52',ink,4);
        for(let i=0;i<9;i++){
            const v=i/9;
            for(let j=0;j<10;j++){
                const w=j/10;
                const px=-40+92*v+98*w,py=-253+84*v-w*(6+12*v);
                dab(c,px,py,6.6,4.6,roof?r()>.5?'#ab4947':'#893747':r()>.34?'#2d4d70':'#3e5e84',-.09);
                L(c,`M${px-6} ${py+3}q5 3 12 -1`,'#311c36',1.65);
                dab(c,px-2,py-2,r()*4,.8,roof?'#fd945f':'#8fc4cf',-.12);
            }
        }
        D(c,'M-140 -155L-40 -261L52 -169L151 -190L153 -178L47 -157L-40 -243L-137 -143Z','#35203a',ink,2);
        L(c,'M-139 -156L-39 -262L53 -172L151 -189','#ce8063',3);
        D(c,'M37 -244V-282L60 -286V-231Z','#5d4961',ink,2);
        L(c,'M33 -284L62 -287',ink,8);L(c,'M32 -287L62 -290','#ad7061',2);
        for(const a of [-71,3])if(r()>.35)bush(c,r,a,-18,28,8,true);
        c.restore();
    }
    function town(g,x,y,k=1){
        put(g,x,y,k);
        plate('eaves of the island',-278,-840,3074,1080,1.1,c=>{
            const r=rnd('chestnuts');
            for(let i=0;i<3;i++){
                for(let a=-160;a<2678;a+=149+65*i){
                    const b=-186+i*115+61*sin(a*.006)+r()*84+53*sin(a*.018+i);
                    bush(c,r,a,b-97,107,134);
                    if(r()<.59)bush(c,r,a-69,b-230,26,91+r()*75);
                    if(r()>.17){
                        put(c,a,b,r()>.46?1:-1,0,.79+.41*r());
                        house(c,r,0,0,.57+.194*i+.29*r());c.restore();
                    }else bush(c,r,a,b-41,34,205);
                    bush(c,r,a-114,b-22,80,54,i>0);
                }
            }
            scumble(c,2,1.55);
        }).draw(g);g.restore();
    }
    function vine(c,r,x,y,h){
        const w=r()*45+12;
        L(c,`M${x} ${y}q-30 ${h*.3} -5 ${h}`,'#152339',2.2);
        for(let j=0;j<h;j+=3){
            const f=1-j/h,a=x-13*sin(PI*j/h)-j/h*5+f*(r()-.5)*w;
            const d=(j%2?1:-1),b=y+j;
            dab(c,a,b,4+12*f,2+6*f,['#102337','#265051','#437f66','#203a46'][Math.floor(r()*4)],1.5+d*.71);
            if(j%9===0)dab(c,a-3,b,3+6*f,1,'#93b272',1.5+d*.6);
            if(r()>.957)E(c,a-1,b+3,2,3,'#ffb96a');
        }
    }
    function cliff(c){
        const r=rnd(400);
        D(c,'M565 -66L2370 -117L2269 806L1563 695L874 394L721 264L641 133L545 38Z',R(c,790,0,860,862,'#284761','#1e2d51','#171b3c','#173051'));
        for(let j=0;j<43;j++){
            const x=502+42*j,y=-66+27*cos(j*.38),h=131+min(687,37*j)+217*r();
            const p=D(c,`M${x} ${y}l107 -3l${87*r()} ${h*.65}l${104*r()-67} ${h*.35}l-29 21l-10 73l-21 -22l-16 -88Z`,
                R(c,x,0,x+149,h,'#274466',j%3?'#1e2746':'#2d3956','#151935'));
            c.save();c.clip(p);
            for(let i=0;i<205;i++){
                const a=x+r()*187,b=r()*h+y;
                dab(c,a,b,r()**3*95+4,r()*7+1,i%3?'#0c153445':'#4c769c42',1.38+noise(a*.004,b*.014)*.53);
            }
            c.restore();
            const jx=x+68,jy=y+h-37;
            bush(c,r,jx,jy,45+r()*59,31+r()*39);
            for(let a=0;a<4;a++)vine(c,r,jx+r()*93-59,jy,r()*189+54);
        }
        for(let j=0;j<18;j++){
            const a=599+r()*1132,w=r()*432+76;
            L(c,`M${a} 0q${w*.41} ${178+r()*352} ${w} -3`,'#141738',r()*5+2);
        }
        for(let x=458;x<2180;x+=16){
            const y=-18+36*sin(.011*x)+83*noise(.008*x,2);
            bush(c,r,x,y-37,48+r()*59,49+r()*35,true);
            if(r()>.3)vine(c,r,x,y,r()**2*361+43);
        }
        scumble(c,2,1.42);
    }
    function spring(g,t,x,y,k){
        put(g,x,y,k);
        D(g,'M-53 0Q-130 103 -90 933L20 942Q-54 209 38 6Z',
            R(g,-84,5,-84,898,'#eaffde','#70f8eaca','#59c4ec95','#559ce700'));
        glow(g,-50,121,247,'#68e9ff76');
        for(let j=-54;j<52;j+=4){
            const dx=6*sin(j*114);
            L(g,`M${j} ${dx}C${j-80} 50 ${j-93} 211 ${j-85+dx} 415L${j-29} 894`,
                R(g,0,0,0,850,j%3?'#efffff6b':'#208dcc66','#92e9ff46','#a7ffff00'),2.1+1.6*cos(j*81));
        }
        const r=rnd(284);
        for(let i=0;i<388;i++){
            const u=(r()+t*(.68+.21*r()))%1,w=r()-.5,v=u*u;
            const px=101*w-86*(1-(1-u)**5)+65*v+86*v*w,py=953*v;
            const len=2+r()*51*u,wid=.83+4*r()**5;
            alpha(g,(1-v)*(.22+.61*r()),()=>{
                dab(g,px,py,len,wid,i%3?'#e7fffb':'#487cc7',1.57-.089*u+.83*(1-u)**9);
                if(i%11===0)E(g,px-157*u,py,2,5,'#c7ffff');
            });
        }
        for(let i=0;i<38;i++){
            const a=(r()+1.47*t)%1;
            E(g,94*r()-56-28*a,2-64*a+91*a*a,5*r()+.7,1+6*r(),'#ebffebbc');
        }
        g.restore();
    }
    function falls(g,t,u){
        const rise=s(-.1,1.18,u),x=61-417*u,y=-172+884*rise;
        Dusk.sky(g,t+30,1066+284*rise,62*u,550,1,1,334*rise);
        Current.bank(g,-37-85*u,588+375*rise,.76);
        put(g,x,y);
        town(g,641,-81,.64);
        plate('flying basalt',225,-238,2152,1280,1.05,cliff).draw(g);
        for(const [a,b,k] of [[636,27,.45],[926,-28,1.28],[1051,-37,.38],[1491,-12,.7],[1780,-31,1.43]]){
            spring(g,t+.01*a,a,b,k);
        }
        g.restore();
        Current.trails(g,t+2,1387,747-365*u,1.31,90);
        const lx=310+1097*u+86*sin(6.7*u),ly=544-325*u+77*sin(7*u)+21*sin(t*9);
        Reply.letter(g,t+34.75,lx,ly,1.26-.55*u,-.24+.19*cos(2.94*t),1,1);
        Shoal.pass(g,t,-.03,2.38,[-246,782,701,392,945,1108,1941,-155],1.47,12,true);
        Current.bank(g,-278-319*u,932+430*rise,1.15,-1);
        Dusk.flecks(g,t+4,108);
    }
    function lane(g,t,u){
        const pan=1454*u+72*sin(u*PI),lift=127*s(-.06,.87,u);
        Dusk.sky(g,33.41+t,1118+lift,pan*.13,550,1,1,lift);
        Current.bank(g,103-73*t,558+lift,.83);
        town(g,-129-pan*.59,859+lift,1.14);
        B(g,0,0,1600,900,R(g,0,34,0,900,'#29567a00','#28518348','#49254a41'));
        put(g,-pan,lift);
        plate('from the high street',-217,-487,3369,1644,.91,c=>{
            const r=rnd('veranda');
            const bulbs=rnd(13);
            L(c,'M161 57Q947 598 1923 83Q2231 -80 2986 8',ink,3.8);
            L(c,'M194 73Q1017 646 1923 83L1947 167L2993 1',ink,2.3);
            L(c,'M1928 87L1919 942',ink,13);
            L(c,'M1928 86L1919 942','#854e3e',7);
            L(c,'M1892 88L1960 85',ink,12);
            for(let j=0;j<20;j++){
                const v=(j+.21)/20,x=161+1572*v+190*v*v,y=57+1082*v-1056*v*v;
                const z=bulbs()*5+7;
                L(c,`M${x} ${y}v17`,ink,5);
                E(c,x,y+19,z,z*1.25,'#d66e31');E(c,x,y+18,z*.86,z*1.13,cream);
                glow(c,x,y+21,69,'#ffb235ad');glow(c,x,y+19,22,'#fff37b');
            }
            for(let i=0;i<5;i++){
                const x=6+i*323;
                house(c,r,x,1097+i*75,2.38);
                bush(c,r,x-186,849,157,126,true);
            }
            house(c,r,78,857,3.54);
            house(c,r,3222,813,3.61);
            bush(c,r,2681,826,227,186,true);
            scumble(c,1.61,1.16);
        }).draw(g);
        Chimes.eaves(g,t-3.37,2724,64,.78);
        g.restore();
        const x=148+852*u+47*sin(t*4.43),y=496-149*u+67*sin(t*3.47)+22*sin(t*10);
        Current.trails(g,t,x,y,.81,64);
        Reply.letter(g,t+38.17,x,y,1.24+.38*sin(PI*u),-.13+.144*sin(t*4.2),1,1);
        Dusk.flecks(g,t+4,72);
    }
    function tower(c){
        const r=rnd('limewash');
        D(c,'M-235 412L-381 1590H391L237 409Z',R(c,-300,483,301,461,'#edd5a1','#ead0b8','#7c768b','#43476d'),ink,5);
        for(let i=0;i<2;i++){
            const y=764+490*i,w=280+i*61;
            D(c,`M-${w} ${y}q${w} -62 ${w*2} 0l24 205q-${w} -60 -${w*2+48} 0Z`,'#b23328');
        }
        for(let j=0;j<20;j++){
            const y=526+50*j,w=250+6*j;
            L(c,`M-${w} ${y}q${w} -67 ${2*w} 0`,'#40193d54',2);
            for(let x=-w+23+50*(j%2);x<w-31;x+=104){
                const a=y-32*(1-(x/w)**2);
                L(c,`M${x} ${a}v49`,'#2c23464a',2);
                if(r()<.46)dab(c,x+39,a+r()*38,34,11,r()>.6?'#f8cb8640':'#62274227',.1*x/w);
            }
        }
        for(let j=0;j<9400;j++){
            const y=524+r()*926,w=235+(y-410)*.12,x=(r()-.5)*2*w;
            dab(c,x,y,1+r()**3*16,r()*4+.32,j%3?'#1f183a29':'#ffc28036',r()-.5);
        }
        for(let j=0;j<4;j++){
            put(c,-32,663+242*j,3.04);
            window(c,r,0,0,j!==1);c.restore();
        }
        D(c,'M-380 1584L-229 401H238L397 1582Z',R(c,-318,0,422,0,'#1c255536','#3f23596a','#0d2044aa','#191938cc'));
        Lantern.enamel(c);
        c.save();c.globalCompositeOperation='source-atop';
        B(c,-413,-481,833,1017,R(c,-241,-220,83,336,'#291d4853','#2c21527a','#11153eb2'));c.restore();
        scumble(c,1.68,1.18);
    }
    function lighthouse(g,t,x,y,k,light,tilt){
        put(g,x,y,k);
        plate('lighthouse at night',-425,-462,850,2058,.91,tower).draw(g);
        const wave=sin(t*8.6),tip=sin(t*8.6-1.6);
        D(g,`M0 -413Q-82 ${-432+17*wave} -221 ${-379+24*tip}L-162 ${-348+19*tip}
           L-204 ${-302+18*tip}Q-117 ${-354+15*wave} 0 -343Z`,'#e84431','#622b2d',3);
        L(g,`M-2 -407Q-75 ${-423+12*wave} -178 ${-384+20*tip}`,'#ffa757',6);
        E(g,0,-23,76,87,'#f9a640');E(g,0,-24,67,81,'#fff8b6');
        for(let i=-6;i<=6;i++){
            const w=68*Math.sqrt(1-(i/7)**2);
            L(g,`M-${w} ${-20+11*i}h${2*w}`,'#fbba54',2.4);
        }
        glow(g,-22,-21,244,'#fca33b');
        // Keep the opaque gallery on top of the prism and the beam.
        put(g,-5,-22,1,-tilt);
        g.globalCompositeOperation='screen';
        alpha(g,light,()=>{
            D(g,'M0 -26L-6120 -841V829L0 33Z',R(g,0,0,-5452,0,'#fffaabdd','#ffb04a94','#ffe87906'));
            for(let i=0;i<43;i++){
                const v=sin(i*443),w=1+31*sin(i*34)**4;
                D(g,`M-20 ${9*v}L-5187 ${v*633}v${w}Z`,'#ffdf7123');
            }
        });g.restore();
        plate('balustrade',-321,-150,642,384,1.82,Lantern.rail).draw(g);
        g.restore();
        glow(g,x-4*k,y-k*17,k*(402+352*light),'#ffb83f8e');
        glow(g,x,y-k*21,k*219,'#ffda78a3');
    }
    function hill(g,t,x,y,k,light,tilt){
        put(g,x,y,k);
        town(g,-2378,864,1.18);
        lighthouse(g,t,0,0,1,light,tilt);
        plate('beacon hill',-3167,421,4585,1126,.74,c=>{
            const r=rnd('windswept');
            D(c,'M-3100 1422Q-238 590 975 768L1214 1555H-3100Z','#1a293e');
            for(let i=0;i<2;i++)for(let a=-2890;a<1235;a+=82){
                const b=868+132*i+.22*abs(a)+69*sin(a*.004);
                bush(c,r,a,b-138,154,124);
                if(r()>.65)bush(c,r,a,b-235,44,197+r()*99);
                if(i===1||abs(a)>340)house(c,r,a,b,.6+.65*r());
                bush(c,r,a-66,b-18,87,67,true);
            }
            scumble(c,1.83,1.31);
        }).draw(g);
        g.restore();
    }
    function sweep(g,t,u){
        const pan=s(.11,1.17,u),x=1076+611*pan,y=315-368*pan;
        Dusk.sky(g,39+t,1145-213*pan,81-66*pan,770,1,1);
        Current.bank(g,-64+107*pan,657-139*pan,.87);
        hill(g,t,x,y,.603,.34+.61*sin(PI*u),.062+.56*s(.09,1.21,u));
        const lx=1292-1760*u,ly=378+165*u;
        glow(g,lx,ly,550,'#f8ac3f77');
        glow(g,lx,ly,214,'#ffd1684d');
        put(g,828*pan-822,867-109*pan);
        plate('summit grass',-260,-222,2990,505,.84,c=>{
            const r=rnd('hill grass');
            for(let i=0;i<111;i++){
                const x=-171+25*i,y=86+46*cos(.003*x)-x*.059;
                bush(c,r,x,y,102,119);
                for(let j=0;j<68;j++){
                    const a=x+57*r(),b=y-78-84*r();
                    dab(c,a,b,8+52*r(),2+r()*2,j%2?'#307174':'#174e59',.68+.54*r());
                    if(j%8===0)E(c,a-9,b-26,1+r()*4,2+r()*3,'#fdb44e');
                }
            }
            scumble(c,1.6,1.24);
        }).draw(g);g.restore();
        Current.trails(g,t,1630-804*u,582,.96,131);
        Dusk.flecks(g,t+3,108);
    }
    return {town,house,window,bush,vine,falls,lane,sweep,hill,lighthouse};
})();
