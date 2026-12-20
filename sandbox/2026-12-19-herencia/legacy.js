// The last movement is speculative. Film time for these functions is local + 44.
globalThis.Legacy=(()=>{
    const {e,s,bell,map}=PulseClock;
    const {exp,min,max,cos,sin}=Math;
    const start=44, duration=84, blackout=[43.75,45.5];
    // [time of exchange, x, direction (+1 is from copper), half-duration, depth]
    const beats=[
        [2.41,-.29,1,.75,.03],[4.20,.47,-1,.87,-.08],
        [6.34,-.53,1,1.08,-.04],[8.49,.21,-1,1.05,.08],
        [10.47,.65,1,.89,-.08],[12.10,-.27,-1,.72,.07],
        [13.52,.04,1,.66,-.03]
    ];
    const disk=Transit.optics(0);
    function transfer(t){
        let n=0;
        while(n<beats.length-1 && t>(beats[n][0]+beats[n+1][0])*.5)n++;
        const [hit,x,sign,w,z]=beats[n],d=(t-hit)/w;
        const f=e(-.46,.46,d), tide=sign*(1-2*f);
        const envelope=e(-.93,-.33,d)*e(.93,.34,d);
        return {n,d,x,sign,z,f,hot:.5+.5*tide,cold:.5-.5*tide,envelope};
    }
    function scale(t){
        // Integrate a smoothed exponential expansion with a gentle late tail.
        const u=max(0,t-22.1);
        return exp(.059*u+1.395*e(.12,12.58,u));
    }
    function frame(t){
        const a=map(t),b=transfer(t);
        const v=e(12.7,15.2,t);
        a[23]=(.19+.62*b.hot)*(1-v)+v*a[23];
        a[25]=b.d;a[26]=b.x;a[27]=b.sign;a[28]=b.z;
        a[29]=b.f;a[30]=b.envelope;a[31]=b.hot;
        a.push(scale(t),disk[0],disk[3],disk[4],disk[1],disk[2],disk[10]);
        return a;
    }
    return {start,duration,blackout,beats,frame,scale,transfer,disk};
})();
// Exact phase convention shared by the plasma and the filaments of the coda.
globalThis.SpinLaw=`
float diskDrift(float radius,float spin,float time){
    float lr=log(radius*.5);
    float speed=10./(radius*sqrt(radius)+abs(spin));
    return sign(spin)*(time*(.16+.67*speed)-lr*1.7-.19*sin(lr*8.-.84*time));
}
`;
