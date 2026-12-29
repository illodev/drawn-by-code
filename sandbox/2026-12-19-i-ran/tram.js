// The last summer car. A circular cut from the rim of the pail to
// the rim of the headlamp. A gleam holds the eye on the cut to the coast.
const Tram=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const iron='#182c37',green='#13605b',dark='#103f44',cream='#ffdb94',brass='#cd7933';
    function lamp(g,t,u){
        const metal=R(g,-148,-97,166,43,'#624030','#ffac49','#fff1a7','#b56227','#904b22','#ffc55e','#663827');
        E(g,8,27,186,178,'#0c3442ae');E(g,0,1,178,177,iron);E(g,0,0,171,171,metal);
        E(g,0,1,150,149,'#713c22');E(g,0,0,144,144,iron);E(g,0,0,135,135,'#96c3c4');
        for(let i=0;i<8;i++){
            const x=159*cos(i*PI/4),y=159*sin(i*PI/4);
            E(g,x,y,6,6,'#653624');E(g,x,y-1,4.7,4.7,'#e29744');L(g,`M${x-3} ${y-2}l6 3`,'#60352a',1.55);
        }
        g.save();g.beginPath();g.arc(0,0,132,0,tau);g.clip();
        put(g,-194-110*u,-131,.31);
        Coast.sea(g,t,464,61,false);
        Coast.island(g,t,585+252*u,389,.66);g.restore();
        D(g,'M-142 -104Q17 -215 133 -56Q41 -130 -69 -46L-46 -94Q-109 -49 -142 5Z','#f4f9d862');
        D(g,'M-147 66Q62 -11 136 101L44 152L-114 119Z','#1b395c80');
        const q=s(.25,.94,u);
        alpha(g,.61*q,()=>B(g,-139,-135,282,290,'#ef8643'));
        for(let i=-6;i<=6;i++){
            L(g,`M-143 ${18*i}q150 ${7-i*4} 286 0`,'#51272957',2.2);
            L(g,`M-143 ${18*i+3}q150 ${7-i*4} 286 0`,'#ffffdab0',2.1);
        }
        glow(g,-6,-2,121,'#ffc25288');glow(g,-6,-2,63,'#fff093c1');
        alpha(g,q,()=>{
            glow(g,0,0,167,'#ffb648');
            glow(g,0,0,115,'#fffebe');glow(g,0,0,60,'#ffffff');
        });
        L(g,'M-109 -9Q-100 -89 -23 -111','#fffbe1',9);L(g,'M-106 49l10 17','#c8fcf0',6);
        const x=157-298*u;
        D(g,`M${x} -148l-76 169 6 -4 -21 38 25 -15 15 -38 13 -4 73 -146Z
            M${x+42} -137l-84 166 4 -3 91 -165Z`,'#fffada49');
        g.restore();
        const a=3.64+.81*u;
        D(g,'M-165 -4C-165 -78 -116 -131 -61 -156Q-130 -118 -146 -70L-141 -73Q-159 -39 -165 -4M-138 78Q-95 157 12 162Q-87 162 -138 78','#ffecad');
        L(g,'M-163 -19Q-157 -66 -125 -102M-111 -116Q-87 -139 -77 -140M55 153L86 141M105 118L113 110','#fff7cc',2.4);
        Harbour.gold(g,159*cos(a),159*sin(a),6+18*sin(PI*u)**4);
    }
    function cab(c){
        const r=rnd('bell');
        B(c,-494,-676,988,1106,iron);
        B(c,-477,-668,954,582,cream);
        for(let j=0;j<3;j++){
            const x=j*300-438;
            B(c,x,-611,277,402,'#84472e');
            B(c,x+6,-609,268,387,iron);
            B(c,x+13,-600,253,367,R(c,x,-590,x,-232,'#1b2e3b','#327078','#8fbdb2'));
            B(c,x+123,-614,13,391,'#67402c');
            D(c,`M${x+127} -599h63l-148 363h-28v-76Z M${x+226} -599h21l-148 363h-25Z`,'#fffad23c');
            L(c,`M${x+2} -209h269`,'#fdac54',8);
            for(const a of [23,248])E(c,x+a,-221,5,4,'#ffec91');
        }
        B(c,-483,-228,966,19,'#412f2e');
        B(c,-471,-206,942,12,'#b45d2c');
        D(c,'M-489 -168Q0 -229 489 -168L482 344H-480Z',
            R(c,-473,-11,530,-56,'#044047','#0a544d','#288474','#085354','#113442'),iron,6);
        for(const y of [-155,-146,231,247]){
            L(c,`M-477 ${y}Q0 ${y-48} 477 ${y}`,y%2?'#ffcd68':'#d19141',5.5);
        }
        for(const j of [-1,1]){
            put(c,0,0,j,0,1);
            for(let i=0;i<3;i++){
                D(c,`M199 ${18+i*19}L425 ${-59+i*29}l-76 38L191 ${30+i*23}Z`,'#f1ae4e');
            }
            B(c,428,-222,22,560,iron);
            L(c,'M434 -208V279','#688474',6);
            const pipe='M469 261V-255Q470 -284 493 -271H521V150';
            L(c,pipe,iron,19);L(c,pipe,'#b6733c',10);L(c,pipe,'#ffd978',3.3);
            for(let i=0;i<9;i++){
                E(c,401,195-41*i,6,6,iron);E(c,399,193-41*i,3.8,3.5,'#589685');
            }
            c.restore();
        }
        D(c,'M-462 300L462 300V408L-462 393Z','#173239',iron,7);
        L(c,'M-433 296H441','#678888',9);
        for(let x=-391;x<393;x+=39)B(c,x,317,21,65,'#091f2e');
        // Strips of sky in the enamel and a cast shadow from the wooden sash.
        D(c,'M-476 -195L466 -193V-157Q61 -183 -472 -121Z','#20243d57');
        for(const sign of [-1,1]){
            put(c,0,0,sign,0,1);
            D(c,'M181 -121Q290 -147 422 -106L425 -44L389 -33Q376 -63 301 -48L323 -64L221 -61L246 -73L180 -68Z','#74ccc442');
            D(c,'M435 105L423 224L61 201Q141 197 181 160L157 181Q196 157 206 130L188 155Q261 118 352 132L332 120Z','#092d4160');
            L(c,'M191 49L414 -5M202 5L260 -15M266 -18L356 -47M286 20L409 -23','#fff5ac',2.25);
            L(c,'M302 113Q346 103 395 112M394 120L365 121M238 190L313 187M343 190L382 192','#ffeb9c4a',2.3);
            c.restore();
        }
        for(let i=0;i<7800;i++){
            const x=r()*952-476,y=r()*864-545;
            dab(c,x,y,.4+r()**3*16,.5+r()*1.7,i%3?'#1f172833':'#ffda7e46',-.05);
        }
        scumble(c,1.08,.72);
    }
    // Hold on the painted enamel as the bank passes in the windows.
    // The light and the first wide drawing share a position and a clock.
    function closeView(n){
        const ease=s(0,39,n);
        return {k:2.41-.99*ease,x:800-43*ease,y:446-40*ease};
    }
    function close(g,n){
        const t=n/24,u=n/39,{k,x,y}=closeView(n);
        Coast.sea(g,t,421,112*u,false);
        // Foreshortened guard rails recede behind the two handles.
        for(const sign of [-1,1]){
            put(g,x,y,sign,0,1);
            for(const h of [.30,.47]){
                const rail=`M0 0L980 ${980*h}`;
                L(g,rail,iron,14);L(g,rail,'#c49350',4);
            }
            for(let i=0;i<5;i++){
                const w=1700/(i+2.35-.8*u);
                B(g,w,.30*w,14,442,iron);B(g,w+2,.30*w,3,436,'#ae8248');
            }
            g.restore();
        }
        put(g,x,y,k);
        plate('enamel at the sea gate',-542,-674,1084,1105,2.1,cab).draw(g);
        for(let i=0;i<3;i++){
            const l=i*300-425;
            g.save();g.beginPath();g.rect(l,-599,251,363);g.clip();
            const r=rnd('bank through glass');
            for(let j=0;j<21;j++){
                const px=-880+58*j+424*u,py=-265+38*sin(j*.26);
                Coast.crown(g,r,px,py,64,33+42*r(),true);
            }
            B(g,l,-504,252,297,R(g,l,-452,l,-209,'#2d6171aa','#acd7c495'));
            B(g,l+110,-550,12,320,'#653828');
            D(g,`M${l+39} -374l104 -159 38 -2 -147 296h-44Z`,'#e1fff361');g.restore();
        }
        lamp(g,t,u);
        const pass=1320*u-728;
        D(g,`M${pass} -400l60 -7 232 827 -68 7Z M${pass+92} -399l11 -2 217 819 -14 5Z`,'#18274250');
        g.restore();
        B(g,0,0,1600,900,R(g,0,130,1482,564,'#15234b24','#ffc45708','#fa95711c'));
        glow(g,1404,118,595,'#ffdf757a');Cape.pollen(g,t,-265,33);
        glimmer(g,x,y,s(30,40,n),2.25);
    }
    function glimmer(g,x,y,u,k){
        if(!u)return;
        alpha(g,u,()=>{
            g.globalCompositeOperation='screen';
            glow(g,x,y,273*k,'#ffab3bc1');glow(g,x,y,146*k,'#fff3a7');
            put(g,x,y,k,.018,.1*k);glow(g,0,0,355,'#fffadc');g.restore();
            Harbour.gold(g,x,y,66*k);
        });
    }
    // A single painted background from the first view of the headland.
    const span=434,base=-418,depth=158,rail=521,bays=5,end=base+span*bays;
    const run=19.75,unit=.112,axle=75,half=494*unit;
    function view(n){
        // The last close drawing fixes the first lamp position. Speed is
        // measured from that instant so the match survives a timing change.
        const nose=800.4-run*(n-39);
        const yaw=.486,C=cos(yaw),S=sin(yaw);
        const lens=1830,range=lens,focus=851,horizon=406;
        // Clip receding horizontals at the left of the frustum, before
        // projection. A point behind the camera would invert the deck.
        const first=z=>focus+((z-axle)*(S-.57*C)-.57*range)/(C+.57*S);
        const scale=(x,z=0)=>lens/max(18,range+(max(x,first(z))-focus)*S+(z-axle)*C);
        const P=(x,y,z=0)=>{
            x=max(x,first(z));
            const q=scale(x,z);
            return [800+((x-focus)*C-(z-axle)*S)*q,horizon+(y-465)*q];
        };
        return {nose,P,scale,horizon};
    }
    function pass(g,local,progress,f){
        const n=f-1523,t=n/24;
        if(n<39)return close(g,n);
        const {nose,P,scale,horizon}=view(n);

        function flank(g){
            function bodyPoint(x,y){
                return P(nose+length*x/4690,H(y),z0);
            }
            const rect=(x,y,w,h,fill,edge,width)=>D(g,
                `M${bodyPoint(x,y)}L${bodyPoint(x+w,y)}L${bodyPoint(x+w,y+h)}L${bodyPoint(x,y+h)}Z`,fill,edge,width);
            g.save();
            rect(-25,-682,4730,1117,iron);
            rect(-12,-672,4640,464,cream);
            rect(-12,-211,4640,559,R(g,450,0,1800,0,'#083440','#0e6358','#255f59','#2d5053'));
            rect(-12,-253,4640,33,'#642f28');
            rect(-12,-233,4640,8,'#ffb44f');
            rect(-11,-652,4640,26,'#d3904e');
            rect(-10,379,4640,14,'#547773');
            for(let i=0;i<11;i++){
                const x=27+i*413,k=unit*scale(nose+length*x/4690,z0),door=i===1||i===9;
                rect(x,-611,371,368,'#85482e',iron,6*k);
                rect(x+16,-594,337,329,R(g,...bodyPoint(x,-584),...bodyPoint(x,-270),'#182d3b','#215262','#79ada5'),iron,7*k);
                // Passengers sit behind the reflections and the lower sash.
                const rx=124+61*sin(i*25),ry=-373+29*sin(i*1.72);
                if(!door&&i!==2){
                    const pt=(a,b)=>bodyPoint(x+rx+a,ry+b);
                    D(g,`M${pt(-92,-270-ry)}Q${pt(-88,59)} ${pt(-17,41)}
                        L${pt(-18,24)}Q${pt(-41,12)} ${pt(-38,-17)}C${pt(-34,-67)} ${pt(42,-67)} ${pt(42,-5)}
                        L${pt(51,7)}L${pt(38,9)}Q${pt(31,35)} ${pt(10,32)}
                        L${pt(9,46)}Q${pt(78,51)} ${pt(88,-270-ry)}Z`,'#132934bf');
                    if(i%3===0)D(g,`M${pt(-42,-5)}Q${pt(-73,-43)} ${pt(-17,-34)}L${pt(-20,17)}Z`,'#1b2b34');
                }
                const px=89+11*cos(i*24);
                D(g,`M${bodyPoint(x+22,-338)}L${bodyPoint(x+px,-588)}L${bodyPoint(x+px+71,-588)}
                    L${bodyPoint(x+56,-268)}L${bodyPoint(x+21,-268)}Z`,'#ddfff238');
                rect(x+22,-580,329,25,'#14293380');
                rect(x+4,-442,362,14,'#e6a054',iron,3*k);
                rect(x+177,-586,11,312,'#402e2c');
                rect(x+9,-270,348,8,'#dfa457');
                if(door){
                    rect(x-3,-219,377,584,'#0c3f49',iron,6*k);
                    for(const d of [5,190]){
                        rect(x+d,-183,164,463,'#196055',iron,7*k);
                        rect(x+d+8,-172,10,443,'#427e6f');
                        rect(x+d+85,-92,12,143,'#f8b864',iron,4*k);
                    }
                    rect(x-21,348,429,64,'#362f32');
                    rect(x-21,348,429,16,'#c3843f');
                }else{
                    rect(x+2,-131,367,349,'#2f766c',iron,6*k);
                    rect(x+12,-122,351,329,R(g,...bodyPoint(x,45),...bodyPoint(x+386,43),'#0c4045','#186058','#135854'));
                    for(let j=0;j<7;j++)E(g,...bodyPoint(x+13,-89+45*j),2.6*k,5*k,'#649989');
                }
                rect(x-8,-177,399,9,'#ffbd59');rect(x-8,248,399,6,'#efae52');
                rect(x-8,265,399,4,'#9b6829');
            }
            // The late sun catches the lower sash and the upswept edge
            // of each green panel. Keep chips attached to the carriage.
            const speck=rnd('mail car shutters');
            for(let i=0;i<11;i++){
                const x=27+i*413,k=unit*scale(nose+length*x/4690,z0);
                if(i!==1&&i!==9){
                    D(g,`M${bodyPoint(x+11,-121)}L${bodyPoint(x+365,-121)}L${bodyPoint(x+41,-74)}L${bodyPoint(x+12,184)}Z`,'#0e293a9c');
                    D(g,`M${bodyPoint(x+96,201)}Q${bodyPoint(x+308,150)} ${bodyPoint(x+348,-36)}
                       L${bodyPoint(x+356,188)}Z`,'#67ac8b44');
                    L(g,`M${bodyPoint(x+356,62)}Q${bodyPoint(x+360,164)} ${bodyPoint(x+346,198)}
                       L${bodyPoint(x+147,198)}`,'#7ab69b',5.8*k);
                }
                for(let j=0;j<68;j++){
                    const a=20+325*speck(),h=338*speck()-129;
                    dab(g,...bodyPoint(x+a,h),(7+31*speck())*k,k*(2+5*speck()),j%3?'#29354b50':'#ffd5847d',-.065);
                }
                const dx=23+100*(1+sin(.087*n+i*.65));
                D(g,`M${bodyPoint(x+dx,-583)}l${k*91} 0L${bodyPoint(x+55,-283)}L${bodyPoint(x+19,-293)}Z`,'#fffada22');
                const curtain=32+62*speck();
                D(g,`M${bodyPoint(x+18,-587)}L${bodyPoint(x+350,-587)}
                    Q${bodyPoint(x+221,-587+curtain)} ${bodyPoint(x+18,-580+curtain)}Z`,
                    i%4?'#25314494':'#b46839cc',iron,5*k);
                rect(x-12,-182,399,4,'#ffe395');
            }
            const crest=(a,b)=>bodyPoint(2278+a,37+b);
            for(const [d,color] of [[145,iron],[134,'#e69942'],[113,'#155456'],[105,'#12605a']]){
                D(g,'M'+Array.from({length:36},(_,j)=>crest(d*cos(j*tau/36),d*sin(j*tau/36))).join('L')+'Z',color);
            }
            D(g,`M${crest(-92,-29)}Q${crest(-30,-39)} ${crest(0,0)}Q${crest(33,-38)} ${crest(92,-29)}
                    Q${crest(29,-7)} ${crest(0,61)}Q${crest(-24,-8)} ${crest(-92,-29)}`,'#ffe596');
            g.restore();
        }
        const poly=points=>'M'+points.map(p=>P(...p)).join('L')+'Z';
        const panel=(c,x,y,w,h,z,col,edge,width)=>D(c,poly([[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]]),col,edge,width);
        function top(c,x,y,z,w,d,col,edge,width){
            D(c,poly([[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]]),col,edge,width);
        }
        function side(c,x,y,z,h,d,col,edge,width){
            D(c,poly([[x,y,z],[x,y,z+d],[x,y+h,z+d],[x,y+h,z]]),col,edge,width);
        }
        function trace(c,pts,color,w){
            L(c,'M'+pts.map(p=>P(...p)).join('L'),color,w);
        }
        function arch(x,a,d=0,z=0){
            return [x+span*.5-(180+d)*cos(a),753-(155+d)*sin(a),z];
        }
        function bay(c,x,r){
            const q=scale(x+span*.43),stone='#573f3e';
            // Inner wall seen through the *near* opening. Extrude each course
            // towards the back parapet. Rock faces catch the blue reflected light.
            const n=21,a=PI/n;
            const arc=(i,d=0,z=0)=>arch(x,i*a,d,z);
            const ring=(i,d,e,z=0)=>poly([arc(i,d,z),arc(i+.5,d,z),arc(i+1,d,z),
                arc(i+1,e,z),arc(i+.5,e,z),arc(i,e,z)]);
            for(let i=0;i<n;i++){
                const light=i>16;
                D(c,poly([arc(i),arc(i+.5),arc(i+1),arc(i+1,0,depth),arc(i+.5,0,depth),arc(i,0,depth)]),
                    light?'#725862':'#393948','#332f42',q*1.12);
                D(c,ring(i,0,26,depth),'#6b5152',stone,q);
            }
            for(const v of [x+37,x+span-37]){
                side(c,v,751,0,111,depth,R(c,...P(v,765,0),...P(v,765,depth),'#403342','#51404b','#65555a','#47616b'),stone,1.3*q);
                for(let i=0;i<5;i++)trace(c,[[v,753+i*21],[v,753+i*21,depth]],'#201f3699',1.36*q);
                for(let i=0;i<6;i++)trace(c,[[v,753+i*19,53+(i%2)*37],[v,772+i*19,53+(i%2)*37]],'#24273c88',q);
            }
            // Cut the opening out of the spandrel before painting the masonry.
            const pts=[[x-1,541],[x+span+1,541],[x+span+1,839],[x+span-37,839]];
            for(let i=2*n;i>=0;i--)pts.push(arc(i*.5));
            pts.push([x+37,839],[x-1,839]);
            c.save();c.clip(D(c,poly(pts),R(c,...P(x,547),...P(x,835),'#d1965f','#c18254','#93644d','#526068')));
            for(let j=0;j<13;j++){
                const y=561+23*j;let start=x-(j%2)*35;
                for(let l=0;l<8;l++){
                    const w=57+r()*24;
                    panel(c,start,y,w,23,0,r()>.46?'#632f372d':'#ffd38233','#643d3e9a',1.32*q);
                    trace(c,[[start+3,y+1.6],[start+w-3,y+1.6]],'#ffda8b89',q);
                    start+=w;
                }
            }
            for(let j=0;j<4100;j++){
                const sx=x+r()*span,sy=549+304*r();
                dab(c,...P(sx,sy),r()**2*9*q,.4+2*r()*q,j%3?'#5c273437':'#ffe6a053',-.05);
            }
            D(c,poly([[x,543],[x+span,543],[x+span,578],[x+92,578],[x+24,699],[x+32,834],[x,835]]),'#4a2d4366');
            c.restore();
            // Dressed wedge stones have a projecting lip and a pale arris.
            for(let i=0;i<n;i++){
                const h=i===10?38:29;
                D(c,ring(i,-1,h),['#cc8f55','#f4bd73','#de9d63','#ecaa64'][Math.floor(r()*4)],stone,1.52*q);
                D(c,ring(i,-1,6),'#654343ae');
                D(c,ring(i,h-3,h),'#ffdf95');
                trace(c,[arc(i+.057,7),arc(i+.057,h-4)],'#ffde91',1.5*q);
                for(let j=0;j<24;j++)dab(c,...P(...arc(i+r(),7+19*r())),r()*3,.37+r(),j%2?'#7c413886':'#fff4c188',.15);
            }
        }
        function railing(c,z,far){
            const stroke=far?'#50636a':'#25343b',y=far?487:489;
            for(let j=0;j<=13*bays;j++){
                const x=base+j*span/13,q=scale(x,z),bold=j%4===0;
                panel(c,x,y,bold?6.6:2.9,45,z,stroke);
                if(bold){
                    panel(c,x-2,y+36,11,9,z,stroke);
                    trace(c,[[x+5,y+2,z],[x+5,y+36,z]],'#ce8e55',q);
                    E(c,...P(x+3,y,z),2.1*q,2.4*q,stroke);
                }
            }
            for(const h of [y,y+14]){
                panel(c,base,h,span*bays,h===y?4:2.3,z,stroke);
                panel(c,base,h,span*bays,1,z,'#bd8e57');
            }
        }
        function deck(c){
            for(let i=bays-1;i>=0;i--){
                const x=base+i*span;
                if(P(x+span,541)[0]>=-120&&P(x,541,depth)[0]<1720)bay(c,x,rnd("keystone "+i));
            }
            for(let i=0;i<=bays;i++){
                const x=base+span*i,q=scale(x),r=rnd('pier '+i);
                if(P(x+63,541)[0]<-70||P(x-63,541,depth)[0]>1670)continue;
                // Split stone pier, bevel and a footing extending past the arch.
                // Paint only the lip of each cap. The shaft continues through
                // the middle of the cap and hides its back edge.
                for(const [w,y,h,z,inside] of [[43,765,54,-8,37],[46,749,16,-10,37],[61,827,25,-20,55],[55,816,11,-16,43]]){
                    side(c,x-w,y,z,h,depth-2*z,R(c,...P(x-w,y,z),...P(x-w,y,depth),'#3f3643','#67515a','#515462'),iron,q);
                    if(w!==43){
                        top(c,x-w,y,z,w-inside,depth-2*z,'#b89b72',iron,q);
                        top(c,x-w,y,z,2*w,4,'#e3ac6e',iron,q);
                    }
                    panel(c,x-w,y,2*w,h,z,y>810?'#57616a':'#ab7959',iron,q);
                    panel(c,x-w,y,2*w,2,z,y>810?'#bfa876':'#f3bf80');
                    panel(c,x-w,y+3,2*w,h*.25,z,'#563c4a71');
                    for(let j=0;j<h*4;j++){
                        const s=r()*h+y;
                        dab(c,...P(x-w,s,z+depth*r()),r()*6*q,r()*1.7*q,j%2?'#ffcd8542':'#171a3459',.22);
                        dab(c,...P(x-w+2*w*r(),s,z),r()*5*q,r()*1.5*q,j%2?'#ffcd8559':'#171a3459',-.04);
                    }
                    for(let b=18;b<h;b+=18){
                        trace(c,[[x-w,y+b,depth-z],[x-w,y+b,z],[x+w,y+b,z]],'#342135c9',q);
                        trace(c,[[x-9+b*.44,y+b,z],[x-9+b*.44,y+b-18,z]],'#572d3099',q);
                    }
                }
                D(c,poly([[x-25,560],[x+8,560],[x+25,748],[x-20,748]]),'#58363e61');
                for(let j=0;j<5;j++){
                    const y=607+28*j;
                    side(c,x-18,y,-9,28,11,'#78443c',stoneEdge,q);
                    panel(c,x-18,y,34,28,-9,'#c18452',stoneEdge,q);
                    for(let k=0;k<95;k++)dab(c,...P(x-18+r()*34,y+r()*28,-9),r()*3,r()*1.2,k%2?'#ffda8b81':'#4c28304c',.06);
                }
                panel(c,x-5,576,16,24,-3,'#493a3e','#d7a065',2*q);
            }
            railing(c,depth,true);
            top(c,base,534,0,bays*span,depth,'#664e4d');
            for(let x=base;x<base+span*bays;x+=25){
                top(c,x,530,16,11,119,'#302f39',iron,.92);
                top(c,x,529,16,10,119,'#88593e');
            }
            for(const z of [38,111]){
                panel(c,base,rail,bays*span,9,z,iron);
                top(c,base,rail,z,bays*span,8,'#ffe395');
            }

        }
        const stoneEdge='#75483c';
        function parapet(c){
            const r=rnd('ivy in the mortar');
            railing(c,0,false);
            for(const [y,h,col] of [[532,29,'#533339'],[531,5,'#ffd680'],[537,11,'#aa6543'],[551,8,'#c28756'],[557,4,'#f1bc72']])
                panel(c,base,y,span*bays,h,0,col);
            for(let x=base;x<base+span*bays;x+=64)panel(c,x,535,2.4,14,0,'#553237');
            for(let j=0;j<136;j++){
                const x=base+r()*span*bays,q=scale(x);
                const [px,py]=P(x,558);
                if(j%3)Coast.crown(c,r,px,py,(5+18*r())*q,(4+7*r())*q,true);
                const drop=4+49*r()**3;
                for(let h=3;h<drop;h+=3){
                    const X=px+4*sin(h*.16),y=py+h*q;
                    dab(c,X,y,3+6*r()*q,4,'#42603b',h*.035);
                    dab(c,X-3,y,2+3*r()*q,2.6,r()>.27?'#78933b':'#c5bf49',h*.04);
                }
            }

        }
        function tide(g,t){
            for(let i=1;i<=bays;i++){
                const x=base+i*span,q=scale(x),[X,Y]=P(x,851,-21);
                const r=rnd(i+' sea foam');
                for(let j=0;j<132;j++){
                    const z=r()**3,dx=(r()-.5)*(127+z*81),swell=sin(5*t+j+dx*.22);
                    const y=Y+q*(2+68*z+2.6*swell),b=X+q*(dx+6*swell);
                    dab(g,b,y,(4+16*r())*q,(.72+3*r())*q,j%5?'#253f51a1':'#c9eece8f',.02);
                }
            }
        }
        function foreground(c){
            const r=rnd('hot bank');
            D(c,'M-445 501Q-260 559 45 703Q138 748 345 889Q918 811 1148 791L1848 499V988H-425Z','#153b48');
            for(const [x,y,k] of [[-83,585,1.3],[87,676,1],[1440,766,.77],[1627,582,1.4],[1717,566,1.4]]){
                B(c,x-4,y-210,15,409,'#413139');
                for(let j=0;j<14;j++)Coast.crown(c,r,x+r()*11-5,y+62-j*21*k,(53-3*j)*k,59*k);
            }
            for(let x=-411;x<1970;x+=27){
                const y=935-.00044*(x-766)**2;
                Coast.crown(c,r,x,y+34,99,68+r()*73);
                for(let j=0;j<45;j++){
                    const v=r()**1.4*109;
                    dab(c,x+40*r(),y-v,3+9*r(),3+r()*5,j%5===1?'#e3522c':j%7?'#79aa3b':'#ffb937',r()-.9);
                }
            }
            scumble(c,1.42,.97);
        }
        // The railway ends inside a retaining wall. The arch is a recess
        // in the hillside, with voussoirs built out towards the sea.
        function cutting(c){
            const r=rnd('headland in afternoon light');
            const [cx,cy]=P(end,rail,75),q=scale(end,75);
            put(c,cx,cy,q);
            plate('railway bluff',-393,-696,1570,1150,1.05,b=>{
                const cliff='M-125 325L-116 241L-163 131L-148 32L-216 -9L-147 -121L-41 -215L68 -262L146 -359L283 -401L394 -527L558 -617L1169 -625V424Q205 406 -125 325Z';
                b.save();b.clip(D(b,cliff,R(b,85,-426,13,326,'#386762','#647338','#34594c','#56665d','#324355')));
                for(let i=0;i<176;i++){
                    const x=r()*830-205,y=282-r()*851;
                    D(b,`M${x} ${y}l${39+r()*65} -48l${42+r()*36} 78l-87 158l-73 -45Z`,
                        i%3?'#1e2d4352':'#9e7a4963');
                    L(b,`M${x} ${y}l47 -37l25 6`,'#ddb27690',2+r()*4);
                }
                for(let j=0;j<3900;j++)dab(b,r()*938-199,r()*1028-653,r()*24,1+r()*7,j%2?'#ffdc9255':'#25244173',-1+r());
                b.restore();
                for(let i=0;i<95;i++){
                    const x=-182+i*10;
                    Coast.crown(b,r,x,-98-x*.65+35*sin(x*.023)-r()*77,42+18*r(),45+r()*78,true);
                }
                for(let i=0;i<97;i++)Coast.crown(b,r,-118+r()*567,-125-r()*183,24+r()*56,13+r()*31);
                for(let j=0;j<34;j++){
                    const x=-188+r()*883,y=309+.117*x+r()*19;
                    D(b,`M${x} ${y}l24 -33l37 -5l36 39Z`,j%3?'#364759':'#586763');
                    L(b,`M${x} ${y}l24 -33l37 -5`,'#8e9280',3);
                    dab(b,x+35,y,36+r()*67,2+r()*4,'#e1fce4c7',.015);
                }
                scumble(b,1.63,.65);
            }).draw(c);
            c.restore();
            // Dressed wing walls come down to the last pier and continue
            // below the track all the way to the waterline.
            const wall=poly([[end-2,283,208],[end-2,260,-64],[end-2,531,-116],
                [end-2,801,-116],[end-2,824,188]]);
            c.save();c.clip(D(c,wall,R(c,cx,cy-164*q,cx,cy+283*q,'#c38b55','#8b614e','#404757'),iron,2*q));
            for(let j=0;j<27;j++){
                for(let k=0;k<8;k++){
                    const z=-165+57*k-28*(j%2),y=242+j*23;
                    side(c,end-2,y,z,23,57,r()>.5?'#5c283226':'#ffce7540','#61373d',q);
                    trace(c,[[end-2,y+2,z],[end-2,y+2,z+55]],'#fbc57c85',q);
                }
            }
            c.restore();
            const portal=(a,d=0,x=end-6)=>[x,381-(91+d)*sin(a),75+(91+d)*cos(a)];
            const rim=(i,d,x)=>portal(i*PI/19,d,x);
            const bore=[[end,537,166]];
            for(let i=0;i<=38;i++)bore.push(rim(i*.5,0,end));
            bore.push([end,537,-16]);
            c.save();c.clip(D(c,poly(bore),'#132331',iron,2*q));
            for(let y=0;y<3;y++){
                const l=end+88-30*y;
                for(let i=0;i<19;i++){
                    D(c,poly([rim(i,0,l),rim(i+1,0,l),rim(i+1,0,l-30),rim(i,0,l-30)]),
                        ['#202737','#302e3a','#4a3940'][y],iron,q);
                }
                panel(c,l-30,381,30,156,166,['#1d2735','#30303c','#4f4245'][y],iron,q);
            }
            for(const z of [38,111])top(c,end-7,rail,z,242,7,'#a38565');
            c.restore();
            for(let i=0;i<19;i++){
                const h=i===9?32:22;
                D(c,poly([rim(i,0),rim(i,22),rim(i+.5,h),rim(i+1,22),rim(i+1,0)]),
                    ['#ce945e','#dea963','#f8c677','#cf895a'][i%4],stoneEdge,1.46*q);
                trace(c,[rim(i,20),rim(i+.5,h-2),rim(i+1,20)],'#ffda93',2*q);
            }
            for(const z of [-38,166]){
                for(let j=0;j<7;j++)side(c,end-6,381+22*j,z,22,22,j%2?'#bf8054':'#e9ad67',stoneEdge,1.5*q);
                side(c,end-9,378,z-6,9,34,'#f1bd76',stoneEdge,2*q);
            }
            for(let i=0;i<28;i++){
                const [x,y]=P(end-6,264-r()*25,-60+r()*263);
                Coast.crown(c,r,x,y,27*q,14*q,true);
            }
        }
        // Both sides of the body and the lamp are built from the same
        // wheel contact. The ends differ in depth by the full car width.
        const z0=axle-half,length=458,tail=nose+length;
        const H=y=>465+y*unit;
        function car(c){
            const q=scale(nose,axle),w=unit*q;
            top(c,nose-2,519,14,length+9,122,'#1c1c2bb0');
            panel(c,nose+8,H(316),length-10,15,z0+12,'#102233');
            for(const x of [nose+42,nose+85,tail-79,tail-36]){
                const [px,py]=P(x,509,35),u=scale(x,35);
                const [xx,yy]=P(x+1,509,35);
                c.save();c.transform(xx-px,yy-py,0,u,px,py);
                E(c,0,0,12,12,iron);E(c,0,0,10,10,'#92543a');
                c.save();c.rotate((nose-800.4)/12);
                for(let j=0;j<6;j++){c.rotate(PI/6);L(c,'M0 -10V10',iron,1.8)}
                c.restore();E(c,0,0,5,5,'#352f36');E(c,0,0,2.4,2.4,'#af7954');
                c.restore();
                panel(c,x-14,504,28,5,28,'#432f30',iron,u);
            }
            for(const x of [nose+25,tail-93]){
                panel(c,x,502,69,7,26,'#1b2431');
                for(let j=0;j<3;j++)trace(c,[[x+22,505+j*2,24],[x+36,508+j*2,24],[x+50,505+j*2,24]],'#986446',scale(x));
            }
            const mid=nose+215;
            const wire=wireY(mid);
            trace(c,[[mid,382,75],[mid-42,341,75],[mid,wire,75],[mid+42,341,75],[mid,382,75]],iron,2.9*scale(mid));
            trace(c,[[mid-1,381,74],[mid-43,340,74],[mid,wire,74]],'#ba6640',scale(mid));
            trace(c,[[mid,wire,53],[mid,wire,97]],iron,3*scale(mid));
            panel(c,nose+23,H(-787),length-43,14,z0+26,'#73342c',iron,w*3);
            for(let i=0;i<18;i++){
                const x=nose+28+22*i;
                panel(c,x,H(-779),16,7,z0+25,'#253443','#522f2a',.6*scale(x));
                trace(c,[[x,H(-775),z0+24],[x+16,H(-775),z0+24]],'#ce975a',.88*scale(x));
            }
            panel(c,nose-2,H(-718),length+4,10,z0-1,'#ab432d',iron,w*3);
            panel(c,nose-2,H(-708),length+4,1.34,z0-1,'#ffb75a');
            flank(c);
            // Paint the face of the tram on a vertical plane. Short adjacent
            // strips preserve its foreshortening as the camera rounds the nose.
            const sprite=plate('tram-nose',-550,-753,1100,1232,1.65,b=>{
                cab(b);
                D(b,'M-528 -662Q-509 -721 -377 -725H331Q491 -723 520 -670L497 -651Q3 -688 -509 -648Z',
                    R(b,0,-722,0,-649,'#f28a3a','#b64f30','#6b3428'),iron,8);
                L(b,'M-506 -681Q-470 -712 -342 -712H323Q458 -712 504 -680','#ffbd5c',8);
                for(const x of [-405,405]){
                    E(b,x,-689,29,25,iron);E(b,x,-688,21,17,'#d6893c');E(b,x,-691,14,11,'#ffd678');
                }
                D(b,'M-550 341Q-46 365 538 338L538 388Q-58 418 -543 390Z','#162635',iron,9);
                L(b,'M-536 349Q-62 369 524 346','#52736e',7);
                B(b,-100,390,201,60,'#192a35');B(b,-76,418,154,54,'#2f3440');
                L(b,'M-68 423H67','#806354',6);
            }).canvas;
            const front=x=>P(nose,465,axle-x*unit)[0];
            const slices=56;
            for(let j=0;j<slices;j++){
                const l=j*1100/slices-550,r=l+1100/slices,X=front(l),W=front(r)-X;
                if(W<=0||X>1600||X+W<0)continue;
                const h=unit*scale(nose,axle-unit*(l+r)*.5);
                c.drawImage(sprite,j*sprite.width/slices,0,sprite.width/slices,sprite.height,
                    X-.46,horizon-753*h,W+.92,1232*h);
            }
            const X=front(0),foreshorten=(front(130)-front(-130))/260;
            if(foreshorten>0){
                put(c,X,horizon,foreshorten,0,w);
                lamp(c,t,clamp(n/35));c.restore();
                glow(c,X,horizon,150*w,'#fff29158');
            }
            // The shoe of the pantograph passes the suspension clip.
            const arc=s(92,10,abs(mid-450));
            if(arc)Harbour.gold(c,...P(mid,wire,75),24*arc);
        }
        function wireY(x){
            const v=(((x-base)%span)+span)%span/span;
            return 301+31*v*(1-v);
        }
        function wires(c){
            for(let i=0;i<bays;i++){
                const x=base+i*span,z=132,q=scale(x,z);
                trace(c,[[x,533,z],[x,282,z],[x,282,41]],iron,4.7*q);
                trace(c,[[x,327,z],[x,282,76],[x,301,75]],iron,2.7*q);
                trace(c,[[x+1,500,z],[x+1,288,z]],'#996451',1.42*q);
                for(let j=0;j<4;j++)side(c,x,285+j*3,67,1.64,16,iron);
                const cable=[];
                for(let j=0;j<=18;j++){
                    const v=x+span*j/18;
                    cable.push([v,wireY(v),75]);
                }
                trace(c,cable,iron,1.65*scale(x+span*.5,75));
                panel(c,x-6,485,13,48,z,iron);
            }
        }
        Coast.sea(g,t,horizon,0,false);
        const [ix,iy]=P(1622,51,1136);
        Coast.island(g,t,ix,iy+7*sin(1.3*t),.49*scale(1622,1136));
        for(const [x,z,id,k] of [[802,590,8,1.03],[1430,696,4,.82]]){
            const [bx,by]=P(x,851,z);
            Harbour.felucca(g,bx,by,k*scale(x,z),t,id,id===8?0:1);
        }
        tide(g,t);
        plate('viaduct in the afternoon',-2,-2,1604,904,1.2,c=>{
            cutting(c);deck(c);wires(c);
            scumble(c,1.66,1);
        }).draw(g);
        if(P(tail+22,521,z0)[0]>-42)car(g);
        plate('ivy against the parapet',-2,315,1604,433,1.4,c=>{
            parapet(c);scumble(c,1.34,.9);
        }).draw(g);
        glimmer(g,...P(nose,465,axle),1-s(39,46,n),1.14);
        for(let i=0;i<3;i++){
            const d=n-51,x=1760+136*i-d*(33-2.7*i);
            if(x< -270||x>1860)continue;
            Harbour.gull(g,x,272+64*i-1.6*d+52*sin(3*t+i),.49+.29*i,t*6.08+2*i,.28*sin(t*3+i));
        }
        if(n>42){
            const u=(n-42)/76;
            Mail.letter(g,t,1791-1452*u,355-108*sin(7*u)-146*s(.61,1,u),.41-.19*u,.22*sin(t*4));
        }
        // The hedge holds against the bank on the near side of the water.
        const bank=scale(652,-112),[bx,by]=P(652,825,-112);
        put(g,bx,by,bank);g.translate(-652,-825);
        plate('sea cut',-426,42,2472,913,1.02,foreground).draw(g);
        g.restore();
        B(g,0,0,1600,900,R(g,0,0,988,795,'#ed794e1c','#ffbe4909','#fa95711c'));
        glow(g,1404,118,595,'#ffdf7585');
        Cape.pollen(g,t,-265,33);
    }
    return {pass,view,closeView};
})();
