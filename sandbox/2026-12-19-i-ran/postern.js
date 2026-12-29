// A brass porthole on the landward side of the light. The outside
// and inside drawings share the aperture, rivets and open sash.
const Postern=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const dark='#281b2b',cream='#ffdf95',black='#171933';
    function metal(g,x,y,w,h){
        return R(g,x,y,x+w,y+h,'#35505a','#965332','#feb654','#ffc978','#a45736','#4a3339','#9c6236','#ffce71','#7b4739');
    }
    function edge(g,x,y,w,col,line=2){
        g.beginPath();g.arc(x,y,w,0,tau);g.lineWidth=line;g.strokeStyle=col;g.stroke();
    }
    function bolt(c,x,y,k=1){
        put(c,x,y,k);
        E(c,1,3,11,11,dark);E(c,0,0,10,10,metal(c,-8,-7,14,16));
        E(c,-.7,-.5,7.8,7.8,'#975032');
        L(c,'M-6 4L5 -5',dark,2.4);L(c,'M-6 5L3 -2','#febe62',1.31);
        L(c,'M-9 -2Q-8 -9 -2 -9',cream,2.1);
        c.restore();
    }
    function wood(c,r,x,y,w,h,vertical=false,deep=false){
        put(c,x,y);
        if(vertical){c.transform(0,1,1,0,0,0);[w,h]=[h,w]}
        B(c,0,0,w,h,deep?R(c,0,0,0,h,'#69322e','#382033','#291b2e','#5a2a27'):
            R(c,0,0,0,h,'#efa355','#994330','#80322b','#59232c','#491e27'));
        const u=r()*w;
        c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
        for(let i=0;i<.037*w*h;i++){
            const a=r()*w,b=r()*h,theta=sin(.028*(a-u))*sin(b/h*PI);
            const d=b+theta*min(12,h*.21)*Math.exp(-abs(a-u)/76);
            dab(c,a,d,1+r()**4*54,.25+r()**3*1.41,i%3?'#1f11282c':'#ffc2772b',theta*.073);
        }
        E(c,u,h*.5,h*.48,h*.12,'#32162663',.07);
        L(c,`M${u-h} ${h*.43}q${h*1.1} ${-h*.27} ${h*1.84} 0`,'#f2a85640',1.27);
        c.restore();
        L(c,`M0 .6H${w}V${h}H0Z`,dark,2.81);
        L(c,`M1 3H${w-1}`,deep?'#d8814e78':'#fcb46b',1.8);
        c.restore();
    }
    // A fan of letters at the back of a wooden cell. Flight drawings
    // are separate, so the stack is never dragged along with a bird.
    function stack(c,r,x,y,k,count){
        put(c,x,y,k);
        for(let i=0;i<count;i++){
            const a=r()*22,b=-i*8;
            put(c,a,b,.89+r()*.13,(r()-.5)*.043);
            D(c,'M-81 0L-75 -14L71 -19L81 -10L83 -2L79 4L-78 7Z',
                R(c,-77,-2,81,1,'#97533f','#ffd088','#f1b86d','#bd7950'),dark,1.52);
            D(c,'M-77 -5L-71 -15L68 -18L79 -9Z','#ffe0a2');
            L(c,'M-78 0L37 -3M39 -3L69 -5M-59 3L-23 2','#884b3a',.81);
            if(i%3===0)for(let j=0;j<13;j++)
                dab(c,-71+11.8*j,1-j*.37,3.8,2,j%2?'#be412c':'#436074',-.63);
            c.restore();
        }
        c.restore();
    }
    function boxes(c,cols,rows,seed){
        const r=rnd(seed);
        B(c,-22,-11,cols*243+37,rows*174+34,'#1b1425');
        for(let j=0;j<rows;j++){
            for(let i=0;i<cols;i++){
                put(c,i*243,j*174);
                const x=17+(cols/2-i)*6,y=17+(rows/2-j)*6;
                B(c,x,y,205,136,R(c,0,12,0,174,'#180f22','#4b2126','#af5331'));
                D(c,`M0 0L${x} ${y}v129L0 157Z`,'#78382b');
                D(c,`M229 0L${x+205} ${y}v129L229 157Z`,'#381a25');
                D(c,`M0 158L${x} ${y+125}h205L226 158Z`,'#d6783b');
                if(r()>.26){
                    stack(c,r,98,141,.92+.23*r(),2+Math.floor(r()*8));
                }else{
                    for(let n=0;n<10;n++){
                        put(c,35+15*n,140,1,r()*.31);
                        const high=73+58*r();
                        B(c,0,-high,12,high,R(c,0,0,12,0,'#81402a',n%4?'#efb86c':'#709596','#ac6247'));
                        L(c,'M0 -20H13M0 -25H14',dark,2);c.restore();
                    }
                }
                B(c,0,0,232,153,R(c,0,0,0,157,'#1e101eab','#4719252d','#ffae420c'));
                c.restore();
            }
            wood(c,r,-16,151+174*j,cols*243+22,26,false);
        }
        for(let i=0;i<=cols;i++)wood(c,r,-16+243*i,-8,18,174*rows+21,true);
        for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
            put(c,115+243*i,165+j*174);
            B(c,-43,-11,87,22,dark);B(c,-41,-10,83,18,metal(c,-45,-6,82,13));
            B(c,-31,-8,62,15,dark);B(c,-29,-6,58,12,'#e9ad67');
            for(let a=-21;a<17;a+=4)dab(c,a,r()*3-1,r()*4,.8,'#89392c',r()*1.7-1);
            bolt(c,-36,0,.39);bolt(c,36,0,.39);c.restore();
        }
        for(const y of [-27,rows*174+9])wood(c,r,-31,y,cols*243+47,25);
    }
    function rim(c){
        const r=rnd(14);
        for(const [w,col,d] of [[315,dark,81],[319,metal(c,-290,-300,549,671),63],[343,dark,6],
            [339,cream,2],[332,'#61272b',3],[291,dark,13],[294,'#e78a48',5],[303,'#763729',3]]){
            edge(c,0,0,w,col,d);
        }
        for(let i=0;i<5341;i++){
            const a=r()*tau,d=288+r()*60,x=d*cos(a),y=d*sin(a);
            dab(c,x,y,.81+r()**3*7,.4+r()**2*1.6,
                fbm(.023*x,.024*y)>.23?'#258a805e':i%3?'#37142838':'#ffce7541',a+1.4);
        }
        for(let j=0;j<24;j++){
            const a=(j+.5)*tau/24;
            bolt(c,317*cos(a),317*sin(a),1.08);
        }
        for(const dir of [-1,1]){
            put(c,350*dir,0,dir,0,1);
            for(const y of [-111,111]){
                D(c,`M-50 ${y}l22 -24l81 4v45l-76 6Z`,metal(c,1,y-22,3,47),dark,3);
                B(c,21,y-38,29,76,dark);B(c,24,y-36,23,71,metal(c,23,y,24,0));
                bolt(c,-20,y);
            }
            c.restore();
        }
        scumble(c,1.57,1.24);
    }
    function porthole(g,openSide=1){
        plate('salted rim',-418,-373,836,746,1.63,rim).draw(g);
        put(g,openSide*486,0,openSide*.356,-openSide*.017,1.018);
        E(g,0,0,324,322,R(g,-228,-291,267,247,'#6fedff7d','#142a475b','#5fadba95','#162f47ea'));
        g.save();g.beginPath();g.arc(0,0,307,0,tau);g.clip();
        for(let j=0;j<53;j++){
            dab(g,324*sin(21*j),321*sin(33*j),33+165*cos(j)**4,1+6*sin(9*j)**4,'#fffae436',-1.11);
        }
        D(g,'M-295 -122L-70 -363H-4L-262 314H-372Z M-215 354L58 -407H105L-112 346Z','#fff8c039');
        g.restore();edge(g,0,0,326,black,64);
        edge(g,0,0,321,metal(g,-210,-267,517,577),44);edge(g,0,0,305,cream,4);
        g.restore();
    }
    function stone(c){
        const r=rnd('mortar');
        const shell='M-529 -1184Q-531 -177 -722 838L1299 885L1291 -1180Z';
        c.save();c.clip(D(c,shell,black,black,9));
        B(c,-790,-1270,2160,2120,'#392c42');
        for(let j=-13;j<10;j++){
            const y=j*94-32;
            for(let i=-5;i<8;i++){
                const x=186*i+(j%2?93:0),b=y+.000083*x*x;
                const band=j< -3||j>2;
                const col=(band?['#843948','#92383c','#a5483e','#783743']:['#85849d','#a1949c','#9e8d92','#8f8599'])[Math.floor(r()*4)];
                put(c,x,b,1,x*.00016);
                D(c,'M1 12L9 3L172 1L183 7L185 82L177 92L8 92L1 83Z',col);
                L(c,'M4 13L12 5H177M7 25L8 14','#ffe19855',2.8);
                L(c,'M4 83L9 90L177 89','#1e224572',4);
                for(let z=0;z<187;z++){
                    const a=r()*184,b=r()*94;
                    dab(c,a,b,1+21*r()**5,.5+4*r()**4,z%3?'#2a19342c':'#fde5b632',r()-.65);
                }
                c.restore();
            }
        }
        B(c,-790,-1256,2120,2166,R(c,-613,-260,888,100,'#122453de','#36205180','#9f4f4724','#1d1b3c70','#151330df'));
        for(let j=0;j<875;j++){
            const a=r()*1910-721,b=r()*1780-1090;
            dab(c,a,b,2+r()**3*107,1+r()*5,j%3?'#170f3629':'#ffac5631',1.58+.08*r());
        }
        c.restore();
        L(c,'M-538 -717Q-584 -44 -676 629','#8ecece',4.1);
        for(const x of [-482,737]){
            put(c,x,-722,1,x<0?.094:-.033);
            B(c,-31,0,62,1467,black);B(c,-26,0,52,1467,R(c,-27,0,29,0,'#367180','#17324d','#111d3a','#4d545c'));
            for(let j=0;j<6;j++){
                B(c,-39,117+243*j,78,44,black);
                B(c,-35,122+243*j,70,33,metal(c,-36,0,74,0));
                bolt(c,0,138+243*j,.79);
            }
            c.restore();
        }
        for(let i=0;i<2;i++){
            const y=-538+83*i;
            L(c,`M-1366 ${y+133}Q-952 ${y+476} -499 ${y}`,black,7-3*i);
        }
        for(let x=-543;x<951;x+=64){
            Heights.bush(c,r,x,-613+67*cos(.009*x),121,92,true);
            Heights.vine(c,r,x,-603,100+r()*(abs(x)>341?584:163));
        }
        for(let x=-682;x<933;x+=43){
            const y=521+65*sin(.008*x);
            Heights.bush(c,r,x,y,115,113,true);Heights.vine(c,r,x,y,80+r()*341);
        }
        scumble(c,2,1.35);
    }
    function flight(t){
        const u=t*24/79,drift=s(-.27,1.44,u);
        const x=1461-701*drift,y=227+304*drift,k=.877;
        const enter=s(.38,1.08,u),chase=s(.015,.87,u);
        const a=mix(164+817*chase,x,enter)+54*sin(t*4.76)*(1-enter);
        const b=mix(613-289*chase,y-14,enter)+sin(4.5*t)*91*(1-.83*enter);
        return {x,y,k,a,b,enter};
    }
    function approach(g,t,u){
        const {x,y,k,a,b,enter}=flight(t);
        Dusk.sky(g,67+t,1078+288*u,114*u,621,1,1,243*u);
        Current.bank(g,-16-153*u,639+201*u,.91);
        put(g,x,y,k);g.scale(.93,1);
        plate('striped wall',-1366,-1017,2591,1996,.98,stone).draw(g);
        g.save();g.beginPath();g.arc(0,0,306,0,tau);g.clip();
        B(g,-346,-325,682,655,'#652d27');
        put(g,-489+84*u,-417-79*u,.62);
        plate('locked pigeonholes',-47,-45,1807,1364,1.11,c=>{boxes(c,7,7,701);scumble(c,1.32,1.3)}).draw(g);g.restore();
        B(g,-308,-310,655,654,R(g,-280,0,292,52,'#421a30ad','#ffd55789','#ff9d3788','#420e20b1'));
        glow(g,-99,91,397,'#ffdf78ca');
        g.restore();porthole(g);
        glow(g,0,0,556,'#ffac4358');
        g.restore();
        Orchard.petals(g,t+8,15,68,.71);
        const size=.98+.29*sin(PI*u)-.67*enter;
        Current.trails(g,t+5,a,b,.45+.25*(1-u),43);
        Reply.letter(g,t+17.71,a,b,size,-.19+.23*cos(4.24*t),1,1);
        alpha(g,enter,()=>glow(g,a,b,215,'#ffb6485a'));
        Dusk.flecks(g,t+5,96);
    }
    function wick(c){
        // Cobalt oil well and a fluted brass collar.
        const blue=R(c,-90,0,85,0,'#213044','#2c6680','#549f9a','#275069','#17223b','#14172e','#547787');
        const gold=metal(c,-67,-28,152,5);
        D(c,'M-49 -38Q-61 -82 -95 -111Q-118 -164 -43 -180H43Q116 -169 96 -112Q71 -70 51 -40Z',blue,dark,3.8);
        for(let i=-5;i<=5;i++){
            const a=i/5;
            L(c,`M${57*a} -168Q${154*a} -146 ${66*a} -77`,'#0e1e32b5',6);
            L(c,`M${58*a+4} -162Q${138*a+4} -152 ${64*a+2} -82`,'#ffd57f89',2.2);
        }
        D(c,'M-82 0L-84 -12L-70 -19L-64 -25L-49 -28L-44 -49H48L51 -28L72 -22L84 -13V1Z',gold,dark,4);
        L(c,'M-79 -12H81M-51 -28H51',dark,2.4);
        D(c,'M-66 -172L-61 -193L-49 -204L-50 -222H50V-203L63 -193L68 -172Q2 -162 -66 -172Z',gold,dark,4);
        for(let x=-55;x<56;x+=10)E(c,x,-185,2.9,6,dark);
        L(c,'M-61 -194Q0 -186 63 -194M-46 -218H46',cream,2);
        const chimney='M-47 -216C-92 -238 -98 -282 -61 -335Q-41 -370 -55 -472Q-19 -484 56 -472Q38 -372 68 -333Q101 -264 49 -216Z';
        D(c,chimney,R(c,-79,-267,84,-292,'#ffe0917a','#ffbd470b','#f4e9a629','#fffec18b'),dark,3);
        L(c,'M-49 -217C-89 -241 -83 -285 -53 -324M-39 -361Q-33 -415 -42 -463M-50 -474Q-9 -462 54 -473M61 -316Q89 -276 59 -239','#ffe9b7',4);
        L(c,'M-58 -245Q-86 -285 -53 -304M-30 -417L-35 -445M53 -329Q44 -347 41 -364',cream,2);
        B(c,-11,-234,22,18,dark);B(c,-18,-229,36,9,gold);scumble(c,1.58,1.21);
    }
    function lamp(g,x,y,k,t,wind=0){
        put(g,x,y,k);
        plate('whale oil',-117,-496,234,517,1.54,wick).draw(g);
        const a=5*sin(7*t)+2*sin(t*16)+36*wind,b=-332+7*sin(11*t)+12*wind;
        D(g,`M0 -231C-48 -236 3 -314 ${a} ${b}Q${a-2} -313 ${a+15} -291Q39 -243 0 -231Z`,
            R(g,0,-316,0,-230,'#f66025','#ffe945','#ff8a2c'));
        D(g,`M0 -233Q-18 -241 ${a*.51} -300Q26 -244 0 -233Z`,'#fffee2');
        glow(g,a*.64,-273,315,'#ff99276b');glow(g,a*.31,-262,115,'#ffd455ba');
        glow(g,0,-249,43,'#fff78b');g.restore();
    }
    function motes(g,t,intensity=1){
        const r=rnd('fibre in the air');
        for(let j=0;j<133;j++){
            const start=r()*2410,level=r()*960,w=.48+2.17*r()**4;
            const x=(start+(52+113*r())*t+89*sin(2*t+j))%2160-233;
            const y=level+37*sin(2.48*t+j)-73*cos(t*1.1-j);
            alpha(g,.32+.64*sin(3*t+j)**2,()=>{
                E(g,x,y,w*1.28,w,j%4?'#ffe395cc':'#ffe6c8',j+t);
                if(j%17===2)glow(g,x,y,17*w,'#fed95261');
                if(j%13===1)Harbour.gold(g,x,y,w*4*intensity);
            });
        }
    }
    function wall(c){
        const r=rnd('stained walnut');
        for(let i=-1;i<12;i++)wood(c,r,i*122,-535,122,1173,true,true);
        for(let i=-1;i<12;i++){
            const x=i*122;
            B(c,x+3,-492,117,1057,R(c,x,0,x+116,0,'#141530a9','#00556664','#347b7957','#1b203088'));
            for(let j=0;j<136;j++){
                const v=x+3+112*r(),b=r()*936-425;
                dab(c,v,b,2+r()*22,r()**3*3,i%2?'#203e6147':'#117e7b33',1.5);
            }
        }
        for(const x of [-46,1139])wood(c,r,x,-497,59,1012,true);
        B(c,0,-520,1198,1051,R(c,-52,-182,1144,369,'#14223d9c','#66302339','#ff8d373c','#ffbe5145'));
        for(let i=0;i<38;i++){
            const a=(i-.5)*tau/38;
            put(c,415+394*cos(a),394*sin(a),1,a);
            D(c,'M-62 -29L58 -36L64 32L-55 27Z',R(c,-23,-43,27,42,i%2?'#e98a3b':'#cc6a33','#67252b','#341934'),dark,3);
            L(c,'M48 -33L54 29L15 25','#ffb555',2);c.restore();
        }
        scumble(c,1.88,1.46);
    }
    function inside(g,t,u){
        const pan=1049*s(.03,1.17,u),drop=107*s(.38,1.31,u);
        const x=871-pan,y=473-drop;
        B(g,0,0,1600,900,'#301729');
        put(g,x-415,y);
        plate('pine panelling',-112,-539,1511,1178,1.22,wall).draw(g);
        put(g,-1666,-515,.95);
        plate('locked pigeonholes',-47,-45,1807,1364,1.11,c=>{boxes(c,7,7,701);scumble(c,1.32,1.3)}).draw(g);g.restore();
        put(g,1211,-493,.86);
        plate('right pigeonholes',-47,-45,1807,1364,1.24,c=>{boxes(c,7,7,256);scumble(c,1.47,1.41)}).draw(g);g.restore();
        g.restore();
        // Clip the outside view in the plane of the masonry. Follow the
        // far clouds only a small fraction of the window's screen travel.
        g.save();g.beginPath();g.arc(x,y,314,0,tau);g.clip();
        Dusk.sky(g,70+t,1064,57+.054*pan,345,1,1);
        Current.bank(g,629-.09*pan,687,.78);
        Current.bank(g,1324-.12*pan,744,.64,-1);g.restore();
        put(g,x,y);porthole(g,-1);g.restore();
        glow(g,x,y,375,'#42d2f533');
        put(g,-1.23*pan,871-drop*1.13);
        plate('polished counter',-221,-241,3295,625,.87,c=>{
            const r=rnd(185);
            for(let j=0;j<4;j++)wood(c,r,-201,-33+94*j,3254,94);
            for(let i=0;i<5;i++)stack(c,r,1100+243*i,-15,1.27,4+Math.floor(8*r()));
            stack(c,r,507,-5,1.53,8);
            stack(c,r,716,40,1.91,5);scumble(c,1.74,1.45);
        }).draw(g);
        lamp(g,306,-31,1.14,t,s(.37,1.49,t)-s(1.54,2.47,t));
        lamp(g,2608,8,1.26,t+.58,s(1.92,2.77,t));g.restore();
        glow(g,2191-pan,537,738,'#ffa1396a');
        const surge=s(-.013,.64,u);
        const a=869+114*sin(5.3*t)*sin(u*PI)+313*s(.34,1.12,u),b=461-119*surge-72*sin(t*3.1)+85*s(.8,1.06,u);
        Reply.letter(g,t+21,a,b,.354+1.23*surge,-.18*cos(t*4.4)+.27*s(.61,1,u),1,1);
        motes(g,t+7);
    }
    return {approach,inside,metal,edge,bolt,wood,stack,boxes,porthole,flight,lamp,motes,stone};
})();
