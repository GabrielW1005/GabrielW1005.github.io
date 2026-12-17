import assert from 'node:assert/strict';
import {createState,huntingStatus,huntOrderStatus,issueOrder,orderTarget,step,validateState,lifeHistory,defend} from './sim.js';
import {traitStats} from './evolution.js';
import {ANIMALS} from './data.js';
import {applyBody} from './morphology.js';
import {contactPose,reactionCue,attackCue,mealCue} from './combat-art.js';

const originalRandom=Math.random;
let seed=871;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
function fixture(){
 const s=createState(0,null,{diet:'carnivore'}),e=s.entities[0];
 s.autoBreed=false;s.evolution.nextAt=1e6;
 s.wildlife.nextPreyAt=s.wildlife.nextPredatorAt=s.wildlife.nextReproduceAt=1e6;
 s.wildlife.immigrationAt=Object.fromEntries(Object.keys(ANIMALS).map(k=>[k,1e6]));
 s.entities=[e];s.world.shelters=[{x:900,y:500,r:75}];
 Object.assign(e,{age:340,energy:96,hydration:95,angle:0,auto:true,diet:'carnivore',x:2000,y:1500});
 for(const k in e.genes)e.genes[k]=[0,0];
 applyBody(e);
 e.hp=e.growthHpMax=traitStats(e,s).maxHp;
 s.exploration.visible.fill(1);s.exploration.cells.fill(1);
 return {s,e};
}
function animal(s,type,dx=38){
 const a=structuredClone(s.entities[0]);
 Object.assign(a,{id:s.nextId++,type,diet:ANIMALS[type].diet,x:a.x+dx,age:lifeHistory(type).maturity+1,lifespan:lifeHistory(type).lifespan,energy:96});
 delete a.order;
 for(const k in a.genes)a.genes[k]=[0,0];
 a.hp=a.growthHpMax=traitStats(a,s).maxHp;
 s.entities.push(a);return a;
}

try{
 {
  const {s,e}=fixture(),deer=animal(s,'deer'),fox=animal(s,'fox'),fish=animal(s,'fish');
  const base=huntOrderStatus(s,e,deer);
  assert.equal(base.hunterMass,1);assert.equal(base.multiplier,1.5);
  assert.equal(base.maxMass,1.5);assert.equal(base.targetMass,1.8);
  assert(!base.ok&&/heavy/.test(base.reason));
  const dangerous=huntingStatus(s,e,fox);
  assert(!dangerous.ok&&dangerous.maxMass<1.4&&/rival/.test(dangerous.rule));
  assert(!huntingStatus(s,e,fish).ok,'Webbing applies to both automatic and manual hunting.');
  e.genes.claws=[1,0];
  assert(huntOrderStatus(s,e,deer).ok);
  assert.equal(huntingStatus(s,e,deer).maxMass,2);
  e.genes.venom=[1,0];assert.equal(huntingStatus(s,e,deer).maxMass,2.25);
  e.genes.webbing=[1,0];assert(huntingStatus(s,e,fish).ok);
  e.age=0;assert(!huntOrderStatus(s,e,deer).ok,'A tiny newborn has a lower limit.');
  e.age=340;e.diet='herbivore';assert(!huntOrderStatus(s,e,deer).ok);
 }
 {
  const {s,e}=fixture(),rabbit=animal(s,'rabbit'),wolf=animal(s,'wolf'),fox=animal(s,'fox');
  assert(huntingStatus(s,wolf,rabbit).ok);
  assert(!huntingStatus(s,fox,wolf).ok,'An animal outside the species diet stays ineligible.');
  wolf.age=0;assert(!huntingStatus(s,wolf,rabbit).ok);
  rabbit.age=0;assert(huntingStatus(s,wolf,rabbit).ok);
  assert(huntingStatus(s,e,rabbit).ok);
  e.diet='omnivore';assert(!huntingStatus(s,e,rabbit).ok);
 }
 {
  const {s,e}=fixture(),near=animal(s,'beetle',29),chosen=animal(s,'rabbit',50);
  assert(issueOrder(s,e,'hunt',chosen).ok&&orderTarget(s,e)===chosen);
  assert(!issueOrder(s,e,'hunt',{...near}).ok,'A synthetic target cannot redirect the order.');
  assert.equal(orderTarget(s,e),chosen);
  const save=validateState(structuredClone(s)),h=save.entities[0];
  assert(h.order.specific&&h.order.key===chosen.id);
  orderTarget(save,h).x=h.x+900;
  assert(!huntOrderStatus(save,h,orderTarget(save,h)).ok);
  step(save,.04);
  assert(!h.order&&save.entities[1].hp===near.hp,'Do not substitute a closer animal after the chosen prey escapes.');
  s.exploration.visible.fill(0);assert(!huntOrderStatus(s,e,near).ok);
 }
 {
  const {s,e}=fixture(),beetle=animal(s,'beetle',34);
  applyBody(e,{neck:0});assert(issueOrder(s,e,'hunt',beetle).ok);
  step(s,.02);assert.equal(s.stats.attacks,0,'A shorter neck must come closer.');
  applyBody(e,{neck:100});step(s,.02);
  assert.equal(s.stats.attacks,1,'Longer reach permits a strike from farther away.');
  assert(Number.isFinite(e.contactAngle)&&Number.isFinite(beetle.impactAngle));
 }
 {
  const {s,e}=fixture(),boar=animal(s,'boar',20);
  e.genes.claws=[1,1];boar.hp=1;
  assert(/Tusks/.test(huntOrderStatus(s,e,boar).risk));
  assert(issueOrder(s,e,'hunt',boar).ok);
  step(s,.03);assert.equal(boar.hp,0);
  assert(e.flash>0&&e.attack>0&&e.eatTime>0&&e.foodKind==='prey');
  assert(!e.order&&s.stats.meals===1);
 }
 {
  const {s,e}=fixture(),rival=animal(s,'wolf',25);rival.hp=1;
  assert(!huntingStatus(s,e,rival).ok);assert(defend(s,e));
  assert(rival.hp===0&&e.defendTime>0&&s.stats.meals===0,'Defense cannot bypass the size rule for food.');
 }
 {
  // A miss animates a sidestep, without taking hit points or claiming a meal.
  const {s,e}=fixture(),rabbit=animal(s,'rabbit',20),hp=rabbit.hp;
  rabbit.genes.tail=[1,1];assert(issueOrder(s,e,'hunt',rabbit).ok);
  const random=Math.random;Math.random=()=>0;
  try{step(s,.02);}finally{Math.random=random;}
  assert(rabbit.evading&&rabbit.hitCooldown>0&&rabbit.hp===hp&&e.attack>0);
  assert.equal(s.stats.meals,0);
  const calls=[],c=new Proxy({},{get:(_,key)=>(...args)=>calls.push([key,...args])});
  contactPose(c,rabbit,0,30,true);
  assert.equal(calls.length,0,'Reduced motion disables recoil.');
  contactPose(c,rabbit,0,30,false);assert(calls.length);
  for(const low of [false,true])for(const quiet of [false,true]){
   reactionCue(c,rabbit,30,.75,quiet,low);reactionCue(c,{flash:.24},30,.75,quiet,low);
   attackCue(c,e,2,0,quiet);mealCue(c,e,.25,quiet,low);
  }
  for(const [, ...args] of calls)assert(args.every(Number.isFinite));
  assert.equal(calls.filter(([k])=>k==='save').length,calls.filter(([k])=>k==='restore').length);
 }
 console.log('PASS: visible specific prey, size and diet rules, growth, neck reach, NPC limits, defense, dodge, meals, save restoration and contact animation.');
}finally{Math.random=originalRandom;}
