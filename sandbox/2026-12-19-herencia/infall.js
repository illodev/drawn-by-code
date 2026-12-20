// Null Kerr geodesics in a horizon-penetrating frame. G=M=c=1.
// The four scalar positions are the Cartesian unit sphere without its
// azimuthal drift and u=1/r. Mino time increases towards the emitter.
const Infall=ExteriorLight+`#define R0 uA[12]
#define FOCAL uA[13]
#define LOOK uA[14]
#define AZ uA[15]
vec4 acceleration(vec4 x,vec4 par){
    float u=x.w;
    float m2=par.x*x.z*x.z;
    vec3 sphere=-(par.y+2.*m2)*x.xyz;
    sphere.z+=par.x*x.z;
    return vec4(sphere,u*(par.x-par.y+u*(3.*par.z-2.*u*par.w)));
}
float twist(float u,float v,vec3 p,bool other){
    // v=du/dlambda. Ingoing angle psi = phi_BL + integral(a/Delta dr).
    // The rationalized form stays finite at the future outer horizon.
    float P=p.x+p.y*u*u;
    float denom=other?min(-1.e-10,P+v):max(1.e-10,P-v);
    return SPIN*(p.x-p.z*u*u/denom);
}
// Where the outgoing branch is highly blueshifted, remove the pole from
// the numerical quadrature and integrate its logarithm analytically.
float pole(float start,float endU){
    float finish=1./endU-INNER;
    return 2.*SPIN/(OUTER-INNER)*log(abs((finish+INNER-OUTER)*start/(finish*(start+INNER-OUTER))));

}
vec4 segment(vec4 x,vec4 v,vec4 y,vec4 w,float h,float f){
    return mix(x,y,f*f*(3.-2.*f))+h*f*(1.-f)*((1.-f)*v-f*w);
}
float crossing(float x,float v,float y,float w,float h){
    float f=x/(x-y);
    return clamp(f+(mix(x,y,f*f*(3.-2.*f))+h*f*(1.-f)*((1.-f)*v-f*w))/(x-y),0.,1.);
}
float stellar(vec2 p,float scale,float seed,float footprint){
    vec2 g=p*scale+seed;
    vec3 n=hash3(floor(g));
    vec2 q=fract(g)-.18-.64*n.xy;
    float size=(.00039+.00044*power(n.z,12.))*scale*mix(.23,1.,smoothstep(2.,6.,uT));
    float var=sq(size)+sq(footprint*scale*.59);
    return exp(-dot(q,q)/var)*sq(size)/var*(.08+32.*power(n.z,27.));
}
vec3 exterior(vec3 ray,float dop){
    // A fixed stellar sphere. Every appearance of a star traces to the same direction.
    vec3 n=ray;
    n.xz=rot(.29)*n.xz;
    n.yz=rot(-.17)*n.yz;
    n.xy=rot(.46)*n.xy;
    vec2 uv=vec2(atan(n.x,-n.z),asin(clamp(n.y,-1.,1.)));
    vec2 gx=dFdx(uv), gy=dFdy(uv);
    float dist=sqrt(dot(gx,gx)+dot(gy,gy));
    float r=fbm(n*4.2+15.);
    float d=n.y+.079*sin(n.x*8.)+.21*(r-.48);
    float b=fbm(n*13.8+3.46*r);
    float fil=fbm(n*49.+1.4*r+3.5*b);
    float cloud=gauss(d/.162)*pow(.29+.94*b+.33*fil,5.);
    float vein=gauss((d+.034+.071*b)/.041);
    float pockets=smoothstep(.22,.74,fil+vein*.29);
    vec3 dust=mix(vec3(.029,.049,.12),vec3(.29,.176,.107),r*.85)*cloud*(1.-.84*vein)*pockets;
    float stars=stellar(uv,26.,2.4,dist)*.64+stellar(uv,74.,11.1,dist)*.47+stellar(uv,163.,31.,dist)*.27;
    vec3 s=mix(vec3(.32,.54,1.),vec3(1.,.53,.174),sat(r-.13+fil*.56));
    vec3 c=dust+s*stars*(.39+1.47*cloud)+vec3(.002,.003,.008)*(.24+.86*fil);
    vec3 legacy=c*min(36.,pow(dop,3.55))*mix(vec3(1.,.37,.11),vec3(.84,.96,1.),smoothstep(.15,1.3,dop));
    // Shift a distribution of stellar blackbody temperatures by the measured
    // frequency ratio. Compress the dynamic range for an SDR display.
    float intrinsic=mix(3700.,11600.,smoothstep(.12,.85,r*.76+fil*.24));
    vec3 spectrum=blackbody(clamp(intrinsic*dop,1200.,34500.));
    float exposure=pow(min(dop,1000.),4.);
    exposure=exposure/(1.+exposure/59.);
    vec3 shifted=(dust*mix(spectrum,vec3(1.),.14)+stars*(.39+1.47*cloud)*spectrum
            +vec3(.002,.003,.008)*(.24+.86*fil)*spectrum)*exposure;
    return mix(legacy,shifted,smoothstep(8.35,12.76,uT));
}

vec3 fallLight(vec2 p){
    vec2 a=rot(ROLL)*(p-CEN)*FOCAL;
    vec3 n=vec3(2.*a,dot(a,a)-1.)/(1.+dot(a,a));
    n.yz=rot(LOOK)*n.yz;
    n.xy=rot(AZ)*n.xy;
    n.xz=rot(uA[16])*n.xz;
    float c=sin(INC),s=cos(INC),a2=SPIN*SPIN;
    float r=R0,r2=r*r,R=r2+a2,D=R-2.*r;
    float B=sqrt(2.*r*R),S=sqrt(r2+a2*c*c),A=sqrt(R*R-a2*D*s*s);
    // Future constants for a photon with unit frequency in the camera.
    float L=-n.x*s*A/S;
    float E=1.+n.z*B/A+2.*r*SPIN*L/(A*A);
    float V=B+n.z*A;
    if(r<.56 && n.z<-.8){
        // Keep the small difference between sqrt(A) and B, and 1+n.z.
        float eta=dot(n.xy,n.xy)/(1.-n.z);
        float diff=(r-OUTER)*uA[19]*S*S/(A+B);
        E=(diff+B*eta)/A+2.*r*SPIN*L/(A*A);
        V=A*eta-diff;
    }
    float pt=-n.y*S;
    if(uA[24]>0.){
        // Reverse aberration from the moving camera. Then propagate
        // conserved comoving momenta back to the Kerr matching section.
        vec2 axis=vec2(uA[26],uA[27]);
        float mom=uA[28],gamma=uA[29];
        float longitudinal=mom+gamma*n.z;
        if(n.z<-.5)longitudinal=gamma*dot(n.xy,n.xy)/(1.-n.z)-1./(mom+gamma);
        vec2 axisMom=longitudinal*axis+n.x*vec2(-axis.y,axis.x);
        float kx=uA[24]*axisMom.x;
        float ky=uA[25]*n.y;
        float kz=uA[25]*axisMom.y;
        float d=sqrt(max(0.,-D));
        E=(SPIN*s*kz-d*kx)/S;
        L=s*(R*kz-SPIN*s*d*kx)/S;
        V=S*d*length(vec3(kx,ky,kz));
        pt=-S*ky;
    }
    float Q=pt*pt+c*c*(L*L/(s*s)-a2*E*E);
    float K=Q+sq(L-SPIN*E);
    float scale=sqrt(max(max(sq(E),Q+L*L),max(K,1.e-16)));
    E/=scale;L/=scale;Q/=scale*scale;K/=scale*scale;pt/=scale;
    vec4 x=vec4(s,0.,c,1./r),v=vec4(c*pt,-L/s,-s*pt,-V/(r2*scale));
    vec4 par=vec4(a2*E*E,Q+L*L,K,a2*Q);
    vec3 par2=vec3(E,a2*E-SPIN*L,K);
    float phi=OBS;
    float tau=1.;
    bool escape=false;
    vec3 rgb=vec3(0.);
    // The domain has one exterior, no radiation from a white hole.
    bool trace=E>0. && (r>OUTER || 2.*OUTER*E>SPIN*L);
    if(trace){
        for(int i=0;i<206;i++){
            // Vector RK4. Shorten near the inner end of the trajectory.
            float h=.066/max(1.,x.w*1.41);
            float gap=i==0?uA[19]:1./x.w-INNER;
            bool other=x.w>1.3 && (E+par2.y*x.w*x.w)<0.;
            if(x.w>1.75 && gap<.018 && abs(E+par2.y*x.w*x.w)<.14)
                h=min(h,.24*sqrt(max(gap,1.e-7)));
            float d0=twist(x.w,v.w,par2,other);
            vec4 k1=acceleration(x,par);
            vec4 vb=v+.5*h*k1, xb=x+.5*h*v;
            vec4 k2=acceleration(xb,par);
            vec4 vc=v+.5*h*k2, xc=x+.5*h*vb;
            vec4 k3=acceleration(xc,par);
            vec4 vd=v+h*k3, xd=x+h*vc;
            vec4 k4=acceleration(xd,par);
            vec4 y=x+h/6.*(v+2.*(vb+vc)+vd);
            vec4 w=v+h/6.*(k1+2.*(k2+k3)+k4);
            float db=twist(xb.w,vb.w,par2,other),dc=twist(xc.w,vc.w,par2,other);
            float dd=twist(xd.w,vd.w,par2,other);
            float delta=h/6.*(d0+2.*(db+dc)+dd);
            float d1=twist(y.w,w.w,par2,other);
            if(x.z*y.z<=0.){
                float f=crossing(x.z,v.z,y.z,w.z,h);
                vec4 hit=segment(x,v,y,w,h,f);
                if(hit.w>1./48. && hit.w<1./ISCO){
                    float Rg=1./hit.w;
                    float psi=phi+delta*f*f*(3.-2.*f)+h*f*(1.-f)*((1.-f)*d0-f*d1);
                    float az=atan(hit.y,hit.x)+psi-SPIN/(OUTER-INNER)*log((Rg-OUTER)/(Rg-INNER));
                    float rr=Rg*sqrt(Rg);
                    float g=sqrt(rr*rr-3.*Rg*Rg+2.*SPIN*rr)/max(.0000001,scale*((rr+SPIN)*E-L));
                    vec4 em=plasma(Rg,az,clamp(g,.01,8.));
                    float cap=210.*(1.-.52*smoothstep(3.,13.1,uA[30]));
                    float high=1.+uA[17]*.005*sq(max(0.,min(g,cap)-6.));
                    rgb+=tau*em.rgb*high*(1.-.6*smoothstep(9.,11.92,uT)); tau*=1.-em.a;
                    if(tau<.002)break;
                }
            }
            if(y.w<=0.){
                float f=crossing(x.w,v.w,y.w,w.w,h);
                x=segment(x,v,y,w,h,f);
                phi+=delta*f*f*(3.-2.*f)+h*f*(1.-f)*((1.-f)*d0-f*d1);
                escape=true;
                break;
            }
            if(y.w>=1./OUTER && w.w>=0.)break;
            if(other)delta+=pole(gap,y.w);
            x=y;v=w;phi+=delta;
        }
    }
    vec3 o=normalize(x.xyz);
    o.xy=rot(-phi)*o.xy;
    vec3 ray=vec3(o.y,-c*o.x+s*o.z,s*o.x+c*o.z);
    vec3 sky=exterior(ray,1./max(.00001,E*scale));
    if(escape){
        float high=1.+uA[17]*.005*sq(max(0.,1./max(.0048,E*scale)-6.));
        rgb+=tau*sky*high;
    }
    return rgb*uA[20];
}
vec3 radiance(vec2 p){

    vec3 rgb=vec3(0.);
    int m=uT<9.5?2:3;
    for(int k=0;k<3;k++){
        if(k>=m)break;
        vec2 shift=vec2(fract(.618034*float(k)+.5-.309017*(float(m)-1.))-.5,(float(k)+.5)/float(m)-.5);
        rgb+=fallLight(p+shift*uPx);
    }
    // A false-colour detector for the unresolved outgoing bundle.
    // Its centre and g are computed in path.js and inflation.js. This is a graded PSF,
    // not the visible spectrum of the extremely high-frequency radiation.
    vec3 outLight=rgb/float(m);
    if(uA[23]>135. && uA[18]<.5){
        float gg=uA[23];
        float compression=smoothstep(1.7,13.09,uA[30]);
        float sig=sqrt(sq(.39/(gg*FOCAL))+sq(.00192));
        vec2 d=(p-vec2(uA[21],uA[22]))/sig;
        float z=dot(d,d);
        float exposure=smoothstep(135.,860.,gg)*(7.+116.*smoothstep(6.6,11.3,log(gg)));
        float spot=exp(-.51*z)+.039/pow(1.+.118*z,1.58);
        outLight+=exposure*(1.+3.*compression+8.*smoothstep(11.,13.09,uA[30]))*mix(vec3(.39,.66,1.),vec3(.55,.79,1.),compression)*spot;
    }
    return outLight;
}
`;
// One exposure combines the original lensed sky and the growing star trails.
const TraceLight=Infall.replace('vec3 radiance(','vec3 lastSky(')
    .replace('vec2(uA[21],uA[22])','vec2(uA[32],uA[33])')+`
uniform sampler2D uThreads;
vec3 radiance(vec2 p){
    vec3 silk=texture(uThreads,gl_FragCoord.xy/uRes).rgb;
    float t=uT;
    vec3 sky=t<24.62?lastSky(p)*pow(1.-smoothstep(20.37,23.5,t),2.):vec3(0.);
    float head=smoothstep(21.03,23.91,t)*(1.-smoothstep(25.24,28.,t));
    vec2 d=p-vec2(uA[32],uA[33]);
    float l=length(d);
    vec3 glow=head*vec3(1.,.51,.19)*(.000049/(l*l+.0000013)+.108*exp(-16.*l));
    return glow+sky+silk;
}
`;
