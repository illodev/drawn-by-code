// The First Breeze · original miniature in D, 36 beats at 96 BPM.
// No samples. Run with Node to print the 48 kHz stereo mix next to scene.js.
import { writeFileSync } from 'node:fs';
const rate=48000, duration=22.5, N=rate*duration, beat=60/96;
const {sin,cos,PI,exp,sqrt,min,max,floor,pow}=Math,tau=2*PI;
const L=new Float32Array(N), R=new Float32Array(N);
let dice=3938;
function random() {
    dice=(Math.imul(dice,1664525)+1013904223)>>>0;
    return dice/4294967296;
}
function emit(start,len,pan,amp,voice) {
    const first=Math.round(start*rate),end=min(N,first+Math.round(len*rate));
    const a=amp*sqrt(.5-pan*.5),b=amp*sqrt(.5+pan*.5);
    for(let i=first;i<end;i++) {
        const t=(i-first)/rate;
        const z=voice(t,i)*min(1,(len-t)*73);
        if(i>=0){L[i]+=z*a;R[i]+=z*b}
    }
}
const f=n=>440*2**((n-69)/12);
const env=(t,a,b,d)=>min(1,max(0,t/a),max(0,(d-t)/b));
function harp(pos,n,vol=.14,pan=-.16,d=3.1) {
    const hz=f(n),start=pos*beat;
    for(let i=0;i<2;i++){
        const w=tau*hz*(i?.9992:1.0008);
        emit(start+i*.003,d,pan+i*.2-.1,vol*.63,t=>{
            const x=t*w;
            return (1-exp(-t*189))*(sin(x)*exp(-t*1.93)+.4*sin(2.001*x)*exp(-3.1*t)
                +.18*sin(3.008*x)*exp(-t*4.8)+.085*sin(4.024*x)*exp(-t*7.1)
                +.1*sin(6.056*x)*exp(-t*30));
        });
    }
}
function glass(sec,n,v,x) {
    emit(sec,3.8,x,v,t=>{
        const a=tau*t*f(n);
        return (1-exp(-t*602))*(sin(a)*exp(-1.64*t)+.4*sin(2.005*a)*exp(-2.87*t)
            +.15*sin(3.094*a)*exp(-3.7*t)+.23*sin(4.66*a)*exp(-6*t));
    });
}
function flute(b,n,len,v) {
    const dur=len*beat+.16;
    let q=0;
    emit(b*beat,dur,.26,v,t=>{
        q=.61*q+(random()-.5)*.49;
        const p=tau*t*f(n)-.59*(1-exp(-t*42))+.21*sin(32*t)*min(1,3*t);
        return (sin(p)+.22*sin(2*p+.42)+.074*sin(3*p)+.024*sin(4*p)+q*.096)
            *env(t,.09,.22,dur)*(1-.05*cos(32*t));
    });
}
function strings(b,n,len,v,pan) {
    const dur=len*beat+.89;
    for(let j=0;j<4;j++) {
        const w=tau*f(n)*(1+(random()-.5)*.009),phase=random()*tau;
        const speed=tau*(4+random()*1.7);
        emit(b*beat+.026*j,dur,pan+.12*(j-1.5),v*.29,t=>{
            const a=t*w+phase+.22*sin(speed*t+phase)+.36*sin(4*t+phase);
            return (sin(a)+.44*sin(2*a)+.27*sin(3*a)+.15*sin(4*a)+.064*sin(5*a))
                *env(t,.49,.95,dur)*(.93-.07*cos(t*4+phase));
        });
    }
}
function bed(at,chord,len,amp) {
    chord.forEach((n,j)=>strings(at,n,len,amp*(j<2?1:.73),-.47+.19*j));
}
bed(0,[38,45,54,61,64],4,.058);bed(4,[35,42,50,57,62],4,.062);
bed(8,[31,43,50,59,66],3,.074);bed(11,[33,45,52,59,64],3,.068);
bed(14,[35,47,50,57],2,.042);bed(16,[31,38,47,50,57],4,.064);
bed(20,[31,43,50,57,59,66],4,.123);bed(24,[30,42,50,57,62,69],4,.113);
bed(28,[28,40,47,55,62,66],2,.115);bed(30,[33,45,52,55,59,64],2,.11);
bed(32,[26,38,45,54,59,64],3,.095);
for(const [b,n,v] of [[0,50],[.48,57],[1,64],[1.5,69],[2.5,73],[3.5,76],[4,47],[4.5,54],
    [5,62],[5.5,69],[6,71],[7.25,66],[14.5,66],[15,64],[17,59],[18,62],[18.75,69],[19,71],
    [19.25,74],[19.5,78],[19.75,81],[20,83],[23.25,81],[24,78],[26.5,76],[27,74],[28,71],
    [30,69],[31,73],[32,74],[32.5,69],[33,64],[33.5,66],[34,62]]) harp(b,n,v);
for(let j=0;j<12;j++) {
    harp(8+j/2,[55,59,62,66,71,74,57,61,64,69,76,81][j],.128,-.24+.36*j/12);
    if(j%2===0)harp(8+j/2,j<6?43:45,.135,-.1,.38);
}
for(let j=0;j<24;j++) harp(20+j*.5,[43,50,59,62,66,69,74,69,42,50,54,57,62,66,69,74,
    40,47,55,62,45,52,59,64][j],.115,-.41);
for(const [b,n,l] of [[1.45,69,1],[2.48,74,.86],[3.46,76,.58],[4.02,78,1.52],[5.6,76,.94],[6.58,71,.7],
    [8,74,.57],[8.8,78,.56],[9.52,81,1.37],[11,76,.53],[11.74,74,.48],[12.52,73,.66],[13.31,76,.55],
    [20,71,1.32],[21.5,74,.43],[22,81,1.61],[23.76,78,1.46],[25.33,76,.59],[26,74,.8],[27,69,.82],
    [28,71,1.29],[29.5,74,.46],[30,76,.96],[31,73,.84],[32,74,2.4]]) flute(b,n,l,b>=20?.099:.067);
for(const [sec,n,v,pan] of [[.33,88,.045,-.6],[1.2,81,.034,-.14],[2.61,90,.116,.14],[2.705,97,.041,.33],
    [4.78,85,.047,.5],[8.39,88,.057,.52],[9.66,83,.051,.23],[10.45,90,.072,.3],[12.5,95,.05,.22],
    [15,90,.044,-.1],[20.01,86,.065,-.5],[21,81,.041,.33]]) glass(sec,n,v,pan);
// A low, descending carrier call pitched against A, then the response.
function song(start,length,hz,pan,volume) {
    let a=0;
    emit(start,length,pan,volume,t=>{
        const u=t/length;
        a+=tau*hz*(1+.28*sin(u*PI*1.37-.52)+.014*sin(t*9))/rate;
        return (.7*sin(a)+.68*sin(a*2+.32*sin(t*.9))+.16*sin(a*3)+.09*sin(4*a))*sin(PI*u)**1.7;
    });
}
song(8.92,3.94,87,-.25,.182);song(14.86,5.72,74,.4,.102);
// Air, wingtips and paws, made with filtered noise.
function wind(start,len,pan,v,lo,hi) {
    let a=0,b=0,c=0;
    emit(start,len,pan,v,t=>{
        const n=random()*2-1;
        a+=lo*(n-a);b+=hi*(n-b);c+=hi*(b-c);
        return sin(PI*t/len)**1.4*(c-a);
    });
}
for(let i=0;i<2;i++) {
    wind(-.4,11,i?-.76:.76,.137,.004,.044);wind(8,15.2,i?-.89:.89,.185,.0024,.019);
    wind(11.52,6.45,i?-.7:.7,.084,.013,.114);
}
for(let i=0;i<7;i++) {
    const t=4.704+i*.50;
    wind(t,.116,-.23+.045*i,.12,.02,.17);
    wind(t+.048,.16,-.19+.053*i,.063,.17,.37);
    if(i<6)wind(t+.282,.107,-.13+.045*i,.095,.076,.22);
}
wind(7.86,.94,.46,.096,.014,.19);wind(8.616,.29,-.16,.19,.018,.19);
wind(8.701,.16,-.24,.095,.083,.32);
// The same falls pass the lens during the run, then recede into the distance.
for(const [at,len,pan,level] of [[4.39,1.9,.05,.077],[6.68,1.92,-.13,.09],[12.35,8.48,-.41,.074],[13.31,9.12,.34,.048]]) {
    wind(at,len,pan,level,.014,.089);wind(at+.08,len-.17,pan*.73,.43*level,.2,.44);
    for(let i=0;i<26;i++){
        const d=random(),a=.021+random()*.048,hz=750+2400*random();
        emit(at+d*len,a,pan+.22*(random()-.5),.09*level*sin(d*PI),v=>
            sin(tau*hz*v*(1+.18*v/a))*sin(PI*v/a)**2);
    }
}
for(const [at,n] of [[.77,98],[.92,94],[3.19,86],[3.31,91],[9.75,89],[17.74,98],[18,92]]) {
    emit(at,.166,at<6?-.45:.55,.028,t=>sin(t*tau*f(n)*(1+.12*sin(28*t)))*sin(PI*t/.166)**2);
}
// Eight cross-fed delay lines and a gentle stereo tail.
const buses=[2879,3163,3637,4139,4787,5521,6079,6763].map(d=>new Float32Array(d));
const lp=new Float32Array(8);
let peak=0;
for(let i=0;i<N;i++){
    let sum=0;
    for(let j=0;j<8;j++) {
        const d=buses[j];lp[j]+=.62*(d[i%d.length]-lp[j]);sum+=lp[j];
    }
    const a=L[i],b=R[i];
    for(let j=0;j<8;j++) {
        const d=buses[j];d[i%d.length]=.72*(sum*.25-lp[j])+((j&1)?a:b)*((j&2)?.45:-.45);
    }
    const gain=min(1,(N-i)/(rate*1.15),i/(rate*.048));
    L[i]=Math.tanh((a+.42*(lp[0]-lp[1]+lp[4]-lp[6]))*1.64)*gain;
    R[i]=Math.tanh((b+.42*(lp[2]-lp[3]+lp[5]-lp[7]))*1.64)*gain;
    peak=max(peak,Math.abs(L[i]),Math.abs(R[i]));
}
const wav=Buffer.alloc(44+4*N);
wav.write('RIFF');wav.writeUInt32LE(36+4*N,4);wav.write('WAVEfmt ',8);
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22);
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);
wav.writeUInt16LE(4,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(N*4,40);
for(let i=0;i<N;i++) {
    wav.writeInt16LE(Math.round(L[i]*22440/peak),44+i*4);
    wav.writeInt16LE(Math.round(R[i]*22440/peak),46+i*4);
}
writeFileSync(new URL('./mix.wav',import.meta.url),wav);
