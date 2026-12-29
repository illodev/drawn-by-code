// The camera passes the mast, travels down the sail and runs ahead of
// the bow. The main truck and the carved gull use the same deck axes.
const Packet=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const {sky,cumulus,light,veil,rush}=Daybreak;
    const {sails,spar,cord,bead}=Rig;
    function roll(t){return -.027+.021*sin(t*1.76)+.007*cos(t*3.1)}
    function signal(g,t,u){
        const dx=1057*u,dy=-101*u;
        const [a,b]=sky(g,t,dx,dy,1016,472,.18);
        cumulus(g,411-dx*.56,642+dy,.97,1);
        cumulus(g,1434-dx*.63,791+dy,1.16,0,-1);
        cumulus(g,2314-dx*.57,532+dy,.97,1,-1);
        light(g,a,b,.85);
        for(let j=0;j<11;j++){
            const x=-571+j*158+t*(410+93*sin(8*j));
            Mail.letter(g,t,x,461-146*sin(1.47*t-j*.61)+92*sin(14*j),.28+.106*cos(9*j),-.163*cos(t*2.7+j),1,j*4);
        }
        const x=2253-1666*u-195*sin(u*PI),y=313-111*u-478*s(.67,1.13,u)+19*sin(t*2.4);
        put(g,x,y,2.38,roll(t-79/24));
        g.translate(-64,777);
        sails(g,t-79/24,true);g.restore();
        veil(g,327-544*t,629,1.36,.41);
        cumulus(g,71-1102*u,1054+dy,1.7,2);
        for(let i=0;i<4;i++){
            const v=t*.31+.166-.156*i;
            const x=-269+2003*v+565*v*v;
            const y=243+117*i+204*sin(v*4.35)-372*v+23*sin(13*t+i);
            if(x>-411&&x<1970)Mail.letter(g,t,x,y,1.19-.184*i+.46*sin(v*4),.26*cos(v*5.5)-.08,1,1+i);
        }
        rush(g,t,1.22);
        glow(g,a,b,410,'#ffb56444');
    }
    function canvas(g,t,u){
        const [a,b]=sky(g,t,723*u,-122*u,1420,477,.41);
        cumulus(g,1573-211*u,509,1.21,1,-1);
        cumulus(g,223-304*u,794,.98,0);
        const sink=s(-.39,1.33,u);
        put(g,802-121*u,653-437*sink,2.21+.53*u,roll(t)+.031);
        g.translate(107,422);sails(g,t,true);g.restore();
        light(g,a,b,.84);
        glow(g,834,427,559,'#ffbd371e');
        veil(g,2501-1745*t,810,1.53,.39);rush(g,t,.78);
    }
    // Trace back to where the keel was when it threw each droplet.
    function wake(g,t,near){
        const r=rnd(18581);
        for(let i=0;i<(near?671:286);i++){
            const period=(near?.89:1.55)+.51*r();
            const v=(t/period+r())%1,a=v*period;
            const x=332-(317+412*r())*a-73*r();
            const y=25+23*r()-(75+129*r())*a+146*a*a+22*sin(3.4*(t-a));
            const k=.66+2.55*r()**4;
            const bright=sin(PI*v)**.71;
            const color=i%4?'#fff5b4':'#ffb152';
            alpha(g,bright,()=>{
                E(g,x,y,k*1.65,k*.64,color,.28-.82*a);
                if(i%23===0)Harbour.gold(g,x,y,k*3.1);
            });
        }
    }
    function journey(t){
        return {x:530+151*t,y:726-23*t+25*sin(2*t+.45),k:.795,angle:roll(t+158/24)};
    }
    function figure(g,t,u){
        const dx=1418*u,dy=52*sin(PI*u);
        const [a,b]=sky(g,t+9,dx,dy,1316,279,.17);
        cumulus(g,1188-.39*dx,697+dy,.95,0);
        cumulus(g,2047-.39*dx,571+dy,1.08,1,-1);
        cumulus(g,618-.56*dx,814+dy,1.39,1);
        light(g,a,b,.42);
        // Haze in front of the hull moves more quickly than the sky.
        const x=401+214*t+122*sin(t*1.16),y=370+103*sin(2.12*t-1.11);
        const T=t+79/24;
        put(g,x,y,2.88,roll(T));
        g.translate(-451,73);
        Keel.draw(g,T,true);
        wake(g,t+.32,true);
        g.restore();
        for(let i=0;i<5;i++){
            const h=1004+66*sin(5*i);
            cumulus(g,1157*i-1246*t,h,1.29,i%2?0:2,i%2?-1:1);
            veil(g,521+1157*i-1396*t,h-286,1.62,.76);
        }
        rush(g,t,1.73);light(g,a,b,.57);
        glow(g,x+94,y-41,447,'#ffb44247');
    }
    function cross(g,t,u){
        const dx=887*u,dy=39*u;
        const [a,b]=sky(g,t,dx,dy,1330,356,.21);
        cumulus(g,255-.31*dx,413+dy,1.19,1);
        cumulus(g,1762-.41*dx,446+dy,.88,1,-1);
        cumulus(g,821-.47*dx,612+dy,.86,0);
        cumulus(g,1370-.51*dx,756+dy,.74,0);
        light(g,a,b,.63);
        const {x,y,k,angle}=journey(t);
        for(let i=0;i<18;i++){
            const px=175*i-1451+373*t,py=576+123*sin(i*19+.65*t)+29*cos(i+9*t);
            if(px>-80&&px<1680)Mail.letter(g,t,px,py,.162+.07*sin(8*i),-.13+.17*sin(6*t+i),1,i);
        }
        put(g,x,y,k,angle);
        Keel.draw(g,t+158/24,false);
        wake(g,t+3.6117,false);
        g.restore();
        veil(g,x-364,y+65,.93,.64);
        for(let i=0;i<4;i++){
            cumulus(g,1355*i+83-536*t,1081+121*cos(i*12+4),1.18,2);
            veil(g,1355*i+587-581*t,842+39*cos(i*5),1.77,.66);
        }
        light(g,a,b,.65);
        rush(g,t,1.09);
        for(const [j,z] of [[0,.61],[1,.48],[2,.89]]){
            const px=-271+812*t-427*j,py=714+87*sin(t*2.7+j)+21*cos(j+11*t)-93*t;
            if(px>-229&&px<1862)Mail.letter(g,t,px,py,z,-.139+.162*cos(t*3),1,3*j);
        }
    }
    // Single-masted cutters escort the packet to the coast. Their tops
    // and keels all travel in the same local basis, even in a long shot.
    function escort(g,t,i,k,x,y){
        put(g,x,y,k,-.09+.052*sin(t*2.3+i));
        const ink='#492439',rope='#7e4131',gold='#ffd46a',white='#ffefb6';
        const blue=i%3===0;
        const cutter=i===4||i===0||i===2;
        if(cutter)g.scale(1.13,.862);
        if(i===3)g.scale(.94,1.08);
        cord(g,[-217,-72],[9,-387],24,2.38);
        cord(g,[304,-103],[8,-387],13,2.46);
        spar(g,11,-22,11,-426,13);
        spar(g,130,-27,308,-104,8);
        Rig.flag(g,t+i,-1,-419,.62);
        bead(g,10,-422,10);
        const wind=sin(4.7*t+i);
        if(cutter){
            spar(g,-21,-148,-139,-353,8);
            cord(g,[-141,-353],[10,-401],12,2.1);
            D(g,`M-145 -356Q${-127+wind*12} -222 -236 -99L10 -67Z`,
                R(g,-199,-188,-12,-121,'#9b4134','#ffcb71','#ffe39b','#e38d49'),ink,3.8);
            for(let j=0;j<7;j++){
                L(g,`M-145 -355Q${-136+wind*9+16*j} -211 ${-212+34*j} ${-96+4*j}`,'#903421ac',1.8);
            }
            L(g,'M-218 -108L-8 -81M-210 -125L-21 -99','#c3372e',6.9);
            cord(g,[-238,-99],[-213,-58],9,2.4);
        }else{
            const main=`M0 -378Q${-190+13*wind} -278 -216 -86Q-91 -84 2 -64Z`;
            D(g,main,R(g,-201,-176,0,-179,blue?'#2d455f':'#a02e37',blue?'#65aeac':'#f46634',
                blue?'#f5e797':'#fbb447',blue?'#437581':'#ba372d'),ink,3.8);
            for(let j=0;j<7;j++){
                const a=j/7;
                L(g,`M0 -376Q${(-178+13*wind)*a} -237 ${-202*a} ${-65-17*a}`,'#6624328c',1.9);
            }
            L(g,'M-196 -102L-7 -79L-8 -350',white,6.6);
            E(g,-73,-168,39,39,white);
            D(g,'M-107 -178Q-85 -180 -73 -164Q-58 -184 -38 -183Q-63 -173 -73 -143Q-87 -167 -107 -178',blue?'#1e5361':rope);
            cord(g,[-216,-86],[-212,-75],0,2.44);
        }
        D(g,`M22 -375Q${202+16*wind} -219 264 -116L39 -57Q${68+14*wind} -192 22 -375`,
            cutter?R(g,29,-201,250,-128,'#902e34','#ff7a39','#e85a2c'):R(g,29,-201,250,-128,'#c1674e','#ffda7c','#fff4bd','#ffd591'),ink,3);
        L(g,'M59 -77L239 -121M54 -88L224 -131',rope,2.17);
        for(let j=0;j<5;j++){
            L(g,`M30 -358Q${79+15*j} -186 ${72+42*j} ${-67-11*j}`,'#9a2c2459',1.3);
        }
        cord(g,[39,-57],[47,-32],0,2.7);
        cord(g,[264,-116],[281,-96],0,2.7);
        const dice=rnd('flying cutter '+i);
        for(let j=0;j<390;j++){
            const x=(dice()-.5)*291;
            const y=-95-dice()*(208-abs(x)*1.31);
            if(x<0&&cutter)continue;
            dab(g,x,y,1+dice()*4,.8,j%2?'#77323242':'#ffffc481',-.42);
        }
        D(g,'M-176 -59L-166 -94L-94 -90L-69 -52Z',rope,ink,3.6);
        for(let j=0;j<4;j++)B(g,-162+j*18,-82,12,16,white);
        L(g,'M-178 -95L-83 -89',ink,6.1);
        L(g,'M-236 -88Q-22 -35 224 -78',ink,3.46);
        for(let j=-10;j<11;j++){
            const y=-57-.24*j*j;
            L(g,`M${j*21} ${y}v27`,ink,3.35);
        }
        D(g,'M-238 -76Q-60 -29 233 -63Q180 40 -66 23Q-204 18 -238 -76',
            R(g,3,-77,7,23,'#0e1e3e','#29627a','#152643','#c64924'),ink,4);
        L(g,'M-225 -63Q-38 -19 221 -51',gold,5.5);
        L(g,'M-209 -47Q-42 14 168 -29','#5ea2a8',3.3);
        L(g,'M-212 -67Q-53 -23 218 -56',white,2.41);
        for(let j=-4;j<5;j++)bead(g,38*j,-19-.024*j*j*19,7.36);
        g.restore();
    }
    const group=[
        [1174,224,.177,72],[1476,412,.23,87],[854,642,.199,105],
        [227,308,.34,123],[-247,439,.39,126],[8,652,.58,159]
    ];
    function course(t,j){
        if(j===-1)return {x:524+t*177,y:521-35*t+11*sin(1.81*t),k:.414};
        const [x,y,k,v]=group[j];
        return {x:x+v*t,y:y-33*t*k+sin(2.01*t+j)*21*k,k};
    }
    function breeze(g,t,x,y,k,i){
        const r=rnd('wake '+i);
        put(g,x,y,k);
        for(let j=0;j<194;j++){
            const v=(r()+t*(.36+.17*r()))%1;
            const x=-63-1211*v,z=38+308*v*v+67*v*sin(5.3*v+i*.7)+v*(r()-.5)*105;
            const w=2+r()*13;
            alpha(g,1-s(.29,1,v),()=>{
                E(g,x,z,w,w*.43,j%2?'#ffeb91a6':'#fffbe6',-.32*v);
                if(j%14===0)Harbour.gold(g,x,z,1.9*w);
            });
        }
        g.restore();
    }
    function fleet(g,t,u){
        const dx=511*u,dy=78*u;
        const [a,b]=sky(g,t+23,dx,dy,1223,354,.14);
        cumulus(g,369-dx*.18,547+dy,.95,0);
        cumulus(g,1412-dx*.18,727+dy,.84,0,-1);
        cumulus(g,1964-dx*.23,432+dy,.99,1,-1);
        for(let i=0;i<5;i++){
            const {x,y,k}=course(t,i);
            breeze(g,t,x,y,k*.77,i);
            escort(g,t,i,k,x,y);
            if(i===2){
                light(g,a,b,.56);
                cumulus(g,-104-.29*dx,468+dy,1.03,1);
                cumulus(g,1102-.41*dx,772+dy,.88,0,-1);
            }
        }
        for(let j=0;j<29;j++){
            const k=.061+.075*(1+sin(2*j));
            const x=1711-116*j+306*t+62*sin(41*j);
            const y=608-83*u+178*sin(j+1.26*t)+26*cos(.009*x+9*t);
            if(x>-56&&x<1656)Mail.letter(g,t,x,y,k,.27*cos(2*t+j),1,j*4.25);
        }
        const {x,y,k}=course(t,-1);
        breeze(g,t,x-58,y+16,.622,-1);
        put(g,x,y,k,-.08+.036*sin(1.69*t));
        Keel.draw(g,t+238/24,false);g.restore();
        light(g,a,b,.47);
        cumulus(g,612-dx*.76,971+dy,1.38,1);
        const lead=course(t,5);
        breeze(g,t,lead.x,lead.y,lead.k*.77,5);
        escort(g,t,5,lead.k,lead.x,lead.y);
        cumulus(g,1528-dx*.94,875+dy,.92,2,-1);
        cumulus(g,2039-dx*.94,914+dy,1.19,1,-1);
        for(let i=0;i<3;i++)veil(g,-76+i*898-488*t,831+122*sin(i*8),1.69,.67);
        cumulus(g,354-439*t,1003+dy,1.36,2);
        rush(g,t,.74);
        const hush=s(.55,.89,u);
        glow(g,a,b,199+hush*497,'#ffe8746c');
        alpha(g,hush,()=>glow(g,a,b,843,'#ffb13c40'));
    }
    return {signal,canvas,roll,figure,cross,journey,fleet,course,group};


})();
