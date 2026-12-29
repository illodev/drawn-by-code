// The last envelope on the tray stays behind. The other letters fly
// towards the door, leaving the two people on opposite sides in view.
const Delivery=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const {wood,metal,bolt,edge,lamp,motes}=Postern;
    const black='#28192b',gold='#ffd581',dim='#8d482d',ink='#442634';
    function chart(c){
        // The airborne postal routes are pinned to an old coastal chart.
        const r=rnd('isobaths');
        B(c,-18,-16,617,848,black);
        B(c,0,0,587,801,R(c,0,0,487,768,'#8e7758','#d7ad6e','#a07f56','#ebaf68'));
        B(c,13,16,563,774,R(c,41,182,511,693,'#245260','#4b8381','#406373','#357982'));
        c.save();c.beginPath();c.rect(18,19,553,766);c.clip();
        for(let i=0;i<34;i++){
            const t=i*34;
            L(c,`M0 ${t}H582M${t} 0V797`,'#bceec94a',1);
        }
        for(const [x,y,w,h] of [[48,686,227,138],[217,515,74,129],[395,363,85,41],[538,231,124,186],[58,84,131,72],[393,675,51,19]]){
            put(c,x,y,1,r()*.83);
            const coast=[];
            for(let i=0;i<219;i++){
                const v=i/219*tau,rad=1+.64*fbm(3*cos(v)+x,3*sin(v));
                coast.push([w*rad*cos(v),h*rad*sin(v)]);
            }
            const outline='M'+coast.join('L')+'Z';
            for(const z of [1.31,1.14,1.06,1]){
                put(c,0,0,z);D(c,outline,z===1?'#e7bb78':null,z===1?dim:'#ffeebb80',1.64);
                c.restore();
            }
            for(let j=0;j<w*1.6;j++){
                const v=r()*tau,z=r()**.5*.76;
                dab(c,w*cos(v)*z,h*sin(v)*z,1+r()*7,r()*1.74,j%5?'#5c693c99':'#8c302c',-.75);
            }
            c.restore();
        }
        put(c,160,287,1,.21);
        edge(c,0,0,85,'#f8bc73',3.3);edge(c,0,0,79,ink,1.41);
        for(let i=0;i<8;i++){
            put(c,0,0,i%2?.54:1,i*PI/4);
            D(c,'M-21 -23L0 -103L21 -23L0 0Z','#ffd68a',ink,2);
            D(c,'M0 -102L21 -23L0 0Z',i?'#422431':'#ab3427');c.restore();
        }
        E(c,0,0,12,12,ink);E(c,0,0,7,7,gold);c.restore();
        for(let i=0;i<34;i++){
            const v=i*PI/17;
            L(c,`M${160+86*cos(v)} ${287+86*sin(v)}l${752*cos(v)} ${752*sin(v)}`,'#fcd07855',1);
        }
        for(const path of ['M85 624Q210 569 229 461T392 348Q504 256 502 146','M93 100Q426 34 502 146','M85 624Q269 696 435 671Q520 486 392 348']){
            L(c,path,ink,4);L(c,path,'#ef6343',2.4);
        }
        for(let i=0;i<22100;i++){
            const x=r()*609,y=r()*814;
            dab(c,x,y,.6+8*r()**4,.39+r()**4*1.84,
                fbm(x*.042,y*.038)>.21?'#42233833':i%3?'#5c3b2525':'#ffd78838',r()*1.3);
        }
        c.restore();
        for(const [x,y] of [[85,624],[229,461],[392,348],[502,146],[93,100],[435,671]]){
            E(c,x+3,y+6,10,9,ink);E(c,x,y,8,8,'#a22224');E(c,x-2,y-3,4,3,gold);glow(c,x,y,24,'#ffb83b9e');
        }
        for(const y of [-12,801])wood(c,r,-23,y,622,28);
        for(const x of [-14,584])wood(c,r,x,-12,25,838,true);
        scumble(c,1.62,1.38);
    }
    function map(g,x,y,k){
        put(g,x,y,k);
        plate('chart of the archipelago',-41,-36,674,896,1.22,chart).draw(g);g.restore();
    }
    function polish(g,t,x,y){
        glow(g,x,y,498,'#ff913755');
        glow(g,x,y,185+34*sin(7*t),'#ffb54043');
    }
    function bench(g,x,y,k){
        put(g,x,y,k);
        plate('sorting table',-237,-264,2820,643,.95,c=>{
            const r=rnd(220);
            for(let j=0;j<4;j++)wood(c,r,-229,-41+j*80,2799,81);
            for(const [a,b,z,n] of [[52,-4,1.28,7],[239,41,1.63,9],[1136,1,1.63,6],[1332,4,1.18,13],[1843,3,1.7,6],[2249,26,1.79,4]]){
                Postern.stack(c,r,a,b,z,n);
            }
            for(let j=0;j<54;j++){
                const x=r()*2328,y=r()*127+114;
                dab(c,x,y,39*r(),1.42,'#fff1c538',-.016);
            }
            scumble(c,1.56,1.34);
        }).draw(g);g.restore();
    }
    function chartRoom(g,x,y,k){
        B(g,0,0,1600,900,'#301824');
        put(g,x,y,k);
        map(g,-663,26,1.04);
        Balance.shelves(g,0,0,1);
        map(g,1733,61,1.08);
        Balance.shelves(g,2426,0,1);
        g.restore();
    }
    // Launch from individual slots. As the paper clears the lip, its
    // shadow falls off the shelf and the wings unfold at different rates.
    const birds=[[2,2,1],[3,2,8],[4,2,13],[1,1,16],[2,3,19],[4,3,23],
        [0,2,26],[5,1,27],[3,4,29],[3,1,33],[5,2,37],[5,3,38],
        [1,3,40],[1,2,43],[2,1,46],[4,1,50],[6,2,51],[3,3,54],[0,3,55]];
    function out(n,i){
        const [col,row,start]=birds[i],age=n-start;
        const t=age/24,v=max(0,age-6)/(36+(i%5)*3),rise=s(0,12,age),flick=s(4,17,age);
        const x0=col*243+105+7*sin(21*i),y0=row*174+125-3*cos(i*83);
        const x=x0-33*rise-39*sin(6.1*t)*rise-(910+col*143)*v*v;
        const y=y0-rise*(132+65*sin(5.18*t+i))-321*v*v+201*v*sin(7*i)+47*v*sin(7*t);
        const k=.74+.24*rise+(1.13+.69*sin(2*i))*v*v;
        return {x,y,x0,y0,k,age,t,v,rise,flick,
            phase:t*11.64+i*.79+.09*sin(4*t),tilt:.043*sin(i)+.33*flick*sin(i+4*t)-.22*v};
    }
    function awake(g,t,u,f){
        const n=f-4596,pan=s(.14,1.23,u);
        const x=-102+418*pan,y=-139+152*pan,k=1.07;
        chartRoom(g,x,y,k);
        B(g,0,0,1600,900,R(g,0,0,1473,613,'#1518349b','#64272818','#24344461'));
        const r=rnd('dawn');
        // Light reaches the wood one row ahead of the lifting letters.
        for(let j=0;j<86;j++){
            const px=1431-719*t+277*sin(72*j),py=943*r();
            const w=2+r()*13;
            if(px< -113||px>1721)continue;
            glow(g,px,py,4*w,'#f6983266');
            if(j%4===0)Harbour.gold(g,px,py,w);
        }
        glow(g,1364-543*t,574,662,'#ffb04173');
        const queue=birds.map((_,i)=>({...out(n,i),i}));
        queue.sort((a,b)=>a.k-b.k);
        put(g,x,y,k);
        for(const m of queue){
            const {x0,y0,rise}=m;
            alpha(g,1-rise,()=>E(g,x0,y0+11,78-29*rise,8,'#160d218f'));
            alpha(g,s(-3,4,m.age)*(1-s(6,23,m.age)),()=>{
                glow(g,x0,y0,166,'#ffa32cbb');Harbour.gold(g,x0+19,y0-7,17);
            });
        }
        g.restore();
        bench(g,-264+664*pan,826+181*pan,1.18);
        let front=false;
        for(const m of queue){
            if(m.k>1.13&&!front){
                lamp(g,287+664*pan,835+181*pan,1.22,t,.75);front=true;
            }
            const a=x+m.x*k,b=y+m.y*k;
            if(a+269*m.k< -15||b+229*m.k< -3)continue;
            const {phase,age,tilt,t:v,flick}=m;
            Mail.letter(g,v,a,b,k*m.k,tilt,flick,m.i,{
                phase,left:s(4,13,age),right:s(5,16,age),pitch:.086*flick*sin(phase*.42),
                yaw:.97-.12*flick*cos(phase*.43),foreshorten:.238+.71*m.rise
            });
        }
        if(!front)lamp(g,287+664*pan,835+181*pan,1.22,t,.75);
        motes(g,t+15);
    }
    function cross(g,t,id,start,time,a,b,k){
        const q=t-start,v=q/time;
        if(v<0||v>1)return;
        const x=1600+244*k-(1600+488*k)*v;
        const y=mix(a,b,v)+74*sin(2*PI*v+id)+34*cos(10*q+id);
        const tilt=Math.atan((a-b)/(1600+488*k))+.263*sin(6.6*q+id);
        Mail.letter(g,q,x,y,k*(.93+.069*sin(v*PI)),tilt,1,1.77*id);
    }
    function listen(t){
        const hear=s(.11,.47,t),watch=s(.67,1.17,t),dip=s(.46,.93,t)-s(1.02,1.87,t);
        const attend=s(1.56,2.52,t),draw=s(2.16,3.54,t);
        return {x:935+79*dip-126*attend+23*draw,y:438+51*dip-63*watch+18*sin(2.79*t)-13*attend,
            look:.21-.94*hear+.47*watch-.37*attend,smile:.08+.13*draw,
            tilt:-.208+.071*dip+.253*watch-.079*attend,
            open:Harbour.blink(t,.93)*Harbour.blink(t,2.43),
            nod:-.26+.32*dip+.73*watch-.34*attend,turn:.24-.81*hear+.34*watch-.32*attend,
            voice:.08+.49*watch-.41*draw,eyes:2.86-5.01*watch+2.64*attend};
    }
    function keeper(g,t,u){
        const x=-1303+127*u;
        chartRoom(g,x,-173-34*u,1.13);
        B(g,0,0,1600,900,R(g,0,0,1419,819,'#1b1844a0','#72292852','#3413358b'));
        const r=listen(t);
        cross(g,t,3,-.67,1.55,324,-132,.84);
        cross(g,t,8,-.25,1.96,784,138,.67);
        cross(g,t,9,.19,1.41,98,-138,.95);
        cross(g,t,2,.75,1.92,1012,297,.8);
        Keeper(g,r.x,r.y,2.77+.39*u,19+t,r.smile,r.look,r.tilt,r.open,r.nod,r.turn,r.voice,
            {eyes:r.eyes,slope:.012-.06*s(1.48,2.79,t),sun:.47+.35*s(1.17,2.36,t)});
        glow(g,1330,142,699,'#ffb45636');
        glow(g,311,130,534,'#78f2ff2d');
        lamp(g,-7+156*u,1177,1.55,t+3,.62);
        polish(g,t,178,694);
        cross(g,t,1,-.38,1.08,683,287,2.31);
        cross(g,t,4,.02,1.23,973,541,1.39);
        cross(g,t,11,.47,.97,293,194,2.42);
        cross(g,t,5,1.07,1.24,846,539,1.79);
        cross(g,t,7,1.79,1.35,602,-356,1.37);
        motes(g,t+18.28);
    }
    function frame(c){
        const r=rnd('lighthouse door');
        wood(c,r,-216,-414,275,1773,true,true);
        wood(c,r,-133,-379,168,1735,true);
        wood(c,r,-28,-389,49,1640,true,true);
        B(c,13,-391,11,1662,metal(c,9,0,19,0));
        for(const y of [-47,241,681,999]){
            put(c,-45,y);
            D(c,'M-142 -32L3 -26L38 -52L66 -46L77 46L42 52L4 25L-139 34Z',metal(c,0,-39,0,77),ink,4);
            L(c,'M-132 -29L6 -23L35 -42',gold,3);
            for(let x=-104;x<=3;x+=52)bolt(c,x,0,.98);
            B(c,38,-80,38,151,black);
            B(c,41,-77,32,144,metal(c,41,0,32,0));
            for(const i of [-65,13,51])B(c,40,i,34,4,ink);
            c.restore();
        }
        for(const y of [83,487,830]){
            put(c,-56,y);
            for(let j=0;j<4;j++){
                c.rotate(PI/2);
                D(c,'M-17 0Q-26 -21 0 -62Q22 -29 14 0Z','#467674',ink,2.7);
                L(c,'M-1 -12L0 -47M-1 -25L10 -35M-2 -23L-12 -37',gold,2.4);
            }
            bolt(c,0,0,1.74);c.restore();
        }
        scumble(c,1.86,1.45);
    }
    function jamb(g,x,dir,k){
        put(g,x,0,k*dir,0,k);
        plate('oak jamb',-216,-414,344,1773,1.37,frame).draw(g);
        g.restore();
    }
    function yard(g,t,dx){
        Dusk.sky(g,t+76,1061,32,314,1,.97);
        Current.bank(g,46+dx-18*t,578,.62);
        Current.bank(g,1051+dx-26*t,763,.87,-1);
        Heights.town(g,87+dx,887,.77);
        B(g,0,0,1600,900,R(g,41,0,80,900,'#17243a05','#2286b20e','#11225386'));
    }
    function enter(t){
        const rush=s(-.39,.68,t),duck=s(.35,.8,t)-s(.9,1.72,t);
        const see=s(1.15,1.56,t),settle=s(1.55,2.68,t);
        return {x:475+136*rush-64*duck+169*settle,
            y:426+43*sin(t*4.77)*rush*(1-settle)+132*duck-32*settle+6*sin(3.57*t),
            tilt:-.204+.423*duck+.163*see-.038*settle,look:.72-.86*duck-.54*see+.19*settle,
            open:Harbour.blink(t,.72)*(1-.37*duck),smile:.07+.18*settle,
            brow:1.04-2.37*duck+.55*settle,breath:.17+.26*see-.15*settle,
            wind:.8+.47*duck-.16*settle,sweep:.31*sin(4.23*t)+.64*duck-.22*settle};
    }
    function traveller(g,t,u,r,k,light){
        const o=Movement.pose(139+Math.floor(t*24),t+15.2,'quay');
        Object.assign(o.p,{turn:.037,effort:.09,side:.84,wind:.69,
            awe:.41,seaLight:.83,following:true,...r});
        PortraitCel(g,c=>Stride.portrait(c,r.x,r.y,k,o),
            {lamp:r.x+316-59*u,warm:.61+.37*light,water:.76});
    }
    function vera(g,t,u){
        const pan=91*u;
        yard(g,t,-pan*.31);
        jamb(g,99-pan,1,1.21);
        const x=1213-pan;
        chartRoomEdge(g,x,0,1.28);
        cross(g,t,15,-.63,1.78,475,241,.76);
        cross(g,t,8,.27,1.64,734,218,.99);
        cross(g,t,11,.96,1.87,218,-169,.72);
        const r=enter(t),light=s(.82,2.54,t);
        traveller(g,t,u,r,4.27+.54*light,light);
        glow(g,x-71,326,628,'#ffba643c');
        cross(g,t,5,-.51,1.42,973,466,1.73);
        cross(g,t,19,-.09,1.39,308,113,1.36);
        cross(g,t,12,.147,1.15,647,167,2.37);
        cross(g,t,7,.64,1.81,957,683,1.26);
        cross(g,t,6,1.25,1.34,431,-335,.98);
        lamp(g,1486-166*u,1136,1.59,6+t,-.67+.55*light);
        polish(g,t,1370,777);
        motes(g,21.6+t);
    }
    function chartRoomEdge(g,x,y,k){
        B(g,x,0,1880,932,'#381e2b');
        Balance.shelves(g,x+21,y-117,k);
        B(g,x,0,1600,918,R(g,x,0,x+614,27,'#0c182ca4','#9d372b45'));
        jamb(g,x,-1,k);
    }
    // The camera is now above the tray. Pull one petal away in its
    // own moving coordinates, from the exact position it had at rest.
    function loose(n){
        const lift=s(6,24,n),v=max(0,n-12)/27;
        return {x:-14*lift-9*v+26*sin(v*tau)*lift,
            y:-8*lift-141*v**1.83,rotation:-.81*lift+v*5.36};
    }
    function release(g,t,u,f){
        const n=f-4834,up=s(.32,1.26,u);
        B(g,0,0,1600,900,'#44223b');
        const x=608+83*u,y=432+429*up;
        put(g,x,y,2.4,-.127,6.51);
        plate('mail tray insert',-470,-113,944,371,3.54,Balance.tray).draw(g);
        g.restore();
        put(g,x,y,1,-.127);
        const P=Mail.projection(.71,1,null,.014);
        put(g,-8,16,6.88*.99,.037,6.88*.71);
        D(g,`M${P(-84,-52)}L${P(84,-52)}L${P(84,52)}L${P(-84,52)}Z`,'#5a182958');
        g.restore();
        const m=loose(n);
        Mail.letter(g,t,0,0,6.88,.037,0,0,{
            phase:19+.91*t,left:0,right:0,pitch:.014,yaw:.99,foreshorten:.71,depth:1,curl:1.9,
            flower:(c,a)=>Reply.daisy(c,a,1,(b,size,v)=>{
                put(b,m.x,m.y,1,v+m.rotation,.95+.35*sin(t*9)*s(4,16,n));
                Reply.petal(b,size,0,1);b.restore();
            })
        });
        g.restore();
        const glint=s(.19,.42,t)*(1-s(.53,.96,t));
        alpha(g,glint,()=>{glow(g,x+311,y+19,286,'#ffb837be');Harbour.gold(g,x+298,y+2,57*glint)});
        glow(g,x-230,y-176,605,'#ffcb704d');
        motes(g,t+23.32);
    }
    function meeting(t){
        const look=s(.04,.31,t),follow=s(.18,.69,t),back=s(.7,1.08,t);
        const incline=s(.91,2.07,t),answer=s(1.74,2.96,t),ease=s(2.19,3.54,t);
        const bow=s(1.02,1.51,t)-s(1.57,2.42,t);
        return {
            vera:{x:391+39*follow+39*answer,y:384-13*follow+5*sin(3.12*t)+12*answer,
                tilt:-.019-.106*follow+.083*back+.063*answer,look:.13+.52*look-.47*back,
                open:Harbour.blink(t,1.79)*(1-.088*answer),wind:.58-.21*ease,
                smile:.23+.49*answer,brow:.36+.43*follow-1.42*answer,breath:.21-.16*answer,
                sweep:.31*sin(t*4.12)+.13*answer,side:.92},
            mara:{x:1185-49*incline-19*ease,y:358-5*follow+28*bow+7*sin(2.87*t),
                look:-.78+.48*look-.58*back,tilt:.031+.084*follow-.109*back-.081*bow,
                smile:.13+.49*incline,voice:.071+.15*bow-.13*ease,eyes:1.55-3.24*look+3.89*back,
                open:Harbour.blink(t,1.34),nod:.36*bow,turn:-.45-.17*incline}
        };
    }
    function meet(g,t,u){
        const {mara:r,vera:p}=meeting(t);
        yard(g,t+3.3,-13*t);
        chartRoomEdge(g,734-33*u,19,1.08);
        map(g,1303-37*u,-243,1.14);
        B(g,768,0,918,900,R(g,768,0,1600,311,'#281a32a0','#3d183278','#55182580'));
        glow(g,822,131,636,'#ffbd591c');
        traveller(g,t+3.29,u,p,3.36+.19*u,.92);
        Keeper(g,r.x,r.y,1.68+.107*u,25.25+t,r.smile,r.look,r.tilt,r.open,r.nod,r.turn,r.voice,
            {eyes:r.eyes,slope:.005+.014*sin(t*2.7),sun:.69+.17*sin(2.33*t)});
        bench(g,-158,889,.874);
        lamp(g,1597-58*u,969,1.01,8+t,.14);
        polish(g,t,1510,659);
        const x=837-27*u,y=1099-28*u,k=.74+.017*u;
        Balance.scales(g,395,x,y,k);
        // Keep the notch in the daisy after the second petal comes free.
        Balance.perch(g,395,x,y,k,true);
        const v=t/1.61;
        if(v<1.12){
            const px=902-434*v+131*sin(PI*v*2),py=594-813*v+49*sin(PI*v*2.38);
            put(g,px,py,1.21+.53*sin(v*PI),-2+8.77*v,.86+.48*cos(v*11));
            Reply.petal(g,1,0,1);
            g.restore();
            glow(g,px,py,68,'#ffec8665');
        }
        motes(g,t+25,1.13);
    }
    return {awake,out,birds,keeper,vera,listen,enter,release,loose,meet,meeting,chart,map,chartRoom,chartRoomEdge,jamb,yard,traveller};
})();
