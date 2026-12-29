// Vera, sea wind. The drawings share a head-space origin between the eyes
// and ears. Three sets of landmarks describe profile, upward gaze and laugh.
const Vera=(()=>{
    const {sin,cos,max,s,mix,clamp,put,draw:D,stroke:L,spot:E,glow,ramp}=Gouache;
    const pencil='#563225',hair='#563726',edge='#39271e',deep='#3d2b20';
    const skin='#f3b579',russet='#b46b43';
    function model(p){
        const v=clamp(p.turn*1.1),laugh=s(.08,.98,p.smile)*v*.42;
        const X=(a,b,c=b)=>mix(a,mix(b,c,laugh),v);
        const ex=X(-21,-56,-86),ey=X(17,34,19);
        const cx=X(59,47,0),cy=X(94,88,99)+3*p.breath;
        const corner=X(11,-12,-44),level=X(73,80,74);
        const nearEye=[X(56,-2,-30),X(1,-5,-7)];
        // The far orbit travels around the head. Its inner corner clears the
        // silhouette first, followed by the iris and finally the temple.
        // Keep the entire cell opaque even when only a sliver is visible.
        const orbit=25*v*(1-v)**2+2*s(.07,.26,v)*(1-s(.36,.70,v));
        const farEye=[X(88,53,50)-orbit,X(-2,-7,-4)];
        const farWidth=.408+.282*s(.01,.66,v)+.19*laugh;
        const temple=X(77,66.1,69.5);
        const visible=clamp((temple-farEye[0]+12*farWidth)/(25*farWidth));
        return {v,laugh,X,ex,ey,cx,cy,corner,level,nearEye,farEye,farWidth,temple,visible};
    }

    // Work in the same basis as the chin. Only the base of the neck follows
    // the torso. A clipped plane of warm shade crosses the entire jaw hinge.
    function neck(g,m,root){
        const {X,cx,cy,ex,ey,corner,level}=m;
        const back=X(-34,-41,-57),throat=X(24,32,14);
        const throatY=X(84,91,99);
        const path=`M${back-4} 9L${throat} 15
            L${throat} ${throatY-8}
            C${throat} ${throatY+12} ${root(21,-26)} ${root(26,-5)}
            L${root(17,17)}L${root(-24,-4)}
            Q${root(-7,-25)} ${back} ${ey+32}Z`;
        g.save();g.clip(D(g,path,'#efac70',pencil,1.12));
        D(g,`M${back-8} ${ey}L75 33L77 ${cy+45}
             Q${throat-20} ${cy+27} ${corner-8} ${level+5}Z`,russet);
        D(g,`M${ex} ${ey}Q${corner-19} ${level+9} ${cx+4} ${cy+8}
             L${cx+25} 41Z`,'#81422c91');
        L(g,`M${root(9,-2)}Q${root(12,-5)} ${root(12,-9)}`,'#b7673eba',.68);
        g.restore();
    }

    function eye(g,x,y,w,far,p,visible=1){
        const {open,effort,awe,smile,side,look}=p;
        const k=far?-1:1,op=open*(1-.18*effort-.03*awe-.18*smile);
        // In profile the far pupil passes behind the nose with the lid.
        // Keep its visible arc inside the portion of the orbit we can see.
        const gaze=3.25+2.35*side;
        const iris=k*mix(-12+(12+gaze)*visible,gaze,s(.27,.96,visible));
        const height=1.6-2.95*look;
        put(g,x,y,w*k,far?.02:.01,far?.91:.985);
        const down=effort*11,up=4.8*awe+smile*5+(p.brow??0)*(far?.79:1);
        const rise=(1-open)*(1-smile)*1.62;
        const lid=s(.01,.44,op);
        // Brows follow the glance and drop a little as the lids meet.
        g.save();g.translate(0,rise);
        D(g,`M-25 ${-13-up-down*.53}
           Q-8 ${-33-up-down*.24} 10 ${-24-up+down}
           Q17 ${-21-up+down} 18 ${-14-up+down*.78}
           C9 ${-21-up+down*.65} -4 ${-24-up+down*.64} -19 ${-13-up-down*.35}
           L-24 ${-10-up-down*.44}Z`,edge);
        g.restore();
        if(op>.03){
            put(g,0,(1-lid)*(4-5*smile),1,0,.03+.97*lid);
            const h=6-19.3*op;
            const rim=`M-13 6C-11 ${h+1} 2 ${h-5} 8 ${h+3}
               Q12 ${h+7} 11.6 6Q10 13 -1 ${10-1.6*smile}Q-10 10 -13 6`;
            g.save();g.clip(D(g,rim,'#ffe5b6'));
            put(g,iris,0,.57+.43*s(.1,.77,visible),0,1);g.translate(-iris,0);
            E(g,iris,height,5.55,10.65,'#422a1b',-.145*k);
            E(g,iris+.4*k,height+3,4.17,6.19,'#66412b',-.145*k);
            E(g,iris,height-1,3.8,7.44,'#30241a',-.145*k);
            g.restore();
            D(g,`M-16 -23H16V2Q3 ${h-4} -14 5Z`,'#91512e4b');
            E(g,iris+.87*k,height-4.4,.74+.51*visible,1.92,'#ffecb6',-.36);
            E(g,iris-1.6*k,height+3.4,.57,.67,'#d7985d');
            if(p.seaLight){
                E(g,iris+1.12*k,height-4.1,1.79,1.86,'#fffde0');
                E(g,iris-1.54*k,height+4.4,.91,1.1,'#ffde57');
                E(g,iris-2.7*k,height+2.9,.47,.51,'#fffbea');
            }
            g.restore();
            D(g,`M-13.45 6.7C-12 ${h+1} 0 ${h-8} 8 ${h+1.6}
               L11 ${h-.65}L9.8 ${h+3}L14 ${h+1.7}L11 ${h+5}
               Q12 ${h+8} 11.6 3Q9 ${h+.9} 1 ${h+1.6}Q-8 ${h+1} -13.1 7.6`,edge);
            L(g,`M-8 ${h+.42}Q-3 ${h-4} .8 ${h-3.75}`,'#91502fb3',.69);
            L(g,`M-11 7Q-6 10 -2 ${10-1.6*smile}`,'#a5654391',.58);
            g.restore();
        }
        if(lid<1){
            g.save();g.globalAlpha*=1-lid;
            if(smile>.15){
                D(g,'M-16 5Q-13 3 -12 1C-5 -9 8 -9 13 2Q6 -4 -3 0Q-10 2 -14 7L-13 4Z',deep);
                L(g,'M-10 -.6Q-8 -3 -5 -3.4M-14 3l-2.4 -1.6','#763e27',.68);
                L(g,'M-12 8Q-9 5 -5 5.2','#b468438c',.67);
            }else D(g,'M-14 3Q1 8 13 3Q1 12 -14 3',deep);
            g.restore();
        }
        g.restore();
    }

    // The lip corners terminate at a shared point on each side. Both
    // arcs are continuous while the jaw opens. The upper teeth follow
    // the whole inside edge of the lip with no gap at either end.
    function mouth(g,x,y,p,v){
        if(p.following){
            const joy=p.smile,part=s(.093,.5,p.breath);
            const left=64-6*joy,tip=58.4-5.8*joy;
            const lip=`M${left} ${tip}Q${69-3*joy} ${56.8+5*joy-2*part} 78.9 57.4`;
            if(part>.025){
                D(g,lip+`Q72 ${57.3+6*part} ${left} ${tip}Z`,'#864133');
                L(g,`M69 ${57+1.5*part}q4 ${-1.3*part} 8 -.3`,'#f2b882',.76*part);
            }
            L(g,lip,pencil,1.08);
            D(g,`M${left-1} ${tip+1}q-.9 -2.1 2.8 -2.5l-1.6 1.6Z`,'#713429');
            L(g,`M71 ${62+2*part}q2.8 .8 5 .06`,'#b76747a9',.64);
            return;
        }
        const m=p.smile,a=max(0,p.breath),part=s(.098,.57,a);
        const side=1-v,joy=s(.09,1,m);
        const h=part*(3.25+3.5*a+joy*6.2),rise=joy*5.25;
        put(g,x-1.6*v-1.7*joy,y-.45*joy,.5+.42*v+.52*joy,-.21*side-.029,1);
        const left=1.6*side-rise,right=-.61-rise*1.14;
        const upper=`M-15 ${left}C-8.6 ${-h*.516+.12*joy} 5 ${-h*.592+.34*joy} 13 ${right}`;
        const rim=upper+`C10.7 ${right+.84*h+1} 4 ${h*.86+1.25} -2 ${h*.846+.59}
            C-8 ${h*.84} -12 ${h*.46-.4*rise} -15 ${left}Z`;
        // A turned profile has a little more shadow at the back corner.
        if(h>.38){
            g.save();g.clip(D(g,rim,Gouache.ramp(g,0,-6,0,10,'#542c25','#793530','#ad5247')));
            D(g,`M-17 15Q-11 ${h*.26} -1 ${h*.34}Q9 ${h*.24} 15 15Z`,'#e28b70');
            const tooth=h*(.25+.114*joy);
            D(g,`M-17 -12H16V${right+tooth}C5 ${-h*.59+tooth} -10 ${-h*.51+tooth+.37*joy} -17 ${left+.55*tooth}Z`,
                Gouache.ramp(g,-15,0,13,0,'#deb88d','#fff3d4','#fff7db','#f5d9b2'));
            g.restore();
            L(g,rim,'#743b2f',.68);
        }
        L(g,upper,'#623226',1.18-.47*part);
        D(g,`M-16 ${left+.9}Q-15 ${left-1} -12 ${left-.7}L-14 ${left+.8}Z`,'#713429');
        L(g,`M-6 ${h*.84+3.9}q3 1.1 6 .44`,'#b7674799',.71);
        L(g,`M-3 ${h*.84+2.35}q3 .74 5.2 .18`,'#ffe2a8',.78);
        g.restore();
    }
    function face(g,p,m){
        const {v,X,ex,ey,cx,cy,corner,level}=m;
        const lip=1-s(.03,.46,v),j=X(80,76,67),l=X(51,32,48);
        // Trace the chin all the way back to the lobe. The last curve is
        // also the lower boundary of the cheek colour on every exposure.
        const side=`M${ex-7} ${ey}Q-52 -85 9 -95Q68 -98 ${X(81,65,66)} ${X(-22,-34,-23)}
            Q${X(83,71,82)} ${X(-11,-21,0)} ${X(78,68,72)} ${X(0,-12,13)}
            Q${X(76,68,70)} ${X(9,0,20)} ${X(80,73,71)} ${X(16,7,30)}
            Q${X(87,78,70)} ${X(24,22,36)} ${j+4*lip+3*m.laugh} ${l-8}
            Q${j+6*lip+2*m.laugh} ${l-4} ${j+lip*3} ${l}
            Q${j+6*lip} ${l+7} ${j-X(1,1,4)} ${l+10}
            Q${j-X(2,1.4,5.5)} ${l+13} ${j-X(2,2,9)} ${l+17}
            C${j-X(3,3,17)} ${l+28} ${cx+15} ${cy+1} ${cx} ${cy}`;
        const sweep=`C${cx-X(16,28,13)} ${cy+.3} ${corner+11} ${level+X(11,3,11)} ${corner} ${level}
            Q${ex+17} ${ey+30} ${ex+7} ${ey+15}`;
        const jaw=`M${cx} ${cy}`+sweep;
        const outline=side+sweep+'Z';
        g.save();g.clip(D(g,outline,skin));
        // Cast by the fringe and the lock in front of the ear.
        D(g,`M${ex-3} ${ey+4}L${ex+15} ${ey-5}L${ex+13} ${ey-16}
            Q${ex+28} -28 ${ex+63} -49Q${ex+82} -74 28 -69Q55 -63 74 -24L70 -108L-87 -103Z`,'#bd6f3a46');
        if(p.seaLight){
            // The ink sits on top of the reflected light. The far side
            // of the temple stays in cool shadow under the swinging lock.
            D(g,outline,ramp(g,ex,ey,86,16,'#873f4cba','#ac464037','#ff9e3377','#ffcf69'));
            Gouache.alpha(g,p.seaLight,()=>{
                D(g,outline,ramp(g,22,17,85,12,'#ffc76300','#ffdc7042','#fff5a8b8'));
                g.save();g.clip(new Path2D('M-100 -120H124V13H58V33H124V120H-100Z'));
                L(g,side,'#fff6b8',5.1);g.restore();
                L(g,jaw,'#ffb241',3.3);
                L(g,'M60 -19L64 -16M67 28L70 27','#fffabc',.78);
            });
        }
        const [x,y]=m.nearEye;
        // A narrow strip of the temple stays between the lid and the sky.
        const [tx,ty]=[m.temple,m.farEye[1]];
        g.save();
        g.clip(new Path2D(`M-80 -80H${tx+2}V${ty-18}Q${tx+1} ${ty-5} ${tx} ${ty}
            Q${tx-.3} ${ty+10} ${tx+1.6} ${ty+14}H-80Z`));
        eye(g,...m.farEye,m.farWidth,true,p,m.visible);
        g.restore();
        eye(g,x,y,X(.73,.97,1.04),false,p);
        put(g,x-4,y+26-5*p.smile,1,0,.62);glow(g,0,0,38,'#e56e415a');g.restore();
        if(p.smile>0){
            Gouache.alpha(g,p.smile,()=>{
                put(g,x-6,y+19,1,0,.62);glow(g,0,0,34,'#e3623b52');g.restore();
                put(g,m.farEye[0]+3,y+22,1,0,.72);glow(g,0,0,24,'#df643d49');g.restore();
                L(g,`M${x-19} ${y+19}l2 -3m3 2l1.5 -2M${x+7} ${y+24}l2 -3`,'#cd633a9c',.76);
            });
        }
        for(const [a,b,r] of [[-12,27,1.76],[-4,22,1.69],[5,23,1.56],[-2,31,1.32]])
            E(g,x+a,y+b-7*p.smile,r,r*.94,'#b95d38');
        for(let i=0;i<3;i++)E(g,53+6*i,10+3*sin(i*8)+7*m.laugh,1.3*s(.5,.8,v),1.39,'#b55d3b');
        g.restore();
        if(p.seaLight){
            // Stop the ink at the bridge. Only the nose projects beyond it.
            g.save();g.clip(new Path2D('M-100 -120H124V13H58V33H124V120H-100Z'));
            L(g,side,pencil,1.03);g.restore();
        }else L(g,side,pencil,1.03);
        L(g,jaw,'#673922',1.12);
        const nx=X(93,54,22),ny=X(27,13,26),start=X(78,39,30),rise=X(2,-6,32);
        const base=X(81,53,18),bottom=ny+X(11,9,0);
        // The bridge foreshortens on the turn and the tip falls inside the cheek.
        const bridge=`M${start} ${rise}C${start-X(2,.8,7)} ${ny-X(5,4,12)} ${nx} ${ny-X(7,10,6)} ${nx+1} ${ny}
            Q${nx+2} ${ny+3} ${base} ${bottom}`;
        if(!p.seaLight)D(g,bridge+`L${base-5} ${bottom+2}L${start-6} ${rise+1}Z`,skin);
        if(p.seaLight){
            D(g,bridge+`L${base-5} ${bottom+2}L${start-6} ${rise+1}Z`,ramp(g,69,32,93,26,'#fecd70','#fed37b','#fff1ac'));
            L(g,bridge,'#ffea94',3.18);
        }
        L(g,bridge,pencil,1-.56*m.laugh);
        D(g,`M${base-12} ${ny+7-v*2}q3 -4 6 -1q-3 -1 -6 2`,'#854226');
        mouth(g,X(73,43,-17),X(58,49,44)+.9*p.breath,p,v);
    }

    // The tips on the nape, the temple and the crown catch the wind on
    // different frames. Keep the two small clips fixed to the temple.
    function hairBack(g,p,m){
        const {t,wind}=p;
        const {v,X,ex,ey}=m;
        const a=sin(9*t+1.1*sin(t*4.4)),b=sin(10*t-1.6),c=sin(8*t-2.6);
        const toss=p.sweep;
        const x=-137-24*wind-7*a-5*toss, y=8+22*v+29*(1-wind)+9*b+12*toss;
        put(g,X(-130,0,9),X(-14,-1,3));
        D(g,`M60 -81C96 -58 77 -29 84 -13Q93 2 110 ${-2+6*toss}
            Q132 -7 132 ${-21+c*6}Q136 -5 109 1
            Q135 -1 144 ${24+8*b}Q133 13 117 12
            Q145 39 130 ${61+8*b}Q126 35 108 31
            Q130 63 111 ${75+5*b}Q116 66 109 61
            Q110 84 80 89Q88 83 89 71Q82 91 56 94
            Q63 86 55 74Q44 104 13 100Q28 89 17 70L-16 51Z`,hair,edge,.76);
        D(g,`M74 -40Q78 3 114 14Q96 14 95 11Q124 38 114 70Q114 49 90 44
            Q97 54 92 69Q86 82 66 79Q83 52 59 44Z`,deep);
        D(g,`M65 -50Q100 30 134 ${-7+11*a}Q107 32 65 -50M80 1Q125 30 117 ${66+9*b}
            Q128 38 80 1`,edge);
        g.restore();
        D(g,`M-8 -90L-16 51
            Q-40 59 -36 84Q-46 78 -45 72Q-53 93 -76 ${90+17*v+9*c}
            Q-73 ${84+14*v} -79 ${80+13*v}
            Q-92 ${98+17*v} -118 ${89+15*v+6*a}
            Q-106 ${92+8*v} -105 ${81+5*v}
            C-134 ${97+7*v} -166 ${y+48} ${x+4} ${y+35}
            Q${x-13} ${y+46} ${x+3} ${y+57}
            Q${x-28} ${y+50} ${x-15} ${y+22}
            Q${x-36} ${y+32} ${x-27} ${y+51}
            C${x-50} ${y+27} ${x-12} ${y+2} ${x+9} ${y-11}
            Q${x-19} ${y-6} ${x-19} ${y+6}
            C${x-18} ${y-32} -124 -64 -108 -68Q-68 -113 -2 -108Z`,hair,edge,.86);
        D(g,`M-71 13Q-116 56 -109 ${77+14*v}Q-105 ${93+15*v} -87 ${92+14*v}
            Q-96 ${79+9*v} -80 53Q-86 ${74+v*15} -69 ${87+13*v}
            Q-42 78 -37 54L-5 9Z`,deep);
        D(g,`M-96 6Q${x+3} ${y+26} ${x+18} ${y+50}Q${x+5} ${y+44} ${x+14} ${y+22}
            Q${x-14} ${y+51} ${x+3} ${y+57}Q${x-24} ${y+42} ${x+5} ${y+11}Z`,deep);
        L(g,`M-75 -25Q-99 4 ${x+34} ${y+4}Q${x+1} ${y+11} ${x-9} ${y+37}
          M-82 30Q-109 ${y+50} -92 ${y+70}`,'#2e211dda',.74);
        D(g,`M${ex+4} ${ey+1}Q${ex-24} ${ey+42} ${ex-2} ${ey+58+6*b}
          Q${ex-19} ${ey+53} ${ex-20} ${ey+38}
          Q${ex-27} ${ey+72} ${ex-52} ${ey+68+7*b}
          Q${ex-43} ${ey+61} ${ex-44} ${ey+55}L${ex-50} ${ey-24}Z`,deep,edge,.78);
    }

    function front(g,p,m){
        const {t,wind}=p,a=sin(10*t+.48),b=sin(11*t-1.5),q=cos(7.7*t);
        const {X,ex,ey,v}=m;
        const lift=p.sweep,drag=sin(9.8*t-.3)+.8*lift;
        const x=X(-166,-149,-134)-12*wind+8*b-5*lift,y=10+23*v+8*a+11*lift;
        const k=X(66,17,-6),hy=X(-59,-79,-71);
        const flick=X(114,97,96)+7*b+3*lift;
        // A thin wisp at the rear breaks the long outside curve.
        D(g,`M-76 -53C-128 -46 ${x+13} ${-8+11*b} ${x-22} ${-39+8*q}
          Q${x-19} ${-21+7*q} ${x+4} ${-17+8*b}
          Q${x-28} ${y-12} ${x-27} ${y+2}
          Q${x-19} ${y-15} -106 ${y+12}Z`,hair,edge,.76);
        const shape=`M${ex+22} ${ey+4}
            Q${ex+15} ${ey-8} ${ex+2} ${ey-16}
            Q${ex-26} ${ey-18} ${ex-23} ${ey+14}
            C${ex-52} ${ey+37} -91 ${y+59} -132 ${y+62}
            Q-117 ${y+58} -121 ${y+38}
            C-135 ${y+56} ${x+14} ${y+48} ${x+17} ${y+65}
            Q${x-4} ${y+53} ${x+15} ${y+24}
            Q${x-4} ${y+42} ${x-9} ${y+32}
            Q${x-14} ${y+12} ${x+36} ${y-18}
            C${x+3} ${y-17} ${x-14} ${y+2} ${x-22} ${y+22}
            Q${x-24} ${y-7} ${x+11} ${y-27}
            Q${x-7} ${y-31} ${x-4} ${y-39}
            Q${x+19} ${y-34} -126 ${y-69}
            C-97 -103 -85 -69 -53 -99Q-78 -108 -94 -95Q-84 -111 -57 -104
            Q-47 -104 -43 -101Q-21 ${-121+4*drag} 7 -111
            Q35 -117 52 -95
            C81 -102 ${flick+11} ${-83+6*q} ${flick+5} ${-54+7*b}
            Q${flick-4} ${-77+8*b} ${flick-33} -80
            C${flick-16} -71 ${flick+11} ${ -56+9*a} ${flick-6} ${-17+10*a}
            Q${flick-2} ${-34+5*b} ${flick-29} -58
            C${flick-12} -46 ${flick-26} ${-23+4*a} ${X(82,66,74)} ${-11+5*a}
            Q${X(85,77,74)} ${-41+3*b} ${k+21} ${hy+2}Q${k+11} ${hy-3} ${k+5} ${hy+2}
            Q${k+16} ${hy+14} ${k-4} ${hy+34+4*a}Q${k+1} ${hy+18} ${k-1} ${hy+11}
            C${k-X(8,39,23)} ${hy+28} ${ex+X(35,21,28)} ${ey-X(43,65,41)} ${ex+X(36,13,22)} ${ey-29}
            Q${ex+X(32,14,16)} ${ey-28} ${ex+X(30,10,19)} ${ey-33}
            Q${ex+X(21,11,16)} ${ey-11} ${ex+22} ${ey+4}Z`;
        g.save();
        const light=ramp(g,-15,-111,-51,58,'#5e3d2b','#573725','#523521');
        g.clip(D(g,shape,light,edge,.86));
        D(g,`M${ex+32} ${ey-40}Q${ex+28} ${ey-26} ${ex+22} ${ey+5}
            Q${ex+2} ${ey-9} ${ex-17} ${ey-6}Q${ex+7} ${ey-15} ${ex+32} ${ey-40}
            M${x+4} ${y+32}Q${x+23} ${y-3} -106 ${y-11}Q-128 ${y} -135 ${y+22}Q-120 ${y+9} -111 ${y+4}
            C-132 ${y+24} -134 ${y+44} ${x+4} ${y+32}
            M-108 -31Q-90 -39 -57 -47Q-91 -32 -108 -31
            M-72 41Q-90 60 -124 ${y+65}Q-112 ${y+45} -111 ${y+34}Z`,'#40291edb');
        // Broad planes turn into smaller, broken locks near the ends.
        D(g,`M-23 -104Q-67 -105 -98 ${-57+4*drag}L-93 -71
           Q-118 -40 ${x+6} ${y-29}C-101 ${y-48} -99 -100 -23 -104
           M-37 -86Q-66 -46 -114 -24L-93 -30
           Q-120 ${y-21} ${x-4} ${y+20}Q${x+7} ${y+2} -99 -18
           Q-72 -35 -37 -86M${ex+18} ${ey-15}
           C${ex-1} ${ey-44} ${ex-39} ${ey} ${ex-48} ${ey+26}
           Q${ex-16} ${ey-3} ${ex+18} ${ey-15}`,'#301e1696');
        D(g,`M${flick-44} -84Q${flick-17} -80 ${flick-10} ${-46+8*drag}
          Q${flick-23} -68 ${flick-44} -84
          M${k-6} ${hy+10}Q${k+4} ${hy-23} ${k-30} ${hy-19}
          Q${k+5} ${hy-25} ${k+6} ${hy+3}Z`,'#352219b5');
        // Broken ribbons of light, brightest over the crown.
        D(g,`M-118 -46Q-63 -104 -24 -81Q-63 -82 -91 -52L-82 -69Z
           M-37 -85Q-9 -118 33 -94Q26 -97 16 -96L27 -90Q-3 -102 -37 -85
           M-86 -18Q-63 -34 -44 -36L-55 -29L-63 -30Z
           M-13 -44Q-2 -59 -2 -71Q4 -55 -13 -44`,'#a06a404d');
        D(g,`M-114 -56Q-94 -76 -78 -74L-85 -69L-83 -73L-104 -59L-95 -70
           M-54 -79Q-36 -94 -11 -92Q-33 -91 -49 -77L-43 -86Z
           M-28 -65L-10 -81L-15 -74L-13 -76L-22 -68L-21 -72Z
           M-144 ${y-32}l14 -7l-6 6l12 -7l-4 5l-18 7Z`,'#bb795732');
        L(g,`M-105 -41Q-90 -42 -76 -53M-69 -52L-61 -59
           M-33 -85Q-16 -96 3 -91M${k-6} ${hy-12}q3 4 2 9
           M${flick-29} -80q12 4 14 12M-143 ${y+21}q10 -14 16 -14`,'#c38b5b5c',.75);
        L(g,`M${k-1} ${hy+11}Q${k+1} ${hy-15+4*drag} ${k-28} ${hy-20}
           Q-29 -98 -87 -60M-43 -91Q-95 -89 -118 -54Q-130 -32 ${x+6} ${y-24}
           M${ex+34} ${ey-31}Q${ex-3} ${ey-32} ${ex-30} ${ey-14}
           M${ex+24} ${ey-46}C-58 -1 -89 -14 -105 ${y+18}
           M-61 -46Q-89 -51 -125 ${y-28}`,'#2b211cc4',.83);
        g.restore();
        D(g,`M${k-1} ${hy+7}Q${k+4} ${hy+31} ${k-23} ${hy+37+3*b}
             Q${k-8} ${hy+24} ${k-6} ${hy+10}`,hair,edge,.67);
        D(g,`M-84 -62Q-140 -107 ${x+9} ${-43+10*q}
           Q-136 -102 -84 -62
           M-55 -80Q-50 ${-123+a*5} -16 ${-108+3*a}Q-49 ${-126+5*a} -55 -80
           M-43 -77Q-89 ${-131+5*a} -119 ${-78+15*a}Q-95 ${-133+5*a} -43 -77
           M-35 -102Q-29 -114 7 -109Q0 -116 -15 -110Q6 -132 44 -94Q20 -118 -35 -102
           M43 -94Q88 -113 ${flick+9} ${-60+10*b}Q82 -106 43 -94`,edge);
        D(g,`M-68 -59Q-98 -71 ${x-8} ${y-12}Q${x+30} -45 -68 -59
            M-130 ${y-10}Q${x-43} ${y+2} ${x-38} ${y+36}Q${x-48} ${y} -130 ${y-10}
            M${ex-22} ${ey+7}Q${ex-55} ${ey+58} ${ex-25} ${ey+64}Q${ex-62} ${ey+60} ${ex-22} ${ey+7}`,'#503223');
        L(g,`M-111 ${y+20}Q-130 ${y+52} -126 ${y+58}
             M-98 -51Q-118 -46 -128 -32M-37 -86Q-24 -95 -10 -93
             M-38 -82L-27 -88M-112 ${y-22}L-131 ${y-12}`,'#38251791',.59);
        // Secondary movement travels down a lock. Its roots are pinned
        // above the ear. The fine strands trail the heavier tips.
        const end=x-12-5*q, fall=y+37+8*drag;
        D(g,`M-105 -19C-144 -18 ${end-34} ${y+2} ${end-3} ${fall}
           C${end-21} ${fall-41} -126 -11 -105 -19
           M-102 -40C-127 -29 ${x+7} ${y-11} ${x-42} ${y-14+8*q}
           Q${x-24} ${y-4+7*q} -102 -40`,'#493023');
        D(g,`M-83 -29C-96 -5 ${x+14} ${y+10} ${x+25} ${fall+16}
           C${x+3} ${fall-6} ${x+46} ${y-3} -83 -29`,'#472e20',edge,.47);
        L(g,`M-106 -35C-126 -16 ${end-19} ${y-13} ${end-21} ${fall-4}
            M${x+12} ${fall-17}Q${x-3} ${fall+10} ${x+24} ${fall+23}
            M${ex-15} ${ey+6}Q${ex-51} ${ey+28} ${ex-39} ${ey+47+7*b}`,'#35241ecb',.72);
        // The small lock at the part springs up when she lands.
        D(g,`M-39 -90C-31 ${-120+6*drag} 26 ${-146+8*drag} 48 -94
           Q26 ${-126+4*drag} -6 -108L-22 -103Q-10 -115 11 ${-116+5*drag}
           Q-17 ${-122+7*drag} -39 -90`,'#533428');
        L(g,`M-22 -108Q8 ${-138+5*drag} 38 -103M-104 -68Q-127 ${-86+8*a} -145 ${-61+12*b}
           M${k+1} ${hy+21}Q${k+4} ${hy+34} ${k-15} ${hy+37+2*a}`,'#33221cc7',.74);
        D(g,`M${k-12} ${hy-6}Q${k-14} ${hy+23} ${k-33+4*q} ${hy+32+3*a}
           Q${k-21} ${hy+23} ${k-12} ${hy-6}`,'#41291c');
        L(g,`M${ex+18} ${ey-36}Q${ex+13} ${ey-26} ${ex+19} ${ey-11}
            M${ex-34} ${ey-14}q-11 13 -15 20`,'#43291f',.68);
        // Ear and enamel stud.
        put(g,ex,ey,1,-.15+.04*a);
        D(g,'M14 -1C4 -29 -19 -26 -21 -7C-24 10 -3 29 11 22Q16 20 17 15',skin,pencil,.96);
        D(g,'M-14 3Q-16 -20 -6 -14Q4 -12 7 -1Q-1 -5 -1 6Q-8 9 -14 3','#d68b51');
        L(g,'M-15 -1Q-12 -22 2 -9L6 -3M6 -3Q-4 -1 0 6L4 10',pencil,.91);
        E(g,8,19.5,3.54,3.77,edge);E(g,8,19.37,2.96,3.19,'#61978a');E(g,9.1,18.3,.74,.91,'#b5dfc7');
        g.restore();
    }
    function hairpins(g,{ex,ey,v}){
        for(let i=0;i<2;i++){
            const l=`M${ex-4-i*5} ${ey-42+i*13}l${-27-3*v} ${-22+11*v}`;
            L(g,l,deep,7.37);L(g,l,'#bd6037',5.38);
            E(g,ex-5.1-i*5,ey-42.5+i*13,1.52,1.46,'#da784b');
            L(g,`M${ex-19-i*5} ${ey-55+i*13+5*v}l-9 ${-7+3*v}`,'#e78a4c83',1.25);
        }
    }
    function head(g,p,m){face(g,p,m);front(g,p,m);hairpins(g,m)}
    // The cranium rotates about the nape, not the nose. The eye goes
    // around the silhouette before the side lock covers the cheek.
    function jawTurn(yaw){
        const back=s(.06,.89,yaw),profile=1-s(.08,.51,yaw);
        const ex=-21+109*sin(yaw*1.52),ey=18-9*back;
        const cheek=78+4*sin(3.21*yaw),cx=60-11*back,cy=85-25*back;
        const jx=7+32*back,jy=68-24*back;
        return {ex,ey,cx,cy,cheek,jx,jy,profile,back};
    }
    function cheekLine(g,p,yaw,j){
        const {ex,ey,cx,cy,cheek,jx,jy,profile,back}=j;
        const ridge=cheek+11*profile,lip=cheek+1.4*profile-4*back;
        const side=`M-19 -43Q28 -104 65 -61Q${cheek+5} -41 ${cheek} -5
          Q${cheek-2*profile} 10 ${cheek+2} 16
          C${cheek+3} 20 ${ridge} 24 ${ridge} 28
          Q${ridge+1} 31 ${lip} 38L${lip-.7*profile} 44
          Q${lip+1.7*profile} 46 ${lip} 50
          Q${lip-2*profile} 53 ${lip-.9} 57
          C${lip-2-2*back} ${cy-15} ${cx+14} ${cy-1} ${cx} ${cy}
          Q${cx-21+14*back} ${cy+1-4*back} ${jx} ${jy}
          Q-14 54 -20 17Z`;
        g.save();g.clip(D(g,side,ramp(g,4,43,79,10,'#c46c45','#f5b477','#ffcb86'),pencil,1.31));
        D(g,`M-19 -5L22 -73L90 -36L91 -7Q77 -41 67 -42Q${ex+18} -27 ${ex+21} 24
           L${ex+9} 17L${ex+26} 67L-23 45Z`,'#af52454d');
        L(g,side,'#ffd688',3.3);
        const orbit=53+38*sin(2.24*yaw);
        const show=1-s(.20,.53,yaw);
        if(show>.001){
            eye(g,orbit,-1,.71*show+.04,false,{open:p.open,smile:0,side:.42,look:.72,
                awe:.33,effort:.07,seaLight:1},show);
        }
        put(g,52+28*yaw,25,1,0,.68);glow(g,0,0,36,'#e56e415a');g.restore();
        for(const [x,y] of [[15,21],[21,27],[9,31],[10,20],[27,23]])E(g,cheek-x+62*yaw,y,1.17,1.3,'#b65b34');
        const mx=64+46*yaw;
        L(g,`M${mx} 54q6 -3 17 -2.4`,pencil,1.44);
        L(g,`M${mx+5} 59l4 .1`,'#ae533c',.85);
        L(g,`M${mx+6} 35q2 -2 5 -1`,pencil,1);
        g.restore();L(g,side,pencil,1.04);
    }
    function away(g,p,yaw){
        const {t,sweep,wind}=p;
        const j=jawTurn(yaw),{back,ex,ey}=j;
        const sway=(phase)=>sin(4.85*t+phase)+.47*sin(8.13*t+phase*1.94);
        const a=sway(.31),b=sway(-1.3),c=sway(-2.51);
        const gust=wind*24+9*sweep,tip=10*b-18*wind+7*sweep;
        const x=-126-gust-7*a+17*back,y=32+tip;
        // Dark underside between collar and hair. The shape widens into
        // the lee side of the bob as the head faces out to sea.
        D(g,`M-95 -52Q-33 -123 32 -69L${34+56*back} 7
          Q${46+55*back} 46 ${17+71*back} ${66+7*c}Q${31+48*back} 46 ${23+56*back} 51
          Q${21+43*back} 78 ${4+37*back} 80L${6+46*back} 73Q${9+25*back} 91 -7 88Q3 88 1 77
          C-33 106 -64 93 -87 78Q-108 85 ${x+6} ${y+19}Z`,deep,edge,1.1);
        cheekLine(g,p,yaw,j);
        const temple=5+92*sin(1.67*yaw),u=1-back;
        const flick=100+14*u+4*b,fringe=-47+7*b;
        const mass=`M${temple} 14Q${temple-7} 34 ${temple-4} 53
            Q${temple-9} 76 ${temple-36} ${88+7*c}Q${temple-29} 80 ${temple-31} 66
            Q${temple-47} 96 ${temple-74} ${93+7*c}L${temple-62} 78
            Q-29 ${110+6*b} -76 ${88+tip*.3}L-68 ${91+tip*.3}
            Q-97 ${99+tip*.6} -118 ${y+48}Q-100 ${y+51} -106 ${y+33}
            Q${x+7} ${y+55} ${x-4} ${y+28}Q${x+7} ${y+34} ${x+17} ${y+21}
            Q${x-13} ${y+21} ${x-15} ${y-5}Q${x-9} ${y+4} ${x+4} ${y-10}
            Q${x-19} ${y-4} ${x-35} ${y-32}Q${x-14} ${y-17} ${x+23} ${y-51}
            C-108 -87 -76 -116 -16 -110Q25 -121 54 -96
            Q${flick-9} -96 ${flick} ${fringe}Q${flick-13} -72 84 -73
            Q${flick+1} -55 ${99+3*b} ${fringe+39}Q101 -32 89 -41
            Q97 -23 ${83+10*back} 0Q91 -26 ${70+20*back} -49
            Q${temple+20*u} ${fringe+15} ${temple} 14Z`;
        g.save();g.clip(D(g,mass,ramp(g,-56,-116,-17,84,'#744331','#613828','#4f2c23','#392123'),edge,1.23));
        // Broad ribbons first, then fine locks with progressively more delay.
        D(g,`M-97 -48Q-61 -92 -4 -96Q-42 -76 -63 -36L-64 -54
            Q-81 -45 -92 -27L-89 -38Q-110 -17 -139 -6Q-91 -49 -97 -48
            M-4 -99Q36 -85 56 -62L48 -78L78 -58Q60 -102 -4 -99`,'#b766364d');
        D(g,`M-22 -62C-63 -32 -44 -12 ${x+9} ${y+8}
            Q-65 6 -47 -24Q-76 21 ${x+20} ${y+46}Q-48 38 -34 -3
            Q-47 41 -87 ${84+tip}Q-24 48 -22 5Q-13 30 -28 66L-7 46Q-21 77 -42 99
            Q1 80 10 54Q26 71 5 100Q62 67 52 3Q44 54 19 65Q40 13 32 -32L19 -46Q19 -4 -5 19Q13 -21 -22 -62`,'#311f2196');
        D(g,`M-10 -98Q-28 -71 -64 -62L-43 -72L-64 -69Q-32 -93 -10 -98
            M6 -92Q54 -93 78 -54L65 -63L68 -56Q41 -82 6 -92
            M-111 -23Q-86 -26 -67 -52Q-72 -34 -110 -18L-101 -26Z`,'#ffc47129');
        for(let i=0;i<8;i++){
            const root=-57+i*13+back*16,h=sin(i*13.47),w=-123+i*28+6*c;
            const fall=85+9*h+.28*tip;
            L(g,`M${root} ${-102+8*h}C${root-27+6*i} ${-49+8*h} ${w+45} 43 ${w-24} ${fall}`,
                i%3?'#2d1f1cc2':'#a9613a87',.73+.24*h);
        }
        L(g,`M-137 ${y+31}Q-83 ${y+22} -72 -17M-134 ${y+1}Q-93 ${y-9} -74 -38
            M-30 -85Q-49 -74 -55 -63M35 -74L47 -65M49 -70Q72 -55 83 -18`,'#cc875572',.97);
        g.restore();
        // Ear turns edge on and slips behind the temple. Keep the two
        // copper pins just above it, following the arc around the skull.
        const ear=1-s(.56,.864,yaw);
        // Eyelashes extend beyond the sliver of cheek while the lid closes.
        const lashes=s(.159,.3,yaw)*(1-s(.38,.548,yaw));
        if(lashes>0){
            put(g,j.cheek-1,4,lashes,.1,lashes);
            D(g,'M-3 -1Q3 1 9 -5L7 -1L11 -2Q5 3 -2 2Z',edge);g.restore();
        }
        if(ear>.003){
            put(g,ex,ey,(1-.24*back)*ear,.08-.23*u,.76+.24*ear);
            D(g,'M12 -5C4 -29 -19 -26 -21 -7C-24 10 -3 29 11 22Q16 20 17 15',
                ramp(g,14,-4,-16,11,'#ffd489','#ee9e67','#ba643f'),pencil,1.18);
            D(g,'M-14 3Q-16 -20 -6 -14Q4 -12 7 -1Q-1 -5 -1 6Q-8 9 -14 3','#c57146');
            L(g,'M-15 -1Q-12 -22 2 -9L6 -3M6 -3Q-4 -1 0 6L4 10',pencil,1.1);
            E(g,8,19.5,4,4.24,edge);E(g,8,19.37,3.35,3.48,'#249c95');E(g,9,18,1.2,1.26,'#fff6bb');
            g.restore();
        }
        // Separate clumps across the neckline turn at different rates.
        const end=-48+14*back-7*a,flute=80+6*c;
        D(g,`M-12 21C-16 53 -41 ${flute-18} ${end-38} ${flute-11}
            Q${end-28} ${flute+8} ${end+13} ${flute-14}
            Q${end+5} ${flute+5} ${end-17} ${flute+14}
            C${end+12} ${flute+12} 12 70 -12 21`,'#462821');
        D(g,`M-82 24Q-110 54 ${x} ${y+34}Q${x+8} ${y+48} ${x+31} ${y+43}
            Q${x+17} ${y+65} ${x-1} ${y+63}Q-86 ${y+75} -82 24`,'#4e2f24',edge,.76);
        g.save();g.clip(new Path2D(mass));
        L(g,`M-42 -67Q-53 -5 -122 ${y+8}M10 28Q0 77 ${end} ${flute+6}
            M-98 31Q-118 ${y+59} ${x} ${y+57}M15 27Q33 74 -11 ${flute+18}`,'#281d1dc7',.96);
        L(g,`M48 1Q57 44 31 66M-22 -59Q-27 -12 -70 19M-28 55L-47 66`,'#a3583467',1.04);
        g.restore();
        const lock=temple-7+6*sin(3.43*yaw);
        D(g,`M${lock-2} -45Q${lock+18} -11 ${lock+8} ${34+9*b}
            L${lock+4} 19Q${lock-2} 43 ${lock-8} ${53+5*c}
            Q${lock+1} 20 ${lock-9} -4Q${lock} 0 ${lock-2} -45`,hair);
        L(g,`M${lock+6} -25Q${lock+14} 13 ${lock+8} ${34+9*b}
           L${lock+4} 19Q${lock-2} 43 ${lock-8} ${53+5*c}`,edge,.83);
        D(g,`M58 -71Q${82+13*back} -24 ${64+21*back} ${47+5*b}
            Q${69+22*back} 28 ${76+22*back} 24Q${89+23*back} ${47+4*a} ${71+20*back} ${75+5*b}
            Q${83+24*back} 62 ${78+19*back} 12L${80+17*back} -26Z`,
            'rgba(63,35,28,'+back*.91+')');
        hairpins(g,{ex:ex-10*back,ey:ey-1+6*back,v:back});
        // Free ends respond to a gust after the crown. Leave little
        // windows of sky between strands along the outside contour.
        D(g,`M-64 -20C-93 ${y+7} ${x-37} ${y-25} ${x-26} ${y+38}
            C${x-17} ${y+9} -78 ${y+34} -64 -20
            M-53 18Q-78 ${y+48} -132 ${y+27}Q-94 ${y+68} -53 18
            M-32 -104Q20 ${-144+6*a} 61 -80Q26 ${-133+7*a} -32 -104`,hair,edge,.96);
        L(g,`M-73 -43C-131 -12 ${x-21} ${y-53} ${x-31} ${y-16}
            M-54 8Q-84 ${y+52} ${x+8} ${y+59}
            M-8 46Q-33 ${106+tip*.35} -87 ${95+tip*.6}
            M-89 -63Q-60 ${-122+4*c} 6 -108
            M-31 -103Q-64 ${-132+10*c} -89 -78`,'#2d2225',1.06);
        L(g,`M22 -109Q78 -103 94 -65M100 -72Q${flick+4} -61 ${flick} ${fringe+2}
            M65 -79L74 -70M-104 -36L-121 -17`,'#ffb56b99',1.47);
    }
    return {model,hairBack,neck,head,away,jawTurn};
})();
