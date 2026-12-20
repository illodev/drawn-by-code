// Two conjugate surfaces. A point and its partner have the same material
// coordinates. Selecting the side changes the sign, the colour and its power.
globalThis.PairedFields=`
vec3 sweep(vec3 q,float side,float t,float field){
    float x=q.x,z=q.z;
    float ripple=wave(vec3(x*2.85+.22*t,z*2.3,.3*t));
    float flow=.061*cos(3.2*x+.61*t+.83*z)+.045*sin(x*5.7+z*2.7+.51*t);
    float lift=.041*sin(2.6*x+2.03*z-.9*t)+.06*ripple;
    float y=(.193+lift*field)*side + (flow+.065*ripple)*field + q.y;
    vec3 sheet=vec3(x+.056*ripple*field,y,z);
    sheet.yz=turn(.094*sin(t*.71)*field)*sheet.yz;
    sheet.xy=turn(.094*sin(t*.54+1.3)*field+.046)*sheet.xy;
    return sheet;
}
vec3 paired(float t,float a[32],out vec3 light,out float size){
    uint id=uint(gl_VertexID), i=ih((id>>1)*23u+371u);
    vec4 r=vec4(rnd(i),rnd(i+1u),rnd(i+2u),rnd(i+3u));
    vec4 h=vec4(rnd(i+5u),rnd(i+7u),rnd(i+9u),rnd(i+11u));
    vec4 k=vec4(rnd(i+12u),rnd(i+13u),rnd(i+15u),rnd(i+17u));
    float s=(id&1u)==0u?1.:-1.;
    float d=a[25],x0=a[26],dir=a[27],z0=a[28],b=a[29],envelope=a[30];
    float power=s>0.?a[31]:1.-a[31];
    float field=smoothstep(3.2,7.26,t),ignite=smoothstep(1.46,4.7,t);
    float dust=step(.73,h.x);
    float x=3.82*(r.x-.5),z=2.22*(r.y-.5);
    float spread=.006+.12*dust*h.y*h.y;
    float amount=0., flame=0., spark=spow(h.z,19.);
    float blur=dust*3.1*h.y;
    vec3 point;
    vec3 copper=vec3(1.,.276,.065),ice=vec3(.064,.55,1.);
    vec3 dye=s>0.?copper:ice;
    if(id<1769472u){
        float band=step(.64,k.z);
        z=mix(z,(floor(z*48.)+.006*r.z)/48.,band);
        float drift=wave(vec3(x*2.+t*.26,z*2.,.34*t));
        float w=wave(vec3(x*3.62+.26*drift,z*3.1+.36*t,.71*t));
        float silk=bell(5.*sin(18.*z+1.07*drift+1.54*w+.4*t));
        float pulse=bell(5.*sin(3.62*x+.43*w-2.95*t+2.3*z));
        float radial=length(vec2(x-x0,z-z0));
        float phase=d+s*dir*.29;
        float echo=bell(25.*(radial-max(0.,phase)*.72))*smoothstep(-.04,.09,phase);
        float lobe=bell(radial*5.);
        float front=echo*envelope;
        float rain=1.-smoothstep(.46,1.1,abs(z));
        float y=.049*w*field+(k.x-.5)*spread+.044*front;
        y+=.018*field*sin(10.*x+7.*z+drift-t);
        point=sweep(vec3(x,y,z),s,t,field);
        float weave=(.073+.25*silk+.089*pulse+.12*band+.08*spow(w+.28,2.))
                     *(.45+.93*spow(.5+.5*drift,2.));
        float subphase=fract(h.w+t*(.52+.57*k.x))-.5;
        float hiss=bell(14.*(subphase+s*.085))*spow(k.z,27.);
        float base=field*weave*(.33+.94*power);
        float impact=front*(.094+.67*silk+.14*band)*(.27+.91*power);
        amount=rain*(.19+1.19*pow(r.w,4.))*(base+impact+envelope*power*lobe*.97);
        amount*=.47*(1.+8.*spark);
        amount+=.47*ignite*hiss*(3.+8.*spark)*rain;
        flame=.39*front+.083*silk+.44*spark+.47*hiss;
        dye=mix(dye,s>0.?vec3(.87,.083,.012):vec3(.025,.075,.6),sat(.51+.57*w-.62*pulse));
    }else{
        // Spherical wave packets on both sheets. The pair always shares one
        // brightness budget, even as the leading edge changes direction.
        float angle=TAU*h.y+dir*t*.74;
        float radius=.011+.16*pow(r.y,2.);
        float wing=step(.76,r.z);
        float q=wave(vec3(2.*orbit(angle),4.*radius+.57*t));
        angle+=14.*radius+.39*q;
        float wake=.27*max(0.,d+dir*s*.37);
        float ring=step(.63,r.x);
        radius=mix(radius,(.052+wake)*(.91+.25*q)+.006*(k.y-.5),ring);
        vec2 trail=radius*orbit(angle);
        float y=.14*trail.y+.018*q+.008*(r.z-.5);
        float bridge=step(.68,h.x);
        float run=smoothstep(0.,1.,r.w);
        float a0=2.75*run+2.31*d;
        float prop=smoothstep(.04,.96,b);
        float strength=bell((run-prop)*4.7);
        float surf=s;
        if(bridge>.5){
            float arc=sin(PI*run);
            surf=dir*(1.-2.*run);
            trail=trail*(.15+.43*wing)+vec2(.056*sin(a0+.73),.073*cos(a0))*arc;
            y*=.43;
        }
        point=sweep(vec3(x0+trail.x,y,z0+.73*trail.y),surf,t,field);
        float pen=bell(sin(angle*3.7+.41*q+1.37*d)*6.7);
        float sideGlow=.18+2.12*pen+.43*wing+.23*ring;
        amount=(.18+.82*r.w*r.w)*power*sideGlow*(.074+.89*spark);
        if(bridge>.5){
            amount=bell(d*3.23)*(.037+1.63*strength)*(.024+.34*spark)*(.21+.79*wing);
            dye=mix(ice,copper,surf*.5+.5);
        }
        amount*=envelope*(.6+.53*ignite);
        flame=.12+.4*spark+.27*pen+.4*strength*bridge;
        blur*=.49;
    }
    float mag=3.35/(3.35-point.z);
    float diameter=(1.68+blur+1.09*spark+2.2*point.z*point.z)*mag;
    size=max(1.54,diameter*px/864.);
    vec3 col=mix(dye,vec3(1.,.971,.886),sat(flame)*.8);
    light=col*amount*pow(px/540.,2.)*pow(2.32/size,2.)*mag*mag;
    return vec3(point.xy,1./mag);
}
`;
