// The light over Mara's shoulder. The line and pins are the ones on
// the old chart in the sorting room. Here the ink is seen up close.
const Route=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const {traveller,yard,chartRoomEdge}=Delivery;
    const {motes,wood,edge}=Postern;
    const ink='#492636',deep='#273546',yellow='#ffe49c',white='#ffffdb';
    function notice(g,t,u){
        const flash=s(.04,.57,t),eyes=s(.18,.37,t),lift=s(.32,1.08,t);
        const hold=s(.86,1.67,t);
        const p=Delivery.meeting(78/24).vera;
        p.x=602+69*lift+26*u;
        p.y=458-39*lift+9*sin(3.13*t)+11*hold;
        p.tilt-=.192*lift-.055*hold;
        p.open=.91+.09*eyes;p.look+=.96*eyes-.38*hold;p.side=.79+.26*eyes;
        p.brow+=1.69*lift;p.wind+=.1*sin(4*t)+.21*hold;
        p.smile-=.59*s(.12,1.02,t);p.breath+=.44*s(.35,1.24,t);
        yard(g,t+6.6,-53-39*u);
        chartRoomEdge(g,1224-58*u,39,1.39);
        B(g,0,0,1600,900,'#10123d2b');
        traveller(g,t+6.54,u,p,4.96+.26*u,1+.84*flash);
        glow(g,1234,394,693+177*flash,'#ffb23544');
        alpha(g,flash,()=>{
            glow(g,1388,328,944,'#ffd26772');
            glow(g,1131,274,513,'#ffb03635');
        });
        motes(g,t+28.25,1.33);
    }
    const pins=[[85,624],[229,461],[392,348],[502,146]];
    // Each quadratic is evaluated in chart coordinates even during the pan.
    const via=[[210,569],[248,353],[504,256]];
    function trace(t){
        const v=clamp(t)*3,i=min(2,Math.floor(v)),a=v-i,b=1-a;
        return pins[i].map((p,j)=>b*b*p+2*a*b*via[i][j]+a*a*pins[i+1][j]);
    }
    function port(c,x,y,k,kind){
        put(c,x,y,k);
        for(let i=0;i<6;i++)L(c,`M${-21+i*4} ${i*2-1}q9 -3 17 0t14 0`,'#733825',.81);
        if(kind===1){
            D(c,'M-24 0L-15 -9H15L27 -15L16 0Z',dim,ink,1);
            D(c,'M-21 -10Q-9 -21 -7 -38L-8 -12M-5 -39Q9 -31 17 -16L-5 -11',yellow,ink,1.2);
            L(c,'M-6 0V-45l14 3 -14 2',ink,1.33);
            L(c,'M-17 -6L16 -7',yellow,.8);
        }else{
            D(c,'M-17 1Q-9 -10 -7 -7L-4 -28H4L7 -7L17 2Z',yellow,ink,1.1);
            D(c,'M-6 -26V-34L0 -41L6 -34V-26ZM-6 -13L5 -19L6 -14L-7 -8Z',dim,ink,.88);
            B(c,-3,-33,6,5,white);
            L(c,'M-18 -26L-8 -30M8 -30L28 -25M9 -33L28 -38M-8 -33L-21 -36',ink,.78);
        }
        c.restore();
    }
    const dim='#9a3e26';
    function inkwork(c){
        const r=rnd('hydrographer');
        Delivery.chart(c);
        // Coast hatching, wavelets, shoals, folded fibres and scales.
        for(let i=0;i<157;i++){
            const x=34+r()*493,y=45+697*r();
            if(Math.hypot(x-160,y-287)<109)continue;
            put(c,x,y,.41+r()*.64,-.03+.048*r());
            for(let j=0;j<2+(i%3);j++)L(c,`M${r()*10} ${3*j}q4 -3 9 0t10 0`,
                i%4?'#15353c69':'#fff4c187',1);
            c.restore();
        }
        for(const [a,b,n] of [[37,678,15],[492,243,9],[26,68,6],[216,470,5]]){
            for(let j=0;j<n;j++){
                const x=a+r()*54,y=b+r()*68;
                put(c,x,y,.33+r()*.79);
                D(c,'M-12 0L-6 -6L-1 -16L9 0L-2 -3Z','#af7544a8','#77403a',.91);
                L(c,'M-1 -14L-3 -7L3 -5M0 -10L4 -6','#fee296',1.33);c.restore();
            }
        }
        port(c,119,612,1.24,0);port(c,305,251,.8,1);port(c,471,406,.69,1);
        port(c,454,144,.89,0);port(c,114,426,.79,1);port(c,362,611,.9,1);
        for(let j=0;j<2;j++)for(let i=0;i<98;i++){
            const x=22+544*j,y=26+i*7.7;
            B(c,x,y,4,7.7,i%2?ink:'#f7c477');
            if(i%5===0)L(c,`M${x} ${y}h${j?-6:11}`,ink,.91);
        }
        for(const x of [203,395]){
            L(c,`M${x} 23l-2 268 3 217-3 274`,'#55233740',1.6);
            L(c,`M${x+1} 23l-2 268 3 217-3 274`,'#fffada56',1.6);
        }
        for(let i=0;i<8;i++){
            const y=28+105*i;
            for(let j=0;j<9;j++)L(c,`M28 ${y+j}l${r()*20} ${-r()*5}`,'#74302960',.76);
        }
        scumble(c,1.73,1.54);
    }
    function tack(g,x,y,warm){
        put(g,x,y);
        E(g,6,9,14,10,'#331a2fa3',.52);
        E(g,0,1,9,9,ink);
        E(g,0,0,8.5,8.5,R(g,0,-8,0,8,'#ffdb83','#c97c33','#551f1e','#fad18b'));
        E(g,-1,-1,6.6,6.5,R(g,-4,-7,4,3,'#ffb862','#c33517','#771426'));
        E(g,-4,-4,2.1,1.58,white,-.69);
        L(g,'M-3 3Q1 7 5 2','#ff7a26',.9);
        alpha(g,warm,()=>{
            glow(g,0,0,53,'#ffaf17fa');E(g,0,0,6,6,white);
            Harbour.gold(g,0,0,17);
        });g.restore();
    }
    function line(g,t,u){
        const v=s(.068,.92,u),flow=s(.039,.89,u);
        const [tx,ty]=trace(v);
        const k=2.27+.54*u;
        const x=562+545*v,y=532-191*v;
        B(g,0,0,1600,900,'#452133');
        put(g,x,y,k,-.106+.178*u);
        g.translate(-tx,-ty);
        plate('oak · chart wall',-477,-264,1605,1465,1.17,c=>{
            const r=rnd('chart wall');
            for(let i=0;i<11;i++)wood(c,r,-459+i*146,-239,1442,148,true,true);
            scumble(c,2,1.32);
        }).draw(g);
        Balance.shelves(g,-1749,41,1);
        Balance.shelves(g,638,-226,1);
        plate('chart · ink',-41,-36,674,896,3.54,inkwork).draw(g);
        const pts=Array.from({length:151},(_,i)=>trace(flow*i/150));
        const trail='M'+pts.join('L');
        for(const [w,col] of [[16,'#ff980c31'],[8,'#ffbd2d6c'],[4,'#ffcc42'],[1.47,white]])L(g,trail,col,w);
        const head=trace(flow);
        for(const [i,p] of pins.entries())tack(g,...p,s(i/3-.016,i/3+.017,flow));
        glow(g,...head,77,'#ff851bd7');glow(g,...head,36,'#ffda51f9');
        Harbour.gold(g,...head,16+6*sin(12*t));
        for(let j=0;j<68;j++){
            const a=(t*1.63+j*.721)%1;
            const q=flow-a*.14;
            if(q<0)continue;
            const [px,py]=trace(q);
            E(g,px+a*26*cos(j*22),py+a*28*sin(j*27),1.69-a,1.4-a,white);
        }
        g.restore();
        B(g,0,0,1600,900,R(g,0,0,1600,900,'#130d304b','#0a1c420c','#6e323440'));
        motes(g,t+29.91,1.13);
        const flare=s(.862,1.075,u);
        glow(g,x,y,180+flare*914,'#ffd0518d');
        alpha(g,flare,()=>{glow(g,1107,341,570,'#ffea82');glow(g,1107,341,223,white)});
    }
    function both(g,t,u){
        const v=s(.11,1.28,t),hear=s(.24,.57,t),lift=s(.39,1.39,t);
        Delivery.chartRoom(g,-513-72*u,-239,1.23);
        Delivery.map(g,811-49*u,-107,1.34);
        B(g,0,0,1600,900,'#34204070');
        put(g,0,-94);
        Delivery.jamb(g,1468-64*u,1,1.18);g.restore();
        g.save();g.beginPath();g.rect(1495-64*u,0,321,912);g.clip();
        B(g,1390,0,288,901,R(g,1430,0,1600,603,'#f08970','#ffdd88','#fee6ac'));
        Daybreak.cumulus(g,1324-73*u,734,.822,0);
        g.restore();
        put(g,1600,0,-1,0,1);
        Keeper(g,1253+57*u-34*v,369+13*sin(3*t)-26*v,2.13,39+t,.39+.28*v,-.87+.31*hear,
            .026+.165*v,Harbour.blink(t,.49),.07-.11*v,-.39-.12*v,.03,
            {eyes:1.04-2.33*hear,slope:-.03,sun:.91});
        g.restore();
        glow(g,438,347,380,'#ffb64427');
        const p={x:981+29*lift-77*u,y:397-33*lift+7*sin(4*t),tilt:-.087-.14*lift,
            look:.21+.78*hear,side:.97,wind:1.04+.19*v,smile:.12+.5*lift,breath:.29-.22*v,
            open:1-.26*s(.62,.95,t)+.17*lift,brow:.56-.9*v,sweep:.24*sin(4*t)};
        traveller(g,t+20,u,p,3.54+.15*u,1.55);
        glow(g,1388,197,774,'#ffdc7778');
        glow(g,1460,542,844,'#ffab5036');
        motes(g,t+61,1.23);
        for(let i=0;i<6;i++){
            const {x,y,a}=petalTrack(t,i);
            if(a<0)continue;
            put(g,x,y,1.31+sin(7*i)*.48,a*6,.83+.4*sin(11*a+i));
            Reply.petal(g,1.44,.2,i%3);
            g.restore();
        }
    }
    // Two petals cross the hair. The lower group passes below the
    // collar, clear of the instant when the smiles start.
    function petalTrack(t,i){
        const a=t-.283*i;
        const h=[97,117,616,688,778,845][i];
        return {x:1723-a*1463,y:h-63*sin(4*a+i),a};
    }
    return {notice,line,trace,pins,both,petalTrack};
})();
