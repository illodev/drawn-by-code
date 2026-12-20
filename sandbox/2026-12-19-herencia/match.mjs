// Match the Kerr rain observer to the local two-stream patch and
// check the inverse lens map at all 168 frames before the filaments.
import './clock.js';
import './path.js';
import './inflation.js';
import assert from 'node:assert/strict';
const {r,d,S,R,ct,st,start,end,T1,T2,state,optics,ray}=Interior;
const a=Transit.spin,{max,hypot,sin,cos,sqrt,exp,abs,PI}=Math;
const A=sqrt(R**2+(d*a*st)**2),B=sqrt(2*r*R);
const err=(x,y)=>max(...x.map((v,i)=>abs(v-y[i])));
function recover(k,[x,y,z,g]){
    const u=z<-.5?k.gamma*(x*x+y*y)/(1-z)-1/(k.p+k.gamma):k.p+k.gamma*z;
    const kx=k.h*(u*k.lx-x*k.lz)*g,ky=k.b*y*g,kz=k.b*(u*k.lz+x*k.lx)*g;
    const E=(a*st*kz-d*kx)/S,L=st*(R*kz-a*st*d*kx)/S;
    const Q=(S*ky)**2+ct**2*(L**2/st**2-a*a*E*E);
    return [E,L,Q,S*d*hypot(kx,ky,kz)];
}
assert(Transit.inner<r && r<Transit.outer);
const k0=state(start);
assert.equal(k0.T,T1);
assert.equal(k0.density,1);
assert(abs(state(end).T-T2)<1e-12);
assert(err(Transit.optics(start),optics(start))<1e-8);
let seam=0;
for(let i=0;i<1024;i++){
    const z=(2*i+1)/1024-1,theta=i*PI*(3-sqrt(5));
    const x=cos(theta)*sqrt(1-z*z),y=sin(theta)*sqrt(1-z*z);
    const L=-x*st*A/S,E=1+z*B/A+2*r*a*L/(A*A);
    const Q=(y*S)**2+ct**2*(L**2/st**2-a*a*E*E);
    seam=max(seam,err([E,L,Q,B+z*A],recover(k0,[x,y,z,1])));
}
assert(seam<1e-10);
let previous=0,lastT=Infinity,worst=0,frames=0;
for(let i=24*start;i<=Math.round(end*24);i++){
    const t=i/24,k=state(t);
    assert(optics(t).every(Number.isFinite));
    assert(k.T<lastT && k.density>previous);
    assert(abs(k.density/(exp(T1-k.T)*sqrt(T1/k.T))-1)<1e-12);
    assert(abs(k.gamma**2-k.p**2-1)<1e-8);
    for(const L of [1.5,2,2.4])for(const Q of [.5,1.2]){
        const v=ray(k,L,Q);
        assert(v[3]>0 && abs(hypot(...v.slice(0,3))-1)<1e-12);
        worst=max(worst,err([1,L,Q],recover(k,v)));
    }
    frames++;previous=k.density;lastT=k.T;
}
assert(worst<1e-6);
assert.equal(frames,168);
console.log({matchingRadius:r,frames,seam,worst,relativeDensity:previous});
