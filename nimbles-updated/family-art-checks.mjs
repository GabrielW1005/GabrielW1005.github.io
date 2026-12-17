import assert from 'node:assert/strict';
import {ANIMALS,TRAITS} from './data.js?v=20261213orders';
import {createState,queueBreeding,validateState,step,lifeHistory} from './sim.js?v=20261217anatomy';
import {applyBody} from './morphology.js?v=20261217anatomy';
import {ReproductionView} from './reproduction.js?v=20261217anatomy';
import {drawEggSite,bondAge,bondCue,hatches,familyLabel,developmentBadge,drawArrival,arrivalPose} from './life-art.js?v=20261217anatomy';

let paths=0,depth=0;
const context=new Proxy({},{
 get(o,k){
   if(k in o)return o[k];
   if(k==='save')return()=>++depth;
   if(k==='restore')return()=>{assert.ok(--depth>=0);};
   if(k==='createLinearGradient'||k==='createRadialGradient')return()=>({addColorStop(){}});
   return(...args)=>{
     paths++;
     for(const n of args)if(typeof n==='number')assert.ok(Number.isFinite(n),'Finite '+String(k)+' geometry');
     if(k==='ellipse')assert.ok(args[2]>=0&&args[3]>=0);
   };
 },
 set(o,k,v){
   if(k==='globalAlpha')assert.ok(v>=0&&v<=1);
   o[k]=v;return true;
 }
});
const layers=new Set(['bee','beetle','butterfly','croc','fish','frog','glowtoad','grasshopper','hawk','owl','parrot','snake','songbird']);
for(const type of ['nimble',...Object.keys(ANIMALS)]){
 const e={id:1,type,sex:'F',x:0,y:0},mate={id:2,type,sex:'M',x:50,y:5};
 const total=lifeHistory(type).gestation;
 const clutch={remaining:total,mode:'sexual',fatherId:2};
 const key=type==='nimble'?'pregnancy':'wildPregnancy';e[key]=clutch;
 assert.equal(hatches(e),layers.has(type),type);
 assert.equal(bondAge(e),0);
 assert.ok(familyLabel(e).startsWith(hatches(e)?'EGG DEVELOPING':'PREGNANT'));
 for(const quiet of [true,false])for(const z of [.38,1,2]){
   for(const t of [0,.5,1,total*.88,total]){
     clutch.remaining=total-t;
     bondCue(context,e,mate,25,z,quiet);
     developmentBadge(context,e,0,0,1/z,t/total,quiet);
     if(hatches(e))drawEggSite(context,{child:e,remaining:total-t},z,quiet,quiet);
   }
   const newborn={type,origin:'born',age:.1};
   assert.equal(familyLabel(newborn),hatches(e)?'HATCHLING':'NEWBORN');
   drawArrival(context,newborn,20,z,quiet,true);
   arrivalPose(context,newborn,20,quiet);
   newborn.age=3;
   assert.equal(familyLabel(newborn),'');
 }
}
assert.equal(familyLabel({pregnancy:{mode:'asexual',remaining:2}}),'BUDDING · 2s');
assert.equal(familyLabel({origin:'born',birthMode:'asexual',age:1}),'NEW BUD');
assert.equal(depth,0);

// A fish or tadpole cannot hatch on dry land. A laid bird egg remains
// stationary across saves, even if the parent moves out of view.
for(const type of ['songbird','fish','frog','glowtoad','rabbit']){
 const habitat=createState();habitat.autoBreed=false;
 const mother=habitat.entities.find(e=>e.type!=='nimble');
 Object.assign(mother,{type,diet:ANIMALS[type].diet,sex:'F',age:lifeHistory(type).maturity+1,auto:false,energy:80,hp:100});
 const pending={...structuredClone(mother),id:habitat.nextId++,age:0,origin:'born',x:50,y:50,parents:[mother.id]};
 mother.wildPregnancy={child:pending,fatherId:null,remaining:.015};
 const loaded=validateState(structuredClone(habitat));
 step(loaded,1/30);
 const hatchling=loaded.entities.find(e=>e.id===pending.id);
 assert.ok(hatchling&&hatchling.hp>0);
 if(type==='songbird')assert.deepEqual([hatchling.x,hatchling.y],[50,50]);
 else if(type==='rabbit')assert.ok(Math.hypot(mother.x-hatchling.x,mother.y-hatchling.y)<90);
 else assert.ok(loaded.world.ponds.some(p=>((hatchling.x-p.x)/p.rx)**2+((hatchling.y-p.y)/p.ry)**2<1));
}
const s=createState();s.autoBreed=false;
const a=s.entities.find(e=>e.type==='nimble'&&e.sex==='F');
const b=s.entities.find(e=>e.type==='nimble'&&e.sex==='M');
for(const e of [a,b]){e.age=320;e.cooldown=0;e.energy=e.hydration=e.hp=100;}
const child=queueBreeding(s,'sexual',a,b);
assert.ok(child);
const saved=validateState(structuredClone(s));
assert.equal(bondAge(saved.entities.find(e=>e.id===a.id)),0);
for(let i=0;i<301;i++)step(saved,1/30);
assert.equal(saved.entities.filter(e=>e.id===child.id).length,1);
const born=saved.entities.find(e=>e.id===child.id),mom=saved.entities.find(e=>e.id===a.id);
assert.ok(Math.hypot(born.x-mom.x,born.y-mom.y)>10,'Newborn has a separate silhouette');
assert.equal(familyLabel(born),'NEWBORN');
for(const width of [235,490])for(const mode of ['sexual','asexual']){
 const canvas={getContext:()=>context,getBoundingClientRect:()=>({width,height:width<300?135:320})};
 const stages=[],repro=new ReproductionView(canvas);
 const mother=structuredClone(a),father=structuredClone(b),offspring=structuredClone(child);
 if(width<300)for(const e of [mother,father,offspring]){
   e.genes=Object.fromEntries(TRAITS.map(t=>[t.key,[1,1]]));
   applyBody(e,{neck:100,length:100,weight:100,ornament:4,maleSize:100,femaleSize:100});
 }
 const snapshot=structuredClone([mother,father,offspring]);
 let completed=0;
 repro.reducedMotion=width<300;
 repro.start(mode,mother,mode==='sexual'?father:null,offspring,()=>completed++,d=>stages.push(d));
 for(let i=0;i<65;i++){repro.update(.25);if(repro.active)repro.draw();}
 repro.finish();
 assert.equal(completed,1,'Finishing a replay twice is safe');
 assert.deepEqual([mother,father,offspring],snapshot,'The cell lab cannot mutate a family');
 assert.ok(stages.at(-1).final&&stages.at(-1).rows.length>=2);
 if(mode==='sexual'){
   const text=stages.map(s=>s.title).join(' ');
   assert.match(text,/Courtship and mating.*Fertilization.*mitosis.*Pregnancy.*Birth/);
 }else assert.ok(stages.every(s=>!s.sexual&&!/mating|Pregnancy/.test(s.title)));
 assert.equal(depth,0);
}
console.log('Family art passed for incubation, gestation, arrivals, saved births and both reproduction replays.',paths,'draw commands');
