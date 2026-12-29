// Mail schooner, drawn in deck coordinates. The seams, reef bands,
// stitches, insignia and points of attachment share the cut of the sail.
const Rig=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const ink='#382132',line='#62342a',gold='#ffd07e',sun='#fff1a7',deep='#25304a';
    const {metal}=Postern;
    const pole=[64,-777];
    function cord(g,a,b,sag=0,w=1.5){
        const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2+sag;
        L(g,`M${a}Q${x} ${y} ${b}`,ink,w+.34);
        if(w>=1.64)L(g,`M${a}Q${x+.8} ${y-.84} ${b}`,'#e9914f',w*.41);
    }
    function spar(g,x,y,x1,y1,w){
        const d=Math.hypot(x1-x,y1-y),r=rnd(188+Math.round(w));
        put(g,x,y,1,Math.atan2(y1-y,x1-x));
        D(g,`M0 ${-w*.53}L${d} ${-w*.38}v${w*.76}L0 ${w*.53}Z`,
            R(g,0,-w*.48,0,w*.51,'#ffc471','#dc793a','#83402f','#62302a','#341d31'),ink,1.9);
        for(let i=0;i<d*w/91;i++){
            const a=r()*(d-31);
            dab(g,14+a,w*(r()-.5)*.8,1+12*r(),.53,i%2?'#3e112b4d':'#ffce7460',.016);
        }
        L(g,`M0 ${-w*.48}L${d} ${-w*.36}`,gold,.84);
        for(let i=0;i<d-14;i+=74+w){
            const h=w*(.535-.14*i/d);
            B(g,i,-h,5.7,2*h,ink);B(g,i+1,-h+1,3,h*.75,'#bd7941');
            B(g,i+6.6,-h,1.4,2*h,'#fcaf51');
        }
        g.restore();
    }
    function bead(g,x,y,r){
        E(g,x,y,r,r,ink);
        E(g,x,y,r*.93,r*.94,R(g,x-4,y-r,x+4,y+r,'#ca6741',sun,'#ec9036','#581e27','#bf6941'));
        E(g,x+r*.23,y-r*.41,.35*r,.17*r,'#fffcd1',.37);
    }
    function tail(t,u){
        return -204*u+10*u*sin(t*7-u*9);
    }
    function ripple(t,u,v){
        const f=sin(9*u-7.3*t),a=2*u+sin(5*u)*.27;
        return [tail(t,u)+v*u*3.1*cos(10*u-9*t),
            v*(42-18*u)+a*(11*f+4*sin(15*u-11*t+v))+13*u*u+v*u*5*f];
    }
    function flag(g,t,x,y,k=1){
        put(g,x,y,k);
        const point=(u,v)=>ripple(t,u,v);
        const thread=(a,b,h)=>{
            const q=[];
            for(let j=0;j<=41;j++){
                const v=mix(a,b,j/41);
                q.push(point(v,typeof h==='function'?h(v):h));
            }
            return q.join('L');
        };
        const shell='M'+thread(0,1,0)+'L'+point(.78,.5)+'L'+thread(1,0,1)+'Z';
        g.save();g.clip(D(g,shell,R(g,0,0,-185,17,'#941b26','#ff3e1b','#cf2126','#ff5e1b'),ink,1.14));
        for(let i=0;i<180;i++){
            const u=i/180;
            D(g,'M'+[point(u,0),point(u+.00558,0),point(u+.00558,1),point(u,1)].join('L')+'Z',
                `rgba(83,18,53,${.37*(.5+.5*cos(u*9-t*7.3))})`);
        }
        L(g,'M'+thread(0,1,.075)+'M'+thread(0,1,.906),gold,1.22);
        L(g,'M'+thread(.06,.61,.173),'#ffb35481',.59);
        for(let i=1;i<=27;i++)L(g,'M'+point(i*.036,.82)+'L'+point(i*.036+.014,.82),'#67303495',.64);
        const r=rnd('signal silk');
        for(let i=0;i<1498;i++){
            const [px,py]=point(r(),r());
            dab(g,px,py,.21+r()**3*3,.1+r()*.29,i%2?'#ffb06647':'#66133633',-.15);
        }
        const [cx,cy]=point(.178,.46);
        put(g,cx,cy,.94,-.34*cos(1.7-t*7.3));
        D(g,'M-19 -5Q-6 -6 0 2Q7 -7 20 -6Q9 -3 0 11Q-8 -2 -19 -5',sun);
        g.restore();g.restore();
        g.restore();
    }
    function truck(g,t){
        put(g,...pole);
        const brass=metal(g,-11,-13,23,9);
        B(g,-10,2,20,86,ink);B(g,-8,3,16,81,brass);
        for(let i=0;i<3;i++){
            const y=[11,54,76][i];
            B(g,-12,y,24,7,ink);B(g,-11,y+1,22,4,brass);
            E(g,2,y+2,1.79,1.48,sun);
        }
        bead(g,0,0,14);
        L(g,'M-11 -7Q-8 -13 3 -12',sun,1.1);
        L(g,'M-13 3Q0 6 13 3',ink,.93);
        for(const y of [16,54]){
            E(g,-12,y,5,4,ink);E(g,-12,y-1,4,2.4,gold);
            L(g,`M-9 ${y}l-9 4m7 -3l-6 -4`,ink,.91);
        }
        flag(g,t,-11,15,1);
        g.restore();
    }
    function mast(g){
        spar(g,64,-53,64,-756,23);
        spar(g,76,-627,-302,-519,10.7);
        spar(g,82,-126,-331,-141,14);
        // Halyard blocks, cheeks, lashings and spreaders.
        for(const [x,y,k] of [[64,-665,1],[63,-597,.79],[-292,-521,.63],[64,-136,.89],[64,-324,.73]]){
            put(g,x,y,k);
            B(g,-12,-6,25,11,ink);B(g,-11,-4,23,7,metal(g,-10,0,24,0));
            for(let j=-1;j<3;j++)L(g,`M-13 ${7+j*2}l26 2`,j%2?'#532337':'#cf8248',1.61);
            E(g,-13,15,6.8,8,ink);bead(g,-13,15,5.5);g.restore();
        }
    }
    function standing(g,t){
        plate('spruce and copper',-342,-792,462,803,2.4,mast).draw(g);
        cord(g,[62,-739],[-297,-521],11,2.5);
        cord(g,[64,-710],[-186,-561],3,1.51);
        cord(g,[64,-747],[610,-210],21,2.43);
        cord(g,[54,-729],[-424,-155],49,1.75);
        cord(g,[62,-641],[446,-92],24,1.22);
        cord(g,[76,-717],[288,-99],27,1.9);
        cord(g,[53,-749],[35,-87],9,1.41);
        truck(g,t);
    }
    function fullness(t){return s(.39,1.73,t)+.117*s(1.18,1.69,t)*(1-s(1.69,2.41,t))}
    // The top edge and the boom do not slide. The pressure wave travels
    // up the cloth and diminishes at each sewn corner.
    function sheet(t,u,v){
        const wave=fullness(t-.15*(1-v)),a=sin(PI*v),b=sin(PI*u);
        const wrinkle=(1-wave*.88)*sin(v*11-t*7.7+u*3.2);
        const x=mix(-289-22*v,52,u)+a*((1-u)*(19-51*wave+wrinkle*11)+
            b*(7+35*wave+5*cos(6*u-3.1*t)+wrinkle*9));
        const y=mix(-515-100*u,-149+14*u,v)+b*(-26+wave*38+5*sin(2.84*t+u*4.2))*v+
            a*b*(30-43*wave+7*sin(5.2*u-t*4.2)+wrinkle*6);
        return [x,y];
    }
    function device(g,xy){
        // Draw the embroidery on the linen. Even the outer ring and the
        // small gold knots follow the same pressure wave as the seams.
        const point=(x,y)=>xy(.508+x/393,.501+y/442);
        const ring=(r,col)=>{
            const a=Array.from({length:110},(_,i)=>point(r*cos(i*tau/110),r*sin(i*tau/110)));
            D(g,'M'+a.join('L')+'Z',col);
        };
        const [x,y]=point(0,0);
        ring(93,'#c64728');ring(88,'#f9d77c');ring(85,'#a32a25');
        ring(81,R(g,x,y-86,x,y+81,'#b82e20','#e54b24','#f28332'));
        for(let j=0;j<90;j++){
            const a=tau*j/90;
            dab(g,...point(77*cos(a),77*sin(a)),1.25,1.31,'#ffb650',a);
            dab(g,...point(91*cos(a),91*sin(a)),1.36,.62,'#8e2922',a+PI/2);
        }
        const bird=[[[-69,-20],[-23,-26],[0,3]],[[0,3],[25,-32],[70,-29]],
            [[70,-29],[26,-7],[-1,46]],[[-1,46],[-30,0],[-69,-20]]];
        const outline=bird.flatMap(([p,q,r])=>Array.from({length:16},(_,i)=>{
            const a=i/16,b=1-a;
            return point(...p.map((m,j)=>m*b*b+q[j]*2*a*b+r[j]*a*a));
        }));
        D(g,'M'+outline.join('L')+'Z',R(g,x,y-33,x,y+41,'#ffe899','#ffe286','#f3ac42'),line,1.2);
        L(g,`M${point(-61,-18)}Q${point(-22,-15)} ${point(0,8)}Q${point(18,-18)} ${point(56,-24)}`,sun,2.1);
        D(g,`M${point(-34,-8)}Q${point(-12,5)} ${point(0,23)}Q${point(12,1)} ${point(36,-13)}Q${point(12,8)} ${point(0,43)}Z`,'#e69731');
    }
    function canvas(g,t,close){
        const xy=(u,v)=>sheet(t,u,v);
        const seam=(u0,v0,u1,v1,n=19)=>Array.from({length:n+1},(_,i)=>
            xy(mix(u0,u1,i/n),mix(v0,v1,i/n)));
        const ring=(a,b,d,f)=>'M'+[...seam(a,b,d,b),...seam(d,b,d,f),...seam(d,f,a,f),...seam(a,f,a,b)].join('L')+'Z';
        const border=ring(0,0,1,1);
        const w=fullness(t);
        const light=xy(.64-.31*w,.51)[0];
        g.save();g.clip(D(g,border,R(g,-359,0,61,0,'#803744','#e17f4b','#ffdf94','#fff3c0','#ffc065','#9c5847'),line,2.31));
        B(g,-400,-641,500,700,R(g,light-141,-514,light+86,-196,'#71345163','#f28f5066','#fff7ad57','#fffbc942','#893c4ea3'));
        for(let i=0;i<10;i++){
            const a=i/10,b=a+.1;
            const x1=xy(a,.5)[0],x2=xy(b,.5)[0];
            D(g,ring(a,0,b,1),R(g,x1,-422,x2,-422,'#69344326','#eaaa5780','#fffde927','#ea854315'));
        }
        device(g,xy);
        for(let j=0;j<11;j++){
            const a=j/10;
            L(g,'M'+seam(a,0,a,1).join('L'),'#88373373',1.13);
            L(g,'M'+seam(a+.004,0,a+.004,1).join('L'),'#fffdd69d',1.12);
            if(close){
                g.setLineDash([1.62,2]);L(g,'M'+seam(a+.008,0,a+.008,1).join('L'),'#9f4b3b99',.54);g.setLineDash([]);
            }
        }
        for(const b of [.154,.801,.829]){
            const a='M'+seam(0,b,1,b).join('L');
            L(g,a,'#fff6b977',3.3);L(g,a,'#994a3277',.84);
        }
        for(let j=0;j<10;j++){
            const [a,b]=xy(.056+j*.1,.824);
            E(g,a,b,1.86,1.86,line);
            const d=7*sin(t*8+j*.8)+3;
            L(g,`M${a} ${b}q${d} 9 ${d*.51-1} 19m${-d*.51+1} -19q-4 8 ${d-2} 15`,line,.91);
        }
        for(let i=0;i<26;i++){
            const a=i/26,b=a+.027;
            D(g,ring(.013,a,.04,b),i%2?'#b3362b':'#254063');
            D(g,ring(a,.946,b,.975),i%2?'#a93128':'#344366');
        }
        // Pull the folds into the lashings on the four corners.
        for(const side of [0,1])for(const end of [0,1]){
            const dx=1-2*side,dy=1-2*end;
            for(let i=0;i<10;i++){
                const a=xy(side,end),b=xy(side+dx*(.037+i*.025),end+dy*(.44-.031*i));
                const c=xy(side+dx*(.04+i*.028),end+dy*(.41-.031*i));
                D(g,`M${a}L${b}L${c}Z`,i%2?'#7833453b':'#fffde64e');
            }
        }
        if(close){
            const dice=rnd('flax');
            for(let i=0;i<7200;i++){
                const u=dice(),v=dice();
                const [a,b]=xy(u,v);
                dab(g,a,b,.17+2.56*dice()**4,.19+.39*dice(),i%3?'#8f372025':'#fff3c755',-.18+.21*v);
            }
        }
        B(g,-398,-665,500,607,R(g,0,-592,0,-147,'#69283f46','#ed8c2506','#fff5a824','#73354154'));
        g.restore();
        L(g,border,line,1.39);L(g,ring(.005,.004,.994,.995),gold,1.19);
        for(let j=0;j<=12;j++){
            const [a,b]=xy(j/12,0);
            L(g,`M${a} ${b+3}l-3 -18m7 16l-3 -17`,ink,1.58);
            const [x,y]=xy(j/12,1);
            if(j===0||j===12)cord(g,[x,y],[x,y+13],0,2.7);
            else if(j%2===0)cord(g,[x,y],[x-11,-135+j*.98],1,1.36);
        }
        for(let j=0;j<17;j++){
            const [x,y]=xy(1,j/16);
            L(g,`M${x-2} ${y}l22 4`,ink,1.89);
            L(g,`M${x} ${y-1}l20 4`,gold,.61);
        }
    }
    // Each fan of seams converges on a different corner of the rig.
    function triangle(g,t,a,b,c,push,tint){
        const [ax,ay]=a,[bx,by]=b,[cx,cy]=c;
        const w=push*(.92+.19*sin(3*t+ax)+.074*sin(5.11*t));
        function ray(u,v){
            const m=sin(PI*v);
            return [mix(ax,mix(bx,cx,u),v)+m*w*(.41+u*.88)+w*.122*v*sin(PI*u),
                mix(ay,mix(by,cy,u),v)+m*w*(.14-.35*u)+w*.31*v*sin(PI*u)];
        }
        const path=(fun,n=16)=>Array.from({length:n+1},(_,i)=>fun(i/n)).join('L');
        const panel=(i,j)=>'M'+path(v=>ray(i,v))+'L'+path(u=>ray(mix(i,j,u),1))+'L'+path(v=>ray(j,1-v))+'Z';
        const shape=panel(0,1);
        g.save();g.clip(D(g,shape,tint?R(g,bx,by,cx,cy,'#88354a','#f56235','#ffab54','#bc3132'):
            R(g,bx,by,cx,cy,'#ad5241','#ef9f51','#ffdb84','#fff9bd','#fff6c1','#ec9851'),ink,2.4));
        for(let i=0;i<8;i++){
            D(g,panel(i/8,(i+1)/8),i%2?'#8138411f':'#faf7910c');
            L(g,'M'+path(v=>ray(i/8,v)),'#7033379a',1.25);
            L(g,'M'+path(v=>ray(i/8+.009,v)),'#fff29195',1.24);
        }
        const r=rnd('tarred seams');
        for(let i=0;i<1154;i++){
            const [x,y]=ray(r(),r()**.5);
            dab(g,x,y,.36+r()**3*4,.28+r()*.46,i%2?'#ffdea339':'#7f293b2f',-.41);
        }
        for(const v of [.921,.949,.978])
            L(g,'M'+path(u=>ray(u,v)),v===.949?(tint?gold:'#c04a31'):line,v===.949?4.8:.94);
        for(let j=0;j<16;j++){
            const l=j/16;
            L(g,'M'+path(u=>ray(l+.033*u,.88),3),tint?gold:'#90402cbe',2);
        }
        g.restore();L(g,shape,line,1.31);
    }
    function sails(g,t,close=false){
        standing(g,t);
        triangle(g,t,[56,-728],[-244,-555],[55,-634],13,0);
        triangle(g,t,[83,-671],[144,-141],[536,-208],53,0);
        cord(g,[65,-696],[537,-207],12);
        cord(g,[64,-706],[83,-671],0,2);
        cord(g,[144,-141],[161,-76],0,2.3);
        cord(g,[536,-208],[562,-189],0,1.9);
        cord(g,[65,-727],[597,-212],8,1.85);
        triangle(g,t,[132,-660],[534,-228],[599,-213],18,1);
        cord(g,[132,-660],[132,-674],0,1.84);
        cord(g,[534,-228],[531,-177],-1,2.1);
        spar(g,-316,-111,-316,-509,14);
        cord(g,[-316,-508],[-492,-145],13,2);
        triangle(g,t,[-329,-471],[-487,-172],[-325,-168],-21,1);
        flag(g,t+.32,-321,-505,.65);bead(g,-316,-510,9);
        cord(g,[-316,-496],[51,-709],19);
        cord(g,[-321,-488],[-142,-112],37,1.7);
        canvas(g,t,close);
        cord(g,[-296,-520],[-421,-144],15+3*sin(t*4.3),2.33);
        cord(g,[-319,-135],[-391,-137],27+3*cos(t*4.6),2.5);
        cord(g,[65,-590],[115,-71],9+3*sin(3.86*t),2);
        cord(g,[72,-598],[190,-75],12+4*sin(4.93*t),1.53);
    }
    return {sails,standing,canvas,cord,bead,spar,truck,flag,sheet,fullness,ripple,pole};

})();
