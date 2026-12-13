// Pelagic · a little copperplate print for the front page.
// Each pair of rails describes a surface. A pen travels along the grain of
// the skin between them. The finished plates are kept for the swim cycle.
function pelagic(canvas) {
    const { sin, cos, PI, floor, pow, min, max } = Math;
    const turn = 2 * PI, paper = '#fff9e9', ink = '#0c0e11', red = '#ff5739';
    const width = 1000, height = 720;
    const pixel = min(2, max(1, canvas.width / width));
    const screen = canvas.getContext('2d');
    let g, seed = 1648;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const mix = (a,b,t) => a + t*(b-a);
    const plate = (paint) => {
        const c = document.createElement('canvas');
        c.width = width * pixel;
        c.height = height * pixel;
        g = c.getContext('2d');
        g.scale(pixel,pixel);
        g.lineCap = 'round';
        paint();
        return c;
    };
    function dot(x,y,r,alpha=1,color=paper) {
        g.globalAlpha = min(1,max(0,alpha));
        g.fillStyle = color;
        g.beginPath();
        g.arc(x,y,r,0,turn);
        g.fill();
    }
    function line(path,size=1,opacity=1,color=paper,fill) {
        const p = new Path2D(path);
        g.globalAlpha = opacity;
        if (fill) { g.fillStyle=fill; g.fill(p); }
        if (size) {
            g.strokeStyle = color;
            g.lineWidth = size;
            g.stroke(p);
        }
    }
    // A Catmull-Rom spline through hand-placed anatomical landmarks.
    function rail(coords) {
        const last=coords.length/2-1;
        return t => {
            const f = max(0,min(1,t))*last, i = min(last-1,floor(f)), u=f-i;
            const channel = k => {
                const a=coords[2*max(0,i-1)+k], b=coords[2*i+k];
                const c=coords[2*i+2+k], d=coords[2*min(last,i+2)+k];
                return b+u*.5*((c-a)+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
            };
            return [channel(0),channel(1)];
        };
    }
    const surface = (a,b) => {
        const top=rail(a), bottom=rail(b);
        return (u,v) => {
            const p=top(u), q=bottom(u);
            return [mix(p[0],q[0],v),mix(p[1],q[1],v)];
        };
    };
    function section(shape,v,start=0,end=1,steps=110,jitter=0) {
        const p = new Path2D();
        for (let j=0;j<=steps;j++) {
            const [x,y]=shape(mix(start,end,j/steps),v);
            p.lineTo(x,y+jitter*(rand()-.5));
        }
        return p;
    }
    function skin(shape,rows,light,grain=1) {
        const edge = new Path2D();
        for (let i=0;i<=320;i++) edge.lineTo(...shape(i<=160?i/160:2-i/160,i<=160?0:1));
        edge.closePath();
        line(edge,1.3,1,paper,ink);
        g.save();
        g.clip(edge);
        for(let i=0;i<rows;i++){
            const v=(i+rand()*.45)/rows;
            line(section(shape,v,0,1,160,.8*grain),.42+rand()*.53, .07+.32*rand());
            let u=rand()*.03-.03;
            while(u<1) {
                const end = min(1,u+.006+rand()*.103);
                const l=light((end+u)/2,v);
                const thickness = (.28+rand()*.85)*(.4+1.6*l);
                line(section(shape,v,u,end,12,grain*.95),thickness,min(1,(.22+rand()*.92)*l));
                u=end+rand()*.005;
            }
        }
        for(let i=0;i<rows*34;i++) {
            const u=rand(),v=rand(),[x,y]=shape(u,v);
            dot(x,y,rand()*.88*grain,rand()*.8,rand()<.52?ink:paper);
        }
        g.restore();
    }

    const farFin = plate(() => {
        const fin = surface(
            [344,363, 312,420, 279,484, 270,512, 258,542, 260,565],
            [386,382, 352,461, 326,502, 306,521, 292,541, 260,565]);
        skin(fin,37,(u,v)=>.15+.66*v*v+.25*sin(20*u*v));
    });
    const body = plate(() => {
        // Tail flukes, dorsal fin, then the back. The lower rail follows
        // the mouth as far as the eye and the lateral line thereafter.
        const farFluke = surface(
            [844,269, 823,191, 791,155, 737,138, 685,96],
            [832,271, 776,247, 723,206, 699,157, 685,96]);
        skin(farFluke,33,(u,v)=>.35+v*v*.7+.38*sin(6*u-2*v));
        const fluke=surface(
            [832,260, 863,211, 900,181, 934,174, 977,144],
            [835,276, 883,261, 927,232, 955,196, 977,144]);
        skin(fluke,41,(u,v)=>.47+.4*cos(6*v+3*u)+.25*u);
        line('M611 340 Q638 350 674 322 Q682 318 678 325 Q656 352 700 365Z',1.2,1,paper,ink);
        for(let i=0;i<14;i++)line('M627 352 Q657 '+(346-i)+' 674 '+(327+i*2),.65,.42);
        const seam = [88,201, 165,232, 241,266, 301,322, 351,350, 454,376, 566,396, 681,400, 769,371, 820,317, 840,263];
        const back = surface(
            [88,201, 136,179, 228,172, 323,182, 431,224, 522,277, 600,330, 679,356, 758,349, 808,311, 836,256],seam);
        skin(back,96,(u,v)=> .14+.9*pow(1-v,4)+.44*pow(cos(9*u+3*v),4)+.22*v);
        // Faint scars and the light catching the tubercles of the rostrum.
        for(let i=0;i<115;i++){
            const u=rand()*.62, v=rand()*.92;
            line(section(back,v,u,u+.004+.043*rand(),8,1.4),rand()*1.25,rand()*.7);
        }
        for(let i=0;i<42;i++){
            const u=.025+rand()*.28, v=rand()*.77;
            const [x,y]=back(u,v),r=.9+rand()*2.7;
            dot(x,y,r,.84,ink);
            dot(x-.3,y-r*.4,r*.65,.82);
            dot(x+.5,y,r*.54,1,ink);
        }
        for (let i=0;i<410;i++) {
            const u=rand()*.81+.02, v=rand()**3;
            dot(...back(u,v),rand()*1.6+.1,rand()*.86);
        }
        // Throat pleats spread from the lip, then converge under the fin.
        const belly = surface(seam,
            [88,201, 104,258, 153,309, 218,356, 300,403, 413,441, 542,447, 689,420, 784,380, 835,320, 847,260]);
        skin(belly,53,(u,v)=>.52+.44*sin(PI*v)+.19*cos(u*18+v*5));
        for(let i=1;i<17;i++){
            const v=i/17;
            line(section(belly,v,0,.58,116,.36),2.6,.98,ink);
            for(let k=0;k<32;k++) {
                const a=.58+k*.0075;
                line(section(belly,v,a,a+.0075,2,.24),2.6-.075*k,.94-.027*k,ink);
                line(section(belly,v+.016,a,a+.0075,2,.38),1.25,.84-.024*k);
            }
            line(section(belly,v+.016,0,.58,144,.38),1.25,.84);
        }
        line(section(back,1,0,.404),6,1,ink);
        line(section(back,1,0,.401),1.35,.8);
        line('M89 197 Q154 215 240 261 Q286 293 316 332',2,.95);
        for(let i=0;i<120;i++){
            const [x,y]=belly(.008+rand()*.22,rand()*.3);
            dot(x,y,rand()*2.9,.75,rand()<.7?paper:ink);
        }
        // Eye, lid and socket.
        line('M319 335 Q342 315 376 338 Q352 351 319 335',1,.98,ink,ink);
        line('M309 325 Q338 306 393 333 M320 340 Q343 355 381 342 M334 348 Q365 358 391 344',1,.74);
        line('M327 333 Q345 321 361 334 Q346 342 327 333',1.7,1,paper);
        dot(346,332,7.3,1,paper);
        dot(346,332,5.6,1,ink);
        dot(344,330,2.1);
        for(let i=0;i<180;i++){
            const a=rand()*turn,r=rand()**2;
            dot(407+cos(a)*r*38,358+sin(a)*r*22,rand()*1.55,rand());
        }
    });
    const wing = plate(() => {
        const fin=surface(
            [390,355, 437,344, 488,366, 539,410, 582,462, 633,513, 694,552, 727,576],
            [390,355, 425,403, 468,447, 502,477, 554,521, 610,552, 674,574, 727,576]);
        for(let i=0;i<6;i++)line(section(fin,1,0,.33),18-i*2,.24,ink);
        skin(fin,47,(u,v)=>.18+.46*pow(1-v,2)+.4*pow(sin(u*8+v*2),4)+.39*u);
        for(let i=0;i<1000;i++){
            const u=rand()*.88+.08,v=1-pow(rand(),3)*.65;
            dot(...fin(u,v),rand()*2.25,rand()*.98,rand()<.84?paper:ink);
        }
        for(let i=0;i<19;i++) {
            const u=.04+.89*i/19;
            line(section(fin,.985,u,u+.021,12,2.7),2+rand()*2,.94);
        }
        line('M375 361 Q413 337 459 350 M391 365 Q429 340 471 358',1.3,.73);
    });
    function printSun(color) {
        const savedSeed = seed;
        seed = 2777;
        const disc = plate(() => {
            dot(452,295,227,1,color);
            g.globalAlpha=1;
            const tint=g.createLinearGradient(420,65,420,535);
            tint.addColorStop(0,'#ffffff16');
            tint.addColorStop(.8,'#07000819');
            g.fillStyle=tint;
            g.fill();
            // Grain is static. Do not generate noise in the animation loop.
            const size=floor(456*pixel), x=floor(224*pixel), y=floor(67*pixel);
            const img=g.getImageData(x,y,size,size);
            for(let i=0;i<img.data.length;i+=4) {
                const n = (rand()-.5)*36;
                img.data[i]+=n;
                img.data[i+1]+=n;
                img.data[i+2]+=n;
            }
            g.resetTransform();
            g.putImageData(img,x,y);
        });
        seed = savedSeed;
        return disc;
    }
    let color=red, sun=printSun(color);
    const orbit = (a,rx,ry,angle) => {
        const x=cos(a)*rx,y=sin(a)*ry;
        return [462+x*cos(angle)-y*sin(angle),305+x*sin(angle)+y*cos(angle)];
    };
    const stars = plate(() => {
        for(let i=0;i<1400;i++){
            const x=rand()*width,y=rand()*height;
            const fade=min(1,x/150,(height-y)/130,y/70);
            dot(x,y,.28+rand()**5*1.22,rand()*.76*fade);
        }
    });
    const rings = plate(() => {
        for (const [rx,ry,angle,alpha,dash] of [[450,112,-.41,.53,0],[420,166,-.54,.46,4],[283,282,0,.46,3],[484,82,-.35,.27,0]]) {
            const p=new Path2D();
            p.ellipse(462,305,rx,ry,angle,0,turn);
            g.setLineDash(dash?[1,dash]:[]);
            line(p,.8,alpha);
        }
        g.setLineDash([]);
    });
    const starPoints = [[115,400,9],[764,87,7],[695,229,13],[808,465,9],[382,558,6],[217,100,6],[66,297,5],[632,75,4],[143,562,4],[928,352,5]];
    function gleam(x,y,r) {
        g.save();
        g.translate(x,y);
        g.scale(r,r);
        line('M0 -1.32 Q.05 -.08 1 0 Q.05 .08 0 1.32 Q-.05 .08 -1 0 Q-.05 -.08 0 -1.32',0,1,paper,paper);
        g.restore();
    }
    function flipper(c,x,y,angle) {
        g.save();
        g.translate(x,y);
        g.rotate(angle);
        g.drawImage(c,-x,-y,width,height);
        g.restore();
    }
    return function draw(t,dx=0,dy=0,settings={}) {
        if(settings.sun && color!==settings.sun) {
            color=settings.sun;
            sun=printSun(color);
        }
        const wave=turn*t/12;
        g=screen;
        g.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
        g.clearRect(0,0,width,height);
        g.globalAlpha=1;
        g.drawImage(sun,dx*5,dy*4,width,height);
        g.drawImage(stars,0,0,width,height);
        starPoints.forEach(([x,y,r],i)=>gleam(x,y,r*(.9+.3*sin(wave*3+i*8))));
        if(settings.orbits!==false) {
            g.drawImage(rings,0,0,width,height);
            dot(...orbit(3.82+wave,450,112,-.41),5);
            dot(...orbit(.78-wave,420,166,-.54),3.7,1,color);
        }
        g.save();
        g.translate(dx*15-5*sin(wave),dy*10-12*sin(wave));
        g.translate(435,350);
        g.rotate(.034*sin(wave));
        g.translate(-435,-350);
        flipper(farFin,352,378,-.12*sin(wave));
        // A travelling wave gains amplitude towards the flukes.
        const sw=body.width;
        const hinge=floor(sw*.515);
        g.drawImage(body,0,0,hinge,body.height,0,0,width*hinge/sw,height);
        const step=max(2,floor(pixel*3));
        for(let i=hinge;i<sw;i+=step) {
            const u=(i-hinge)/(sw-hinge), y=44*u*u*sin(2*wave-3*u+3);
            const w=min(sw-i,step+1);
            g.drawImage(body,i,80*pixel,w,400*pixel,i*width/sw,y+80,w*width/sw,400);
        }
        flipper(wing,405,360,.105*sin(wave+.4));
        g.restore();
        if(settings.orbits===false) return;
        const front=new Path2D();
        front.ellipse(462,305,450,112,-.41,0,PI);
        line(front,.85,.85);
        const node=orbit(2.28+.28*sin(wave),450,112,-.41);
        dot(...node,5.5);
        dot(...node,3.8,1,color);
    };
}
