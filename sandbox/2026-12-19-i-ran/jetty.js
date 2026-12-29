// Looking along the timber pier. All transverse joins, bolts, posts,
// lamp centres and loops of rope use the same vanishing point.
const Jetty=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const dark='#15172e',oxide='#844035',brass='#ed9940',rim='#ffe597';
    // Tangential grain around the knots, and salt in the splits.
    function board(c,x,y,w,h,seed){
        const r=rnd('pine/'+seed);
        put(c,x,y,w/1600,0,h/160);
        const mid=['#614050','#5a485b','#694843','#493e53','#48455a'][seed%5];
        B(c,0,0,1600,160,R(c,0,0,0,160,'#35253b',mid,'#443451','#30263a'));
        const kx=150+1231*r(),ky=51+56*r();
        for(let i=0;i<101;i++){
            const l=r()*1730-176,b=r()*151+4,w=41+514*r()**3,v=r()*2.9;
            const knot=q=>17*(ky<b?1:-1)*Math.exp(-((q-kx)**2/13317+(b-ky)**2/741));
            let d='';
            for(let j=0;j<=13;j++){
                const px=l+w*j/13;
                d+=(j?'L':'M')+px+' '+(b+knot(px)+7*noise(px*.0046,i*.16)+1.8*noise(px*.03,i));
            }
            L(c,d,i%3?'#1d1b346e':'#ffb8774b',.51+v);
        }
        for(let j=0;j<5;j++){
            E(c,kx,ky,63-13*j,16-3*j,j%2?'#805861':'#291e31',-.035);
            dab(c,kx,ky+15-j*3,45-9*j,.81,'#e1ac8273',-.045);
        }
        for(let j=0;j<440;j++){
            const a=r()*1600,b=r()*160;
            dab(c,a,b,1+r()**4*23,.42+r()**3*2,j%2?'#fadfa74b':'#120f306b',.18*r()-.09);
        }
        D(c,'M0 156L632 155L669 152L751 156L1502 155L1549 149L1600 150V166H0Z','#10142b');
        L(c,'M0 4L416 2L447 5L524 2H1434L1518 5L1600 4','#c08d71',2.45);
        L(c,'M0 9L236 7M460 8L779 5M1326 151L1517 150','#eab5808e',1.8);
        for(let j=0;j<4;j++){
            const x=j<2?64+29*j:1510+29*(j-2),y=66+31*(j%2);
            E(c,x,y+3,10,9,'#17192e');E(c,x,y,8,7,'#736375');E(c,x-1,y-2,7,5,'#433f55');
            L(c,`M${x-6} ${y-1}l3 -4l5 -1`,'#f3bf83',1.91);
        }
        c.restore();
    }
    function rope(c,x,y,k,tilt){
        put(c,x,y,k,tilt);
        const d='M-11 0Q91 58 211 23Q306 -10 385 24';
        L(c,d,dark,31);L(c,d,'#68453b',27);L(c,d,'#bb7846',19);
        for(let j=0;j<33;j++){
            const q=j/32,b=q<.55?q/.55:(q-.55)/.45;
            const x=q<.55?-11+204*b+18*b*b:211+190*b-16*b*b;
            const y=q<.55?116*b-93*b*b:23-66*b+67*b*b;
            const a=q<.55?.47-.74*b:-.33+.68*b;
            put(c,x,y,1,a);
            D(c,'M-8 -13Q7 -19 11 6Q10 19 2 14Q-2 0 -12 -3Z','#af7345','#39283a',1.4);
            D(c,'M-8 -12Q6 -16 8 -1Q-1 -8 -9 -6Z','#e7b065');
            L(c,'M-7 -11Q2 -9 5 -4M-5 0Q3 5 4 11','#ffdc91',1.17);
            L(c,'M5 11Q10 3 2 -7','#71433b',1.22);
            if(j%4===0)L(c,'M-1 -7Q-12 -20 -6 -21M4 13Q-5 19 -3 25','#d2995d',.94);
            c.restore();
        }
        c.restore();
    }
    function boards(g){
        plate('wet landing',-10,-9,1620,919,1.23,c=>{
            B(c,-10,-10,1620,920,'#121531');
            put(c,715,471,1.23,-.098,1.19);c.translate(-758,-420);
            for(let i=0;i<6;i++)board(c,-84,-118+i*198,1750,198,i);
            const r=rnd('stones and salt');
            for(let j=0;j<521;j++){
                const x=r()*1560,y=727+41*sin(x*.02)+167*r();
                const w=2+r()**4*18;
                E(c,x,y,w,w*.69,j%2?'#1f2039':'#443d50',-.23);
                dab(c,x,y-w*.39,w*.72,1.24,j%3?'#ede7a37a':'#cd6e38',-.24);
            }
            c.restore();
            B(c,0,0,1600,900,R(c,151,710,1542,196,'#0e133597','#20285036','#22244983'));
            scumble(c,1.47,.72);
        }).draw(g);
    }
    function hawser(g){
        plate('wharf ropes',-5,-8,1611,916,1.2,c=>{
            for(const [x,y,k,a] of [[-208,-163,2.38,.83],[-71,-232,2.42,.81],[1126,1083,2.6,-.84]]){
                put(c,x-4,y+29,k,a);L(c,'M-11 0Q91 58 211 23Q306 -10 385 24','#110f2397',40);
                c.restore();rope(c,x,y,k,a);
            }
            // The line comes back on itself in the shallow water.
            const path='M357 551C422 802 665 659 511 454';
            L(c,path,'#0a142ea3',91);
            const bend=u=>{
                const v=1-u;
                return [357*v**3+1266*u*v*v+1995*u*u*v+511*u**3,
                    551*v**3+2406*u*v*v+1977*u*u*v+454*u**3];
            };
            for(let j=0;j<=26;j++){
                const [x,y]=bend(j/26),[a,b]=bend(j/26+.002);
                put(c,x,y,1,Math.atan2(b-y,a-x));
                D(c,'M-23 -29Q11 -52 23 23Q-1 48 -22 22Z','#aa693e','#392336',4);
                D(c,'M-19 -28Q3 -44 14 2Q-4 -21 -16 -12Z','#f0b765');
                L(c,'M-14 -25Q-4 -29 6 -11M0 5L12 21','#ffd791',3);
                L(c,'M14 8Q5 -8 -4 -9','#723d2c',2);
                c.restore();
            }
            c.globalCompositeOperation='source-atop';B(c,0,0,1600,900,'#19163e7a');
            scumble(c,1.33,.75);
        }).draw(g);
    }
    const pool='M148 593C155 567 453 555 407 517Q386 503 253 510Q184 488 326 469L515 450Q584 439 527 426L348 422Q207 395 584 361C750 343 751 325 706 319Q692 315 569 320C459 311 642 275 985 263Q1208 228 1214 269Q1222 290 1088 305C1008 329 1175 309 1225 316Q1294 333 1190 357L1085 385C1027 415 1327 354 1381 386Q1442 410 1367 434C1265 459 1256 486 1362 478Q1479 475 1449 503C1405 555 1087 537 1152 578Q1266 599 1104 632L827 674L665 675C601 650 890 604 631 621C391 641 219 645 148 593Z';
    function fall(n){
        const v=clamp(n/20),r=max(0,(n-20)/24);
        return {x:641+137*v+110*sin(tau*v)*sin(2.62*v)+23*r,y:48+461*v+21*sin(PI*v)+4*r,
            spin:-.96+4.1*v+.087*r,turn:.69+.28*cos(tau*v-.42),age:r};
    }
    function petal(g,t,u,f){
        const n=f-2740,{x,y,spin,turn,age}=fall(n),warm=s(19,38,n);
        boards(g);
        // The lowest seams stay visible through the shallow edges.
        g.save();g.clip(D(g,pool,'#18356565','#111a37b0',6));
        Shoal.ripple(g,t,c=>{
            put(c,0,943,1,0,-1);
            Dusk.sky(c,22+t,956,13,181,1,.97);c.restore();
            glow(c,883,449,91+202*warm,'#ffb738ad');
        },.69,5);
        for(let j=0;j<4;j++){
            const py=241+j*233;
            L(g,`M-8 ${py+78}L1611 ${py-79}`,'#0e18413b',8);
            L(g,`M-8 ${py+81}L1611 ${py-76}`,'#9ccde54a',1.8);
        }
        B(g,21,0,1579,900,R(g,0,472,0,727,'#41276300','#33487375'));
        Shoal.glitter(g,t,841,471,314,163,'#faac36',142,13);
        Tide.ring(g,t-20/24,778,509,503,.369);
        Tide.ring(g,t-25/24,778,509,359,.35);
        alpha(g,.42,()=>{
            put(g,x,1015-y,4.14,-spin,-turn*3.46);Reply.petal(g,1,0,0);g.restore();
        });
        g.restore();
        L(g,pool,'#8dc1cd86',1.64);
        for(const [a,b,k] of [[441,648,1],[284,535,.46],[1137,312,.81],[1158,571,.62],[384,457,.38],
            [881,248,.75],[1373,458,.61],[849,686,.6],[1160,613,.51]]){
            put(g,a,b,k,-.104,.47*k);
            D(g,'M-94 2Q-72 -7 -21 -8L13 -12Q68 -21 92 -7Q109 2 46 7L-46 12Q-113 12 -94 2','#29466b','#171836',2.9);
            L(g,'M-80 9L5 6M33 -13L81 -10','#efcd9e',1.74);g.restore();
        }
        L(g,'M151 591Q169 566 375 543M794 274L973 265M304 636L461 631M1150 573Q1164 560 1266 549','#ffe1a3',2.7);
        const seed=rnd('rain');
        for(let i=0;i<104;i++){
            const a=seed()*1510,b=330+321*seed(),w=.61+seed()**5*17;
            if(a>266&&a<1381&&b>367&&b<620)continue;
            E(g,a,b,w,w*.43,'#161636',-.12);
            E(g,a-1,b-2,w*.78,w*.32,'#315069',-.13);
            dab(g,a-w*.22,b-w*.25,w*.6,1.13,'#fffed3bf',-.13);
        }
        hawser(g);
        if(n>=20){
            E(g,x-51,y+6,74,16,'#071f4b75');
            glow(g,x-41,y,42+199*warm,'#ffbd4261');
        }
        put(g,x,y,4.12,spin,turn*(3.92-2.27*s(17,20,n)));
        Reply.petal(g,1,0,1);g.restore();
        alpha(g,warm,()=>{
            glow(g,1234,376,716,'#ff983253');glow(g,717,503,103,'#ffbe506f');
            Harbour.gold(g,759,505,21*warm);
        });
    }



    const lights=[0,10,20,30,40,50,59,70,79,89];
    const scaleAt=index=>1/(1+index*.589);
    function post(i,dir){
        const k=scaleAt(i);
        return {k,x:800+dir*657*k,y:352*k};
    }
    function wet(c){
        // Paint a wide blank for each plank and cut it to the two
        // receding edges. The depth of a plank halves twice as fast as its width.
        const r=rnd('jetty salt');
        for(let j=110;j>=-5;j--){
            const near=scaleAt(j/11),far=scaleAt((j+1)/11),h=352*(near-far);
            const y=352*far,w=726*near,z=726*far;
            c.save();c.clip(D(c,`M${800-w} ${y+h+1}L${800-z} ${y-1}H${800+z}L${800+w} ${y+h+1}Z`,dark));
            board(c,800-w,y,w*2,h+1.6,j+5);
            for(let i=0;i<97;i++){
                const x=800+(r()-.5)*w*2,f=1-abs(x-800)/w;
                const ink=f>.35&&f<.85?'#91f7df47':'#ffa26167';
                dab(c,x,y+r()*h,(1+r()**3*68)*near,.41+1.8*r()*near,i%3?ink:'#d9b8cb46',0);
            }
            c.restore();
        }
        // Cut the planks into the outer beam with a raised weather strip.
        for(let d of [-1,1]){
            put(c,800,0,d,0,1);
            D(c,'M141 66L1162 551L1134 553L137 66Z','#191831');
            D(c,'M130 67L1091 561L1133 551L138 67Z','#905858',dark,2);
            L(c,'M133 68L1096 559','#f5a46f',2);
            L(c,'M126 68L1038 555','#262035',3.3);
            L(c,'M134 70L1074 554','#482e40',2);
            c.restore();
        }
        c.globalCompositeOperation='source-atop';
        B(c,0,0,1600,561,R(c,0,82,0,449,'#1c3465a1','#28254966','#12122c61'));
        scumble(c,1.3,.77);
    }
    function timber(c){
        const r=rnd('soaked cedar');
        E(c,0,4,91,16,'#080e219f');E(c,0,3,68,11,dark);
        const wood='M-48 -316Q-9 -329 49 -316L45 -14Q45 18 -44 0Z';
        c.save();c.clip(D(c,wood,R(c,-46,0,48,0,'#2c2338','#44354a','#845041','#523641','#221a33'),dark,3));
        for(let j=0;j<93;j++){
            const x=r()*99-49,y=-329+316*r();
            L(c,`M${x} ${y}q${r()*6-3} 25 ${r()*7-3} ${r()*93+48}`,j%3?'#1f1b3399':'#ffb45c5e',.55+1.47*r());
        }
        for(let j=0;j<355;j++)dab(c,89*r()-46,r()*313-320,.6+r()**4*9,.27+r()*1.5,j%3?'#28203466':'#f2c48765',1.45);
        c.restore();
        // Galvanised bands and hand laid turns of hemp.
        for(let i of [-301,-68]){
            put(c,0,i);
            D(c,'M-49 -9Q8 -1 50 -11L49 10Q-9 22 -49 10Z',R(c,-51,0,50,0,'#17192e','#586478','#35324a','#211c34'),dark,3);
            L(c,'M-41 -7Q-8 -3 39 -8','#dd9863',2.2);
            for(let x of [-36,2,38]){
                E(c,x,4-x*x*.003,4,4,dark);E(c,x-1,2-x*x*.003,2.1,1.31,rim);
            }
            c.restore();
        }
        for(let j=0;j<4;j++){
            put(c,0,-254+14*j,1,.092*sin(j*2.7));
            const strand='M-51 -6Q-3 15 50 0';
            L(c,strand,dark,19);L(c,strand,'#8e5c48',14);L(c,strand,'#c39263',7);
            for(let u=-47;u<50;u+=10){
                const y=7+.047*u-u*u*.0037;
                L(c,`M${u-3} ${y-7}l6 13`,'#512f35',2.9);
                L(c,`M${u} ${y-7}l4 7`,'#ffd989',1.54);
            }
            c.restore();
        }
        E(c,0,-317,49,10,dark);E(c,1,-318,46,8,'#92543e');
        E(c,0,-319,39,6,'#492d3b');
        // A cast iron foot and stem rise out of the flat cap.
        D(c,'M-36 -318V-329Q-14 -335 -11 -370L-9 -408L9 -407L11 -371Q11 -335 36 -330L35 -318Q-9 -314 -36 -318Z',
            R(c,-24,-319,17,-321,'#14142b','#693645','#b4643f','#30233b'),dark,4);
        for(let y of [-398,-373,-339,-329]){
            const w=y<-340?16:31;
            E(c,0,y,w,6,dark);E(c,0,y-3,w,4,'#9b5039');
            dab(c,2,y-5,w*.66,1.35,rim,0);
        }
        const ink='#282039';
        D(c,'M-64 -528Q-25 -538 -14 -571H15Q22 -541 64 -528L67 -516H-66Z',
            R(c,-53,0,61,0,'#291c36','#784343','#aa5140','#48273c'),dark,3.8);
        D(c,'M-56 -528Q-18 -542 -13 -565L-4 -564Q-11 -542 -56 -528M9 -562Q27 -532 54 -528L32 -529Z','#e98f42');
        L(c,'M-61 -524Q-8 -528 61 -524M0 -571V-583',dark,6);
        E(c,0,-577,9,10,'#b36333');E(c,-2,-581,4,3,rim);
        for(let x=-32;x<=32;x+=16)E(c,x,-531,3,4,dark);
        D(c,'M-58 -516H57L46 -403Q-1 -362 -46 -403Z',R(c,-57,-448,55,-455,'#18243f','#4d6574','#203456','#15203b'),ink,5);
        L(c,'M-41 -502L-36 -449M-32 -501L-31 -483M46 -513L43 -479','#8fcfc6b3',3);
        E(c,0,-415,22,6,dark);
        for(let j=0;j<217;j++){
            const x=r()*124-62,y=r()*48-559;
            if(abs(x)>y+566)continue;
            dab(c,x,y,.81+2.9*r(),.8+r(),j%2?'#08082667':'#ffcf6a77',.23);
        }
        scumble(c,.94,.58);
    }
    function lantern(g,n,i,dir,pos=post(i,dir)){
        const {x,y,k}=pos,age=n-lights[i]-.7*dir;
        const hot=s(-2,4,age),flare=sin(PI*s(-1,15,age))**2;
        put(g,x,y,k);
        plate('pier lamp',-100,-596,200,623,1.33,timber).draw(g);
        alpha(g,hot,()=>{
            D(g,'M-56 -513H55L44 -404H-45Z',R(g,-52,-457,58,-458,'#ae4327','#ffd452','#fffeae','#ffbe3f','#c63821'));
            E(g,1,-442,23,29,'#fffde5');
            glow(g,0,-451,217+26*sin(.23*n+i),'#ff952e8e');
            glow(g,0,-270,161,'#ffb02c69');
            L(g,'M-42 -193L-39 -123M34 -171L38 -129','#ec924354',2.23);
        });
        L(g,'M-55 -512L-44 -402H42L55 -512ZM-16 -511L-14 -403M22 -511L19 -403M-50 -429H44',dark,5.9);
        L(g,'M-45 -505L-42 -481M-38 -505L-37 -495M44 -492L40 -463M-7 -476L-4 -453M-39 -421L-38 -415','#ffe594ac',2);
        L(g,'M-54 -505L-45 -465M-12 -509L-11 -462M22 -475L21 -447M40 -408H-30',brass,2.4);
        D(g,'M-51 -400L-38 -387L-16 -381H16L43 -391L50 -402Z',oxide,dark,4.2);
        L(g,'M-46 -399H39M-26 -389L3 -387',rim,1.74);
        // The small gull in the grille repeats the impression in the wax.
        D(g,'M-35 -473Q-9 -472 0 -461Q14 -478 35 -479Q11 -467 0 -445Q-11 -462 -35 -473',dark);
        L(g,'M-32 -474Q-10 -471 0 -461Q17 -476 34 -479',brass,2.16);
        alpha(g,hot,()=>{
            glow(g,0,-450,133,'#ffb6326e');
            if(flare>0){
                glow(g,0,-455,245*flare,'#ffb62e8f');
                Harbour.gold(g,-4,-454,flare*91);
            }
        });
        g.restore();
    }


    function line(g,dir,j){
        const {x,y,k}=post(j,dir),far=post(j+1,dir);
        const ay=y-237*k,by=far.y-237*far.k,w=far.x-x;
        const path=`M${x} ${ay}Q${x+.51*w} ${(ay+by)*.5+115*k} ${far.x} ${by}`;
        L(g,path,dark,16*k);L(g,path,'#764638',10*k);L(g,path,'#d39b66',4.1*k);
        for(let i=0;i<19;i++){
            const t=i/19,K=mix(k,far.k,t);
            const px=x+w*t,py=mix(ay,by,t)+2*t*(1-t)*115*k;
            L(g,`M${px-2*K} ${py-3*K}l${5*K*dir} ${8*K}`,'#432e38',2.45*K);
        }
    }
    function reflection(g,n,i,dir){
        const {x,y,k}=post(i,dir),age=n-lights[i];
        if(age< -3)return;
        const r=rnd(179+11*i+dir),hot=s(-2,6,age);
        alpha(g,hot,()=>{
            // Catch light on the short, wet ridges of the timber.
            put(g,x,y,1,0,.4);
            glow(g,0,0,289*k,'#ffb4388f');g.restore();
            for(let j=0;j<207;j++){
                const v=r()**1.8,z=1-v;
                const px=x-dir*(v*321+23+r()**3*139)*k,py=y+k*(172*v+116*r()-57);
                if(py<56||abs(px-800)>py*1.98)continue;
                dab(g,px,py,(5+43*r()**3)*k,k*(.61+2.2*r()),j%5?'#ff8b286e':'#ffdc7db0',.025*sin(2*i+j));
            }
        });
    }
    function lamps(g,local,u,f){
        const n=f-2779,t=n/24,open=s(9,113,n),h=461+99*open;
        Dusk.horizon(g,23+t,h,31,895,1,1);
        const ix=921-38*open,iy=h-208+6*cos(t*1.3);
        Evening.beacon(g,t+9.9,ix,iy,.566,1,.48*s(88,115,n));
        Shoal.glitter(g,t,ix+77,h+108,127,148,'#ff9b36',529,46);
        Dusk.flecks(g,t,94);
        // The last silver fish pass behind the two rails.
        for(let j=0;j<6;j++){
            const b=sin(j*14),lift=h-307-126*b;
            const path=[-106,h+39,423,lift,1138,lift-87+69*cos(j),1718,h-12+37*b];
            Shoal.pass(g,t,2.76+j*.148+.062*b,1.09+.13*b,path,.177+.077*sin(16*j),j);
        }
        avenue(g,n,h);
        const rise=s(26,113,n),v=clamp((n-7)/107);
        const k=2.24/(1+v*6.37);
        const x=800+(211-158*v)*sin(t*2.7+.27)-1240*(1-s(-16,37,n));
        const y=h+122-250*rise+24*sin(8*t)-72*sin(t*2.64)+219*(1-s(-12,23,n));
        const deck=h+364*k/2.24;
        alpha(g,s(6,23,n)*(1-s(51,84,n)),()=>{
            E(g,x+23*k,deck,127*k,11*k,'#1810307a');
            E(g,x+6*k,deck-4,89*k,6*k,'#0a112549');
        });
        letterPass(g,t,x,y,k,.26*cos(t*3.4)-.21*rise);
        Dusk.flecks(g,7.13+t,65);
    }
    function avenue(g,n,h){
        put(g,0,h);
        plate('pier at midnight',-6,43,1612,469,1.35,wet).draw(g);
        for(let j=9;j>=0;j--)for(const dir of [-1,1])reflection(g,n,j,dir);
        // Cover both ends of each rope with their bindings.
        for(let j=8;j>=0;j--)for(const dir of [-1,1])line(g,dir,j);
        for(let j=9;j>=0;j--)for(const dir of [-1,1])lantern(g,n,j,dir);
        g.restore();
    }
    function letterPass(g,t,x,y,k,tilt){
        if(x< -195*k)return;
        Reply.letter(g,t,x,y,k,tilt,1,1);
    }
    return {lamps,petal,fall,post,lights,board,lantern,rope,avenue};
})();
