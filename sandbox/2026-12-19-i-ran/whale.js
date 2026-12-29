// The cloud runner. Positive x points towards the rostrum. The back
// transfers a vertical wave to the tail stock, then to the two flukes.
const Whale=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab}=Gouache;
    const ink='#0b1831',cool='#a8fbeb',cream='#fff0bb';
    const eyeX=299,eyeY=29;
    function spine(t){
        const a=t*3.27+.38*sin(1.43*t);
        const mid=46*sin(a-.73),tip=117*sin(a-1.42)+13*cos(2*a-1);
        const x=-585+.0019*tip*tip;
        const hinge=-Math.atan2(tip-mid,174)-.19*sin(a-2.67);
        const bank=.53*sin(.87*t+.23)+.23*sin(a-.71);
        const back=z=>{
            const u=clamp((-z-43)/542);
            return u*u*(127*sin(a-.36-1.06*u)+12*cos(2*a-u));
        };
        return {a,bank,mid,tip,x,hinge,back};
    }
    function flukes(g,m){
        const {x,tip,hinge,a,bank}=m;
        put(g,x,tip,1,hinge);
        for(const d of [-1,1]){
            put(g,0,0,1,.05-.11*d*sin(a-2.1),d*(.66-.16*d+.22*bank));
            const wave=30*sin(a-2.38+d*.4);
            const fluke=`M35 -14C-29 -21 -34 93 -140 ${151+wave}Q-142 ${159+wave} -117 ${158+wave}
                C-49 ${154+wave} -21 122 -16 97Q-9 101 -6 92Q6 91 7 78Q48 53 73 19L72 -10Z`;
            g.save();g.clip(D(g,fluke,R(g,-96,118,4,0,d<0?'#315878':'#a2e1d3','#377394','#273e6a','#132043'),ink,3));
            const r=rnd('flukes');
            for(let j=0;j<185;j++){
                const w=r()*174-130,y=r()*170;
                dab(g,w,y,1+r()**3*16,.42+r()*1.28,j%2?'#e7ffda65':'#073a5c9b',-.9+.005*w);
            }
            D(g,`M27 6Q-25 46 -53 132L-21 98Q-41 133 -144 ${151+wave}L-150 80L-31 16Z`,'#0e244b86');
            L(g,`M22 18Q-28 54 -46 101Q-82 148 -132 ${152+wave}`,cool,3);
            g.restore();g.restore();
        }
        g.restore();
    }
    function fin(g,m,near){
        const {a,bank}=m;
        const sweep=.44*sin(.68*a+.45)+.23*bank;
        const dir=near?1:-1;
        const arc=near?.02+sweep:-.54+.17*sin(a*.74-.79);
        const spread=near?.97+.12*bank:.74-.23*bank;
        put(g,near?139:175,near?84:72,near?1:.86,arc,spread);
        const tip=204+42*sin(a*.69-1.06)+19*bank*dir;
        const shape=`M4 -16C-31 -35 -104 -1 -172 70Q-199 104 -221 108
            Q-226 119 -245 125Q-263 143 -318 ${tip-12}Q-349 ${tip+22} -307 ${tip+15}
            C-222 ${tip+3} -155 168 -95 118Q-73 115 -62 93Q-49 90 -39 73Q-18 68 -5 43Q25 23 23 4Z`;
        g.save();g.clip(D(g,shape,R(g,-173,47,-128,167,...(near?
            ['#316a8b','#528fa8','#8cc8c7','#f2e6be']:['#101a39','#1c3760','#385878','#6590a4'])),ink,2.4));
        D(g,`M35 -29Q-29 -9 -50 31L-63 28L-96 69L-114 64Q-166 146 -247 ${tip-31}
            L-206 ${tip-41}Q-298 ${tip+18} -354 ${tip+13}L-371 113L-118 -41Z`,'#0f2245a3');
        const r=rnd('fin veins');
        for(let i=0;i<36;i++){
            const t=r(),u=t*226;
            L(g,`M${-38-u} ${6+u*.58}q-18 54 -102 ${35+u*.17}`,i%2?'#0c294334':'#c3efdf80',r()*1.7+.31);
        }
        for(let i=0;i<570;i++){
            const x=-r()*327,y=-26-x*(.34+tip/955)+130*r();
            E(g,x,y,1+r()**3*6,.31+r()*1.5,i%6?'#12325744':'#f3ecc9b3',-.65);
        }
        L(g,`M10 28C-46 93 -138 174 -313 ${tip+4}`,near?'#fff8d9':'#8baebb',4);
        g.restore();
        // The leading edge disappears into the shoulder.
        if(near){
            D(g,'M-41 -11Q-14 -34 15 -13Q29 -3 19 14Q7 7 -6 21L-9 5Q-33 10 -68 7Z',
                R(g,3,-23,-1,18,'#152c49','#203659','#27527100'));
            L(g,'M-42 -16Q-15 -28 15 -15M18 -11Q27 2 22 7','#67cbd489',1.31);
            L(g,'M-62 -15Q-23 -38 16 -18','#0e193a70',1.72);
        }
        for(let i=0;i<6;i++)E(g,-9-16*i,38+i*15,3.8,1.53,'#c7e9d8',-.69);
        g.restore();
    }
    function eye(g,t,open,look){
        put(g,eyeX,eyeY,1,-.091);
        D(g,'M-79 -1Q-40 -3 -20 -10Q0 -18 25 -4Q8 26 -41 22L-21 16Q-54 15 -75 27Q-49 9 -23 10Z','#112b46b8');
        L(g,'M-55 -4Q-29 -6 -16 -12Q4 -21 28 -6M-44 19Q-20 11 -16 15Q3 21 21 8','#83d5c87d',1.14);
        const top=-18.7*open+6,bottom=11.8*open+6;
        const rim=`M-23 5 C-14 ${top} 6 ${top-3*open} 18 2Q3 ${bottom} -23 5Z`;
        g.save();g.clip(D(g,rim,ink,ink,2));
        put(g,look*5,-1+.8*sin(t*4));
        E(g,0,2,11.8,11.8,'#ffd77b');E(g,0,2,11.2,11.1,R(g,0,-9,0,12,'#49263e','#b7552c','#f5a642','#fff091'));
        for(let j=0;j<58;j++){
            const a=j*tau/58;
            L(g,`M${7*cos(a)} ${2+7*sin(a)}l${3.9*cos(a)} ${3.9*sin(a)}`,j%3?'#7b373878':'#ffeeb9b0',.47);
        }
        E(g,.52,-.04,7.65,8.48,'#080e23');
        E(g,1,6,3.53,1.04,'#3b5f78',.16);
        E(g,3,-4,3.4,2.71,'#ffffe8');E(g,-4,3,1.17,.9,cool);
        L(g,'M-8 -1Q-3 -5 7 -4','#72e9f4b0',1.26);
        g.restore();g.restore();
        L(g,`M-30 6C-13 ${top} 6 ${top-3*open} 24 2`,ink,3.17);
        L(g,`M-22 8Q1 ${bottom+3} 17 4`,'#ffe9b6',1.24);
        L(g,`M-32 1Q-12 ${top-9} 12 ${top-2}`,'#bbf9ef',1.31);
        L(g,'M-33 11Q-57 14 -64 23M23 1l14 -7M27 4l8 -2',ink,.94);
        g.restore();
    }
    // Light patches around the tubercles and little collars of barnacles.
    function stone(g,x,y,k,i){
        put(g,x,y,k,-.09+.18*sin(i));
        E(g,1,2.1,7.3,3.68,'#09223eac');
        D(g,'M-7 0Q-5 -6 -1 -6Q5 -8 7 1Q1 4 -7 0','#7ca4ae','#1a3855',1.03);
        L(g,'M-6 0Q-4 -6 1 -6L4 -5',i%3?cool:cream,1.92);
        E(g,0,-3.3,2.83,1.61,ink);
        D(g,'M-2 -2L-4 0L1 -1L4 2L2 -2Z','#dbdfbf');
        g.restore();
    }
    function rostrum(g,t,open,look){
        // Mouth with a rolled upper lip and a deepening shadow at the hinge.
        D(g,'M570 -9Q492 20 448 15Q385 12 332 33Q339 19 382 15Q478 12 556 -19Z','#152238');
        L(g,'M532 -13C485 22 393 2 335 28L328 33',ink,4.2);
        L(g,'M348 32Q392 17 433 20Q497 18 514 5','#ffeabb',2.24);
        L(g,'M360 16Q403 6 446 8M465 6L483 2M323 37L334 36','#a7fff5',1.43);
        L(g,'M407 27L446 26M374 30L393 28M460 23L497 16','#a96d56a8',1.32);
        for(let i=0;i<12;i++){
            const x=356+14*i,y=-8-13*cos(i*.44)-.12*(x-376);
            stone(g,x,y,.43+.38*(1+sin(11*i)),i);
        }
        for(let j=0;j<8;j++){
            const x=189+j*38,y=-92+.146*(x-195)+22*sin(.19*j);
            stone(g,x,y,.4+.29*(1+cos(57*j)),j);
        }
        eye(g,t,open,look);
    }
    function throat(g,mid){
        const pale=`M541 -11Q498 13 404 16Q370 21 330 39C295 64 291 56 258 66
            Q216 82 167 103Q67 148 -76 113Q-176 87 -251 ${mid*.48+86}L-184 212L402 231L550 83Z`;
        g.save();g.clip(D(g,pale,R(g,354,19,379,161,'#ffe4ae','#f3deaf','#b2d3cb','#60a1b6','#355585')));
        const r=rnd('throat');
        for(let i=0;i<23;i++){
            const x=525-7.7*i,y=13+.71*i,b=202+i*2.7;
            const path=`M${x} ${y}C${429-i*11} ${87-i*2.17} ${302-i*19} ${b-3.1*i} ${-119-i*8} ${b-6.37*i}`;
            L(g,path,'#44758ab0',2.15);
            put(g,-.1,-2);L(g,path,'#fff6d8cc',1.5);g.restore();
        }
        for(let i=0;i<928;i++){
            const x=535-572*r(),y=16+165*r();
            dab(g,x,y,.53+r()**3*9,.51+r(),i%3?'#ffffce55':'#27324e26',-.27);
        }
        D(g,'M39 107Q193 151 299 117Q198 167 28 169Z','#2e447a4d');
        g.restore();
    }
    function markings(g,m,t,close){
        const {back,bank}=m;
        const r=rnd('an old salt');
        // Pigment stays on the animal as the spine bends.
        for(let i=0;i<(close?7900:3470);i++){
            const x=536-r()*1146,b=back(x),y=b-150+327*r();
            const patch=fbm(x*.015,(y-b)*.034);
            const k=.48+r()**3*3.42;
            const c=patch>.095?'#6fd7d644':patch<-.07?'#040a2438':'#8bb4bc3b';
            dab(g,x,y,k*(1+4*r()),k*.44,c,Math.sign(x)*.21+.21*sin(x*.02+i*.16));
        }
        for(let i=0;i<760;i++){
            const x=508-r()*1061,p=r(),y=back(x)-34+32*cos(.011*x)+30*sin(.005*x)+p*p*74;
            const k=.24+r()**3*2.85,light=i%5===1;
            E(g,x,y,k*1.65,k,light?'#f7f6c4a6':'#75d9cf87',.029*x*.016);
            if(i%5===0)E(g,x+k,y+k,k*.7,k*.43,'#c3e3dd83');
        }
        for(let i=0;i<13;i++){
            const x=95-i*39;
            const y=back(x)+17+33*sin(.014*x+1.23);
            L(g,`M${x} ${y}q-21 -12 -61 -9m41 4l-19 -1`,'#194877',2.26);
        }
        // A broken chain of lights, a different colour from the silver scars.
        for(let i=0;i<69;i++){
            const x=431-i*13.9,y=back(x)-39+29*sin(.009*x-.7)+15*bank+11*sin(1.9*i);
            const k=1.33+1.62*cos(i*71)**2;
            const gleam=(.5+.5*cos(i*.55+3.46*t))**4;
            glow(g,x,y,12+11*gleam,'#ffb4308e');
            E(g,x,y,k*1.21,k*.89,cream);
            if(i%5===0)Harbour.gold(g,x,y,3.1+11*gleam);
        }
    }
    function draw(g,t,x,y,k,pitch,open=1,look=0,close=false){
        const m=spine(t),{tip,mid,a,bank}=m;
        put(g,x,y,k,pitch);
        fin(g,m,false);
        flukes(g,m);
        const stock=(u,v)=>[m.x+u*cos(m.hinge)-v*sin(m.hinge),tip+u*sin(m.hinge)+v*cos(m.hinge)];
        const h=12*bank;
        const body=`M${stock(-3,-8)}C${stock(96,-21)} -463 ${mid-32} -362 ${mid*.68-61}
            Q-342 ${mid*.69-72} -343 ${mid*.71-94}Q-307 ${mid*.67-91} -287 ${mid*.53-78}
            C-127 -112 76 ${-171+h} 267 ${-124+h}Q288 ${-129+h} 312 ${-108+h}
            C372 ${-96+h} 450 -66 505 -38Q535 -26 528 -6
            C517 52 401 113 288 ${141-h}Q119 ${195-h} -86 133
            C-216 98 -284 ${mid*.54+57} -382 ${mid*.84+34}Q-451 ${mid+29} ${stock(12,14)}Q${stock(-8,11)} ${stock(-3,-8)}Z`;
        g.save();g.clip(D(g,body,R(g,0,-157,0,172,'#52d3cb','#31819a','#264a74','#183462','#172143','#204871','#5695af'),ink,3));
        D(g,`M-658 ${tip+17}C-476 ${mid-16} -173 -61 19 -67Q287 -98 466 -29
            Q286 -83 173 -24Q234 -43 262 -31Q125 -6 58 31Q92 6 96 -9
            C-78 3 -196 36 -349 ${mid*.77+6}L-611 ${tip+24}Z`,'#468fa148');
        D(g,`M-614 ${tip+6}Q-219 ${mid-14} -84 32C91 98 220 0 306 4
            Q209 9 127 89L156 57Q31 111 -87 78Q-313 51 -491 ${mid+10}Z`,'#09162e54');
        D(g,'M-438 -57C-291 -102 -68 -104 55 -108Q172 -132 267 -117L413 -38Q247 -96 121 -82L178 -96Q0 -84 -52 -57L-4 -80Q-157 -66 -362 -17Z','#8affdc28');
        markings(g,m,t,close);
        throat(g,mid);
        rostrum(g,t,open,look);
        L(g,`M${stock(46,8)}Q-380 ${mid+24} -257 ${mid*.55+43}M-340 ${mid*.68-76}L-299 ${mid*.66-63}`,'#8dc1bf',2.1);
        L(g,body,'#9bfff1aa',6.9);
        g.restore();L(g,body,ink,1.94);
        L(g,`M-272 ${mid*.48-82}C-91 -119 88 ${-163+h} 261 ${-123+h}M316 ${-105+h}Q390 -80 442 -63`,cool,3.46);
        D(g,`M247 ${-127+h}q17 -14 33 4l-21 3Z`,ink);
        L(g,`M242 ${-128+h}q14 -13 26 -5`,cool,2);
        fin(g,m,true);
        g.restore();
    }
    return {draw,spine,eyeX,eyeY};
})();
