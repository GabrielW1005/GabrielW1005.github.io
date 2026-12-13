import assert from 'node:assert/strict';
import {createState, step, validateState, issueOrder, orderTarget, lifeHistory, requestBreeding} from './sim.js';
import {traitStats} from './evolution.js';
import {HABITATS, ANIMALS, PLANTS} from './data.js';

const previousRandom=Math.random;
let seed=73412;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
function fixture(diet='omnivore'){
 const s=createState(0,null,{diet});
 s.autoBreed=false;s.evolution.nextAt=1e6;
 s.wildlife.nextPreyAt=s.wildlife.nextPredatorAt=s.wildlife.nextReproduceAt=1e6;
 s.wildlife.immigrationAt=Object.fromEntries(Object.keys(ANIMALS).map(k=>[k,1e6]));
 const e=s.entities[0];s.entities=[e];
 Object.assign(e,{x:2300,y:1400,vx:0,vy:0,energy:94,hydration:90,cooldown:0});
 s.world.ponds=[{x:2500,y:1400,rx:70,ry:45,water:160,waterCapacity:160,foodCapacity:18,aquaticFood:18}];
 s.world.bushes=[{x:2200,y:1400,kind:'berry',food:PLANTS.berry.capacity,soilPrey:2,pollination:0}];
 s.world.shelters=[{x:2300,y:1600,r:70}];
 return {s,e};
}
function animal(s,type,x,y){
 const e=structuredClone(s.entities[0]);
 Object.assign(e,{id:s.nextId++,type,diet:ANIMALS[type].diet,age:lifeHistory(type).maturity+1,lifespan:lifeHistory(type).lifespan,x,y,vx:0,vy:0,energy:96,hydration:100,cooldown:0});
 delete e.order;
 for(const k in e.genes)e.genes[k]=[0,0];
 e.hp=e.growthHpMax=traitStats(e,s).maxHp;
 s.entities.push(e);
 return e;
}
function finish(s,e,limit=30){
 const actions=new Set();
 for(let i=0;i<limit*30&&e.order;i++){step(s,1/30);actions.add(e.action);}
 assert(!e.order,'Commands must release control.');
 assert(e.auto&&e.hp>0,'A surviving Nimble resumes independent behavior.');
 return actions;
}
try {
 // Override thresholds in an otherwise comfortable colony with fresh water,
 // food and cover. Meals cost one bite, and only the chosen animal receives it.
 for(const habitat of HABITATS.keys())for(const kind of ['eat','drink','shelter']){
  const s=createState(habitat),[e,b]=s.entities;
  s.autoBreed=false;s.entities=[e,b];b.auto=false;
  e.energy=94;e.hydration=90;
  assert(issueOrder(s,e,kind).ok);
  const target=orderTarget(s,e);
  assert(target&&!b.order);
  const actions=finish(s,e);
  if(kind==='eat'){
   assert(actions.has('eating')&&s.stats.meals===1&&e.energy>94);
   assert(target.food<PLANTS[target.kind].capacity);
  }else if(kind==='drink'){
   assert(actions.has('drinking')&&s.stats.drinks===1&&e.hydration>=99.99);
   assert(target.water<target.waterCapacity);
  }else{
   assert(actions.has('sheltering')&&Math.hypot(e.x-target.x,e.y-target.y)<target.r*.84);
   assert(s.time>=5,'Shelter includes a brief stay.');
  }
 }
 {
  const {s,e}=fixture('carnivore'),b=animal(s,'beetle',2390,1400);
  assert(issueOrder(s,e,'hunt').ok);
  assert.equal(orderTarget(s,e),b);
  step(s,.1);
  assert.equal(b.action,'fleeing','A well-fed Nimble pursuing prey is still a threat.');
  const actions=finish(s,e);
  assert(actions.has('hunting')&&actions.has('eating'));
  assert(b.hp===0&&s.stats.attacks>=2&&s.stats.kills===1&&e.energy>94);
 }
 {
  const {s,e}=fixture();
  assert(issueOrder(s,e,'hunt').ok);
  assert.equal(e.order.source,'soil');
  assert(finish(s,e).has('eating soil invertebrates'));
  assert(s.world.bushes[0].soilPrey<2);
  e.genes.claws=[1,0];const b=animal(s,'beetle',e.x+120,e.y);
  assert(issueOrder(s,e,'hunt').ok&&orderTarget(s,e)===b);
  assert(finish(s,e).has('hunting')&&b.hp===0);
 }
 {
  const {s,e}=fixture('carnivore'),patch=s.world.bushes[0];
  assert(issueOrder(s,e,'eat').ok);
  assert(finish(s,e).has('eating soil invertebrates'));
  assert(patch.soilPrey<2&&patch.food>PLANTS.berry.capacity-.2);
  e.eatTime=0;
  assert(issueOrder(s,e,'hunt').ok&&e.order.source==='search');
  assert(finish(s,e,13).has('tracking prey'));
  assert.match(s.events[0].text,/No eligible prey/);
 }
 {
  const {s,e}=fixture('herbivore');
  assert(issueOrder(s,e,'eat').ok);
  assert(!issueOrder(s,e,'hunt').ok&&e.order.kind==='eat','An impossible order leaves the previous task intact.');
  const source=s.world.bushes[0],newSource={...source,x:2440};s.world.bushes.push(newSource);
  source.food=0;step(s,.1);
  assert.equal(orderTarget(s,e),newSource,'Choose a new source if the original is depleted.');
  assert(finish(s,e).has('eating'));
  s.world.ponds[0].water=0;
  assert(!issueOrder(s,e,'drink').ok);
  assert(!issueOrder(s,e,'unknown').ok);
 }
 {
  const {s,e}=fixture('carnivore');
  e.genes.claws=[1,1];
  assert(issueOrder(s,e,'hunt').ok);
  step(s,.1);
  const b=animal(s,'beetle',e.x+88,e.y);
  for(let i=0;i<20;i++)step(s,1/30);
  assert.equal(orderTarget(s,e),b,'A short search can pick up newly detected prey.');
  const saved=structuredClone(s);saved.entities[0].order.label='<img src=x>';
  const resumed=validateState(saved),hunter=resumed.entities[0];
  assert.equal(orderTarget(resumed,hunter).id,b.id);
  assert.match(hunter.order.label,/Beetle/);
  assert(finish(resumed,hunter).has('eating'));
  saved.entities[0].order.kind='__proto__';
  assert.throws(()=>validateState(saved));
  const next=createState(1,s);assert(!next.entities[0].order,'Travel clears orders for the old map.');
 }
 {
  const {s,e}=fixture();e.hideTime=8;e.auto=false;e.target={x:999,y:999};
  assert(issueOrder(s,e,'drink').ok&&e.hideTime===0&&e.auto&&!e.target);
  assert(issueOrder(s,e,'auto').ok&&!e.order);
  issueOrder(s,e,'eat');e.target={x:e.x+200,y:e.y};step(s,.1);
  assert(!e.order&&e.action==='exploring','A later movement command supersedes a meal.');
  issueOrder(s,e,'shelter');e.hydration=1;step(s,.1);
  assert(!e.order&&e.action==='seeking water','Critical thirst interrupts optional rest.');
 }
 {
  const {s,e}=fixture(),p=animal(s,'wolf',2400,1400);
  p.energy=60;assert(issueOrder(s,e,'eat').ok);step(s,.1);
  assert(e.order&&e.action==='fleeing','Immediate safety pauses eating.');
  p.x=3900;
  assert(finish(s,e).has('eating'));
 }
 {
  const s=createState(),[a,b]=s.entities;
  const {queued}=requestBreeding(s,'sexual',a,b);
  assert(queued);
  issueOrder(s,a,'drink');step(s,.1);
  assert(a.order&&s.breedingQueue.length===1,'A recovery order preserves the queued pairing.');
  assert(!issueOrder(s,s.entities[2],'drink').ok);
  assert(!issueOrder(s,structuredClone(a),'eat').ok);
 }
 console.log('PASS: direct feeding, drinking and shelter across 13 habitats, bounded hunts, prey response, survival priority, depletion, pairing, cancellation, and save restoration.');
}finally{Math.random=previousRandom;}
