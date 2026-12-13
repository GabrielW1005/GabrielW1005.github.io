import assert from 'node:assert/strict';
import {createState,step,validateState,createChild,addChild,lifeHistory} from './sim.js';
import {traitStats} from './evolution.js';
import {ANIMALS} from './data.js';
let seed=100;
Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const run=(s,n=1)=>{for(let i=0;i<n;i++)step(s,.1);};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function fixture(){
 const s=createState(0);
 s.entities=s.entities.slice(0,2);
 s.autoBreed=false;s.mutation=false;
 s.world.shelters=[{x:600,y:600,r:40}];
 s.world.bushes=[{x:1180,y:1240,kind:'berry',food:9,soilPrey:1}];
 s.world.ponds=[{x:1950,y:2000,rx:180,ry:150,water:160,waterCapacity:160,aquaticFood:18,foodCapacity:18}];
 const [a,b]=s.entities;
 for(const e of s.entities)Object.assign(e,{x:1200,y:1200,age:350,energy:100,hydration:100,cooldown:0});
 const kid=createChild(s,'sexual',a,b);assert(addChild(s,kid,a,b));
 b.x=2300;a.energy=b.energy=100;kid.x=1460;kid.y=1200;kid.energy=traitStats(kid,s).maxEnergy;
 return {s,a,b,kid};
}
function wildlife(s,type,x,y){
 const p=structuredClone(s.entities[0]);
 Object.assign(p,{id:s.nextId++,type,diet:ANIMALS[type].diet,x,y,age:lifeHistory(type).maturity+5,lifespan:1000,energy:40,genes:Object.fromEntries(Object.keys(p.genes).map(k=>[k,[0,0]]))});
 p.hp=p.growthHpMax=traitStats(p,s).maxHp;
 s.entities.push(p);
 return p;
}
{
 const {s,a,b,kid}=fixture();
 run(s);
 assert.equal(a.action,'returning to #'+kid.id);
 assert.equal(kid.action,'following #1');
 run(s,40);
 assert(dist(a,kid)<85);
 assert(s.events.some(v=>v.text.includes('caught up')));
 assert.equal(a.action,'watching #'+kid.id);
 assert.equal(kid.action,'exploring near #1');
 const loaded=validateState(JSON.parse(JSON.stringify(s)));
 run(loaded);
 assert.equal(loaded.entities[2].action,'exploring near #1');
 const next=createState(1,loaded);
 run(next);
 assert(next.entities[2].action.includes('#'));
}
{
 const {s,a,b,kid}=fixture();
 a.target={x:600,y:1200};kid.target={x:2000,y:1200};
 run(s,10);
 assert.equal(a.action,'exploring');assert.equal(kid.action,'exploring');
 assert(a.x<1200&&kid.x>1460);
 kid.target=null;kid.energy=10;run(s);assert.equal(kid.action,'foraging');
 kid.energy=55;kid.hydration=5;run(s);assert.equal(kid.action,'seeking water');
 kid.hydration=100;kid.age=301;kid.energy=100;run(s);assert(!kid.action.includes('#'));
}
{
 const {s,a,b,kid}=fixture();
 run(s);
 a.hp=0;b.x=1590;run(s);assert.equal(kid.action,'following #2');
 b.hp=0;run(s);
 assert.equal(kid.action,'roaming');assert.deepEqual(kid.parents,[1,2]);
}
{
 const {s,a,b,kid}=fixture();
 a.genes.size=[1,1];a.genes.claws=[1,1];a.energy=124;kid.x=1250;
 const fox=wildlife(s,'fox',1250,1190);
 run(s);
 assert.equal(a.action,'protecting #'+kid.id);
 assert(fox.fleeUntil>s.time&&s.stats.defends===1&&a.defendCooldown>0&&a.energy<122);
}
{
 const {s,a}=fixture();s.entities=[a];
 s.world.shelters=[{x:1340,y:1200,r:36},{x:1200,y:1370,r:40}];
 wildlife(s,'wolf',1290,1200);run(s);
 assert.equal(a.action,'fleeing');assert(a.y>1200&&a.x<=1200,'Choose a clear way into shelter instead of crossing a predator.');
}
{
 const {s,a}=fixture();s.entities=[a];
 a.energy=55;a.genes.claws=[1,0];s.world.bushes[0].x=920;
 const prey=wildlife(s,'rabbit',1320,1200);prey.energy=100;
 for(let i=0;i<40;i++){
  prey.x=a.x+120;prey.y=a.y;run(s);
  if(i===2)assert.equal(a.action,'hunting');
 }
 assert.equal(a.action,'foraging','Switch to plants when a chase stalls.');
}
console.log('PASS: family bonds, reunion, save/travel, controls, needs, maturity, loss of parents, protection, safe routes, abandoned hunts.');
