// A comoving particle volume. The common expansion is applied to separations
// before projecting. The curl of each eddy is a fictional memory of the disk.
globalThis.Birth=`
vec3 born(float t,out vec3 light,out float size){
    uint id=uint(gl_VertexID), i=ih((id>>1)*23u+371u);
    uint seed=ih(id*31u+701u);
    float side=(id&1u)==0u?1.:-1.;
    vec4 r=vec4(rnd(i),rnd(i+1u),rnd(i+2u),rnd(i+3u));
    vec4 h=vec4(rnd(seed+5u),rnd(seed+7u),rnd(seed+9u),rnd(seed+11u));
    vec4 k=vec4(rnd(seed+12u),rnd(seed+13u),rnd(seed+15u),rnd(seed+17u));
    float scale=heritage[0],spin=heritage[1],roll=heritage[2],elevation=heritage[3];
    vec2 center=vec2(heritage[4],heritage[5]);
    float isco=heritage[6];
    float clock=t-22.;

    float memory=smoothstep(26.,37.5,t);
    float align=smoothstep(28.,37.8,t);
    float dust=step(.73,h.x);
    float gem=spow(h.z,44.);
    float soft=0.,lum=0.,white=0.;
    vec3 loc,dye;
    vec3 blue=vec3(.075,.48,1.),gold=vec3(1.,.263,.059);
    float spinTime=clock*.91-7.75;
    if(id<917504u){
        // Comoving threads are deformed in 3D while their infinitesimal
        // seeds ignite throughout the field. No radial ignition time.
        float depth=r.z-.5;
        float fiber=step(.26,r.w);
        vec3 u=vec3(r.x-.5,r.y-.5,depth);
        float zoom=.21+.79*spow(k.z,1.56);
        float line=floor(h.y*109.);
        vec3 strand=vec3(r.x-.5,rnd(uint(line)+71u)-.5,rnd(uint(line)+1131u)-.5);
        strand.y+=.14*sin(strand.x*6.38+.51*line)+.09*side;
        strand.z+=.17*cos(strand.x*7.31+.8*line);
        vec3 v=mix(u,strand,fiber);
        float span=mix(zoom, .19+.81*rnd(uint(line)+5u),fiber);
        v+=.013*(k.xyz-.5)*(1.+2.*dust);
        vec3 p=v*vec3(3.2,1.57,1.13);
        float a1=wave(p*2.7+1.6);
        float a2=wave(p.yzx*4.77+3.1+a1*.26);
        float a3=wave(p.zxy*9.1+.36*a2+11.73);
        vec3 web=p+.157*vec3(a1,a2,a3)+.038*vec3(a3,a1,a2);
        web.yz=turn(.08*sin(4.2*p.x)+.14)*web.yz;
        web.xy=turn(roll+.017*spin*clock)*web.xy;
        loc=web*span;
        float cool=smoothstep(-.4,.74,a1+.56*side+.35*a3);
        dye=mix(mix(blue,vec3(.29,.26,.81),k.x),gold,cool);
        float ridge=bell(9.*sin(a2*4.5-2.*a3+p.x));
        float knot=spow(sat(.47+.5*a1+.32*a3),4.);
        float twinkle=.17+.83*spow(.5+.5*cos(1.81*t+line+17.*p.x+2.6*a1),2.);
        lum=(.009+.093*knot+.048*ridge)*(.39+1.21*twinkle)*(.36+.83*fiber);
        lum*=mix(1.14,2.05,memory)*(.26+1.2*span);
        lum+=spow(k.w,98.)*(.46+3.73*gem)*(.56+twinkle);
        soft=abs(web.z)*2.6;
        white=.55*gem+.37*twinkle+.18*memory;
    }else{
        // A hierarchy of inclined corkscrews. Each one follows the same
        // differential spin function used by plasma() in the first shot.
        bool main=id>=1572864u;
        uint n=main?0u:1u+uint(pow(r.z,1.64)*157.);
        uint j=ih(n*367u+77u);
        vec3 m=vec3(rnd(j),rnd(j+1u),rnd(j+2u));
        vec3 g=vec3(rnd(j+3u),rnd(j+4u),rnd(j+5u));
        float rank=float(n)/158.;
        vec3 origin=(m-.5)*vec3(2.54,1.21,.73)*(.23+.88*rank);
        float w=wave(4.*origin+5.);
        origin+=vec3(.078*w,.068*sin(2.7*w+3.*origin.x),.071*w);
        float radial=.061*(.41+1.45*g.x*g.x)*(.46+.85*rank);
        if(main){
            origin=vec3(center*.098,0.);
            radial=.081;
        }
        float ring=step(.69,k.z);
        float lane=floor(r.y*71.);
        float u=r.x;
        float route=TAU*(lane+.21)/71.;

        float arc=main?.0:g.z*TAU;
        float strand=wave(vec3(2.1*orbit(route),1.42*u+arc));
        float base=mix(.067,1.28,u);
        float radius=base+.047*strand;
        if(main){
            // Sample narrow bands as well as a continuous veil of light.
            float radialLane=floor(u*83.);
            float tie=(radialLane+.084*r.w)/83.;
            radius=mix(radius,.067+1.213*tie+.021*strand,step(.39,k.w));
        }
        float rho=isco+.21+8.8*max(0.,radius);
        float drift=diskDrift(rho,spin,spinTime+arc*.31);
        float theta=arc+drift+(.14*strand+side*1.14)+.51*sin(3.7*u+.64*side);
        float raw=TAU*r.y;
        float fiber=mix(raw,route,ring);
        float angle=theta+fiber;
        float wick=pow(sat(.5+.5*cos(2.*fiber+.69*strand+.4*sin(4.*u+.28*clock))),8.);
        float wind=wave(vec3(orbit(fiber)*3.1,u*7.65+.65*strand));
        float tilt=sin(.57*clock+5.*u+.73*strand);
        float ribbon=.056*(h.y-.5)*(.08+dust);
        float swell=mix(.24,.044,align);
        float buckle=side*swell*(1.-u)*(.27+.66*tilt)+.037*wind;
        vec3 petal=vec3(radius*orbit(angle),buckle+ribbon);
        if(main) petal.z*=1.-.56*align;
        float twist=mix(1.25,.04,align)*sin(2.61*u+.52*clock+.31*side);
        float slant=main?0.:(g.z-.5)*1.32+.43*sin(g.z*52.+t*.29);
        float view=elevation+slant+1.01*(1.-align)+twist*(main?1.:.76);
        petal.yz=turn(view-PI*.5)*petal.yz;
        float bowl=main?.0:1.75*(g.y-.5);
        petal.xy=turn(roll+bowl)*petal.xy;
        // A luminous, unresolved caustic arches over the nearly edge-on stream.
        // This curve is a quotation of the opening outline, not another horizon.
        float arcWeight=main?step(.701,r.w)*align:0.;
        float lens=.254+.147*u+.019*wind;
        vec3 orbit3=vec3(lens*cos(angle)+.028,lens*sin(angle)*.969,lens*-.49);
        orbit3.xy=turn(roll)*orbit3.xy;
        petal=mix(petal,orbit3,arcWeight);
        float feather=.002+.007*(1.-ring)+dust*.066*pow(k.y,2.);
        loc=origin+radial*(petal+(k.xyz-.5)*feather);
        float leading=.5-.5*cos(angle);
        float sideLight=.23+2.19*pow(leading,3.8);
        float rim=bell((radius-.31)*6.52);
        float embers=bell(sin(11.9*radius+strand*.51+wind*.44)*7.);
        float speck=.21+.38*ring+.97*wick+.56*embers+.79*gem;
        float mist=.69+.65*wind+.57*strand;
        float intensity=speck*max(.094,mist)*(.37+.69*rim);
        intensity*=(1.-smoothstep(.72,1.19,radius))*smoothstep(.014,.18,radius);
        intensity*=mix(1.,sideLight,align);
        if(main){
            float hatch=bell(13.*sin(25.*u+4.3*strand+1.3*wind));
            float glow=bell(9.*sin(2.1*fiber+1.29*strand-1.42*wind));
            intensity*=.51+2.18*hatch+1.67*glow;
        }
        intensity*=mix(1.,.042+2.24*smoothstep(-.24,.24,sin(angle)),arcWeight);
        // Two moving overdensities and finer orbiting streaks carry the
        // motion through the slow camera turn. They share the launch phase.
        float caustic=bell(sin(.5*(angle-drift+.46))*3.89);
        float thread=bell(sin(12.*u+.31*wind+.67*strand)*11.);
        float dark=1.-.84*bell((radius-.20)*12.)*align;
        intensity*=mix(1.,dark*(.69+caustic*2.7+.84*thread),main?memory:0.);
        float hot=.5+.5*side;
        float chroma=sat(.19*wind+hot+.11*strand+.133);
        float amber=main?.83*align:.24*align;
        dye=mix(mix(blue,vec3(.16,.76,.98),wick),gold,mix(chroma,1.,amber));
        dye=mix(dye,vec3(1.,.122,.017),amber*(1.-leading)*.71);
        white=.014+.17*gem+.099*wick+.31*rim*leading*memory;
        float mass=main?(.00082*pow(scale,2.035)):(.051+.048*rank+.015*g.z);
        lum=mass*intensity;
        if(!main)lum*=.41+2.*smoothstep(.02,.77,g.x);
        soft=abs(loc.z)*2.1;
    }
    vec3 physical=loc*scale;
    // The lens moves from the pair to a comoving observer between eddies.
    float drift=.17*bell((t-30.)/3.62);
    physical.xz=turn(drift)*physical.xz;
    float depth=max(.18,1.-physical.z*.32);
    float mag=1./depth;
    float distanceFade=(1.-smoothstep(1.4,2.46,abs(physical.z)))*smoothstep(.17,.56,depth);
    float defocus=2.1*physical.z*physical.z+.57*soft+2.6*dust*k.y;
    float diameter=(1.34+.87*gem+defocus+.041*scale)*min(mag,2.);
    size=clamp(diameter*px/864.,1.52,18.);
    float shimmer=.7+.3*cos(1.73*clock+38.5*h.w);
    vec3 colour=mix(dye,vec3(1.,.89,.774),sat(white));
    float rise=1.+3.69*bell((t-27.87)/1.44)+1.83*bell((t-31.71)/1.38)+.76*smoothstep(31.,36.,t);
    float amount=lum*(.17+2.17*pow(k.x,4.))*(.96+13.*gem*shimmer);
    light=colour*amount*rise*distanceFade*pow(px/540.,2.)*pow(2.32/size,2.)*mag*mag;
    return vec3(physical.xy,depth);
}
`;
