// The same sealed letter is small enough to perch on the postbox and large enough to lead the chase.
const Mail=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    // The fibres, cancellation and small chips in the wax stay fixed in
    // paper space, even when the letter fills almost the entire frame.
    function envelope(c,returned=false){
        const r=rnd('linen & vermilion'),ink='#674238',rust='#a7765d';
        const shell='M-83 -51Q-83 -53 -80 -53L82 -52L84 -49L83 48L79 52L-81 53L-84 51Z';
        D(c,shell,R(c,-69,-42,60,55,'#fff0c8','#f1d7a8','#ffeabe'),ink,1.34);
        c.save();c.clip(new Path2D(shell));
        D(c,'M-86 -52L2 17L85 -51V-12L4 25Z','#ad6b5059');
        D(c,'M-82 49L-11 -8Q-4 -14 9 -10L82 49L84 54H-85Z',R(c,0,9,0,51,'#f8deb4','#fff4d5','#f6d59d'),rust,.62);
        L(c,'M-81 50L-20 1M81 50L17 -2','#fffbdc',1.25);
        L(c,'M-77 46L-40 16M45 18L76 45M-80 46L-81 -44','#ab765649',.55);
        D(c,'M-85 -47Q-57 -25 -13 13Q-5 19 6 16L84 -43V-56H-85Z','#9a4f3d54');
        D(c,'M-85 -51L-10 7Q0 14 9 7L83 -49V-56H-85Z',R(c,-54,-49,14,9,'#fffae4','#fff3cb','#f9d79c'),'#9e684c',.66);
        L(c,'M-79 -50L-11 3M12 3L79 -48M-79 -51L76 -50','#fffff1',.84);
        const dye=['#305878','#c64431'];
        for(let i=0;i<12;i++)for(let j of [-50.5,45.2])
            D(c,`M${-80+i*13.4} ${j}h7.8l3.5 5.3h-7.65Z`,dye[i%2]);
        for(let i=0;i<7;i++)for(let j of [-81,75.2])
            D(c,`M${j} ${-43+i*12.3}v7.55l5.35 3.8v-7.7Z`,dye[1-i%2]);
        // A faded harbour cancellation, with the lighthouse of the addressee.
        put(c,39,-24,1,-.28);
        alpha(c,.66,()=>{
            for(const d of [14.3,12.95,9.78]){
                c.beginPath();c.arc(0,0,d,0,tau);c.lineWidth=d===14.3?.83:.44;c.strokeStyle='#6b6770';c.stroke();
            }
            D(c,'M-3.5 5L-1.6 -3H1.5L3.55 5M-3 -5L0 -8L3 -5M-3 -3V-4H3V-3Z','#676174');
            L(c,'M-7 6Q-4 4 0 6T7 5M-8 -3L-4 -4M8 -3L4 -4','#676174',.68);
            for(let i=0;i<19;i++)E(c,11.3*sin(i*tau/19),11.3*cos(i*tau/19),.61,.62,'#676174');
            for(let i=0;i<4;i++)L(c,`M-32 ${-5+3*i}q4 -2 9 .2t9 .1`,'#676174',.68);
        });
        c.restore();
        L(c,'M-70 32L-72 41L-65 41M-68 34L-69 39L-61 40M75 -35L74 -40L71 -41M-32 -41L-11 -23','#be835649',.5);
        for(let i=0;i<1700;i++){
            const x=r()*167-83,y=r()*105-53;
            dab(c,x,y,.14+r()**4*1.6,.062+r()*.26,r()>.59?'#9c603433':'#fffdea76',.17-r()*.42);
        }
        c.restore();
        L(c,'M-82 53L79 52L83 48M84 -45L84 46','#683d37',1.1);
        L(c,'M-82 51L63 50.6M-82 -51L-83 29','#fff9de',.65);
        if(returned){
            // The higher flap casts a soft shadow. The lower lip
            // of the seal stays on the pocket after it has been read.
            D(c,'M-79 -46L-9 10Q-4 14 9 10L78 -43L13 14Q-2 23 -19 6Z','#62304288');
            L(c,'M-73 -43L-11 5M14 2L70 -41','#fffdfa',1.12);
            L(c,'M-59 -23L-29 -2M-52 -16L-13 13M28 0L45 -14','#79514952',.41);
        }
        wax(c,returned);
    }
    function wax(c,returned){
        E(c,-.9,6.3,21,19.5,'#99503954');
        D(c,'M-17 -2Q-22 -15 -10 -17C-1 -24 7 -14 14 -14Q22 -11 18 -1Q23 10 13 14Q6 24 -5 19Q-19 18 -17 9Q-25 2 -17 -2',R(c,-5,-16,3,18,'#ff7b32','#c52b22','#821e24'),'#732323',.95);
        E(c,0,.4,16.3,15.7,R(c,-4,-12,7,17,'#ff723b','#db321d','#fd562a'));
        E(c,0,1.5,13.4,13.1,'#932021');E(c,.6,3,12.7,11.4,R(c,1,-10,5,13,'#9b1722','#d73822','#eb5224'));
        for(let i=0;i<33;i++)E(c,11.3*cos(i*tau/33),2+10.55*sin(i*tau/33),.47,.5,'#fc9755');
        const crest='M-10 -2Q-4 -3.2 0 1Q4 -5 10 -4Q4 -.5 0 7Q-5 0 -10 -2';
        put(c,.42,1.19);D(c,crest,'#7f1f22');c.restore();
        D(c,crest,R(c,-5,-4,4,8,'#fff2a1','#fac059','#ef8b31'));
        L(c,'M-12 -9Q-8 -14 -1 -14M1 -17L4 -16M15 -11L17 -9M-16 5L-17 1M5 14L9 12','#ffb365',1.12);
        L(c,'M-17 -6Q-18 -9 -15 -12M-8 -13L-6 -14M-5 -.4L-1 2M1 1L5 -2','#fff8a9',.61);
        E(c,-15,-10,1.35,.8,'#fff9c5',-.94);E(c,18,7,.84,1.32,'#fc7a39',.3);
        if(returned){
            const split='M-18 6L-13 8L-11 6L-5 10L1 8L3 10L9 6L13 7L17 4L20 6';
            D(c,split+'L20 11L17 9L12 12L9 11L2 15L-3 13L-5 15L-12 11L-15 12L-19 10Z','#f3ce9c');
            L(c,split,'#661d26',1.61);
            L(c,'M-18 9L-14 11L-11 10L-5 14L-1 12L2 14L8 10L13 11L17 8L19 9','#ff9e59',1.21);
            L(c,'M-15 12L-10 11L-6 15M-4 15L-2 14M13 11L17 9','#fff1b0',.46);
            for(const [x,y,a] of [[-22,5,1.3],[-16,16,-.6],[-15,20,.8],[18,13,-.86],[22,14,.32]]){
                put(c,x,y,1,a);
                D(c,'M-2 0L0 -1L1 .6L0 1.12Z','#ad3325','#8f3127',.36);
                E(c,-.5,-.4,.59,.22,'#ffb547');c.restore();
            }
        }
    }
    // The stiff pocket, flap, wax and flower each stand at their own
    // height. The sign of depth changes when the lower edge goes
    // into the postbox first. Drawing coordinates have already been
    // rotated and scaled by the wing animation.
    function projection(h,depth,bend,roll=0,twist=0,curl=0){
        const slope=Math.sqrt(max(0,1-h*h))*depth;
        return (u,v,z=0)=>{
            const q=1/(1-(v*slope+.092*u*depth)/456);
            const lift=curl*(u/84)**2*(.57+.43*v/53);
            return [q*(u+roll*v),q*(v*(1+twist*u/84)+(bend?bend(u):0)-(lift+z)*slope/h)];
        };
    }
    function solid(g,a,bend,roll,twist,o){
        const h=o.foreshorten,front=o.depth>0?1:-1;
        const P=projection(h,o.depth,bend,roll,twist,o.curl);
        const d=Math.sqrt(max(0,1-h*h)),v=front*52;
        function path(nodes,z=0){
            let path='';
            for(let i=1;i<nodes.length;i++){
                const [x,y]=nodes[i-1],[X,Y]=nodes[i],n=Math.ceil(Math.hypot(X-x,Y-y)/9);
                for(let j=Number(i>1);j<=n;j++)
                    path+=(path?'L':'M')+P(mix(x,X,j/n),mix(y,Y,j/n),z);
            }
            return path;
        }
        // Tangent frame at a point on the top surface.
        function place(x,y,z){
            const [a,b]=P(x,y,z),[c,e]=P(x+1,y,z),[f,j]=P(x,y+1,z);
            g.save();g.transform(c-a,e-b,f-a,j-b,a,b);
        }
        const ink='#613632',shade='#ad6945',linen='#fff4d0',r=rnd(156);
        const corners=[[-83,-51],[-81,-53],[81,-52],[84,-49],[83,49],[80,52],[-81,53],[-84,51],[-83,-51]];
        const pocket=path(corners);
        const thickness=2.27+.79*d;
        D(g,path(corners,-thickness),R(g,-84,0,84,0,'#945436','#f8c071','#c07843','#fff8ca','#b56b38'),ink,1.01/h);
        for(let l=0;l<3;l++){
            L(g,path([[-83,v],[64,v],[81,v-.34*front]],-.64-.96*l),[linen,'#a85e3b','#f2ca8b'][l],.5/h);
        }
        g.save();g.clip(D(g,pocket,R(g,-54,-53,43,54,'#fff5cd','#e9c88c','#ffefc5'),ink,.91/h));
        const hem=path([[-84,52],[-9,-10],[2,-14],[12,-8],[84,52],[-84,54]]);
        D(g,hem,R(g,0,0,2,53,'#f1cb8b','#fff1c8','#f4c884'),shade,.73);
        L(g,path([[-78,49],[-23,8]]),linen,1.31);
        const flap=[[-83,-52],[-11,6],[-4,10],[3,11],[11,7],[84,-51],[-83,-53]];
        D(g,path(flap.map(([x,y])=>[x-2,y+7])),R(g,-6,-43,6,16,'#7c3d284a','#752b2399'));
        const crest=path(flap,1.19);
        D(g,crest,R(g,1,-52,3,11,'#fffae5','#fff2c6','#f4cb85'),ink,.92);
        L(g,path([[-80,-51],[-10,4],[-1,9],[9,6],[82,-52]],1.57),'#fffde8',1.45);
        for(let i=0;i<1643;i++){
            const x=r()*167-83,y=r()*105-53;
            dab(g,...P(x,y),.16+r()**4*1.72,.071+r()*.37,i%2?'#8f3d283a':'#fffdeba9',r()-.47);
        }
        const inks=['#2e5577','#be4129'];
        for(let i=0;i<12;i++)for(const y of [-50,45]){
            const x=-80+i*13.4;
            D(g,path([[x,y],[x+7.8,y],[x+11,y+5.4],[x+3.4,y+5.4]]),inks[i%2]);
        }
        for(let i=0;i<7;i++)for(const x of [-81,75]){
            const y=-43+i*12.3;
            D(g,path([[x,y],[x,y+7.55],[x+5.35,y+11],[x+5.35,y+3.8]]),inks[1-i%2]);
        }
        place(39,-24,1.2);g.rotate(-.28);g.globalAlpha*=.61;
        for(const z of [14.3,12.95,9.78]){
            g.beginPath();g.arc(0,0,z,0,tau);g.lineWidth=z===14.3?.83:.44;g.strokeStyle='#6b6770';g.stroke();
        }
        D(g,'M-3.5 5L-1.6 -3H1.5L3.55 5M-3 -5L0 -8L3 -5M-3 -3V-4H3V-3Z','#676174');
        L(g,'M-7 6Q-4 4 0 6T7 5M-8 -3L-4 -4M8 -3L4 -4','#676174',.68);
        for(let i=0;i<19;i++)E(g,11.3*sin(i*tau/19),11.3*cos(i*tau/19),.61,.62,'#676174');
        for(let i=0;i<4;i++)L(g,`M-32 ${-5+3*i}q4 -2 9 .2t9 .1`,'#676174',.68);
        g.restore();g.restore();
        L(g,path([[-80,v],[75,v]]),'#fff6d6',.81/h);
        L(g,path([[-78,v],[-41,v],[6,v]],-thickness),'#85452e',.43/h);
        // Extrude the two halves of the broken seal and leave the seam open.
        E(g,...P(-3,6),24,21,'#77402e80');
        for(let i=0;i<6;i++){
            place(0,0,i*.92);
            E(g,0,1,19.55,18.3,i%2?'#8c201e':'#ac3223');g.restore();
        }
        place(0,0,5.64);
        wax(g,true);g.restore();
        E(g,...P(44,17),25,17,'#7b4e3065');
        place(25,-6,3.8);
        // The flower lifts slightly clear of the stiff paper.
        g.transform(1,-.027,0,1+d*.16,0,0);o.flower(g,a);g.restore();
    }
    // A letter can bow either way about its stiff wax centre. Each
    // short section follows the tangent of the paper. Shared endpoints
    // keep the airmail stripes and the stamped mark continuous.
    function paper(g,bend,pitch,twist,returned){
        const art=returned?plate('the opened reply',-88,-56,176,112,5,c=>envelope(c,true)):
            plate('flax-letter',-88,-56,176,112,5,envelope);
        if(!bend){art.draw(g);return}
        for(let x=-88;x<88;x+=4){
            const y=bend(x),dy=(bend(x+4)-y)/4;
            const size=1+twist*(x+2)/84;
            g.save();g.transform(1,dy,pitch,size,x,y);
            const extra=x===84?0:1.04;
            g.drawImage(art.canvas,(x+88)*5,0,(4+extra)*5,560,0,-56,4+extra,112);
            g.restore();
        }
        // Warmer reflected light on the side turning away from the sky.
        for(let side of [-1,1]){
            const a=bend(80*side);
            const rim=[];
            for(let i=0;i<10;i++){
                const X=side*(21+6.6*i);
                rim.push([X+52*pitch,bend(X)+52*(1+X/84*twist)]);
            }
            L(g,'M'+rim.join('L'),a>0?'#874d38':'#be8357',.91);
        }
    }
    function letter(g,t,x,y,k,tilt,fly=1,phase=0,takeoff=null){
        put(g,x,y,k,tilt);
        const a=takeoff?.phase??(phase+t*12.1+sin(t*3.1+phase)*1.12);
        const roll=takeoff?.pitch??(fly*.114*sin(a*.48+.26));
        const bank=takeoff?0:.048*fly*cos(.4*a);
        const curved=k>1.05&&fly>.001;
        const bend=curved?(X=>{
            const u=clamp((abs(X)-15)/70),bias=X/84;
            // Each tip reaches the top first. Tension then passes
            // inwards from the folds towards the heavier centre.
            return fly*u*u*(-10.5*sin(a+.36+.14*bias)-1.4+3.1*bias*cos(.53*a));
        }):null;
        const twist=fly*.058*sin(a*.43);
        g.transform(takeoff?.yaw??1,bank,0,takeoff?.foreshorten??(1-abs(roll)*.76),0,0);
        function wing(dir){
            const unfurl=takeoff?(dir>0?takeoff.right:takeoff.left):fly;
            if(unfurl<.001)return;
            const h=sin(a+.09*dir),d=sin(a-.79+.09*dir);
            const y=-51*h-11,z=y-53*d,w=53-14*h*h,end=w+60-18*d*d;
            put(g,dir*76,-8+(bend?bend(76*dir):0),dir*unfurl, -dir*.16*(1-unfurl),(.75+.25*unfurl)*(takeoff?.stow?s(0,.39,unfurl):1));
            const shape=`M-13 -33Q12 ${-26+y*.51} ${w} ${y-18}
                Q${end-28} ${.5*(y+z)-20} ${end} ${z-12}
                Q${end-7} ${z-3} ${end-21} ${z+10}l4 1L${w+13} ${z+24}l4 2
                Q${w-1} ${(y+z)*.5+31} ${w-9} ${y+27}Q19 ${y*.38+32} -13 30Z`;
            g.save();g.clip(D(g,shape,R(g,-2,-10,103,z,'#eed0a6','#fff9de','#fff8eb'),'#624338',1.17));
            D(g,`M-12 30Q17 ${y*.51+19} ${w} ${y+1}L${end} ${z-11}L${w-6} ${y+20}Z`,R(g,w,y-4,w,y+23,'#c59f83','#f5e1c4'));
            D(g,`M-13 -33L${w} ${y-18}L${w} ${y}Z`,'#d4ad8270');
            L(g,`M-11 -26L${w} ${y-12}L${end-5} ${z-8}M-4 24L${w} ${y}L${end-5} ${z-9}`,'#fffefa',1.32);
            L(g,`M${w} ${y-18}L${w} ${y}L${w-9} ${y+27}M${w} ${y}L${end-18} ${z+11}M-11 20L${w} ${y-1}`,'#876757b0',.67);
            B(g,-10,-150,145,300,`rgba(63,55,78,${.23*(1-s(-.82,.81,h))})`);
            g.restore();g.restore();
        }
        if(fly>.005){wing(1);wing(-1)}
        if(takeoff?.depth)solid(g,a,bend,roll,twist,takeoff);
        else paper(g,bend,roll,twist,takeoff?.flower);
        if(takeoff?.flower&&!takeoff.depth){
            // The stem is pinched in the fold. Use the actual tangent
            // and tilt of the local paper for the pressed flower.
            const x=25,y=-6,height=X=>bend?bend(X):0;
            g.save();g.transform(1,(height(x+8)-height(x))/8,roll,1+twist*x/84,
                x+roll*y,height(x)+y*(1+twist*x/84));
            takeoff.flower(g,a);g.restore();
        }
        if(fly>.2)alpha(g,.61*s(.4,1,cos(a*.54)),()=>glow(g,-10,-11,11,'#ffef917a'));
        g.restore();
    }
    function postbox(g,close=false){
        plate(close?'postbox at arm’s length':'postbox',-40,433,1330,close?748:500,close?2.45:1.3,c=>{
            const r=rnd(276);
            D(c,close?'M121 1184V728Q118 504 466 498H790Q1080 496 1097 708V1184Z':'M121 940V728Q118 504 466 498H790Q1080 496 1097 708V945Z',R(c,0,518,0,920,'#ff8050','#ed472a','#b72926','#93282a'),'#562939',5);
            D(c,close?'M124 1184L123 704Q152 496 481 503H601Q280 540 325 796V1184Z':'M124 885L123 704Q152 496 481 503H601Q280 540 325 796V934Z','#8d2a35');
            D(c,'M242 591Q389 493 728 511Q955 510 1043 615Q965 569 823 579Q395 553 242 591','#ff9e59');
            L(c,'M308 549Q500 472 895 522','#ffda7c',6);
            D(c,'M73 699Q302 670 1111 686L1125 726Q580 709 69 755Z','#681f30','#501f32',5);
            D(c,'M71 705Q505 673 1120 689L1113 707Q552 691 69 727Z','#ff5933');
            L(c,'M110 712Q239 697 579 692M947 693L1104 694','#ffa657',4);
            D(c,'M356 772Q650 751 988 768L989 899L356 909Z','#f3ab41','#652333',6);
            D(c,'M370 782Q636 765 977 781L978 883L372 895Z','#a76325');
            D(c,'M390 800Q655 788 962 797L958 860L391 871Z','#291d29');
            L(c,'M396 797Q688 782 959 796','#ffe492',5);
            for(let i=0;i<760;i++){
                const x=r()*830+210,y=r()*142+552;
                dab(c,x,y,1+r()**4*9,.4+1.5*r(),r()>.5?'#ffcd7936':'#68162944',-.22);
            }
            scumble(c,.94,.52);
        }).draw(g);
    }
    return {letter,postbox,projection,wax};
})();
