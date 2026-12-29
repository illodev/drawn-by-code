// Vera's canvas trainers. The cuff lives on the shin, the counter on the
// heel and the rubber cap follows the ball of the foot around the bend.
const Footwear=(()=>{
    const {sin,cos,tau,mix,s,put,alpha,draw:D,stroke:L,spot:E,ramp:R,rnd}=Gouache;
    const brown='#613523',welt='#743522',shade='#85341f';
    const stitch=(g,line,col,step=1.16,w=.32)=>{
        g.save();g.setLineDash([step,step*.63]);L(g,line,col,w);g.restore();
    };

    function stocking(g,c,back,throat,load,far){
        const p=(u,v)=>[u*cos(c)-v*sin(c),v*cos(c)+u*sin(c)];
        const cream=far?'#d4b28b':'#f8deb4',sun=far?'#e7c698':'#fff2cd';
        const ochre=far?'#a87856':'#d6a574',fold=far?'#935e43':'#c08454';
        const crease=3*load+3.1*sin(c);
        const body=`M${p(-17,-44)}Q${p(3,-40)} ${p(15.6,-44)}
            L${p(13.2,-40)}Q${p(15.7,-36+crease)} ${p(12.4,-30+crease)}
            Q${p(14,-26+crease)} ${p(11,-23+crease)}
            Q${throat+.5} -19 ${throat+.5} -7
            Q${throat+5} 2 28 11L-12 11
            Q${back-3} -4 ${p(-16,-28)}Q${p(-19,-30)} ${p(-17,-34)}
            Q${p(-21,-37)} ${p(-17,-40)}Z`;
        g.save();g.clip(D(g,body,cream,brown,.74));
        D(g,`M${p(-22,-45)}L${p(18,-45)}L${p(16,-37)}
            Q${p(2,-32)} ${p(-12,-37)}Q${p(-8,-30)} ${p(1,-29)}
            Q${p(-9,-29)} ${p(-11,-31)}
            Q${p(-10,-24)} ${back+9} -10L${back+12} -3L-25 7Z`,ochre);
        D(g,`M${p(15,-39)}Q${p(15,-32)} ${p(-1,-33)}
            Q${p(8,-30)} ${p(16,-33)}
            M${p(13,-27+crease)}Q${p(11,-24+crease)} ${p(4,-25+crease)}
            Q${p(13,-23+crease)} ${p(13,-27+crease)}`,sun);
        D(g,`M${p(18,-32+crease)}Q${p(13,-28+crease)} ${p(5,-28+crease)}
           Q${p(12,-27+crease)} ${p(17,-28+crease)}
           M${p(-20,-38)}Q${p(-15,-33)} ${p(-5,-33)}Q${p(-13,-31)} ${p(-20,-36)}`,ochre);
        for(let i=-14;i<15;i+=2.1){
            const x=12*sin(i/12),y=-36-i*i*.011;
            L(g,`M${p(x,y)}q${sin(c)*3} ${cos(c)*3} ${sin(c)*5-.38} ${cos(c)*5}`,'#96542c3e',.31);
            L(g,`M${p(x,-27+crease)}Q${p(x+.72,-24)} ${mix(back,throat,(x+13)/26)} -10`,'#ae684332',.3);
        }
        L(g,`M${p(-17,-34)}Q${p(-13,-31.6)} ${p(-8,-32)}
             M${p(16,-39)}L${p(9,-36.4)}
             M${p(14,-30+crease)}Q${p(12,-27+crease)} ${p(8,-28+crease)}`,fold,.52);
        g.restore();
        // The folded ribbing follows the calf around its circumference.
        put(g,0,0,1,c);
        const cuff='M-18 -53Q-4 -47.7 16 -52Q18.4 -51.4 17.4 -48L17.1 -41.7Q15 -38.5 2 -38.3Q-12 -38.2 -18.4 -41.5L-19 -50.5Z';
        g.save();g.clip(D(g,cuff,cream,brown,.72));
        D(g,'M-21 -53L-13 -50Q-14 -43 -6 -37L-21 -39Z',ochre);
        L(g,'M-19 -51Q-2 -46 17 -50',sun,.82);
        L(g,'M-19 -45Q-5 -39.5 18 -44',far?'#98684f':'#bd8257',.73);
        L(g,'M-19 -43Q-3 -37.9 18 -42.1',fold,.36);
        for(let i=-11;i<12;i++){
            const x=18.7*sin(i*.119),y=-50.5-.008*x*x;
            L(g,`M${x} ${y}q${-.5-i*.1} 5.2 .04 11.6`,'#94503755',.34);
            L(g,`M${x+.51} ${y}q${-.5-i*.1} 5.2 .04 11.6`,sun+'94',.33);
        }
        g.restore();g.restore();
    }

    function rubber(g,p,far,wet){
        const gum=far?'#d8b287':'#f6d8a6',hi=far?'#ebc48b':'#ffebc1';
        // Rounded toe bumper over the canvas, then the foxing tape.
        const cap=`M${p(33,-8)}C${p(39,-11)} ${p(44,-22)} ${p(55,-22.6)}
           C${p(63,-23.2)} ${p(68.9,-20)} ${p(69,-13)}
           L${p(67,-8)}L${p(35,-5)}Z`;
        g.save();g.clip(D(g,cap,gum,brown,.91));
        D(g,`M${p(30,-7)}Q${p(55,-9)} ${p(65,-20)}
              L${p(76,-21)}L${p(73,-5)}L${p(31,-3)}Z`,far?'#b5855c':'#e5b47c');
        D(g,`M${p(43,-15)}Q${p(55,-25)} ${p(65,-19.2)}
            Q${p(59,-21.5)} ${p(52,-18)}L${p(52.4,-19)}Z`,hi);
        L(g,`M${p(39,-9)}Q${p(52,-23)} ${p(57,-22)}`,'#af784d',.54);
        const marks=rnd(624);
        for(let i=0;i<34;i++){
            let x=43+26*marks(),y=-11-12*marks();
            L(g,`M${p(x,y)}L${p(x+.47+marks(),y-.51)}`,i%4?'#91412443':'#fff5bdb3',.31);
        }
        g.restore();
        const band=`M${p(-22.25,-10)}Q${p(-13,-12.1)} ${p(6,-10)}
            Q${p(21,-8)} ${p(36,-10)}
            Q${p(55,-8.7)} ${p(68.4,-16)}
            Q${p(70.4,-11)} ${p(68,-6.8)}L${p(62,-2.4)}L${p(53,-.4)}
            L${p(45,-.08)}Q${p(39,0)} ${p(34,0)}
            L${p(-21,0)}C${p(-26,-1)} ${p(-26,-9.7)} ${p(-22.25,-10)}Z`;
        g.save();g.clip(D(g,band,gum,brown,.88));
        D(g,`M${p(-29,-14)}L${p(-17,-11)}Q${p(-21,-4)} ${p(-17,2)}L${p(-29,4)}Z
             M${p(-17,-2.8)}Q${p(6,-4.5)} ${p(32,-3)}
             Q${p(49,-2)} ${p(68,-10)}L${p(71,1)}L-12 36Z`,far?'#ba865b':'#e8b982');
        const stripe=y=>`M${p(-26,y-.8)}Q${p(-10,y-2)} ${p(6,y)}
            Q${p(19,y+1)} ${p(37,y)}
            Q${p(59,y+.45)} ${p(70,y-8)}`;
        L(g,stripe(-8.6),hi,.92);
        L(g,stripe(-6.48),'#b57b52',.57);
        L(g,stripe(-5.41),hi,.42);
        // Heel patch, moulded ridges around the toe and nicks in the tread.
        D(g,`M${p(-24.4,-8.2)}Q${p(-19,-9.2)} ${p(-14,-8.9)}
            L${p(-14,-3.3)}L${p(-24,-3.1)}Z`,'#cd945f','#88533a',.51);
        L(g,`M${p(-22,-6.8)}L${p(-19.4,-5.7)}L${p(-16.4,-7.3)}`,hi,.69);
        for(let i=0;i<16;i++){
            const x=43+26*sin(i*.093),h=-.0075*(x-43)**2;
            L(g,`M${p(x,-4+h)}L${p(x+.8,-2.29+h)}`,'#95603a9f',.36);
        }
        D(g,`M${p(-25,-2.65)}L${p(12,-2.09)}Q${p(21,-1)} ${p(40,-2.31)}
            L${p(52,-2.6)}L${p(62,-4.5)}L${p(71,-11.2)}
            L${p(70,1)}L-30 38Z`,far?'#8f5c41':'#bf8052');
        for(let x=-22;x<68;x+=3.1){
            const h=x<=40?0:x<53?-.4*(x-40)/13:x<62?-.4-(x-53)*.22:-2.4-(x-62)*.72;
            L(g,`M${p(x-1,h+.14)}L${p(x-.34,h-1.42)}L${p(x+.5,h-1.55)}`,'#744326c4',.51);
        }
        for(let i=0;i<84;i++){
            const x=marks()*88-22,y=-2-7*marks();
            L(g,`M${p(x,y)}L${p(x+.27+marks(),y-.46)}`,i%5?'#7b371e40':'#fff0c1a8',.36);
        }
        for(const [x,y] of [[-12,-9],[11,-4],[29,-6],[49,-8],[61,-9],[63,-10]])
            L(g,`M${p(x,y)}L${p(x+.88,y+1.23)}`,'#956342ac',.52);
        if(wet)alpha(g,wet,()=>{
            D(g,`M${p(-26,-3)}Q${p(33,-2)} ${p(60,-8)}L${p(69,-12)}
                L${p(73,5)}L-34 40Z`,'#659b9773');
            L(g,stripe(-2.78),'#ccffecb3',.66);
        });
        g.restore();
        L(g,`M${p(-21,0)}L${p(34,0)}Q${p(39,0)} ${p(45,-.08)}
            L${p(53,-.4)}L${p(62,-2.4)}L${p(68,-6.8)}`,'#542c22',.85);
    }

    // Side view of a flat lace. Only the near eyelet is visible. The
    // other end disappears over the ridge of the tongue on every row.
    function lace(g,d,far,width=1.68){
        L(g,d,'#743d2b',width+.67);
        L(g,d,far?'#c19870':'#dfad77',width);
        g.save();g.translate(-.12,-.23);
        L(g,d,far?'#e7c495':'#ffebc1',width*.66);g.restore();
    }
    function shoe(g,{ankle:a,mid:k,shoe:m,far,phase}){
        const red=far?'#913f31':'#bc4931',orange=far?'#b86241':'#d8613e';
        const light=far?'#d2895e':'#f18a54',thread=far?'#d8965a':'#ffc784';
        const c=Math.atan2(k[0]-a[0],a[1]-k[1])-a[2],f=m.flex,load=m.load;
        const p=(x,y)=>Movement.outsole(m,x,y);
        const throat=10+5.4*sin(c),back=-15+3*sin(c);
        const heel=-22.25,seam=p(heel,-10);
        // Keep the eyelets in the same patch of canvas as the tongue.
        const first=throat-.6-2*f,last=33.1-15*f;
        const row=(t,d=0,h=0)=>[mix(first,last,t)+d,-8.6+16.9*t-4.1*t*(1-t)-10*f*t-1.6*load*t+h];
        const [tx,ty]=row(0,5.6,-6.95);
        const swing=phase*tau/14;
        const flick=m.flick??(2.17*cos(swing+.35)-1.5*sin(2*swing-.6)+1.4*f);
        put(g,a[0],a[1],1,a[2]);
        D(g,`M-20 8Q-21 -10 ${back-3} -16Q${back+12} -24 ${throat+6} -16L24 9L-8 22Z`,
            '#662e22',brown,.81);
        stocking(g,c,back,throat,load,far);
        // Roll the binding around the ankle, in front of the knit.
        const rim=`M${back-3} -15Q${back+7} -6 ${first-2} -11L${first+1} -17`;
        L(g,rim,brown,4.8);L(g,rim,red,3.4);L(g,rim,light,1.1);

        // A loose loop on the far side is partly hidden by the tongue.
        const loop=`M${tx} ${ty}C${tx+4} ${ty-1.6} ${tx+10-4*f} ${ty-.85-.73*flick} ${tx+9-3*f} ${ty+2.7-.64*flick}
              Q${tx+8-3*f} ${ty+5.33} ${tx} ${ty+.25}`;
        lace(g,loop,true,1.43);
        const tongue=`M${tx-9} -9Q${tx-6} -21 ${tx-3} -22.6
             Q${tx+.1} -23.2 ${tx+2} -18.3
             Q${row(.27,5,-4.8)} ${row(1,6,-5.7)}
             L${p(44,-13)}L${tx-8} 11Z`;
        D(g,tongue,red,brown,.86);
        L(g,`M${tx-6} -16Q${tx-4} -24 ${tx} -19.3L${tx+1} -17.3`,light,.92);
        L(g,`M${tx+4} -13Q${row(.46,6,-4.9)} ${row(1,6,-6)}`,thread,.48);
        D(g,`M${tx-3} -10L${tx+1} -14Q${row(.49,3,-4.7)} ${row(1,4,-5.5)}L${tx} 7Z`,shade);
        const upper=`M${seam}C-21.77 9 -23.2 1 ${back-4} -14
           Q${back-4} -17 ${back} -15Q${back+8} -8 ${first-4} -11
           L${first-1} -13.6Q${first+1} -15.1 ${first+3} -12.1
           Q${row(.41,2,-5.2)} ${row(1,3,-4)}
           Q${p(43,-24.4)} ${p(56,-21.5)}
           Q${p(67,-21)} ${p(68,-10)}L${p(51,-4)}L${p(20,-3)}L${p(-19,-5)}Z`;
        g.save();g.clip(D(g,upper,red,brown,.91));
        D(g,`M-23 -21L${first+6} -19Q${row(.62,2,-1)} ${row(1,13,-8)}
           L${p(56,-20)}L${p(45,-8)}L${p(29,-13)}
           Q14 3 -23 15Z`,orange);
        D(g,`M-24 4Q-4 16 10 8Q19 8 ${p(33,-13)}L${p(46,-8)}L${p(34,-4)}L-24 22Z`,far?'#763427':'#963924');
        const panel=`M${first-6} -11Q${first-3} -5.2 ${row(.55,-3,4)}
           Q${row(.9,-5,2)} ${row(1,-2,7)}Q${row(.33,-8,2)} ${first-6} -11`;
        D(g,panel,'#822b20af');
        const heelStrip=`M${back+3} -13Q-11 0 -15 20H-26V-17Z`;
        D(g,heelStrip,red,welt,.46);
        L(g,`M${back+1} -13Q-13 0 -17 20`,light,.88);
        stitch(g,`M${back+1} -13Q-13 0 -17 20`,thread,1.26,.42);
        L(g,`M${back-2.6} -14Q-6 -6 ${first-4} -10`,shade,2.1);
        L(g,`M${back-2.6} -14Q-6 -6 ${first-4} -10`,light,1.08);
        stitch(g,`M${back-2} -12Q-5 -3 ${first-4.5} -8`,thread,1.45,.49);
        const piping=`M-16 12Q-1 13 7 6Q13 1 ${row(.58,-3,3.8)}`;
        L(g,piping,shade,1.8);L(g,piping,light,.8);
        stitch(g,`M-15 13.5Q-1 14 8 7.5Q13 2.4 ${row(.58,-4,5)}`,thread,1.27,.39);
        const facing=`M${first-5} -13Q${row(.25,-5,2.65)} ${row(.65,-3.9,3.42)}
            Q${row(.97,-3.5,4)} ${row(1,-1.7,7.44)}L${row(1,10,7)}
            L${row(1,7,-6)}L${first+3} -21Z`;
        D(g,facing,red,welt,.64);
        stitch(g,`M${first-4.1} -13Q${row(.25,-4,1.7)} ${row(.65,-3.2,2.71)}
            Q${row(.98,-2.5,3.65)} ${row(1,-.5,7.2)}`,thread,1.1,.42);
        L(g,`M${first+1} -13Q${row(.4,2,-3.6)} ${row(1,3,-3.2)}`,light,.78);
        // Short creases gather under the facing as the heel comes up.
        D(g,`M${p(36,-8)}Q${p(36-9*f,-16)} ${p(42,-22)}L${p(39-5*f,-10)}Z
             M${row(.94,-7,7)}l${-6-7*f} ${-3-6*f}l${8+7*f} ${2+6*f}`,'#722f2299');
        L(g,`M${p(38,-12)}L${p(42,-19)}M${row(.87,-7,7)}l-4 -1.6`,light,.53);
        const r=rnd(953);
        for(let i=0;i<196;i++){
            const x=r()*60-20,y=r()*33-14;
            L(g,`M${x} ${y}l${r()+.21} -.45`,i%3?'#7b261c35':'#ffdc922d',.29);
        }
        g.restore();
        rubber(g,p,far,m.wet);
        if(far)for(const x of [-7,-.8]){
            E(g,x,5,1.67,1.74,thread);E(g,x,5,1.05,1.21,brown);
        }
        for(let i=3;i>=0;i--){
            const t=i/3,[x,y]=row(t);
            E(g,x,y+.31,2.07,2.13,welt,-.53);E(g,x,y,1.79,1.95,'#e1ac68',-.53);
            E(g,x,y,1.31,1.49,'#522e23',-.53);
            L(g,`M${x-1.3} ${y-1.08}q.5 -.75 1.26 -.72`,'#ffe9b1',.47);
            const reach=5.52+.71*t-1.6*f,drop=6.17-1.29*t-2.9*f;
            const path=`M${x} ${y-.13}q.36 -2.7 ${reach*.56} ${-drop*.82}
                q${reach*.35} -1.64 ${reach*.55} ${1.08-drop*.18}`;
            g.save();g.translate(.48,.78);L(g,path,'#68241ec4',1.85);g.restore();
            lace(g,path,far,1.48);
        }
        // The knot is tied on top of the instep. A side-on view shortens
        // the rear loop. Only one loop hangs down over the outer quarter.
        put(g,tx,ty,1,.1*f);
        const tip=-13.6+1.6*f+.61*flick,dy=14.1+flick*.69;
        const near=`M-.35 .4C-6.2 1.2 -15.8 ${1.2+flick} -14.1 ${6.75+flick}
                    Q-12.6 ${11.2+flick} -.1 .63`;
        const end=`M.9 .3C-4 2 -5.6 6.42 -7.3 9.4Q-9.17 ${dy-1} ${tip} ${dy}`;
        const short=`M.55 0C3 1 4.1 3.28 8.53 ${5.99-flick*.44}`;
        g.save();g.translate(.3,.96);
        L(g,near,'#64281faf',1.71);L(g,end,'#64281f8f',1.82);g.restore();
        lace(g,short,far,1.32);lace(g,near,far);lace(g,end,far,1.53);
        L(g,`M${tip+.41} ${dy-.15}l-1.97 .33`,'#754024',1.45);
        L(g,`M${tip+.32} ${dy-.49}l-1.9 .28`,thread,.63);
        D(g,'M-2.2 -.71Q-.69 -2.49 1.36 -1.56L2 .29Q1 2.31 -1 1.68Z',thread,brown,.52);
        L(g,'M-.8 -1.1Q.1 -.71 .33 .95','#fff1c4',.81);
        g.restore();g.restore();
    }
    return {shoe};
})();
