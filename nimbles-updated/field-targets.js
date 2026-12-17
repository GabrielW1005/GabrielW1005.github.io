// Use the smoothed positions actually displayed by the renderer. One hit
// test serves hover, touch and both mouse buttons, including during a pause.
import {ANIMALS,PLANTS,clamp,geneLevel} from './data.js?v=20261213orders';
import {visibleToColony} from './expedition.js?v=20261217anatomy';
import {bodyScale} from './render.js?v=20261217anatomy';
import {nimbleMouth,TORSO_RISE} from './nimble-art.js?v=20261217anatomy';

export const animalName=e=>e.type==='nimble'?'Nimble '+e.id:ANIMALS[e.type]?.name||'Wild animal';
const square=v=>v*v;
export function fieldHit(renderer,state,point,zoom,touch=false){
 const survey=state.missions?.active==='survey';
 const pad=(touch?21:12)/zoom;
 let animal=null,rank=Infinity;
 for(let i=renderer.liveObjects.length-1;i>=0;i--){
  const item=renderer.liveObjects[i];
  if(item.kind!=='animal'||item.o.hp<=0)continue;
  const pose=item.o,dx=point.x-pose.x,dy=point.y-pose.y;
  if(Math.abs(dx)>170+pad||Math.abs(dy)>170+pad)continue;
  const rec=renderer.positionsMap.get(pose.id);
  if(!rec)continue;
  const e=rec.entity,n=e.type==='nimble',g=renderer.profileFor(pose);
  const r=Math.max(pad,survey&&!n&&!state.missions.species.includes(e.type)?32/zoom:0);
  const span=g.bodyLengthCm*1.45;
  let hit=square(dx/Math.max(r,span*.56))+square(dy/Math.max(r,span*(n?.37:.48)));
  if(n){
   const k=bodyScale(e,g),rise=geneLevel(e,'legs')*TORSO_RISE*k;
   const mouth=nimbleMouth(e),side=rec.profileSide||1;
   const hx=(mouth.x-6)*k*side,hy=(mouth.y-6)*k;
   hit=Math.min(hit,(square(dx-hx)+square(dy-hy))/square(Math.max(r,16*k)),
      square(dx/Math.max(r,span*.43))+square((dy+rise+5*k)/Math.max(r,19*k)));
  }else if(e.type==='deer'||e.type==='rabbit'){
   const hx=span*(e.type==='deer'?.39:.21)*(rec.profileSide||1);
   hit=Math.min(hit,square((dx-hx)/Math.max(r,span*.22))+square((dy+span*.35)/Math.max(r,span*.35)));
  }
  if(hit<=1&&hit<rank){rank=hit;animal=e;}
 }
 if(animal)return {animal,label:animalName(animal)};
 let source=null,nearest=Infinity;
 for(const b of state.world.bushes){
  const dx=point.x-b.x,dy=point.y-b.y+5,dist=dx*dx+dy*dy;
  if(dist<nearest&&dist<square(Math.max(24,pad))&&visibleToColony(state,b.x,b.y)){
   source=b;nearest=dist;
  }
 }
 return source?{source,label:PLANTS[source.kind]?.name||'Food source'}:null;
}

export function attachFieldInput(canvas,renderer,handlers){
 const pointers=new Map(),hint=document.getElementById('targetHint'),pulse=document.getElementById('pickPulse');
 let drag=null,pinch=null,mouse=null,hoverTime=0,pulseTimer,hintWidth=0,hintHeight=0;
 function resetHover(){
  if(canvas.style.cursor)canvas.style.cursor='';
  if(!hint.hidden)hint.hidden=true;
 }
 function probe(x,y,touch){
  const state=handlers.state(),cam=handlers.camera(),point=renderer.screenToWorld(x,y,cam);
  if(point.x<0||point.y<0||point.x>state.world.w||point.y>state.world.h)return null;
  return {point,hit:fieldHit(renderer,state,point,cam.zoom,touch)};
 }
 function refresh(now){
  if(!mouse||drag||now-hoverTime<85)return;
  hoverTime=now;
  const {x,y}=mouse,hit=probe(x,y,false)?.hit,move=handlers.moving(),actor=handlers.actor();
  const cursor=move?'crosshair':hit?'pointer':'grab';
  if(canvas.style.cursor!==cursor)canvas.style.cursor=cursor;
  if(move||!hit){hint.hidden=true;return;}
  const alt=actor&&hit.animal&&actor.id!==hit.animal.id;
  const text=hit.label+(alt?' · Right-click '+(hit.animal.type==='nimble'?'to pair':'to compare'):' · Inspect');
  if(hint.hidden||hint.textContent!==text){
   hint.textContent=text;hint.hidden=false;
   hintWidth=hint.offsetWidth;hintHeight=hint.offsetHeight;
  }
  hint.style.left=clamp(x+14,4,window.innerWidth-hintWidth-5)+'px';
  hint.style.top=(y<62?y+22:y-hintHeight-12)+'px';
 }
 function flash(x,y){
  clearTimeout(pulseTimer);
  pulse.hidden=true;pulse.style.left=x+'px';pulse.style.top=y+'px';
  pulse.hidden=false;
  pulse.getAnimations?.().forEach(a=>{a.currentTime=0;});
  pulseTimer=setTimeout(()=>pulse.hidden=true,470);
 }
 canvas.addEventListener('pointerdown',e=>{
  canvas.focus();canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  mouse=null;resetHover();
  const cam=handlers.camera();
  if(pointers.size>=2){
   const [a,b]=pointers.values();
   pinch={distance:Math.hypot(a.x-b.x,a.y-b.y),zoom:cam.zoom};drag=null;return;
  }
  drag={x:e.clientX,y:e.clientY,cx:cam.x,cy:cam.y,moved:false,button:e.button,time:e.timeStamp};
 });
 canvas.addEventListener('pointermove',e=>{
  if(pointers.has(e.pointerId))pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const cam=handlers.camera();
  if(pointers.size===2&&pinch){
   const [a,b]=pointers.values();
   cam.zoom=clamp(pinch.zoom*Math.hypot(a.x-b.x,a.y-b.y)/Math.max(1,pinch.distance),.12,2.2);return;
  }
  if(drag){
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>6){
    drag.moved=true;handlers.unfollow();canvas.style.cursor='grabbing';
    cam.x=clamp(drag.cx-dx/cam.zoom,0,handlers.state().world.w);
    cam.y=clamp(drag.cy-dy/cam.zoom,0,handlers.state().world.h);
   }
  }else if(e.pointerType==='mouse'){
   if(!mouse)hoverTime=-Infinity;
   mouse={x:e.clientX,y:e.clientY};
   // Keep a stationary pointer current as animals pass beneath it.
   const now=performance.now();
   if(now-hoverTime>28){hoverTime=-Infinity;refresh(now);}
  }
 });
 canvas.addEventListener('pointerup',e=>{
  pointers.delete(e.pointerId);
  const start=drag;drag=null;resetHover();
  if(pinch){if(!pointers.size)pinch=null;return;}
  if(!start||start.moved)return;
  const touch=e.pointerType!=='mouse',pick=probe(e.clientX,e.clientY,touch);
  if(!pick)return;
  const alt=start.button===2||touch&&e.timeStamp-start.time>=430;
  if(pick.hit||handlers.moving()||alt&&handlers.actor())flash(e.clientX,e.clientY);
  handlers.choose(pick.point,pick.hit,alt);
 });
 canvas.addEventListener('pointerleave',()=>{mouse=null;resetHover();});
 canvas.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);drag=null;pinch=null;resetHover();});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('wheel',e=>{
  e.preventDefault();const cam=handlers.camera(),state=handlers.state();
  const p=renderer.screenToWorld(e.clientX,e.clientY,cam);
  cam.zoom=clamp(cam.zoom*Math.exp(-e.deltaY*.0013),.12,2.2);
  const q=renderer.screenToWorld(e.clientX,e.clientY,cam);
  cam.x=clamp(cam.x+p.x-q.x,0,state.world.w);cam.y=clamp(cam.y+p.y-q.y,0,state.world.h);
 },{passive:false});
 return refresh;
}
