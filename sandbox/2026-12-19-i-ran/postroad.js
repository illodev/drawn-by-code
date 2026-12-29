// From the roofs on the quay to the red enamel box at the turn of the road.
const PostRoad=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const ink='#572735',light='#ffe59d',tile='#d44e2e';
    function pots(g,r,x,y,k){
        put(g,x,y,k);
        D(g,'M-71 41L-65 -176L78 -180L89 63Z','#e8995a',ink,3.8);
        D(g,'M-67 -166L-17 -151L-14 40L-70 46Z','#814246');
        D(g,'M-63 -185L87 -179L79 -126L6 -121L-68 -130Z','#61213487');
        for(let i=0;i<7;i++){
            const y=-117+i*21;
            L(g,`M-66 ${y}l51 6l94 -5`,'#7731329c',2);
            L(g,`M-10 ${y+8}l70 -4`,light,1.3);
            L(g,`M${8+29*(i%2)} ${y+5}v17m-53 -22v17`,ink,1.3);
            dab(g,24+30*r(),y+12,14,4,'#a84132bb',-.06);
        }
        for(const x of [-43,28]){
            put(g,x,-187,.83);
            D(g,'M-25 34L-19 -73H21L27 32Z',R(g,-22,-55,19,-55,'#62273a','#c44831','#ffab5c','#bb4131'),ink,3);
            for(const h of [-69,-42,-37,-11]){
                E(g,0,h,27,6,ink);E(g,0,h-2,26,5,tile);
                dab(g,7,h,11,2,light,.04);
            }
            E(g,0,-71,24,5,light);E(g,0,-70,21,4,ink);g.restore();
        }
        D(g,'M-85 -196L50 -200L102 -186L101 -161L-29 -153L-86 -168Z','#a1473d',ink,3.4);
        D(g,'M-85 -196L46 -201L101 -186L-30 -177Z',light);
        D(g,'M-30 -177L101 -186L99 -166L-30 -158Z',tile);
        L(g,'M-23 -174L96 -182',light,2.4);
        for(let i=0;i<168;i++)dab(g,134*r()-60,-156+160*r(),1+r()*7,.6+r()*1.7,i%2?'#67263769':'#ffe19b77',-.21);
        g.restore();
    }
    function pantiles(g){
        const r=rnd('vermilion');
        const shades=['#bd3729','#bc4833','#dd5836','#a93e35','#e6693d'];
        pots(g,r,464,58,1.07);pots(g,r,2191,57,1.25);
        D(g,'M0 26L3450 23L3450 654L0 657Z','#632539');
        // Spacing increases down the pitch. The next row covers the
        // narrow end of each tile and throws a short shadow on the lip.
        for(let row=8;row>=0;row--){
            const v=row/8,y=17+row*(37+27*v),k=.86+.83*v;
            for(let i=-26;i<112;i++){
                const x=410+(i*40-419)*k-116*v;
                if(x< -99||x>3375)continue;
                put(g,x,y+2*r(),k,.014*(r()-.5));
                g.transform(1,0,(x-761)/5937-.21,1,0,0);
                D(g,'M-3 -3L42 -2L45 48Q40 57 26 55Q13 41 -1 56Z',shades[Math.floor(r()*5)],ink,1.6);
                D(g,'M-3 52L-1 0L23 0L28 53Q11 36 -3 52Z',R(g,-1,7,23,2,'#733037','#d54e2f','#ffb467','#ff8346','#923437'));
                D(g,'M-3 55Q5 32 25 48L30 57Q15 44 0 59Z','#712337');
                L(g,'M-2 52Q6 34 22 46L28 52Q35 55 42 51','#ffac62',2.4);
                L(g,`M10 12L12 ${21+r()*19}M28 34L30 49`,'#ffec9566',2);
                for(let h=0;h<19;h++)dab(g,41*r(),51*r(),1+5*r(),.3+1.6*r(),h%2?'#ffeb933f':'#4a1f2c51',r()-.41);
                g.restore();
            }
        }
        for(let i=0;i<60;i++){
            put(g,57*i,6+r()*3);
            D(g,'M-8 22Q-3 -9 14 -11L63 -8Q48 -1 50 23Z',R(g,1,-9,1,21,light,'#f0673a','#9a3932','#772338'),ink,2.2);
            L(g,'M54 -6Q44 4 46 21M13 -7H49','#ffad64',2.4);
            for(let j=0;j<21;j++)dab(g,46*r(),r()*24-5,1+r()*6,1,j%2?'#ffe4857c':'#692a328a',r()-.66);
            g.restore();
        }
        scumble(g,1.43,.93);
    }
    function laundry(g,t,x,y){
        put(g,x,y,.832,-.056);
        const cord=x=>.000211*x*(2080-x);
        for(let i=0;i<12;i++){
            const x=100+159*i,a=cord(x),b=cord(x+126)-a;
            const z=24*sin(t*5.4+.83*i),d=81+33*cos(t*4.3+.81*i);
            const h=i%3?128:204;
            put(g,x,a,1,Math.atan2(b,126));
            const cloth=`M0 -3Q63 7 125 -3Q${154+z} 51 ${122+d} ${h+z}Q${66+d} ${h+31+z} ${d-8} ${h}Q24 121 0 -3Z`;
            g.save();g.clip(D(g,cloth,['#fff3d4','#6fc6c3','#faf6d7','#dc6051'][i%4],'#543541',2));
            for(let j=0;j<6;j++){
                put(g,j*24,0);
                D(g,`M0 0Q41 71 ${d+31} ${h+37}L${d+59} ${h+37}Q37 60 0 0`,'#71354a29');
                L(g,`M9 0Q30 54 ${d-7} ${h+18}`,'#ffe9b791',4);
                g.restore();
            }
            g.restore();
            for(const j of [4,116])D(g,`M${j} -8l9 -3l3 31l-8 1Z`,'#ed9752',ink,2);
            g.restore();
        }
        L(g,'M0 0Q1040 456 2080 0','#543244',3.2);g.restore();
    }
    function tiles(g,t,u){
        Coast.sea(g,t,302,-20+129*u,false);
        Coast.village(g,30-488*u,435,1.09);
        laundry(g,t,469-1384*u,475+46*sin(2.6*u));
        put(g,-15-1384*u,588+46*sin(2.6*u),1,-.039);
        plate('red pantiles',-12,-374,3380,1017,1,pantiles).draw(g);
        g.restore();
        const x=74+1334*u,y=483-215*sin(u*3.1)+33*cos(t*7.9);
        Homeward.letter(g,t,x,y,1.24+.56*sin(u*PI),-.46*cos(3*u)+.088*sin(t*6));
        glow(g,1330,62,414,'#ffe4833d');
        const r=rnd(288);
        for(let i=0;i<8;i++){
            const x=468*i-1754*u,y=939-163*(.5+.5*cos(i*3.6));
            Coast.crown(g,r,x,y,201,158);
            for(let j=0;j<53;j++)dab(g,x+r()*302-151,y-116+r()*114,r()*10+6,r()*6+4,j%3?'#ed5263':'#ffa379',-.62);
        }
        Cape.pollen(g,t,518,76);
    }
    // The chip beneath each screw, reflected sky in the bevel, and worn
    // stripe left by the letters all belong to the enamel, never the lens.
    function enamel(g){
        const r=rnd('a hundred letters');
        const brass=R(g,391,760,932,885,'#9b4524','#f29839','#ffdc7f','#fff6ad','#dc7631','#fecd60');
        D(g,'M354 779L340 800L339 919L362 924L975 907L990 896L385 887Z','#581c2ba2');
        D(g,'M356 772Q650 751 988 768L989 899L356 909Z',brass,ink,3.8);
        D(g,'M369 782Q636 765 977 781L978 883L372 895Z',R(g,480,781,493,898,'#582533','#78312d','#b66022','#f7a737','#ffe383'),ink,1.9);
        D(g,'M390 800Q655 788 962 797L958 860L391 871Z',R(g,667,790,668,864,'#170f20','#261426','#352137','#7f3833'));
        D(g,'M389 802Q613 787 962 797L950 810Q648 797 406 810L407 868L391 871Z','#1b1422');
        // The channel slopes away from the enamel. Its inner edge catches
        // the trailing stripe of the envelope before the outside sill does.
        D(g,'M391 871L414 853L934 843L958 860Z',R(g,671,843,671,866,'#401b2b','#873f2a','#ffac49'));
        L(g,'M415 853L934 843','#a24e2d',1.8);
        L(g,'M420 859L615 855M784 852L923 850','#ffad508c',1);
        L(g,'M389 797Q691 783 959 796','#ffe492',4.6);
        L(g,'M391 871L957 860L967 880L374 894Z','#b85d26',1.3);
        L(g,'M376 781Q695 765 973 781M365 773Q643 754 919 767M355 782L356 889','#fff1a7',2);
        L(g,'M401 873L684 868M705 867L937 863','#fffaca',3.3);
        L(g,'M490 883Q701 876 912 872M395 899L564 896','#9f37279c',1);
        for(let i=0;i<3130;i++){
            const x=184+r()*881,y=r()*431+707;
            if(y>796&&y<871&&x>=387&&x<=962)continue;
            const on=x>350&&x<985&&y>768&&y<898;
            dab(g,x,y,.47+r()**4*9,.29+r()*.94,
                on?(i%4?'#76222050':'#fff4be8b'):(i%4?'#22082240':'#ffce7543'),r()*.46-.23);
        }
        for(const [x,y] of [[377,792],[973,791],[378,884],[971,876]]){
            put(g,x,y,1,1.8*r()-.95);
            E(g,-1,1,9.2,9.3,'#67252ab2');
            E(g,0,0,8.3,8.3,R(g,1,-7,-1,8,'#fff3b1','#fdb547','#99512a','#66302a'));
            L(g,'M-7 0H7',ink,2.4);L(g,'M-6 2H5','#f8ce79',1.2);
            L(g,'M-3 -6L1 -6','#fffbe6',2.2);g.restore();
        }
        for(const [x,y] of [[506,699],[326,737],[985,695],[762,961],[853,991],
            [251,678],[916,614],[232,814],[772,735],[992,907],[577,768],[401,914]]){
            for(let i=0;i<7;i++){
                const w=r()*6+.6,d=x+r()*28,e=y+7*r();
                dab(g,d,e+1,w,.84,'#ffb45c91',-.11);
                dab(g,d,e,w,.79,i%3?ink:'#f7c56e',-.15);
            }
        }
        // Slender postal pinstripes continue around the cylindrical body.
        L(g,'M151 994Q478 942 1054 956M151 1003Q545 946 1055 966','#f9a23c',3.1);
        L(g,'M170 1005Q549 951 1056 969','#5f1a2a',1.6);
        scumble(g,1.32,.82);
    }
    function box(g){
        Mail.postbox(g,true);
        plate('weathered brass',125,521,986,593,2.51,enamel).draw(g);
    }
    function coast(g,t,cx,cy,k){
        const wind=cx-717;
        Coast.sea(g,t,404+.37*(cy-835),-.142*wind);
        Coast.village(g,-118+.44*wind,452+.61*(cy-835),1.14+.24*(k-1));
        put(g,cx,cy,k);g.translate(-676,-828);
        box(g);
    }
    // One trajectory, measured in frames either side of the cut to the slot.
    // The tips close in succession. Only then can they clear the metal edges.
    function fold(n){
        const sweep=s(-48,-12,n),brake=s(-17,11,n),touch=s(1,17,n),feed=s(17,34,n);
        const flap=.39*n+.46*sin(.184*n)+.86,fan=1-s(-11,11,n);
        const left=1-s(-11,5,n),right=1-s(-7,9,n);
        const x= -631+1408*sweep-124*brake+31*touch-11*feed;
        const y=463-118*sin(PI*sweep)+79*Math.exp(-.048*(n+11)**2)+36*Math.exp(-.063*n*n)+31*fan*sin(flap-.79)+205*brake+137*touch+88*feed;
        const tilt=-.018+fan*(.32*sin(n*.131+2.6)+.104*cos(flap*.41))-.045*brake+.045*touch;
        const h=.93+.045*fan*sin(.53*flap)-.44*brake-.205*touch-.104*feed;
        // Tip the long edge away from us. The folder bows against the sill
        // and straightens as the two corners follow the centre inside.
        const curl=-1.24-3.72*sin(PI*touch)+1.4*feed;
        return {x,y,k:1.55+.97*sweep-.536*feed,depth:-.41-.59*brake,curl,
            phase:flap,left,right,tilt,h,pitch:.064*fan*cos(.31*n),yaw:1-.23*sin(sweep*PI),feed};
    }
    function corner(p,u,v,z=0){
        const P=Mail.projection(p.h,p.depth,null,p.pitch,0,p.curl);
        const [i,j]=P(u,v,z),a=p.k*i*p.yaw,b=p.k*j*p.h;
        return [p.x+a*cos(p.tilt)-b*sin(p.tilt),p.y+b*cos(p.tilt)+a*sin(p.tilt)];
    }
    function post(g,n){
        const p=fold(n),{x,y,k,h,tilt}=p;
        if(n<-3)alpha(g,s(-22,-9,n)*(1-s(-8,-3,n)),()=>{
            E(g,x-76,508,152,12,'#701a388c');
        });
        if(n>=34)return;
        const edge='M310 101H1010V841.5L310 855Z';
        g.save();
        if(n>=10)g.clip(new Path2D(edge));
        if(n> -11){
            // Cast the moving footprint across the red hood, then into
            // the slot. The shadow tightens with the last flap.
            const touch=s(-4,17,n);
            alpha(g,s(-11,5,n)*(1-s(20,30,n)),()=>{
                put(g,-35+31*touch,56-46*touch);
                for(let i=0;i<5;i++){
                    const d=(1-touch)*i*3.2;
                    D(g,`M${corner(p,-81-d,-52-d)}L${corner(p,82+d,-51-d)}L${corner(p,81+d,52+d)}L${corner(p,-82-d,52+d)}Z`,'#35112e1c');
                }
                g.restore();
            });
        }
        Homeward.letter(g,n/24,x,y,k,tilt,p);
        if(n>=10){
            g.clip(new Path2D('M390 800Q655 788 962 797L958 860L391 871Z'));
            B(g,390,794,572,70,R(g,678,794,679,851,'#49173000','#5e24274f','#280f1fe8'));
            alpha(g,p.feed,()=>B(g,390,794,572,70,'#200f24ad'));
        }
        g.restore();
        if(n>=12)alpha(g,s(12,21,n)*(1-s(24,33,n)),()=>{
            L(g,'M482 852L827 845','#e58943',1.25);
            glow(g,582+174*p.feed,849,41,'#ffb44942');
        });
    }
    function glimmer(g,n){
        const f=s(25,41,n);
        if(!f)return;
        alpha(g,f,()=>{
            g.save();g.clip(new Path2D('M390 800Q655 788 962 797L958 860L391 871Z'));
            glow(g,685,879,237,'#ff7030cf');glow(g,674,879,91,'#ffc347');g.restore();
            L(g,'M557 870L806 865','#fff4ba',2.7);
            glow(g,682,860,74,'#ffd44a76');
            for(let i=0;i<19;i++){
                const a=f-i*.048+max(0,n-41)*.036;
                if(a>0)E(g,679+147*sin(i*1.67)*a,860-91*a*a,1.1,2.2,light,.4);
            }
        });
    }
    function roof(g,t,u){
        coast(g,t,1224-417*s(-.09,1.07,u),847-107*u,1+.28*u);
        post(g,24*t-40);g.restore();
        Cape.pollen(g,t,28,44);
    }
    function slot(g,t,u){
        coast(g,t+1.67,798,713-132*s(-.19,.89,u),1.789+.366*u);
        post(g,24*t);glimmer(g,24*t);g.restore();
    }
    return {tiles,roof,slot,box,coast,fold,corner,glimmer};
})();
