// Local homogeneous two-stream model. Based on McMaken & Hamilton,
// Phys. Rev. D 103, 084014, equations (6), (7), (42), (45) and (48).
// The boundary radiation is sampled at a common Kerr matching event.
// The camera carries its timelike momentum through the patch.
globalThis.Interior=(()=>{
    const {spin:a,inc,inner,outer}=Transit;
    const {sin,cos,sqrt,hypot,exp,log,min,max,pow}=Math;
    const {e,s,bell}=PulseClock;
    const start=26, end=33-1/24, T1=12, T2=.5;
    const entrance=Transit.optics(start),r=entrance[12];
    const st=cos(inc),ct=sin(inc);
    const R=r*r+a*a,d=sqrt((outer-r)*(r-inner)),S=sqrt(r*r+a*a*ct*ct);
    const rotate=(x,y,w)=>[x*cos(w)-y*sin(w),x*sin(w)+y*cos(w)];
    // Normalize spatial metric scale factors to unity at the match.
    // T decreases toward the future. Cut at the minimum of a_parallel.
    function state(t){
        const y=min(1,max(0,(t-start)/(end-start)));
        const z=y*(.55+y*(1.9-1.45*y));
        const T=T1-(T1-T2)*z;
        const h=exp((T-T1)/2)*pow(T/T1,-.25), b=sqrt(T/T1);
        const density=1/(h*h*b*b);
        const ux=-R/(S*d*h),uz=-a*st/(S*b);
        const p=hypot(ux,uz),gamma=hypot(1,p);
        return {T,h,b,density,p,gamma,lx:ux/p,lz:uz/p,z};
    }
    function ray(k,L=2,Q=.5){
        const X=(a*L-R)/(S*d*k.h),Y=sqrt(Q-ct*ct*(L*L/(st*st)-a*a))/(S*k.b);
        const Z=(L/st-a*st)/(S*k.b);
        const W=hypot(X,Y,Z),long=k.lx*X+k.lz*Z;
        const g=k.gamma*W-k.p*long;
        return [(-k.lz*X+k.lx*Z)/g,Y/g,(k.gamma*long-k.p*W)/g,g];
    }
    function project(o,[x,y,z,g]){
        [x,z]=rotate(x,z,o[16]);[x,y]=rotate(x,y,o[15]);
        [y,z]=rotate(y,z,o[14]);[x,y]=rotate(x,y,o[3]);
        const f=1/(o[13]*max(1e-10,1-z));
        return [o[1]+x*f,o[2]+y*f,g];
    }
    function optics(filmTime){
        if(filmTime<start)return Transit.optics(filmTime);
        const t=min(end,filmTime),dt=t-start;
        const k=state(t);
        const lens=start+dt/pow(1+pow(dt/(2-1/24),3),1/3);
        const o=Transit.optics(lens);
        o[5]=entrance[5];o[12]=r;o[19]=r-inner;
        o[11]=start+.33*(1-exp(-dt/.33));
        const drift=e(26.65,32.96,t);
        o[13]*=exp(-.79*drift-.55*e(31.3,33.,t));
        o[3]+=.46*e(26.5,31.9,t)-.37*e(30.65,32.96,t);
        o[16]-=.006*drift;
        o[20]*=pow(k.b,1.77)*exp(-.30*k.z-1.6*e(11.45,13.09,log(k.density)));
        const beam=project(o,ray(k));
        for(let i=0;i<3;i++)o[i+21]=beam[i];
        return o.concat([k.h,k.b,k.lx,k.lz,k.p,k.gamma,log(k.density),k.z]);
    }
    return {start,end,T1,T2,state,ray,project,optics,r,d,S,st,ct,R};
})();
