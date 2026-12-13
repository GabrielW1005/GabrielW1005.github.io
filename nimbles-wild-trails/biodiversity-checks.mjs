import assert from 'node:assert/strict';
import {createState,step,validateState,createChild,queueBreeding,defend,useAbility,dietOf,lifeHistory,setWeather} from './sim.js?v=20261209plumage';
import {HABITATS,TRAITS,ANIMALS,PLANTS,TREE_TYPES,geneLevel} from './data.js?v=20261209plumage';
import {MUTATIONS,chooseMutation,traitStats} from './evolution.js?v=20261209plumage';
import {camouflageStrength,detectionRange,resourceSummary} from './ecology.js?v=20261209plumage';
import {MAP_PRESETS} from './expedition.js?v=20261209plumage';
import {recommendedFounderProfile,STARTER_DIETS} from './onboarding.js?v=20261209plumage';

const started=performance.now(),originalRandom=Math.random;let seed=20262317;
Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const copy=x=>JSON.parse(JSON.stringify(x)),living=s=>s.entities.filter(e=>e.hp>0),nimbles=s=>living(s).filter(e=>e.type==='nimble');
function run(s,seconds,onStep){for(let i=0;i<Math.ceil(seconds/.1);i++){step(s,.1);onStep?.(s);}}
function isolated(){
 const s=createState();s.autoBreed=false;s.mutation=false;s.time=0;s.habitatAge=0;s.evolution.nextAt=1e6;s.evolution.choicesPending=false;
 s.weather={type:'clear',intensity:0,remaining:180,age:0,cycle:0};s.season={index:0,name:'Spring',age:0,cycle:0};
 s.wildlife.nextPreyAt=s.wildlife.nextPredatorAt=s.wildlife.nextReproduceAt=1e6;s.wildlife.immigrationAt=Object.fromEntries(Object.keys(ANIMALS).map(k=>[k,1e6]));
 s.world.bushes=[{x:2400,y:1800,kind:'berry',food:9,pollination:0},{x:2440,y:1840,kind:'grass',food:PLANTS.grass.capacity,pollination:0}];
 s.world.ponds=[{x:2900,y:1800,rx:180,ry:130,water:160,waterCapacity:160,aquaticFood:18,foodCapacity:18}];
 s.world.shelters=[{x:100,y:100,r:60}];s.world.trees=[{x:2440,y:1800,r:30,kind:'apple'}];s.world.rocks=[];
 s.entities=[];s.effects=[];s.events=[];return s;
}
let template;
function animal(s,type='nimble',x=2400,y=1800,diet=type==='nimble'?'omnivore':ANIMALS[type]?.diet){
 template??=copy(createState().entities.find(e=>e.type==='nimble'));
 const e={...copy(template),id:s.nextId++,type,diet,x,y,spawnX:x,spawnY:y,vx:0,vy:0,angle:0,age:lifeHistory(type).maturity+1,lifespan:lifeHistory(type).lifespan,sex:'F',genes:Object.fromEntries(TRAITS.map(t=>[t.key,[0,0]])),hydration:100,energy:100,auto:true,cooldown:0,rejectionCooldown:0,courtPartner:null,courtTime:0,pregnancy:null,wildPregnancy:null,gestation:0,deathAt:null,causeOfDeath:'',attack:0,flash:0,feedCooldown:0,huntCooldown:0,hitCooldown:0,defendCooldown:0,dashCooldown:100,phaseTime:0,fleeUntil:0,eatTime:0,defendTime:0,drinkTime:0,wildCooldown:100,aiTimer:10,target:null,wander:null,leapTime:0,burrowTime:0,alarmTime:0,poisonTime:0,poisonDamage:0,leapCooldown:0,burrowCooldown:0,alarmCooldown:0};
 e.hp=traitStats(e,s).maxHp;e.growthHpMax=e.hp;e.energy=traitStats(e,s).maxEnergy;s.entities.push(e);return e;
}
function parents(s,diet='omnivore'){const a=animal(s,'nimble',2400,1800,diet),b=animal(s,'nimble',2440,1800,diet);b.sex='M';return[a,b];}
function fund(s){s.evolution.points=100;s.evolution.totalPoints=100;s.evolution.choicesPending=true;}
function removeFood(s){s.world.bushes=[];for(const p of s.world.ponds)p.aquaticFood=0;}
try{
 const newSpecies=['monkey','songbird','parrot','deer','boar','butterfly','bee','tiger','owl','thornback','gloamhound','glowtoad'];
 assert.equal(Object.keys(ANIMALS).length,22);for(const type of newSpecies)assert(ANIMALS[type],type);
 assert.equal(HABITATS.length,13);assert.equal(MAP_PRESETS.length,HABITATS.length);
 assert.deepEqual(HABITATS.slice(0,10).map(h=>h.name),['Clover Meadow','Reed Marsh','Pine Forest','Windy Highlands','Thorn Scrub','River Delta','Snow Valley','Ember Basin','Night Jungle','Wild Frontier']);
 assert.deepEqual(HABITATS.slice(10).map(h=>h.name),['Canopy Orchard','Crystal Grotto','Sunlit Savanna']);
 for(const [type,spec] of Object.entries(ANIMALS)){assert(['herbivore','carnivore','omnivore'].includes(spec.diet),`${type} has an explicit diet.`);assert(['prey','predator'].includes(spec.role));assert(spec.speed>0&&spec.hp>0);const h=lifeHistory(type);assert(h.lifespan>h.maturity&&h.gestation>0&&h.recovery>0);}
 for(const kind of ['berry','blueberry','grass','apple','banana','mushroom','flower','succulent']){const p=PLANTS[kind];assert(p);assert(p.capacity>0&&p.capacity<=12);assert(p.nutrition>0&&p.regrowth>0);}
 for(const kind of ['oak','pine','apple','banana','palm','acacia','frost','lantern'])assert(TREE_TYPES[kind]);
 const plantKinds=new Set(),treeKinds=new Set(),wildKinds=new Set();
 for(let level=0;level<HABITATS.length;level++){
  const s=createState(level);assert(s.world.bushes.length<=125&&s.world.trees.length<=230&&s.world.rocks.length<=64);assert(new Set(s.world.bushes.map(p=>p.kind)).size>=4);
  for(const p of s.world.bushes){assert(PLANTS[p.kind]);assert(p.food>=0&&p.food<=PLANTS[p.kind].capacity);assert(p.x>=0&&p.x<=s.world.w&&p.y>=0&&p.y<=s.world.h);plantKinds.add(p.kind);}
  for(const t of s.world.trees){assert(TREE_TYPES[t.kind]);treeKinds.add(t.kind);}
  for(const type of [...s.habitat.prey,...s.habitat.predators]){assert(ANIMALS[type]);wildKinds.add(type);}
  validateState(copy(s));
 }
 for(const kind of Object.keys(PLANTS))assert(plantKinds.has(kind),`${kind} is generated in a playable biome.`);
 for(const kind of Object.keys(TREE_TYPES))assert(treeKinds.has(kind),`${kind} has a biome.`);
 for(const type of newSpecies)assert(wildKinds.has(type),`${type} can occur in a playable biome.`);
 assert.deepEqual(STARTER_DIETS.map(d=>d.id),['herbivore','carnivore','omnivore']);
 for(let level=0;level<HABITATS.length;level++)for(const diet of STARTER_DIETS.map(d=>d.id)){
  const profile=recommendedFounderProfile(level,diet);assert.deepEqual(Object.keys(profile).sort(),TRAITS.map(t=>t.key).sort());
  assert(Object.entries(profile).every(([key,value])=>Number.isInteger(value)&&value>=0&&value<=(key==='coat'?8:2)));assert(Object.entries(profile).reduce((sum,[key,value])=>sum+(key==='coat'?0:value),0)<=12);
  if(diet==='carnivore')assert(profile.claws>=1&&profile.legs>=1);if(diet==='herbivore'){assert.equal(profile.claws,0);assert.equal(profile.venom,0);}
 }

 // Food choices are actual restrictions, with flexibility carrying an efficiency tradeoff.
 function plantMeal(diet){const s=isolated(),e=animal(s,'nimble',2400,1800,diet);e.energy=20;for(const patch of s.world.bushes)patch.soilPrey=0;const before=s.world.bushes[0].food;run(s,1);return{s,e,used:before-s.world.bushes[0].food,gain:e.energy-20};}
 const herb=plantMeal('herbivore'),omni=plantMeal('omnivore'),carn=plantMeal('carnivore');
 assert(herb.used>0&&herb.gain>0);assert(omni.used>0&&omni.gain>0);assert(herb.gain>omni.gain,'A specialized herbivore gets more plant energy than a flexible omnivore.');assert(carn.used<=0&&carn.gain<0,'Carnivores cannot refill from a berry plant.');
 function meatMeal(diet,claws=0){const s=isolated();removeFood(s);const e=animal(s,'nimble',2400,1800,diet),victim=animal(s,'beetle',2410,1800);e.energy=40;e.genes.claws=claws===2?[1,1]:claws===1?[1,0]:[0,0];victim.hp=1;run(s,.1);return{s,e,victim,gain:e.energy-40};}
 const meatCarn=meatMeal('carnivore'),meatOmni=meatMeal('omnivore',1),meatHerb=meatMeal('herbivore',2);
 assert(meatCarn.victim.hp<=0&&meatCarn.gain>0,'A carnivore can hunt with its innate teeth, without a claws mutation.');assert(meatOmni.victim.hp<=0&&meatOmni.gain>0);assert(meatCarn.gain>meatOmni.gain,'Carnivore meat specialization differs from omnivore flexibility.');assert(meatHerb.victim.hp>0&&meatHerb.gain<0,'Herbivores do not hunt prey despite having defensive claws.');
 const defensiveHerb=isolated(),grazing=animal(defensiveHerb,'nimble',2400,1800,'herbivore'),enemy=animal(defensiveHerb,'fox',2430,1800);grazing.genes.horns=[1,1];grazing.energy=60;enemy.hp=1;assert(defend(defensiveHerb,grazing));assert(enemy.hp<=0);assert(grazing.energy<=57,'A defensive kill gives a herbivore no meat energy.');assert.equal(defensiveHerb.stats.meals,0);

 for(const diet of ['herbivore','carnivore','omnivore']){
  const s=createState(0,null,{diet});assert(nimbles(s).every(e=>dietOf(e)===diet));const [a,b]=nimbles(s);s.autoBreed=false;for(const e of [a,b]){e.cooldown=0;e.energy=traitStats(e,s).maxEnergy;e.hydration=100;}
  const baby=createChild(s,'sexual',a,b);assert(baby);assert.equal(dietOf(baby),diet);
  fund(s);assert(chooseMutation(s,'asexual').ok);const clone=createChild(s,'asexual',a);assert(clone);assert.equal(dietOf(clone),diet);
  const traveled=createState(1,s);assert(nimbles(traveled).every(e=>dietOf(e)===diet));const restored=validateState(copy(traveled));assert(nimbles(restored).every(e=>dietOf(e)===diet));
 }
 const mixed=isolated(),[ma,mb]=parents(mixed,'herbivore');mb.diet='carnivore';assert(['herbivore','carnivore'].includes(createChild(mixed,'sexual',ma,mb).diet));

 // New allele-based traits inherit, charge research points, and change real stats.
 for(const key of ['spines','venom','sail']){
  const s=isolated(),[a,b]=parents(s);fund(s);const before=s.evolution.points,adultGenes=copy(a.genes);assert(chooseMutation(s,key).ok);assert(s.evolution.points<before);assert.deepEqual(a.genes,adultGenes);const child=createChild(s,'sexual',a,b);assert(child);assert(geneLevel(child,key)>0);assert(traitStats(child,s).foodNeed>traitStats({...a,age:child.age},s).foodNeed,'The adaptation adds upkeep when compared at the same developmental age.');
 }
 const statsWorld=isolated(),normal=animal(statsWorld),quilled=copy(normal),crested=copy(normal);quilled.genes.spines=[1,1];crested.genes.sail=[1,1];
 assert(traitStats(quilled,statsWorld).defense>traitStats(normal,statsWorld).defense);assert(traitStats(crested,statsWorld).heatPenalty<traitStats(normal,statsWorld).heatPenalty);assert(traitStats(crested,statsWorld).waterNeed>traitStats(normal,statsWorld).waterNeed);
 const spineWorld=isolated(),spiny=animal(spineWorld),bitingWolf=animal(spineWorld,'wolf',2410,1800);spiny.auto=false;spiny.genes.spines=[1,1];bitingWolf.energy=40;const wolfHp=bitingWolf.hp;run(spineWorld,.1);assert(spiny.hp<traitStats(spiny,spineWorld).maxHp);assert(bitingWolf.hp<wolfHp,'Contact with spines injures the attacker.');
 for(const type of ['boar','thornback']){const s=isolated(),hunter=animal(s,'wolf'),defender=animal(s,type,2410,1800);hunter.energy=40;const before=hunter.hp;run(s,.1);assert(hunter.hp<before,`${type} has real passive defensive damage.`);assert(defender.defendTime>0,`${type} exposes a defensive animation.`);}
 const stingWorld=isolated(),stung=animal(stingWorld,'fox'),bee=animal(stingWorld,'bee',2410,1800);stung.energy=40;run(stingWorld,.1);assert(stung.poisonTime>0,'A defensive bee sting causes timed venom.');
 const poisonWorld=isolated(),venomous=animal(poisonWorld,'nimble',2400,1800,'carnivore'),bitten=animal(poisonWorld,'boar',2410,1800);venomous.energy=40;venomous.genes.venom=[1,1];venomous.genes.size=[1,0];bitten.hp=80;run(poisonWorld,.1);assert(bitten.poisonTime>0&&bitten.poisonDamage>0,'A venomous bite creates timed poison damage against size-eligible prey.');const poisonHp=bitten.hp;venomous.auto=false;venomous.x=4000;run(poisonWorld,.5);assert(bitten.hp<poisonHp,'Poison continues after the hunter leaves.');bitten.hp=.001;run(poisonWorld,.5);assert(bitten.hp<=0);assert.match(bitten.causeOfDeath,/poison|venom/i);

 // A carnivorous prey species needs actual meals before producing more consumers.
 const frogHabitat=isolated(),frogMother=animal(frogHabitat,'frog'),frogFather=animal(frogHabitat,'frog',2420,1800);frogFather.sex='M';frogMother.wildCooldown=frogFather.wildCooldown=0;frogHabitat.habitatAge=650;frogHabitat.wildlife.nextReproduceAt=0;run(frogHabitat,.1);assert.equal(frogMother.wildPregnancy,null,'Aquatic plant stocks cannot justify a carnivorous frog conception.');for(let i=0;i<3;i++)animal(frogHabitat,'beetle',4000+i*20,3000);frogHabitat.wildlife.nextReproduceAt=0;run(frogHabitat,.1);assert(frogMother.wildPregnancy,'Eligible insects support an otherwise ready frog pair.');

 // Each active ability has a real state, a cost, a cooldown, and a failed-repeat guard.
 for(const id of ['leap','burrow','alarm']){
  const s=isolated(),e=animal(s);e.auto=false;const initial=e.energy;assert(!useAbility(s,e,id).ok);assert.equal(e.energy,initial);fund(s);assert(chooseMutation(s,id).ok);const energy=e.energy;const result=useAbility(s,e,id);assert(result.ok,`${id}: ${result.reason}`);assert(e[`${id}Time`]>0&&e[`${id}Cooldown`]>0);assert(e.energy<energy);const after=e.energy;assert(!useAbility(s,e,id).ok);assert.equal(e.energy,after,'Cooldown rejection cannot charge twice.');const remaining=e[`${id}Time`];run(s,.2);assert(e[`${id}Time`]<remaining);
 }
 const wet=isolated(),burrower=animal(wet,'nimble',wet.world.ponds[0].x,wet.world.ponds[0].y);wet.evolution.levels.burrow=1;const wetEnergy=burrower.energy;assert(!useAbility(wet,burrower,'burrow').ok);assert.equal(burrower.energy,wetEnergy,'Invalid underwater burrowing costs nothing.');
 const cover=isolated(),hider=animal(cover);cover.evolution.levels.burrow=1;assert(useAbility(cover,hider,'burrow').ok);assert(camouflageStrength(hider,cover)>0||detectionRange({},hider,cover,300)<300,'Burrowing has a real concealment effect.');
 const call=isolated(),caller=animal(call),fox=animal(call,'fox',2450,1800);call.evolution.levels.alarm=1;assert(useAbility(call,caller,'alarm').ok);assert(fox.fleeUntil>call.time,'An alarm call causes nearby predators to recoil.');
 function advance(leaping){const s=isolated(),e=animal(s);e.target={x:3400,y:1800};if(leaping){s.evolution.levels.leap=1;assert(useAbility(s,e,'leap').ok);}run(s,.7);return e.x-2400;}
 assert(advance(true)>advance(false),'Leaping changes actual movement rather than only drawing a ring.');

 // Food types affect nutrition and finite stocks; pollination raises nearby regeneration.
 const foodGains=[];
 for(const kind of Object.keys(PLANTS)){
  const s=isolated(),e=animal(s,'nimble',2400,1800,'herbivore');s.world.bushes=[{x:2400,y:1800,kind,food:PLANTS[kind].capacity,pollination:0}];e.energy=20;run(s,1);assert(e.energy>20,`${kind} is an edible resource.`);assert(s.world.bushes[0].food<PLANTS[kind].capacity,`${kind} food is actually consumed.`);foodGains.push(e.energy-20);
 }
 assert(new Set(foodGains.map(n=>n.toFixed(2))).size>2,'Different plants offer different food value.');
 function grow(bees){const s=isolated();s.world.bushes=[{x:2400,y:1800,kind:'flower',food:0,pollination:0}];for(let i=0;i<bees;i++){const e=animal(s,'bee');e.energy=60;e.wander={x:2400,y:1800};e.aiTimer=100;}run(s,5);return{s,plant:s.world.bushes[0]};}
 const pollinated=grow(1),unpollinated=grow(0),crowdPollinated=grow(10);assert(pollinated.plant.pollination>0);assert(pollinated.plant.food>unpollinated.plant.food,'A pollinator improves a nearby depleted plant’s regrowth.');assert(pollinated.plant.food<=PLANTS.flower.capacity);assert(pollinated.s.entities[0].energy<60,'Pollinating an empty flower cannot grant a free meal.');assert(crowdPollinated.plant.pollination<=1&&crowdPollinated.plant.food<=pollinated.plant.food*1.001,'Pollinator density cannot stack unbounded regeneration.');

 // Every new animal participates in hydration, age, and inherited reproduction.
 for(const type of newSpecies){
  const water=isolated(),p=water.world.ponds[0],e=animal(water,type,p.x+p.rx+3,p.y);e.hydration=10;let drank=false;run(water,6,()=>{drank||=e.drinkTime>0;});assert(e.hydration>10&&p.water<160,`${type} drinks finite water.`);assert(drank);
  const aged=isolated(),old=animal(aged,type);old.lifespan=50;old.age=50.01;run(aged,.1);assert(old.hp<=0);assert.equal(old.causeOfDeath,'old age');
 }

 // Previous saves acquire safe defaults; new fields persist in adults and queued offspring.
 for(const version of [1,2]){
  const source=createState();const [legacyFemale,legacyMale]=nimbles(source);for(const e of [legacyFemale,legacyMale]){e.cooldown=0;e.energy=traitStats(e,source).maxEnergy;e.hydration=100;}assert(queueBreeding(source,'sexual',legacyFemale,legacyMale));source.version=version;
  const legacyEntities=[...source.entities,...source.entities.flatMap(e=>[e.pregnancy?.child,e.wildPregnancy?.child].filter(Boolean))];
  for(const e of legacyEntities){delete e.diet;for(const key of ['spines','venom','sail']){delete e.genes[key];if(e.inheritedGenes)delete e.inheritedGenes[key];}for(const key of ['leapTime','burrowTime','alarmTime','poisonTime','poisonDamage','leapCooldown','burrowCooldown','alarmCooldown'])delete e[key];}
  for(const p of source.world.bushes){delete p.kind;delete p.pollination;delete p.soilPrey;}for(const t of source.world.trees)delete t.kind;
  if(version===1){delete source.evolution;delete source.season;delete source.wildlife;delete source.exploration;delete source.expedition;}
  const restored=validateState(copy(source));assert.equal(restored.entities.length,source.entities.length);assert(nimbles(restored).every(e=>dietOf(e)==='omnivore'));for(const e of restored.entities)for(const key of ['spines','venom','sail'])assert.deepEqual(e.genes[key],[0,0]);assert(restored.world.bushes.every(p=>p.kind==='berry'));for(const e of restored.entities)assert.equal(e.poisonTime,0);const legacyChild=nimbles(restored).find(e=>e.pregnancy).pregnancy.child;assert.equal(legacyChild.diet,'omnivore');assert.equal(legacyChild.poisonTime,0);for(const key of ['spines','venom','sail'])assert.deepEqual(legacyChild.genes[key],[0,0]);
 }
 const saved=isolated(),[sa,sb]=parents(saved,'carnivore');const queued=queueBreeding(saved,'sexual',sa,sb);assert(queued);queued.genes.venom=[1,0];queued.poisonTime=2;queued.poisonDamage=1;sa.leapTime=.4;sa.leapCooldown=5;sa.burrowTime=.3;sa.alarmTime=.2;sa.poisonTime=3;sa.poisonDamage=2;saved.world.bushes[0]={x:2400,y:1800,kind:'apple',food:3.25,pollination:.7};saved.world.trees[0].kind='banana';const restored=validateState(copy(saved)),adult=restored.entities[0];assert.equal(adult.diet,'carnivore');assert.equal(adult.leapTime,.4);assert.equal(adult.poisonDamage,2);assert.equal(adult.pregnancy.child.diet,'carnivore');assert.deepEqual(adult.pregnancy.child.genes.venom,[1,0]);assert.equal(adult.pregnancy.child.poisonTime,2);assert.equal(restored.world.bushes[0].kind,'apple');assert.equal(restored.world.bushes[0].pollination,.7);assert.equal(restored.world.trees[0].kind,'banana');
 for(const change of [s=>s.entities[0].diet='invalid',s=>s.world.bushes[0].kind='invalid',s=>s.entities[0].genes.venom=[2,0],s=>s.entities[0].poisonTime=-1]){const invalid=copy(saved);change(invalid);assert.throws(()=>validateState(invalid));}
 const summary=resourceSummary(restored);assert(summary.foodCapacity>0&&summary.foodRatio>=0&&summary.foodRatio<=1);
 console.log(`PASS: ${Object.keys(ANIMALS).length+1} animal types/${HABITATS.length} biomes; distinct finite flora/pollination; diet-specific food webs and inheritance; spines/venom/sail; paid active abilities/cooldowns; all-species drinking/aging and old-save migration. ${((performance.now()-started)/1000).toFixed(1)}s`);
}finally{Math.random=originalRandom;}
