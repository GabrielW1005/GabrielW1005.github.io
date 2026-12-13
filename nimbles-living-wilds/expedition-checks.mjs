import assert from 'node:assert/strict';
import {createState,step,validateState,createChild,queueBreeding,addChild,breedingStatus,colonyBreedingStatus,setWeather,lifeHistory} from './sim.js?v=20261209plumage';
import {TRAITS,ANIMALS,HABITATS,PLANTS} from './data.js?v=20261209plumage';
import {traitStats,breedingReady,chooseMutation,setTraitTarget,MUTATIONS} from './evolution.js?v=20261209plumage';
import {START_SITES,startPosition,MAP_PRESETS,DIFFICULTIES,initExploration,revealExploration,isExplored,visibleToColony,explorationPercent,initExpedition,updateExpedition,expeditionSummary,EXPEDITION_GOALS} from './expedition.js?v=20261209plumage';

const originalRandom=Math.random,started=performance.now();let seed=20261202;
Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const clone=x=>JSON.parse(JSON.stringify(x)),alive=s=>s.entities.filter(e=>e.hp>0),nimbles=s=>alive(s).filter(e=>e.type==='nimble');
function run(s,seconds,onStep){for(let i=0;i<Math.ceil(seconds/.1);i++){step(s,.1);onStep?.(s);}}
function checkStartingSites(){
 const coordinates=new Set();
 for(const site of START_SITES){
  for(let level=0;level<HABITATS.length;level++){
   const s=createState(level,null,{startSite:site.id});
   const p=startPosition(s.world),founders=nimbles(s);
   assert.equal(founders.length,2);
   assert(founders.every(e=>Math.hypot(e.x-p.x,e.y-p.y)<100));
   assert(isExplored(s,p.x,p.y));
   if(site.id!=='center')assert(!isExplored(s,s.world.w/2,s.world.h/2));
   assert(s.world.bushes.some(b=>b.food>0&&Math.hypot(b.x-p.x,b.y-p.y)<160));
   assert(s.world.ponds.some(w=>Math.hypot(w.x-p.x,w.y-p.y)<420));
   assert(s.world.shelters.some(r=>Math.hypot(r.x-p.x,r.y-p.y)<150));
   assert.equal(validateState(clone(s)).world.startSite,site.id);
   coordinates.add([p.x,p.y].join(','));
  }
 }
 assert.equal(coordinates.size,4);
}
function isolated(level=0,setup={}){
 const s=createState(level,null,setup);s.autoBreed=false;s.mutation=false;s.time=0;s.habitatAge=0;s.evolution.nextAt=1e6;s.evolution.choicesPending=false;
 s.weather={type:'clear',intensity:0,remaining:180,age:0,cycle:0};s.season={index:0,name:'Spring',age:0,cycle:0};
 s.wildlife.nextPreyAt=s.wildlife.nextPredatorAt=s.wildlife.nextReproduceAt=1e6;s.wildlife.immigrationAt=Object.fromEntries(Object.keys(ANIMALS).map(k=>[k,1e6]));
 s.world.bushes=[{x:2400,y:1800,food:9},{x:2440,y:1800,food:9},{x:2400,y:1840,food:9}];s.world.ponds=[{x:2700,y:1800,rx:160,ry:120,water:160,waterCapacity:160,aquaticFood:18,foodCapacity:18}];s.world.shelters=[{x:100,y:100,r:60}];s.entities=[];s.events=[];s.effects=[];return s;
}
function add(s,type='nimble',sex='F',x=2400,y=1800){
 const t=createState().entities.find(e=>e.type==='nimble');
 const e={...clone(t),id:s.nextId++,type,diet:type==='nimble'?'omnivore':ANIMALS[type]?.diet,sex,x,y,spawnX:x,spawnY:y,vx:0,vy:0,angle:0,age:lifeHistory(type).maturity+1,lifespan:1000,genes:Object.fromEntries(TRAITS.map(t=>[t.key,[0,0]])),energy:100,hydration:100,auto:false,cooldown:0,rejectionCooldown:0,courtPartner:null,courtTime:0,pregnancy:null,gestation:0,deathAt:null,causeOfDeath:'',wildCooldown:0,feedCooldown:0,huntCooldown:0,defendCooldown:0,dashCooldown:100,hitCooldown:0,phaseTime:0,fleeUntil:0,eatTime:0,defendTime:0,drinkTime:0,attack:0,flash:0,target:null,wander:null};
 e.hp=traitStats(e,s).maxHp;e.growthHpMax=e.hp;e.energy=traitStats(e,s).maxEnergy;s.entities.push(e);return e;
}
function parents(s){return[add(s,'nimble','F'),add(s,'nimble','M',2440,1800)];}
function ready(e,s){e.age=lifeHistory(e.type).maturity+1;e.lifespan=1000;e.hp=traitStats(e,s).maxHp;e.growthHpMax=e.hp;e.energy=traitStats(e,s).maxEnergy;e.hydration=100;e.cooldown=e.rejectionCooldown=0;e.pregnancy=null;e.gestation=0;e.courtPartner=null;e.courtTime=0;}
try{
 // Individual physiology and the actual pair/global rules must give consistent answers.
 const s=isolated(),[a,b]=parents(s);assert(breedingReady(a,s));assert(breedingStatus(s,'sexual',a,b).ok);assert(colonyBreedingStatus(s,a).ok);
 const conditions=[['juvenile',e=>e.age=1,/young|juvenile|matur/i],['recovery',e=>e.cooldown=12,/recover|wait|cooldown/i],['food',e=>e.energy=1,/food|energy|feed|hungr/i],['water',e=>e.hydration=1,/water|hydrat|thirst/i],['health',e=>e.hp=1,/health|heal|injur/i],['elderly',e=>e.age=e.lifespan*.95,/old|elder|fertil|age/i]];
 for(const [label,change,reason] of conditions){ready(a,s);change(a);const status=breedingStatus(s,'sexual',a,b);assert(!status.ok,label);assert.match(status.reason,reason,label);assert(!colonyBreedingStatus(s,a).ok,label);assert.equal(queueBreeding(s,'sexual',a,b),null,label);}
 ready(a,s);b.sex='F';assert(!breedingStatus(s,'sexual',a,b).ok);assert(!colonyBreedingStatus(s,a).ok);b.sex='M';
 assert(!breedingStatus(s,'asexual',a).ok);assert.equal(queueBreeding(s,'asexual',a),null);
 s.time=40;s.season.index=3;s.season.name='Winter';assert(!breedingStatus(s,'sexual',a,b).ok,'Female fertile windows apply equally to the action and status.');s.time=0;s.season.index=0;s.season.name='Spring';

 // The former silent 24-Nimble limit is replaced by truthful capacity explanations.
 const cap=isolated(),[ca,cb]=parents(cap);for(let i=2;i<32;i++)add(cap,'nimble',i%2?'M':'F',2400+i,1840);
 assert(breedingReady(ca,cap),'The animal itself can be physiologically ready.');assert(!breedingStatus(cap,'sexual',ca,cb).ok);assert.match(colonyBreedingStatus(cap,ca).reason,/full|limit|space|capacity|32/i);assert.equal(queueBreeding(cap,'sexual',ca,cb),null);
 const retired=cap.entities.at(-1);retired.age=retired.lifespan+.01;run(cap,.1);assert.equal(retired.causeOfDeath,'old age');assert(retired.hp<=0);
 assert(breedingStatus(cap,'sexual',ca,cb).ok,'Natural old-age turnover frees a breeding slot while the recent corpse remains.');
 const child=queueBreeding(cap,'sexual',ca,cb);assert(child);assert(!colonyBreedingStatus(cap,cap.entities[2]).ok,'Reserved offspring count toward the colony limit.');const childId=child.id;
 const duplicate=queueBreeding(cap,'sexual',ca,cb);assert.equal(duplicate,null);assert.equal(ca.pregnancy.child.id,childId);
 run(cap,12);assert.equal(nimbles(cap).length,32);assert.equal(cap.entities.filter(e=>e.id===childId).length,1);assert.equal(cap.stats.births,1);assert.equal(addChild(cap,child,ca,cb,'sexual'),false);

 // A reserved birth cannot be crowded out by wildlife or recent corpses.
 const full=isolated(),[fa,fb]=parents(full);for(let i=2;i<31;i++)add(full,'nimble',i%2?'M':'F',2400+i,1840);for(let i=0;i<56;i++)add(full,'beetle',i%2?'M':'F',3500+i*3,2600);
 assert.equal(alive(full).length,87);const reserved=queueBreeding(full,'sexual',fa,fb);assert(reserved);for(let i=0;i<8;i++){const dead=add(full,'rabbit','F',1000+i,1000);dead.hp=0;dead.deathAt=0;dead.causeOfDeath='old age';}
 assert(!breedingStatus(full,'sexual',full.entities[2],full.entities[3]).ok);full.wildlife.nextPreyAt=0;run(full,12);assert(full.entities.some(e=>e.id===reserved.id&&e.hp>0));assert(alive(full).length<=88);assert.equal(full.stats.births,1);

 // Old age is a real endpoint for every species, with a visible cause and a freed slot.
 for(const type of ['nimble',...Object.keys(ANIMALS)]){const old=isolated(),e=add(old,type);e.lifespan=60;e.age=60.01;run(old,.1);assert(e.hp<=0,`${type} dies at the end of its lifespan.`);assert.match(e.causeOfDeath,/age|old/i);assert(old.stats.oldAge>0);run(old,6);assert(!old.entities.includes(e),'Fallen bodies expire instead of accumulating forever.');}

 // Cold and heat directly affect health; appropriate traits improve the outcome.
 function exposure(temp,adaptation={},difficulty='balanced'){const st=isolated(0,{difficulty});st.habitat={...st.habitat,temp};const e=add(st);for(const [key,level] of Object.entries(adaptation))e.genes[key]=level===2?[1,1]:[1,0];e.hp=traitStats(e,st).maxHp;const initial=e.hp;run(st,16);return{state:st,e,loss:(initial-e.hp)/initial};}
 const cold=exposure(-22),furred=exposure(-22,{fur:2});assert(cold.loss>0);assert(furred.loss<cold.loss,'Fur reduces cold injury.');
 const heat=exposure(48),eared=exposure(48,{ears:2});assert(heat.loss>0);assert(eared.loss<heat.loss,'Large ears improve heat release.');
 for(const [temp,cause] of [[-45,/cold|freez/i],[65,/heat|overheat/i]]){const st=isolated();st.habitat={...st.habitat,temp};const e=add(st);e.hp=.01;run(st,2);assert(e.hp<=0);assert.match(e.causeOfDeath,cause);}
 const gentle=exposure(48,{},'gentle'),harsh=exposure(48,{},'harsh');assert(harsh.loss>gentle.loss,'Difficulty changes actual survival pressure.');

 // Wild animals have visible gestation/recovery and pass one allele per parent.
 for(const type of Object.keys(ANIMALS)){
  const history=lifeHistory(type);assert(history.maturity>0&&history.gestation>0&&history.recovery>0&&history.lifespan>history.maturity);
  const wild=isolated();wild.habitatAge=650;const female=add(wild,type,'F'),male=add(wild,type,'M',2420,1800);
  for(const t of TRAITS){female.genes[t.key]=[0,0];male.genes[t.key]=t.key==='display'?[0,0]:[1,1];}female.hp=traitStats(female,wild).maxHp;male.hp=traitStats(male,wild).maxHp;female.energy=male.energy=140;
  const compatiblePlant=ANIMALS[type].foods?.[0]||'berry';wild.world.bushes.push({x:2440,y:1840,kind:compatiblePlant,food:PLANTS[compatiblePlant].capacity});
  if(ANIMALS[type].diet==='carnivore')for(let i=0;i<3;i++)add(wild,ANIMALS[type].menu[0],'M',4000+i*20,3000);
  for(const adolescent of [female,male]){
   adolescent.age=history.maturity-.2;wild.wildlife.nextReproduceAt=0;run(wild,.1);
   assert.equal(female.wildPregnancy,null,`${type} needs both parents to reach maturity.`);
   adolescent.age=history.maturity+1;
  }
  wild.wildlife.nextReproduceAt=0;run(wild,.1);assert(female.wildPregnancy,`${type} represents developing offspring instead of an instant unexplained replacement.`);
  assert(female.wildPregnancy.remaining>0);const pendingId=female.wildPregnancy.child.id;const savedPregnancy=validateState(clone(wild));assert.equal(savedPregnancy.entities.find(e=>e.id===female.id).wildPregnancy.child.id,pendingId);
  run(wild,history.gestation+1);const offspring=wild.entities.find(e=>e.id===pendingId);assert(offspring&&offspring.hp>0,`${type} completes development.`);assert.deepEqual(offspring.parents,[female.id,male.id]);assert(offspring.generation>female.generation);for(const t of TRAITS)assert.deepEqual(offspring.inheritedGenes[t.key],[female.genes[t.key][0],male.genes[t.key][1]]);assert(female.wildCooldown>0&&male.wildCooldown>0);
 }

 // Scouting orders yield to immediate survival, then resume without losing the destination.
 const escape=isolated(),scout=add(escape),fox=add(escape,'fox','M',2450,1800);scout.auto=true;scout.target={x:2900,y:1800};scout.dashCooldown=0;scout.defendCooldown=10;fox.energy=100;
 const destination=clone(scout.target);run(escape,.1);assert.equal(scout.action,'fleeing');assert(scout.vx<0,'An automatic escape dash points away from the predator, even when the destination lies toward it.');assert(scout.dashTime>0);assert.deepEqual(scout.target,destination);
 const thirstyOrder=isolated(),drinker=add(thirstyOrder,'nimble','F',2700,1800);drinker.auto=true;drinker.hydration=10;drinker.target={x:3400,y:1800};const waterDestination=clone(drinker.target);run(thirstyOrder,.1);assert.equal(drinker.action,'drinking');assert(drinker.hydration>10);assert.deepEqual(drinker.target,waterDestination);drinker.hydration=95;drinker.eatTime=0;run(thirstyOrder,.1);assert.equal(drinker.action,'exploring');assert.deepEqual(drinker.target,waterDestination);
 const hungryOrder=isolated(),eater=add(hungryOrder);eater.auto=true;eater.energy=1;eater.target={x:3100,y:1800};const foodDestination=clone(eater.target);run(hungryOrder,.1);assert.equal(eater.action,'eating');assert(eater.energy>1);assert.deepEqual(eater.target,foodDestination);eater.energy=80;eater.eatTime=0;run(hungryOrder,.1);assert.equal(eater.action,'exploring');assert.deepEqual(eater.target,foodDestination);

 // Stale courtship IDs cannot keep a female waiting permanently for a canceled partner.
 const dangling=isolated(),[df,dm]=parents(dangling);df.auto=dm.auto=true;df.courtPartner=dm.id;dm.courtPartner=null;run(dangling,.1);assert.equal(df.courtPartner,null);assert.notEqual(df.action,'considering');
 const canceled=isolated(),[cf,cm]=parents(canceled);canceled.autoBreed=true;cf.auto=cm.auto=true;cf.courtPartner=cm.id;cm.courtPartner=cf.id;cf.courtTime=cm.courtTime=1;cm.energy=1;run(canceled,.1);assert.equal(cf.courtPartner,null);assert.equal(cm.courtPartner,null);assert.equal(cf.courtTime,0);run(canceled,1);assert.notEqual(cf.action,'considering');

 // Retuning is a paid future-generation change; research alone cannot reduce custom founder traits.
 const retuning=isolated(),[rf,rm]=parents(retuning);rf.genes.fur=rm.genes.fur=[1,1];const adultDNA=clone([rf.genes,rm.genes]);retuning.evolution.points=12;retuning.evolution.totalPoints=12;retuning.evolution.choicesPending=true;assert(chooseMutation(retuning,'fur').ok);
 const inheritedFur=createChild(retuning,'sexual',rf,rm);assert(inheritedFur);assert.deepEqual(inheritedFur.inheritedGenes.fur,[1,1]);assert.deepEqual(inheritedFur.genes.fur,[1,1],'A level-one research purchase does not reduce an inherited level-two custom trait.');
 retuning.evolution.choicesPending=true;const beforeRetune=retuning.evolution.points;assert(!setTraitTarget(retuning,'fur',1).ok,'Selecting the current target is not a paid or free loop.');assert.equal(retuning.evolution.points,beforeRetune);assert(retuning.evolution.choicesPending);
 for(const target of [-1,2,1.5,NaN]){assert(!setTraitTarget(retuning,'fur',target).ok);assert.equal(retuning.evolution.points,beforeRetune);assert(retuning.evolution.choicesPending);}
 assert(!setTraitTarget(retuning,'horns',0).ok,'Unresearched traits cannot be retuned.');assert(!setTraitTarget(retuning,'asexual',0).ok,'Reproduction abilities are not allele targets.');
 retuning.evolution.points=0;assert(!setTraitTarget(retuning,'fur',0).ok);assert(retuning.evolution.choicesPending);retuning.evolution.points=beforeRetune;
 assert(setTraitTarget(retuning,'fur',0).ok);assert.equal(retuning.evolution.points,beforeRetune-1);assert.equal(retuning.evolution.choicesPending,false);assert.deepEqual([rf.genes,rm.genes],adultDNA,'Retuning never rewrites an adult.');
 const afterRetune=retuning.evolution.points;assert(!setTraitTarget(retuning,'fur',1).ok,'One opportunity permits one change.');assert.equal(retuning.evolution.points,afterRetune);
 const sleek=createChild(retuning,'sexual',rf,rm);assert(sleek);assert.deepEqual(sleek.inheritedGenes.fur,[1,1]);assert.deepEqual(sleek.genes.fur,[0,0]);assert(sleek.mutations.some(name=>name.includes('Fur')));const retuneSave=validateState(clone(retuning));assert.equal(retuneSave.evolution.targets.fur,0);assert.equal(retuneSave.evolution.retunes.at(-1).target,0);assert.equal(retuneSave.evolution.retunes.at(-1).cost,1);

 // Starting choices are bounded and never remove the initial compatible pair.
 assert(MAP_PRESETS.length>=5);assert.deepEqual(new Set(DIFFICULTIES.map(d=>d.id)),new Set(['gentle','balanced','harsh']));
 for(const preset of MAP_PRESETS){const chosen=createState(preset.level,null,{difficulty:'gentle',founderGenes:preset.recommended});assert.equal(chosen.world.w,6400);assert.equal(chosen.world.h,4400);assert.equal(nimbles(chosen).length,2);assert.deepEqual(new Set(nimbles(chosen).map(e=>e.sex)),new Set(['F','M']));assert(nimbles(chosen).every(e=>Number.isFinite(e.lifespan)&&e.lifespan>e.age));}
 const excessive=createState(0,null,{founderGenes:Object.fromEntries(TRAITS.map(t=>[t.key,2]))});for(const e of nimbles(excessive))assert(Object.entries(e.genes).filter(([key])=>key!=='coat').reduce((sum,[,pair])=>sum+pair[0]+pair[1],0)===12,'The starting custom genome can spend exactly 12 points.');

 // Fog follows living colony travel, not a camera pan or a distant wildlife animal.
 const explore=createState(),founder=nimbles(explore)[0];assert(explorationPercent(explore)>0&&explorationPercent(explore)<25);const remote={x:explore.world.w-400,y:explore.world.h-400};assert(!isExplored(explore,remote.x,remote.y));
 const originalPct=explorationPercent(explore);explore.camera={...remote,zoom:1};revealExploration(explore,1);assert.equal(explorationPercent(explore),originalPct);const wild=explore.entities.find(e=>e.type!=='nimble');wild.x=remote.x;wild.y=remote.y;revealExploration(explore,1);assert(!isExplored(explore,remote.x,remote.y));
 founder.x=remote.x;founder.y=remote.y;revealExploration(explore,1);assert(isExplored(explore,remote.x,remote.y));assert(visibleToColony(explore,remote.x,remote.y));assert(explorationPercent(explore)>originalPct);founder.x=explore.world.w/2;founder.y=explore.world.h/2;revealExploration(explore,1);assert(isExplored(explore,remote.x,remote.y));assert(!visibleToColony(explore,remote.x,remote.y),'Discovered terrain remains remembered while distant animals are hidden.');
 const landmark=explore.expedition.landmarks[0];const points=explore.evolution.points;founder.x=landmark.x;founder.y=landmark.y;updateExpedition(explore,1);assert(explore.expedition.discovered.includes(landmark.id));assert(explore.evolution.points>points);const rewarded=explore.evolution.points;updateExpedition(explore,1);assert.equal(explore.evolution.points,rewarded,'A landmark rewards its discovery only once.');
 assert(EXPEDITION_GOALS.length>=4);assert(expeditionSummary(explore).goalTitle);const remembered=validateState(clone(explore));assert.equal(explorationPercent(remembered),explorationPercent(explore));assert(remembered.expedition.discovered.includes(landmark.id));

 // Repeatable studies have explicit progress and rotate after exactly one reward.
 const studies=createState();studies.expedition.goalIndex=1;studies.expedition.goalBaseline=studies.stats.forage;const studyGoal=EXPEDITION_GOALS[1],studyPoints=studies.evolution.points,completed=studies.expedition.completed;
 studies.stats[studyGoal.stat]+=studyGoal.target;updateExpedition(studies,1);assert.equal(studies.expedition.completed,completed+1);assert.equal(studies.evolution.points,studyPoints+1);assert.equal(studies.expedition.goalIndex,2);updateExpedition(studies,1);assert.equal(studies.evolution.points,studyPoints+1);
 studies.exploration.cells.fill(1);studies.expedition.goalIndex=0;studies.expedition.goalBaseline=studies.exploration.cells.length;updateExpedition(studies,1);assert.notEqual(EXPEDITION_GOALS[studies.expedition.goalIndex%EXPEDITION_GOALS.length].stat,'explored','A completely charted map never strands the active study.');
 for(const e of nimbles(studies))e.hp=0;revealExploration(studies,1);assert(studies.exploration.visible.every(n=>n===0),'No surviving colony means no current vision.');

 for(const change of [s=>s.exploration.cells.pop(),s=>s.exploration.cells[0]=2,s=>s.expedition.discovered=['site-999'],s=>s.expedition.discovered=['site-1','site-1']]){const invalid=clone(explore);change(invalid);assert.throws(()=>validateState(invalid));}

 // Mutations remain purchasable after the former eighteen-level total limit.
 const research=createState();research.evolution.levels={};for(const m of MUTATIONS.slice(0,9))research.evolution.levels[m.id]=m.maxLevel;
 research.evolution.points=100;research.evolution.totalPoints=100;research.evolution.choicesPending=true;const next=MUTATIONS.find(m=>(research.evolution.levels[m.id]||0)<m.maxLevel);assert(next);assert(chooseMutation(research,next.id).ok);

 // Existing small-world saves migrate without moving their creatures or erasing genealogy.
 for(const version of [1,2]){const old=isolated();old.version=version;delete old.lifeClockVersion;old.world.w=3200;old.world.h=2200;old.world.trees=[];old.world.rocks=[];const [oa,ob]=parents(old);oa.age=ob.age=40;oa.x=1500;oa.y=1100;ob.x=1540;ob.y=1100;delete old.exploration;delete old.expedition;delete old.difficulty;for(const e of old.entities){delete e.lifespan;delete e.causeOfDeath;delete e.thermalStress;delete e.heatStress;delete e.coldStress;}if(version===1){delete old.evolution;delete old.season;delete old.wildlife;}const restored=validateState(clone(old));assert.equal(restored.world.w,3200);assert.equal(restored.world.h,2200);assert.equal(restored.entities[0].x,1500);assert.equal(restored.entities[0].id,oa.id);assert(restored.entities.every(e=>e.lifespan>e.age));assert(restored.exploration&&restored.expedition);}
 // Very old pre-aging saves receive fertile migration grace, without rewriting explicit lifespans.
 const longLegacy=isolated();delete longLegacy.lifeClockVersion;longLegacy.world.w=3200;longLegacy.world.h=2200;longLegacy.world.trees=[];longLegacy.world.rocks=[];const [lf,lm]=parents(longLegacy);for(const e of [lf,lm]){e.age=5000;delete e.lifespan;}delete longLegacy.exploration;delete longLegacy.expedition;
 const migratedLong=validateState(clone(longLegacy)),[migratedFemale,migratedMale]=nimbles(migratedLong);assert.equal(migratedFemale.age,5000);assert(migratedFemale.lifespan>migratedFemale.age/.88,'Migrated animals retain a fertile grace period, not merely a few final elder seconds.');assert(colonyBreedingStatus(migratedLong,migratedFemale).ok,'A healthy compatible pre-aging pair can continue its lineage.');assert(breedingStatus(migratedLong,'sexual',migratedFemale,migratedMale).ok);const legacyChild=queueBreeding(migratedLong,'sexual',migratedFemale,migratedMale);assert(legacyChild);run(migratedLong,12);assert(migratedFemale.hp>0&&migratedMale.hp>0);assert(migratedLong.entities.some(e=>e.id===legacyChild.id&&e.hp>0));
 const explicitAging=clone(longLegacy);for(const e of explicitAging.entities)e.lifespan=5100;const explicitRestored=validateState(explicitAging);assert(explicitRestored.entities.every(e=>e.lifespan===5100),'Existing aging data is preserved exactly.');assert(!colonyBreedingStatus(explicitRestored,explicitRestored.entities[0]).ok,'An explicitly elderly animal is not rejuvenated by loading.');
 checkStartingSites();
 console.log(`PASS: truthful breeding status and reservations; survival-priority orders and courtship cleanup; paid retuning; corpse/colony capacity; all-species lifespans/gestation; repeatable study rewards; thermal injury and adaptation; map/start budgets; travel-only fog and one-time discoveries; continued mutations; legacy small-world saves. ${((performance.now()-started)/1000).toFixed(1)}s`);
}finally{Math.random=originalRandom;}
