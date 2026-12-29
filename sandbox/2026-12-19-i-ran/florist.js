// The corner florist. The same paint, bouquets and gold leaf return in
// the moving streetscape, the cat's sill and the two sides of the window.
const Florist=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const ink='#332c34',deep='#133840',wood='#19504f',trim='#337469',sun='#f6cc7a';
    const {gold,blink}=Harbour;
    // Clusters are painted on their own small plates. The leaves at the
    // bottom belong to the vessel and the individual stems move above it.
    function bloom(c,r,x,y,k,type){
        put(c,x,y,k,r()*3.14,.69*k+.25);
        const white=type===1,yellow=type===2,pink=type===3;
        const hi=white?'#fffbd9':yellow?'#ffeb69':pink?'#ffb2a1':'#ff7744';
        const low=white?'#e6b889':yellow?'#f88913':pink?'#dd5662':'#cd3226';
        for(let l=0;l<2;l++)for(let i=0;i<10;i++){
            const a=(i+.5*l)*tau/10;
            const x=12*cos(a),y=12*sin(a);
            E(c,x,y,8+r()*4,3.8+r()*2.5,l?hi:low,a);
            L(c,`M0 0L${x*1.52} ${y*1.52}`,l?'#ffeb9b89':low,.98);
        }
        E(c,0,1.3,9.2,8.6,yellow?'#813618':'#ec7822');
        E(c,1,-1,7,6.6,yellow?'#6c2b21':'#ffc03a');
        for(let i=0;i<12;i++){
            const a=i*2.7;
            E(c,6*cos(a),5*sin(a),1.2,1.05,yellow?'#ec8e25':'#ffea70');
        }
        c.restore();
    }
    function posy(g,x,y,k,type,id,tilt=0){
        put(g,x,y,k,tilt);
        plate('florist-pot'+type+'-'+id,-183,-292,366,318,1.19,c=>{
            const r=rnd('pot'+type+'-'+id),metal=id%2;
            E(c,0,1,87,9,'#29202b66');
            D(c,'M-79 -121L-56 -8Q-4 9 56 -7L75 -121Z',R(c,-69,0,72,0,
                ...(metal?['#243d48','#6ca09b','#b0c7a6','#567e81','#27414a']:
                    ['#803b2d','#c45c34','#ed934f','#c95f31','#98472d'])),ink,2.4);
            D(c,'M-74 -106L-67 -73Q-4 -99 61 -80L69 -110Z','#3c263c57');
            L(c,'M-60 -16Q-12 -1 56 -14M-55 -78l7 46','#ffc97b85',2);
            D(c,'M-85 -128Q3 -143 82 -127L79 -100Q12 -88 -84 -99Z',metal?'#519192':'#dd7740',ink,2.3);
            L(c,'M-70 -123Q8 -109 72 -121',metal?'#e7e1ad':'#ffaf59',4);
            E(c,-2,-128,82,12,'#2b3935');
            for(let i=0;i<300;i++){
                const y=-6-r()*111;
                dab(c,(r()-.5)*(111-y*.23),y,r()*4,.8+r(),i%3?'#1e2b3445':'#ffd58459',r()-.41);
            }
            for(let i=0;i<129;i++){
                const a=(r()-.5)*3.79,b=44+r()*114;
                const x=b*sin(a),y=-114-b*cos(a)*.87;
                const dx=23*sin(a),dy=-7*cos(a),sx=x*.26;
                const col=['#123d38','#245d45','#3e8042','#8dae45','#adbf57'][Math.floor(r()*4.74)];
                D(c,`M${sx} -122Q${x*.7-32*cos(a)} ${y+dy} ${x} ${y}
                   Q${x*.69+18*cos(a)} ${y+14+dx} ${sx} -122`,col);
                L(c,`M${sx} -122Q${x*.61} ${y+10} ${x*.86} ${y+4}`,'#b0c6667c',1.31);
            }
            for(let j=0;j<20;j++){
                const a=2.85*(r()-.5),d=37+100*r();
                const x=sin(a)*d,y=-132-cos(a)*d;
                bloom(c,r,x,y,.54+r()*.61,j%6===5?1:type);
            }
            for(let j=0;j<140;j++){
                const a=r()*PI,d=130*r();
                dab(c,cos(a)*d,-128-sin(a)*d,1+3*r(),1+r(),r()>.39?'#fff09b9a':'#173d30ba',a);
            }
            scumble(c,1.55,.91);
        }).draw(g);g.restore();
    }
    function pilaster(c,x,width,h){
        B(c,x,0,width,h,deep);B(c,x+3,0,width-6,h,wood);
        for(const [a,w,col] of [[5,5,'#457f66'],[12,2,'#90a77b'],[17,3,'#163a40'],[width-12,7,'#102e38']])B(c,x+a,0,w,h,col);
        for(const y of [81,h-83,h-79,h-20]){
            B(c,x-4,y,width+9,13,deep);B(c,x-6,y-3,width+12,5,trim);B(c,x-5,y-3,width+11,1.5,'#d7ad64');
        }
    }
    function vine(c,x,y,scale,sy=1){
        put(c,x,y,scale,0,sy*abs(scale));
        L(c,'M0 201V0H226M0 146Q19 27 147 0M6 191C62 165 51 115 24 117Q5 122 22 137M119 28C119 73 195 30 157 19Q145 18 143 30','#eab963cd',2.4);
        for(let i=0;i<6;i++){
            put(c,9+4*i*i,104-27*i+i*i,1,.24*i);
            D(c,'M0 0Q-16 -5 -8 -20Q1 -10 0 0M5 8Q22 8 21 -10Q10 -7 5 8','#ffdb83c4');
            c.restore();
        }
        E(c,29,30,11,11,'#ebbc6a');E(c,31,29,7,7,wood);
        c.restore();
    }
    function awning(c,red=true){
        const shade=red?'#9e4034':'#245866',lit=red?'#e05b37':'#359090';
        D(c,'M-10 91H1610V229L65 195Z','#27303c61');
        for(let i=0;i<15;i++){
            const x=i*108-9;
            D(c,`M${x+30} -65h107L${x+109} 104H${x}Z`,i%2?'#ffe9a8':lit);
            D(c,`M${x} 104h109v32q-52 60 -109 0Z`,i%2?'#ffc679':shade,ink,1.5);
            L(c,`M${x+3} 131q51 52 102 0`,'#ffecaa',3.3);
            L(c,`M${x+1} 101h106`,'#ffd583b5',4.4);
            D(c,`M${x} 104l30 -171h6Z`,'#76303940');
        }
    }
    function panesOfGlass(g,x,y,style){
        put(g,x,y);
        plate('flower-shop-'+style,0,0,1600,751,.96,c=>{
            const r=rnd('facade'+style);
            B(c,0,0,1600,751,deep);
            B(c,0,0,1600,600,R(c,0,39,0,647,'#11283b','#1b555f','#578984','#355559'));
            for(let i=0;i<29;i++){
                const x=r()*1600,y=180+r()*360;
                E(c,x,y,r()*54,r()*42,'#e1e9aa1d');
                if(i%4===0)B(c,x,178,4,392,'#0d2f3c8c');
            }
            for(let j=0;j<2;j++){
                const y=355+180*j;
                for(let x=45;x<1570;x+=65){
                    const h=21+r()*89;
                    B(c,x,y-h,42,h,j?'#172e38':'#346062');
                    E(c,x+15,y-h,27,r()*34,'#1a4d49');
                    if(r()>.3)Coast.crown(c,r,x,y-h-23,27+r()*26,33+r()*26,true);
                }
                B(c,0,y,1600,10,'#112e3c');B(c,0,y,1600,4,'#97664b');
            }
            B(c,0,90,1600,470,R(c,0,0,0,535,'#233c54b0','#77d1d738','#ffe8772d'));
            for(let x=116;x<1630;x+=488)
                D(c,`M${x} 89h104l-274 480h-104Z M${x+139} 89h25l-274 480h-25Z`,'#e8ffff29');
            B(c,0,537,1600,213,wood);B(c,0,548,1600,10,'#6e9978');B(c,0,567,1600,7,'#142d38');
            for(let i=0;i<4;i++){
                const x=14+392*i;
                B(c,x+19,583,333,125,deep);B(c,x+28,593,319,111,'#315c52');
                L(c,`M${x+25} 708h327V583`,'#598876',5);
                vine(c,x+63,191,.58);vine(c,x+327,509,-.53,-1);
            }
            for(let i=0;i<=4;i++)pilaster(c,i*388,54,751);
            for(const x of [381,1194]){E(c,x,418,16,16,'#805229');E(c,x-2,415,12,11,'#e6a658');E(c,x-5,412,5,4,'#fff5b4')}
            if(style){
                // Sun-bleached shutters break the rhythm of the four panes.
                for(const x of [51,1219]){
                    B(c,x,93,333,451,'#823e31');
                    for(let i=0;i<20;i++){
                        const y=111+i*21;
                        B(c,x+7,y,316,15,'#bb5737');
                        B(c,x+8,y,316,3,'#ea9251');
                        for(let j=0;j<12;j++)dab(c,x+31+252*r(),y+10*r(),4+r()*22,1,'#ffb07155');
                    }
                    for(const dx of [0,157,310]){B(c,x+dx,90,20,456,'#a74630');B(c,x+dx,95,3,452,'#ef9355')}
                }
            }
            awning(c,style===0);
            for(let n=0;n<5500;n++){
                const x=r()*1600,y=r()*750;
                dab(c,x,y,.7+r()*8,.6+r()*1.4,n%3?'#421d2c26':'#ffeea924',.01);
            }
            scumble(c,1.1,.87);
        }).draw(g);
        for(let i=0;i<7;i++)posy(g,102+i*226,745-14*(i%2),.58+.51*sin(i*1.17+style+.81)**2,
            (3*i+style)%4,i%2);
        g.restore();
    }
    function street(g,t,u,f){
        const n=f-1130+54,k=.902,o=Movement.pose(n,t+4.9,'return');
        const x=1110-466*u+54*sin(6.28*u),y=792;
        const cam=x+o.ground*k;
        const start=(.862*cam)%1600;
        B(g,0,0,1600,900,'#f8d395');
        const p=plate('old paving',0,0,1640,253,1,c=>{
            const r=rnd('cobbles');
            for(let i=0;i<5;i++){
                for(let j=-1;j<11;j++){
                    const x=(j+i%2*.5)*164,y=50*i;
                    D(c,`M${x+2} ${y+1}h162l-31 50h-158Z`,['#efbf81','#fdd591','#f3c488'][Math.floor(r()*3)],'#ba8160',1.3);
                    L(c,`M${x} ${y+2}h146`,'#ffe7ae',4);
                }
            }
            for(let i=0;i<3800;i++)dab(c,r()*1640,r()*253,.5+21*r(),.7+r()*1.8,i%2?'#68373926':'#fffde45e',-.01);
            scumble(c,1.19,.71);
        });
        for(let i=-1;i<1;i++){put(g,cam%1640+1640*i,666);p.draw(g);g.restore()}
        for(let x=start-1600;x<1600;x+=1600)
            panesOfGlass(g,x,-55,Math.round((.862*cam-x)/1600)&1);
        for(let j=0;j<2;j++){
            const ix=(cam%1740)-1740*j;
            D(g,`M${ix} 677l335 -2l-321 232h-516Z`,'#45405c53');
        }
        // The wing catches a gust and comes close to her face. She
        // shields her cheek until it clears the awning and pulls away.
        const gust=s(.235,.405,u)*(1-s(.431,.627,u));
        o.p.look=.72-.85*gust-.41*s(.58,.93,u);
        o.p.effort=.6+.33*gust-.31*s(.56,.91,u);
        o.p.open=blink(t,1.27);o.p.turn=.22*s(.72,1,u);
        Harbour.runner(g,n,t+4.9,x,y,k,o);
        Mail.letter(g,t,x-415+48*sin(6*t)+136*gust,302+59*cos(4.87*t)-54*gust,.59+.094*gust,.18+.12*sin(4*t)-.46*gust);
        for(let i=-2;i<1;i++){
            const x=1.37*cam-5930+2243*i;
            if(x< -220||x>1860)continue;
            posy(g,x,1153,2.14,2,1);
        }
        Cape.pollen(g,t,-1819,51);
    }

    function sill(g,t,u){
        const k=1.1+.112*u;
        put(g,800,442,k);g.translate(-800,-442);
        panesOfGlass(g,0,0,1);
        B(g,0,472,1600,487,deep);
        B(g,0,682,1600,234,R(g,0,682,0,887,'#11283b','#315458','#286351'));
        for(let i=0;i<25;i++){
            B(g,i*76,682,2,222,'#112e3c');B(g,i*76+2,688,3,212,'#4c8072');
        }
        B(g,0,530,1600,123,R(g,0,530,0,642,'#ffe0a6','#ecaa64','#925536'));
        B(g,0,628,1600,42,'#824628');B(g,0,632,1600,10,'#ee9451');
        for(let i=0;i<20;i++)L(g,`M${i*103} 641l-31 -110`,'#8e503632',2);
        E(g,804,578,341,47,'#5e3b447a');
        put(g,915,570,1.19);ShopCat(g,t,u);g.restore();
        posy(g,255,587,1.36,0,0);posy(g,1342,605,1.32,1,1);
        posy(g,489,1051,1.66,2,1);posy(g,1226,1140,1.95,3,0);
        glow(g,1234,149,561,'#ffe0915c');
        const x=2467-3466*u;
        put(g,x-181,442,1,-.28);
        B(g,-360,-256,720,512,R(g,-360,0,360,0,'#37203400','#37203436','#37203413','#37203400'));
        g.restore();
        if(u>.19&&u<.91)Mail.letter(g,t,x,152+44*cos(8*u),1.12+.58*u,.24-.66*u);
        g.restore();Cape.pollen(g,t,-543,27);
    }

    function windows(g,t,light){
        const r=rnd('shop window');
        const q=161*sin(1.11*t)+140;
        const x=320+q;
        D(g,`M${x} -25h227l-521 987h-227Z M${x+270} -25h28l-521 987h-28Z
            M${x+1150} -25h41l-521 987h-41Z M${x+1215} -25h107l-521 987h-107Z`,'#eafff622');
        for(let i=0;i<100;i++){
            const x=r()*1600,y=r()*900;
            const size=max(.1,cos(1.63*t+i*23))**8;
            E(g,x+14*sin(i+.3*t),y+16*sin(t+i),1+r()*size*5,1+3*size,'#faeabb77');
        }
        if(light)glow(g,x,67,697,'#ffe3904b');
    }
    function panes(g,t,u){
        // Reverse angle from among the flower jars. The shelf conceals
        // the lower half as Vera loses speed and looks into the glass.
        const move=1-(1-u)**2.4,stop=s(.42,.93,u);
        Coast.sea(g,t,572,165*move,false);
        Navigation.boat(g,282-173*move,640,.42,t,2);
        Navigation.boat(g,1193-196*move,618,.27,t,4,1);
        Coast.village(g,206-328*move,674,.86);
        const n=27+t*21,o=Movement.pose(n,t,'hill');
        const x=-330+1314*move-48*stop,y=331+.89*(o.head[1]+532)*(1-stop)-17*stop;
        Object.assign(o.p,{turn:.09+.62*s(.515,.946,u),wind:1-.49*stop,look:.27-.87*s(.69,.92,u),
            brow:2.32*stop,effort:.72*(1-stop),awe:.78*stop,open:blink(t,1.61),side:.91-.79*s(.45,.6,u),
            tilt:-.09+.18*s(.61,.97,u),breath:.28+.25*stop,smile:0});
        PortraitCel(g,c=>Stride.portrait(c,x,y,2.77+.69*move,o));
        B(g,0,0,1600,900,R(g,0,0,0,899,'#082e4448','#b2f6d019','#25564f51'));
        windows(g,t,true);
        const shift=511-476*move;
        for(const x of [shift-470,shift+408,shift+1325]){
            pilaster(g,x,66,922);vine(g,x+76,68,1.32);vine(g,x-12,80,-1.23);
        }
        for(const [x,k,type] of [[-447,2.4,0],[66,1.91,2],[741,1.52,1],[1440,2.47,3]]){
            posy(g,x+shift*1.52,1115,k,type,1);
        }
        B(g,0,0,1600,900,R(g,0,0,0,900,'#102b4255','#6a7c6600','#32816100','#1326376e'));
        Cape.pollen(g,t,247,25);
    }
    // A brass arch and the painted corners give the reflection a fixed
    // surface. A second glint crosses it after the keeper appears.
    function arch(g){
        const path='M-81 1010V436C-81 -206 1680 -206 1680 436V1010H1466V437C1466 -71 134 -71 134 437V1010Z';
        D(g,path,wood,deep,13);
        L(g,'M115 1000V437C115 -97 1485 -97 1485 437V1000','#79a17b',10);
        L(g,'M143 1000V437C143 -55 1457 -55 1457 437V1000','#0c3442',15);
        for(let i=0;i<3;i++)L(g,`M165 930V${443+i*11}C165 ${i*17} 1435 ${i*17} 1435 ${443+i*11}V950`,i===0?sun:'#b28749ba',i?2.45:5);
        for(const x of [0,1507])pilaster(g,x,93,1000);
        vine(g,192,801,1.21,-1);vine(g,1408,801,-1.21,-1);
        put(g,800,138,1.16);
        D(g,'M-63 -15Q-22 -15 0 3Q19 -17 61 -20Q16 0 1 32Q-16 5 -63 -15','#ffd991cf');
        L(g,'M-126 -8Q-89 16 -43 16M126 -8Q89 16 43 16','#ffca74',3.2);
        for(const i of [-1,1]){E(g,i*93,22,6,6,sun);E(g,i*76,27,3,3,sun)}
        g.restore();
    }
    function glass(g,local,progress,f){
        const t=(f-1326)/24,u=clamp((f-1326)/79),j=f-1405;
        const approach=s(0,.64,u),show=s(.12,.48,u),smile=s(.53,.91,u);
        const pan=s(-11,26,j);
        put(g,800-467*pan,450-64*pan,1+.17*approach+.512*pan);
        g.translate(-800+68*approach,-450-42*approach);
        Coast.sea(g,t,608,-184+100*u);
        Coast.island(g,t,1114-66*u,335+14*sin(t),.4);
        for(let i=0;i<5;i++)Harbour.gull(g,1550-423*t+i*170,272+45*i+19*sin(t*3+i),.41,t*4+i,.06);
        // Mara is on the other side of the glass.
        alpha(g,show,()=>{
            put(g,583+49*show,422-12*show+5*cos(t*2.35),-1,0,1);
            Keeper(g,0,0,1.74+.28*approach,11+t,.09+.91*smile,-.75+.96*s(.31,.47,u)-.25*s(.79,.9,u),
                .077-.204*s(.47,.89,u),blink(t,1.78),
                s(.42,.548,u)-1.4*s(.55,.764,u)+.41*s(.77,.94,u),
                .68*s(.39,.75,u)-.46,.75*(s(.6,.74,u)-s(.8,.975,u)));
            g.restore();
        });
        B(g,0,0,1600,900,R(g,0,0,0,900,'#06395170','#44c4c819','#e8a44718','#10454886'));
        windows(g,t+.81,true);
        const sheen=360+81*sin(1.05*t);
        D(g,`M${sheen} 103l125 -13l-240 716h-140Z M${sheen+155} 82l28 -3l-234 718h-37Z`,'#f1ffff21');
        const beam=1652-1580*show;
        put(g,beam,391,1,.41,3.8);glow(g,0,0,402,'#fff5b4ac');g.restore();
        arch(g);
        for(let j=0;j<3;j++)posy(g,j*496+224,1065,j===1?1.33:1.75,j===0?1:3,0);
        g.restore();
        // Follow her eye line in the same shot. The falling petals
        // take her attention, the brow lowers, then the neck follows.
        const o=Movement.pose(139+t*24,t+19,'hill');
        const gaze=s(1,8,j),lower=s(8,31,j),angle=s(6,27,j),recover=s(30,40,j);
        const bend=s(12,38,j);
        o.lean+=.095*bend;
        o.head[0]+=7*bend;
        o.head[1]+=5.5*bend;
        Object.assign(o.p,{turn:.13+.08*s(.47,.94,u)+.249*angle-.012*recover,
            tilt:-.133+.114*smile+.24*lower-.012*recover,
            look:.31-.27*smile-1.23*gaze+.13*recover,
            smile:.065*smile*(1-gaze),open:blink(t,2.53)*blink(t,3.717)*(1-.18*lower),
            breath:.34+.083*cos(t*3)-.22*lower,wind:.32+.077*sin(2*t),
            side:.93-.3*smile-.68*gaze-.14*angle,brow:1.45*gaze-2.8*angle,effort:.08,awe:.74-.51*lower});
        PortraitCel(g,c=>{
            put(c,1511-137*approach-403*pan-51*bend,
                358+10*sin(t*2)-13*pan+87*lower-5*recover,-1,0,1);
            Stride.portrait(c,0,0,4.23+.6*approach+.61*pan,o);c.restore();
        });
        posy(g,147-579*pan,1187-36*pan,2.46,0,0,-.07);
        gold(g,463+47*approach-478*pan,196-26*approach-146*pan,6+27*sin(t*2.98)**8);
        Cape.pollen(g,t,-171,20);
        if(j<-11)return;
        alpha(g,s(-11,4,j),()=>petals(g,t,(j+11)/51));
    }
    function petals(g,t,u){
        const r=rnd('blossoms');
        for(let i=0;i<12;i++){
            const z=.31+r()*1.23,v=(u+.27+r())%1.3;
            const x=1320-1364*v+r()*202+z*104*sin(7*v+i),y=-94+1148*v;
            put(g,x,y,z,t*4+i,.76*z);
            D(g,'M-17 0Q-5 -14 11 -7Q24 1 12 4Q15 13 -17 0',i%3?'#fff5c3':'#ffa272');
            g.restore();
        }
        glow(g,361,57,646,'#fff4a531');
    }
    function pail(g,t,u){
        // A galvanised pail on the pavement, seen from above.
        plate('bricks-under-flowers',0,0,1600,900,1.04,c=>{
            const r=rnd('bricks');
            B(c,0,0,1600,900,'#885941');
            for(let i=0;i<9;i++)for(let j=-1;j<7;j++){
                const x=j*294-(i%2)*147,y=i*112;
                D(c,`M${x+5} ${y}h281l7 6v97l-9 5h-273l-8 -7v-92Z`,['#ca7752','#ea9763','#d78a56','#f3ab72'][Math.floor(4*r())]);
                L(c,`M${x+3} ${y+11}l14 -9h243`,'#ffd289',3.8);
                for(let l=0;l<223;l++)dab(c,x+r()*280,y+r()*110,r()*12,.71+3*r(),l%2?'#99463354':'#fedd9e5e',.08);
            }
            D(c,'M0 0H1470L494 916H0Z','#242e5866');
            scumble(c,2.1,1);
        }).draw(g);
        const enter=s(.24,.76,u),match=s(.72,1,u);
        const x=783+65*u-48*match,y=472-37*u+7*match;
        const w=521+48*enter-136*match,h=373+61*enter-11*match;
        E(g,x-150,y+83,w+86,h+53,'#432f4085',-.19);
        const metal=R(g,175,0,1406,0,'#1b303a','#76969b','#fff5c2','#70b8b2','#3f5b62','#213e4a','#a7bd96','#e1e3be');
        E(g,x,y+54,w+32,h+41,ink);E(g,x,y+51,w+29,h+37,metal);
        E(g,x,y,w+33,h+37,deep);E(g,x,y,w+29,h+30,metal);
        E(g,x,y+6,w+10,h+9,'#213e4b');
        g.save();g.beginPath();g.ellipse(x,y+21,w,h-.7,0,0,tau);g.clip();
        const fade=s(.54,.91,u);
        Tide.water(g,t+9,c=>{
            alpha(c,1-fade,()=>Keeper(c,x+38,y+12,2.52+.29*u,t+7.86,.48+.52*enter,-.43+.75*s(.16,.33,u)-.6*s(.55,.75,u),-.098+.13*enter,blink(t,.875),
                .88*(s(.21,.41,u)-s(.42,.7,u)),.62*enter-.34,.64*(s(.28,.44,u)-s(.53,.72,u))));
            alpha(c,fade,()=>Coast.island(c,t,x-25*match,y+21-39*match,.74-.263*match));
        });
        B(g,0,0,1600,900,Gouache.halo(g,x,y-78,w*1.15,'#2ba19900',[.66,'#0067860b'],'#06384ca4'));
        const age=t-1.81;
        Tide.ring(g,age,x-158,y+201,430,.73);Tide.ring(g,age-.17,x-158,y+201,381,.74);
        g.restore();
        const rim=`M${x-w-21} ${y+81}C${x-w+38} ${y+h*1.47} ${x+w-48} ${y+h*1.47} ${x+w+21} ${y+81}`;
        L(g,rim,deep,14);L(g,rim,metal,9);
        L(g,`M${x-w-11} ${y+118}Q${x-w+121} ${y+h} ${x-133} ${y+h+14}`,'#ffecb5',4.4);
        const down=s(.07,.56,u),drop=s(.51,.56,u);
        const dx=mix(1299,x-158,down)+141*sin(u*13)*(1-down)-64*fade;
        const dy=mix(-185,y+201,down)+25*sin(t*3)*fade;
        put(g,dx,dy,1,.56*sin(6*t)*(1-down),.6+.34*drop+.27*(1-down));
        Tide.daisy(g,0,0,4.3-1.05*down,6*u+t+1);g.restore();
        for(const j of [-1,1]){
            put(g,x+j*(w+27),y+29,j,0,1);
            D(g,'M-14 -53Q37 -46 37 -9V57Q6 77 -19 61Z','#425969',ink,3);
            E(g,8,7,18,24,'#1b3646');E(g,11,4,12,16,'#a4b9ab');g.restore();
        }
        posy(g,13,531,1.89,2,1,-.38);
        posy(g,1665,1031,2.39,3,0,-.54);
        gold(g,x+361,y-h*.85,10+27*cos(3*t)**10);
        if(u>.71)Mail.letter(g,t,2286-3478*s(.71,.972,u),656-266*fade,1.91,-.23+.22*fade);
        if(match>0)alpha(g,match,()=>{
            glow(g,x+54,y-164,228,'#fffaae83');
            L(g,'M505 422Q531 207 746 159','#fffad5b2',16);
            L(g,'M518 546L546 586','#d2fee8af',9);
        });
    }
    return {street,sill,panes,glass,pail};
})();
