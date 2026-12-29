// The last post. Looking west along the roofs, then from the old sea gate.
const Evening=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const iron='#302b42',edge='#fac380';
    function roofs(g,t,u){
        const pan=47*u,h=319-21*u;
        Dusk.horizon(g,t,h,-pan,719,0);
        for(const [j,x,d] of [[0,82,74],[1,344,31],[2,441,52],[3,758,24],[4,989,65],[5,1374,49],[6,1506,80]]){
            Navigation.boat(g,x+1.55*u*d,h+d,d/321,t,j,j%2);
        }
        Rooftops.skyline(g,t,u);
        B(g,0,0,1600,900,R(g,0,461,0,936,'#ffc17700','#4625583c'));
        for(let i=0;i<4;i++)Navigation.gull(g,1023-232*t+138*i,183+38*sin(i*8+t)-i*23,.34+.06*i,4.7*t+i*3,.16*cos(t+i));
        const x=1512-1483*u-114*sin(u*5.6),y=289+144*sin(3.21*u)+41*sin(t*4.4);
        Mail.letter(g,t,x,y,.54+.94*sin(u*PI),.24*cos(t*3.1)+.26*s(.69,1,u));
        glow(g,719,h-99,281,'#ffb55160');Dusk.flecks(g,t,25);
    }
    function lamp(g,x,y,k,t){
        put(g,x,y,x>800?-k:k,0,k);
        L(g,'M-94 -189H-145V-156M-141 -158L-108 -188M-80 -179Q-43 -192 -39 -171','#302b42',7);
        L(g,'M-131 -192H-96','#efb578',1.8);
        L(g,'M0 -102V-153C0 -189 48 -170 43 -151C39 -139 25 -142 27 -154M1 -150Q-9 -175 -42 -159Q-68 -147 -93 -189',iron,7);
        D(g,'M-53 -65Q-28 -73 -12 -107H13Q22 -83 53 -65L52 -57H-53Z',iron,iron,4);
        D(g,'M-26 -102Q-16 -84 32 -69H-26L-44 -67Q-19 -84 -26 -102','#975344');
        D(g,'M-43 -59L-30 47H31L44 -59Z',R(g,-47,0,42,0,'#e56b29','#ffcc5e','#fffaaf','#ff9e38','#8e482f'),iron,6);
        E(g,2,20,16,24,'#fffcd7');
        L(g,'M-14 -59L-10 45M22 -59L15 44M-36 37H36M-34 -58L28 36M39 -58L-25 37',iron,3.8);
        D(g,'M-38 39H38V51L9 63L4 80H-4L-8 63L-38 51Z',iron);
        L(g,'M-42 -61H32M-36 40H26M-15 -54L-11 38',edge,2);
        glow(g,1,4,162+7*sin(6*t),'#ffb53d82');glow(g,4,10,49,'#ffea9c9b');
        g.restore();
    }
    function masonry(g){
        plate('sea gate',-128,-95,1940,1080,1.25,c=>{
            const r=rnd(474);
            D(c,'M-153 709H1820V1002H-153Z',R(c,0,704,0,917,'#feb573','#b87574','#794f65'));
            for(let row=0;row<5;row++){
                const y=[709,728,759,808,879,990],d=(y[row]-663)/71;
                for(let j=-13;j<=12;j++){
                    const x=(j+row%2*.5)*141;
                    L(c,`M${700+d*x} ${y[row]}L${700+x*(y[row+1]-663)/71} ${y[row+1]}`,'#644355a9',2);
                }
                B(c,-160,y[row],2044,2,'#694452');B(c,-160,y[row]+2,2044,1.8,'#ffce89');
            }
            for(let j=0;j<1731;j++)dab(c,r()*1890-111,712+233*r(),1+14*r()**3,1+2*r(),r()<.5?'#ffc18d66':'#47254f38',r()*.32-.16);
            for(let j=-1;j<12;j++){
                put(c,j*165,694);
                for(let i=0;i<5;i++){
                    put(c,i*33,0);
                    L(c,'M0 0V-153M0 -93C0 -114 16 -113 16 -130C16 -140 7 -142 8 -135M1 -15Q2 -34 17 -54Q32 -34 33 -15',iron,4.7);
                    E(c,0,-68,5,11,iron);L(c,'M-1 -89V-47','#b27159',1.2);c.restore();
                }
                B(c,-7,-163,14,177,iron);E(c,0,-165,12,15,iron);E(c,-4,-171,6,4,edge);
                B(c,-7,-148,3,153,'#a55b51');c.restore();
            }
            for(const y of [546,572,675,693,706]){
                B(c,-145,y,1980,y===546?12:7,iron);B(c,-145,y,1980,2.4,'#e39b6b');
            }
            // Warm edge on the chamfer, block joints radiating from the impost.
            for(const b of [0,1]){
                put(c,b?1600:0,0,b?-1:1,0,1);
                const wall='M-176 -112H589Q114 -75 117 360V733H-176Z';
                D(c,wall,'#553c51',iron,6);
                c.save();c.clip(D(c,wall));
                for(let a=0;a<14;a++){
                    put(c,511,336,1,.136*a);
                    D(c,'M-400 1L-690 1L-690 92L-400 53Z',r()<.5?'#473249':'#553849',iron,4);
                    L(c,'M-405 1L-405 51','#a56558',6);c.restore();
                }
                for(let j=0;j<6;j++){
                    const y=342+j*69;
                    B(c,-85,y,207,67,j%2?'#654756':'#5b4253');
                    B(c,-85,y,207,3,'#ab685c');B(c,77,y+4,33,60,'#975449');
                    B(c,108,y+1,9,60,edge);
                }
                for(let j=0;j<1110;j++)dab(c,r()*254-70,r()*759,r()*17,1+r()*4,r()>.62?'#e0955b2c':'#100d2733',.13*r());
                c.restore();
                for(const y of [312,334,688,725]){
                    B(c,-134,y,278,15,iron);B(c,-134,y,278,4,'#ab6350');
                }
                for(let j=0;j<17;j++)Coast.crown(c,r,r()*117,r()*230-96,30+48*r(),52+124*r());
                c.restore();
            }
            scumble(c,1.3,.82);
        }).draw(g);
    }
    function geraniums(g,t,x,y,k){
        put(g,x,y,k);
        plate('planter',-354,-207,717,435,1,c=>{
            const r=rnd(895);
            D(c,'M-226 -35H224L187 201H-183Z','#4a3041');
            B(c,-238,5,475,29,'#673544');
            for(let i=0;i<31;i++)Coast.crown(c,r,407*r()-205,43*r()-43,51,43);
            for(let i=0;i<860;i++){
                const x=r()*481-247,y=-42+41*sin(.017*x)+63*r();
                dab(c,x,y,3+r()*8,r()*4+2,['#31594b','#38603b','#78a44c','#e9c76a'][i%4],r()*3);
            }
            scumble(c,1,.82);
        }).draw(g);
        const r=rnd('geranium');
        for(let j=0;j<28;j++){
            const x=r()*470-235,h=46+r()*91;
            put(g,x,0,.45+r()*.92,.22*sin(t*2.7+j)+.48*sin(x));
            L(g,`M0 0Q-13 -50 0 -${h}`,'#496642',2);
            for(let i=0;i<23;i++){
                const a=r()*tau,b=17*r();
                E(g,b*cos(a),-h+sin(a)*b,7,5,['#a63846','#e54447','#fc7552','#ffd083'][Math.floor(i/6)],a);
            }
            g.restore();
        }
        g.restore();
    }
    const moorings=[[170,48,3],[342,106,4],[479,39,9],[848,61,6],[1032,37,8],[1238,92,7],[1395,33,12]];
    function anchorage(g,t,u){
        // A locked view, with the waterline and the horizon sharing the
        // gate's frame. Identical rigs subtend half the angle at twice the distance.
        const h=438;
        Dusk.horizon(g,t,h,0,397,.08*u);
        for(const [x,d,id] of moorings)Navigation.boat(g,x,h+d,d/252,t,id,id%2);
    }
    function stop(g,t,u,f){
        const lift=s(.24,.74,u),wind=s(.58,.91,u);
        anchorage(g,t,u);
        masonry(g);
        lamp(g,203,231,.95,t);lamp(g,1394,231,.95,t+.4);
        const o=Movement.pose(f-1696,t,'quay'),k=.98;
        Object.assign(o.p,{turn:.043+.024*lift,look:.27+.56*lift,side:.83,
            wind:.66+.32*wind,smile:0,breath:.32+.13*cos(t*5.7),awe:.49*lift,
            tilt:o.p.tilt+.107,open:Harbour.blink(t,1.77)});
        const x=635+(667-o.x)*k/Movement.scale;
        put(g,x,787,-k,0,k);
        // Long shadows on the paving, each starting below its own heel.
        for(const leg of o.legs){
            const [px,py]=leg.ankle;
            const y=py+30;
            D(g,`M${px+43+y*.86} ${-.18*y}L${px-32+y*.86} ${-.18*y}L-650 150H-536Z`,'#411d413b');
        }
        Stride.body(g,0,0,1,o);g.restore();
        Mail.letter(g,t,1094-1221*u-260*sin(PI*u),329+58*sin(u*6)-475*lift+26*sin(t*4.86),.85-.37*u,.27+.21*sin(t*3));
        geraniums(g,t,4,914,1.29);geraniums(g,t,1619,936,1.53);
        glow(g,406,374,366,'#ffb44d53');Dusk.flecks(g,t,53);
    }
    function gaze(g,t,u){
        const see=s(.16,.29,u),up=s(.25,.68,u),cool=s(.49,.99,u);
        Dusk.sky(g,t+3,933,-68,238,.03+.63*cool);
        const o=Movement.pose(103+24*t,t+3.3,'quay');
        Object.assign(o.p,{turn:.067+.087*up,tilt:-.26-.177*up+.015*sin(t*3.4),
            look:.43+.55*see-.16*up,side:.89-.43*see+.19*up,open:Harbour.blink(t,.47),
            effort:.13*(1-up),breath:.27+.11*sin(5*t)+.18*see-.19*cool,
            smile:0,brow:.34+1.83*see-2.9*up,awe:.36+.54*see,wind:.69+.32*up,
            sweep:.2*sin(t*3.52)-.88*sin(PI*up)});
        PortraitCel(g,c=>{
            put(c,885-61*up,422+29*up+9*sin(t*4.6),-1,0,1);
            Stride.portrait(c,0,0,4.27+.45*u,o);c.restore();
            c.globalCompositeOperation='source-atop';
            B(c,0,0,1600,900,R(c,593,300,1428,684,'#ff904329','#bc525c4d','#54275179'));
            const x=1900-2210*s(.34,1,u);
            B(c,0,0,1600,900,R(c,x-85,435,x+187,568,'#21204a00','#281b587f','#1a20538b'));
            alpha(c,cool,()=>glow(c,659,332,334,'#ffd7af71'));
        });
        alpha(g,1-cool,()=>glow(g,306,538,585,'#ffb56280'));
        Dusk.flecks(g,4+t,65);
    }
    function beacon(g,t,x,y,k,night,flash){
        PortraitCel(g,c=>{
            Coast.island(c,t,x,y,k);
            c.globalCompositeOperation='source-atop';
            B(c,0,0,1600,900,R(c,x-230*k,y-254*k,x+300*k,y+53*k,'#ec933543','#76244b63','#191439bd'));
            alpha(c,.66*night,()=>B(c,0,0,1600,900,'#101844'));
        });
        put(g,x,y,k,.013*sin(t*1.4));
        const r=rnd('flying harbour');
        for(let i=0;i<95;i++){
            const a=r()*774-379,b=-47+29*sin(a*.013)+27*sin(a*.007+1.25)+45*noise(a*.007,5)-r()*31;
            alpha(g,night*s(.06,.9,1-r()*.84),()=>{
                E(g,a,b,3.8,4.6,'#ffd680');glow(g,a,b,17,'#ff932883');
            });
        }
        put(g,137,-332);
        E(g,0,0,14,12,'#ffc851');glow(g,0,0,72+56*flash,'#ffb23fc5');
        E(g,0,0,10+19*flash,8+6*flash,'#fff6b0');
        g.save();g.globalCompositeOperation='screen';
        alpha(g,flash,()=>{
            g.rotate(-.05+.049*sin(1.43*t));
            D(g,'M0 -7L2540 -248V286L0 7Z',R(g,0,0,2111,0,'#ffef9da1','#ffdf9453','#f3eb8600'));
            E(g,0,0,766,3,'#ffecb3da');glow(g,0,0,237,'#ffdb6c');
            Harbour.gold(g,0,0,76,1.24);
        });
        g.restore();g.restore();g.restore();
    }
    function shadow(g,t,u){
        const dark=s(.09,.97,u);
        Dusk.horizon(g,t,570,34,237,.53+.47*dark);
        Rooftops.skyline(g,t,u,true);
        // The projected shadow travels over the sea first, then the roofs.
        const x=1794-2330*s(.1,.94,u);
        B(g,0,0,1600,900,R(g,x,492,x+263,714,'#10122900','#14183789'));
        B(g,0,0,1600,900,R(g,0,551,0,853,'#21204a00','#1717395b'));
        beacon(g,t+3.32,1185-429*u,441-43*u+11*sin(t*1.3),.94-.148*u,dark,.31*s(.79,1,u));
        for(let i=0;i<6;i++)Navigation.gull(g,76+228*t+71*i,525-138*u+66*sin(i*8+1.3*t),.31+.041*i,t*4.9+i*7,.16*sin(i+t));
        Dusk.flecks(g,t,41);
    }
    // Seen over the other shoulder this time. The neckline stays with
    // the coat while the nape, the crown and each lock move in turn.
    function back(g,t,x,y,k,gleam){
        const air=sin(4.13*t)+.46*sin(7.14*t-.6),breath=2.3*sin(3.21*t)+.92*sin(4.53*t);
        const turn=.095*s(.15,.83,t)+.905*s(.69,2.24,t),chin=s(2.27,3.98,t);
        const dip=s(.41,1.05,t)-s(1.05,1.77,t),catchUp=s(.74,2.69,t);
        const gust=s(1.18,2.35,t)*(1-s(2.4,4.87,t));
        const pull=8*gust+3.3*air,lap=6*sin(3.38*t-1.42)+8*gust;
        put(g,x-9*k*(1-catchUp),y+breath*k,k,.044-.049*catchUp+.009*sin(t*2.7));
        const ink='#301c2c',fold='#924136',coat='#eca144',lit='#ffdd85';
        const shade=R(g,-52,94,27,269,'#ce7639','#963f36','#77343b');
        // Elbows stay down as the shoulder turns into the light.
        D(g,'M-137 246Q-144 296 -129 365Q-102 378 -91 356L-86 272Z',
            R(g,-138,279,-98,286,'#ffb466','#cf6745','#8c3539'),ink,1.88);
        L(g,'M-135 268Q-143 319 -128 355','#ffd783',2.76);
        D(g,'M99 235Q128 229 144 239Q155 296 135 360L111 371L97 315Z','#be5c43',ink,2.03);
        // Rolled sleeves. A low arc along the rear seam leaves room for
        // the raised side of the storm cape to lift off the shoulder.
        for(const side of [-1,1]){
            put(g,side*92,94+side*(4-6*catchUp)+breath*.38,side,.058*side+.042*air,1);
            const sleeve=`M-36 9Q-19 -18 13 -2C50 13 44 61 54 89Q65 111 53 131
                L58 156Q47 173 -7 181L-21 153Q-22 146 -16 140L-25 128Q-20 96 -29 75Z`;
            D(g,sleeve,R(g,-26,114,49,32,fold,'#db7c37',side<0?'#ffc24f':'#e89238'),ink,2);
            D(g,`M-3 -4Q-4 63 17 95L4 84Q6 114 42 122
                Q17 126 7 110Q8 124 31 130L-12 153L-17 118L-19 38Z`,fold);
            D(g,`M12 0C48 16 41 59 53 96Q43 89 39 65L40 78Q32 17 12 0`,
                side<0?lit:'#ffb645');
            D(g,'M-20 144Q20 137 52 117L58 125L59 145Q39 171 -14 180L-23 169Z',
                R(g,3,121,45,158,'#bb5735','#fda545','#da7235'),ink,1.73);
            L(g,'M-15 148Q27 139 53 123M55 142Q34 163 -9 174M19 11Q28 19 30 29',lit,1.58);
            L(g,'M32 126L48 120M32 89Q30 100 48 110M23 90Q14 78 13 45M11 132L31 129',fold,1.26);
            g.restore();
        }
        const body=`M-62 76Q-96 81 -104 114C-120 162 -88 191 -89 229Q-79 248 -91 268
            Q-97 279 -93 304L${-94-pull} 331Q-9 365 ${111+lap} 338Q119 312 103 285
            L102 270Q86 255 94 222Q111 194 108 147Q107 91 61 75Q-11 38 -62 76Z`;
        D(g,body,R(g,-85,91,67,263,'#ffc156','#ea8e38','#bd5b31','#a34838'),ink,2.3);
        D(g,`M-93 111Q-55 163 -67 224L-78 199Q-54 272 -29 279Q-41 258 -41 237
            Q-19 272 41 278L1 264Q38 254 62 250L70 210L75 225Q96 191 93 131
            L103 153Q107 192 87 240L100 269L99 280L109 322Q-15 341 -85 319Q-72 287 -81 273
            L-65 282Q-91 249 -91 216Z`,shade);
        D(g,`M-84 308Q-56 281 -4 295L-45 295Q14 319 85 301L62 325Q3 336 -89 321Z`,'#d67235');
        L(g,`M-80 236Q-80 261 -56 270M-85 283Q-72 282 -61 291M-91 325Q-16 351 107 332
            M-59 201Q-55 244 -38 257M-56 219L-54 227M61 207Q62 226 53 237`,ink,1.21);
        const flap=`M-93 92Q-61 55 -20 56Q61 51 98 99Q92 120 ${108+pull} ${150-lap}
             Q64 ${172-lap} 27 161Q-24 174 -83 155Q-102 154 -108 148Q-104 111 -93 92Z`;
        put(g,2,7);D(g,flap,'#592333b9');g.restore();
        D(g,flap,R(g,-79,83,98,165,'#ffc553','#ed9b3e','#d77734'),ink,1.8);
        D(g,`M-85 102Q-29 142 44 135Q83 130 90 107Q77 137 97 ${151-lap}
            Q85 152 70 152L79 148Q59 152 16 149L31 153Q-4 161 -45 144Z`,'#a04e37');
        L(g,`M-103 145Q-84 160 -27 159M-22 158Q22 159 56 154M65 154L${103+pull} ${148-lap}
            M-90 95Q-103 118 -100 132`,lit,1.12);
        L(g,`M-19 136Q-8 140 5 139M69 131L83 123M12 165Q17 182 16 202`,fold,1.26);
        // Bag strap bends over the near shoulder.
        D(g,'M-79 93Q-73 80 -62 79Q-34 124 64 207L120 252L101 273Q-30 156 -79 93Z',
            R(g,-64,96,113,237,'#4e2c32','#975038','#633535','#472636'),ink,2);
        L(g,'M-76 93Q-21 166 100 265M-63 85Q-11 149 108 245','#d59258',1.3);
        g.save();g.setLineDash([2.4,3.54]);
        L(g,'M-64 92Q-10 159 99 250M-62 104Q-13 166 100 261','#e2a56d',.87);
        g.restore();put(g,56,211,1,-.82);
        D(g,'M-14 -12H15Q19 -12 19 -8V9Q19 13 14 13H-13Q-18 13 -18 8V-7Q-18 -12 -14 -12M-12 -7V8H13V-7Z','#e7a24b',ink,1.25);
        L(g,'M-14 -10H15M15 -8V8','#fff8be',2);g.restore();
        put(g,122,268,1,.12+.018*air);
        D(g,'M-69 -20Q-67 -29 -52 -32H54Q72 -30 75 -13L81 69L-65 83Z','#6d3131',ink,2);
        D(g,'M-69 -20Q-62 -26 -51 -26H51Q69 -25 71 -16L75 18L-56 43Z','#914634',ink,1.88);
        L(g,'M-60 -20L49 -22Q63 -24 69 -13M-51 -16L-46 36L64 17','#d68750',1.55);
        B(g,-6,9,24,31,'#412437');B(g,-4,17,20,13,'#dd994b');B(g,-2,18,16,2,sunGold);g.restore();
        // The inside and outside of the collar share one rolled edge.
        // A tail of the red neckerchief occasionally clears the far shoulder.
        const lift=4*air+8*gleam,tilt=.156-.13*turn+.084*chin-.071*dip+.011*sin(3.43*t);
        const q=169+23*gust+9*sin(3*t),r=96-32*gust+18*sin(3.91*t-1.2);
        const ripple=7*sin(t*5-1.7)+11*gust;
        D(g,`M18 53C88 48 94 ${119-ripple} 142 ${r+11}
            Q${q-4} ${r-6} ${q+11} ${r+11}Q${q-3} ${r+13} ${q-12} ${r+22}
            Q136 ${r+41} 109 98L24 83Z`,'#992627',ink,1.36);
        D(g,`M18 53C88 53 94 ${79-ripple} 130 ${r-5}
            Q${q-5} ${r-20} ${q+9} ${r-8}
            Q${q-3} ${r-6} ${q-9} ${r+12}
            C139 ${r+8} 124 ${118-ripple} 84 97L24 83Z`,
            R(g,58,56,q,r,'#811f27','#e34120','#f06227'),ink,1.55);
        D(g,`M100 78Q119 ${99-ripple} ${q+5} ${r-9}
            Q135 ${r-1} 120 ${104-ripple}L131 ${94-ripple}Z`,'#ad2a24');
        L(g,`M105 87Q126 ${107-ripple} ${q-11} ${r+7}M${q-7} ${r-12}l9 1`,'#ffb255',1.25);
        D(g,`M-101 ${56+lift}Q-32 31 50 42Q97 48 108 ${51-lift}L77 102Q-3 116 -73 90Z`,'#793638',ink,1.56);
        D(g,`M-38 -10L33 -8Q23 50 51 76Q-9 94 -57 77Q-26 56 -38 -10Z`,'#c16446',ink,1.35);
        D(g,'M-34 25Q-23 66 40 77L31 19Z','#723536');
        D(g,'M-37 47Q-37 68 -49 76L-37 78L-31 56Z','#ffe192');
        D(g,`M-60 60Q-10 73 47 54L78 80L-51 93Z`,'#c83223',ink,1.1);
        L(g,'M-41 67Q-5 72 49 62','#ff7840',2.3);
        D(g,`M-101 ${56+lift}C-63 56 -44 82 -16 80C32 87 85 67 108 ${51-lift}
            Q94 80 ${95+pull*.35} 105C63 125 -3 133 -60 113Q-79 106 -86 97Q-77 78 -101 ${56+lift}Z`,
            R(g,-41,62,7,134,'#ffdc7d','#ffae48','#dc7138','#a34230'),ink,2);
        D(g,`M-94 ${61+lift}Q-61 88 -18 83Q33 92 101 ${59-lift}
            Q65 101 4 103L28 98Q-31 107 -61 90L-47 107Q-34 115 -15 118
            Q-63 115 -78 98Q-74 83 -94 ${61+lift}Z`,'#b15432');
        L(g,`M-96 ${57+lift}Q-66 59 -39 75M-32 78Q49 93 103 ${55-lift}
            M-75 100Q-58 112 -44 112M-29 115Q32 123 90 103`,'#ffda82',1.65);
        L(g,'M67 93Q81 84 94 70M-68 70L-53 77M18 108L42 105','#934526',1.26);
        put(g,-14+16*turn,54+5*dip,-.826,tilt,.826);g.translate(0,-87);
        const pulse=sin(2.42*t-.63);
        // The lid closes as the eye passes the silhouette.
        const p={open:1-s(1.04,1.19,t)+s(1.68,1.81,t),t:7+t*.72,wind:.46+.31*gust+.097*pulse,sweep:.31*sin(4.4*t)+.18*air-.62*gust};
        Vera.away(g,p,.037+.86*turn-.04*chin+.017*sin(2.3*t));
        g.restore();g.restore();
    }
    const sunGold='#ffebae';
    function lights(g,local,progress,f){
        const t=(f-2116)/24,u=(f-2116)/150;
        const open=s(.01,.78,u),answer=s(.37,.53,u)*(1-s(.53,.87,u));
        const strength=.48+.51*s(.01,.71,u),h=563+87*open;
        Dusk.horizon(g,1.86+t*.81,h,33-17*open,537,1,strength);
        const x=391+155*open-8*t,y=h-187+14*open+6*sin(1.61*t);
        const k=.64-.046*open;
        beacon(g,t+2*tau/2.35-79/24,x,y,k,1,answer);
        // The glimmer breaks up on the same waves in front of the island.
        const r=rnd('beam on sea');
        for(let i=0;i<498;i++){
            const v=r(),w=r()-.5;
            const a=x+k*137+w*(29+353*v)+12*sin(2*t+i);
            alpha(g,(1-abs(w))*(.21+.65*answer)*r(),()=>{
                dab(g,a,h+2+v*(897-h),4+r()*29,1+v*1.8,'#ffdc71',.04*sin(t+i));
            });
        }
        const drift=1.89-.68*open;
        put(g,1121-106*open,617+63*open,drift);g.translate(-1062,-553);
        PortraitCel(g,c=>{
            masonry(c);
            c.globalCompositeOperation='source-atop';
            B(c,-131,-91,1930,1070,R(c,0,4,0,825,'#1c21559b','#11133750','#100f2a85'));
        });
        lamp(g,1394,231,.95,t);
        g.restore();
        const px=1031+51*open,py=365+130*open,size=2.38-1.12*open;
        PortraitCel(g,c=>{
            back(c,t,px,py,size,answer);
            c.globalCompositeOperation='source-atop';
            B(c,0,0,1600,900,R(c,px-96*size,py-75*size,px+25*size,py+190*size,'#91eee22b','#3824563b','#1c195969'));
            alpha(c,.29+.57*answer,()=>glow(c,px-91*size,py-48*size,144*size,'#ffcd7aab'));
        });
        alpha(g,answer*.81,()=>glow(g,px-70*size,py-31*size,278,'#ffd57b51'));
        geraniums(g,t,1813-117*open,995-28*open,1.34);
        Dusk.flecks(g,t+3.1,75);
    }
    return {roofs,stop,gaze,shadow,lights,anchorage,beacon,lamp,masonry};
})();
