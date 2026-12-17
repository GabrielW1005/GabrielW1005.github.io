// Contact cues share the simulation timers. No separate particle loop, frame
// queue or hit tests. All offsets are temporary and leave world positions intact.
const unit=t=>Math.min(1,Math.max(0,t));

export function contactPose(c,e,angle,radius,quiet){
 if(quiet)return;
 if(e.attack>0){
  const t=unit(e.attack/.35),forward=-Math.sin(2*t*Math.PI)*Math.min(4,radius*.22);
  c.translate(Math.cos(angle)*forward,Math.sin(angle)*forward);
 }
 const dodge=e.evading&&e.hitCooldown>0;
 if(dodge||e.flash>0){
  const t=unit(dodge?e.hitCooldown/.45:e.flash/.35);
  const direction=(e.impactAngle||0)+(dodge?(e.id%2?-1:1)*Math.PI/2:0);
  const push=Math.sin(t*Math.PI)*Math.min(dodge?13:10,radius*(dodge?.51:.37));
  c.translate(Math.cos(direction)*push,Math.sin(direction)*push-(dodge?push*.4:0));
 }
}

export function reactionCue(c,e,radius,z,quiet,low){
 const dodge=e.evading&&e.hitCooldown>0;
 const t=quiet?.5:1-unit(dodge?e.hitCooldown/.45:e.flash/.35);
 c.save();
 c.rotate(e.impactAngle||0);
 c.translate(-Math.max(6,radius*.4),0);
 c.globalAlpha=1-t*t;
 c.lineCap='round';
 c.lineWidth=2/z;
 if(dodge){
  // A pass-by trail replaces the impact spark on an actual miss.
  c.strokeStyle='#d6f6ff';c.translate(0,e.id%2?7:-7);
  c.beginPath();
  for(let i=0;i<(low?1:2);i++){
   c.moveTo(-12+t*12,3*i);
   c.quadraticCurveTo(-2+t*14,2+3*i,10+t*15,3*i-2);
  }
  c.stroke();
 }else{
  const r=2+5*Math.sin(Math.PI*t);
  c.beginPath();
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6-.2+t*.35,d=i%2?r*.4:r;
   if(i)c.lineTo(d*Math.cos(a),d*Math.sin(a));
   else c.moveTo(d*Math.cos(a),d*Math.sin(a));
  }
  c.closePath();c.strokeStyle='#b55a2f';c.fillStyle='#fff0a0';c.stroke();c.fill();
  if(!low){
   c.strokeStyle='#fffadb';c.beginPath();
   for(let i=0;i<5;i++){
    const a=i*Math.PI*.4-.4,dx=Math.cos(a),dy=Math.sin(a),d=7+14*t;
    c.moveTo(dx*d,dy*d);c.lineTo(dx*(d+4),dy*(d+4));
   }
   c.stroke();
  }
 }
 c.restore();
}

// Local coordinates at the muzzle. A rising slash marks claws, a double
// arc marks a bite. These colors stay distinct from the blue defense shield.
export function attackCue(c,e,claws,venom,quiet){
 const t=quiet?.55:1-unit(e.attack/.35);
 c.save();c.globalAlpha=1-t*t;
 c.lineCap='round';c.lineWidth=2.1;
 c.strokeStyle=e.defendTime>0?'#ffe584':venom?'#9fedbd':'#fff5cc';
 c.beginPath();
 if(claws&&!(e.defendTime>0)){
  c.translate(9+t*5,-6+t*11);
  for(let j=-1;j<=1;j++){
   c.moveTo(j*4+4,-9);
   c.quadraticCurveTo(j*4+2,0,j*4-5,7);
  }
 }else{
  const d=4+5*t;
  c.moveTo(-2,-10);c.quadraticCurveTo(d+3,-8,d+2,0);
  c.quadraticCurveTo(d+2,8,-2,10);
  c.moveTo(d,-8);c.quadraticCurveTo(d+9,0,d,8);
 }
 c.stroke();c.restore();
}

const bits={grass:'#9abe60',aquatic:'#c2de82',blueberry:'#6c85c8',apple:'#e96548',berry:'#dc5473',banana:'#ffe275',prey:'#f5ba79'};
export function mealCue(c,e,time,quiet,low){
 const bite=quiet?.4:(time*2.25)%1;
 const food=bits[e.foodKind]||'#edd390';
 c.save();c.lineWidth=1.45;c.lineJoin='round';
 // A small mouthful draws inward, then breaks into two crumbs as it closes.
 c.beginPath();c.moveTo(-3,-1);c.lineTo(1,1+Math.sin(bite*Math.PI)*1.6);c.lineTo(-3,3);
 c.strokeStyle='#694234';c.stroke();
 c.fillStyle=food;c.strokeStyle='#715744';
 if(bite<.72){
  c.beginPath();c.ellipse(7-bite*8,3-bite,4-bite*3,2.9-bite*2,-.55,0,2*Math.PI);
  c.fill();c.stroke();
 }
 if(!low){
  c.globalAlpha=1-bite;
  c.beginPath();c.arc(4+8*bite,2-7*bite,1.7,0,2*Math.PI);c.fill();
  c.beginPath();c.arc(4+6*bite,3+6*bite,1.45,0,2*Math.PI);c.fill();
 }
 c.restore();
}

// Mouth positions in each species' own frame, before the world scale.
const tips={croc:49,wolf:38,fox:37,gloamhound:38,tiger:39,deer:36,boar:40,thornback:39,
 monkey:39,songbird:30,owl:29,parrot:30,hawk:29,fish:18,beetle:14,grasshopper:16,
 butterfly:13,bee:15,glowtoad:23,frog:17,rabbit:30,snake:31};
export function wildlifeMuzzle(c,e,feeding,flight,shape){
 const type=e.type;
 if(type==='owl'&&!flight){c.translate(12,0);return;}
 let y=0;
 if(type==='deer')y=22;
 else if(type==='wolf'||type==='fox'||type==='gloamhound')y=feeding?2:-5;
 else if(type==='tiger')y=feeding?0:-3;
 else if(type==='monkey')y=-8;
 else if(type==='songbird'||type==='parrot')y=-4;
 c.translate((tips[type]||30)*shape.lengthFactor,y*shape.depthFactor);
}
