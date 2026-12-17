import {morphology} from './morphology.js?v=20261217anatomy';
import {drawMammal} from './mammal-art.js?v=20261217anatomy';
import {growthProfile,METAMORPHOSIS_FRACTION} from './evolution.js?v=20261217anatomy';

const TAU=Math.PI*2;
const level=(e,k)=>(e.genes?.[k]||[0,0]).reduce((a,b)=>a+b,0);
const el=(c,x,y,rx,ry,fill,stroke)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}};
const poly=(c,points,fill,stroke,close=true)=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(close)c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.stroke();}};
function line(c,points,color,width=2){c.strokeStyle=color;c.lineWidth=width;poly(c,points,null,color,false);}
function eye(c,x,y,size=2.8,color='#293a50'){el(c,x,y,size+1,size+1,'#fff3d2');el(c,x+.7,y,size*.62,size*.78,color);el(c,x+1,y-.7,size*.2,size*.2,'#fff');}
const flyingActions=new Set(['flying','swooping','warning','gliding']);
export function birdInFlight(e,moving,growth){
 return growth.stage!=='newborn'&&(moving||flyingActions.has(e.action));
}
function bird(c,e,p,m,growth){
 const parrot=e.type==='parrot',owl=e.type==='owl',baby=growth.stage==='newborn';
 const grown=growth.ageFraction,flight=birdInFlight(e,m,growth);
 const tone=level(e,'coat');
 const feather=owl?['#936d50','#837763','#b7b3a4'][tone]:parrot?['#de5644','#d87048','#e49484'][tone]:['#4d81b1','#597f89','#99aaba'][tone];
 const ink=owl?'#523e39':parrot?'#583d45':'#354d64';
 const wing=owl?'#927452':parrot?'#248e9f':'#41688e';
 const individual=morphology(e);
 const bright=e.sex==='M'&&grown>.74;
 const breast=owl?'#ead7af':parrot?'#eda443':bright?'#e69b57':'#d1b995';
 const barColor=!owl&&bright&&individual.accent?individual.accent:parrot?'#f4c549':owl?'#debe8c':'#f5e7bb';
 c.lineWidth=1.3;
 // Tapered blue macaw streamers, short fan of an owl, forked songbird tail.
 const tail=12+(parrot?30:owl?13:18)*grown+level(e,'tail')*2;
 if(parrot){
  poly(c,[[-7,-4],[-tail,-7],[-tail+4,-3],[-10,3]],'#2f6ea0',ink);
  poly(c,[[-8,-2],[-tail+1,1],[-tail+9,4],[-9,6]],'#22969b',ink);
 }else{
  poly(c,[[-9,-6],[-tail,-9],[-tail+(owl?0:6),-1],[-tail+1,6],[-10,5]],wing,ink);
  line(c,[[-tail+4,-3],[-15,0]],owl?'#e6c893':'#b6cad1',1.6);
 }
 if(flight)for(const side of [-1,1]){
  const reach=(owl?29:parrot?26:19)*(.55+.45*grown)*(1+Math.sin(p*.82)*.17);
  c.save();c.scale(1,side);
  c.beginPath();c.moveTo(8,3);c.quadraticCurveTo(5,reach*.68,-4,reach);
  c.quadraticCurveTo(-15,reach+8,-24,reach+4);
  c.lineTo(-20,reach-.5);c.lineTo(-23,reach-.5);c.lineTo(-18,reach-6);
  c.quadraticCurveTo(-19,reach*.42,-10,4);c.closePath();c.fillStyle=wing;c.fill();c.strokeStyle=ink;c.stroke();
  line(c,[[-12,7],[-9,reach*.55],[-18,reach]],parrot?'#2f68aa':owl?'#d4b383':'#b3cadb',2.1);
  if(parrot||(!owl&&bright))line(c,[[0,6],[-2,reach*.48],[-7,reach*.72]],barColor,parrot?3.6:2.3);
  else if(owl)line(c,[[0,reach*.45],[-5,reach*.54],[-13,reach*.60]],'#594d42',2.8);
  c.restore();
 }
 if(!flight){
  const step=m?Math.sin(p)*2:0;
  for(const x of [-4,4]){const offset=x<0?-step:step;
   line(c,[[x,6],[x-1+offset,13],[x+4+offset,13]],'#8a633d',1.9);
  }
 }
 // The bill and breast project past the folded wing when seen in profile.
 c.beginPath();c.moveTo(-17,0);c.quadraticCurveTo(-11,-11,1,-9);
 c.quadraticCurveTo(13,-10,18,-2);c.quadraticCurveTo(15,14,0,11);
 c.quadraticCurveTo(-11,10,-17,0);c.fillStyle=feather;c.fill();c.strokeStyle=ink;c.stroke();
 c.beginPath();c.moveTo(-6,7);c.quadraticCurveTo(3,5,10,-2);c.lineTo(17,-2);c.quadraticCurveTo(12,15,-6,7);c.fillStyle=breast;c.fill();
 if(!flight){
  c.beginPath();c.moveTo(7,-6);c.quadraticCurveTo(-7,-13,-19,1);
  c.quadraticCurveTo(-7,6,3,2);c.quadraticCurveTo(8,-1,7,-6);c.fillStyle=baby?feather:wing;c.fill();c.strokeStyle=ink;c.stroke();
  if(!baby){
   line(c,[[-15,1],[-6,-3],[1,-3]],barColor,2.4);
   if(individual.pattern%2)for(let j=0;j<3;j++)el(c,-8+j*4,-j*.65,1,.75,barColor);
   else if(individual.pattern)line(c,[[-11,1.5],[-4,0],[1,-.5]],barColor,1.1);
  }
 }
 if(owl){
  if(flight){
   for(const side of [-1,1])poly(c,[[9,side*7],[7,side*17],[17,side*10]],feather,ink);
   el(c,16,-2,14,12,'#debf91',ink);
   for(const side of [-1,1]){
    el(c,18,side*5-2,7,6,'#f1ddad','#866b57');
    el(c,20,side*5-2,3.7,3.8,'#edb649');el(c,20.5,side*5-2,2.3,2.6,'#342f32');
    el(c,21.2,side*5-3,.8,.8,'#fff8d8');
   }
   poly(c,[[21,-3],[29,0],[24,4]],'#5e5342');
  }else{
   // A resting owl turns its face toward the observer above the upright breast.
   const top=baby?-19:-23;
   for(const side of [-1,1]){
    const x=11+side*8;poly(c,[[x-4,-12],[x+side*5,top],[x+4,-12]],feather,ink);
   }
   el(c,11,-8,13.5,12.5,'#d3b48e',ink);
   for(const side of [-1,1]){
    const x=11+side*5.4;el(c,x,-8,6.9,7.2,'#f1ddad','#917759');
    el(c,x+.6,-8,3.65,4,'#e9af45');el(c,x+1,-8,2.05,2.6,'#352e30');
    el(c,x+1.8,-9,.75,.8,'#fff8d8');
   }
   poly(c,[[9,-5],[14,-5],[12,.5]],'#625341');
  }
 }else{
  el(c,12,-5,baby?10:9,8.3,feather,ink);
  if(parrot){
   el(c,17,-5,6,6,'#f6e6c6');
   c.beginPath();c.moveTo(20,-6);c.quadraticCurveTo(35,-7,29,7);
   c.quadraticCurveTo(27,1,20,1);c.closePath();c.fillStyle='#e5c495';c.fill();c.strokeStyle=ink;c.stroke();
   poly(c,[[20,1],[28,2],[23,5]],'#4d4b49');eye(c,17,-7,2.1);
  }else{
   poly(c,[[19,-7],[31,-5],[20,-2]],baby?'#ebbc67':'#b48a51',ink);
   el(c,15,-7,2.1,2.3,'#283c4f');el(c,15.7,-7.8,.65,.65,'#fff7da');
  }
 }
 if(baby){line(c,[[7,-11],[4,-16],[10,-12],[9,-16],[15,-12]],owl?'#e8d7b8':'#d0b89e',2);}
}
function pollinator(c,e,p,m){
 const bee=e.type==='bee',beat=m?(.78+Math.sin(p*(bee?1.8:.75))*.16):1;
 const ink=bee?'#463d31':'#3f3851';
 c.lineWidth=1.15;
 for(const side of [-1,1])for(let i=0;i<3;i++){
  const x=-5+i*4;line(c,[[x,side*3],[x-3,side*(7+(i%2))],[x,side*9]],ink,1);
 }
 if(bee){
  el(c,-3,0,9.7,5.9,'#dfa33b',ink);
  for(const x of [-8,-3,2]){
   c.beginPath();c.moveTo(x,-4.8);c.quadraticCurveTo(x-2,0,x,4.8);c.strokeStyle='#59432f';c.lineWidth=x===-8?2:2.8;c.stroke();
  }
  poly(c,[[-12,-1.4],[-16-level(e,'venom'),0],[-12,1.4]],ink);
  for(const side of [-1,1]){
   c.save();c.translate(3,side*2);c.rotate(side*.38);
   el(c,-4,side*(6+beat*2),6,4.5,'#d6dfdf','#8ba2a9');
   el(c,-1,side*(9+beat*3),8,4.7,'#eef4df','#7695a0');
   line(c,[[1,side*6],[-5,side*(11+beat)]],'#aabfc0',1);c.restore();
   el(c,-7,side*7.2,2.4,1.8,'#f8bb44');
  }
  el(c,4,0,5.2,5.4,'#ab7e39',ink);el(c,10,0,4,4,'#493b31');el(c,11,-1.4,1.1,1.1,'#91b5b1');
 }else{
  // Four scalloped orange-and-black wings separated by the narrow abdomen.
  for(const side of [-1,1]){
   c.save();c.scale(1,side*beat);
   c.beginPath();c.moveTo(-2,2);c.bezierCurveTo(-16,0,-20,11,-11,17);
   c.quadraticCurveTo(-4,19,1,4);c.closePath();c.fillStyle='#e88f40';c.fill();c.strokeStyle=ink;c.lineWidth=2;c.stroke();
   c.beginPath();c.moveTo(0,3);c.bezierCurveTo(-4,8,0,21,11,22);
   c.quadraticCurveTo(17,22,13,14);c.quadraticCurveTo(9,3,2,2);c.closePath();c.fillStyle='#f0a74c';c.fill();c.strokeStyle=ink;c.stroke();
   line(c,[[1,4],[6,11],[10,19]],ink,1.1);line(c,[[0,5],[-6,10],[-12,13]],ink,1);
   for(const xy of [[11,19],[8,17],[-12,13]])el(c,xy[0],xy[1],1.15,1.15,'#ffecc5');
   c.restore();
  }
  el(c,-1,0,9,1.9,'#554752',ink);el(c,8.5,0,2.9,2.7,'#50424a');
 }
 for(const s of [-1,1]){line(c,[[10,s*2],[13,s*4],[17,s*7]],ink,1);if(!bee)el(c,17,s*7,1.1,1.15,ink);}
 if(e.action==='pollinating')for(let j=0;j<3;j++){const f=(p*.13+j/3)%1;el(c,-5-j*4,-9-f*10,1.2,1.2,'#f9df80');}
}
function glowtoad(c,e,p,m){
 const flash=e.flashTime>0||e.action==='flashing',pulse=(Math.sin(p*.48)+1)*.5;
 const coat=['#748e88','#67967f','#a6bdbc'][level(e,'coat')],ink='#405d5c',lamp=flash?'#f5ffc2':'#c7e7a2';
 const push=m?Math.max(0,Math.sin(p))*3:0;
 c.save();c.globalAlpha*=flash?.54:.16;el(c,12,3,flash?28:15,flash?23:12,'#d2f9a1');c.restore();
 for(const side of [-1,1]){
  c.save();c.scale(1,side);
  el(c,-11,10,9,5.5,coat,ink);
  poly(c,[[-6,10],[-15-push,15],[-22-push,14],[-20-push,18],[-13-push,18],[-4,13]],'#9cb18e',ink);
  poly(c,[[3,7],[7,15],[15,16],[18,14],[11,12],[10,7]],'#a3b993',ink);c.restore();
 }
 el(c,-4,0,17,13,coat,ink);
 // The bright throat sac is visible at rest and expands during the escape flash.
 const throat=flash?11:7+pulse;
 el(c,13,5,throat+1.8,throat,lamp,'#718d6d');
 c.beginPath();c.moveTo(0,-8);c.quadraticCurveTo(4,-15,12,-11);c.quadraticCurveTo(23,-9,24,-2);
 c.quadraticCurveTo(22,4,5,7);c.closePath();c.fillStyle='#9bb39a';c.fill();c.strokeStyle=ink;c.stroke();
 for(const side of [-1,1]){el(c,12,side*7.3-1,4.5,3.8,'#c4d392',ink);el(c,13,side*7.3-1,2.3,1.1,'#244849');}
 for(const [x,y] of [[-13,-5],[-11,5],[-4,-7],[-2,3],[3,-4]])el(c,x,y,2.6,2,'#b3d7a3','#688c7d');
}

function immature(c,e,p,growth){
 const form=growth.development,progress=growth.ageFraction;
 if((e.type==='bee'||e.type==='butterfly')&&(form==='larva'||form==='pupa')){
  const butterfly=e.type==='butterfly';
  if(form==='pupa'){
   if(butterfly){
    c.beginPath();c.moveTo(-13,-1);c.quadraticCurveTo(-10,-7,-4,-9);
    c.bezierCurveTo(5,-14,18,-7,17,1);c.quadraticCurveTo(11,12,2,8);
    c.lineTo(-4,5);c.closePath();c.fillStyle='#90a773';c.fill();c.strokeStyle='#526d55';c.stroke();
    line(c,[[-13,-1],[-18,-2],[-19,-6]],'#827457',2);line(c,[[0,4],[6,-3],[15,-2]],'#677e59',1.2);
    for(const x of [-3,0,3])el(c,x,-7.5,1.05,1.05,'#e9d38a');
   }else{
    el(c,0,0,12,6.5,'#d4bc92','#89785e');el(c,6,0,6.5,7,'#e4cfa7','#9b8769');el(c,13,0,4.9,5.2,'#d6bd90','#9b8769');
    for(let j=0;j<3;j++)line(c,[[-8+j*3,-4],[-9+j*3,4]],'#aa9271',1.1);
    for(const s of [-1,1])line(c,[[7,s*3],[-1,s*6],[-3,s*5]],'#ba9f76',1.6);
   }
   return true;
  }
  if(butterfly){
   for(let j=0;j<7;j++){
    const x=-13+j*4,y=Math.sin(p*.45+j*.55)*1.5;
    el(c,x,y,4,4.8,j%2?'#9aaa62':'#b4bd77','#5c784e');
    if(j===0||j===2||j===3||j>=5)line(c,[[x,y+3],[x+.5,y+5.6]],'#687752',1.2);
    el(c,x,y-2.2,1.1,1.1,'#e5d981');
   }
   el(c,14.5,0,4.7,4.3,'#7a8654','#586c4f');el(c,17,-.5,.9,.9,'#344d44');
  }else{
   // Bee larvae are pale, curled and legless; beetle grubs carry a dark head and thoracic legs.
   for(let j=0;j<7;j++){
    const a=1.1+j*.66;el(c,Math.cos(a)*9.5,Math.sin(a)*6,4.5,4.2,'#e7d8bb','#bda985');
   }
   el(c,9,-5,3.1,3,'#e9d9ba','#ae9575');
  }
  return true;
 }
 if((e.type==='frog'||e.type==='glowtoad')&&form==='tadpole'){
  const glow=e.type==='glowtoad',coat=glow?'#97b79c':level(e,'coat')===1?'#739a7a':'#898e65',ink=glow?'#567d6c':'#435e52';
  const length=Math.max(0,1-progress/METAMORPHOSIS_FRACTION),tip=-5-33*length,wave=Math.sin(p)*6*length;
  c.beginPath();c.moveTo(-2,-2);
  c.bezierCurveTo(-7-12*length,-12*length,-12-11*length,wave+5,tip,wave);
  c.quadraticCurveTo(-14-8*length,13*length,-2,3);c.closePath();c.fillStyle=glow?'#a7c9a7':'#a4b58f';c.fill();c.strokeStyle=ink;c.lineWidth=1;c.stroke();
  if(progress>.27)for(const side of [-1,1]){
   const leg=Math.min(1,(progress-.27)/.25);el(c,-3,side*9*leg,8*leg,3.7*leg,coat,ink);
   if(progress>.44)poly(c,[[7,side*5],[12,side*12],[17,side*11],[11,side*6]],coat,ink);
  }
  el(c,6,0,12,8.7,coat,ink);for(const s of [-1,1]){el(c,11,s*5.6,2.1,1.8,'#d8dfbd');el(c,11.6,s*5.6,1,1.1,'#344e45');}
  if(glow)el(c,0,-3,2,2,'#d3ecab');
  return true;
 }
 return false;
}

export const WILDLIFE_RADII={monkey:34,songbird:23,parrot:30,deer:35,boar:33,butterfly:23,bee:18,tiger:39,owl:34,thornback:39,gloamhound:36,glowtoad:25};
export function drawWildlife(c,e,phase=0,moving=false,growth=growthProfile(e)){
 if(drawMammal(c,e,phase,moving,growth)||immature(c,e,phase,growth))return true;
 switch(e.type){case'songbird':case'parrot':case'owl':bird(c,e,phase,moving,growth);break;case'butterfly':case'bee':pollinator(c,e,phase,moving);break;case'glowtoad':glowtoad(c,e,phase,moving);break;default:return false;}
 return true;
}
