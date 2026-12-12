// Painted Fantasy · compose the world in 1600 × 900 logical units.
// Keep clouds and pigments on still plates. Only the living edges move.
const PaintedFantasy = (() => {
    const {sin, cos, tau, box, ramp, spot, rnd, plate, dab, noise, scumble} = Gouache;
    function sky(g, t) {
        plate('day', 0, 0, 1600, 900, .65, c => {
            box(c, 0, 0, 1600, 900, ramp(c, 0, 0, 0, 840, '#17599c', '#469fd0', '#ffe6ad'));
            const r = rnd('cirrus');
            for (let j = 0; j < 74; j++) {
                const x = r()*1750, y = r()*540;
                for (let i = 0; i < 55; i++) {
                    const d = 150*(r()-.5);
                    dab(c, x+d, y-.33*d+noise(x,d*.04)*28, 2+r()*19, r()*4, '#fff0d90c', -.33);
                }
            }
            Gouache.draw(c, 'M1030 50 A70 70 0 1 0 1122 135 A65 65 0 1 1 1030 50', '#fff3cb');
            spot(c, 1172, 78, 11, 11, '#fff6ce');
            scumble(c, 1.7);
        }).draw(g);
        g.save();
        g.translate(-12*t, 0);
        plate('cumulus', -120, 0, 1960, 780, .55, c => {
            const r = rnd('tower');
            for (let i=0; i<155; i++) {
                const x = r()*1940-70;
                const z = Math.max(0, Math.abs(x-790)/790);
                const y = 520 + 200*r() - 430*z*z*r();
                const radius = 30+90*r();
                for (let j=0; j<31; j++) {
                    const a=r()*tau, d=r()*radius*.75;
                    const u=x+d*cos(a), v=y+d*sin(a), w=(.18+.41*r())*radius;
                    spot(c, u, v, w, w*.91, ramp(c,u+w*.36,v-w*.91,u-w*.31,v+w,
                        '#fff7d6','#f5d9c2','#c0c5d9','#8aaacb'));
                }
            }
            scumble(c, 9);
        }).draw(g);
        g.restore();
    }

    // The live tile only needs the part of each hill above the meadow.
    function hills(g, phase) {
        const palettes = [
            ['#377490','#528c99','#67a19e','#8aae90','#a5c183'],
            ['#20556e','#326977','#448477','#629664','#85ad52'],
            ['#174058','#1b555e','#326953','#58883f','#769f43']
        ];
        palettes.forEach((col, i) => {
            g.save();
            g.translate(-5*(i+1)*sin(phase), 0);
            plate('horizon'+i,-40,365,1680,380,.7,c => {
                const r=rnd(521+i), y=x=>510+69*i+61*sin(.005*x-i)+90*noise(x*.004,i+17);
                c.fillStyle=col[0];
                c.beginPath(); c.moveTo(-40,745);
                for(let x=-40;x<=1640;x+=5) c.lineTo(x,y(x));
                c.lineTo(1640,745); c.fill();
                for(let j=0;j<1750;j++){
                    const x=r()*1680-40, v=y(x)+r()*144, w=6+r()*14;
                    const l=2+2.7*noise(.008*x,.013*v)+1.2*noise(.04*x,.04*v);
                    spot(c,x,v,w,w*.87,col[Math.max(0,Math.floor(l-1))]);
                    for(let k=0;k<8;k++){
                        const u=(r()-.5)*w*1.7, h=(r()-.6)*w*1.4;
                        const shade=Math.max(0,Math.min(4,Math.floor(l+.8*(u-h)/w+r()*.6)));
                        dab(c,x+u,v+h,w*(.22+.5*r()),w*.31,col[shade]);
                    }
                }
                scumble(c,2.4);
            }).draw(g);
            g.restore();
        });
    }

    // The flat spot around x=720 gives four paws a common ground plane.
    const ground = x => 722 - .00012*(x-720)**2;
    function meadow(g, t, front) {
        if (!front) {
            plate('bank',0,550,1600,350,.65,c=>{
                c.fillStyle = ramp(c,0,610,0,860,"#c6ce52","#93ac39","#36622d");
                c.beginPath(); c.moveTo(0,900);
                for(let x=0;x<=1600;x+=8) c.lineTo(x,ground(x)-16);
                c.lineTo(1600,900); c.fill();
                const r=rnd('bank');
                for(let i=0;i<12500;i++){
                    const x=r()*1600, y=ground(x)+r()*300;
                    const col=Valley.field[Math.floor(3.6+4*r()+1.6*cos((y-700)*.023))];
                    dab(c,x,y,4+10*r(),1+r()*4,col,-.74);
                }
                scumble(c,2);
            }).draw(g);
            spot(g,622,719,221,24,'#163a36a6');
        }
        const r = rnd(front?'foreground':'rim');
        for(let i=0;i<670;i++) {
            const x=r()*1600, y=ground(x)+(front?16+228*r():34*r());
            const wind=.24+.20*sin(3*t-x*.012)+.07*sin(5*t-x*.02);
            const h=9+r()*31+(front?Math.max(0,Math.abs(x-745)-350)*.17:0);
            Valley.blade(g,x,y,h,1+r()*5,wind,Valley.field[Math.floor(r()*5)+(front?1:5)]);
            if(i%18===0 && (!front || y>775 || Math.abs(x-700)>380))
                Valley.flower(g,x,y,h*1.35,['#fff4cf','#ffd43e','#e8602b'][Math.floor(r()*3)],wind,.4+r()*.85);
        }
    }
    // A centred crop keeps the feet, muzzle and seed in vertical layouts.
    function frame(g, env, paint) {
        const k=Math.max(env.W/1600,env.H/900);
        g.save();
        g.translate((env.W-1600*k)/2,(env.H-900*k)/2);
        g.scale(k,k);
        g.lineCap='round';
        g.lineJoin='round';
        paint();
        Gouache.finish(g);
        g.restore();
    }
    return {frame,sky,hills,ground,meadow};
})();
