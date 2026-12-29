// The gilded bird is carved into the stem. The scrollwork and the
// smaller feathers continue the white stripe along the side of the hull.
const Keel=(()=>{
    const {sin,cos,PI,tau,abs,max,min,s,mix,clamp,rnd,put,alpha,draw:D,stroke:L,spot:E,
        box:B,ramp:R,glow,plate,noise,fbm,dab,scumble}=Gouache;
    const ink='#362033',umber='#72302c',blue='#20344a',wood='#995131',gold='#ffd581',milk='#fff2b3';
    const {edge,metal}=Postern;
    const {bead,spar,cord}=Rig;
    function feather(c,x,y,k,tilt){
        put(c,x,y,k,tilt);
        const d='M4 0Q-30 20 -74 9Q-117 -1 -168 -24Q-104 -11 -72 -17Q-24 -22 4 0';
        D(c,d,R(c,-69,-15,-74,15,'#fff9c6','#ffe091','#d78b37','#8c4230'),umber,1.3);
        L(c,'M-147 -20Q-78 -5 -50 -9Q-21 -10 -4 -4','#fff4ba',1.68);
        L(c,'M-143 -19Q-54 8 -20 1','#af5c2c',1.14);
        L(c,'M-110 -12l10 -.4M-94 -9l13 -2M-84 -4l13 -3M-68 -4l11 -2M-51 -4l8 -3','#ffe790',1.3);
        c.restore();
    }
    function gull(c){
        // Two separate wings behind the neck and above the gilded trail.
        put(c,463,-74);
        const carving=R(c,-58,-42,-19,44,'#ffd582','#ffffd0','#ffd074','#b65727','#7d302b');
        D(c,'M-77 -5Q-71 -74 -115 -99Q-29 -84 3 -23L-6 14Z',carving,ink,1.8);
        for(let i=0;i<5;i++)feather(c,-8-i*4,-19+i*7,.84-.085*i,.477-.09*i);
        const d='M-163 57Q-75 22 -61 -5C-51 -19 -31 -24 -8 -23Q1 -22 15 -38Q38 -62 62 -35L65 -27Q62 -11 46 -7C28 -2 39 22 5 35C-37 52 -48 32 -97 60Q-143 86 -210 73Z';
        D(c,d,carving,ink,2.1);
        D(c,'M-108 50Q-9 24 6 6Q10 -13 45 -14C19 -2 30 12 4 24Q-11 38 -54 34L-131 66Z','#a14c2b');
        D(c,'M-103 61Q-74 36 -39 37Q8 38 25 3Q10 32 -8 34Q-99 54 -103 61','#ffc65c');
        L(c,'M-94 32Q-75 27 -54 -11Q-29 -32 0 -25Q35 -68 58 -34','#fff7cc',2.93);
        L(c,'M-16 5Q-1 -16 13 -15L4 -11Q22 -11 28 -22M-7 11Q10 5 16 -2','#f8c166',1.86);
        D(c,'M53 -29Q83 -25 96 -11Q102 -5 100 0L91 -6Q77 -13 53 -16Q47 -20 53 -29Z',
            R(c,70,-29,66,-10,'#fff0a1','#ffa535','#cb5328'),ink,1.73);
        D(c,'M50 -16Q65 -19 94 -6Q65 -6 46 -10Z','#9a3823',umber,.84);
        L(c,'M53 -25Q75 -24 94 -9','#fff1a7',1.51);
        E(c,60,-22,2.5,1.16,umber,.16);
        E(c,35,-29,9.3,8.2,'#ac632d',-.38);
        E(c,35,-30,8.2,7.3,milk,-.31);
        E(c,36,-29,5.91,6.1,ink);E(c,36,-28,3.8,4.1,'#482930');
        E(c,38,-32,1.9,1.71,'#ffffe1');
        L(c,'M22 -34Q33 -44 45 -37M22 -26Q31 -19 43 -23',umber,1.41);
        for(let j=0;j<4;j++)L(c,`M${13-j*5} ${-28+4*j}q4 -4 8 -3`,'#b66936',.82);
        D(c,'M-24 24Q-145 38 -205 -76Q-173 -61 -129 -58Q-20 -66 -24 24',
            R(c,-91,-67,-113,1,'#ffec9e','#bd5327','#78282c'),ink,1.8);
        for(let i=0;i<5;i++){
            const a=-52+i*6,b=-85+i*3;
            L(c,`M${b-72} ${a-9}Q${b} ${a-17} -42 -10`,umber,2);
            L(c,`M${b-71} ${a-10}Q${b} ${a-19} -42 -11`,gold,1.41);
        }
        feather(c,-26,-4,1.146,.23);
        for(let i=0;i<7;i++)feather(c,-33-i*5,10+i*3,1.143-i*.043,.328-.077*i);
        D(c,'M-116 -24Q-73 -24 -51 -15C-28 -4 -22 -21 -7 -12Q6 1 -11 13Q-31 31 -77 14L-59 8Q-84 10 -99 -9L-70 -4Z',carving,umber,1.6);
        for(let i=0;i<4;i++){
            const x=-35-i*10,y=-9+i*6;
            L(c,`M${x} ${y}q11 13 32 7q-14 16 -43 4`,umber,1.23);
            L(c,`M${x} ${y-1}q11 12 32 7`,milk,1.73);
        }
        L(c,'M-182 74C-112 65 -129 20 -80 35Q-55 44 -79 62Q-90 69 -94 55Q-96 47 -84 48',ink,9.6);
        L(c,'M-182 74C-112 65 -129 20 -80 35Q-55 44 -79 62Q-90 69 -94 55Q-96 47 -84 48',gold,5.9);
        L(c,'M-162 70Q-145 67 -120 43M-91 35Q-74 34 -73 45',milk,1.83);
        c.restore();
    }
    function lamp(c,x,y,k){
        put(c,x,y,k);
        D(c,'M0 -43L21 -23L14 0L0 11L-15 0L-21 -23Z',metal(c,-16,-7,34,11),ink,2);
        D(c,'M-17 -23L17 -23L12 -3H-13Z','#ffba41',ink,1.42);
        D(c,'M-12 -20L2 -20L1 -5H-11Z','#fff2ab');
        L(c,'M2 -22L2 -2M-6 -33H9M16 -16L-17 -16',umber,1.8);
        bead(c,0,-42,5);glow(c,0,-14,51,'#ffb537b7');c.restore();
    }
    function rail(c,a,b,y,h,n,dy){
        const top=i=>[mix(a,b,i),y+dy*i+9*sin(i*PI)];
        for(let i=0;i<=n;i++){
            const [x,t]=top(i/n);
            L(c,`M${x} ${t}v${h+6}`,ink,5.1);
            L(c,`M${x+1} ${t}v${h+4}`,'#de8642',2);
            if(i%4===0)bead(c,x,t-2,4.2);
        }
        for(const z of [0,h*.54]){
            const pts=Array.from({length:31},(_,j)=>{const [x,v]=top(j/30);return [x,v+z]});
            L(c,'M'+pts.join('L'),ink,5.41);
            L(c,'M'+pts.join('L'),gold,1.95);
        }
    }
    function cabin(c){
        D(c,'M-469 -141L-453 -186L-350 -167L-335 -112Z',wood,ink,2.12);
        for(let i=0;i<5;i++){
            const x=-450+20*i,y=-175+i*3.2;
            B(c,x,y,15,28,ink);B(c,x+2,y+2,11,23,'#febf5c');
            D(c,`M${x+3} ${y+2}h7l-6 18Z`,milk);
            L(c,`M${x+7} ${y}v27m-6 -14h12`,umber,1.6);
        }
        D(c,'M-465 -195L-336 -177L-332 -164L-472 -183Z',metal(c,-416,-189,0,15),ink,2.1);
        rail(c,-459,-358,-210,23,8,13);
        lamp(c,-448,-198,.73);
        rail(c,-342,-190,-161,39,9,47);
        rail(c,-190,151,-112,46,16,1);
        rail(c,151,344,-111,48,12,-31);
        for(let j=0;j<6;j++){
            const x=88+j*42,y=-89-j*7;
            B(c,x,y,41,26,ink);B(c,x+1,y+1,36,24,'#c87239');
            L(c,`M${x} ${y}l34 19m-30 1l27 -19`,umber,2.7);
            L(c,`M${x} ${y}l33 18`,gold,1.3);
        }
    }
    function planks(c){
        const r=rnd('teak');
        const shell='M-495 -155C-209 -48 134 -42 466 -121L441 -77Q411 12 296 65C126 124 -286 101 -346 56Q-421 26 -478 -27Z';
        D(c,shell,R(c,-66,-119,-69,95,'#0e2036','#294659','#246065','#15203b','#0e1930'),ink,4.27);
        c.save();c.clip(new Path2D(shell));
        D(c,'M-501 -59Q-132 92 451 -42L443 189H-488Z',
            R(c,70,-16,71,98,'#a34425','#df6230','#923125','#482235'));
        for(let j=0;j<19;j++){
            const y=-146+j*12.7;
            const key=`M-500 ${y}Q-100 ${y+167} 497 ${y+30}`;
            L(c,key,'#372333ab',2.07);
            L(c,`M-500 ${y+1.6}Q-100 ${y+168} 497 ${y+31.7}`,'#f9b16453',1.17);
            for(let i=0;i<10;i++){
                const v=i/10+.04*(j%2),x=-500+800*v+197*v*v;
                const z=y+334*v-304*v*v;
                L(c,`M${x} ${z}l4 14`,'#2616309e',1.36);
                E(c,x+6,z+5,1.17,1.5,'#ffb950ad');
            }
        }
        for(let j=0;j<15280;j++){
            const x=r()*963-490,y=239*r()-143;
            dab(c,x,y,.3+13*r()**5,.27+r()**3*1.14,j%3?'#1e163646':'#ffb73a4a',-.00069*x);
        }
        for(const [path,size] of [['M-490 -136C-207 -38 157 -33 470 -114',9.4],
            ['M-505 -54C-255 20 62 37 459 -55',7.4],['M-499 -44C-238 38 76 41 435 -44',3.3]]){
            L(c,path,ink,size+3.46);L(c,path,gold,size);L(c,path,'#ad6131',.47*size);
        }
        for(let i=0;i<15;i++){
            const x=-410+49*i,y=-29-.00027*x*x+.016*x;
            put(c,x,y,1,-.00056*x+.014);
            E(c,1,3,14,14,ink);
            E(c,0,0,13,13,metal(c,-8,-7,14,22));
            E(c,0,0,9,9,ink);E(c,1,-1,7,7,R(c,-2,-9,4,6,'#ffe381','#ffa237','#b35222'));
            E(c,3,-4,2.4,1.94,milk);L(c,'M-6 3L6 -3',umber,1.15);
            for(let j=0;j<6;j++)E(c,11*cos(j*PI/3),11*sin(j*PI/3),1,1,ink);
            c.restore();
        }
        D(c,'M-184 23Q162 99 359 -49Q337 0 306 34Q104 126 -232 85Z','#26194053');
        for(let j=0;j<15;j++){
            const x=-397+53*j,y=31-.00047*x*x;
            L(c,`M${x} ${y}l10 34`,'#471c29a8',3);
        }
        c.restore();
        L(c,'M-490 -153C-209 -48 134 -42 466 -121',ink,5);
        L(c,'M-490 -154C-209 -49 134 -43 466 -122',gold,2.75);
        D(c,'M-361 -11Q-299 31 -80 21Q-292 43 -361 -11Z','#f3ab43',ink,1.36);
    }
    function carving(c){
        cabin(c);
        spar(c,292,-74,621,-216,15);
        for(let j=0;j<6;j++){
            const x=555+j*8,y=-188-3.5*j;
            L(c,`M${x} ${y-7}l7 14`,ink,2.4);
            L(c,`M${x+1} ${y-7}l7 14`,gold,.75);
        }
        cord(c,[618,-212],[438,-68],11,2.9);
        cord(c,[580,-194],[374,-33],18,1.8);
        cord(c,[512,-170],[364,-3],13,2.42);
        planks(c);
        D(c,'M430 -93Q434 -53 405 -40Q317 -19 246 -34Q305 4 340 9L285 12Q365 33 419 -37L453 -71Z','#230f2e93');
        gull(c);
        lamp(c,305,-139,.91);
        // Flat brass shoes protect the lowest turn of the keel.
        L(c,'M-298 74Q-78 110 169 89Q257 82 297 64',ink,4);
        L(c,'M-291 73Q-41 112 176 87Q256 82 295 63','#df8036',1.63);
        c.save();c.globalCompositeOperation='source-atop';
        const r=rnd('tool marks');
        for(let j=0;j<3200;j++){
            const x=260+r()*290,y=-160+r()*162;
            dab(c,x,y,.23+r()**3*3,.16+.51*r(),j%2?'#59221c2b':'#ffeeaa45',-.12+.27*cos(.044*x+.026*y));
        }
        c.restore();scumble(c,1.74,1.34);
    }
    function draw(g,t,near){
        Rig.sails(g,t,false);
        plate(near?'carved schooner':'mail packet',-524,-268,1172,406,near?3.5:1.55,carving).draw(g);
        for(const [x,y,z] of [[307,-151,97],[-443,-209,61],[399,-44,81]]){
            glow(g,x,y,z,'#ff962863');
        }
        alpha(g,s(.73,.97,cos(3.12*t)),()=>Harbour.gold(g,502,-106,6.41));
    }
    return {draw,carving};
})();
