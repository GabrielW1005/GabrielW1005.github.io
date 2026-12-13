import assert from 'node:assert/strict';
import {createState,step,validateState,behaviorNote,rallyRadius,lifeHistory} from './sim.js';
import {ANIMALS} from './data.js';
import {traitStats} from './evolution.js';
import {visibleToColony} from './expedition.js';

const initialRandom=Math.random;
let seed=4061;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const run=(s,seconds)=>{for(let n=0;n<Math.round(seconds*20);n++)step(s,.05);};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const snapshot=s=>validateState(JSON.parse(JSON.stringify(s)));
function field(){
 const s=createState();s.entities=[];s.autoBreed=false;
 s.world.ponds=[{x:1000,y:1000,rx:145,ry:100,water:160,aquaticFood:18}];
 s.world.shelters=[{x:1400,y:1150,r:90}];
 s.world.bushes=[{x:1400,y:970,kind:'flower',food:6},{x:1560,y:970,kind:'flower',food:6}];
 return s;
}
const template=createState().entities[0];
function add(s,type,x,y,energy=100){
 const e=structuredClone(template);
 Object.assign(e,{id:s.nextId++,type,diet:ANIMALS[type]?.diet||'omnivore',x,y,spawnX:x,spawnY:y,
  energy,age:lifeHistory(type).maturity+10,vx:0,vy:0,angle:0,aiTimer:0});
 e.growthHpMax=e.hp=traitStats(e,s).maxHp;
 s.entities.push(e);return e;
}
try{
 {
  const s=createState(0,null,{quick:true,difficulty:'gentle',founderGenes:{ears:1,tail:1,legs:1,fur:1,display:1}});
  const [a,b]=s.entities;
  assert(s.entities.every(e=>visibleToColony(s,e.x,e.y)),'Opening wildlife in sight');
  const start={x:a.x,y:a.y};
  run(s,2);
  assert.equal(a.action,'scouting together');assert.equal(b.action,a.action);
  assert(dist(a,start)>55&&dist(a,b)>45&&dist(a,b)<115);
  assert.match(behaviorNote(s,a),/#2/);
  const loaded=snapshot(s);assert(!JSON.stringify(loaded).includes('scoutPartner'));
  run(loaded,.2);assert.equal(loaded.entities[0].action,'scouting together');
  a.target={x:a.x+300,y:a.y};run(s,.1);
  assert.equal(a.action,'exploring');assert.notEqual(b.action,'scouting together');
  b.energy=10;run(s,.1);assert(['foraging','eating'].includes(b.action));
 }
 for(const size of [2,32]){
  const s=field();
  for(let i=0;i<size;i++)add(s,'nimble',300+i*2,310);
  s.beacon=size===2?{x:525,y:450}:{x:0,y:0};
  run(s,10);
  const radius=rallyRadius(s);
  assert(s.entities.every(e=>dist(e,s.beacon)<radius&&e.action==='gathered'));
  for(const a of s.entities)for(const b of s.entities)if(a!==b)assert(dist(a,b)>40);
  s.beacon.x+=290;run(s,.1);assert(s.entities.every(e=>e.action==='rallying'));
  const loaded=snapshot(s);run(loaded,.2);
  assert.deepEqual(loaded.beacon,s.beacon);
  const a=loaded.entities[0];a.target={x:900,y:500};run(loaded,.1);
  assert.equal(a.action,'exploring');
  a.target=null;a.hydration=10;run(loaded,.1);
  assert.equal(a.action,'seeking water');
  loaded.beacon=null;run(loaded,.2);
  assert(loaded.entities.every(e=>e.action!=='gathered'));
 }
 for(const [type,action] of [['deer','herding'],['parrot','flocking'],['fish','schooling']]){
  const s=field(),a=add(s,type,1000,1000),b=add(s,type,1100,1000);
  run(s,4);
  assert.equal(b.action,action);assert(dist(a,b)<120);
  if(type==='fish')assert(((b.x-1000)/145)**2+((b.y-1000)/100)**2<=1);
  a.hp=0;run(s,.2);assert.notEqual(b.action,action);
 }
 {
  const s=field(),rabbit=add(s,'rabbit',1400,1000),hawk=add(s,'hawk',1400,885,45);
  run(s,.1);assert.equal(rabbit.action,'taking cover');
  run(s,1.6);assert(dist(rabbit,s.world.shelters[0])<90*.84);
  run(s,2);assert.equal(rabbit.hp,traitStats(rabbit,s).maxHp);
  assert.notEqual(hawk.action,'eating');
 }
 {
  const s=field(),a=add(s,'wolf',1360,850,50),b=add(s,'wolf',1360,860,50),target=add(s,'rabbit',1660,850);
  run(s,.1);assert.equal(a.targetId,target.id);assert.equal(b.targetId,target.id);
  assert.equal(b.action,'flanking');assert(b.vy>0);
  target.hp=0;run(s,.1);assert.notEqual(b.action,'flanking');
 }
 {
  const s=field(),bee=add(s,'bee',1300,970);
  run(s,.2);assert.match(behaviorNote(s,bee),/pollinate/);run(s,10.8);
  assert(s.stats.pollinations>0&&s.world.bushes.every(p=>p.pollination>0));
  assert.equal(s.stats.meals,0);assert(bee.energy<100);
 }
 console.log('PASS paired scouting, manual and survival priorities, rally at a map corner, wildlife groups, raptor cover, wolf flanking and pollinator visits.');
}finally{Math.random=initialRandom;}
