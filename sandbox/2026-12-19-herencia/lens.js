// Starlight for the opening, and emissivity of the exterior disk.
const ExteriorLight = SpinLaw+`
#define TIME uA[11]
#define SPIN uA[0]
#define CEN vec2(uA[1],uA[2])
#define ROLL uA[3]
#define INC uA[4]
#define OBS uA[5]
#define DIM uA[6]
#define OUTER uA[7]
#define INNER uA[8]
#define EVENT uA[9]
#define ISCO uA[10]
#define SHUTTER uA[11]
float sq(float x){return x*x;}
float gauss(float x){return exp(-x*x);}
float power(float a,float b){return pow(max(a,0.),b);}
float flakes(vec3 q){
    float a=.54,r=0.;
    for(int k=0;k<6;k++){
        r+=a*noise(q);
        q=q*2.081+vec3(15.1,8.2,2.);
        q.xy=rot(.36)*q.xy;
        a*=.503;
    }
    return r;
}
vec4 plasma(float r,float a,float g){
    float lr=log(r*.5);
    float speed=10./(r*sqrt(r)+SPIN);
    // Turbulence advected by a prograde flow with an art-directed time scale.
    float turn=a-diskDrift(r,SPIN,TIME);
    vec2 u=vec2(cos(turn),sin(turn));
    float orbit=a-TIME*(.41+speed*.79)+.39*speed*sin(TIME*.61);
    vec2 v=vec2(sin(orbit),cos(orbit));
    float low=fbm(vec3(u*2.4,lr*5.+.16*TIME));
    float side=lr*32.+2.59*low+.35*sin(5.*turn+lr*18.)+.31*TIME;
    float band=flakes(vec3(u*1.8+3.*low,side));
    float grain=flakes(vec3(v*6.+1.63*band,side*2.67));
    float lanes=noise(vec3(u*3.1,side*4.3+.8*band));
    float falls=sin(side*4.4+.84*band+1.1*grain);
    float t=.39*low+.36*band+.16*grain+.09*lanes;
    float walls=smoothstep(ISCO,ISCO+.51,r)*(1.-smoothstep(17.,48.,r));
    float envelope=.78*pow(4.5/r,2.72)*walls;
    float heat=exp(9.68*(t-.51))*(.67+.55*lanes+.25*falls);
    float ripple=gauss((r-(ISCO+.45+max(0.,-EVENT)*7.4))/.89)*gauss(EVENT/.79)*(1.-smoothstep(.0,.21,EVENT));
    float intensity=envelope*heat*(.061+.94*DIM*DIM+1.6*ripple)*pow(g,4.);
    intensity=12.*(1.-exp(-intensity/12.));
    float temperature=(1250.+3350.*pow(5.5/r,.72)*(.50+.84*t))*g;
    vec3 ember=blackbody(temperature)*mix(vec3(1.05,.38,.15),vec3(1.,.82,.64),smoothstep(.15,2.,intensity));
    float opacity=walls*(.64+.35*smoothstep(.22,.6,band));
    return vec4(intensity*ember,opacity);
}
`;
