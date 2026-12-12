// Two flowering cherries seen both from the meadow and from the sky.
// Curves are given in the tree's own space, with the ground at y = 0.
const Sakura=(()=>{
    const {sin,cos,floor,PI,exp,sqrt,abs,min,max,tau,clamp,mix,s,rnd,put,alpha,draw,
        stroke,spot,ramp,glow,plate,noise,fbm,dab,scumble}=Gouache;

    // A ribbon either side of a curved centreline. A wood fibre keeps its
    // position on that section even as the grain rounds a fork.
    function bough(g,r,x,y,b,c,d,e,X,Y,R,T,lit=1) {
        const seed=r()*119, N=R<2?17:46;
        function xy(t,h) {
            const u=1-t,uu=u*u,tt=t*t;
            const tx=uu*(b-x)+2*u*t*(d-b)+tt*(X-d);
            const ty=uu*(c-y)+2*u*t*(e-c)+tt*(Y-e);
            const k=Math.hypot(tx,ty)||1;
            const w=mix(R,T,t)*(1-.13*sin(PI*t)+.06*sin(11*t+seed)+.04*sin(25*t+seed));
            const offset=w*(h+.04*sin(t*16+seed+h)+.025*cos(5*h+24*t));
            return [x*uu*u+3*b*uu*t+3*d*tt*u+X*tt*t-ty/k*offset,
                y*uu*u+3*c*uu*t+3*e*tt*u+Y*tt*t+tx/k*offset];
        }
        const strip=(a,z,from,to,n,drift=0)=>{
            const p=new Path2D();
            for(let j=0;j<=2*n+1;j++){
                const v=j<=n?j/n:(2*n+1-j)/n;
                const f=mix(a,z,v);
                const l=drift*sin(v*PI);
                const [u,w]=xy(f,(j<=n?from:to)+l+.027*sin(17*f+from*2));
                if(!j)p.moveTo(u,w);else p.lineTo(u,w);
            }
            p.closePath();return p;
        };
        const skin=strip(0,1,-1,1,N);
        const outline=R>4?.47:R>1.3?.31:.14;
        draw(g,skin,lit===2?'#654036':lit?'#583c35':'#392f39','#192f36',outline);
        if(R<.91)return;
        g.save();g.clip(skin);
        draw(g,strip(0,1,-1.2,-.37,N,.14),lit?'#213b40':'#23333e');
        draw(g,strip(.01,1,-.60,-.12,N,-.15),'#29283590');
        draw(g,strip(0,.96,.29,1.3,N,.17),['#5b4441','#84543a','#a46c44'][lit]);
        draw(g,strip(.02,1,.68,.94,N,-.09),['#86553d','#b37945','#dd9c57'][lit]);
        // Broken glazes and long tapered fissures in the twisting bark.
        for(let i=0;i<floor(5*R+9);i++){
            const start=r()*.94,end=min(1,start+.022+r()**2*.53);
            const h=2*r()-1,wm=.014+r()**2*.182;
            const pal=h<-.34?['#234650ad','#55786c85','#19272ec7','#123438a8']:
                h<.32?['#1b253299','#92614696','#bb7f4e65','#281e29a2']:
                ['#2f2228aa','#e8a65a7c','#6a372aa2','#ffd1827a'];
            const p=new Path2D();
            for(let j=0;j<=14;j++) {
                const f=j<=7?j/7:(14-j)/7;
                const [u,v]=xy(mix(start,end,f),h+sin(f*3.1)*(j<=7?wm:-wm)*.5+.055*sin(f*4+i));
                if(!j)p.moveTo(u,v);else p.lineTo(u,v);
            }
            draw(g,p,pal[i%4]);
        }
        for(let i=0;i<R*32;i++) {
            const a=r(),h=r()*2-1;
            const [u,v]=xy(a,h);
            const [m,n]=xy(a+.001,h);
            const q=r()**2;
            const sun=fbm(u*.088+51,v*.076);
            let col=h<-.18?'#74938759':r()>.5?'#eba76f65':'#311d2c99';
            if(sun>.31&&h>-.18)col=h<.53?'#da8654bb':'#ffce74e0';
            dab(g,u,v,(.1+.68*q)*min(3,R*.31),.047+q*.17,col,Math.atan2(n-v,m-u)+.28*r());
        }
        // Lenticels break up the vertical grain.
        if(R>3)for(let i=0;i<5*R;i++){
            const a=r(),h=r()*1.7-.85;
            const [u,v]=xy(a,h),[m,n]=xy(a,h+.017);
            const angle=Math.atan2(n-v,m-u)+r()*.41-.19;
            const q=.31+r()**2*min(1.7,R*.16);
            dab(g,u,v,q,.105,'#1c1c2698',angle);
            dab(g,u,v+.16,q*.76,.066,'#e1bd8659',angle);
        }
        g.restore();
    }

    const pink=['#472841','#66314b','#893654','#aa405f','#cb4f69','#ea697b',
        '#fa8b92','#ffaca1','#ffccb0','#ffe3bd','#fff6d8'];
    const index=n=>clamp(floor(n),0,10);
    // Flowers have five overlapping lobes, a darker throat and pollen.
    function flower(g,x,y,w,a,n,squash) {
        const half=w*.53;
        for(let i=0;i<5;i++){
            const a0=a+tau*i*.2,dx=cos(a0),dy=sin(a0),f=1+.09*sin(i*31+x*4);
            const u=x+half*dx,v=y+half*dy*squash;
            spot(g,u,v,half*f,.36*w*squash,pink[index(n+.68*dx-.67*dy)],Math.atan2(dy*squash,dx));
            if(w>.81)dab(g,u,v,half*.74,w*.064,pink[index(n-2)],a0);
        }
        spot(g,x,y,w*.27,w*.23*squash,pink[index(n-4)]);
        if(w>.65){
            for(let i=0;i<3;i++) {
                const a0=a+i*2.15;
                spot(g,x+w*cos(a0)*.24,y+w*sin(a0)*.19,w*.079,w*.074,n>6?'#fff5b4':'#ffac72');
            }
        }
    }

    // Small groups have their own light and shadow, inside an overall
    // sloping canopy. Leave gaps between sprays so the sky shows through.
    function spray(g,r,x,y,w,h,light,close) {
        const N=floor(7+.029*w*h);
        const buds=[];
        for(let j=0;j<N;j++) {
            const a=r()*tau,z=sqrt(r()),u=z*cos(a),v=z*sin(a);
            const px=x+.85*w*u,py=y+.84*h*v+.11*h*cos(u*6.6);
            const l=light+.89*u-2.8*v+.64*sin(a*7)+1.4*(r()-.5);
            const rad=(.14+r()*.19)*sqrt(w*h);
            buds.push([px,py,rad,l]);
            spot(g,px,py,rad*1.12,rad*.73,pink[index(l-1.6)],-.25);
        }
        buds.sort((a,b)=>a[3]-b[3]);
        for(const [x0,y0,z,L] of buds){
            for(let j=0;j<24;j++) {
                const a=r()*tau,m=sqrt(r()),u=m*cos(a),v=m*sin(a);
                const xx=x0+u*z*1.2,yy=y0+v*z*.86;
                const k=.48+r()**1.23*1.9;
                const l=L+.92*u-1.77*v+1.6*(r()-.5);
                dab(g,xx,yy,k*1.29,k*.63,pink[index(l)],-.55+r()*.91);
                if(j%3===0)dab(g,xx+.38*k,yy-k*.6,k*.84,k*.56,pink[index(l+1.21)],a*.47);
            }
            const m=close?12:5;
            for(let j=0;j<m;j++) {
                const a=r()*tau,v=sqrt(r()),dx=v*cos(a),dy=v*sin(a);
                const l=L+dx*.87-dy*1.4+r()*2;
                const u=x0+dx*z*1.16,f=y0+dy*z*.84;
                const w0=(.38+r()**1.3*1.05)*(close?1:.76);
                if(j%4===0){
                    dab(g,u-1.3,f+.2,1.26,.46,j%8?'#67263b':'#973549',a);
                    dab(g,u+.36,f-.64,1,.32,l>6?'#ffd18d':'#d8556d',a+.6);
                }
                flower(g,u,f,w0,a,l,.52+.48*r());
            }
        }
    }

    // Emit short twigs from a common stem. The tips are the anchors for
    // the small outlying clusters, including the low branches over the path.
    function fans(g,r,x,y,tx,ty,n,radius,lit) {
        const dx=tx-x,dy=ty-y;
        const u=(x+tx)*.5+3*(r()-.5),v=(y+ty)*.5+4*r();
        bough(g,r,x,y,u,v,u+dx*.31,v+dy*.43,tx,ty,radius,radius*.32,lit);
        if(n===0){
            for(let j=0;j<11;j++) {
                const a=r()*tau,b=5*sqrt(r());
                const px=tx+cos(a)*b,py=ty+sin(a)*b*.7;
                if(j<4)stroke(g,`M${tx} ${ty}l${px-tx} ${py-ty}`,'#4c2832',.14);
                flower(g,px,py,.37+r()*.87,a,3+lit+r()*4,.76);
            }
        }else for(let j=-1;j<2;j+=2){
            const side=(6+6*r())*j;
            fans(g,r,tx,ty,tx+dx*.47+side,ty+dy*.52+r()*10-8,n-1,radius*.51,lit);
        }
    }

    function paint(g,id) {
        const r=rnd(id);
        const wood=(...v)=>bough(g,r,...v);
        // Back crown, leftward sweep and the gap under the right arm.
        for(const v of [[-176,-100,36,19,3.8],[-137,-114,39,23,4],[-98,-128,45,31,3],
            [-73,-99,40,17,2.2],[-51,-137,47,37,2.6],[0,-137,51,30,3.3],
            [54,-132,54,23,4.6],[103,-133,41,21,3.8],[139,-114,32,14,4.1],
            [-9,-102,28,21,2.3],[-126,-90,26,15,2.6]])spray(g,r,...v,false);
        for(const v of [[-153,-87,-192,-78],[-116,-82,-127,-101],[-89,-80,-93,-111],
            [-49,-83,-67,-113],[-33,-73,-12,-110],[31,-81,35,-115],[74,-86,68,-113],
            [97,-100,133,-105],[86,-96,123,-78],[53,-67,82,-70],[10.4,-72,15,-93],
            [-86,-76,-118,-70],[-106,-79,-146,-72],[-62,-67,-77,-57]]){
            fans(g,r,...v,2,1.22+r()*.68,1);
        }
        // Underside of the canopy. Narrowed limbs disappear into flower.
        wood(-129,-88,-144,-84,-153,-77,-182,-82,2.52,.38,0);
        wood(-94,-76,-121,-89,-139,-80,-158,-104,3.5,.51,1);
        wood(-69,-66,-94,-81,-110,-76,-138,-99,5,1.31,1);
        wood(-46,-56,-63,-84,-83,-77,-93,-110,4.3,.44,0);
        wood(-6,-19,-34,-72,-66,-53,-105,-85,11,2.38,1);
        wood(-10,-50,-12,-79,-51,-79,-59,-118,7.7,.74,0);
        wood(-36,-88,-49,-104,-84,-111,-78,-137,2.3,.74,1);
        wood(-9,-47,13,-59,6,-91,34,-112,6,.94,0);
        wood(16.3,-82,27,-93,15,-111,18,-120,1.47,.34,1);
        wood(74,-75,94,-98,98,-84,127,-94,3.25,.54,2);
        wood(94,-96,112,-100,110,-115,124,-123,1.8,.53,1);
        wood(50,-64,51,-89,81,-93,69,-111,3.7,1.33,1);
        wood(28,-49,48,-75,80,-61,100,-108,6,.69,2);
        wood(46,-64,57,-64,71,-77,89,-70,2.14,.35,1);
        wood(1,-29,26,-42,19,-68,37,-102,6.1,.26,1);
        wood(-7,-12,8,-53,43,-44,61,-82,10,.48,2);
        // A forked and contorted trunk. The outer strip of bark catches
        // reflected green on the left and direct amber light on the right.
        wood(-24,-62,-29,-101,1,-111,-20,-156,11,1.67,1);
        wood(12,2,-1,-38,-53,-44,-16,-116,19.5,6.81,1);
        wood(11,7,23,-25,-28,-42,-23,-91,12,.17,2);
        wood(-48,3,-8,-19,-5,-11,-5,-35,7,.93,0);
        wood(52,1,18,-2,22,-14,7,-24,5.5,2.5,2);
        draw(g,'M-27 -82 C-35 -59 -18 -46 -10 -40 Q-25 -45 -29 -55 L-27 -51 C-38 -66 -29 -69 -27 -82','#1f373d80');
        draw(g,'M-17 -71 Q-15 -55 .2 -52 Q-11 -46 -17 -71','#723d2d');
        stroke(g,'M-17 -72 C-14 -53 -6 -49 0 -52 M-12 -57 Q-9 -52 -3 -49','#302327',.38);
        // Old branch scar, smaller growth rings, lichens and flowering moss.
        put(g,-14.5,-51.8,1,-.38);
        for(let i=0;i<5;i++)spot(g,-i*.17,-i*.21,3.8-i*.66,5.26-i*.84,
            ['#895538','#3b2927','#8f5940','#473131','#192d32'][i],-.14);
        stroke(g,'M-2 2 Q-4 -1 -2 -5 M2 1 Q1 3 -1 4','#dab26c',.31);g.restore();
        for(const [x,y,k] of [[-24,-61,5],[-31,-58,4],[-17,-36,6],[9,-41,4],[12,-42,3],
            [-54,-63,4],[-70,-69,2.4],[32,-57,2],[36,-57,3],[42,-61,2.5],[-22,-89,3],[-28,-81,2.7]]){
            for(let i=0;i<46;i++){
                const v=r()**.59,a=r()*tau,dx=v*cos(a)*k,dy=v*sin(a)*k;
                const z=.14+r()**1.4*.87;
                dab(g,x+dx,y+dy*.54-dx*.28,z,z*.62,
                    ['#173833','#284b38','#487040','#87964b','#c9bc58'][clamp(floor(1.34+r()*2.2-dy*.48),0,4)],a);
            }
        }
        // The large, separate ridges break the outer silhouette. Their
        // undersides remain in cool shade as they cross the sky.
        for(const v of [[-190,-83,25,11,4.2],[-159,-93,31,16,5.6],[-144,-109,29,18,6.2],
            [-119,-112,36,21,4.2],[-129,-75,20,12,3.6],[-92,-94,28,16,3.8],
            [-111,-137,38,19,5.5],[-72,-154,40,25,5.3],[-40,-169,33,24,5.7],
            [-8,-171,40,29,6.1],[39,-160,41,26,5.76],[72,-153,23,16,6.42],
            [91,-143,28,20,5.7],[127,-124,32,20,5.9],[152,-111,19,11,5.7],
            [99,-117,28,17,4.36],[61,-123,30,19,4.65],[25,-133,39,20,5.61],
            [-22,-135,38,21,4.9],[-64,-121,33,23,4.41],[-35,-104,29,16,3.26],
            [-62,-91,21,14,4.2],[11,-114,23,17,4.36],[88,-96,17,11,4.9],
            [126,-89,21,11,5.36],[-158,-75,13,9,4.1],[-107,-68,13,8,4.44],
            [-84,-70,9,6,3.5],[53,-97,8,7,3.6],[-50,-75,7,5,4.4]]){
            spray(g,r,...v,true);
        }
        // Small overhanging boughs bring the underside down into the
        // close shot, with an open window on the light between them.
        for(const v of [[65,-78,91,-63],[104,-91,119,-65],[-44,-59,-55,-56],
            [-22,-70,-18,-89],[-96,-79,-100,-69],[29,-91,24,-83],
            [137,-91,161,-70],[-139,-81,-143,-67]]){
            fans(g,r,...v,1,1.01,0);
        }
        for(const v of [[-156,-73,17,8,4.83],[-109,-65,23,10,4.17],[-78,-82,21,12,4.9],
            [-53,-70,16,8,4.42],[-41,-83,18,14,4.4],[-14,-91,19,12,5.25],
            [20,-92,16,10,4.3],[38,-86,14,9,5.61],[42,-78,9,7,5.8],[29,-80,9,6,5.32],[5,-91,10,7,4.76],[70,-87,17,10,3.6],
            [97,-78,24,13,4.31],[119,-72,17,11,5.5],[150,-76,16,9,4.9],
            [135,-77,14,8,5.1],[167,-67,8,6,6.3],[83,-65,12,6,4.7],[112,-61,10,6,5.86],[128,-62,9,6,4.58],
            [-64,-56,8,6,4.8],[-95,-56,8,4.6,6.1],[-32,-84,6,5,4.4],[-33,-73,10,7,5.83],[-46,-60,7,6,3.8]]){
            spray(g,r,...v,true);
        }
        // A spray of flowers growing directly on the old wood.
        stroke(g,'M9 -67 Q14 -73 13 -81 M12 -74 Q18 -74 21 -79 M15 -75 L19 -72','#321f2d',.54);
        stroke(g,'M10 -68 Q14 -74 13 -78 M15 -75 L19 -77','#bf794b',.21);
        const bud=rnd('trunk'+id);
        for(const [x,y,z] of [[14,-75,2.4],[19.1,-73,1.41],[13.2,-79,1.67],[20.7,-78,2.4],[11,-72,1.41]]){
            for(let p=0;p<10;p++){
                const v=bud()*tau,k=z*sqrt(bud());
                const dx=k*cos(v),dy=k*sin(v);
                flower(g,x+dx,y+dy*.82,.42+bud()*.83,v,5+.66*dx-.67*dy+bud()*3,.82);
            }
        }
        // Interrupted patches of light on one side of the trunk.
        for(const [x,y,z] of [[-21,-67,4.7],[-12.8,-53,1.48],[-15,-64,3.8],[-15,-62,1.9],
            [-9,-44,2.4],[-27,-64,2.2],[32,-56,2.2],[36,-59,3.1],[-19.5,-39,3.1]]){
            for(let j=0;j<21;j++){
                const a=bud()*tau,k=bud()**.59*z,u=x+k*cos(a),v=y+.71*k*sin(a);
                const w=.16+bud()**2*.84;
                dab(g,u,v,w*1.5,w*.55,bud()>.4?'#ffcd6882':'#ffa85241',-.4+bud()*.21);
            }
        }
        scumble(g,1.4,.85);
    }

    // A close crown uses approximately one texel per output pixel on
    // the tracking shot. The smaller cherry grows out of a separate fork.
    function tree(g,x,y,h,id,t,zoom) {
        const big=h>100;
        put(g,x,y,h/189);
        // A filtered view of the same crown keeps the tiny flowers stable
        // during the pullback. Both resolutions share exactly the same bounds.
        const crown=plate('cherry'+id,-238,-225,442,249,big?8.9:4.7,c=>paint(c,id));
        const hi=s(3.38,5.63,zoom*h/189);
        if(hi<1){
            plate('cherry-small'+id,-238,-225,442,249,big?2.36:1.04,c=>{
                c.imageSmoothingQuality='high';
                crown.draw(c);
            }).draw(g);
        }
        if(hi>0)alpha(g,hi,()=>crown.draw(g));
        const r=rnd(id+828);
        // A gust propagates from stem to tip instead of moving the trunk.
        for(const [x0,y0,lean,L] of [[-150,-78,-.52,20],[-123,-85,.13,19],
            [-80,-85,.49,23],[-57,-93,-.31,16],[-36,-100,.19,21],
            [-8,-102,-.64,20],[45,-99,-.26,23],[91,-97,-.45,16],[138,-100,.65,23]]){
            let x=x0,y=y0;
            for(let j=1;j<=7;j++){
                const f=j/7;
                const a=t*3.13+.037*x0-1.6*f;
                const dx=f*(lean-.31)+.17*f*f*(sin(a)+.21*sin(a*2.7));
                const u=x0+L*dx,v=y0+L*f*(.94+.062*sin(a+.7));
                stroke(g,`M${x} ${y}Q${x} ${v-1.6} ${u} ${v}`,'#402939',.44-.34*f);
                const q=(j%2?1:-1)*r()*2.8;
                stroke(g,`M${u} ${v}l${q} 2.2`,'#663038',.13);
                for(let l=0;l<3;l++)flower(g,u+q+r()*2-1,v+r()*2.4,1.23-.53*r(),r()*tau+a*.2,4.7+r()*4,.76);
                x=u;y=v;
            }
        }
        g.restore();
    }

    // Leafy fringe between the roots and the long meadow.
    function fringe(g) {
        const r=rnd(906);
        const greens=['#132e36','#173e3c','#195242','#276844','#57883d','#87a93b','#c1cc49','#f9e48e'];
        for(let j=0;j<68;j++){
            const x=737+r()*413;
            const q=s(800,862,x)*(1-s(986,1054,x));
            const y=Ridge.Y(x)+23-(28+r()*19)*q+5*exp(-((x-938)**2)/2450);
            const z=(4.5+r()*11)*q,b=.64+.59*r();
            if(z<1.6)continue;
            const p=(cos(.095*x)+sin(y*.19))*.67;
            draw(g,`M${x-z*.57} ${y}q${z*.45} ${-z*.79} ${z*1.21} 0 l${z*.45} ${z*2}h${-1.6*z}Z`,'#1b493a');
            for(let u=0;u<5;u++){
                const a=j*7+u*1.256;
                spot(g,x+.48*z*cos(a),y+b*.44*z*sin(a),.45*z,b*.38*z,'#173f38',a*.7);
            }
            for(let i=0;i<130;i++){
                const a=tau*r(),q=sqrt(r())*(1+.127*sin(a*7+j)+.08*cos(4*a+j*.9)),u=cos(a)*q,v=sin(a)*q;
                const w=x+u*z,h=y+v*z*b*.81;
                const idx=clamp(floor(1.4+u*1.1-v*3.08+1.6*r()+p+noise(w*.33,h*.29)*2),0,7);
                const k=.48+r()**2*1.61,tilt=-1.52+r()*.94+u*1.04;
                dab(g,w,h,k*1.16,k*.49,greens[idx],tilt);
                if(i%3===0)dab(g,w+.12,h-.21,k,k*.19,greens[min(7,idx+1)],tilt);
                if(v<-.28 && j%5===1 && i%4===0)flower(g,w,h,.47+r()*.47,a,5+r()*5,.71);
            }
        }
        scumble(g,1.54);
    }
    function canopy(g,t,zoom) {
        tree(g,936,Ridge.Y(936)+3,189,562,t,zoom);
        tree(g,581,Ridge.Y(581)+6,79,715,t,zoom);
    }
    function leaves(g){
        plate('hedge',697,201,497,205,6.65,fringe).draw(g);
    }
    return {canopy,leaves};
})();
