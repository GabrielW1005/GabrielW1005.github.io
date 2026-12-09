import assert from 'node:assert/strict';
import * as sim from './sim.js?v=20261209plumage';
import {ANIMALS,TRAITS,HABITATS} from './data.js?v=20261209plumage';
import {traitStats,growthProfile} from './evolution.js?v=20261209plumage';

const started=performance.now(),originalRandom=Math.random;
let seed=20261203;
Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const clone=value=>JSON.parse(JSON.stringify(value));
const live=s=>s.entities.filter(e=>e.hp>0);
const nimbles=s=>live(s).filter(e=>e.type==='nimble');
function run(s,seconds,onStep){for(let i=0;i<Math.ceil(seconds/.1);i++){sim.step(s,.1);onStep?.(s);}}
function isolated(){
 const s=sim.createState();s.autoBreed=false;s.mutation=false;s.time=0;s.habitatAge=0;
 s.evolution.nextAt=1e6;s.evolution.choicesPending=false;
 s.weather={type:'clear',intensity:0,remaining:180,age:0,cycle:0};
 s.season={index:0,name:'Spring',age:0,cycle:0};
 s.wildlife.nextPreyAt=s.wildlife.nextPredatorAt=s.wildlife.nextReproduceAt=1e6;
 s.wildlife.immigrationAt=Object.fromEntries(Object.keys(ANIMALS).map(k=>[k,1e6]));
 s.world.bushes=[{x:2400,y:1800,kind:'berry',food:9,pollination:0}];
 s.world.ponds=[{x:2700,y:1800,rx:160,ry:120,water:160,waterCapacity:160,aquaticFood:18,foodCapacity:18}];
 s.world.shelters=[{x:100,y:100,r:60}];s.world.trees=[];s.world.rocks=[];
 s.entities=[];s.events=[];s.effects=[];return s;
}
let template;
function add(s,type='nimble',sex='F',age=sim.lifeHistory(type).maturity+1,x=2400,y=1800){
 template??=clone(sim.createState().entities.find(e=>e.type==='nimble'));
 const e={...clone(template),id:s.nextId++,type,diet:type==='nimble'?'omnivore':ANIMALS[type]?.diet,sex,age,x,y,spawnX:x,spawnY:y,vx:0,vy:0,angle:0,lifespan:1000,genes:Object.fromEntries(TRAITS.map(t=>[t.key,[0,0]])),energy:100,hydration:100,auto:false,cooldown:0,rejectionCooldown:0,courtPartner:null,courtTime:0,pregnancy:null,wildPregnancy:null,gestation:0,deathAt:null,causeOfDeath:'',wildCooldown:100,feedCooldown:0,huntCooldown:0,defendCooldown:100,dashCooldown:100,hitCooldown:0,phaseTime:0,fleeUntil:0,eatTime:0,defendTime:0,drinkTime:0,attack:0,flash:0,target:null,wander:null,leapTime:0,burrowTime:0,alarmTime:0,poisonTime:0,poisonDamage:0};
 e.hp=traitStats(e,s).maxHp;e.growthHpMax=e.hp;e.energy=traitStats(e,s).maxEnergy;s.entities.push(e);return e;
}
function parents(s){return[add(s),add(s,'nimble','M',undefined,2440,1800)];}
function ready(s,e){e.age=sim.lifeHistory(e.type).maturity+1;e.hp=traitStats(e,s).maxHp;e.growthHpMax=e.hp;e.energy=traitStats(e,s).maxEnergy;e.hydration=100;e.cooldown=e.rejectionCooldown=0;e.courtPartner=null;e.courtTime=0;e.pregnancy=null;e.gestation=0;}
function fulfill(s){s.time=0;s.season={index:0,name:'Spring',age:0,cycle:0};for(const e of nimbles(s))ready(s,e);}

try{
 assert.equal(typeof sim.requestBreeding,'function');
 assert.equal(typeof sim.queuedBreedingStatus,'function');
 assert.equal(typeof sim.cancelBreedingRequest,'function');
 assert.equal(typeof growthProfile,'function');

 // All species grow continuously rather than switching from a baby icon to an adult icon.
 const growthState=isolated(),adultLengths=new Set();
 for(const type of ['nimble',...Object.keys(ANIMALS)]){
  const e=add(growthState,type),maturity=sim.lifeHistory(type).maturity;
  const samples=[0,.1,.25,.5,.75,.99,1,1.5].map(f=>{e.age=maturity*f;return{...growthProfile(e),stats:traitStats(e,growthState)};});
  assert(samples[0].scale>0&&samples[0].scale<.6,`${type}: a newborn is visibly small.`);
  assert(samples[0].bodyLengthCm<samples.at(-1).bodyLengthCm*.6);
  for(let i=1;i<samples.length;i++){
   assert(samples[i].scale>=samples[i-1].scale,`${type}: linear size never shrinks during development.`);
   assert(samples[i].stats.mass>=samples[i-1].stats.mass,`${type}: body mass grows with age.`);
   assert(samples[i].stats.foodNeed>0&&Number.isFinite(samples[i].stats.foodNeed),`${type}: each stage has a real food demand.`);
   assert(samples[i].stats.maxHp>=samples[i-1].stats.maxHp);
   assert(samples[i].stats.speed>0&&Number.isFinite(samples[i].stats.speed));
  }
  assert(samples[0].stats.mass<samples.at(-1).stats.mass*.5);
  const evolved=clone(e);evolved.genes.size=[1,1];
  assert(traitStats(evolved,growthState).foodNeed>traitStats(e,growthState).foodNeed,`${type}: a larger body at the same age has greater food upkeep.`);
  assert.equal(samples.at(-1).scale,1);
  assert.equal(samples.at(-1).bodyLengthCm,samples.at(-1).adultBodyLengthCm);
  adultLengths.add(samples.at(-1).bodyLengthCm.toFixed(2));
  for(const ratio of [.25,.5,1]){
   e.age=maturity*ratio-.0001;const left=growthProfile(e).scale;
   e.age=maturity*ratio+.0001;const right=growthProfile(e).scale;
   assert(Math.abs(right-left)<.001,`${type}: a stage boundary has no size jump.`);
  }
  e.age=0;const birthStage=growthProfile(e).stage;e.age=maturity*.7;const youngStage=growthProfile(e).stage;e.age=maturity+1;
  assert.notEqual(birthStage,growthProfile(e).stage);assert.notEqual(youngStage,growthProfile(e).stage);
  e.age=e.lifespan*.96;assert.match(growthProfile(e).stage,/elder|old/i);
 }
 assert(adultLengths.size>=10,'Species have distinct physical scales.');
 const base=add(growthState),bigger=clone(base);bigger.genes.size=[1,1];
 assert(growthProfile(bigger).bodyLengthCm>growthProfile(base).bodyLengthCm);
 assert(traitStats(bigger,growthState).mass>traitStats(base,growthState).mass);
 assert(traitStats(bigger,growthState).foodNeed>traitStats(base,growthState).foodNeed);
 const injuredState=isolated(),growing=add(injuredState,'nimble','F',4);injuredState.world.bushes[0].food=0;growing.hp=5;growing.energy=10;
 const injuredRatio=growing.hp/traitStats(growing,injuredState).maxHp,storedFood=growing.energy;run(injuredState,2);
 assert(growing.hp/traitStats(growing,injuredState).maxHp<=injuredRatio+.002,'Growth preserves the injured health fraction rather than resetting the animal to full health.');
 assert(growing.energy<storedFood,'Growth cannot refill stored food.');
 assert(growthProfile(growing).scale>growthProfile({...growing,age:4}).scale);
 const injuredSnapshot=clone(injuredState);injuredSnapshot.entities[0].growthHpMax=.001;const resumedInjury=sim.validateState(injuredSnapshot),injuredAgain=resumedInjury.entities[0],resumedRatio=injuredAgain.hp/traitStats(injuredAgain,resumedInjury).maxHp;run(resumedInjury,.2);assert(injuredAgain.hp/traitStats(injuredAgain,resumedInjury).maxHp<=resumedRatio+.002,'Loading derives growth bookkeeping instead of trusting a saved maximum that could cause free healing.');

 // Food-web roles depend on the actual individuals, not a fixed Nimble/prey category.
 const roles=isolated(),hunterNimble=add(roles),fox=add(roles,'fox','M',undefined,2410,1800);hunterNimble.diet='carnivore';
 assert(!sim.huntingStatus(roles,hunterNimble,fox).ok);assert(sim.huntingStatus(roles,fox,hunterNimble).ok);
 assert(sim.foodWebRole(roles,hunterNimble).vulnerable);
 const smallFoodNeed=traitStats(hunterNimble,roles).foodNeed;hunterNimble.genes.size=[1,1];hunterNimble.genes.claws=[1,1];
 assert(sim.huntingStatus(roles,hunterNimble,fox).ok,'A large, well-armed Nimble can hunt an animal that once threatened it.');assert(!sim.huntingStatus(roles,fox,hunterNimble).ok);
 const largeRole=sim.foodWebRole(roles,hunterNimble);assert(largeRole.canHunt&&!largeRole.vulnerable);assert(traitStats(hunterNimble,roles).foodNeed>smallFoodNeed);
 hunterNimble.age=0;assert(!sim.huntingStatus(roles,hunterNimble,fox).ok);assert(sim.huntingStatus(roles,fox,hunterNimble).ok,'An evolved parent does not make its tiny newborn safe from a larger hunter.');
 function encounter(evolved){const s=isolated(),n=add(s),f=add(s,'fox','M',undefined,2410,1800);n.diet='carnivore';n.auto=true;n.energy=f.energy=40;if(evolved){n.genes.size=[1,1];n.genes.claws=[1,1];}const initialFoxHp=f.hp;run(s,.1);return{s,n,f,initialFoxHp};}
 const vulnerable=encounter(false),dominant=encounter(true);assert.equal(vulnerable.n.action,'fleeing');assert.equal(dominant.n.action,'hunting');assert.equal(dominant.f.action,'fleeing');assert(dominant.f.hp<dominant.initialFoxHp,'Role reversal changes actual chase, attack, and avoidance behavior.');

 // Metamorphosis is a developmental life cycle, distinct from genetic evolution.
 for(const type of ['bee','beetle','butterfly']){
  const e=add(growthState,type),m=sim.lifeHistory(type).maturity;e.age=0;assert.equal(sim.developmentPhase(e),'larva');e.age=m*.6;assert.equal(sim.developmentPhase(e),'pupa');e.age=m;assert.equal(sim.developmentPhase(e),'adult-form');
 }
 const hopper=add(growthState,'grasshopper');hopper.age=0;assert.equal(sim.developmentPhase(hopper),'nymph');hopper.age=sim.lifeHistory(hopper.type).maturity;assert.equal(sim.developmentPhase(hopper),'adult-form');
 for(const type of ['frog','glowtoad']){const e=add(growthState,type);e.age=0;assert.equal(sim.developmentPhase(e),'tadpole');assert.notEqual(sim.dietOf(e),'carnivore','Young tadpoles can use aquatic resources.');e.age=sim.lifeHistory(e.type).maturity+1;assert.equal(sim.developmentPhase(e),'adult-form');assert.equal(sim.dietOf(e),ANIMALS[type].diet);}
 const tadpoleState=isolated(),pond=tadpoleState.world.ponds[0],tadpole=add(tadpoleState,'frog','F',1,pond.x,pond.y);tadpole.energy=20;const pondFood=pond.aquaticFood;run(tadpoleState,.1);assert(tadpole.energy>20&&pond.aquaticFood<pondFood,'Tadpole feeding uses the actual finite aquatic stock.');
 const savedTadpole=sim.validateState(clone(tadpoleState)).entities.find(e=>e.id===tadpole.id);assert.equal(savedTadpole.diet,'carnivore','A temporary tadpole diet does not overwrite the inherited adult diet during saving.');assert.equal(sim.dietOf(savedTadpole),'omnivore');savedTadpole.age=sim.lifeHistory(savedTadpole.type).maturity;assert.equal(sim.dietOf(savedTadpole),'carnivore','A loaded tadpole still develops the frog adult feeding strategy.');
 function pollinating(age){const s=isolated(),bee=add(s,'bee','F',age);s.world.bushes=[{x:2400,y:1800,kind:'flower',food:0,pollination:0}];bee.energy=20;const x=bee.x,y=bee.y;run(s,1);return{s,bee,x,y};}
 const larva=pollinating(0),pupa=pollinating(sim.lifeHistory('bee').maturity*.6),adultPollinator=pollinating(sim.lifeHistory('bee').maturity);assert.equal(larva.s.world.bushes[0].pollination,0);assert.equal(pupa.s.world.bushes[0].pollination,0);assert(adultPollinator.s.world.bushes[0].pollination>0,'Only winged adult pollinators provide the regrowth effect.');assert.equal(pupa.bee.action,'pupating');assert.equal(pupa.s.stats.meals,0);assert.equal(pupa.bee.x,pupa.x);assert.equal(pupa.bee.y,pupa.y);

 // The direct-conception API retains readiness guards; user intent has a separate persistent queue.
 const failures=[
  ['maturity',(s,a)=>a.age=1,/matur|juvenile|young/i],
  ['recovery',(s,a)=>a.cooldown=20,/recover|cooldown|wait/i],
  ['food',(s,a)=>a.energy=1,/food|energy|hungr|feed/i],
  ['water',(s,a)=>a.hydration=1,/water|hydrat|thirst/i],
  ['health',(s,a)=>a.hp=1,/health|injur|heal|recover/i],
  ['fertile window',s=>{s.time=40;s.season.index=3;s.season.name='Winter';},/fertil|window|season/i]
 ];
 for(const [name,change,reason] of failures){
  const s=isolated(),[a,b]=parents(s);change(s,a,b);
  assert.equal(sim.queueBreeding(s,'sexual',a,b),null,`${name}: no premature conception.`);
  const request=sim.requestBreeding(s,'sexual',a,b);
  assert(request.ok&&request.queued,`${name}: a valid living pair can queue a later attempt: ${request.reason}`);
  assert.equal(s.breedingQueue.length,1);assert.equal(a.pregnancy,null);assert.equal(sim.populationLimits(s).pending,0);
  assert.match(sim.queuedBreedingStatus(s,a).reason,reason);
  assert(sim.requestBreeding(s,'sexual',b,a).ok);assert.equal(s.breedingQueue.length,1,'Repeated pair selection cannot make duplicate queue records.');
  const queuedCopy=sim.validateState(clone(s));assert.equal(queuedCopy.breedingQueue.length,1,`${name}: queued intent survives a save.`);
  fulfill(queuedCopy);run(queuedCopy,1.2);const mother=queuedCopy.entities.find(e=>e.id===a.id);
  assert(mother.pregnancy,`${name}: the queued attempt conceives after real readiness returns.`);
  assert.equal(queuedCopy.breedingQueue.length,0);assert.equal(sim.populationLimits(queuedCopy).pending,1);
  run(queuedCopy,11);assert.equal(queuedCopy.stats.births,1,'One queued intent produces exactly one offspring.');
 }

 const readyWorld=isolated(),[rf,rm]=parents(readyWorld),immediate=sim.requestBreeding(readyWorld,'sexual',rm,rf);
 assert(immediate.ok&&!immediate.queued&&immediate.child,'A ready request conceives immediately.');assert.equal(rf.pregnancy.child.id,immediate.child.id);
 assert.equal(rf.pregnancy.fatherId,rm.id);
 const currentChild=rf.pregnancy.child.id,nextBrood=sim.requestBreeding(readyWorld,'sexual',rf,rm);
 assert(nextBrood.ok&&nextBrood.queued,'Already expecting parents can request a later brood.');assert.equal(rf.pregnancy.child.id,currentChild,'Queuing a later attempt never replaces the developing offspring.');
 const expectantCopy=sim.validateState(clone(readyWorld));assert.equal(expectantCopy.breedingQueue.length,1);assert.equal(expectantCopy.entities.find(e=>e.id===rf.id).pregnancy.child.id,currentChild);
 assert(sim.cancelBreedingRequest(readyWorld,sim.queuedBreedingStatus(readyWorld,rf).request));assert.equal(rf.pregnancy.child.id,currentChild,'Canceling an intent does not cancel an already conceived pregnancy.');
 const cloneWorld=isolated(),budder=add(cloneWorld);cloneWorld.evolution.levels.asexual=1;budder.cooldown=25;
 assert(sim.requestBreeding(cloneWorld,'asexual',budder).queued);fulfill(cloneWorld);run(cloneWorld,1.2);assert(budder.pregnancy);assert.equal(budder.pregnancy.mode,'asexual');assert.deepEqual(budder.pregnancy.child.parents,[budder.id]);
 const replaceWorld=isolated(),[pf,pm]=parents(replaceWorld),replacement=add(replaceWorld,'nimble','M',undefined,2460,1800);pf.cooldown=25;
 assert(sim.requestBreeding(replaceWorld,'sexual',pf,pm).queued);const replaced=sim.requestBreeding(replaceWorld,'sexual',pf,replacement);assert(replaced.queued);assert.match(replaced.reason,/replac/i);assert.equal(replaceWorld.breedingQueue.length,1);assert.equal(sim.queuedBreedingStatus(replaceWorld,pm).queued,false);assert.equal(sim.queuedBreedingStatus(replaceWorld,replacement).queued,true);
 const cancelWorld=isolated(),[cf,cm]=parents(cancelWorld);cf.cooldown=30;assert(sim.requestBreeding(cancelWorld,'sexual',cf,cm).queued);assert(sim.cancelBreedingRequest(cancelWorld,sim.queuedBreedingStatus(cancelWorld,cf).request.id));assert.equal(cancelWorld.breedingQueue.length,0);fulfill(cancelWorld);run(cancelWorld,1.2);assert.equal(cf.pregnancy,null,'Canceling removes the future attempt.');
 for(const invalid of [(s,a,b)=>b.sex=a.sex,(s,a,b)=>b.hp=0,(s,a,b)=>s.entities.splice(s.entities.indexOf(b),1)]){
  const s=isolated(),[a,b]=parents(s);invalid(s,a,b);const request=sim.requestBreeding(s,'sexual',a,b);assert(!request.ok);assert.equal(s.breedingQueue.length,0);assert.equal(a.pregnancy,null);
 }
 const selfWorld=isolated(),self=add(selfWorld);assert(!sim.requestBreeding(selfWorld,'sexual',self,self).ok);assert.equal(selfWorld.breedingQueue.length,0);
 const elderWorld=isolated(),[ef,em]=parents(elderWorld);ef.age=ef.lifespan*.96;const elderRequest=sim.requestBreeding(elderWorld,'sexual',ef,em);assert(!elderRequest.ok);assert.match(elderRequest.reason,/elder|reproduct|age/i);assert.equal(elderWorld.breedingQueue.length,0,'A permanent end of fertility is explained rather than queued forever.');
 const diedWorld=isolated(),[df,dm]=parents(diedWorld);df.cooldown=30;assert(sim.requestBreeding(diedWorld,'sexual',df,dm).queued);dm.hp=0;run(diedWorld,1.2);assert.equal(diedWorld.breedingQueue.length,0,'A dead partner removes an impossible queue entry.');assert.equal(df.pregnancy,null);

 // Full colonies wait without occupying extra reserved birth slots, then conceive once space opens.
 const capacity=isolated(),[ca,cb]=parents(capacity);
 for(let i=2;i<32;i++)add(capacity,'nimble',i%2?'M':'F',undefined,2400+i,1840);
 const capRequest=sim.requestBreeding(capacity,'sexual',ca,cb);assert(capRequest.ok&&capRequest.queued);
 assert.equal(sim.populationLimits(capacity).pending,0);assert.equal(capacity.breedingQueue.length,1);run(capacity,.5);assert.equal(ca.pregnancy,null);
 capacity.entities.at(-1).hp=0;run(capacity,1.2);assert(ca.pregnancy);assert.equal(sim.populationLimits(capacity).livingNimbles+sim.populationLimits(capacity).pending,32);
 const traveling=isolated(),[ta,tb]=parents(traveling);ta.cooldown=30;assert(sim.requestBreeding(traveling,'sexual',ta,tb).queued);
 const destination=sim.createState(1,traveling);assert.equal(destination.breedingQueue.length,1,'Travel preserves queued pair identity.');assert.equal(traveling.breedingQueue.length,1,'Travel cannot mutate the previous region queue.');
 fulfill(destination);run(destination,1.2);assert(destination.entities.find(e=>e.id===ta.id).pregnancy);assert.equal(destination.breedingQueue.length,0);

 // Legacy adults and unborn animals keep their ages while missing new queue state gets a safe default.
 for(const version of [1,2]){
  const source=isolated(),[a,b]=parents(source);assert(sim.queueBreeding(source,'sexual',a,b));source.version=version;delete source.breedingQueue;
  const childAge=a.pregnancy.child.age,adultAge=a.age;if(version===1){delete source.evolution;delete source.season;delete source.wildlife;}
  const migrated=sim.validateState(clone(source));assert.deepEqual(migrated.breedingQueue,[]);assert.equal(migrated.entities[0].age,adultAge);assert.equal(migrated.entities[0].pregnancy.child.age,childAge);
  assert(growthProfile(migrated.entities[0].pregnancy.child).scale<growthProfile(migrated.entities[0]).scale);
 }
 console.log(`PASS: continuous growth and real species scale for ${Object.keys(ANIMALS).length+1} animal types; age/mass/food tradeoffs; no free growth healing; deferred manual breeding readiness, save/travel/cancel/death/capacity and duplicate guards; legacy migration. ${((performance.now()-started)/1000).toFixed(1)}s`);
}finally{Math.random=originalRandom;}
