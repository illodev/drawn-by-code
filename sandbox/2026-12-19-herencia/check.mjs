// Reference Kerr trajectory. See match.mjs for the two-stream segment.
// Double precision cross-checks of the optical equations used in infall.js.
import './clock.js';
import './path.js';
import assert from 'node:assert/strict';
const {sin,cos,sqrt,abs,hypot,max,PI}=Math;
const {radiusAt,spin:a,inc,outer}=Transit;
const s=cos(inc),c=sin(inc);
let samples=0,rays=0,worst=0,nullError=0;
function audit(r,x,y,z){
    const R=r*r+a*a,D=R-2*r,A=R*R-a*a*D*s*s,B=sqrt(2*r*R),S=sqrt(r*r+a*a*c*c);
    let L=-x*s*sqrt(A)/S,E=1+z*B/sqrt(A)+2*r*a*L/A;
    let pt=-y*S,Q=pt*pt+c*c*(L*L/(s*s)-a*a*E*E),K=Q+(L-a*E)**2;
    const P=E*R-a*L,V=B+z*sqrt(A);
    const err=abs(V*V-P*P+D*K)/(R*R);
    nullError=max(err,nullError);
    assert(err<1e-12 && K>=-1e-12);
    if(E<=0 || (r<=outer && 2*outer*E<=a*L))return;
    const norm=sqrt(max(E*E,Q+L*L,K,.0001));
    L/=norm;E/=norm;pt/=norm;Q/=norm**2;K/=norm**2;
    const H=a*a*E-a*L,C=(a*E)**2-Q-L*L;
    let state=[s,0,c,1/r,c*pt,-L/s,-s*pt,-V/(r*r*norm)];
    function flow([X,Y,Z,u,dx,dy,dz,v]){
        const b=Q+L*L+2*(a*E*Z)**2;
        return [dx,dy,dz,v,-b*X,-b*Y,((a*E)**2-b)*Z,u*(C+u*(3*K-2*u*a*a*Q))];
    }
    rays++;
    for(let i=0;i<206;i++){
        const [X,Y,Z,u,dx,dy,dz,v]=state;
        const expected=(E+H*u*u)**2-(1-2*u+a*a*u*u)*u*u*K;
        const polar=Q+C*Z*Z-(a*E*Z*Z)**2;
        const residual=max(abs(hypot(X,Y,Z)-1),abs(X*dy-Y*dx+L),abs(v*v-expected)/(1+abs(expected)),abs(dz*dz-polar));
        worst=max(worst,residual);
        samples++;
        let h=.066/max(1,u*1.41);
        const gap=1/u-Transit.inner;
        if(u>1.75 && gap<.018 && abs(E+H*u*u)<.14)
            h=Math.min(h,.24*sqrt(max(gap,1e-7)));
        const step=(k,n)=>state.map((val,j)=>val+n*h*k[j]);
        const k1=flow(state),k2=flow(step(k1,.5)),k3=flow(step(k2,.5)),k4=flow(step(k3,1));
        state=state.map((v,j)=>v+h*(k1[j]+2*k2[j]+2*k3[j]+k4[j])/6);
        if(state[3]<=0 || (state[3]>=1/outer && state[7]>0))break;
    }
}
// Fibonacci sphere in the observer tetrad at 16 stages of the plunge.
for(const t of [0,4,8,10,11,11.4799,11.48,11.4801,12,15,20,23,25,26.5,27.75,28-1/24]){
    const r=radiusAt(t);
    for(let i=0;i<512;i++){
        const z=2*(i+.5)/512-1,rho=sqrt(1-z*z),p=i*PI*(3-sqrt(5));
        audit(r,rho*cos(p),rho*sin(p),z);
    }
}
console.log({rays,samples,maxRelativeNullError:nullError,maxIntegrationResidual:worst});
assert(worst<.0002);
