// Distances below the horizon determine the projected height of the sails.
// The camera adds a translation. Only time and wave phase drive the boats.
const Navigation=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const ink='#344253',rope='#624945';
    function paintBoat(g,kind){
        const r=rnd('cutter '+kind);
        const sail=kind===1?'#e08a4d':'#fff0c1',light=kind===1?'#ffbf6a':'#fffbe1';
        L(g,'M-108 -12L-9 -164L95 -9M-14 -158L-4 -9',rope,1.15);
        L(g,'M-8 -173L-4 -14','#543b30',3.5);
        L(g,'M-7 -171L-3 -18','#ffc174',1.31);
        // Slight belly and a translucent overlap at the tack of the jib.
        D(g,'M-14 -150Q-41 -61 -95 -21Q-51 -31 -15 -31Z',
            R(g,-97,-16,-11,-51,'#f8cb8e',sail,'#d68c4d'),rope,1.21);
        D(g,'M-22 -112Q-45 -47 -84 -28Q-43 -45 -22 -112',light);
        D(g,'M-4 -156Q68 -98 84 -34Q33 -40 -1 -26Z',
            R(g,3,-97,75,-115,'#dca874',sail,light,'#f6c882'),rope,1.11);
        D(g,'M6 -139Q30 -82 75 -45Q39 -105 6 -139',light);
        L(g,'M-4 -153L0 -29L87 -33','#7d492a',2.45);
        L(g,'M2 -30L82 -34','#edac60',1.26);
        for(let i=0;i<6;i++){
            const y=-51-15*i,x=76-7*i-.65*i*i;
            L(g,`M0 ${y+2}Q${x*.56} ${y-5} ${x} ${y+5-i*.45}
                 M-16 ${y+6}L${-66+10*i} ${y+11}`,'#b673427d',.87);
        }
        // Gunwale, companionway, portholes, fenders and bowsprit.
        D(g,'M-52 -11L-42 -24H12L32 -10Z','#ffdc91',rope,1.42);
        L(g,'M-48 -24H16','#b4512d',3);
        for(let x=-38;x<=5;x+=14)B(g,x,-21,9,6,'#1c4656');
        D(g,'M-103 -20C-73 -12 54 -11 104 -17L91 -2Q34 10 -77 3Z',
            R(g,0,-16,0,6,'#245260','#102e42','#bb4725'),ink,1.42);
        L(g,'M-122 -19L-86 -13Q3 -6 99 -14','#ab4f2c',3.7);
        L(g,'M-120 -21L-86 -15Q3 -8 102 -16','#ffefb6',1.98);
        L(g,'M-95 -23Q-32 -16 83 -22L89 -14','#805940',.84);
        for(let i=-89;i<92;i+=16)L(g,`M${i} ${-20-i*i*.00023}v8`,'#794832',1.1);
        for(const x of [-65,13,63]){
            E(g,x,-7,3,6,'#152f41',-.18);
            E(g,x+1,-8,2,4.7,'#ede3be',-.18);
        }
        for(let i=0;i<99;i++)dab(g,-74+r()*153,-8+r()*10,r()*2,.51,i%3?'#1e2b3846':'#ffaf5d91',0);
        scumble(g,.86,.54);
    }
    function boat(g,x,y,k,t,seed=0,kind=0){
        if(x+186*k<0||x-166*k>1600)return;
        const phase=2.2*t+seed*3.13;
        const heave=1.65*sin(phase)+.63*sin(phase*1.77+.3);
        const roll=.012*sin(phase-.91)+.0045*cos(phase*1.53);
        const hull=plate('cutter'+kind,-132,-181,272,194,1.63,c=>paintBoat(c,kind));
        put(g,x,y+heave*k,k);
        // Horizontal strips from the actual silhouette. Keep reflection
        // and hull attached at the waterline even during a camera pan.
        if(k>.25){
            const canvas=hull.canvas,W=canvas.width,H=canvas.height;
            const y0=H*181/194;
            const dy=k>.6?2.45:5.7;
            for(let j=0;j<90;j+=dy){
                const depth=j*(1.72+.12*sin(j*.44+phase));
                const sy=y0-depth*H/194;
                const wave=sin(j*.704+phase*1.23)+.55*cos(j*.39-phase);
                const dx=(3+j*.13)*wave;
                g.save();g.globalAlpha*=.52*(1-s(6,89,j))*(.77+.2*wave);
                g.drawImage(canvas,0,sy,W,dy*H/150,-132+dx,j+4,272,dy*(.63+.14*wave));
                g.restore();
            }
        }
        E(g,4,3,97,5,'#1645608a');
        put(g,0,0,1,roll);hull.draw(g);
        D(g,`M-8 -171q-16 ${-2+4*sin(7*t+seed)} -36 ${7+6*sin(6*t+seed)}l37 4Z`,kind?'#28607b':'#da4531',rope,.86);
        g.restore();
        const r=rnd(22+seed);
        for(let j=0;j<53;j++){
            const a=j+phase,z=r(),p=r()*211-91;
            dab(g,p+6*sin(a),3+2*sin(p*.057+phase)+z**3*12,1+12*r(),.36+r()*1.04,
                j%4?'#fffbd9cb':'#55babe',.026*cos(a));
        }
        g.restore();
    }
    function distant(g,t,h,offset){
        for(const [x,y,seed,kind] of [[121,43,9,0],[585,21,5,0],[1124,65,4,0],[1544,37,2,1],[1902,26,1,0]])
            boat(g,x-offset-(6+seed*.4)*t,h+y,y/208,t,seed,kind);
    }
    // Elbow, wrist and the primary feathers lag the shoulder. The wing
    // shortens on recovery as the wrist folds behind the leading edge.
    function wing(g,t,side,bank){
        const far=side<0,a=t-.07*side,b=a-.48,c=a-.86;
        const fold=(1+cos(a))*.5,spread=.94-.16*fold;
        const p=[-10,-3],w=[-8+side*(45-15*sin(b)**2)*spread+3*fold,
            -12-52*sin(b)+side*19*bank];
        const e=[p[0]+(w[0]-p[0])*.42,-12-29*sin(a)+side*9*bank];
        const v=[w[0]+side*(48-18*sin(c)**2)*spread+10*fold,
            -2-99*sin(c)+side*38*bank];
        const paper=far?'#c3d1d2':'#fffbe6',shadow=far?'#7690a2':'#a6bdc9';
        const add=(a,x,y)=>[a[0]+x,a[1]+y];
        const point=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
        // Rotate the fan normal with the projected wrist. The primaries
        // overlap from tip to root and retain width on the downstroke.
        const dx=v[0]-w[0],dy=v[1]-w[1],d=Math.hypot(dx,dy);
        const nx=-side*dy/d,ny=side*dx/d;
        const fan=(u,r)=>add(point(w,v,u),nx*r,ny*r);
        const hand=fan(-.06,22);
        const wrist=point(hand,[w[0]+(far?19:14),w[1]+12],.27);
        const elbow=point(wrist,[17,5],.53);
        const flight=`M${p}Q${e} ${w}Q${fan(.58,-6)} ${v}
            Q${fan(.52,20)} ${wrist}Q${add(elbow,4,7)} 16 6Q5 -2 ${p}Z`;
        D(g,flight,R(g,...w,...hand,paper,paper,shadow),ink,1.05);
        for(let i=0;i<8;i++){
            const u=i/7,base=fan(.12-.28*u,2+14*u);
            const end=fan(1.02-.73*u**1.51,1.1+23*u);
            const half=point(base,end,.58);
            D(g,`M${base}Q${add(half,-4.4*nx,-4.4*ny)} ${end}
              Q${add(half,5*nx,5*ny)} ${add(base,5*nx,5*ny)}Z`,
                i<4?(far?'#3e5466':'#405368'):shadow,ink,.68);
            if(i<4)E(g,...point(base,end,.83),1.82,1.26,'#fffada');
        }
        // Rows of coverts lie over the roots of the long feathers.
        D(g,`M-9 -3Q${e} ${w}Q${fan(.38,-3)} ${fan(.57,-1)}
           Q${fan(.46,3)} ${fan(.34,5)}L${fan(.39,7)}Q${fan(.23,14)} ${wrist}
           Q${add(elbow,3,7)} 15 6Z`,R(g,...w,...hand,paper,shadow));
        D(g,`M-10 -3Q${e} ${w}L${fan(.39,-1)}
            Q${fan(.25,6)} ${fan(-.03,7)}Q${add(e,8,7)} 11 4Z`,paper);
        L(g,`M-10 -3Q${e} ${w}Q${fan(.58,-6)} ${v}M16 6Q${add(elbow,4,7)} ${wrist}`,ink,1.01);
        for(let i=1;i<6;i++){
            const p=point([0,2],fan(0,6),i/6),q=point([15,6],wrist,i/6);
            L(g,`M${p}Q${add(point(p,q,.6),3,1)} ${q}`,'#4865797d',.82);
        }
    }
    function gull(g,x,y,k,t,bank=0){
        // Alternate short downstrokes with a banking glide.
        const phase=t+.67*sin(t*.5+.17);
        put(g,x,y+3.1*k*sin(phase-1.33),k,.51*bank);
        wing(g,phase,-1,bank);
        D(g,'M5 -4Q20 -1 45 -7L42 -2L49 -1L44 5L39 4L38 7L4 6Z','#e7e8d9',ink,1.21);
        D(g,'M-39 -2Q-37 -11 -28 -9Q-19 -5 -12 -6Q9 -9 32 2Q13 8 0 11Q-16 13 -25 4L-37 3Z','#fffbe0',ink,1.24);
        D(g,'M-31 2Q-15 6 -1 3L26 3Q-6 18 -25 5Z','#a0b7c5');
        D(g,'M-35 -5L-47 -2L-51 1L-38 2L-35 0Z','#f0a335','#864b23',.78);
        E(g,-44,-.2,1.3,1.1,'#a84329');E(g,-31,-3.56,1.6,1.62,ink);
        L(g,'M-22 4Q-14 3 -8 6M22 6L34 7','#85593b',.77);
        wing(g,phase,1,bank);
        g.restore();
    }
    return {boat,distant,gull};
})();
