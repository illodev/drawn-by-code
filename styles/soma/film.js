// SOMA · The beating heart. Shot times are absolute, in seconds.
globalThis.SomaFilm=(()=>{
const {min,max,sin,cos,PI}=Math;
const s=(a,b,t)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
function shotAt(t) {
  function k(a,b){return s(a,b,t)}
  const explode=k(6.6,8.85)*k(12,9.55);
  const approach=k(12.,15.4);
  const dive=k(15.15,17.73);
  const yaw=-.24+1.21*k(-1.6,7.88)-.14*k(8.35,14.4);
  const pitch=-.34+.5*k(-1,6.85)-.26*k(7.43,14.);
  const roll=-.36+.19*k(-1.,8.)-.145*k(8.5,15.);
  const section=205.-125.*k(10.87,12.72)-77.*k(12.45,14.75);
  const span=(219-20*k(-.8,5.3)+107*k(5.41,8.53)-106*k(9.45,12.41)-20*approach)*Math.exp(-2.1*dive-1.42*dive**4);
  const shift=[(3+20*dive)*approach+6*explode,1-5*approach+9*dive-6*explode];
  return {t:t+.322,split:explode,section,span,shift,yaw,pitch,roll};
}
async function make(w,h,data,quality=1){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const out=document.createElement('canvas');out.width=w;out.height=h;
 const g=out.getContext('2d',{alpha:false});
 const heart=await Soma.make(canvas,data,quality);
 const cells=SomaFlow.make(w,h);
 function draw(t) {
  function k(a,b){return s(a,b,t)}
  g.setTransform(1,0,0,1,0,0);g.fillStyle='#060308';g.fillRect(0,0,w,h);
  if(t<17.78){
   const f=heart.draw(shotAt(t));
   g.globalAlpha=(.025+.975*k(0,2.06))*k(17.78,17.);
   g.drawImage(f,0,0);g.globalAlpha=1;
  }
  if(t>17.31&&t<24.76){
   g.globalAlpha=k(17.31,18.05)*(1.-.946*k(21.33,23.01))*k(24.67,23.04);
   g.drawImage(cells(t-17.35),0,0);g.globalAlpha=1;
  }
  if(t>=21.57)title(g,t);
  return out
 }
 function title(g,t){
  g.save();g.scale(w/1920,h/1080);
  function type(text,y,size,spacing,o,w=400){
   g.globalAlpha=o*s(24.97,24.32,t);g.font=w+' '+size+'px Lato, Arial, sans-serif';
   g.fillStyle='#ffe9d6';g.textAlign='left';
   const letters=Array.from(text);
   let x=960-(letters.reduce((v,l)=>v+g.measureText(l).width,0)+(letters.length-1)*spacing)*.5;
   for(const l of letters){g.fillText(l,x,y);x+=g.measureText(l).width+spacing}
  }
  type('SOMA',511,181,64+4*(t-22.),s(21.57,22.58,t),300);
  type('THE BEATING HEART',612,24,10,s(21.98,22.8,t));
  type('Drawn by Code     /     illodev  ×  Codex',758,28,1.3,s(22.27,22.99,t));
  type('Anatomy adapted from Human Reference Atlas v1.3   ·   K. Browne & H. Schlehlein   ·   CC BY 4.0',994,20,.26,s(22.34,22.93,t)*.78);
  g.restore()
 }
 return {draw,heart};
}
return {make,shotAt};
})();
