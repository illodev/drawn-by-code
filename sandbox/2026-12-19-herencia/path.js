// Kerr rain observer, E=1, Lz=Q=0. Distances in GM/c². Screen time is retimed.
globalThis.Transit=(()=>{
    const {e,s,bell}=PulseClock;
    const {sin,cos,sqrt,PI,pow,exp,max,min,cbrt}=Math;
    const spin=.84,inc=.201;
    const outer=1+sqrt(1-spin**2),inner=2-outer;
    const z1=1+cbrt(1-spin*spin)*(cbrt(1+spin)+cbrt(1-spin)), z2=sqrt(3*spin*spin+z1*z1);
    const isco=3+z2-sqrt((3-z1)*(3+z1+2*z2));
    // Integral of d(ingoing azimuth)/dr. Compactify using x=1/sqrt(r).
    function longitude(r){
        const h=1/(96*sqrt(r));
        let az=0;
        for(let i=0;i<96;i++){
            const x=h*(i+.5), p=sqrt(1+spin*spin*x**4);
            az-=2*h*spin*x/(p*(p+sqrt(2)*x));
        }
        return az;
    }
    const cut=11.48;
    function approach(t){
        return .185*pow(s(1.,7.15,t),2)+.815*pow(s(5.96,15.10,t),2.02)
                  +.885*pow(s(8.15,13.21,t),2)+.06*pow(max(0,t-11.45),5.91);
    }
    function radiusAt(t){
        const u=approach(t)/approach(cut);
        if(t<=cut)return 2/(.011+.002*s(0.,2.,t)+.987*u+(2/outer-1)*u*u);
        const d=t-cut, last=inner+.033;
        const lambda=(radiusAt(cut-.0001)-outer)/(.0001*(outer-last));
        const base=last+(outer-last)/(1+lambda*d+.103*d*d+.019*d*d*d);
        return inner+(base-inner)*(1-s(20,28,t));
    }
    // Representative prograde null ray with E_inf=1, Lz=2, Q=.5.
    // Its comoving frequency grows as the inner horizon is approached.
    // Project the bundle onto the same lens as the resolved sky.
    const rotate=(x,y,a)=>[x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)];
    function bundle(o){
        if(o[11]<19)return [0,0,0];
        const a=spin,r=o[12],s=cos(inc),c=sin(inc);
        const R=r*r+a*a,D=(r-outer)*(r-inner),A=sqrt(R*R-D*(a*s)**2);
        const B=sqrt(2*r*R),S=sqrt(r*r+(a*c)**2);
        const b=2,q=.5,V=sqrt((R-a*b)**2-D*(q+(b-a)**2));
        const g=(A*A-2*r*a*b-B*V)/(D*S*S);
        let x=-b*S/(s*A*g),y=sqrt(q-c*c*(b*b/(s*s)-a*a))/(S*g),z=(V/g-B)/A;
        [x,z]=rotate(x,z,o[16]);[x,y]=rotate(x,y,o[15]);
        [y,z]=rotate(y,z,o[14]);[x,y]=rotate(x,y,o[3]);
        const focal=1/(o[13]*max(1e-10,1-z));
        return [o[1]+x*focal,o[2]+y*focal,g];
    }
    function optics(filmTime){
        const t=min(28-1/24,filmTime),original=PulseClock.map(min(20,t));
        const r=radiusAt(t), j=e(1.7,7.88,t);
        const u=min(.56,2/r),v=sqrt(u), B=2.59807621135*u;
        const z=sqrt(max(0,1-B*B*(1-u)));
        // Reference lens size sets the field of view, independent of the ray solver.
        const zc=B*(1-v)/(1+z);
        const radius=.229+.0107*t+.106*j+.133*e(5.5,9.3,t);
        const f0=zc/radius*(1-e(6.7,9.7,t)) + (.604+.052*e(9.7,13.7,t))*e(6.7,9.7,t);
        let f=f0+(5.65-f0)*e(8.64,13.51,t)-(5.65-.595)*e(14.03,19.65,t);
        const l=1-e(2.5,8.12,t);
        const cx=original[1]*l+.064*bell(t-6.,1.43)-.069*(1-e(4.,8.,t));
        const cy=original[2]*l;
        let roll=original[3]*l+PI*e(1.97,7.88,t)-.165*sin(1.3*(t-8))*bell(t-9.76,2.4)+.158*bell(t-11.79,1.43)+.41*e(9.25,14.4,t)-.50*e(14.56,19.95,t);
        const swing=e(7.46,13.58,t), back=e(14.05,19.96,t);
        let pitch=e(2.,3.8,t)*.061*bell(t-5.,.97)+PI*swing+(.078)*back;
        let az=.23*e(6.,10.8,t)+.50*e(10.,15.,t)+.57*e(14.55,19.94,t);
        const dim=original[6]*(1-e(.45,1.58,t))+e(.45,1.58,t)*(.97-.12*bell(t-4.1,.8));
        let gain=.85-.61*e(3.23,6.23,t)+.54*e(8.65,11.72,t)-.18*e(12.,15.5,t)+.55*e(15.6,19.88,t);
        let yaw=-1.11*e(9.98,13.54,t)+1.9*e(14.,19.91,t);
        const turn=e(18.9,27.38,t),bend=e(22.8,27.94,t);
        const focus=e(24.4,27.96,t);
        yaw-=(.79+PI-.008)*turn;
        pitch-=.077*turn;
        f+=1.38*bell(t-23.04,1.3)*e(19.05,21.32,t)-.38*bend-.087*e(26.56,27.98,t);
        roll-=.91*turn-.39*focus+.21*e(26.,27.99,t);
        az-=.53*turn;
        gain*=1+.64*bell(t-22.86,1.5)*e(19.,21.44,t);
        gain*=1.-.946*focus;
        const camera=[spin,cx,cy,roll,inc,longitude(r),dim,outer,inner,t-2.15,isco,t,r,f,pitch,az,yaw,e(23.6,26.8,t),0,r-inner,gain];
        return camera.concat(bundle(camera));
    }
    const field=t=>t-28;
    return {optics,field,radiusAt,spin,outer,inner,isco,longitude,inc};
})();
