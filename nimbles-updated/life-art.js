// The habitat draws short cues from simulation clocks. A replay in the cell lab
// never creates offspring or advances a countdown.
import {ANIMALS} from './data.js?v=20261213orders';

const tau=2*Math.PI;
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
const eggs=new Set(['snake','croc','beetle','grasshopper','bee','butterfly']);
const aquaticEggs=new Set(['frog','glowtoad','fish']);
export const hatches=e=>!!ANIMALS[e.type]?.bird||eggs.has(e.type)||aquaticEggs.has(e.type);
export const incubation=e=>ANIMALS[e.type]?.gestation||10;
export const bondAge=(e,clutch=e.pregnancy||e.wildPregnancy)=>
  clutch?.fatherId!=null?incubation(e)-clutch.remaining:Infinity;
export function familyLabel(e){
  const clutch=e.pregnancy||e.wildPregnancy;
  if(clutch){
    const title=clutch.mode==='asexual'?'BUDDING':hatches(e)?'EGG DEVELOPING':'PREGNANT';
    return title+' · '+Math.ceil(clutch.remaining)+'s';
  }
  if(e.origin==='born'&&e.age<2.5)return hatches(e)?'HATCHLING':e.birthMode==='asexual'?'NEW BUD':'NEWBORN';
  if(e.courtPartner&&e.action==='courting')return 'COURTSHIP';
  if(e.courtPartner&&e.action==='considering')return 'CHOOSING';
  return '';
}

function ellipse(c,x,y,w,h,color,edge){
  c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill();
  if(edge){c.strokeStyle=edge;c.stroke();}
}
export function heart(c,x,y,size,color='#ff7687',broken=false){
  c.save();c.translate(x,y);c.scale(size/12,size/12);
  c.beginPath();c.moveTo(0,9);c.bezierCurveTo(-19,-3,-10,-15,0,-6);
  c.bezierCurveTo(10,-15,19,-3,0,9);c.fillStyle=color;c.fill();
  c.strokeStyle='#fff2d6';c.lineWidth=1.5;c.stroke();
  if(broken){
    c.strokeStyle='#fff6e6';c.lineWidth=2;c.beginPath();c.moveTo(1,-8);
    c.lineTo(-3,-2);c.lineTo(2,1);c.lineTo(-2,7);c.stroke();
  }
  c.restore();
}
export function star(c,x,y,r){
  c.beginPath();c.moveTo(x-r,y);
  c.quadraticCurveTo(x,y,x,y-r*1.2);c.quadraticCurveTo(x,y,x+r,y);
  c.quadraticCurveTo(x,y,x,y+r*1.2);c.quadraticCurveTo(x,y,x-r,y);
  c.fillStyle='#fff2a9';c.fill();
}

// A circular inset distinguishes each stage from the animal itself. Egg-laying
// species get a nest, an egg, or a jelly envelope instead of a pregnant belly.
export function developmentBadge(c,e,x,y,unit,progress,quiet){
  const f=clamp(progress),bud=e.pregnancy?.mode==='asexual';
  c.save();c.translate(x,y);c.scale(unit,unit);c.lineCap='round';
  c.lineWidth=1.3;ellipse(c,0,0,13,13,'#153359','#e6f4ff');
  if(f>0){c.strokeStyle='#ffcf47';c.lineWidth=2.6;c.beginPath();c.arc(0,0,11.8,-Math.PI/2,-Math.PI/2+tau*f);c.stroke();}
  if(bud){
    ellipse(c,-2,1,5.6,6,'#86c7ff','#d6f6ff');ellipse(c,-2,1,2,2,'#174a80');
    ellipse(c,3+1.6*f,-2,1.2+2.7*f,1.3+3.1*f,'#ffd766','#fff0bf');
    if(f>.3)ellipse(c,3+1.6*f,-2,.65+f,.65+f,'#a45620');
  }else if(hatches(e)){
    if(ANIMALS[e.type]?.bird){
      ellipse(c,0,3,8,4,'#9a5a36','#f4bf7b');ellipse(c,0,2,7,2,'#653b27');
    }
    c.save();
    if(!quiet&&f>.72)c.rotate(Math.sin(f*95)*(f-.72)*.8);
    if(aquaticEggs.has(e.type)){
      ellipse(c,0,0,7.3,7.3,'#7ce4ff7a','#baf4ff');
      ellipse(c,-.5,.5,1.7+3*f,1.6+2*f,'#ffe7b6');
      ellipse(c,-3.4,-3.8,1.5,.9,'#fcfffa');
    }else{
      c.lineWidth=.8;ellipse(c,0,-1,5,6.5,'#fff3cb','#ffe285');
      ellipse(c,-1,-3,.9,.8,'#bf8958');ellipse(c,2,1,1,.9,'#bf8958');
      if(f>.84){
        c.beginPath();c.moveTo(0,-7);c.lineTo(-1.7,-4);c.lineTo(.6,-2);c.lineTo(-2,1);
        c.strokeStyle='#664838';c.lineWidth=1.1;c.stroke();
      }
    }
    c.restore();
    if(ANIMALS[e.type]?.bird){
      c.strokeStyle='#f4bf7b';c.lineWidth=2;c.beginPath();c.moveTo(-7,3);c.quadraticCurveTo(0,9,7,3);c.stroke();
    }
  }else{
    // Stylized curled young. The inset is a developmental symbol, not a scan.
    c.scale(.6+.4*f,.6+.4*f);
    c.beginPath();c.moveTo(0,-2);c.bezierCurveTo(7,-3,8,7,0,6);c.quadraticCurveTo(-3,6,-4,4);
    c.strokeStyle='#ffdc8d';c.lineWidth=4.3;c.stroke();
    ellipse(c,-2.6,-2.6,4.7,4.1,'#ffdf9d');
    ellipse(c,-4.9,-6.1,1.7,2,'#ffdf9d');
    ellipse(c,-4,-2.7,1,1,'#253554');
    ellipse(c,-7,-1.6,1,1,'#a05042');
  }
  c.restore();
}

// Hearts meet only on a successful match. One parent draws the joint cue,
// keeping the animation cheap and preventing duplicate symbols.
export function bondCue(c,e,mate,rise,z,quiet){
  const elapsed=bondAge(e);
  const unit=Math.max(.64,Math.min(1.65,1/z));
  const linked=mate&&Math.hypot(mate.x-e.x,mate.y-e.y)<130;
  const x=linked?(mate.x-e.x)/2:0,y=(linked?Math.min(0,mate.y-e.y):0)-rise-13*unit;
  if(elapsed<1.65){
    const f=quiet?1:smooth(elapsed/.94);
    c.save();c.translate(x,y-12*unit*f);c.scale(unit,unit);
    if(f<1){
      for(const side of [-1,1])heart(c,side*(1-f)*14,Math.sin(f*Math.PI)*-3,7+f);
    }else{
      const pulse=quiet?0:Math.sin((elapsed-.94)*Math.PI/.71);
      heart(c,0,0,11+pulse*2);star(c,-15,-4,3+pulse);star(c,14,2,2+pulse);
    }
    c.restore();
  }else if(e.action==='courting'){
    const lift=quiet?0:Math.sin((e.courtTime||0)*8)*2;
    heart(c,0,-rise-(13+lift)*unit,8*unit,'#ef6e7d');
  }
}

// A brief, non-graphic arrival. The young animal itself is drawn by the same
// species renderer as every other age, with a gentle rise to its standing pose.
export function drawArrival(c,e,radius,z,quiet,low){
  const f=quiet?.5:clamp(e.age/2.5),open=quiet?1:smooth(e.age/.8);
  const r=Math.max(radius,6/z),egg=hatches(e),jelly=aquaticEggs.has(e.type);
  c.save();c.globalAlpha=1-smooth((f-.5)*2);c.lineWidth=1.6/z;
  ellipse(c,0,r*.52,r*(1.15+open*.4),r*.47,'#ffdb5930',jelly?'#c5f6ff':'#ffe395');
  if(egg&&!jelly){
    for(const side of [-1,1]){
      c.save();c.translate(side*(.3+open*.87)*r,r*.45);c.rotate(side*open*.65);
      c.scale(side,1);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.55,r*.1,r*.56,-r*.55);
      c.lineTo(.35*r,-r*.31);c.lineTo(.22*r,-.5*r);c.lineTo(-.06*r,-.15*r);
      c.closePath();c.fillStyle='#fff1ca';c.fill();c.strokeStyle='#b97d43';c.lineWidth=1/z;c.stroke();c.restore();
    }
  }
  for(let i=0;i<(low?2:5);i++){
    const a=(i-2)*.68+(low?.94:0),d=(1+open*.35)*r+f*10/z;
    if(jelly)ellipse(c,Math.sin(a)*d,-Math.cos(a)*d,2/z,2/z,'#ccf9ff9c','#e7faff');
    else star(c,Math.sin(a)*d,-Math.cos(a)*d,(2.5+(i%2))/z);
  }
  c.restore();
}
export function arrivalPose(c,e,radius,quiet){
  if(quiet||e.age>=1.1)return;
  const stand=smooth(e.age/.75),size=.64+.36*stand;
  c.translate(0,radius*(.38*(1-stand)-.14*Math.sin(stand*Math.PI)));
  c.rotate(-.12*(1-stand));c.scale(size,size);
}

// The embryo's saved position is also its egg site. A moving adult keeps the
// circular status icon, while the egg itself stays where it was laid.
export function drawEggSite(c,clutch,z,quiet,low){
  const e=clutch.child,f=clamp(1-clutch.remaining/incubation(e));
  const bird=ANIMALS[e.type]?.bird,water=aquaticEggs.has(e.type),reptile=e.type==='croc'||e.type==='snake';
  const scale=Math.min(1.45,Math.max(.75,1/z))*(bird||reptile?1:.73);
  c.save();c.translate(e.x,e.y);c.scale(scale,scale);
  c.lineWidth=1.2;c.lineCap='round';
  ellipse(c,0,3,13,4,'#1d354c3b');
  if(water){
    ellipse(c,0,0,9,7,'#bfe8f785','#e8ffff');
    ellipse(c,-1,0,2.4+f*2.7,2+f*2,'#245c6e');
    if(f>.45){
      c.beginPath();c.moveTo(1,0);c.quadraticCurveTo(6,1,5,-3);c.strokeStyle='#245c6e';c.lineWidth=1.9;c.stroke();
    }
    ellipse(c,-4,-3,1.6,1.1,'#fffdeb');
  }else{
    if(bird||reptile){
      ellipse(c,0,1,12,5,reptile?'#b78347':'#996038','#77422b');
      ellipse(c,0,0,9,3,'#593422');
    }else{
      c.fillStyle='#578242';c.strokeStyle='#31552d';c.beginPath();
      c.moveTo(-11,5);c.quadraticCurveTo(-10,-7,12,-5);c.quadraticCurveTo(7,7,-11,5);c.fill();c.stroke();
    }
    c.save();
    if(!quiet&&f>.8)c.rotate(Math.sin(f*103)*(f-.8)*1.2);
    ellipse(c,0,-3,5,6.8,'#ffefc8','#aa8254');
    ellipse(c,-1,-5,1.3,1.9,'#fffdf4');
    if(f>.85){
      c.beginPath();c.moveTo(-1,-9);c.lineTo(-2,-6);c.lineTo(1,-5);c.lineTo(-1,-2);
      c.strokeStyle='#805440';c.stroke();
    }
    c.restore();
    if(bird||reptile){
      c.fillStyle=reptile?'#e1ba73':'#b68046';c.strokeStyle='#764c36';c.lineWidth=1.3;
      c.beginPath();c.moveTo(-12,-1);c.quadraticCurveTo(0,4,12,-1);c.quadraticCurveTo(7,11,-9,5);c.closePath();c.fill();c.stroke();
      if(bird&&!low){
        c.strokeStyle='#ffcf92';
        for(let i=-8;i<6;i+=4){c.beginPath();c.moveTo(i,4);c.lineTo(i+5,2);c.stroke();}
      }
    }
  }
  c.restore();
}
