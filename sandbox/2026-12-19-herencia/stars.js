// Pick lensed star images at the last optical instant. Preserves multiple
// images of a source where the disk is translucent. No disk light or dust
// goes into the selection pass. Coordinates use an image height as one unit.
globalThis.Starlight=(()=>{
    function peaks(L){
        const {W,H}=L;
        const cv=document.createElement('canvas');
        cv.width=W;cv.height=H;
        const g=cv.getContext('2d',{willReadFrequently:true});
        const emit=Infall.replace('return mix(legacy,shifted,smoothstep(8.35,12.76,uT));',
          'return vec3(stars*sqrt(exposure));').replace('return rgb*uA[20];',
          'return escape?sky*tau:vec3(0.);');
        L.scene('stellarFlux',emit);
        const optical=Interior.optics(33);optical[18]=1;
        L.render(g,'stellarFlux',{t:20,a:optical,optics:{
            toe:.00001, exposure:1, bloom:0, ca:0, vignette:0, soften:0, grain:{amount:0}
        }});
        const data=g.getImageData(0,0,W,H).data;
        const index=[];
        for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
            const i=4*(x+y*W),v=data[i];
            if(v<2)continue;
            if(v<=data[i-4]||v<data[i+4]||v<=data[i-4*W]||v<data[i+4*W]||
               v<=data[i-4*W-4]||v<=data[i-4*W+4]||v<data[i+4*W-4]||v<data[i+4*W+4])continue;
            const offset=d=>.5*(data[i+d]-data[i-d])/(2*v-data[i+d]-data[i-d]);
            const sx=(x+.5+offset(4)-W/2)/H,sy=.5-(y+.5+offset(4*W))/H;
            const radius=Math.abs(sy-.08-.21*sx-.28*sx*sx);
            index.push({sx,sy,order:sy-.095*sx-.18*sx*sx,flux:v*Math.exp(-1.3*radius*radius)});
        }
        return index;
    }
    function make(L){
        const list=peaks(L).sort((a,b)=>b.flux-a.flux);
        if(!list.length)throw Error('Missing stellar images at the splice');
        const a=Interior.optics(33);
        const point=[a[21],a[22]];
        const origin={sx:point[0],sy:point[1]};
        const coords=new Float32Array(4096*4);
        let i=0;
        for(const side of [-1,1]){
            let part=list.filter(v=>side*(v.sx-origin.sx)>=0).slice(0,2048);
            if(!part.length)part=[{...origin,flux:1}];
            // At thumbnail resolutions several threads can share an emitter.
            while(part.length<2048)part=part.concat(part).slice(0,2048);
            const top=part[0].flux;
            part.sort((a,b)=>b.order-a.order);
            for(const [k,star] of part.entries()){
                coords[i++]=star.sx;
                coords[i++]=star.sy;
                coords[i++]=side*(k+.5)/2048;
                coords[i++]=.10+.47*Math.pow(star.flux/top,1.35);
            }
        }
        return (t,a)=>{
            const {e,s}=PulseClock;
            const arc=e(25.44,29.24,t);
            const focusX=point[0]+(-.862-point[0])*e(21.54,25.30,t)+.92*arc;
            const focusY=point[1]+(.193-point[1])*s(21.68,25.32,t)-.217*arc;
            const spin=Transit.spin;
            return {coords,uniforms:[spin,...point,focusX,focusY,arc,e(21.74,25.20,t),s(28.7,34.87,t),e(22.7,25.50,t)]};
        };
    }
    return {make,peaks};
})();
