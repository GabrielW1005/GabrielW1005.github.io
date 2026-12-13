globalThis.Path2D=class {}; 
import assert from 'node:assert/strict';
import {Renderer} from './render.js?v=20261209plumage';
import {ANIMALS,PLANTS,TREE_TYPES,TRAITS} from './data.js?v=20261209plumage';
import {growthProfile} from './evolution.js?v=20261209plumage';
import {createState,lifeHistory} from './sim.js?v=20261209plumage';

let commands=0,saves=0,restores=0;
function context(){
 const values={globalAlpha:1,lineWidth:1},stack=[];
 return new Proxy(values,{
  get(target,key){if(key in target)return target[key];if(key==='save')return()=>{saves++;stack.push({...target});};if(key==='restore')return()=>{assert.ok(stack.length,'Canvas restore without save');restores++;Object.assign(target,stack.pop());};if(key==='createRadialGradient'||key==='createLinearGradient')return()=>({addColorStop(){}});if(key==='measureText')return text=>({width:String(text).length*7});return(...args)=>{commands++;for(const v of args)if(typeof v==='number')assert.ok(Number.isFinite(v),`Finite ${String(key)} geometry`);if(key==='ellipse')assert.ok(args[2]>=0&&args[3]>=0,'Nonnegative ellipse radii');};},
  set(target,key,value){if(key==='globalAlpha')assert.ok(Number.isFinite(value)&&value>=0&&value<=1,`Valid canvas alpha ${value}`);if(key==='lineWidth')assert.ok(Number.isFinite(value)&&value>=0,'Valid line width');target[key]=value;return true;}
 });
}
function canvas(w=260,h=170){const c=context();return{width:w,height:h,getContext:()=>c,getBoundingClientRect:()=>({width:w,height:h,left:0,top:0})};}
globalThis.window={devicePixelRatio:1};globalThis.ResizeObserver=class{observe(){} disconnect(){}};globalThis.document={createElement:()=>canvas()};
const renderer=new Renderer(canvas(1280,760)),types=['nimble',...Object.keys(ANIMALS)],ageSamples=[0,.12,.35,.49,.6,.72,.9,1,1.15];
for(const quality of ['auto','low'])for(const reducedMotion of [false,true]){
 renderer.options={quality,reducedMotion};renderer.t=13;renderer.simState={time:13,habitat:{temp:20},evolution:{levels:{}},season:{index:0}};
 for(const type of types)for(const sample of ageSamples){
  const {maturity,lifespan}=lifeHistory(type),elder=sample===ageSamples.at(-1),age=elder?lifespan*.96:maturity*sample;
  const genes=Object.fromEntries(TRAITS.map(t=>[t.key,elder?[1,1]:[0,0]])),entity={id:type+age,type,age,lifespan,sex:'M',genes,diet:ANIMALS[type]?.diet||'omnivore',x:200,y:200,vx:12,vy:3,hp:100,energy:90,hydration:70,angle:.4,action:'hunting',eatTime:.4,attack:.3,defendTime:.4,poisonTime:1,leapTime:.6,alarmTime:.5};
  renderer.drawPortrait(canvas(),entity,{quality,reducedMotion,time:13});renderer.animal(renderer.ctx,entity,true,.8);renderer.fallen(renderer.ctx,{...entity,hp:0,deathAt:12},.8);
 }
 for(const kind of [...Object.keys(PLANTS),...Object.keys(TREE_TYPES).map(k=>'tree:'+k)])renderer.drawPlantPortrait(canvas(),kind,{quality,reducedMotion});
}
assert.equal(saves,restores,'Canvas save/restore stays balanced at every life stage');
const genes=Object.fromEntries(TRAITS.map(t=>[t.key,[0,0]])),e={id:'reuse',type:'nimble',age:4,genes,x:10,y:20,angle:0,hp:60};
// Dialogs and wizard pages paint some portraits before their first layout.
const portrait=canvas(),portraitScale=[],portraitContext=portrait.getContext('2d');
portraitContext.scale=(x,y)=>portraitScale.push([x,y]);
for(const [width,height] of [[0,0],[0,0],[440,88],[84,160]]){
 portrait.getBoundingClientRect=()=>({width,height});
 renderer.drawPortrait(portrait,e,{reducedMotion:true});
 assert.equal(portrait.width/portrait.height,18/11,'Hidden and resized cards share the same intrinsic art proportions');
}
assert.ok(portraitScale.filter((p,i)=>i%(portraitScale.length/4)===0).every(([x,y])=>x===y&&x===portraitScale[0][0]),'Card proportions cannot stretch a Nimble');
const a=renderer.position(e,{reducedMotion:true}),b=renderer.position(e,{reducedMotion:true});assert.equal(a,b,'Interpolated pose is reused');e.hp=40;assert.equal(a.hp,40,'Reused pose reads live simulation fields');e.x=22;renderer.position(e,{reducedMotion:true});assert.equal(a.x,22);
const profile=renderer.profileFor(a);assert.equal(profile.stage,growthProfile(e).stage,'Pose keeps source entity growth');
for(const type of types){let last=0;const maturity=lifeHistory(type).maturity;for(let n=0;n<=72;n++){const age=maturity*n/72;const g=growthProfile({type,age,genes});assert.ok(g.bodyLengthCm>=last,'Growth never shrinks between stages');last=g.bodyLengthCm;}}
const state=createState();for(const cell of state.exploration.cells.keys())state.exploration.cells[cell]=1;state.exploration.visible=state.exploration.cells.slice();
renderer.draw(state,{x:state.world.w/2,y:state.world.h/2,zoom:.7},null,{quality:'low',reducedMotion:true,frameDt:1/30});const live=renderer.liveObjects,poses=renderer.positionsMap.size;
renderer.draw(state,{x:state.world.w/2,y:state.world.h/2,zoom:.7},null,{quality:'low',reducedMotion:true,frameDt:1/30});assert.equal(renderer.liveObjects,live,'Render list is reused');assert.equal(renderer.positionsMap.size,poses,'No extra pose allocations for unchanged entities');
assert.equal(saves,restores,'Full frames retain balanced canvas state');
assert.ok(renderer.cache.width<=2301&&renderer.cache.height<=2301,'Terrain cache stays bounded');
console.log(`Art smoke checks passed: ${types.length} species × ${ageSamples.length} ages × 4 quality/motion combinations; ${commands} finite draw commands.`);
