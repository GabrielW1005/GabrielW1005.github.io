import assert from 'node:assert/strict';
import {createState,step,validateState,createChild,queueBreeding,setWeather,lifeHistory} from './sim.js?v=20261209plumage';
import {TRAITS,ANIMALS} from './data.js?v=20261209plumage';
import {traitStats,chooseMutation,breedingReady} from './evolution.js?v=20261209plumage';
import {applyFounderCoat} from './appearance-genetics.js';
import {camouflageStrength,detectionRange,resourceSummary} from './ecology.js?v=20261209plumage';

const originalRandom=Math.random,started=performance.now();
let seed=860123;
Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const copy=value=>JSON.parse(JSON.stringify(value));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function run(state,seconds,onStep){for(let i=0;i<Math.ceil(seconds/.1);i++){step(state,.1);onStep?.(state);}}
function isolated(){
 const s=createState();s.autoBreed=false;s.mutation=false;s.time=0;s.habitatAge=0;
 s.weather={type:'clear',intensity:0,remaining:180,age:0,cycle:0};
 s.evolution.nextAt=1e6;s.evolution.choicesPending=false;
 s.wildlife.nextPreyAt=s.wildlife.nextPredatorAt=s.wildlife.nextReproduceAt=1e6;
 s.wildlife.immigrationAt=Object.fromEntries(Object.keys(ANIMALS).map(k=>[k,1e6]));
 s.world.bushes=[{x:1200,y:1200,food:9}];
 s.world.ponds=[{x:2200,y:1200,rx:180,ry:120,water:160,waterCapacity:160,aquaticFood:18,foodCapacity:18}];
 s.world.shelters=[{x:100,y:100,r:50}];s.entities=[];s.effects=[];s.events=[];
 return s;
}
function animal(s,type,x=1200,y=1200){
 const template=createState().entities.find(e=>e.type==='nimble');
 const e={...copy(template),id:s.nextId++,type,diet:type==='nimble'?'omnivore':ANIMALS[type]?.diet,x,y,spawnX:x,spawnY:y,vx:0,vy:0,angle:0,age:lifeHistory(type).maturity+1,sex:'F',genes:Object.fromEntries(TRAITS.map(t=>[t.key,[0,0]])),hydration:100,energy:80,auto:true,cooldown:0,rejectionCooldown:0,courtPartner:null,courtTime:0,pregnancy:null,gestation:0,deathAt:null,attack:0,flash:0,feedCooldown:0,huntCooldown:0,hitCooldown:0,defendCooldown:0,dashCooldown:100,phaseTime:0,fleeUntil:0,eatTime:0,defendTime:0,drinkTime:0,wildCooldown:100,aiTimer:10,target:null,wander:null};
 e.hp=traitStats(e,s).maxHp;e.growthHpMax=e.hp;s.entities.push(e);return e;
}
function barren(s){s.world.bushes=[];for(const p of s.world.ponds){p.aquaticFood=0;p.water=0;}setWeather(s,'heat');}
function fullParents(s){const a=animal(s,'nimble',1200,1200),b=animal(s,'nimble',1240,1200);a.sex='F';b.sex='M';for(const e of [a,b]){e.energy=traitStats(e,s).maxEnergy;e.hydration=100;}return[a,b];}

try{
 // Camouflage is an inherited, paid choice with a food cost, not a coat-color freebie.
 const mutation=isolated(),[mother,father]=fullParents(mutation),normal=copy(mother);
 assert.equal(camouflageStrength(normal,mutation),0);
 mutation.evolution.points=8;mutation.evolution.totalPoints=8;mutation.evolution.choicesPending=true;
 const before=mutation.evolution.points;assert(chooseMutation(mutation,'camo').ok);assert(mutation.evolution.points<before);
 assert.deepEqual(mother.genes.camo,[0,0],'Buying camouflage cannot rewrite an adult.');
 const baby=createChild(mutation,'sexual',mother,father);assert(baby);assert(baby.genes.camo.some(Boolean));
 const hidden=copy(normal);hidden.genes.camo=[1,1];
 assert(camouflageStrength(hidden,mutation)>0);
 assert(traitStats(hidden,mutation).foodNeed>traitStats(normal,mutation).foodNeed);
 const fox=animal(mutation,'fox',1400,1200),rabbit=animal(mutation,'rabbit',1450,1200);
 assert(detectionRange(fox,hidden,mutation,330)<detectionRange(fox,normal,mutation,330));
 const hiddenFox=copy(fox);hiddenFox.genes.camo=[1,1];
 assert(detectionRange(rabbit,hiddenFox,mutation,165)<detectionRange(rabbit,fox,mutation,165));
 assert(detectionRange(fox,hidden,mutation,330)>=45,'Close contact remains detectable.');
 const walking=copy(hidden);walking.vx=60;assert(camouflageStrength(walking,mutation)<camouflageStrength(hidden,mutation));
 for(const key of ['attack','flash','defendTime','eatTime']){const exposed=copy(hidden);exposed[key]=.3;assert.equal(camouflageStrength(exposed,mutation),0,`${key} reveals a concealed animal.`);}

 // For the same hunting fox, coat color alone changes the decision to chase.
 function findsYoungNimble(coat,distance){
  const s=isolated(),fox=animal(s,'fox',1200,1200),young=animal(s,'nimble',1200+distance,1200);
  young.age=5;young.auto=false;fox.energy=40;
  applyFounderCoat(young,coat);
  const range=detectionRange(fox,young,s,ANIMALS.fox.range);
  run(s,.1);
  return {range,chases:fox.targetId===young.id&&fox.action==='chasing'};
 }
 const blendedRange=findsYoungNimble(1,100).range,contrastingRange=findsYoungNimble(2,100).range;
 const approachDistance=(blendedRange+contrastingRange)/2;
 assert.ok(blendedRange<contrastingRange);
 assert.equal(findsYoungNimble(1,approachDistance).chases,false);
 assert.equal(findsYoungNimble(2,approachDistance).chases,true);

 // A long-eared hunter can see the brightest display beyond its usual search radius.
 function huntsDistantMale(ornament){
  const s=isolated(),fox=animal(s,'fox'),male=animal(s,'nimble',1200+ANIMALS.fox.range*1.32,1200);
  fox.energy=40;fox.genes.ears=[1,1];male.sex='M';male.auto=false;male.genes.display=[ornament,ornament];
  applyFounderCoat(male,2);
  const detectable=dist(fox,male)<detectionRange(fox,male,s,ANIMALS.fox.range);
  run(s,.1);
  assert.equal(fox.targetId===male.id&&fox.action==='chasing',detectable,'The spatial index includes a bright male within actual visual range.');
  return detectable;
 }
 assert.equal(huntsDistantMale(1),true);
 assert.equal(huntsDistantMale(0),false);

 // Every animal pays hydration upkeep; heat increases it.
 const dry=isolated(),idle=animal(dry,'nimble');idle.auto=false;idle.hydration=75;
 run(dry,3);assert(idle.hydration<75);
 const hot=isolated(),hotIdle=animal(hot,'nimble');hotIdle.auto=false;hotIdle.hydration=75;setWeather(hot,'heat');
 run(hot,3);assert(hotIdle.hydration<idle.hydration,'Heat raises water use.');
 const approaches=isolated(),seeker=animal(approaches,'nimble',2700,1200);seeker.hydration=12;
 const initialDistance=dist(seeker,approaches.world.ponds[0]);run(approaches,2);
 assert(dist(seeker,approaches.world.ponds[0])<initialDistance,'A thirsty Nimble approaches a water source.');
 for(const type of ['nimble',...Object.keys(ANIMALS)]){
  const s=isolated(),p=s.world.ponds[0],e=animal(s,type,['fish','frog','croc'].includes(type)?p.x:p.x+p.rx+4,p.y);e.hydration=10;
  let drinking=false;run(s,6,()=>{drinking ||=e.action==='drinking'||e.drinkTime>0;});
  assert(e.hydration>10,`${type} obtains water.`);
  assert(p.water<160,`${type} consumes finite pond water.`);
  assert(drinking,`${type} exposes its drinking animation state.`);
 }
 const rainy=isolated(),heated=isolated();rainy.world.ponds[0].water=heated.world.ponds[0].water=40;setWeather(rainy,'rain');setWeather(heated,'heat');
 run(rainy,8);run(heated,8);assert(rainy.world.ponds[0].water>heated.world.ponds[0].water,'Rain replenishes water faster than a heat wave.');

 // Grazers and aquatic prey spend actual stocks, rather than gaining energy for existing.
 for(const type of ['rabbit','beetle','grasshopper']){
  const s=isolated(),e=animal(s,type);e.energy=20;const p=s.world.bushes[0];run(s,1);
  assert(p.food<9,`${type} depletes plant food.`);assert(e.energy>20,`${type} gains energy from a meal.`);assert(s.stats.meals>0);
 }
 for(const type of ['fish']){
  const s=isolated(),p=s.world.ponds[0],e=animal(s,type,p.x,p.y);e.energy=20;run(s,1);
  assert(p.aquaticFood<18,`${type} depletes aquatic food.`);assert(e.energy>20,`${type} gains energy from aquatic food.`);
 }
 const insectMeal=isolated(),insectivore=animal(insectMeal,'frog'),insect=animal(insectMeal,'beetle',1210,1200);insectivore.energy=20;insect.hp=1;run(insectMeal,.1);assert(insect.hp<=0,'Carnivorous frogs hunt small insects.');assert(insectivore.energy>20,'A frog gains energy from an actual insect meal.');
 for(const type of ['nimble','rabbit','wolf','fish']){
  const s=isolated();barren(s);const e=animal(s,type,2200,1200);e.energy=0;e.hydration=100;e.hp=3;run(s,8);
  assert(e.hp<=0,`${type} can starve when no food exists.`);assert(s.stats.starvation>0);
 }
 for(const type of ['nimble','rabbit','wolf','fish']){
  const s=isolated();barren(s);const e=animal(s,type,2200,1200);e.energy=90;e.hydration=0;e.hp=3;run(s,8);
  assert(e.hp<=0,`${type} can die without water.`);assert(s.stats.dehydration>0);
 }

 // Predators damage/catch prey and gain one meal; Nimbles defend automatically.
 const hunt=isolated(),hunter=animal(hunt,'wolf'),victim=animal(hunt,'rabbit',1210,1200);hunter.energy=40;victim.hp=1;
 run(hunt,.1);assert(victim.hp<=0);assert(hunter.energy>40);assert(hunter.eatTime>0);assert(hunt.stats.attacks>0);assert(hunt.stats.meals>0);
 const afterMeal=hunter.energy;run(hunt,.4);assert(hunter.energy<=afterMeal,'A corpse cannot award the kill meal twice.');
 const damage=isolated(),attacker=animal(damage,'wolf'),target=animal(damage,'nimble',1210,1200);attacker.energy=40;target.auto=false;const hp=target.hp;run(damage,.1);assert(target.hp<hp);assert(target.flash>0);
 const defense=isolated(),defender=animal(defense,'nimble'),danger=animal(defense,'wolf',1240,1200);defender.genes.horns=[1,1];defender.genes.claws=[1,0];defender.energy=100;danger.energy=40;const predatorHp=danger.hp;
 run(defense,.1);assert(defense.stats.defends>0);assert(defender.defendTime>0);assert(danger.hp<predatorHp);assert(danger.fleeUntil>defense.time);assert(danger.vx>0,'The strike knocks the predator away.');
 function chase(fast){const s=isolated(),wolf=animal(s,'wolf'),hopper=animal(s,'frog',1270,1200);wolf.energy=70;hopper.energy=100;if(fast)hopper.genes.legs=[1,1];run(s,8);return{s,wolf,hopper};}
 const slower=chase(false),faster=chase(true);assert(slower.hopper.hp<=0,'A faster hunter catches slow prey.');assert(faster.hopper.hp>0,'Swift prey escapes the same hunter.');assert(dist(faster.wolf,faster.hopper)>70);

 // Detection is used by real AI on either side, not just by the portrait renderer.
 function preyResponse(hiddenPredator){const s=isolated(),p=animal(s,'grasshopper'),f=animal(s,'fox',1330,1200);p.energy=100;f.energy=40;if(hiddenPredator)f.genes.camo=[1,1];run(s,.1);return p.action;}
 assert.equal(preyResponse(false),'fleeing');assert.notEqual(preyResponse(true),'fleeing');
 function predatorResponse(hiddenPrey){const s=isolated(),f=animal(s,'fox'),p=animal(s,'rabbit',1400,1200);f.energy=40;p.energy=100;if(hiddenPrey)p.genes.camo=[1,1];run(s,.1);return f.action;}
 assert.equal(predatorResponse(false),'chasing');assert.notEqual(predatorResponse(true),'chasing');

 // Thirst prevents new conceptions, and poor habitats cannot refill wildlife for free.
 const family=isolated(),[a,b]=fullParents(family);assert(breedingReady(a,family));a.hydration=10;assert(!breedingReady(a,family));assert.equal(createChild(family,'sexual',a,b),null);
 const poor=isolated();barren(poor);poor.habitatAge=220;poor.wildlife.nextPreyAt=poor.wildlife.nextPredatorAt=0;run(poor,1);assert.equal(poor.entities.length,0,'A barren habitat does not get a free prey-food refill.');
 const rich=isolated();rich.habitatAge=220;rich.wildlife.nextPreyAt=0;run(rich,1);assert(rich.entities.some(e=>e.origin==='immigrant'),'Suitable resources allow explicit immigration.');

 // Below the hard cap, a crowded colony consumes the same habitat's resources faster.
 function competition(count){const s=isolated();s.world.bushes=[[-25,-25],[25,-25],[-25,25],[25,25]].map(([dx,dy])=>({x:1200+dx,y:1200+dy,food:9}));for(let i=0;i<count;i++){const e=animal(s,'nimble',1200+(i%5)*4,1200+Math.floor(i/5)*4);e.energy=25;}run(s,110);return{s,summary:resourceSummary(s),energy:s.entities.filter(e=>e.hp>0).reduce((sum,e)=>sum+e.energy,0)/count};}
 const sparse=competition(2),crowded=competition(20);
 assert(crowded.summary.foodRatio<sparse.summary.foodRatio,'More consumers deplete the same finite food supply.');
 assert(crowded.energy<sparse.energy*.6,'Scarcity lowers per-animal energy before the 32-Nimble hard cap.');
 assert(crowded.summary.hungry>sparse.summary.hungry,'The crowded colony reports more hungry animals.');

 // Older saves gain default hydration/stock/camouflage data without losing the lineage.
 for(const version of [1,2]){
  const source=createState();source.version=version;
  if(version===1){delete source.evolution;delete source.season;delete source.wildlife;}
  for(const e of source.entities){delete e.genes.camo;delete e.hydration;delete e.eatTime;delete e.defendTime;delete e.drinkTime;if(e.inheritedGenes)delete e.inheritedGenes.camo;}
  for(const p of source.world.ponds)for(const key of ['water','waterCapacity','aquaticFood','foodCapacity'])delete p[key];
  const restored=validateState(copy(source));assert.equal(restored.entities.length,source.entities.length);
  for(const e of restored.entities){assert.equal(e.hydration,100);assert.deepEqual(e.genes.camo,[0,0]);}
  for(const p of restored.world.ponds){assert(p.water>0&&p.waterCapacity>=p.water);assert(p.aquaticFood>0&&p.foodCapacity>=p.aquaticFood);}
 }
 const saved=isolated(),[sa,sb]=fullParents(saved);const queued=queueBreeding(saved,'sexual',sa,sb);assert(queued);queued.genes.camo=[1,0];queued.hydration=73;
 saved.world.ponds[0].water=42.5;saved.world.ponds[0].aquaticFood=5.25;sa.hydration=47.5;sa.eatTime=.4;sa.defendTime=.2;sa.drinkTime=.6;
 const restored=validateState(copy(saved));assert.equal(restored.world.ponds[0].water,42.5);assert.equal(restored.world.ponds[0].aquaticFood,5.25);assert.equal(restored.entities[0].hydration,47.5);assert.equal(restored.entities[0].eatTime,.4);assert.equal(restored.entities[0].defendTime,.2);assert.equal(restored.entities[0].drinkTime,.6);assert.equal(restored.entities[0].pregnancy.child.hydration,73);assert.deepEqual(restored.entities[0].pregnancy.child.genes.camo,[1,0]);
 const summary=resourceSummary(restored);assert(summary.totalFood>=0&&summary.foodRatio>=0&&summary.foodRatio<=1&&summary.waterRatio>=0&&summary.waterRatio<=1);
 for(const invalid of [s=>s.entities[0].hydration=-1,s=>s.entities[0].hydration=101,s=>s.world.ponds[0].water=-1,s=>s.entities[0].genes.camo=[2,0]]){const bad=copy(saved);invalid(bad);assert.throws(()=>validateState(bad));}
 console.log(`PASS: camouflage costs and AI detection; hydration/drinking for all registered animal types; finite terrestrial/aquatic food; weather water recovery; starvation/dehydration; predator meals, damage and automatic defense; speed-dependent pursuit; resource-sensitive immigration; old-save migration and pending-offspring roundtrips. ${((performance.now()-started)/1000).toFixed(1)}s`);
}finally{Math.random=originalRandom;}
