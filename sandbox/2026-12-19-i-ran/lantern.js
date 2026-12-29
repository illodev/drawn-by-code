// The same red lantern seen on the flying cape. The glass, balcony and
// rotating optics sit at different depths as the camera passes the gallery.
const Lantern=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const dark='#25344a',brass='#d79545';
    function enamel(g){
        const r=rnd('copper roof');
        D(g,'M-197 148L-249 535H257L204 148Z','#ffe3ad',dark,2);
        D(g,'M-216 294Q-9 244 223 299L246 449Q69 394 -234 436Z','#c44731');
        D(g,'M-194 153L-246 548H-110Q-77 378 -48 318L-81 330Q86 243 202 286L191 156Z','#433b6577');
        for(const [x,y,w] of [[48,311,63],[-158,361,32]]){
            put(g,x,y,w/64);
            for(const [k,col] of [[1,'#ae4934'],[.82,'#f3bf85'],[.64,'#152f45']]){
                put(g,0,0,k);
                D(g,'M-39 95V4C-39 -44 39 -44 39 4V95Z',col,dark,1);g.restore();
            }
            B(g,-3,-18,6,78,'#ac8160');B(g,-23,14,46,6,'#ab865c');
            D(g,'M-41 64H45L42 73H-39Z','#eee5b5',dark,1.3);
            g.restore();
        }
        // Bell roof and weathervane
        B(g,-4,-440,8,194,dark);
        E(g,0,-432,10,10,brass);E(g,3,-435,4,4,'#ffe294');
        D(g,'M-207 -97C-170 -120 -177 -220 -36 -262L-20 -279H19L29 -263Q145 -235 175 -131L210 -99Z',
            R(g,-185,-133,151,-252,'#5c3140','#a03833','#db452d','#f6723e','#fca453'),dark,3);
        D(g,'M-172 -128Q-156 -213 -29 -261Q-87 -204 -63 -132Z','#853637');
        for(let i=-3;i<=3;i++){
            const x=i*54;
            L(g,`M${i*6} -263Q${x*.88} -231 ${x} -108`,'#733231',3.3);
            L(g,`M${i*6+5} -258Q${x*.88+3} -231 ${x+4} -111`,'#ffb3649e',2.2);
        }
        D(g,'M-16 -264L-11 -298H10L17 -265Z',dark);E(g,0,-296,12,10,brass);
        E(g,0,-105,212,33,dark);E(g,2,-99,193,23,'#4e5561');
        D(g,'M-210 -103Q-19 -167 210 -103L210 -117Q14 -177 -210 -117Z','#b2382e',dark,2.4);
        L(g,'M-77 -139Q62 -151 206 -117','#ffa854',3.4);
        D(g,'M-149 -105Q0 -146 149 -105L158 132H-159Z',R(g,-160,0,156,0,'#1a374d','#32637b','#185064','#327d89','#98c4ad'),dark,3);
        for(let i=0;i<36;i++){
            const y=r()*220-101;
            dab(g,r()*209-115,y,5+r()*40,1.7,'#e1fff02a',-.83);
        }
        B(g,-157,76,314,63,'#153e4c');
        L(g,'M-154 85Q0 42 152 85','#0f2c42',10);
        g.save();
        g.clip(new Path2D('M-144 -139Q0 -337 144 -139L148 136L204 200L210 507H-221L-198 162L-148 124Z'));
        for(let i=0;i<4500;i++){
            const x=r()*426-213,y=r()*765-266;
            dab(g,x,y,1+r()*4,1+r(),r()>.5?'#fed27a2f':'#2b153621',r()*2);
        }
        g.restore();scumble(g,1.04,.81);
    }
    function rail(g){
        D(g,'M-303 136L-215 221Q-12 153 212 219L302 139Q-64 61 -303 136Z','#1b3146',dark,3);
        D(g,'M-305 125Q-19 46 304 125L304 153Q5 78 -304 153Z','#315363',dark,3);
        L(g,'M-294 126Q0 53 302 125','#74969a',5);
        for(let x=-285;x<287;x+=38){
            const y=95+32*(x/280)**2;
            B(g,x-4,y-118,8,124,dark);
            B(g,x+1,y-118,2.1,121,'#508697');
            if((x+285)%114===0){
                B(g,x-6,y-118,12,126,'#173448');
                E(g,x,y-118,8,8,brass);E(g,x+3,y-121,3.8,3.8,'#ffdb87');
                D(g,`M${x-11} ${y}l4 -22h14l4 22Z`,dark);
            }
        }
        for(const y of [-23,30,87]){
            const p=`M-298 ${y+34}Q0 ${y-32} 298 ${y+34}`;
            L(g,p,dark,y<0?10:5);L(g,p,'#657c80',1.8);
        }
        for(const x of [-145,-79,74,145]){
            L(g,`M${x} -108L${x*1.04} 94`,dark,11);
            L(g,`M${x+3} -107L${x*1.04+3} 94`,'#689a96',2);
        }
        scumble(g,1.12,.9);
    }
    function gallery(g,t,u){
        LevantSky(g,t,-80+t*65,1000);
        const zoom=.87+.44*u+.39*u*u, x=1086-209*u, y=455-54*u;
        for(let i=0;i<8;i++){
            const v=u*1.45-i*.12;
            Mail.letter(g,t,1450*v+170,724-513*v+91*sin(i*7+u*5),.22+.13*sin(i)**2,-.44+.2*cos(i+t),1,i);
        }
        put(g,x,y,zoom);
        plate('gallery',-280,-454,560,1010,1.78,enamel).draw(g);
        const wave=sin(t*9),tip=sin(t*9-1.6);
        D(g,`M0 -413Q-82 ${-432+17*wave} -221 ${-379+24*tip}L-162 ${-348+19*tip}
           L-204 ${-302+18*tip}Q-117 ${-354+15*wave} 0 -343Z`,'#e5462b','#622b2d',2);
        D(g,`M-2 -405Q-75 ${-423+12*wave} -178 ${-384+20*tip}Q-85 ${-408+17*wave} -2 -395`,'#ffa548');
        const lens=sin((u-.83)*3.54),flash=s(.53,.94,u);
        E(g,0,-21,67,86,'#163344');E(g,0,-22,63,82,'#bb7b35');
        for(let i=0;i<17;i++){
            const y=-94+i*9, w=Math.sqrt(1-((i-8)/9)**2)*60;
            B(g,-w,y,w*2,8,R(g,-w,y,w,y,'#7f633e','#f6af4b','#fff7a4','#ffcb59','#96512e'));
            B(g,-w+1,y+1,w*2-2,1.6,'#ffeb91');
        }
        // The Fresnel glass catches the rotating lamp. Its core and the
        // narrow bands of reflected light are inside the brass housing.
        const lampX=lens*37;
        g.save();
        g.beginPath();g.ellipse(0,-22,62,81,0,0,tau);g.clip();
        put(g,lampX,-28,.56+.42*flash,0,1.05);
        glow(g,0,0,81,'#ffe27cce');
        glow(g,0,0,56,'#fffaae');
        glow(g,0,0,35,'#ffffe8');
        g.restore();
        for(let i=0;i<16;i++){
            const y=-92+9*i,h=max(0,1-((y+27)/71)**2),w=h*(16+27*flash);
            D(g,`M${lampX-w} ${y}Q${lampX} ${y-2} ${lampX+w} ${y}Q${lampX} ${y+2+h} ${lampX-w} ${y}`,'#fffedaaf');
        }
        g.restore();
        for(let i=-1;i<=1;i++)L(g,`M${i*63} -112L${i*63} 70`,'#8e5a36',3);
        D(g,'M-138 -96L-90 -112L-146 9Z M133 -102L108 38L85 42L120 -98Z','#b2f3f54a');
        // Light passing through the gallery, behind the ironwork.
        alpha(g,.38+.56*flash,()=>{
            g.globalCompositeOperation='screen';
            put(g,lampX,-24,1,PI-.19+.49*(1-u),.52+flash*1.3);
            D(g,'M0 -58L1400 -240V270L0 49Z',R(g,0,0,1280,0,'#ffca5689','#fff2bc00'));
            D(g,'M0 -27L1260 -110L1250 159L0 39Z',R(g,0,0,1200,0,'#ffe6926e','#ffefa100'));
            g.restore();
            glow(g,lampX,-28,149+218*flash,'#ffb031');
        });
        put(g,18*(.5-u),0,1.02);
        plate('balustrade',-321,-150,642,384,1.82,rail).draw(g);
        // A warm edge on the side of the iron facing the lamp.
        for(let x=-285;x<287;x+=38){
            const dx=lampX-x,lit=1-s(5,102+86*flash,abs(dx));
            const xb=x+3.4*Math.tanh(dx/8);
            alpha(g,lit,()=>L(g,`M${xb} -17V69`,R(g,0,-18,0,69,'#ffe7a7','#f7a04d00'),1.8));
        }
        L(g,'M-298 6Q0 -60 298 6',R(g,lampX-128,0,lampX+128,0,
            '#ffcf7e00','#ffdc90c9','#ffcf7e00'),2.1);
        g.restore();
        // Only soft scatter and a brief optical flare reach the camera.
        alpha(g,.08+.47*flash,()=>{
            g.globalCompositeOperation='screen';
            glow(g,lampX,-28,171+331*flash,'#ffae46');
            glow(g,lampX,-28,57+125*flash,'#ffe680');
        });
        alpha(g,.48*s(.47,.86,u),()=>{
            put(g,lampX,-28,1,0,.026);
            glow(g,0,0,85+427*flash,'#fffddf');g.restore();
        });
        g.restore();
        const v=s(.11,.82,u);
        Mail.letter(g,t,-231+2040*v,727-303*v-156*sin(v*PI),1.3-.67*v,-.31+.46*v,1,.65);
        Cape.pollen(g,t,712,23);
        B(g,0,0,1600,900,`rgba(255,244,198,${.96*s(.84,1,u)})`);
    }
    return Object.assign(gallery,{enamel,rail});
})();
