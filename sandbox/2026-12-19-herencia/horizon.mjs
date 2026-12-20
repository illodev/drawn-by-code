// Reference Kerr trajectory. See match.mjs for the two-stream segment.
// Independent checks of proper time, imaging of the representative ray
// and the near-horizon logarithm. Uses double precision, G=M=c=1.
import './clock.js';
import './path.js';
import assert from 'node:assert/strict';
const {spin:a,inc,inner,outer,optics,radiusAt}=Transit;
const {sin,cos,sqrt,hypot,abs,max,log}=Math;
const c=sin(inc),s=cos(inc);
function properTime(hi,lo,n=32768){
    let h=(hi-lo)/n,t=0;
    for(let i=0;i<n;++i){
        const r=lo+h*(i+.5);
        t+=h*(r*r+(a*c)**2)/sqrt(2*r*(r*r+a*a));
    }
    return t;
}
const total=properTime(outer,inner);
const tail=properTime(radiusAt(20),inner);
const end=properTime(radiusAt(28-1/24),inner);
assert(abs(properTime(outer,inner,2*32768)-total)<1.e-9);
assert(abs(tail/total-.03350561057)<1.e-9);
console.log('Elapsed times in GM/c³',{total,tail,end,tailFraction:tail/total});
const rot=(x,y,w)=>[x*cos(w)+y*sin(w),y*cos(w)-x*sin(w)];
let residual=0,oldAngle=Infinity;
for(let frame=480;frame<672;++frame){
    const t=frame/24,o=optics(t),r=o[12],freq=o[23];
    const R=r*r+a*a,D=R-2*r,A=sqrt(R*R-D*(a*s)**2);
    const B=sqrt(2*r*R),S=sqrt(r*r+(a*c)**2);
    // Invert the projected camera position through the actual lens and
    // all camera rotations. Recover photon energy, Lz and Carter constant.
    let [x,y]=rot(o[13]*(o[21]-o[1]),o[13]*(o[22]-o[2]),o[3]);
    const d=1+x*x+y*y;
    let z=1-2/d;x*=2/d;y*=2/d;
    [y,z]=rot(y,z,o[14]);[x,y]=rot(x,y,o[15]);[x,z]=rot(x,z,o[16]);
    const ell=-freq*x*s*A/S;
    const E=freq*(1+z*B/A)+2*r*a*ell/(A*A);
    const Q=(freq*y*S)**2+c*c*(ell*ell/(s*s)-(a*E)**2);
    assert(z<0 && hypot(x,y)<oldAngle);
    oldAngle=hypot(x,y);
    residual=max(residual,abs(ell-2),abs(E-1),abs(Q-.5));
    // Switch the pole to the analytic term only when P < 0.
    const P=R-2*a,K=.5+(2-a)**2,V=sqrt(P*P-D*K);
    assert(P<0);
    const ordinary=(V-P)/D;
    const split=-K/(P-V)+2*V/D;
    assert(abs((ordinary-split)/ordinary)<1.e-12);
    // Check integral of 2a/Delta on a short step near the pole.
    const delta=r-inner,h=.5*delta;
    const F=(x)=>2*a/(outer-inner)*log(abs((x-outer)/(x-inner)));
    const analytic=F(r+h)-F(r);
    let num=0;
    for(let j=0;j<1024;++j){
        const z=r+(j+.5)*h/1024;
        num+=2*a*h/1024/((z-outer)*(z-inner));
    }
    assert(abs(num-analytic)<1e-7);
}
assert(residual<2.e-8);
console.log('Recovered E=1, Lz=2, Q=0.5. Maximum absolute error',residual);
console.log('Last offset from local inward direction in radians',Math.asin(oldAngle));
