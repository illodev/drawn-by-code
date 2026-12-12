// Water, mist and pendant leaves. Each particle has a fixed launch time,
// velocity and lifetime. Position only depends on the frame being drawn.
const Water=(()=>{
    const {sin,cos,PI,abs,sqrt,min,max,tau,clamp,s,rnd,mix,exp,floor,put,alpha,draw,
        stroke,spot,ramp,glow,dab}=Gouache;
    // Each streamline is parameterised by age in seconds. All events move
    // with the water, so neighbouring samples of a glint have a common
    // emission time. The frame edge and the banks of cloud end the view.
    function cascade(g,x,y,w,t,id,drift,far=0) {
        const near=!far, r=rnd(id*712+151);
        const origin=11+4*r(), gravity=near?229+31*r():151+33*r();
        const extent=near?980:1120/far;
        const ageFor=d=>(sqrt(origin*origin+2*gravity*d)-origin)/gravity;
        const end=ageFor(extent), N=near?92:39;
        const phase=r()*tau,lip=w*(.16+.065*r()), speed=1.27+.28*r();
        const aperiod=near?1.07:1.75,wind=drift*(near?210:84);
        const bend=near?1:.46;
        // The fall accelerates vertically. Air drag brings it towards the
        // crosswind progressively. It retains a small initial outward push.
        put(g,x,y);
        const cx=[],cy=[],diameter=[],rough=[];
        for(let i=0;i<=N;i++) {
            const a=end*i/N, born=t-a,d=origin*a+.5*gravity*a*a;
            const air=max(0,a-(near?.65+.094*sin(phase):.18));
            const fall=air-aperiod*(1-exp(-air/aperiod));
            const wave=sin(born*2.7+phase)+.36*sin(5.3*born+phase);
            const ripple=sin(born*9.1+phase*.6)+.61*sin(born*14.2+phase);
            const u=clamp(a*.93);
            const gust=1+.096*sin(phase+1.65*t-1.48*a)+.032*sin(phase+3*t-3.1*a);
            cx.push(-wind*fall*gust - (near?(.064*d+4.3*a):.9*a)
                 +u*(wave*(1.4+.006*d)*bend+.69*ripple));
            cy.push(d);
            diameter.push(w*(.36+.64/sqrt(1+a*5.45))*(1+.04*wave+.076*ripple));
            rough.push(.18+u*(.36+(.026+.004*sin(phase))*min(d,600))*(near?1:.37));
        }
        // Follow a group of neighbouring streams as the sheet separates.
        // The streaks on the lee side travel further than the core.
        function strand(j,h,turb,color) {
            const q=new Path2D(),pr=j*15+phase,off=t*speed;
            const back=[];
            for(let i=0;i<=N;i++){
                const a=i*end/N, born=off-a*speed;
                const f=sin(5*born+pr)+.53*cos(9*born+pr*3)+.21*cos(14*born+pr*4);
                const lift=sin(3*born+pr*3)*.51+sin(7*born+1.6*pr)*.29;
                const z=diameter[i],spread=rough[i];
                const k=max(.08,.84+f*.39+.21*sin(22*born+pr)+.17*sin(37*born+pr*11));
                const mid=cx[i]+j*z+spread*(j*.92+turb*lift*.86)+f*min(w*.06,1.3)+sin(34*born+pr)*.41;
                const half=h*(h>.46?.58+.42*k:k)*(z+spread*.24);
                const drop=cy[i]+lip*(j*j*.72-.76)*exp(-a*4);
                if(!i)q.moveTo(mid-half,drop);
                else q.lineTo(mid-half,drop);
                back.push(mid+half,drop);
            }
            for(let i=N;i>=0;i--)q.lineTo(back[2*i],back[2*i+1]);
            q.closePath();draw(g,q,color);
        }
        const length=near?640:527/far;
        const wash=(a,b,c,d,e)=>ramp(g,0,0,0,length,a,[.045,b],[.174,c],[.52,d],e);
        // Shade projected onto the flank or the face of the crag.
        put(g,-w*.31,2.1);
        strand(-.33,.95,.31,ramp(g,0,0,0,near?147:102,'#0c4155a1','#133d5257','#10334600'));
        g.restore();
        // Pearly foam over translucent, blue-green sheets. The narrow
        // channels between them let the rock or flank show through.
        g.save();
        g.globalAlpha*=near?.68:.68;
        strand(0,1.04,.38,wash('#c9f8edc7','#70c1ce98','#93d8e845','#d0f0f737','#cbefff12'));
        strand(-.89,.38,.76,wash('#effff872','#b9eff772','#b2f6fd42','#d4f7ff18','#d8f6ff08'));
        strand(.34,.72,.54,wash('#fffde8ad','#d5f8f6a0','#b9effa42','#a1def329','#b2e8fb0d'));
        const lit=wash('#fffeedf2','#f1fffae5','#d5f5fb87','#dff7ff51','#f1fffd1f');
        const aqua=wash('#6eb8c2bb','#4ca2be94','#61b6d169','#96c8ec2e','#bce5fd0d');
        const silk=wash('#edf9dba4','#ffffff9d','#eeffff7d','#e9ffff5c','#d7feff38');
        const m=near?9:5;
        for(let i=0;i<m;i++) {
            const j=(i+.28+.44*r())*2/m-1;
            const h=(.38+.96*r())/m;
            strand(j,h,.46+.35*r(),i%3===0?aqua:i%3===1?lit:silk);
        }
        strand(1.05,.062,1.19,lit);
        strand(-1.32,.081,.92,silk);
        g.restore();

        // Project a drop or a short ribbon along the same curved track.
        // Linear time spacing makes its trail grow longer with speed.
        function trace(a,j,slip,wave) {
            const v=clamp(a/end)*(N-.0001),i=floor(v),k=v-i;
            const f=mix(rough[i],rough[i+1],k);
            return [mix(cx[i],cx[i+1],k)+j*mix(diameter[i],diameter[i+1],k)
                    +f*(j*.92+slip)+min(1,a*3)*wave,
                origin*a+.5*gravity*a*a+lip*(j*j*.72-.76)*exp(-a*4)];
        }
        const count=near?145:45;
        for(let i=0;i<count;i++){
            const t0=r()*end,j=(r()*2-1)*1.11;
            const duration=.028+r()**1.5*.184,scale=.95+.10*r();
            const age=(t*scale+t0)%end;
            const slip=r()*.8-.4,swirl=r()*tau;
            const half=(.18+.051*w)*(.24+r()*.97);
            const opacity=(.51+r()*.49)*(1-.73*s(.87,2.26,age));
            if(age<.02)continue;
            const c=i%8===0?'#64bad9':i%3?'#fbfff7':'#d3f8ff';
            const p=new Path2D();
            for(let k=0;k<=10;k++) {
                const f=k<=5?k/5:(10-k)/5;
                const a=max(0,age-f*duration);
                const [u,v]=trace(a,j,slip,1.28*sin(swirl+6*(t-a))+.51*sin(14*a+i));
                const dx=(k<5?1:-1)*sin(PI*f)*half*(1+.68*sin(i+28*a+2*t));
                if(!k)p.moveTo(u,v);else p.lineTo(u+dx,v);
            }
            alpha(g,opacity*s(.015,.13,age),()=>draw(g,p,c));
        }
        // Sprays shed individual droplets. Relative acceleration and drift
        // separate them from the sheet while maintaining a shared wind.
        for(let i=0;i<(near?142:26);i++){
            const j=r()>.41?-1:1,edge=j*(.59+.69*r());
            const a0=r()**1.64*(near?1.57:1.37),life=.18+.49*r();
            const q=(t/life+r())%1,a=a0+life*q;
            const [u,v]=trace(a,edge,(r()-.53)*.92,0);
            const dx=q*(4+r()**2*(near?28:18))*j-13*q*q;
            const dy=-q*(r()-.15)*24+6*q*q;
            const size=.26+r()**2*(near?1.18:1.65);
            const angle=PI*.5-.013*dx+.39*drift*s(.6,1.75,a);
            const fade=(.65+.35*r())*(1-.46*s(.98,1.66,a));
            alpha(g,sin(PI*q)*fade,()=>{
                // A short transparent tail follows the local velocity vector.
                if(size>.76){
                    const blur=(origin+a*gravity)*.009;
                    dab(g,u+dx-blur*cos(angle),v+dy-blur*sin(angle),blur*1.73,size*.55,'#eafeff73',angle);
                }
                spot(g,u+dx,v+dy,size*(1.08+min(2.4,a)*1.36),size*.76,
                    i%4?'#fffef3':'#beefff',angle);
            });
        }
        // Fine mist is produced along the whole curtain and carried downwind.
        for(let i=0;i<(near?22:5);i++){
            const a=(t*.82+r()*end)%end;
            const [u,v]=trace(a,r()*2-1,-1.2*r(),0);
            const size=(.42+r()*.78)*(w*.96+min(48,a*18));
            alpha(g,s(.12,.6,a)*(.64+.36*sin(i+t*2)),()=>{
                glow(g,u,v,size*1.77,'#dbfbff29');
            });
        }
        // Pockets of entrained air stretch into forks and then fragment.
        // Their random offsets are local to the parcel and survive the fall.
        const packs=near?11:7;
        for(let i=0;i<packs;i++){
            const pr=rnd('white/'+id+'/'+i);
            const age=(t+pr()*.16+i*end/packs)%end;
            const size=.41+pr()*.82,j=(pr()-.57)*1.76;
            const blend=s(.24,.62,age)*(1-.84*s(1.47,2.44,age));
            if(blend<.002)continue;
            const change=(.64+.35*sin(t*3+i*8.14-2.7*age))*size;
            const spread=min(1.62,age)*(.39+.61*change);
            const [m,n]=trace(age,j,-.15,0);
            alpha(g,blend*change*.86,()=>{
                glow(g,m,n,(9+w*.73)*size,'#e6faff9f');
            });
            for(let k=0;k<(near?54:15);k++){
                const v=pr()-.5;
                const slip=(pr()-.5)*spread,foamy=k<16;
                const a=max(0,age+v*(foamy?.168:.223));
                const dx=(pr()+pr()-1)*spread*(foamy?12:44);
                const [u0,v0]=trace(a,j+.58*v+.33*slip,slip,dx);
                const R=(.24+pr()**2*(foamy?1.59:1.19))*size;
                const angle=1.6+.36*drift*s(.56,1.6,a)+pr()*.81-.45;
                alpha(g,blend*(.5+.51*change)*(.93-.55*abs(v)),()=>{
                    if(foamy)dab(g,u0,v0,R*(1.4+age*2.43),R*.94,k%5?'#fffff6':'#b2ebfa',angle);
                    else spot(g,u0,v0,R*1.43,R*.88,k%3?'#fffef2':'#cdffff',angle);
                });
            }
        }
        crest(g,t,w,lip,phase,id,near);
        g.restore();
    }

    function crest(g,t,w,h,phase,id,near) {
        const r=rnd(id+1642);
        // Convex leading lip. The side streams roll over at different depths.
        const cap=new Path2D();
        cap.moveTo(-1.11*w,1);
        cap.bezierCurveTo(-.93*w,-h*1.45,.8*w,-h*1.92,w*1.08,.61);
        cap.quadraticCurveTo(w*.92,h*.92,w*.79,w*.72);
        cap.lineTo(-.91*w,w*.62);
        cap.closePath();
        draw(g,cap,ramp(g,0,-h*1.3,0,.65*w,'#3b8c92','#caf5da','#fffcea94','#f9fffa00'));
        for(let i=0;i<(near?35:13);i++){
            const j=r()*1.97-.985,k=r()*.18+.022;
            const x=j*w,b=h*(j*j-.87)+.28*sin(t*4.76+i*2+phase);
            const L=(.43+r()*.93)*w;
            const path=new Path2D();
            path.moveTo(x-.69*k*w,b+.24*h);
            path.quadraticCurveTo(x+.51*k*w,b-h*.59,x+k*w,b+L*.38);
            path.lineTo(x+.47*k*w,b+L);
            path.quadraticCurveTo(x+.24*k*w,b+.62*h,x-.69*k*w,b+.24*h);
            draw(g,path,ramp(g,x,b,x,b+L,i%4?'#fffeea':'#8dcccbba',i%4?'#e4fffe92':'#64c8dc6c','#c9fbff00'));
        }
        if(!near)return;
        // Rocks, moss and leaves overlap the waterline on both sides.
        for(const j of [-1,1]) {
            for(let i=0;i<11;i++){
                const a=r()*tau,xx=(1.03+.25*r())*j*w;
                const yy=-h*.72+sin(a)*w*.19+(i>5?1.85:0);
                const k=(.029+.11*r())*w;
                dab(g,xx,yy,k*2.16,k,'#18483b',a);
                dab(g,xx+.17*k,yy-k*.64,k*1.87,k*.59,i%3?'#689939':'#bfbe54',a);
            }
            for(let i=0;i<12;i++){
                const age=(t*(1.3+r()*1.7)+r())%1,dd=r()*w*.36;
                const xx=j*(w*(.76+r()*.28)+age*dd);
                const yy=r()*1.5+dd*.5-5*dd*age*(1-age)+10*age*age;
                alpha(g,.84*sin(age*PI),()=>spot(g,xx,yy,.13+.44*r(),.36+.46*r(),'#fffee9'));
            }
        }
    }

    function fern(g,x,y,h,t,id,k=1){
        const r=rnd(id+10);
        put(g,x,y,k);
        let a=0,b=0;
        for(let i=1;i<=13;i++) {
            const v=i/13,q=v*v,lean=sin(t*3-3*v+id)+.53*cos(6*t-v*4+x);
            const A=-h*(.27*q+.068*q*lean)-4*sin(v*6+id)*v,B=h*v-2*q*lean;
            stroke(g,`M${a} ${b} L${A} ${B}`,'#264938',1.22);
            const w=(2.6+r()*3.6)*(1-.55*v),j=i%2?1:-1;
            const angle=1.48-j*.8+.17*lean;
            const c=r()>.5?'#5c8b33':'#316639';
            spot(g,A+j*w*.58,B,w*1.33,w*.61,c,angle);
            dab(g,A+j*w*.78,B-w*.32,w*.97,w*.31,'#afc251',angle);
            a=A;b=B;
        }
        g.restore();
    }
    return {cascade,fern};
})();
