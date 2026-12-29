// Both arms and both legs have an outer contour drawn through their joint.
// Use a moving basis for each muscle, cuff, sleeve and knuckle.
const Stride=(()=>{
    const {sin,cos,PI,tau,abs,max,mix,put,alpha,spot:E,box:B}=Gouache;
    const ink='#5b3822',warm='#825130',skin='#f3b579',shade='#bc7041',gold='#e4a957',amber='#b77a37';
    const D=(g,path,col,stroke,width=1)=>Gouache.draw(g,path,col,stroke,width*.38);
    const L=(g,path,col,width=1)=>Gouache.stroke(g,path,col,width>2.3?width:width*.46);
    const vec=(a,b)=>Math.atan2(a[0]-b[0],b[1]-a[1]);
    function axis(a,b){
        const x=b[0]-a[0],y=b[1]-a[1],d=Math.hypot(x,y);
        return (u,w)=>[a[0]+u*x+w*y/d,a[1]+u*y-w*x/d];
    }
    function joint(a,b,c,dist){
        const x=vec(a,b),y=vec(b,c),t=(x+y)/2,d=dist/max(.42,cos((x-y)/2));
        return [b[0]+d*cos(t),b[1]+d*sin(t)];
    }
    const {shoe}=Footwear;
    function leg(g,legPose){
        const {hip:h,mid:k,ankle:a,far}=legPose;
        const q=axis(h,k),b=axis(k,a),d=joint(h,k,a,-16.9);
        const bend=abs(vec(h,k)-vec(k,a)),arc=4*19/3*Math.tan(bend*.25)/147;
        const inside=Math.max(.15,(17*Math.tan(bend*.5)+9)/147);
        const pal=far?['#d68a64','#ae604d','#b36951']: [skin,shade,'#d68058'];
        const shape=`M${q(.02,35)}C${q(.27,43)} ${q(.68,27)} ${q(.9,20)}
            Q${q(.96,20)} ${q(1,19)}C${q(1+arc,19)} ${b(-arc,19)} ${b(0,19)}Q${b(.04,19)} ${b(.12,18)}
            C${b(.44,16)} ${b(.63,9)} ${b(.96,12)}
            L${b(1.05,10)}L${b(1.07,-12)}
            C${b(.75,-10)} ${b(.61,-16)} ${b(.45,-21)}
            Q${b(.34,-25)} ${b(inside,-18)}Q${d} ${q(1-inside,-18)}
            Q${q(.72,-19)} ${q(.62,-23)}Q${q(.2,-42)} ${q(.01,-37)}Z`;
        g.save();g.clip(D(g,shape,pal[0],ink,2.1));
        D(g,`M${q(-.1,-54)}L${q(.5,42)}L${q(.6,20)}Q${q(.55,3)} ${q(.6,-10)}
            Q${q(.78,-22)} ${d}L${q(.72,-24)}L${q(.61,-36)}Z`,pal[1]);
        D(g,`M${d}Q${b(.14,-12)} ${b(.15,-3)}C${b(.25,-17)} ${b(.33,-8)} ${b(.44,-14)}
            Q${b(.67,-15)} ${b(.76,-8)}L${b(.65,-26)}L${b(.39,-25)}Z`,pal[1]);
        D(g,`M${q(.88,23)}Q${q(1.04,18)} ${b(.135,11)}L${b(.14,32)}Z`,far?'#dd956d':'#f8c58f');
        L(g,`M${q(.92,12)}Q${q(.97,9)} ${q(.99,12)}`,pal[1],1.22);
        g.restore();
        // One small crease inside the knee. No border cutting through the leg.
        if(bend>.8)L(g,`M${b(inside,-17)}q3 0 6 1`,pal[2],1.1);
        shoe(g,legPose);
        // Pleated mid-thigh work shorts. The rolled edge follows each femur.
        const flutter=sin((legPose.phase-1.6)*PI/7)+.4*sin(legPose.phase*tau/7);
        const hem=(u,w)=>q(u+.024*flutter+.00061*flutter*w,w+.86*flutter);
        const dark=far?'#332f36':'#45434b',light=far?'#423e47':'#55505a';
        D(g,`M${q(-.16,-29)}Q${q(-.25,28)} ${q(.04,39)}Q${q(.18,54)} ${q(.42,49)}
            L${hem(.6,52)}Q${hem(.55,11)} ${hem(.6,-46)}L${q(.37,-49)}L${q(.31,-45)}
            C${q(.22,-42)} ${q(.08,-47)} ${q(-.16,-29)}`,dark,ink,2.2);
        D(g,`M${q(.56,-43)}Q${q(.23,-32)} ${q(.07,1)}Q${q(.22,-38)} ${q(.34,-38)}
            Q${q(.29,-8)} ${q(.48,-14)}L${q(.36,-15)}L${q(.48,-39)}Z`,'#302d34');
        D(g,`M${q(.11,22)}Q${q(.2,22)} ${q(.46,40)}Q${q(.26,18)} ${q(.11,22)}`,light);
        D(g,`M${q(.03,30)}Q${q(.28,12)} ${hem(.51,15)}L${q(.33,8)}
            Q${q(.17,13)} ${q(.03,30)}M${q(.09,-9)}Q${q(.31,7)} ${hem(.45,-14)}
            Q${q(.28,-1)} ${q(.09,-9)}`,'#2a2832b5');
        D(g,`M${hem(.49,-48)}Q${hem(.44,-16)} ${hem(.49,50)}L${hem(.61,52)}
            Q${hem(.55,5)} ${hem(.61,-46)}Z`,light,ink,1.76);
        L(g,`M${q(.14,37)}Q${q(.33,22)} ${hem(.44,30)}M${q(.12,-18)}L${q(.19,-12)}
           M${hem(.57,-32)}L${hem(.57,-27)}M${hem(.57,-25)}L${hem(.56,-21)}`,'#827681',.96);
        L(g,`M${hem(.51,-39)}Q${hem(.49,-9)} ${hem(.51,31)}`,far?'#514c55':'#6e6769',.96);
    }
    // Wrist space, +y from wrist to fingertips. Draw the web and the
    // finger edges in one continuous ink line. The gaps close on the pump.
    function rightHand(g,a){
        const open=a.stretch, curl=a.curl, loose=1-curl, lift=a.recoil;
        const x=(u,v)=>mix(u,v,open);
        const tip=48-4.2*curl+6*open;
        const i=x(9.2+1.6*curl,14.4), d=tip-.9+1.2*open;
        const m=x(3.2+1.2*curl,1.3), r=x(-2+1.5*curl,-5), l=x(-7.3+1.5*curl,-16.5);
        const pink=tip-9.6-1.6*curl, ring=tip-3.1-curl;
        const t=x(14+1.6*loose,26), ty=x(29+4*loose,34);
        const hand=`M-8 0C-7.5 6 -11.2 13 -10.25 21
            L${x(-10,-16.2)} ${pink-8}
            Q${l-2.21} ${pink-3} ${l-1.5} ${pink-1}
            C${l-.6} ${pink+1} ${l+1.6} ${pink+.3} ${l+1.6} ${pink-1.6}
            Q${l+1.6+3.1*open} ${pink-8} ${x(-5.65,-7.3)} 26
            Q${r-3.7+1.4*open} ${ring-10} ${r-2.3} ${ring-3.7}
            L${r-1.37} ${ring-.63}Q${r+1.6} ${ring+1.4} ${r+1.8} ${ring-1.7}
            L${x(-.51,-2.14)} 29
            Q${m-3} ${tip-7} ${m-1.76} ${tip-2.2}
            C${m-1.5} ${tip+.7} ${m+1.6} ${tip+.6} ${m+1.65} ${tip-1.6}
            Q${m+1.9} ${tip-6.5} ${x(4.05,4.2)} 29
            L${x(5.14,9.3)} ${d-13}Q${i-2.25} ${d-7} ${i-1.72} ${d-2}
            C${i-1.4} ${d+.6} ${i+1.04} ${d+.5} ${i+1.55} ${d-1.7}
            Q${i+1.95} ${d-4.2} ${i+1.4} ${d-8.8}
            L${x(9.6,11.4)} 26
            Q${x(9.5,11.36)} 21 ${x(12,16)} 25
            L${t-3.25} ${ty-3.7}Q${t-.4} ${ty+1} ${t+1.36} ${ty-.8}
            Q${t+2.6} ${ty-1.65} ${t} ${ty-6.2}
            L${x(14,18.3)} 16Q${x(13,11)} 10 9 6Q8 3 8 0`;
        g.save();g.clip(D(g,hand,skin,ink,1.49));
        D(g,`M-10 5Q-8 22 -6 21L${l} ${pink}L-22 52L-23 13Z
           M8 10Q11 19 ${t} ${ty}L11 26L9 22Z`,'#d78454');
        D(g,`M-7 11Q-6 18 -1 19L-5 18Z M6 18Q8 24 ${i} ${d-2}L${i-1.8} ${d-3}Z`,'#ffd098');
        L(g,`M-8 24l2 1M-3.5 25l1.5 .4M1 25.7l1.4 .3M7 23l1 -.6
            M${i-1.26} ${d-3.2}q1 -1.1 2.15 -.5M${m-1.5} ${tip-3.55}q1 -1.3 2.13 -.35
            M${r-1.35} ${ring-3.55}l1.65 -.6M8 11Q11 13 11.6 16`,'#b06945',.98);
        L(g,`M2 5Q1 8 ${.6+lift} 10M5 18l1.2 1.8`,'#bc67458a',.91);
        g.restore();
    }
    function leftHand(g,a){
        // Reverse the thumb edge on the far wrist. The ring and little
        // fingers turn underneath, the thumb overlaps the bent index.
        const s=a.spread/.46,c=a.curl;
        const h=47.5-5*c+3*s, x=7.6+7*s+3*c, k=1+3.3*s+3*c;
        const t=13+10*s-1.65*c, y=29+3*s-2*c;
        const col='#e7a16d',low='#c87a50';
        const ring=-3.48+3*c-2*s,little=-8.5+3*c-6.4*s;
        const hand=`M-8 0Q-7.2 4 -9.1 10Q-11 17 -10.4 24
          L${little-2.1} ${h-14}Q${little-1.7} ${h-8} ${little} ${h-8.15}
          Q${little+1.56} ${h-7.9} ${little+1.56} ${h-10.4}
          L-6 26L${ring-3.2} ${h-11}
          Q${ring-1.8} ${h-.8} ${ring+.1} ${h-2.4}
          Q${ring+1.67} ${h-2.5} ${ring+1.33} ${h-6}
          L-1.3 28.5Q${k-2.5} ${h-8} ${k-1.65} ${h-2.1}
          Q${k-1.2} ${h+.5} ${k+.52} ${h-.12}Q${k+1.94} ${h-.6} ${k+1.67} ${h-4}
          L3.7 29L${x-2.84} ${h-9.65}Q${x-2} ${h+.4} ${x+.2} ${h+.55}
          Q${x+2.1} ${h+.48} ${x+1.68} ${h-2.33}L${x+1.53} ${h-9}
          L9.5 23Q12 15 9 9Q7 6 8 0`;
        D(g,hand,col,ink,1.55);
        D(g,`M-9.4 11Q-8 20 -4 23L${ring} ${h-5}L-6 27L-8 30L-10.2 23Z`,low);
        D(g,`M8.02 6Q10 10 ${t+1} ${y-5}
            C${t+2} ${y-2} ${t+1.3} ${y+2} ${t-.4} ${y+.6}
            C${t-2.5} ${y-.4} ${t-3.8} ${y-5} 5 18`,'#eda872',ink,1.46);
        L(g,`M-7 21l1.5 -.3M-2 23l1.2 .22M3 21l1 -.4
            M-6 13q.9 2 3 3.2M${x-1.2} ${h-3.2}q1.4 -1 2.45 .1
            M${k-1.5} ${h-3.45}l1.82 -.53M${t-1.25} ${y-3.5}l1.7 -.73`,'#b26b4a',.91);
    }
    function forearm(g,arm,j,tone){
        const {wrist:w,far}=arm;
        const wrist=x=>[w[0]+x*cos(arm.hand),w[1]+x*sin(arm.hand)];
        put(g,w[0],w[1],arm.thumbSide,arm.hand,1);
        // Cover the shared subpixel edge before painting either contour.
        E(g,0,0,7.86,2.1,tone);
        if(far)leftHand(g,arm);else rightHand(g,arm);
        g.restore();
        const armline=`M${wrist(-8)}C${j(.92,-7.7)} ${j(.7,-10)} ${j(.58,-13)}
            Q${j(.42,-17)} ${j(.135,-16.2)}L${j(.14,16.3)}
            C${j(.51,16)} ${j(.78,7.1)} ${wrist(8)}`;
        g.save();g.clip(D(g,armline,tone,ink,1.77));
        D(g,`M${j(.31,23)}Q${j(.4,2)} ${j(.5,-8)}Q${j(.66,-11)} ${j(.87,-9)}
            L${j(.51,-23)}L${j(.2,-24)}Z`,far?'#be714d':'#ce794b');
        L(g,`M${j(.88,-5)}Q${j(.95,-6)} ${j(.97,-4)}`,'#ab5a3c83',.97);
        g.restore();
    }
    function arm(g,arm,paint=forearm){
        const {a,b,base:p,elbow:e,wrist:w,far}=arm;
        const q=axis(p,e),fore=axis(e,w),inner=joint(p,e,w,23);
        const fold=2.6*arm.recoil+3.3*sin(a-b-.9);
        const j=(u,d)=>fore(u+(.32-u)*.014*fold+.008*fold*max(0,1.2-u*2),
            d*(1+max(0,1-u*2)*.039*fold));
        const arc=4*29/3*Math.tan(abs(a-b)*.25);
        const dark=far?'#995e31':amber,light=far?'#cf9044':gold;
        const lit=far?'#e4a95c':'#f1b962',tone=far?'#e7a16d':skin;
        paint(g,arm,j,tone);
        const sleeve=`M${q(.02,-29)}C${q(-.35,-27)} ${q(-.33,26)} ${q(.01,29)}
          Q${q(.19,34)} ${q(.4,30)}L${q(.48,33)}Q${q(.54,34)} ${inner}
          L${j(.32,29)}Q${j(.43,18)} ${j(.4,-19)}L${j(.28,-27)}
          Q${j(.22,-35)} ${j(0,-29)}
          C${j(-arc/90,-29)} ${q(1+arc/105,-29)} ${q(1,-29)}
          Q${q(.85,-39-fold)} ${q(.74,-34)}L${q(.67,-31+fold)}Q${q(.29,-36+fold)} ${q(.02,-29)}Z`;
        g.save();g.clip(D(g,sleeve,light,ink,1.97));
        D(g,`M${q(.1,-31)}Q${q(.44,-15+fold)} ${q(.49,12)}
            Q${q(.5,-8)} ${q(.43,-12)}L${q(.47,-10)}Q${q(.32,-27)} ${q(.1,-31)}Z`,
            far?'#ae6831':'#c8863b');
        L(g,`M${q(.26,-24)}Q${q(.36,-20+fold)} ${q(.4,-11)}M${q(.4,-9)}l1 2
             M${q(.49,16)}L${q(.54,20)}M${q(.58,17)}L${q(.61,21)}`,'#75401f9c',.95);
        L(g,`M${q(-.04,-26)}Q${q(.035,-17)} ${q(.34,-13)}
             M${q(.29,-14)}L${q(.35,-14)}M${q(.23,27)}L${q(.30,26)}
             M${q(.36,-21)}L${q(.44,-16)}M${q(.37,-23)}L${q(.42,-20)}
             M${q(.21,-16)}L${q(.26,-16)}M${q(-.16,-23)}Q${q(-.18,-13)} ${q(-.08,11)}M${q(-.06,14)}L${q(-.01,18)}`,'#996039c6',1.03);
        D(g,`M${q(-.12,-29)}Q${q(.42,-32)} ${q(.6,-12)}
           L${q(.55,-24)}Q${q(.73,-19)} ${q(.79,4)}Q${q(.72,-19)} ${q(.92,-12)}
           Q${j(.15,-7)} ${j(.42,-17)}L${j(.48,-33)}L${j(.17,-41)}
           L${q(1.22,-47)}L${q(.31,-55)}Z`,dark);
        D(g,`M${inner}L${j(.33,13)}L${j(.53,24)}L${inner}Q${q(.54,21)} ${q(.43,6)}Z`,dark);
        D(g,`M${q(-.18,-19)}Q${q(-.31,17)} ${q(.09,27)}
          L${q(.18,24)}Q${q(-.18,13)} ${q(-.18,-19)}`,lit);
        L(g,`M${q(.49,31)}Q${q(.51,22)} ${q(.39,14)}M${q(.68,-33)}L${q(.73,-25)}
           M${q(.32,-27)}Q${q(.4,-26)} ${q(.51,-20)}M${q(.04,20)}Q${q(.12,23)} ${q(.17,23)}`,warm,1.14);
        g.restore();
        // Cuffed canvas with a dark return around the forearm.
        D(g,`M${j(.23,-32)}Q${j(.29,-36)} ${j(.44,-29)}Q${j(.5,-27)} ${j(.47,-19)}
            L${j(.4,-17)}Q${j(.28,6)} ${j(.44,21)}Q${j(.47,29)} ${j(.33,30)}
            L${j(.26,34)}Q${j(.14,33)} ${j(.1,19)}Q${j(.06,3)} ${j(.16,-9)}
            L${j(.14,-13)}Q${j(.1,-23)} ${j(.23,-32)}`,lit,ink,1.85);
        D(g,`M${j(.15,-13)}L${j(.22,-21)}Q${j(.39,-33)} ${j(.47,-24)}
            L${j(.47,-19)}L${j(.41,-17)}Q${j(.34,-24)} ${j(.15,-13)}`,dark);
        L(g,`M${j(.11,17)}Q${j(.21,25)} ${j(.27,24)}M${j(.17,-9)}L${j(.24,-15)}
            M${j(.43,-19)}Q${j(.26,-13)} ${j(.41,17)}`,warm,1.02);
    }

    function satchel(g,o){
        const run=o.power;
        const arc=(o.near+1)*PI/7,load=cos(2*arc-.95);
        const x=-59-run*(39+10*sin(arc+.3)+4*o.drive)+14*o.settle;
        const y=8-run*(8-12*load+4*sin(arc-.2))-5*o.settle;
        const path=`M29 -162Q8 -114 ${x+24} ${y-34}`;
        L(g,path,ink,21);L(g,path,'#8e5435',18);L(g,path,'#996040',12);
        g.save();g.setLineDash([2.4,2.1]);g.translate(-5,-4);
        L(g,path,'#c38b52',1.72);g.restore();
        put(g,4,-117,1,.62);
        D(g,'M-13 -12H13Q16 -12 16 -9V10Q16 13 13 13H-13Q-16 13 -16 10V-9Q-16 -12 -13 -12Z','#c98d43',ink,1.52);
        D(g,'M-10 -7H10V8H-10Z','#77422b',ink,1.3);
        L(g,'M0 -9V-3','#e5b05c',2.52);g.restore();
        put(g,x,y,.94,.06-.22*o.settle+run*(.07+.15*sin(arc*2-.82)+.12*sin(arc)));
        D(g,'M-49 -38L37 -44L55 -36L56 40L-39 46Q-55 43 -55 35L-59 -23Z','#693b29',ink,2.4);
        D(g,'M-36 -30L53 -33L54 33Q55 39 47 40L-34 45Z','#865035',ink,1.9);
        D(g,'M-44 1L58 -3L54 9L35 17L-34 20Z','#693b2c');
        L(g,'M-51 -19L-47 34L-40 37M-29 18L-29 38L46 34L48 25','#c68c51',1.45);
        D(g,'M-52 -41L45 -46Q59 -47 60 -34L59 -3Q58 7 45 9L-19 14Q-39 15 -38 4L-40 -30Q-46 -43 -52 -41Z','#a86238',ink,2);
        L(g,'M-34 -25L-32 4Q-31 10 -16 8L44 3Q52 2 53 -5V-31','#d79554',1.4);
        D(g,'M-37 -36Q-12 -41 41 -41L49 -34L-34 -32Z','#b17949');
        D(g,'M0 -9L15 -10L16 23L11 29L3 27Z','#78332a',ink,1.35);
        B(g,-1,3,18,14,'#5b3324');B(g,0,3,16,12,'#dca051');B(g,3,5,10,7,'#79402c');
        g.save();g.setLineDash([2.1,2.7]);
        L(g,'M-31 -26L-29 1Q-28 7 -16 5L43 0Q49 -1 50 -5V-21M-25 34L43 31','#df9957',1.53);
        g.restore();
        D(g,'M-52 -8L-46 -15L-45 26L-49 32ZM-23 23L-6 20L-12 25L-5 23L-23 34Z','#4a281a60');
        L(g,'M-15 -28l-9 11m6 -3l3 -4M31 -20l12 -7m-6 8l5 -5M-10 29l5 -3M19 24l3 -2','#f8c3807e',1.49);
        L(g,'M8 3V9','#fff1a5',1.7);E(g,7.5,-4,2.3,1.9,'#dfa654');
        g.restore();
    }
    function coat(g,o){
        const {near,lean,power,p}=o;
        const lag=sin(near*tau/7-2.95)+.43*sin(p.t*6.4+.7);
        const fold=power*(7*sin(near*tau/14-.8)+5*lag)+4*o.settle;
        const tail=-78-75*power-8*fold/7-12*o.reach+7*sin(p.t*7);
        const y=-15-power*(46+12*lag+6*o.drive-21*o.reach)-9*o.settle+6*sin(8*p.t);
        const lip=power*(16*sin(near*tau/7-3.98)+7*sin(p.t*8.46))+6*o.settle;
        put(g,0,-o.h,1,lean);
        // The inside of the jacket shows as the hem lifts behind the bag.
        D(g,`M-38 -132C-62 -84 -78 -83 ${tail} ${y-8}
           Q${tail-13} ${y+24} ${tail+24} ${y+37+lip} Q-73 -44 -5 -21L-9 -102Z`,'#9b642f',ink,1.9);
        const shirt='M-11 -170Q23 -183 39 -159C47 -146 64 -131 57 -111Q46 -91 47 -72L54 -64L48 -59L50 -42Q35 -27 -36 -40Z';
        g.save();g.clip(D(g,shirt,'#ffdfae',ink,1.93));
        for(let i=0;i<6;i++){
            const t=i*22-157+fold*.33*sin(i*.78);
            D(g,`M-20 ${t-4}Q31 ${t+9+fold*.46} 60 ${t-3}L64 ${t+7}Q33 ${t+19+fold*.46} -26 ${t+6}Z`,'#3f4047');
        }
        D(g,'M-40 -174H6Q35 -149 28 -128Q19 -107 30 -69L44 -61Q19 -66 6 -47L34 -51L42 -38H-51Z','#723d2f60');
        L(g,'M51 -60L38 -59M54 -88Q51 -74 40 -72',warm,1);
        g.restore();
        D(g,'M-43 -49Q8 -39 46 -46L45 -35Q52 -22 44 -4L-42 -12Z','#47434a',ink,1.6);
        L(g,'M-22 -35Q23 -30 47 -35M29 -43L35 -36L38 -15M18 -33L14 -23','#2b262b',1.25);
        E(g,35,-39,3,3,'#ac8150');
        D(g,`M-40 -175Q-14 -190 4 -170C13 -140 ${27+fold} -128 ${16+fold*.66} -106L${19+fold*.6} -98
          Q${6+fold*.85} -72 -17 -61Q-52 ${-32+fold} -77 ${-31+fold}
          Q-90 ${-29+fold} ${tail+40} ${y+44+lip}
          Q${tail+23} ${y-16+lip} ${tail-3} ${y+10}
          Q${tail} ${y-19} ${tail+27} ${y-22}
          C${tail+62} ${y-26} -80 ${-65+fold} -58 -100Q-62 -126 -54 -154Z`,gold,ink,2.1);
        D(g,`M-40 -168Q-13 -125 -28 -103L-14 -109Q-21 -87 -61 -69L-12 -83
           Q-29 -64 -62 ${-59+fold}L-93 ${-52+fold}Q-60 -66 -91 ${-68+fold}
            Q-62 -81 -54 -133Z`,amber);
        D(g,`M${tail+5} ${y-1}Q${tail+33} ${y-29} ${tail+62} ${y-8+lip*.48}
            L${tail+56} ${y-11+lip*.48}Q${tail+38} ${y-23} ${tail+5} ${y-1}
            M${tail+31} ${y+19+lip*.69}Q${tail+53} ${y+1+lip*.35} -50 ${-59+fold}
            Q${tail+69} ${y+5+lip*.39} ${tail+31} ${y+19+lip*.69}`,'#b77331');
        L(g,`M${tail+23} ${y+3}l8 -3m-6 4l4 -1M${tail+41} ${y+10+lip*.5}l7 -4
           M-65 ${-66+fold}l16 -5M-64 ${-64+fold}l7 -2`,'#82461f',1.2);
        D(g,`M-19 -62Q-71 ${-26+fold} ${tail+41} ${y+39+lip}Q${tail+56} ${y+15+lip*.75} -19 -62`,'#f3bc61');
        L(g,`M13 -121Q16 -97 7 -90Q-11 -65 -34 -63M17 -105L0 -110
            M-44 -60Q-65 -43 ${tail+37} ${y+29+lip}M-72 -68L-83 -63`,'#8e5527',1.04);
        for(const [x,y] of [[11,-106],[-2,-82],[-28,-60],[-57,-43]])E(g,x,y,1.4,1.35,'#82542e');
        satchel(g,o);
        g.restore();
    }
    function collar(g,o){
        const {p,shoulder:[x,y],head:[hx,hy],lean}=o;
        const a=p.t*10.4+.22*sin(14*p.t),wind=p.wind;
        const tug=wind*(.51*sin(a-1.6)+.45*p.sweep)+.35*o.settle;
        put(g,x,y,1,lean);
        D(g,'M9 -26Q31 -41 47 -21Q56 -12 64 -4Q48 -8 42 9L34 35L6 2Z',gold,ink,1.85);
        D(g,'M20 -25L37 -2L55 -6Q44 -4 33 33L15 14Z',amber);
        g.restore();
        const tilt=p.tilt+(.102+.066*p.smile)*p.turn,headScale=.482;
        const m=Vera.model(p);
        // Express the collar attachment in the rotating head basis.
        const root=(u,w)=>{
            const dx=x-hx+u*cos(lean)-w*sin(lean);
            const dy=y-hy+u*sin(lean)+w*cos(lean);
            return [(dx*cos(tilt)+dy*sin(tilt))/headScale,
                    (dy*cos(tilt)-dx*sin(tilt))/headScale];
        };
        put(g,hx,hy,headScale,tilt);
        Vera.hairBack(g,p,m);Vera.neck(g,m,root);
        g.restore();
        put(g,x,y,1,lean);
        D(g,'M-22 -28Q-11 -13 17 8Q28 -4 25 -19Q32 -12 32 -6L31 1L22 22Q-7 14 -28 -5Z','#af4330',ink,1.63);
        D(g,'M-21 -23Q-11 -6 15 11L13 13Q-9 10 -21 -23M22 10Q31 0 27 -12L31 -4Z','#d56838');
        // One end folds back across the shoulder, the other whips under the chin.
        put(g,23,14,1,-.32*wind+.25*tug+.07*sin(a));
        const dx=-33-30*wind,Y=14+14*sin(a-1.6)+5*p.sweep,X=18+10*sin(a-1);
        D(g,`M2 4Q-24 -6 ${dx} ${Y}Q${dx+10} ${Y-5} -24 22Q-7 24 2 4`,'#b44b31',ink,1.62);
        D(g,`M2 2Q${X+10} 10 ${X+5+11*tug} ${54+6*sin(a-2)}Q${X-1} 40 4 33Q-3 27 2 2`,'#bc5335',ink,1.69);
        D(g,'M-5 8L-26 13L-8 12L2 6Q8 23 14 26L7 6Z','#7f3325');
        D(g,'M-9 5Q-10 -4 -3 -9Q1 -10 5 -9Q11 -9 10 -4L9 5L6 9Q1 8 -6 9Z','#cb5839',ink,1.64);
        L(g,'M0 -8Q-4 -5 -5 5M6 -4L4 2M0 5L-1 8','#7b3025',1.08);g.restore();
        // The collar lifts from its stitched edge, with the point free in the wind.
        g.rotate(.117*tug);
        D(g,'M-16 -32C-42 -47 -68 -19 -68 9Q-57 -5 -39 7L-29 17L0 29Q-3 -8 -16 -32Z',gold,ink,1.88);
        D(g,'M-66 6Q-58 -10 -40 -3L-23 5L-29 7L0 29L-39 7Q-56 -4 -66 6Z',amber);
        L(g,'M-64 4Q-56 -6 -37 1L-25 7M-52 -21Q-42 -29 -34 -30M-58 -15L-56 -17M-10 5L-13 0','#935a2a',1.28);
        L(g,'M-53 -5q6 -3 13 -.5M-23 -29q8 11 10 24M-47 -19l5 -3M-48 -16l4 -3','#87522899',1.08);
        D(g,'M-66 3Q-56 -31 -21 -33Q-55 -34 -66 3','#f5be6b');
        g.restore();
        put(g,hx,hy,headScale,tilt);
        Vera.head(g,p,m);g.restore();
    }

    function draw(g,o,detail=false){
        arm(g,o.arms[0]);
        if(!detail){
            const meadow=o.mode==='hill';
            const shadow=meadow?'#19333162':'#66364b29';
            const grade=meadow?Movement.grade(o.x):0;
            E(g,-16,1,129-.8*(o.h-280),meadow?19:9,shadow,grade);
            for(const l of o.legs){
                const [x,y,a]=l.ankle;
                if(l.contact){
                    const {origin,level,grade:r}=l.contact;
                    put(g,origin,level,1,r);
                    const lift=Gouache.s(.03,.78,a-r);
                    E(g,20+35*lift,.65,48-35*lift,meadow?8:3.85,meadow?'#0c3729be':'#683b3589');
                    E(g,21+31*lift,0,42-28*lift,2.1,meadow?'#143d2ae6':'#43213677');
                    g.restore();
                }else if(!meadow){
                    const height=max(0,-y-29);
                    alpha(g,1-height/73,()=>E(g,x+14,1,45,5,'#58314161'));
                }
            }
            leg(g,o.legs[0]);
            put(g,0,-o.h,1,o.lean);
            D(g,'M-42 -38Q-61 -3 -46 23Q-32 43 -6 33L43 17Q48 -8 39 -44Z','#3d3a42',ink,2);
            g.restore();
            leg(g,o.legs[1]);
        }
        coat(g,o);
        collar(g,o);
        arm(g,o.arms[1]);
    }
    function body(g,x,y,k,o){
        put(g,x,y,k);draw(g,o);g.restore();
    }
    function portrait(g,x,y,k,o){
        put(g,x,y,k);
        // Keep the head in frame but let the shoulder, scarf and far arm pass it.
        // Pivot near the atlas. A downward glance moves the face forward
        // over the coat, while a turn leaves the shoulder a little behind.
        const {turn,tilt}=o.p,dx=7.6*turn+13*tilt,dy=2.3*turn+2.6*tilt;
        const head=[o.head[0]+dx,o.head[1]+dy];
        g.translate(-o.head[0]-.36*dx,-o.head[1]-.35*dy);
        draw(g,{...o,head},true);g.restore();
    }
    return {body,portrait,leg,arm};
})();
