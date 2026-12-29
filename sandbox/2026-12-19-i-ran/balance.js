// The last beat of flight and the first beat of the mechanism share
// one clock. Frame 79 is the change in lens, just after first contact.
const Balance=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const {wood,stack,edge,metal,bolt}=Postern;
    const ink='#341f2d',gold='#ffd276',warm='#fff3c1';
    function paint(c,x,w){
        return R(c,x,-16,x+w,22,'#1e2d38','#3c7872','#87ac85','#357a70','#1f5a60','#142f43','#192633','#567f72');
    }
    function chips(c,r,x,y,w,h,n){
        for(let i=0;i<n;i++){
            const a=x+w*r(),b=y+h*r();
            const p=fbm(.031*a,.032*b);
            dab(c,a,b,.6+r()**4*9,.3+1.57*r(),p>.31?'#59a99f61':i%4?'#46152a32':'#ffd88955',p*2.9);
        }
    }
    function gull(c){
        // The small engraved bird that replaces the last numeral.
        const bird='M-47 -14Q-20 -17 -2 -1Q6 -21 44 -26L30 -17L46 -20Q17 -8 12 3L24 0Q15 9 4 12L-4 23L-6 14L-26 12L-17 8Q-29 -6 -47 -14Z';
        D(c,bird,'#9b3a23',ink,1.56);
        L(c,'M-41 -11Q-17 -12 -3 4Q16 -18 33 -21M-25 16L-32 19M13 18L30 12',gold,1.65);
    }
    // A few hand-lettered numerals. No dependency on an installed font.
    const marks=[
        'M1 -10C12 -10 11 11 1 11C-10 11 -9 -10 1 -10Z',
        'M-10 -7L-6 -11V10M-10 10H-3M5 -10C14 -10 14 11 5 11C-3 11 -2 -10 5 -10Z',
        'M-14 -7C-12 -14 -2 -12 -4 -4Q-4 1 -14 10H-3M6 -10C14 -10 15 11 6 11C-2 11 -2 -10 6 -10Z',
        'M-13 -8C-5 -15 -1 -6 -9 0C0 -2 -2 14 -14 9M6 -10C15 -10 14 11 6 11C-1 11 -2 -10 6 -10Z'];
    function dial(c){
        const r=rnd('pearl and enamel');
        E(c,1,1,308,308,ink);E(c,0,0,303,303,paint(c,-304,608));
        edge(c,0,0,292,metal(c,-241,-220,399,592),12);
        edge(c,0,0,275,ink,18);
        edge(c,0,0,273,metal(c,-133,-277,288,524),11);
        E(c,0,0,264,264,R(c,-124,-200,115,234,'#ac603b','#ffd989','#fff6c1','#fdda91','#d48c55'));
        c.save();c.beginPath();c.arc(0,0,266,0,tau);c.clip();
        chips(c,r,-258,-269,526,531,14209);
        for(let i=0;i<136;i++){
            const x=292*sin(i*31),y=-139+428*r();
            dab(c,x,y,43*r(),1.42*r(),'#a75b342a',-.67);
        }
        c.restore();
        edge(c,0,0,253,'#743734',3.3);edge(c,0,0,246,'#883731',1.25);
        edge(c,0,0,237,'#521e28',2.2);edge(c,0,0,147,'#c47039',1.4);
        for(let j=0;j<12;j++){
            const a=PI*j/6;
            bolt(c,292*cos(a),292*sin(a),.73);
        }
        for(let j=0;j<=80;j++){
            const a=-1.85+3.7*j/80;
            put(c,0,0,1,a);
            const main=j%10===0,mid=j%5===0;
            L(c,`M0 -237v${main?35:mid?24:12}`,j>=67?'#c73c25':ink,main?4.7:mid?2.91:1.55);
            if(j%20===0&&j<80){
                put(c,0,-174,1.35,-a);L(c,marks[j/20],ink,2.1);c.restore();
            }
            c.restore();
        }
        put(c,182,32,1.09,-.24);gull(c);c.restore();
        L(c,'M-120 78Q-9 135 118 78M-79 111Q2 137 83 105M-97 83Q-154 94 -158 64Q-145 38 -131 67Q-147 78 -144 61M93 85Q150 96 151 71Q138 40 127 68Q134 80 142 62','#7c3c2d',2.1);
        for(let j=0;j<9;j++){
            const a=(j-4)*.26;
            put(c,169*sin(a),184*cos(a),.43,-a);Harbour.gold(c,0,0,19);c.restore();
        }
        D(c,'M-21 -87L-6 -103L-1 -124L6 -103L21 -87L2 -91Z','#ba502b',ink,1.71);
        scumble(c,1.35,1.16);
    }
    function response(n){
        const v=max(0,n-72)/24,w=max(0,n-78)/24;
        const motion=(t,rate,loss)=>1-(cos(rate*t)+loss/rate*sin(rate*t))*Math.exp(-loss*t);
        const load=motion(v,13.4,6.65),turn=motion(w,6.51,7.19);
        return {height:29*load,angle:-1.85+3.53*turn,load,turn};
    }
    function face(g,n,motion=response(n)){
        const {angle}=motion;
        plate('night mail dial',-322,-322,644,644,2.51,dial).draw(g);
        put(g,0,0,1,angle);
        const hand='M-4 -224L0 -246L5 -224L12 -182L6 -186L8 -26L17 -9V29L15 41Q0 77 -15 41L-18 17V-15L-9 -33L-7 -186L-14 -180Z';
        g.save();g.translate(-6,7);D(g,hand,'#8a392c60');g.restore();
        D(g,hand,R(g,-13,0,17,0,'#2c1630','#ab1e23','#e13e22','#7b1d29','#2c1834'),ink,2);
        L(g,'M1 -224L7 -191L3 -195L2 -29M9 33Q4 47 -1 49','#ffbe65',2.05);
        g.restore();bolt(g,0,0,2.94);
        D(g,'M-243 -74Q-182 -242 -24 -248L-191 88Z M-190 100L2 -244L51 -239L-174 137Z M-106 199L174 -156L190 -146L-80 217Z','#fffeea22');
        const hot=s(83,88,n)*(1-s(92,109,n));
        alpha(g,hot,()=>{
            glow(g,198,33,161,'#ffb634c5');glow(g,180,22,47,'#fff78ccf');
            Harbour.gold(g,175,27,19+19*hot);
        });
    }
    function carrier(c){
        const r=rnd('scales');
        const body='M-201 -273Q0 -338 203 -276L228 212L343 279V325H-343V277L-222 211Z';
        c.save();c.clip(D(c,body,paint(c,-349,698),ink,5));
        chips(c,r,-347,-306,696,635,17094);c.restore();
        for(const y of [265,305]){
            B(c,-345,y,690,28,ink);B(c,-341,y+2,683,19,metal(c,-350,0,696,0));
            L(c,`M-321 ${y+5}H301`,gold,2);
        }
        scumble(c,1.42,1.36);
    }
    function tray(c){
        const r=rnd(1576);
        for(const x of [-84,29]){
            B(c,x,34,55,189,ink);B(c,x+3,35,48,185,metal(c,x,0,52,0));
            for(let j=0;j<8;j++)B(c,x,115+j*11,55,5,'#352236b2');
        }
        D(c,'M-258 71Q-102 69 -83 146L89 144Q114 64 259 73L189 46L-189 52Z',paint(c,-251,496),ink,4);
        D(c,'M-454 -4Q-398 66 -277 85Q-11 138 278 86Q413 61 454 -5Z',metal(c,-448,22,871,38),ink,4);
        E(c,0,-7,457,86,ink);E(c,0,-8,453,81,metal(c,-443,34,911,0));
        E(c,-2,-9,435,73,'#57312c');
        E(c,-1,-8,433,70,R(c,-285,-73,376,12,'#853b30','#cc6642','#fcc66f','#e99b47','#a74f31'));
        for(let i=0;i<3417;i++){
            const a=r()*tau,d=Math.sqrt(r());
            dab(c,d*413*cos(a),d*68*sin(a)-6,2+r()*13,.5+r()*1.23,i%3?'#5e28282b':'#ffd98161',.11*sin(a));
        }
        L(c,'M-429 -25Q-294 -78 32 -82M172 -76Q302 -74 412 -41',warm,3.8);
        // Turned grooves catch narrow crescents of the light in the tray.
        for(let i=0;i<6;i++){
            const w=415-i*11,h=65-i*1.7;
            c.beginPath();c.ellipse(0,-8,w,h,0,.36,2.73);
            c.strokeStyle=i%2?'#ffde8a83':'#8c372a87';c.lineWidth=1.6;c.stroke();
        }
        L(c,'M-413 24C-265 93 237 96 410 25','#ffdda3',3.3);
        L(c,'M-361 57Q-43 143 364 57','#853727',4);
        L(c,'M-254 81Q-39 127 171 94',gold,4);
        scumble(c,1.33,1.45);
    }
    function scales(g,n,x,y,k,motion=response(n)){
        put(g,x,y,k);
        plate('scale foot',-358,-339,716,704,1.12,carrier).draw(g);
        put(g,0,-428+motion.height);
        plate('mail tray',-470,-113,944,371,1.63,tray).draw(g);g.restore();
        face(g,n,motion);g.restore();
    }
    function parcel(n){
        const t=n/24,v=s(12,72,n),fold=s(49,72,n),alight=s(56,72,n);
        const {height}=response(n),moving=1-s(39,70,n);
        const x=-362+362*s(-14,62,n)+102*sin(t*3.24)*moving;
        const glide=-744+300*v+height+43*sin(5.43*t)*moving-61*sin(PI*v);
        const tilt=.089+.203*cos(4.44*t)*moving-.119*fold;
        const pitch=.87-.61*fold;
        // Hold the leading edge above the rim until the wings have folded.
        const level=-444+height-152*(pitch-.26)-72*(1-alight);
        const y=mix(glide,level,s(39,56,n));
        return {x,y,tilt,pitch,left:1-s(51,71,n),right:1-s(54,73,n),t};
    }
    function contact(g,m,height){
        const lift=max(0,-444+height-m.y),touch=1-s(0,231,lift);
        if(touch<=0)return;
        g.save();
        g.beginPath();g.ellipse(0,-436+height,431,71,0,0,tau);g.clip();
        // Keep the shadow on the metal. Its four corners converge
        // towards the footprint of the pocket as the paper settles.
        const p=Mail.projection(.26,1,null,0);
        const fall=m.x-4-.56*lift;
        const cy=-436+height+.12*lift;
        E(g,fall,cy,219+lift*.28,42+lift*.051,`rgba(89,34,32,${.11*touch})`);
        put(g,fall,cy,2.77*.975,m.tilt*.76,2.77*.26);
        for(let j=0;j<6;j++){
            const d=j*(.56+.014*lift);
            const w=83+d,h=52+1.79*d;
            D(g,'M'+[p(-w,-h),p(w,-h),p(w,h),p(-w,h)].join('L')+'Z',
                `rgba(68,18,28,${.14*touch})`);
        }
        g.restore();g.restore();
    }
    function perch(g,n,x,y,k,loose=false){
        const m=parcel(n),{pitch,left,right,tilt,t}=m;
        put(g,x,y,k);
        contact(g,m,response(n).height);
        put(g,m.x,m.y,1,tilt);
        Mail.letter(g,t,0,0,2.77,0,.5*(left+right),0,{
            left,right,pitch:.037*sin(t*3)*left,yaw:.975,foreshorten:pitch,
            depth:1,curl:1.9+3.3*sin(PI*s(64,78,n)),stow:true,
            phase:mix(t*10.56+sin(t*3.13+1.07)*1.25+1.12,6*PI+.17,s(39,53,n)),
            flower:(c,a)=>Reply.daisy(c,a,1,loose?()=>{}:null)
        });
        g.restore();g.restore();
    }
    function shelves(g,x,y,k){
        put(g,x,y,k);
        plate('right pigeonholes',-47,-45,1807,1364,1.24,c=>{Postern.boxes(c,7,7,256);scumble(c,1.47,1.41)}).draw(g);
        g.restore();
    }
    function parcels(g){
        plate('parcels',-134,-245,2194,919,1.12,c=>{
            const r=rnd('last letters');
            wood(c,r,-116,1,2122,499);
            for(let i=0;i<5;i++){
                stack(c,r,37+i*431,17,2.11,4+Math.floor(r()*11));
            }
            scumble(c,1.83,1.51);
        }).draw(g);
    }
    function touch(g,t,u,f){
        const n=f-4478,down=s(.06,1.11,u);
        B(g,0,0,1600,900,'#3b1a25');
        shelves(g,-154-64*u,-183-131*down,1.26);
        B(g,0,0,1600,900,R(g,0,0,1510,477,'#151c46b8','#40172cae','#44142677'));
        glow(g,63,269,659,'#68e6ff5e');
        glow(g,1519,214,726,'#ffab3a77');
        put(g,-96*u,812-161*down);
        parcels(g);
        Postern.lamp(g,1561,43,1.63,t+3.23,.7*(1-s(.22,1.54,t)));
        g.restore();
        const x=913-172*u,y=1069-226*down,k=1.086;
        scales(g,n,x,y,k);perch(g,n,x,y,k);
        Postern.motes(g,t+10.29);
    }
    function needle(g,t,u,f){
        const n=f-4478;
        B(g,0,0,1600,900,'#48232b');
        shelves(g,-154-126*u,-949,1.56);
        put(g,83-241*u,489,1.33);
        parcels(g);g.restore();
        B(g,0,0,1600,900,R(g,0,0,1600,670,'#241831c5','#a75546af','#ff9e4674'));
        const k=1.67+.27*s(-.2,1.14,u);
        scales(g,n,924-412*s(.08,1.04,u),544-66*u,k);
        glow(g,1412,24,541,'#ffe07485');
        Postern.motes(g,t+13.58);
    }
    return {touch,needle,parcel,response,scales,perch,contact,shelves,tray,parcels};
})();
