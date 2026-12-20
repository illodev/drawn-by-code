// The same timing map is imported by the synthesizer.
globalThis.PulseClock=(()=>{
    const { exp, sin, cos, PI, min, max, abs }=Math;
    const clamp=x=>min(1,max(0,x));
    function s(a,b,x){const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
    function e(a,b,x){const u=clamp((x-a)/(b-a));return u*u*u*(10+u*(6*u-15))}
    const bell=(t,r)=>exp(-((t/r)**2));
    const beats=[2.15,5.15,7.77,10.36,12.12,14.4,16.54,18.25,19.65,20.78,21.64,22.17,23.13,25.39,28.69,30.38];
    function map(t){
        const exit=t>21.36, phase=exit?(32-t)*1.61:t, flip=+exit;
        const enter=e(4.1,10.59,phase);
        const fall=s(6.76,10.31,phase);
        const radius=.229+.0107*phase+.046*enter+1.53*fall**3;
        const cx=-.14+.027*phase+.012*sin(t*.71)-.119*enter;
        const cy=.018+.01*cos(phase*.82)-.06*enter;
        const tilt=.112+.128*sin(.47*phase+.24)+.42*enter;
        const angle=.13+.072*sin(phase*.47+.61)+.18*enter;
        let delta=99, beat=0;
        for(const b of beats){
            if(abs(t-b)<abs(delta))delta=t-b;
            beat+=bell(t-b,.21);
        }
        const take=beats.reduce((y,b,i)=>y+bell(t-b-.28,.65)*(i===0?.73:.97),0);
        const power=clamp(1.09-take*.95);
        const veil=(.019+.955*clamp(take))*s(.2,2.1,phase);
        const beyond=s(8.57,10.34,phase);
        const inside=veil+(1-veil)*s(5.5,9.34,phase);
        const fade=(1.-e(30.76,32.012,t))**2;
        const fold=e(13.45,17.92,t)*(1-e(22.52,25.96,t));
        const active=.715*(1-e(8.7,10.65,t))+e(7.5,11.8,t)*e(8.7,10.65,t);
        const sum=1.89*t+1.23*sin(.86*t)+6*e(18,23,t);
        const focus=.23*sin(t*.71);
        const spin=.28*(t-16)+1.62*e(17,21.8,t);
        const transit=e(16.81,20.87,t)*(1-e(21.22,24.56,t));
        const screen=1+.13*sin(.68*t)+.19*bell(t-20.66,1.58);
        const lens=1;
        const budget=.50+.418*sin(sum-.36);
        const arch=s(10.03,11.86,t)*(1-s(24.47,25.95,t));
        const spirit=.17+.83*bell(t-20.96,2.25);
        return [radius,cx,cy,exit?-tilt:tilt,angle,flip,power,inside,beat,delta,fade,beyond,fold,0,active,sum,focus,beat,spin,transit,screen,arch,lens,budget,spirit];
    }
    return {map,beats,s,e,bell};
})();
