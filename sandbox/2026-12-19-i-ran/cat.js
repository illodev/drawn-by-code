// The florist's cat. Contact points belong to the sill. The haunch,
// shoulder blades, ear cartilage and whisker pads have separate timing.
const ShopCat=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;

    const ink='#613728',milk='#fff2d6',half='#debb98',tawny='#d97a38',stripe='#a34c29';
    function ear(g,side,t,u,turn,up){
        const beat=side>0?.168:.254;
        const perk=s(beat,beat+.12,u)-s(beat+.12,beat+.26,u);
        const flick=s(.64,.68,u)-s(.68,.75,u);
        put(g,side*(49-7*turn*turn)-14*turn,-34+4*up+side*turn*5,side*(1-.22*turn*side),side*(.19-.26*perk+.19*flick-.1*up)-.19*turn,1);
        D(g,'M-27 -12Q-12 -43 16 -68Q23 -73 25 -63Q36 -24 27 24L3 25Z',R(g,0,-66,12,9,'#a24a29','#f0a74c','#d57533'),ink,1.55);
        D(g,'M-12 -17Q1 -42 17 -58Q24 -37 20 -4L13 16Z',R(g,14,-53,7,-4,'#f1ae83','#da7961','#974a38'),'#894531',1.18);
        D(g,'M3 -12L7 -33L10 -27L17 -41L14 -19L20 -26L18 -13L26 -20L19 2L8 4Z','#ffd195');
        L(g,'M19 -65Q11 -60 3 -48M15 -28L12 -16M19 -20L15 -11','#ffdc9b',1.5);
        L(g,'M24 -40Q24 -48 21 -54M8 -36L12 -43M12 -15L16 -23','#834535',.84);
        g.restore();
    }
    function eye(g,side,op,turn,aim,up){
        put(g,side*(33.5-7*turn*turn),-1+3.1*turn,side*(1-.3*turn),.025*side+.047*turn*side,1);
        D(g,'M-14 -12Q2 -24 17 -17Q4 -20 -6 -11Z','#ffe3aa');
        L(g,'M-8 -17Q-3 -21 3 -21M8 -21L13 -20','#9c492c',1);
        const lid=`M-15 3C-10 ${9-23*op} 7 ${10-26*op} 16 -1`,
            base=`C11 ${9+7*op} -11 ${10+5*op} -15 3`;
        if(op>.02){
            g.save();g.clip(D(g,lid+base,R(g,0,-12,0,12,'#423d23','#a39432','#f3cf53'),ink,1.33));
            const dx=side*aim*5.2,dy=-3.3*up;
            E(g,dx,dy,8.35,15,'#2e241d');E(g,dx,dy-4,7,10,'#251f1e');
            D(g,'M-18 -17H22L15 -3Q8 -9 -19 0Z','#3c261b75');
            for(let i=0;i<5;i++) L(g,`M${dx-10+i*5} 11l1 -3`,'#fff09a',.6);
            E(g,dx-3*side,dy-5,3.3,3.1,'#fffde4');E(g,dx+5*side,dy+5,1.27,1.2,'#ffec9f');
            g.restore();
        }
        L(g,lid,'#3f271e',2.75);
        D(g,'M14 -2L19 -3Q17 0 14 1Z','#36231f');
        g.restore();
    }
    function face(g,t,u,turn,aim){
        const awake=(.41*s(.17,.254,u)+.59*s(.263,.37,u))*(1-.93*(s(.773,.805,u)-s(.805,.888,u))-.19*s(.87,1,u));
        const up=s(.205,.439,u)-.88*s(.55,.849,u);
        ear(g,-1,t,u,turn,up);ear(g,1,t,u,turn,up);
        // Keep the skull centred. The bridge of the nose projects
        // farther than the eyes, and the cheeks turn with the jaw.
        const a=turn*32,b=turn*37,cy=58-5*up;
        const p=`M-81 -9C-79 -51 -47 -70 0 -70C47 -70 79 -51 81 -9
            L87 4L82 2Q83 8 89 16L82 13Q85 17 86 23L81 20
            C79 35 ${59+a*.62} 53 ${24+b} ${cy-2}Q${b} ${cy+8} ${-24+b} ${cy-2}
            C${-59+a*.62} 53 -79 35 -81 20L-86 23L-82 13L-89 16Q-83 8 -82 2L-87 4Z`;
        g.save();g.clip(D(g,p,R(g,0,-69,0,43,'#f9b561','#ef953f','#d46c36'),ink,1.72));
        const ly=5-9*up;
        g.translate(a,ly);
        D(g,`M-98 9Q-53 15 -31 10Q-8 7 ${a*.35} -13Q12 6 31 10Q53 15 98 9V95H-98Z`,
            R(g,0,12,0,61,'#fff7dd','#ffeac7','#dfb28e'));
        D(g,'M-17 -83Q-17 -50 -5 -36L-1 -42L5 -36Q17 -50 17 -83',stripe);
        for(let i of [-1,1]){
            put(g,0,0,i*(1-.084*i*turn),0,1);
            D(g,'M27 -81Q30 -55 20 -35Q43 -58 47 -81M101 -36Q77 -24 51 -17Q71 -16 91 -21M112 -13Q75 -7 59 1Q79 5 105 -4','#a95029');
            L(g,'M36 -53L31 -45M12 -50L10 -43M55 -29L58 -34M53 -33L54 -35','#ffcd72',1.23);
            L(g,'M47 24l9 -2M44 28l5 -.5M61 21l4 -1','#d67a51',1);
            g.restore();
            eye(g,i,awake,i*turn,aim,up);
        }
        g.translate(13*turn,-2.1*up);
        E(g,-12,27,17,11,'#fff6df');E(g,13,27,17,11,'#fff6df');
        D(g,'M-8 17Q-9 13 -1 14Q8 13 8 16L1 23H-2Z',R(g,2,14,2,22,'#ec9776','#993f37'),ink,1.1);
        L(g,'M-5 16L-1 15.5','#ffe1b3',1.15);
        L(g,'M0 22L.1 29Q-7 38 -15 31M0 29Q6 37 15 30',ink,1.66);
        L(g,'M-5 39Q1 40 4 38','#b27752',.91);
        g.restore();
        for(const i of [-1,1]){
            put(g,45*turn,5-11.1*up,i*(1-.41*turn*i),0,1);
            for(let j=0;j<3;j++){
                E(g,21+3*(j%2),20+5*j,1.16,.83,'#b67a50');
                const d=`M${29+j*2} ${19+j*6}Q75 ${9+j*6} ${114-j*7} ${14+j*15+4*sin(4*t-j)}`;
                L(g,d,'#633b299c',1.49);L(g,d,'#fff9d8',.85);
            }
            L(g,'M27 -23Q32 -42 47 -55M30 -20Q40 -41 54 -46','#fff1baa9',.94);
            g.restore();
        }
        L(g,'M-43 -62Q-28 -70 -5 -69M-28 -63L-17 -65M-72 -28L-68 -35','#ffdd8e',2.32);
    }
    // The hips stay asleep. An ear turns, the eyes find the passing
    // shadow, then the shoulder blades rise under the loose skin.
    function pose(t,u){
        const wake=s(.209,.448,u),follow=s(.417,.718,u),soft=s(.66,.93,u);
        const turn=.093+.396*s(.23,.403,u)-1.294*follow+.144*soft;
        const aim=.67*s(.157,.286,u)-1.51*s(.352,.535,u)+.46*s(.59,.805,u);
        const h=12*s(.203,.341,u)+46*s(.288,.554,u)-12*s(.55,.741,u)+3*soft;
        const breath=1.7*sin(4.26*t-.2),stretch=s(.336,.577,u)-.41*s(.58,.82,u);
        const x=48+17*turn+8*wake-10*stretch;
        const y=-71-h+breath*.7+2.7*sin(5*t)*soft;
        const tilt=.072-.113*wake-.074*turn-.023*soft;
        return {x,y,h,turn,aim,tilt,breath,stretch};
    }
    function support(near,u){
        const reach=near?s(.44,.667,u):s(.234,.401,u);
        const lift=sin(PI*reach),floor=near?22:14;
        return {x:near?22+21*reach:94+14*reach,y:floor-(near?5.8:3.7)*lift,
            lift,floor,reach};
    }
    function toes(g,x,y,k,side,lift){
        put(g,x,y,k,-.1*lift,side?k:k*.96);
        const splay=2*lift;
        const d=`M-32 -11C-27 -25 -18 -27 -7 -28Q12 -30 20 -22
            Q${33+splay} -18 ${30+splay} -7Q${29+splay} -2 20 -3
            Q15 2 6 -.4Q-4 3 -12 -1Q-28 1 -32 -11Z`;
        D(g,d,R(g,-1,-27,-6,3,milk,'#fff6dc','#f8dfbe','#d99c69'),ink,1.51);
        D(g,'M-31 -11Q-26 -21 -16 -22Q-24 -13 -14 -6Q-1 -2 4 -5Q11 -2 20 -6Q24 -7 30 -11Q29 -2 20 -3Q14 1 6 -1Q-3 3 -12 -1Q-28 1 -31 -11','#d893656c');
        L(g,'M20 -3Q23 -11 17 -16M6 -.5Q10 -10 3 -15M-12 -1Q-16 -7 -11 -12','#955134',1.25);
        L(g,'M9 -19Q13 -21 19 -17M-9 -17Q-5 -21 0 -19M-22 -15L-17 -18','#fffdf0',2.03);
        g.restore();
    }
    function paw(g,u,m,near){
        const {x,y,lift,reach,floor}=support(near,u),{h,stretch}=m;
        const sx=near?-49:48,sy=-60-.46*h;
        E(g,x-18,floor-3,49-6*lift,6,'#67322377');
        E(g,x,floor,28-4*lift,3,'#45182b7a');
        const elbow=near?-66:19;
        const arm=`M${sx} ${sy}Q${elbow-21} -8 ${elbow+18} ${y-5}
            Q${x-28} ${y+2} ${x+4} ${y-6}L${x+6} ${y-22}
            C${x-8} ${y-35} ${sx+44} ${sy+15} ${sx+39} ${sy-17}`;
        D(g,arm,R(g,sx,sy,sx,y,near?'#bf602d':'#ad6232','#f4ac52','#ffda92','#b76236'),ink,1.55);
        D(g,`M${elbow+4} ${y-19}Q${x-49} ${y-40} ${x-41} ${y-37}
            l-3 7l13 -6L${x-31} ${y-39}Q${x-15} ${y-29} ${x} ${y-29}
            L${x+5} ${y-5}Q${x-32} ${y+1} ${elbow+9} ${y-10}Z`,
            R(g,x,y-37,x,y,near?milk:'#f2bc8c','#ffeac7','#d6a175'));
        if(near){
            L(g,`M-56 -26Q-49 -9 -32 -5M-61 -38L-59 -31`,'#ffd77f',1.9);
            D(g,`M-60 ${sy+21}Q-42 ${sy+35} -26 ${sy+24}Q-37 ${sy+44} -63 ${sy+33}Z`,stripe);
        }
        toes(g,x,y,near?1.02:.93,near,lift);
        // Lose the inner outline where the pad meets the wrist.
        D(g,`M${x-44} ${y-20}q14 -9 33 -5l-3 5l5 -1q-12 8 -14 15l-19 -1Z`,
            R(g,x,y-25,x,y-6,near?'#fff1d2':'#ffe6c3','#ffeac7','#f7dfb6'));
        L(g,`M${x-44} ${y-13}l5 -3m3 0l6 -3`,'#f3bf85',.86);
    }
    function tail(g,t,u){
        const wave=s(.38,.71,u)-s(.74,1,u),end=10-33*wave+4*sin(3.21*t);
        const x=-107+14*wave;
        const shape=`M-279 -59C-324 -44 -319 -3 -276 12C-233 30 -198 29 -165 32
           C-114 36 ${x+28} ${end+22} ${x+16} ${end-3}
           Q${x+9} ${end-16} ${x-10} ${end-7}
           C-175 ${end+12} -259 -4 -267 -30Q-276 -38 -261 -55Z`;
        E(g,-182,18,117-21*wave,13,'#6d22376b',.041);
        g.save();g.clip(D(g,shape,R(g,-221,-5,-224,37,'#a74b29','#e38a36','#ffa947','#c45c31','#8c4327'),ink,1.8));
        for(let i=0;i<5;i++){
            const a=-291+32*i,b=-3+16*sin(i*.655)+(end-10)*s(2,5,i);
            put(g,a,b,1,-.28*wave*s(1,4,i));
            D(g,`M-1 -48Q-13 1 -3 52L13 52Q-4 14 19 -47`,stripe);
            L(g,'M-6 0l-1 6M5 3l2 -6','#843b26',1);g.restore();
        }
        D(g,`M${x-24} ${end-29}l-18 35l9 -3l-11 13l9 -2l-10 45h81v-96Z`,R(g,0,end-10,0,end+28,'#fff9ce','#ffe8b9','#d87843'));
        L(g,`M-278 -6Q-251 10 -211 11M-232 14L-219 16M${x-14} ${end+2}q12 -10 21 -4`,'#ffe390',1.6);
        g.restore();
    }
    function cat(g,t,u){
        const m=pose(t,u),{x,y,h,turn,tilt,stretch,aim,breath}=m;
        const shoulder=-113-h*.67,arch=-142-breath;
        E(g,-73,0,234,24,'#57243761');E(g,-98,6,171,13,'#47182a58');
        paw(g,u,m,false);
        const back=`M-277 -23C-311 -88 -254 ${arch-9} -190 ${arch}
            C-133 ${arch} -89 ${shoulder-1} -49 ${shoulder}
            C-17 ${shoulder+1} 24 ${shoulder-22} 60 ${shoulder+2}
            Q104 ${shoulder+27} 85 -38Q49 12 -51 7Q-216 8 -277 -23Z`;
        g.save();g.clip(D(g,back,R(g,-147,arch,-165,13,'#ffb959','#ee913a','#d36a32','#a2472b'),ink,2));
        for(let i=0;i<6;i++){
            const a=-248+40*i,b=arch+5+(shoulder-arch)*s(1,5,i);
            D(g,`M${a-9} ${b-13}q-3 53 24 68l-3 -14l11 9q-13 -30 7 -69`,stripe);
            L(g,`M${a+5} ${b+22}l3 8M${a-6} ${b+7}l2 9`,'#fdb25b',1.37);
        }
        const r=rnd(5337);
        for(let i=0;i<504;i++){
            const a=-296+353*r(),b=-158+183*r();
            dab(g,a,b,1+r()*3,.43+r()*.65,i%3?'#8f3a252d':'#ffe49868',1.23+.6*sin(.03*a));
        }
        D(g,'M-254 14Q-190 -26 -151 -21Q-82 -17 -41 -76L82 -60L97 12Z',half);
        L(g,`M-247 -128Q-197 ${arch-9} -151 ${arch+7}M-278 -89Q-261 -115 -249 -118`,'#ffd982',3);
        g.restore();
        // Hindquarters curled under the flank. The tail wraps over the heel.
        D(g,'M-272 -37C-277 -101 -183 -127 -143 -70Q-126 -46 -136 -31Q-101 -42 -88 -23Q-79 -6 -139 -6L-218 -2Q-271 -10 -272 -37',
            R(g,-201,-95,-240,0,'#e88434','#f3a047','#d2692b','#a34527'));
        L(g,'M-218 -97Q-131 -103 -134 -34Q-110 -40 -91 -29Q-74 -11 -111 -8L-152 -6M-257 -73Q-270 -60 -270 -45',ink,1.48);
        D(g,'M-243 -84Q-197 -97 -173 -60Q-216 -80 -255 -71ZM-263 -60Q-211 -68 -197 -42Q-220 -54 -267 -46Z',stripe);
        D(g,'M-148 -8Q-148 -16 -139 -26L-134 -23L-130 -31Q-103 -40 -91 -26Q-79 -15 -102 -10Z',half,ink,1.4);
        L(g,'M-99 -27Q-90 -22 -95 -14M-109 -27Q-101 -21 -105 -11','#a55b35',1.1);
        tail(g,t,u);
        D(g,'M-290 -54Q-279 -81 -257 -82L-238 -73Q-270 -60 -264 -34L-271 -42L-270 -31L-276 -38L-280 -31Q-295 -35 -298 -39Z',
            R(g,-277,-81,-271,-34,'#ed933f','#e58637','#ae4829'));
        L(g,'M-272 -79Q-288 -66 -290 -53Q-299 -48 -304 -37M-259 -62Q-271 -46 -265 -29M-275 -55L-279 -47M-283 -46L-285 -41','#793520',1.31);
        L(g,'M-282 -64Q-290 -54 -289 -49M-290 -42L-299 -35','#ffcd7b',1.57);
        const collar=-28-h*.57;
        D(g,`M-43 ${shoulder+21}Q-68 -15 -19 -3Q9 12 51 3Q84 -6 92 -46L74 ${shoulder+22}Z`,
            R(g,22,shoulder+28,7,5,'#aa5129','#d18345','#f4d0a2','#df9c71'));
        paw(g,u,m,true);
        D(g,`M-20 ${shoulder+8}Q-63 ${collar-13} -29 ${collar+13}L-32 ${collar+5}
            Q-9 ${collar+34} 16 ${collar+18}L9 ${collar+12}Q42 ${collar+33} 70 ${collar+15}
            L69 ${collar+29}Q100 ${collar+12} 92 ${shoulder+34}Z`,
            R(g,0,collar-44,0,collar+33,'#965033','#db9568','#f8d7a3','#fff1d6'));
        put(g,32+stretch*7,collar,1,-.068+.08*turn);
        D(g,'M-65 -35Q10 -4 61 -28L61 -16Q8 10 -60 -21Z','#b52924',ink,1.4);
        L(g,'M-54 -23Q1 -2 55 -18','#ff9a51',1.5);
        put(g,14, -5,1,.43*sin(12*t-1.6)*s(.23,.41,u)*(1-s(.47,.86,u))-.11*turn);
        E(g,0,3,4,6,ink);E(g,0,14,11,11,ink);
        E(g,0,14,10,10,R(g,-3,3,4,24,'#fff3ac','#ed9c33','#814322'));
        L(g,'M-9 12Q0 14 9 12M0 19V24',ink,1.3);
        E(g,0,18,2,2,ink);E(g,-3,9,3,2,lightColor);
        g.restore();g.restore();
        put(g,x,y,1,tilt);
        face(g,t,u,turn,aim);g.restore();
    }
    const lightColor='#fff5bd';
    cat.pose=pose;
    cat.support=support;
    return cat;
})();
