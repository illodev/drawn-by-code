// An equatorial section of the Kerr future null cone from the prior Kerr
// study. This is a geometric motif after 33 s, projected and coloured as ink.
// Integrate on rain-time slices T=t_BL+integral sqrt(2r(r²+a²))/Delta dr.
// All generators stay strictly between the two Kerr horizons. G=M=c=1.
globalThis.Rain=(()=>{
    const {sin,cos,sqrt,PI}=Math;
    const steps=256,angles=512;
    const {spin:a,inner,outer}=Transit;
    const r0=Transit.radiusAt(28-1/24),span=.090*(r0-inner);
    const R0=r0*r0+a*a,B0=sqrt(2*r0*R0),A0=R0*R0-a*a*(R0-2*r0);
    const radial=Math.sqrt(A0)/(r0*r0),tangent=Math.sqrt(A0)/r0;
    const grid=new Float32Array(4*(angles+1)*(steps+1));
    let ready=false;
    // chi is ingoing azimuth with the off-diagonal spatial term removed.
    // The marker follows a freely falling timelike geodesic.
    function rates(r,E,L,marker){
        const R=r*r+a*a,D=R-2*r,A=R*R-a*a*D,B=sqrt(2*r*R);
        const rain=a/(sqrt(R)*(sqrt(R)+sqrt(2*r)));
        const shift=(a*r*r+B*B*rain)/A;
        if(marker){
            const dr=-B/(r*r);
            return [dr,(rain-shift)*dr];
        }
        const P=E*R-a*L,K=(L-a*E)**2;
        const V=-sqrt(P*P-D*K);
        const time=(A*E-2*r*a*L+B*V)/D;
        const psi=L-a*E+a*(P+V)/D;
        return [V/time,(psi-shift*V)/time];
    }
    function track(alpha,marker=false){
        const L=sin(alpha)*tangent;
        const E=1-cos(alpha)*B0/sqrt(A0)+2*r0*a*L/A0;
        const line=new Float64Array(2*(steps+1));
        const h=span/steps;
        let r=r0,chi=0;
        for(let j=0;j<=steps;j++){
            line[2*j]=r;line[2*j+1]=chi;
            if(r<=inner||r>=outer)throw Error('Ray left the inter-horizon region');
            if(j===steps)break;
            let vr=0,dr=0,dc=0;
            for(let k=0;k<4;k++){
                const w=k===0||k===3?1:2;
                const [v,z]=rates(r+vr*h*(k===3?1:.5),E,L,marker);
                vr=v;dr+=w*v;dc+=w*z;
            }
            r+=dr*h/6;chi+=dc*h/6;
        }
        return line;
    }
    function trace(){
        if(ready)return grid;
        const origin=track(0,true);
        let i=0;
        for(let j=0;j<=angles;j++){
            const angle=PI*(2*j/angles-1),ray=track(angle);
            for(let k=0;k<=steps;k++){
                const r=ray[2*k],c=ray[2*k+1];
                grid[i++]=(r-origin[2*k])/(span*radial);
                grid[i++]=(c-origin[2*k+1])*tangent/span;
                grid[i++]=r;
                grid[i++]=c;
            }
        }
        ready=true;
        return grid;
    }
    return {trace,steps,angles,r0,span,track,rates};
})();
