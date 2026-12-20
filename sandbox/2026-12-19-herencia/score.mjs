// Del otro lado. An exchange in stereo, with one clock driving the two media.
// Run with node score.mjs. No samples, external effects or dependencies.
import './clock.js';
import './path.js';
import './inflation.js';
import './legacy.js';
import {writeFileSync} from 'node:fs';
const {sin,cos,PI,exp,sqrt,min,max,tanh,abs,pow}=Math;
const {e,s,bell,map,beats}=globalThis.PulseClock;
const sr=48000,dt=1/sr,span=Legacy.duration,N=span*sr,w=2*PI;
const hz=midi=>440*2**((midi-69)/12);
const L=new Float64Array(N),R=new Float64Array(N);
const auxL=new Float64Array(N),auxR=new Float64Array(N);
let state=29826;
function noise(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/2147483648-1}
// Cache emission weights at the control rate, then interpolate them sample by sample.
const control=Array.from({length:span*200+2},(_,i)=>i/200<44?map(i/200<20?i/200:i/200<33?20:i/200<41?i/200-13:i/200-41):Legacy.frame(i/200-Legacy.start));
const energy=new Float32Array(N);
for(let i=0;i<N;i++){
    const u=i/240,j=Math.floor(u),f=u-j;
    function weight(a){
        const inShadow=a[5] ? 1-a[6] : a[6];
        return inShadow*(1-a[14])+a[23]*a[14];
    }
    energy[i]=weight(control[j])*(1-f)+weight(control[j+1])*f;
}
let offsetSeconds=0;
function voice(a,d,pan,gain,wet,source){
    const j0=Math.round((a+offsetSeconds)*sr),n=Math.round(d*sr);
    for(let i=0;i<n&&i+j0<N;i++){
        const j=j0+i,t=i*dt;
        const val=source(t,j<0?1:energy[j])*gain*s(0,.005,t)*s(d,d-.041,t);
        if(j<0)continue;
        const k=typeof pan==='number'?pan:pan(t);
        const left=val*sqrt((1-k)*.5),right=val*sqrt((1+k)*.5);
        L[j]+=left;R[j]+=right;
        auxL[j]+=left*wet;auxR[j]+=right*wet;
    }
}
// The two voices trade bow pressure. Their upper partials diverge on a swell.
function bow(a,d,note,side,vol,pan,attack,release,detune=0){
    let phi=7*noise(),f=hz(note+detune),grit=0,air=0;
    const slow=.73+.21*noise(),p=phi;
    voice(a,d,t=>pan+.117*sin(.48*t+p),vol,.75,(t,energy)=>{
        const share=side>0?energy:side<0?1-energy:.63;
        const wind=s(0,attack,t)*s(d,d-release,t);
        grit+=.013*(noise()-grit);air+=.0013*(grit-air);
        const strain=.00063*sin(4.52*t+p)+.00082*sin(1.37*t+.4*p)+.003*air;
        phi+=w*dt*f*(1+strain);
        const breath=.82+.17*cos(slow*t+p)+.07*grit;
        const f0=sin(phi)+.23*sin(2*phi+.48)+.115*sin(3*phi+.3*sin(t));
        const overtone=.17*sin(4*phi+.41*sin(1.3*t))+.09*sin(5*phi+.29*sin(t+p))+
                       .04*sin(8*phi+.3*grit);
        return (f0+overtone*share+.04*grit)*wind*(.28+share*.82)*breath;
    });
}
function cluster(a,d,notes,level,attack,release){
    const pos=[0,-.16,.22,-.51,.59,-.76,.75,-.38];
    notes.forEach((note,i)=>{
        const vol=level*pow(.78,i);
        const side=i===0?0:(i%2===0?-1:1);
        bow(a+.039*i,d-.039*i,note,side,vol,pos[i],attack+i*.071,release);
        if(i>1)bow(a+.021*i,d-.021*i,note,side,vol*.43,-pos[i],attack+.42,release-.13,.023+noise()*.029);
    });
}
// Pressure in the disk. Soft attacks let the deep fundamental define the impact.
function fall(t0,key,amplitude){
    const f=hz(key);
    voice(t0-.066,2.1,0,amplitude,.37,t=>{
        const ph=w*(f*t+3.45*(1-exp(-10*t))+.09*(1-exp(-78*t)));
        return (sin(ph)+.39*sin(ph*2.002)*exp(-t*1.17)+.14*sin(ph*3)*exp(-t*3.6))*
            (1-exp(-43*t))*exp(-3.13*t);
    });
}
function harmonic(a,n,d,pan,level,reverse=false){
    const f=hz(n),start=reverse?a-d:a;
    voice(start,d,pan,level,.86,t=>{
        const x=reverse?d-t:t;
        const q=w*f*x+.14*sin(x*3.56)+.03*sin(x*7);
        const hit=s(0,.032,x);
        return hit*(.72*sin(q)+.28*sin(q*1.002)+.085*sin(2.51*q)*exp(-x*4.8)
               +.075*sin(3.008*q)*exp(-x*4.43)+.048*sin(5.41*q)*exp(-x*5.2))*exp(-4.52*x/d);
    });
}
// Wind separates into two moving filters. The edge of the field whistles at resonance.
function air(a,d,pan,vol,freq,up,sharpness){
    let low=0,band=0,lo=0,side=0;
    voice(a,d,t=>pan*.84*sin(w*(t/d-.24)*.51),vol,.48,t=>{
        const r=t/d,x=up?r:1-r;
        const speed=2*sin(PI*min(7400,freq*(.4+3.86*x*x))/sr);
        const white=noise();
        low+=speed*band;
        band+=speed*(white-low-sharpness*band);
        lo+=.019*(white-lo);side+=.0019*(lo-side);
        return pow(sin(PI*r),2.6)*(band*.46+(lo-side)*1.69);
    });
}
function shear(a,d,n0,n1,pan,vol,offset){
    let phi=offset;
    voice(a,d,t=>pan*cos(w*t/d*.5),vol,.77,t=>{
        const k=t/d, note=n0+(n1-n0)*e(.01,.79,k)+.067*sin(2.81*t+offset);
        phi+=w*hz(note)*dt;
        return (.77*sin(phi+.14*sin(phi*1.003))+.22*sin(2*phi+.8*sin(t))+
                .06*sin(3.01*phi))*s(0,.57,k)*s(1,.71,k);
    });
}
// The camera rolls through half a turn. Left and right answer one another.
cluster(-1.85,11.44,[28,40,47,59,64,71],.20,3.8,1.58);
bow(.73,7.99,54,-1,.053,.51,3.32,2.2,-.028);
bow(2.37,7.7,66,-1,.036,-.32,2.18,3.45,.026);
air(-.8,9.86,.72,.26,62,true,.54);
air(1.5,8.52,-.72,.14,146,true,.54);
for(let i=0;i<3;i++){
    const t=beats[i],pan=i===1?-.61:.6;
    fall(t,28,[.365,.475,.523][i]);
    air(t-1.11,1.48,pan,.145,360,true,.43);
    harmonic(t+.26,[71,66,78][i],3.72,pan,.103);
    harmonic(t+.31,[59,54,66][i],2.78,-pan,.071);
    harmonic(t+.187,[64,59,71][i],1.28,-pan,.071,true);
}
shear(5.24,4.52,33,19,.17,.18,0);
air(6.78,3.04,.71,.205,549,true,.24);
air(7.86,2.5,-.83,.083,1260,false,.54);
// Passage. The bend stays continuous through the horizon.
// Harmonics fan out, then converge on two notes an octave apart.
cluster(7.85,7.99,[28,40,47,54,59,66,71],.161,2.24,2.51);
air(8.42,6.85,-.75,.213,131,true,.33);
air(9.37,6.86,.79,.148,711,false,.43);
shear(8.84,7.25,28,19,-.09,.172,1.73);
shear(9.39,6.63,39.89,47,.52,.057,.54);
for(let i=0;i<8;i++){
    let side=(i%2===0?1:-1);
    shear(9.14+.26*i,6.87-i*.267,59+4*i,71.06+12*(i%2)+.052*noise(),
          .82*side,.028*(1.-.054*i),noise()*PI);
}
harmonic(13.71,59,3.8,.46,.078,true);
bow(12.12,3.92,35,0,.142,-.03,1.86,1.27);
air(13.34,2.77,-.63,.105,1205,true,.28);
// Starlight stretches into the cone. Preserve the seed of the later movement.
const resume=state;
// The view turns outwards. A high octave and its reflection migrate across
// the stereo image while the original bass pressure stays in the centre.
cluster(12.87,9.79,[35,47,52,59,64,71,76],.158,2.52,2.89);
air(11.9,6.9,-.88,.127,192,false,.29);
air(14.86,7.77,.91,.114,385,true,.32);
bow(15.26,7.47,28,0,.135,.024,2.97,2.21);
shear(13.71,7.57,54,59,.76,.047,1.02);
shear(14.38,7.17,71.04,59.02,-.76,.045,2.91);
harmonic(14.09,71,3.8,-.4,.065);
harmonic(16.42,64,4.52,.62,.056,true);
harmonic(17.91,59,3.01,-.76,.075);
harmonic(19.51,76,4.15,.35,.051,true);
fall(17.95,35,.127);
// The far rim. An open chord drops away at the middle of the turn.
// The high pairs slide inward until they fuse just before the threads.
cluster(18.86,7.23,[28,40,47,54,59,64,76],.117,2.52,2.8);
air(18.5,6.1,.78,.115,184,false,.39);
air(20.0,6.5,-.83,.083,441,false,.46);
bow(21.33,7.13,35,0,.135,.08,3.54,2.21);
shear(20.27,8.52,28,21,-.13,.124,.91);
harmonic(21.7,64,3.6,.59,.049);
harmonic(23.86,71,3.58,-.54,.059,true);
harmonic(24.08,47,3.85,-.37,.078);
air(23.61,5.1,.66,.108,492,true,.38);
air(23.9,4.71,-.68,.084,788,true,.37);
for(const [i,n] of [47,59,64,71,76].entries()){
    const d=6.17-.26*i;
    for(const dir of [-1,1]){
        let phase=.69*i+dir*.36;
        voice(28.48-d,d,t=>dir*.89*(1-e(.01,.91,t/d)),.042*.81**i,.74,t=>{
            const u=t/d,slip=e(.08,.942,u);
            phase+=w*hz(n-(.99-dir*3.1)*(1-slip)+dir*.027)*dt;
            return (sin(phase)+.12*sin(2*phase+.3*cos(t*2.7)))*s(0,.66,u)*s(1,.76,u);
        });
    }
}
harmonic(27.73,83,3.72,.05,.038,true);
harmonic(27.89,71,2.61,-.04,.044,true);
// A sonification of the model, with the two stereo fields converging.
// Pitch follows log density rather than the unbounded photon frequency.
const limit=Math.log(Interior.state(33).density);
const curve=Array.from({length:1402},(_,i)=>Math.log(Interior.state(26+i/200).density)/limit);
function pressure(t){
    const j=min(1399,Math.floor(t*200)), f=min(1,200*t-j);
    return curve[j]+(curve[j+1]-curve[j])*f;
}
bow(25.24,7.99,28,0,.131,.03,2.4,1.66);
shear(26.75,6.35,47,35,.18,.086,.73);
bow(25.81,7.15,59,1,.057,-.22,2.52,1.43);
air(25.88,7.32,-.7,.12,266,true,.49);
air(27.41,5.63,.65,.081,588,true,.42);
for(const sign of [-1,1]){
    let phi=.7*sign;
    voice(26,7.02,t=>sign*.91*(1-pressure(t)),.055,.66,t=>{
        const q=pressure(t);
        const key=52+19*q+sign*(1-q)*4.06;
        phi+=w*hz(key)*dt;
        return s(0,2.7,t)*s(7.,6.05,t)*(.67*sin(phi)+.23*sin(2*phi)+.09*sin(3*phi+.45));
    });
}
harmonic(29.08,64,3.8,.56,.052,true);
harmonic(30.71,59,3.8,-.4,.046);
harmonic(32.83,71,3.2,0,.062,true);
harmonic(32.86,83,2.4,0,.031,true);
fall(32.93,28,.154);


state=resume;
offsetSeconds=21;
cluster(12.79,8.98,[28,40,47,59,64,71],.152,2.52,2.16);
bow(14.03,7.23,35,0,.103,-.12,3.8,1.66);
shear(12.05,8.86,64,52,.78,.073,.82);
shear(13.13,8.89,47,35,-.73,.091,1.42);
air(12.15,6.14,.91,.118,610,true,.38);
air(15.85,6.26,-.77,.147,236,true,.37);
air(17.79,4.23,.83,.117,668,false,.32);
for(const [i,t] of [14.23,16.52,18.70,20.23].entries()){
    const n=[76,71,64,52][i];
    harmonic(t+.26,n,2.05,i%2?-.54:.63,.052);
    harmonic(t+.28,n-12,1.64,i%2?.54:-.63,.045,true);
    fall(t+.24,28,.172+.024*i);
}
shear(17.24,4.73,34.9,19,.14,.167,1.56);
air(19.21,2.95,.59,.131,1376,true,.47);
// When the cone closes nothing carries across the silent interval.
offsetSeconds=0;
bow(40.53,3.21,40,0,.118,.03,.87,1.08);
shear(41.04,2.38,52,40,.57,.079,1.41);
air(41.38,2.34,-.74,.117,384,false,.31);
harmonic(43.19,64,2.17,.56,.054,true);
state=resume;
offsetSeconds=Legacy.start;
// A matched excitation. The pitch changes colour as the pulse crosses
// the gap. Its horizontal position and duration come from the image.
for(const [i,[at,x,sign,width]] of Legacy.beats.entries()){
    const n=[83,78,71,76,71,68,64][i],pan=x*1.04;
    let phi=0;
    voice(at-.87*width,1.76*width,t=>pan+.13*sign*cos(PI*t/(1.76*width)),.069+.006*i,.76,t=>{
        const {hot,cold,envelope}=Legacy.transfer(at-.87*width+t);
        phi+=w*hz(n+.068*sin(t*4.19))*dt;
        const amber=sin(phi)+.23*sin(phi*2.013)+.113*sin(3*phi);
        const indigo=sin(.5*phi)+.33*sin(phi)+.098*sin(phi*3.503);
        return (amber*sqrt(hot)+indigo*sqrt(cold))*envelope;
    });
    harmonic(at+.041,n+sign*5,1.72,pan,.05+i*.004);
    harmonic(at-.043,n-12,1.05,pan,.045,true);
    air(at-.88*width,1.71*width,pan,.066,659,i%2===1,.46);
    fall(at+.079,i<4?35:33,.061+.021*i);
}
bow(3.21,6.41,47,-1,.087,-.18,3.86,1.72);
bow(3.57,6.17,59,1,.062,.52,3.47,1.87);
shear(5.61,4.76,43,33,.062,.102,1.21);
cluster(7.51,9.58,[33,45,52,59,64,68,71],.14,3.15,2.9);
cluster(13.71,7.34,[26,38,45,52,57,61,69],.141,2.62,2.62);
air(9.43,6.41,.84,.14,110,true,.35);
air(10.13,5.75,-.73,.124,214,false,.37);
for(let i=5;i<8;i++){
    const t=beats[i],pan=(i%2?1:-1)*.66;
    harmonic(t,[68,64,69][i-5],3.5,pan,.067);
    harmonic(t+.12,[56,52,57][i-5],1.7,-pan,.062,true);
    fall(t,26,.23);
}
// The field crossing. A canopy of frequencies folds to a shared chord and vanishes.
const arrival=[28,40,47,52,59,64,66,71,76,83];
for(let i=0;i<20;i++){
    const index=i%10;
    const a=15.16+.63*noise();
    shear(a,8.3+noise()*.38,arrival[index]+14*noise(),arrival[index]+.053*noise(),
          .87*noise(),.065*pow(.862,index),PI*noise());
}
air(14.55,7.55,.88,.166,245,true,.32);
air(16.23,7.62,-.89,.089,619,true,.28);
for(let i=8;i<13;i++) {
    fall(beats[i],28,.18+(i-8)*.047);
    harmonic(beats[i],[76,78,83,88,83][i-8],1.49,.62*sin(4*i),.068);
}
cluster(18.5,5.33,[28,40,47,59,64,66,71,76],.117,2.8,1.18);
harmonic(22.28,64,3.18,.38,.162,true);
air(20.64,2.27,-.8,.189,252,true,.29);
air(22.02,2.35,.86,.12,281,false,.33);
// Spread a chord in stereo as the common scale increases. The high
// partials persist over a quieter turning movement.
cluster(22.93,8.52,[35,47,52,59,64,66,76],.136,2.81,2.73);
shear(23.03,5.68,68,59,-.67,.077,1.17);
air(23.16,6.44,.64,.162,107,true,.36);
air(24.77,5.06,-.67,.093,453,true,.42);
fall(25.39,35,.25);
harmonic(25.53,71,3.12,.42,.093);
harmonic(26.65,66,2.49,.62,.074,true);
harmonic(26.87,64,4.69,-.61,.083);
cluster(25.61,8.65,[28,40,47,56,59,64,71,78],.176,3.48,3.57);
for(let i=0;i<6;i++){
    const finalNote=[52,59,64,71,76,83][i];
    shear(25.12+.171*i,7.48-.12*i,finalNote-(i%2===0?7:4),
           finalNote+.062*noise(),.84*(i%2===0?-1:1),.039*pow(.84,i),1.2*i);
}
fall(27.87,28,.216);
air(27.27,5.91,.73,.081,161,false,.39);
harmonic(28.88,71,3.11,-.39,.086);
harmonic(29.08,76,3.44,.36,.065);
harmonic(30.57,59,3.34,.12,.064);
for(let i=0;i<740;i++){
    const t=1.81+30.2*(.5+.5*noise());
    const pan=noise()*.93;
    const d=.044+.29*abs(noise());
    const q=w*hz([76,83,88,90,95,100,107][i%7]+noise()*.85);
    const v=.013*(.16+.84*abs(noise()))*(.21+bell(t-19.8,6.13)+.52*bell(t-5.,1.34)+.74*bell(t-27.87,2.));
    voice(t,d,pan,v,.82,x=>sin(q*x+.23*sin(67*x))*sin(PI*x/d)**3);
}
// An answer to the opening B / F# / F#. Keep intervals, timing and pan.
// The high notes return with a longer decay as the swirl comes edge on.
cluster(29.65,10.36,[28,40,47,59,64,71],.174,4.24,2.47);
bow(31.06,8.73,54,-1,.044,.51,3.32,2.2,-.028);
bow(32.75,7.17,66,-1,.049,-.32,2.18,3.45,.026);
air(31.3,8.52,-.72,.129,146,true,.54);
for(let i=0;i<3;i++){
    const t=29.94+beats[i],pan=i===1?-.61:.60;
    fall(t,28,[.114,.161,.236][i]);
    air(t-1.11,1.48,pan,.083,360,true,.43);
    harmonic(t+.26,[71,66,78][i],3.94,pan,.093);
    harmonic(t+.31,[59,54,66][i],2.96,-pan,.068);
    harmonic(t+.187,[64,59,71][i],1.28,-pan,.043,true);
}
harmonic(37.87,64,2.08,.08,.056);
// A damped 8-line feedback matrix. Early reflections cross the stereo centre.
const times=[.0477,.06671,.0817,.1097,.1439,.1783,.2149,.2713];
const buf=times.map(s=>new Float64Array(Math.round(s*sr)));
const returnSignal=new Float64Array(8),dc=[0,0],lp=[0,0];
let peak=0;
for(let i=0;i<N;i++){
    if(i===44*sr){
        for(const b of buf)b.fill(0);
        returnSignal.fill(0);dc.fill(0);lp.fill(0);
    }
    let sum=0;
    for(let j=0;j<8;j++){
        const v=buf[j][i%buf[j].length];
        returnSignal[j]+=.34*(v-returnSignal[j]);
        sum+=returnSignal[j];
    }
    for(let j=0;j<8;j++){
        const b=buf[j];
        b[i%b.length]=(j%2?auxR[i]:auxL[i])*(j%3===0?-.41:.45)+
            .775*(sum*.25-returnSignal[j]);
    }
    const sec=i/sr;
    const fade=s(0,.27,sec)*s(84,81.97,sec)*(sec<44?s(43.75,42.43,sec):s(45.5,46.13,sec));
    const z=returnSignal;
    let x=L[i]+.384*(z[0]+z[3]-z[5]+z[6]);
    let y=R[i]+.384*(z[1]-z[2]+z[4]+z[7]);
    dc[0]+=.00166*(x-dc[0]);dc[1]+=.00166*(y-dc[1]);
    lp[0]+=.93*(x-dc[0]-lp[0]);lp[1]+=.93*(y-dc[1]-lp[1]);
    L[i]=tanh(lp[0]*1.17)*fade;R[i]=tanh(lp[1]*1.17)*fade;
    peak=max(peak,abs(L[i]),abs(R[i]));
}
const wav=Buffer.alloc(44+N*4);
wav.write('RIFF',0);wav.writeUInt32LE(wav.length-8,4);
wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);
wav.writeUInt16LE(2,22);wav.writeUInt32LE(sr,24);wav.writeUInt32LE(sr*4,28);
wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);
wav.write('data',36);wav.writeUInt32LE(N*4,40);
for(let i=0;i<N;i++){
    wav.writeInt16LE(Math.round(27250*L[i]/peak),44+i*4);
    wav.writeInt16LE(Math.round(27250*R[i]/peak),46+i*4);
}
writeFileSync(new URL('./mix.wav',import.meta.url),wav);
