import {hatches} from './life-art.js?v=20261217anatomy';
import {allowsWildTrait,bodyChoiceValid,applyBody,wildlifeDNA,inheritBody,readBodyDNA} from './morphology.js?v=20261217anatomy';
import {newMissions,restoreMissions,updateMissions} from './missions.js?v=20261217anatomy';
import {HABITATS,TRAITS,ANIMALS,PLANTS,TREE_TYPES,SEASONS,SEASON_LENGTH,geneLevel,clamp,rng} from './data.js?v=20261213orders';
import {applyPendingBody,MUTATIONS,getMutationLevel,traitStats,canReproduce,breedingReady,individualBreedingStatus,dietOf,growthProfile,developmentPhase,fertileWindow,getTemperature,maturityAge,elderAge,lifeStage} from './evolution.js?v=20261217anatomy';

import {STARTING_POINTS,applyFounderCoat,coatMatch,displaySignal,inheritPigments} from './appearance-genetics.js?v=20261217anatomy';
import {detectionRange,maximumDetectionRange} from './ecology.js?v=20261217anatomy';
import {START_SITES,startPosition,createWorld,initExploration,initExpedition,visibleToColony,updateExpedition,revealExploration,validateExploration,validateExpedition} from './expedition.js?v=20261217anatomy';
import {SpatialIndex,runtimeFor,beginRuntimeStep,cachedTraitStats} from './performance.js?v=20261217anatomy';

const TAU=Math.PI*2,MAX_NIMBLES=32,MAX_ENTITIES=88;
export {dietOf,growthProfile,developmentPhase};
const eatsPlants=e=>dietOf(e)!=='carnivore',eatsMeat=e=>dietOf(e)!=='herbivore';
const plantSpec=p=>PLANTS[p?.kind||'berry']||PLANTS.berry;
const soilCapacity=patch=>Math.round(plantSpec(patch).capacity/2);
const initialSoilPrey=patch=>Math.min(soilCapacity(patch),Math.floor(Math.max(0,patch.food)/2));
const aquatic=e=>ANIMALS[e.type]?.aquatic===true||e.type==='fish'||e.type==='frog';
const plantEfficiency=e=>dietOf(e)==='herbivore'?1.1:.9;
const meatEfficiency=e=>dietOf(e)==='carnivore'?1.1:.9;
const pollinator=e=>ANIMALS[e.type]?.pollinator&&developmentPhase(e)==='adult-form';
const WEATHER=new Set(['clear','rain','storm','snow','heat','fog']);
const severe=t=>['storm','snow','heat'].includes(t);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const predator=e=>ANIMALS[e.type]?.role==='predator';
const prey=e=>ANIMALS[e.type]?.role==='prey';
const livingNimbles=s=>s.entities.filter(e=>e.type==='nimble'&&e.hp>0);
const blankGenes=()=>Object.fromEntries(TRAITS.map(t=>[t.key,[0,0]]));
const copyGenes=genes=>Object.fromEntries(TRAITS.map(t=>[t.key,[...(genes?.[t.key]||[0,0])]]));
let activeState=null;
const statsFor=(s,e)=>activeState===s?cachedTraitStats(s,e,traitStats):traitStats(e,s);
function event(s,text){s.events.unshift({text,time:s.time});s.events=s.events.slice(0,8);}
function effect(s,e,text,color='#fff2bd'){runtimeFor(s).effects.add(s.effects,e.x,e.y-23,text,color,1.7);}
function caps(s){return{nimbles:Math.max(MAX_NIMBLES,s.legacy?.nimbleCap||0),entities:Math.max(MAX_ENTITIES,s.legacy?.entityCap||0)};}
function trimCorpses(s,extra=1){if(s.entities.length+extra<=150)return;const dead=s.entities.filter(e=>e.hp<=0).sort((a,b)=>(a.deathAt||0)-(b.deathAt||0)),remove=new Set(dead.slice(0,s.entities.length+extra-150).map(e=>e.id));s.entities=s.entities.filter(e=>!remove.has(e.id));}
const aliveCount=s=>s.entities.reduce((n,e)=>n+(e.hp>0?1:0),0);
const pendingCount=s=>s.entities.reduce((n,e)=>n+(e.type==='nimble'&&e.hp>0&&e.pregnancy?1:0),0);
const pendingWildCount=s=>s.entities.reduce((n,e)=>n+(e.hp>0&&e.wildPregnancy?1:0),0);
export function populationLimits(s){return{...caps(s),pending:pendingCount(s),pendingWild:pendingWildCount(s),livingNimbles:livingNimbles(s).length,livingEntities:aliveCount(s)};}
function birthRoom(s){const c=populationLimits(s);if(c.livingNimbles+c.pending>=c.nimbles)return{ok:false,reason:`Colony capacity: ${c.livingNimbles} living + ${c.pending} developing / ${c.nimbles} Nimbles. Aging and natural deaths free space; explore while the next generation grows.`};if(c.livingEntities+c.pending+c.pendingWild>=c.entities)return{ok:false,reason:'The ecosystem is at its animal capacity. Wait for space before another conception.'};return{ok:true,reason:'A birth space is available.'};}
function wildlifeRoom(s){return aliveCount(s)+pendingCount(s)+pendingWildCount(s)<caps(s).entities-4;}
const DIFFICULTY={gentle:{metabolism:.8,thermal:.65,regrowth:1.25,grace:150,threatInterval:110},balanced:{metabolism:1,thermal:1,regrowth:1,grace:90,threatInterval:85},harsh:{metabolism:1.15,thermal:1.25,regrowth:.75,grace:45,threatInterval:65}};
const difficulty=s=>DIFFICULTY[s.difficulty]||DIFFICULTY.balanced;
const LIFE_CLOCK_VERSION=1;
const baseLifespan=type=>ANIMALS[type]?.lifespan||({nimble:900,fox:900,wolf:1050,hawk:1000,snake:950,croc:1200,rabbit:570,fish:600,frog:660,beetle:240,grasshopper:210}[type]||720);
export function lifeHistory(type){return{maturity:maturityAge(type),gestation:ANIMALS[type]?.gestation||({beetle:6,grasshopper:6,fish:8,frog:8,rabbit:10,fox:12,wolf:14,hawk:12,snake:10,croc:14,nimble:10}[type]||10),recovery:ANIMALS[type]?.recovery||(predator({type})?85:55),lifespan:baseLifespan(type)};}
// A single food-web test drives the inspector, orders, automatic hunts, and
// threat recognition. The hot AI path passes null to avoid allocating labels.
const fledged=e=>ANIMALS[e.type]?.bird&&lifeStage(e)!=='newborn';
const venomPower=e=>geneLevel(e,'venom')+(developmentPhase(e)==='adult-form'?(ANIMALS[e.type]?.venom||0):0);
const contactDefense=e=>(geneLevel(e,'spines')*2.5+(ANIMALS[e.type]?.defenseDamage??(ANIMALS[e.type]?.spines||0)*2.5))*physicalStrength(e);
function huntResult(out,ok,reason){
 if(!out)return ok;
 out.ok=ok;out.reason=reason;return out;
}
function huntRestriction(hunter,target){
 if(!hunter||!target||hunter.id===target.id||hunter.hp<=0||target.hp<=0||hunter.type===target.type)return 'Choose a living animal of a different species.';
 if(developmentPhase(hunter)==='pupa')return 'A pupa develops using stored food and cannot hunt.';
 if(!eatsMeat(hunter))return 'Herbivores eat plants. Choose Eat to find plant food.';
 if(hunter.type==='nimble'){
  if(dietOf(hunter)!=='carnivore'&&!geneLevel(hunter,'claws')&&!geneLevel(hunter,'venom'))return 'Omnivores need claws or venom to chase prey. Try soil prey instead.';
  if(aquatic(target)&&target.type!=='frog'&&!geneLevel(hunter,'webbing'))return 'Webbing is needed to catch this animal in water.';
  if(fledged(target)&&geneLevel(hunter,'claws')<2&&!geneLevel(hunter,'legs'))return 'Long legs or level 2 claws are needed to reach a flying bird.';
 }else{
  if(target.type==='nimble'?!predator(hunter):!ANIMALS[hunter.type]?.menu?.includes(target.type))return 'This species does not hunt that kind of animal.';
  if(ANIMALS[hunter.type]?.bird&&!fledged(hunter)&&(fledged(target)||((target.type==='bee'||target.type==='butterfly')&&developmentPhase(target)==='adult-form')))return 'Hatchlings can only reach prey on the ground.';
 }
 return '';
}
function huntCapability(s,hunter,target,out){
 const blocked=huntRestriction(hunter,target);
 if(blocked&&!out)return false;
 const hs=hunter&&statsFor(s,hunter),ts=target&&statsFor(s,target);
 if(out){
  out.hunterMass=hs?.mass||0;out.targetMass=ts?.mass||0;
  out.relativeMass=hs?.mass?out.targetMass/hs.mass:0;
  out.multiplier=out.maxMass=0;out.rule=out.risk='';
  if(blocked)return huntResult(out,false,blocked);
 }
 // The multiplier is a game model. Growth and build already affect mass.
 // When two hunters meet, compare mass × fighting strength as well.
 const claws=geneLevel(hunter,'claws'),venom=venomPower(hunter),dive=fledged(hunter)&&predator(hunter);
 const capacity=1.5+.5*claws+.25*venom+(dive?.5:0);
 const duel=predator(target)||target.type==='nimble';
 const combatCap=duel?(hs.attack+8)*(1+hs.defense)/((ts.attack+8)*(1+ts.defense)):Infinity;
 const multiplier=Math.min(capacity,combatCap),maxMass=hs.mass*multiplier;
 if(out){
  out.multiplier=multiplier;out.maxMass=maxMass;
  out.rule='1.5 base'+(claws?' + '+.5*claws+' from claws':'')+(venom?' + '+.25*venom+' from venom':'')+(dive?' + 0.5 from diving':'')+
   (combatCap<capacity?' · capped by rival strength':'');
  if(contactDefense(target))out.risk=target.type==='boar'?'Tusks can hurt the hunter.':'Spines can hurt the hunter.';
  else if(ANIMALS[target.type]?.venom&&developmentPhase(target)==='adult-form')out.risk='A sting can poison the hunter.';
  else if(ts.speed>hs.speed)out.risk='This animal is faster and may escape.';
  else if(geneLevel(target,'tail'))out.risk='This animal can dodge a strike.';
  else if(ts.defense>.1)out.risk='Defenses reduce damage by '+Math.round(ts.defense*100)+'%.';
 }
 if(ts.mass>hs.mass*capacity)return huntResult(out,false,'Too heavy for this hunter. Growth or stronger hunting traits can raise the limit.');
 // A stand-off between equally matched rivals must not trigger two chases.
 if(duel&&ts.mass>=hs.mass*combatCap)return huntResult(out,false,'Too risky. This rival matches or beats the hunter in mass and fighting strength combined.');
 return huntResult(out,true,'Within the mass limit. The hunter still has to catch its prey.');
}
const canHunt=(s,hunter,target)=>huntCapability(s,hunter,target,null);
export function huntingStatus(s,hunter,target,out={}){return huntCapability(s,hunter,target,out);}
export function huntOrderStatus(s,hunter,target){
 const status=huntingStatus(s,hunter,target);
 status.range=hunter&&target?detectionRange(hunter,target,s,380):0;
 status.distance=hunter&&target?distance(hunter,target):0;
 if(hunter?.type!=='nimble'||!s.entities.includes(hunter)||hunter.hp<=0)return huntResult(status,false,'Select a living Nimble first.');
 if(!target||!s.entities.includes(target)||target.hp<=0)return huntResult(status,false,'This prey is no longer here.');
 if(!status.ok)return status;
 if(!visibleToColony(s,target.x,target.y)||status.distance>status.range)return huntResult(status,false,'Out of sight. Move this Nimble closer to the prey.');
 return status;
}
export function foodWebRole(s,e){
 const threatTypes=[];let preyCount=0,threatCount=0;
 for(const other of s?.entities||[]){if(other.hp<=0||other.id===e?.id)continue;if(canHunt(s,e,other))preyCount++;if(canHunt(s,other,e)){threatCount++;if(threatTypes.length<2&&!threatTypes.includes(other.type)&&visibleToColony(s,other.x,other.y))threatTypes.push(other.type);}}
 return{preyCount,threatCount,threatTypes,canHunt:preyCount>0,vulnerable:threatCount>0,label:preyCount&&threatCount?'Hunter and potential prey':preyCount?'Hunter':threatCount?'Potential prey':eatsMeat(e)?'No suitable prey in this ecosystem':'Plant and fungal consumer'};
}
function naturalLifespan(s,type,random=Math.random){return Math.round(baseLifespan(type)*(.92+random()*.16)*(type==='nimble'?1+getMutationLevel(s,'longevity')*.2:1));}
export function breedingStatus(s,mode,parentA,parentB=null){
 mode=mode==='asexual'?'asexual':'sexual';if(!s)return{ok:false,reason:'Open a habitat first.'};
 if(!canReproduce(s,mode))return{ok:false,reason:'Unlock Asexual budding before one-parent reproduction.'};
 const readiness=s.mode===mode?s:{...s,mode};let a=parentA,b=parentB;if(mode==='sexual'&&a?.sex==='M'&&b?.sex==='F')[a,b]=[b,a];
 const first=individualBreedingStatus(a,readiness);if(!first.ok)return first;
 if(!s.entities.some(e=>e.id===a.id&&e.hp>0))return{ok:false,reason:'This parent is no longer in the living colony.'};
 if(mode==='sexual'){
  if(!b)return{ok:false,reason:'Choose a living adult of the other sex as the second parent.'};
  if(a.id===b.id||a.sex===b.sex)return{ok:false,reason:'Sexual breeding needs one egg parent and one sperm parent.'};
  if(!s.entities.some(e=>e.id===b.id&&e.hp>0))return{ok:false,reason:'This mate is no longer in the living colony.'};
  const second=individualBreedingStatus(b,readiness);if(!second.ok)return{ok:false,reason:`Mate: ${second.reason}`};
 }
 const room=birthRoom(s);if(!room.ok)return room;
 return{ok:true,reason:mode==='asexual'?'Ready to begin budding.':'Ready to court. Either partner may decline.'};
}
export function colonyBreedingStatus(s,e){
 const individual=individualBreedingStatus(e,s);if(!individual.ok)return individual;
 const room=birthRoom(s);if(!room.ok)return room;
 if(s.mode==='asexual')return breedingStatus(s,'asexual',e);
 const candidates=livingNimbles(s).filter(n=>n.id!==e.id&&n.sex!==e.sex),mate=candidates.find(n=>individualBreedingStatus(n,s).ok);
 if(mate)return breedingStatus(s,'sexual',e,mate);
 return{ok:false,reason:candidates.length?'No ready mate of the other sex. Let partners mature, feed, drink, recover, or enter a fertile window.':'No opposite-sex mate is alive. Unlock budding or begin a new founder pair.'};
}
// Manual requests retain a selected pairing through temporary recovery, food,
// water, maturity, season, and capacity waits. They reserve no unborn animal;
// conception still passes the same guards as automatic reproduction.
export function queuedBreedingStatus(s,e){
 const id=typeof e==='number'?e:e?.id,request=s?.breedingQueue?.find(q=>q.parentAId===id||q.parentBId===id);
 if(!request)return{ok:false,queued:false,reason:'No breeding request is queued.'};
 const a=s.entities.find(n=>n.id===request.parentAId&&n.hp>0),b=request.parentBId==null?null:s.entities.find(n=>n.id===request.parentBId&&n.hp>0);
 const ready=breedingStatus(s,request.mode,a,b);
 let reason=ready.ok?'Ready to begin budding.':`Queued · ${ready.reason}`;
 if(ready.ok&&b){
  if(busyWithOrder(a)||busyWithOrder(b))reason='Courtship waits for current orders to finish.';
  else if(distance(a,b)>COURT_RANGE)reason='The pair will meet before courting.';
  else reason='Courting. Either partner may decline.';
 }
 return{ok:true,queued:true,request,ready:ready.ok,reason};
}
const COURT_RANGE=85;
const busyWithOrder=e=>!!e?.order||e?.hideTime>0;
function prepareToCourt(e){
 delete e.order;
 e.hideTime=0;
 e.target=null;
}
function endCourtship(a,b){
 if(a&&a.courtPartner===b?.id){a.courtPartner=null;a.courtTime=0;}
 if(b&&b.courtPartner===a?.id){b.courtPartner=null;b.courtTime=0;}
}
function startCourtship(s,female,male){
 female.courtPartner=male.id;male.courtPartner=female.id;
 female.courtTime=male.courtTime=0;
 effect(s,male,'♥','#ffd1d4');
}

export function cancelBreedingRequest(s,requestOrId){
 const id=typeof requestOrId==='number'?requestOrId:requestOrId?.id;if(!s?.breedingQueue||!Number.isInteger(id))return false;
 const q=s.breedingQueue.find(q=>q.id===id);if(!q)return false;
 if(q.mode==='sexual')endCourtship(s.entities.find(e=>e.id===q.parentAId),s.entities.find(e=>e.id===q.parentBId));
 s.breedingQueue=s.breedingQueue.filter(item=>item.id!==id);return true;
}
export function requestBreeding(s,mode,parentA,parentB=null){
 if(!s)return{ok:false,queued:false,reason:'Open a habitat first.'};mode=mode==='asexual'?'asexual':'sexual';
 if(!canReproduce(s,mode))return{ok:false,queued:false,reason:'Unlock Asexual budding before one-parent reproduction.'};
 let a=s.entities.find(e=>e.id===parentA?.id&&e.type==='nimble'&&e.hp>0),b=mode==='sexual'?s.entities.find(e=>e.id===parentB?.id&&e.type==='nimble'&&e.hp>0):null;
 if(!a||(mode==='sexual'&&!b))return{ok:false,queued:false,reason:'Choose living Nimbles from this colony.'};
 if(mode==='sexual'&&(a.id===b.id||a.sex===b.sex))return{ok:false,queued:false,reason:'Sexual reproduction needs one female and one male.'};
 if(mode==='sexual'&&a.sex==='M')[a,b]=[b,a];
 if([a,b].some(e=>e&&e.age>=elderAge(e)))return{ok:false,queued:false,reason:'An elder has finished its reproductive life. Choose a younger parent.'};
 s.breedingQueue??=[];const ids=mode==='sexual'?[a.id,b.id]:[a.id],same=s.breedingQueue.find(q=>q.mode===mode&&q.parentAId===a.id&&q.parentBId===(b?.id??null));
 if(same)return queuedBreedingStatus(s,a);
 const involved=new Set([a.id,b?.id]);for(const e of s.entities)if(involved.has(e.id)||involved.has(e.courtPartner)){e.courtPartner=null;e.courtTime=0;}
 // Replacing a parent's earlier request is explicit in the resulting status.
 const replaced=s.breedingQueue.some(q=>ids.includes(q.parentAId)||ids.includes(q.parentBId));
 s.breedingQueue=s.breedingQueue.filter(q=>!ids.includes(q.parentAId)&&!ids.includes(q.parentBId));
 // A ready command supersedes older instructions. When waiting on food or
 // hydration, leave any foraging orders intact so the pair can recover.
 if(breedingStatus(s,mode,a,b).ok){
  if(!b){
   prepareToCourt(a);
   const child=queueBreeding(s,mode,a);if(child)return{ok:true,queued:false,child,reason:'Budding has begun.'};
  }else{
   prepareToCourt(a);prepareToCourt(b);
   if(distance(a,b)<=COURT_RANGE)return decideCourtship(s,a,b);
   a.auto=b.auto=true;
   startCourtship(s,a,b);
  }
 }
 if(s.breedingQueue.length>=64)return{ok:false,queued:false,reason:'The request list is full. Cancel an earlier pairing first.'};
 const id=(s.nextBreedingRequestId||1);s.nextBreedingRequestId=id+1;s.breedingQueue.push({id,mode,parentAId:a.id,parentBId:b?.id??null,createdAt:s.time});
 const status=queuedBreedingStatus(s,a);return{...status,reason:`${replaced?'Earlier pairing replaced. ':''}${status.reason}`};
}
function updateBreedingQueue(s,dt){
 if(!s.breedingQueue?.length)return;
 const byId=runtimeFor(s).byId;
 // Check population pressure once per tick when every request must wait.
 const full=!birthRoom(s).ok;
 for(let i=s.breedingQueue.length-1;i>=0;i--){
  const q=s.breedingQueue[i],a=byId.get(q.parentAId),b=q.parentBId==null?null:byId.get(q.parentBId);
  if(!a||a.hp<=0||a.age>=elderAge(a)||(q.mode==='sexual'&&(!b||b.hp<=0||b.age>=elderAge(b)))){
   if(b)endCourtship(a,b);
   s.breedingQueue.splice(i,1);continue;
  }
  if(full||busyWithOrder(a)||busyWithOrder(b)||!breedingStatus(s,q.mode,a,b).ok){
   if(b)endCourtship(a,b);
   continue;
  }
  if(!b){
   if(queueBreeding(s,q.mode,a)){s.breedingQueue.splice(i,1);event(s,`Nimble ${a.id} began budding.`);}
   continue;
  }
  // The queue belongs to this pair. Walk together and display even when
  // automatic breeding is off. A later direct order pauses this meeting.
  if(a.courtPartner!==b.id||b.courtPartner!==a.id){
   if(distance(a,b)>COURT_RANGE)a.auto=b.auto=true;
   startCourtship(s,a,b);
  }
  if(distance(a,b)>COURT_RANGE||a.action==='fleeing'||b.action==='fleeing')continue;
  a.courtTime+=dt;b.courtTime=a.courtTime;
  if(a.courtTime<.8)continue;
  // A refusal ends one request. Never keep retrying until a partner accepts.
  s.breedingQueue.splice(i,1);
  decideCourtship(s,a,b);
 }
}
function nearest(e,items,test=()=>true){let best=null,d=Infinity;for(const item of items){if(!test(item))continue;const dd=(item.x-e.x)**2+(item.y-e.y)**2;if(dd<d){d=dd;best=item;}}return best;}
function localNearest(s,e,radius,test){return activeState===s?runtimeFor(s).entities.nearest(e.x,e.y,radius,test):nearest(e,s.entities,item=>distance(e,item)<=radius&&test(item));}
function insidePond(s,e,expand=1){return s.world.ponds.find(p=>((e.x-p.x)/(p.rx*expand))**2+((e.y-p.y)/(p.ry*expand))**2<1);}
// Species, diet, adaptations and development cannot change during an animal's
// movement turn. Index potential hunters once, then test mutable health, hunger,
// concealment and relative strength at each encounter with the original rules.
function potentialHunter(e){
 if(e.hp<=0||!eatsMeat(e)||developmentPhase(e)==='pupa')return false;
 if(e.type==='nimble')return dietOf(e)==='carnivore'||geneLevel(e,'claws')>0||geneLevel(e,'venom')>0;
 const spec=ANIMALS[e.type];
 return spec?.role==='predator'||!!spec?.menu?.length;
}
function nearestHunter(s,e,radius,test){
 const hunters=runtimeFor(s).hunters;
 return hunters.items.length?hunters.nearest(e.x,e.y,radius,test):null;
}
function sheltered(s,e){
 for(const shelter of s.world.shelters){
  const dx=e.x-shelter.x,dy=e.y-shelter.y,radius=shelter.r*.84;
  if(dx*dx+dy*dy<radius*radius)return true;
 }
 return false;
}
function makeEntity(s,type,x,y,random=Math.random){
 const e={id:s.nextId++,type,diet:ANIMALS[type]?.diet||'omnivore',hideTime:0,chameleonTime:0,chameleonCooldown:0,leapTime:0,burrowTime:0,alarmTime:0,poisonTime:0,poisonDamage:0,flashTime:0,leapCooldown:0,burrowCooldown:0,alarmCooldown:0,flashCooldown:0,x,y,vx:0,vy:0,angle:random()*TAU,hp:100,energy:90,hydration:100,lifespan:naturalLifespan(s,type,random),causeOfDeath:'',heatStress:0,coldStress:0,eatTime:0,defendTime:0,drinkTime:0,age:0,sex:random()<.5?'F':'M',genes:blankGenes(),action:'roaming',attack:0,flash:0,cooldown:0,defendCooldown:0,dashCooldown:0,hitCooldown:0,huntCooldown:0,feedCooldown:0,aiTimer:random()*3,auto:true,generation:1,spawnX:x,spawnY:y,phaseTime:0,fleeUntil:0,dashTime:0,rejectionCooldown:0,courtPartner:null,courtTime:0,pregnancy:null,wildPregnancy:null,gestation:0,wildCooldown:0,deathAt:null,origin:'founder',parents:[]};
 e.hp=statsFor(s,e).maxHp;e.growthHpMax=e.hp;return e;
}
function randomPoint(s,random=Math.random,margin=90){return{x:margin+random()*(s.world.w-margin*2),y:margin+random()*(s.world.h-margin*2)};}
function wildlifePoint(s,type,random=Math.random){
 if(ANIMALS[type]?.aquatic||['fish','frog','croc'].includes(type)){const p=s.world.ponds[Math.floor(random()*s.world.ponds.length)],a=random()*TAU,r=(type==='croc'?.9:.72)*Math.sqrt(random());return{x:p.x+Math.cos(a)*p.rx*r,y:p.y+Math.sin(a)*p.ry*r};}
 const colony=livingNimbles(s),center=colony[Math.floor(random()*Math.max(1,colony.length))]||{x:s.world.w/2,y:s.world.h/2};const a=random()*TAU,r=(predator({type})?620:160)+random()*(predator({type})?380:350);return{x:clamp(center.x+Math.cos(a)*r,90,s.world.w-90),y:clamp(center.y+Math.sin(a)*r,90,s.world.h-90)};
}
// Breeding adults enter from outside at different ages. Locally born animals start at zero.
function arrivalAge(e,random=Math.random){
 const maturity=maturityAge(e.type);
 return Math.round(maturity+(elderAge(e)-maturity)*(.04+random()*.28));
}
function makeImmigrant(s,type,sex=null){if(!wildlifeRoom(s))return null;trimCorpses(s);const p=wildlifePoint(s,type),e=makeEntity(s,type,p.x,p.y);e.origin='immigrant';e.bodyDNA=wildlifeDNA(type,bodyRandom(s,e.id));e.age=arrivalAge(e);e.sex=sex||((s.wildlife.arrivals[type]||0)%2?'M':'F');s.wildlife.arrivals[type]=(s.wildlife.arrivals[type]||0)+1;for(const t of TRAITS){if(t.key==='display')continue;const chance=!allowsWildTrait(type,t.key)?0:t.key==='camo'&&predator(e)?.22:.035;e.genes[t.key]=[Math.random()<chance?1:0,Math.random()<chance?1:0]};const st=statsFor(s,e);e.hp=e.growthHpMax=st.maxHp;e.energy=st.maxEnergy*.85;e.wildCooldown=15+Math.random()*15;s.entities.push(e);return e;}
export function createState(level=0,previous=null,setup={}){
 level=clamp(Math.floor(Number(level)||0),0,HABITATS.length-1);const seed=Math.floor(Math.random()*0x7fffffff),random=rng(seed),time=previous?.time||0;
 const chosenDifficulty=['gentle','balanced','harsh'].includes(setup.difficulty)?setup.difficulty:previous?.difficulty||'balanced';
 const world=createWorld(level,seed,setup.startSite),{x:cx,y:cy}=startPosition(world);
 for(const patch of world.bushes)patch.soilPrey=initialSoilPrey(patch);
 const s={version:2,lifeClockVersion:LIFE_CLOCK_VERSION,breedingQueue:[],nextBreedingRequestId:previous?.nextBreedingRequestId||1,time,habitatAge:0,difficulty:chosenDifficulty,level,unlocked:Math.max(level,previous?.unlocked||0),habitat:HABITATS[level],weather:{type:'clear',intensity:0,remaining:65,age:0,cycle:0},season:previous?.season?{...previous.season}:{index:0,name:'Spring',age:0,cycle:0},evolution:previous?.evolution?structuredClone(previous.evolution):{points:1,totalPoints:1,choicesPending:false,nextAt:20,round:0,levels:{},history:[]},wildlife:{nextPreyAt:time+22,nextPredatorAt:time+DIFFICULTY[chosenDifficulty].grace,nextReproduceAt:time+35,immigrationAt:{},arrivals:{}},world,entities:[],effects:[],beacon:null,stats:{births:0,kills:0,forage:0,defends:0,elapsed:0,weatherTime:0,deaths:0,generation:previous?.stats?.generation||1,courtships:0,rejections:0,wildBirths:0,wildGeneration:previous?.stats?.wildGeneration||1,immigrations:0,meals:0,drinks:0,starvation:0,dehydration:0,attacks:0,oldAge:0,cold:0,overheating:0,poison:0,pollinations:0},events:[],nextId:Math.max(1,previous?.nextId||1),completed:false,autoBreed:previous?.autoBreed!==false,mode:previous?.mode==='asexual'?'asexual':'sexual',mutation:previous?.mutation!==false};
 const survivors=previous?livingNimbles(previous):[];
 if(survivors.length){
  for(let i=0;i<survivors.length;i++){const old=survivors[i],e=structuredClone(old);e.x=cx-50+(i%5)*34;e.y=cy+10+Math.floor(i/5)*30;e.spawnX=e.x;e.spawnY=e.y;e.vx=e.vy=0;e.target=null;delete e.order;e.wander=null;e.courtPartner=null;e.courtTime=0;e.action=e.pregnancy?'expecting':'roaming';e.origin='traveler';e.gestation=e.pregnancy?.remaining||0;e.lifespan??=Math.max(baseLifespan(e.type),e.age+180,e.age/.7);s.entities.push(e);s.nextId=Math.max(s.nextId,e.id+1,(e.pregnancy?.child?.id||0)+1);}
  if(previous.legacy||survivors.length>MAX_NIMBLES)s.legacy={nimbleCap:Math.max(MAX_NIMBLES,survivors.length,previous.legacy?.nimbleCap||0),entityCap:Math.max(MAX_ENTITIES,survivors.length+20,previous.legacy?.entityCap||0)};
 }
 else if(!previous){
  const requested=setup.founderGenes||{},chosen={},chosenDiet=['herbivore','carnivore','omnivore'].includes(setup.diet)?setup.diet:'omnivore';
  let budget=STARTING_POINTS;
  for(const trait of TRAITS){
   if(trait.key==='coat')continue;
   const amount=clamp(Math.trunc(Number(requested[trait.key])||0),0,Math.min(2,budget));
   chosen[trait.key]=amount;budget-=amount;
  }
  for(let i=0;i<2;i++){
   const e=makeEntity(s,'nimble',cx-25+i*58,cy+35+i*12,random);
   e.sex=i?'M':'F';e.diet=chosenDiet;e.age=arrivalAge(e,random);e.cooldown=26;
   for(const [key,amount] of Object.entries(chosen))e.genes[key]=[Number(amount>0),Number(amount===2)];
   applyFounderCoat(e,requested.coat??i);
   applyBody(e,setup.body,bodyRandom(s,e.id));
   e.hp=statsFor(s,e).maxHp;e.growthHpMax=e.hp;e.energy=statsFor(s,e).maxEnergy*.94;s.entities.push(e);
  }
 }
 if(previous?.breedingQueue)s.breedingQueue=previous.breedingQueue.filter(q=>s.entities.some(e=>e.id===q.parentAId&&e.hp>0)&&(q.parentBId==null||s.entities.some(e=>e.id===q.parentBId&&e.hp>0))).map(q=>({...q}));
 // A small breeding pair and two other immigrants seed the food web.
 const firstPrey=s.entities[0]?.diet==='carnivore'?'beetle':s.habitat.prey[0];
 const first=makeImmigrant(s,firstPrey),mate=makeImmigrant(s,firstPrey);
 if(first&&mate){
  const pond=aquatic(mate)&&insidePond(s,first);
  mate.x=mate.spawnX=pond?(first.x+pond.x)/2:clamp(first.x+60,90,s.world.w-90);
  mate.y=mate.spawnY=pond?(first.y+pond.y)/2:clamp(first.y+40,90,s.world.h-90);
 }
 for(const type of s.habitat.prey.filter(type=>type!==firstPrey).slice(0,2))makeImmigrant(s,type);
 s.exploration=initExploration(s.world,{x:cx,y:cy});s.expedition=initExpedition(s);revealExploration(s,.25);
 s.missions=newMissions(previous?.missions);
 s.stats.immigrations=0;
 if(!previous)event(s,'Two founders start in a sheltered patch. Explore to find new resources and research.');
 else if(survivors.length)event(s,`${s.habitat.name}: the surviving lineage brings its alleles and mutation research.`);
 else event(s,'This lineage has died out. Start a new game to establish a new colony.');return s;
}

// Use a distinct stream per birth so extra loci never advance world RNG.
function bodyRandom(s,id){return rng(s.world.seed^Math.imul(id,0x9e3779b1)^0xa341316c);}
function offspringGenes(s,parentA,parentB,mode,directed=true){const inherited={},genes={},mutations=[];
 for(const t of TRAITS){const a=parentA.genes[t.key]||[0,0],b=parentB?.genes[t.key]||a;
  if(t.key==='display'&&!directed&&!a[0]&&!a[1]&&!b[0]&&!b[1]){inherited.display=[0,0];genes.display=[0,0];continue;}
  const pair=mode==='asexual'?[...a]:[a[Math.random()<.5?0:1],b[Math.random()<.5?0:1]];inherited[t.key]=[...pair];
  if(s.mutation&&Math.random()<(directed?.008:.018)){const i=Math.random()<.5?0:1;if(directed||allowsWildTrait(parentA.type,t.key)){pair[i]=1-pair[i];mutations.push(`Random: ${t.name}`);}}
  const researched=directed?getMutationLevel(s,t.key):0,explicit=directed&&s.evolution.targets?.[t.key]!==undefined,target=explicit?s.evolution.targets[t.key]:researched;let changed=false;if(target>pair[0]+pair[1]){let remaining=target-(pair[0]+pair[1]);for(let i=0;i<2&&remaining>0;i++)if(pair[i]===0){pair[i]=1;remaining--;changed=true;}}else if(explicit&&target<pair[0]+pair[1]){let remaining=pair[0]+pair[1]-target;for(let i=1;i>=0&&remaining>0;i--)if(pair[i]===1){pair[i]=0;remaining--;changed=true;}}if(changed)mutations.push(`Directed: ${t.name}`);genes[t.key]=pair;
 }
 const bodyDNA=inheritBody(parentA,parentB,mode,s.mutation,bodyRandom(s,s.nextId-1),mutations);
 return{inheritedGenes:inherited,genes,mutations,bodyDNA};
}
export function createChild(s,mode,parentA,parentB=null){
 mode=mode==='asexual'?'asexual':'sexual';if(!breedingStatus(s,mode,parentA,parentB).ok)return null;
 const child=makeEntity(s,'nimble',parentA.x,parentA.y);Object.assign(child,offspringGenes(s,parentA,parentB,mode));child.pigments=inheritPigments(parentA,parentB,mode,s.mutation,Math.random,child.mutations);child.diet=mode==='asexual'||!parentB||dietOf(parentA)===dietOf(parentB)?dietOf(parentA):Math.random()<.5?dietOf(parentA):dietOf(parentB);child.age=0;child.origin='born';child.generation=Math.max(parentA.generation||1,parentB?.generation||1)+1;child.birthMode=mode;child.parents=mode==='sexual'?[parentA.id,parentB.id]:[parentA.id];child.cooldown=35;if(mode==='asexual')child.sex=parentA.sex;
 applyPendingBody(s,child);
 child.hp=statsFor(s,child).maxHp;child.growthHpMax=child.hp;child.energy=statsFor(s,child).maxEnergy*.78;return child;
}
// Queue one saved conception immediately. The simulation alone completes its birth;
// an explanatory animation may be skipped, closed, saved, or resumed independently.
export function queueBreeding(s,mode,parentA,parentB=null){
 if(!s||!parentA)return null;mode=mode==='asexual'?'asexual':'sexual';
 let a=s.entities.find(e=>e.id===parentA.id),b=parentB?s.entities.find(e=>e.id===parentB.id):null;
 if(!a||(mode==='sexual'&&!b))return null;
 if(mode==='sexual'&&a.sex==='M'&&b?.sex==='F')[a,b]=[b,a];
 if(mode==='sexual'&&a.sex!=='F')return null;
 if(!breedingStatus(s,mode,a,b).ok)return null;
 const child=createChild(s,mode,a,mode==='sexual'?b:null);if(!child)return null;
 const participants=new Set(mode==='sexual'?[a.id,b.id]:[a.id]);
 for(const e of s.entities)if(participants.has(e.id)||participants.has(e.courtPartner)){e.courtPartner=null;e.courtTime=0;if(!e.pregnancy&&e.hp>0)e.action='roaming';}
 child.conceived=mode==='sexual';a.pregnancy={child,fatherId:mode==='sexual'?b.id:null,remaining:10,mode};a.gestation=10;a.action=mode==='sexual'?'expecting':'budding';
 if(mode==='sexual')b.cooldown=Math.max(12,b.cooldown||0);
 effect(s,a,mode==='sexual'?'♥':'Budding begins','#ffd1d4');return child;
}
// Use the saved offspring position as a stationary egg site. Fish and
// tadpoles hatch inside a pond, including clutches restored from older saves.
function placeEgg(s,child,laying=false){
 if(waterBound(child)&&(laying||!s.world.ponds.some(p=>((child.x-p.x)/p.rx)**2+((child.y-p.y)/p.ry)**2<=1))){
  const pond=nearest(child,s.world.ponds,p=>(p.water??100)>0)||nearest(child,s.world.ponds);
  if(pond){
   const point=wetPoint(pond,child.x,child.y,.84);
   child.x=point.x;child.y=point.y;
  }
 }
 child.spawnX=child.x=clamp(child.x,28,s.world.w-28);
 child.spawnY=child.y=clamp(child.y,28,s.world.h-28);
}
// Place offspring just beside the parent, leaving their silhouette visible.
// The offsets use the parents' body lengths and stay inside the habitat.
function positionNewborn(s,parent,child){
 const gap=clamp(growthProfile(parent).bodyLengthCm*.93,11,59);
 let dx=gap*(.68+.22*Math.random())*(Math.cos(parent.angle||0)>0?-1:1);
 let dy=gap*(.57+.24*Math.random());
 if(parent.x+dx<28||parent.x+dx>s.world.w-28)dx=-dx;
 if(parent.y+dy>s.world.h-28)dy=-dy;
 child.spawnX=child.x=clamp(parent.x+dx,28,s.world.w-28);
 child.spawnY=child.y=clamp(parent.y+dy,28,s.world.h-28);
}
export function addChild(s,child,parentA,parentB=null,mode='sexual'){
 if(!child||!parentA||parentA.hp<=0||!canReproduce(s,mode)||s.entities.some(e=>e.id===child.id)||livingNimbles(s).length>=caps(s).nimbles||aliveCount(s)>=caps(s).entities)return false;
 if(mode==='sexual'&&!child.conceived&&(!parentB||parentB.hp<=0||parentA.sex===parentB.sex))return false;
 positionNewborn(s,parentA,child);trimCorpses(s);s.entities.push(child);
 const fertility=getMutationLevel(s,'fertility'),recovery=42-fertility*8,extra=fertility*4+(getMutationLevel(s,'seasonalBreeding')&&s.season.index===3?6:0);
 for(const p of (mode==='sexual'?[parentA,parentB]:[parentA]).filter(p=>p&&p.hp>0)){p.energy=Math.max(8,p.energy-(mode==='asexual'?36:22)-extra);p.cooldown=recovery;p.courtPartner=null;p.courtTime=0;p.action='nurturing';effect(s,p,'♥','#ffd1d4');}
 parentA.pregnancy=null;parentA.gestation=0;
 s.stats.births++;s.stats.generation=Math.max(s.stats.generation,child.generation);effect(s,child,'New offspring','#ffe4ad');event(s,`${mode==='sexual'?'Sexual reproduction':'Asexual budding'}: generation ${child.generation}${child.mutations.length?` · ${child.mutations.join(', ')}`:''}.`);return true;
}
function die(s,e,cause='lost'){e.causeOfDeath=cause;if(e.hp<=0&&e.deathAt!==null)return;e.hp=0;e.vx=e.vy=0;e.deathAt=s.time;e.action='fallen';delete e.order;e.courtPartner=null;e.pregnancy=null;e.wildPregnancy=null;e.gestation=0;if(e.type==='nimble'){s.stats.deaths++;event(s,`A Nimble died from ${cause}. Surviving alleles remain in the lineage.`);}else{s.wildlife.immigrationAt[e.type]=s.wildlife.immigrationAt[e.type]||s.time+65;}}
function poison(s,target,power){if(!target||target.hp<=0||power<=0)return;target.poisonTime=Math.max(target.poisonTime||0,4);target.poisonDamage=Math.max(target.poisonDamage||0,Math.min(5,power*1.15));effect(s,target,'Venom','#95db79');}
function strike(s,attacker,target,amount,defensive=false){
 if(!target||target.hp<=0||target.hitCooldown>0||attacker.hp<=0)return false;
 const stats=statsFor(s,target),evasion=geneLevel(target,'tail')*.055;
 // Keep strike and recoil tied to the contact direction even if the chase
 // turns mid-animation. The timers are also used for reduced-motion cues.
 const angle=Math.atan2(target.y-attacker.y,target.x-attacker.x);
 attacker.contactAngle=target.impactAngle=angle;
 attacker.attack=.35;
 target.evading=Math.random()<evasion;
 if(target.evading){target.hitCooldown=.45;effect(s,target,'Dodge','#d7f4ff');return false;}
 const dealt=amount*(1-stats.defense)*((target.burrowTime||0)>0?.35:1);
 target.hp=Math.max(0,target.hp-dealt);target.flash=.35;target.hitCooldown=.9;
 s.stats.attacks=(s.stats.attacks||0)+1;
 effect(s,target,'−'+Math.ceil(dealt),'#ffd0b7');
 const venom=venomPower(attacker);
 if(target.hp>0&&venom)poison(s,target,venom);
 const counter=contactDefense(target);
 if(counter&&distance(attacker,target)<65){
  attacker.hp=Math.max(0,attacker.hp-counter);attacker.flash=.25;
  attacker.impactAngle=target.contactAngle=angle+Math.PI;
  target.defendTime=.7;target.attack=.35;
  effect(s,attacker,(target.type==='boar'?'Tusks':'Spines')+' −'+Math.ceil(counter),'#f3db8d');
  if(attacker.hp<=0)die(s,attacker,target.type==='boar'?'defensive tusks':'defensive spines');
 }
 if(developmentPhase(target)==='adult-form'&&ANIMALS[target.type]?.venom&&distance(attacker,target)<65)poison(s,attacker,ANIMALS[target.type].venom);
 if(target.hp<=0){
  // A last-resort defensive strike can repel a stronger rival. It is not
  // a food source and cannot be used to bypass the prey limit.
  die(s,target,defensive?'defensive strike':'predation');
  if(!defensive&&attacker.hp>0&&eatsMeat(attacker)){
   attacker.energy=Math.min(statsFor(s,attacker).maxEnergy,attacker.energy+(ANIMALS[target.type]?.energy||27)*physicalStrength(target)*meatEfficiency(attacker));
   attacker.hydration=Math.min(100,(attacker.hydration??100)+5);
   attacker.eatTime=2;attacker.action='eating';attacker.foodKind='prey';
   s.stats.meals=(s.stats.meals||0)+1;
   if(attacker.type==='nimble'&&target.type!=='nimble'){
    s.stats.kills++;effect(s,attacker,'Food captured','#e8f3b4');
   }
  }
 }
 return true;
}
// Muscles and defenses strengthen continuously throughout development.
function physicalStrength(e){return .38+.62*Math.min(1,e.age/maturityAge(e.type));}
export function defend(s,e){if(!e||e.type!=='nimble'||e.hp<=0||e.defendCooldown>0||(e.burrowTime||0)>0)return false;const horns=geneLevel(e,'horns'),claws=geneLevel(e,'claws');e.defendCooldown=5-horns*.5;e.attack=.5;e.contactAngle=e.angle;e.defendTime=.7;e.energy=Math.max(0,e.energy-3);let hits=0;const strength=physicalStrength(e),stats=statsFor(s,e);
 for(const p of s.entities){if(!predator(p)||p.hp<=0||distance(e,p)>(66+horns*17)*stats.reachFactor)continue;const d=Math.max(1,distance(e,p)),power=(75+horns*95+claws*25)*strength;p.vx+=(p.x-e.x)/d*power;p.vy+=(p.y-e.y)/d*power;strike(s,e,p,stats.attack,true);if(p.hp>0){p.fleeUntil=s.time+(2+horns*1.5)*strength;p.action='repelled';}p.target=null;p.phaseTime=0;hits++;}
 if(hits){s.stats.defends+=hits;effect(s,e,horns?'Horn charge':'Defensive strike','#ffe6b0');if(s.time-(s.lastRepelEvent||-99)>6){event(s,'A predator was repelled. Defensive traits trade speed and food for protection.');s.lastRepelEvent=s.time;}}return true;}
export function dash(s,e,direction=null){if(!e||e.type!=='nimble'||e.hp<=0||e.dashCooldown>0||(e.burrowTime||0)>0||e.energy<9||(e.hydration??100)<10)return false;e.dashCooldown=6;e.dashTime=.8;e.energy-=8;const a=Number.isFinite(direction)?direction:e.target?Math.atan2(e.target.y-e.y,e.target.x-e.x):e.angle;const impulse=110*physicalStrength(e);e.vx+=Math.cos(a)*impulse;e.vy+=Math.sin(a)*impulse;e.action='dashing';effect(s,e,'Dash','#d5f4e1');return true;}
export function useAbility(s,e,id){
 if(!s||!e||e.type!=='nimble'||e.hp<=0)return{ok:false,reason:'Choose a living Nimble.'};
 if(!['leap','burrow','alarm','chameleon'].includes(id))return{ok:false,reason:'Unknown ability.'};
 const level=getMutationLevel(s,id);if(!level)return{ok:false,reason:'Unlock this ability at a mutation opportunity.'};
 if((e[id+'Cooldown']||0)>0)return{ok:false,reason:`Ability recovering · ${Math.ceil(e[id+'Cooldown'])} seconds.`};
 const cost=id==='chameleon'?6:id==='leap'?8:id==='burrow'?10:7;if(e.energy<cost+2||(e.hydration??100)<10)return{ok:false,reason:'This ability needs more food energy and water.'};
 if(id==='burrow'&&insidePond(s,e,1.05))return{ok:false,reason:'Burrowing needs dry ground.'};
 if((e.burrowTime||0)>0)return{ok:false,reason:'Wait until this Nimble leaves its burrow.'};
 if(id==='chameleon'){
  if(getMutationLevel(s,'camo')<2)return{ok:false,reason:'Research both Camouflage levels first.'};
  e.energy-=cost;e.chameleonTime=8;e.chameleonCooldown=40;
  effect(s,e,'Chameleon','#ffed99');
  return{ok:true,reason:'Chameleon · Matching local colors for 8 seconds.'};
 }
 e.energy-=cost;e.hydration=Math.max(0,e.hydration-(id==='leap'?2:1));
 if(id==='leap'){e.leapTime=1.1+level*.25;e.leapCooldown=11-level*2;const a=Number.isFinite(e.escapeAngle)?e.escapeAngle:e.target?Math.atan2(e.target.y-e.y,e.target.x-e.x):e.angle;const impulse=(95+level*20)*physicalStrength(e);e.vx+=Math.cos(a)*impulse;e.vy+=Math.sin(a)*impulse;delete e.escapeAngle;e.action='leaping';effect(s,e,'Spring leap','#f2dd92');}
 if(id==='burrow'){e.burrowTime=1.7+level*.7;e.burrowCooldown=18-level*2;e.vx=e.vy=0;e.action='burrowing';effect(s,e,'Burrow','#d9c19d');}
 if(id==='alarm'){e.alarmTime=1.1;e.alarmCooldown=18-level*3;for(const p of s.entities)if(p.hp>0&&predator(p)&&distance(e,p)<210+level*75){p.fleeUntil=Math.max(p.fleeUntil||0,s.time+1.2+level*.45);p.action='startled';p.targetId=null;}effect(s,e,'Alarm call','#b6d9ff');}
 return{ok:true,reason:`${id==='leap'?'Spring leap':id==='burrow'?'Emergency burrow':'Alarm call'} used.`};
}

// Staying still helps a matching coat. Color change is a separate, learned
// ability, so even an older adult keeps its inherited genes after research.
export function hideNimble(s,e){
 if(!s||!e||e.type!=='nimble'||e.hp<=0||!s.entities.includes(e))return{ok:false,reason:'Select a living Nimble.'};
 if(e.burrowTime>0)return{ok:false,reason:'Already hidden in a burrow.'};
 if(e.hideTime>0)return{ok:false,reason:'Already hiding. Choose Auto to move again.'};
 const unlocked=getMutationLevel(s,'chameleon')>0;
 const use=unlocked&&!(e.chameleonCooldown>0)?useAbility(s,e,'chameleon'):null;
 issueOrder(s,e,'auto');
 if(e.courtPartner)endCourtship(e,s.entities.find(other=>other.id===e.courtPartner));
 e.hideTime=e.chameleonTime>0?Math.min(8,e.chameleonTime):6;
 e.action='hiding';e.vx=e.vy=0;
 if(e.chameleonTime>0)return{ok:true,reason:use?.reason||'Hiding with Chameleon colors.'};
 effect(s,e,'Hiding','#e4f1ff');
 const detail=unlocked?(use?.reason||'Chameleon recharging.'):'Matching colors help it blend in.';
 return{ok:true,reason:'Hiding for 6 seconds. '+detail};
}

export function setWeather(s,type){if(!WEATHER.has(type))return false;s.weather={type,intensity:{clear:0,rain:.6,storm:1,snow:.85,heat:.85,fog:.65}[type],remaining:type==='clear'?45:50,age:0,cycle:s.weather?.cycle||0};event(s,{clear:'The sky clears.',rain:'Rain refreshes berry patches and ripples the ponds.',storm:'Storm warning: shelter reduces exposure and protects against hawks.',snow:'Snow falls. Insulation conserves energy; food grows slowly.',heat:'Heat wave: shade and large ears reduce heat stress.',fog:'Fog lowers visibility. Large ears help detect nearby hunters.'}[type]);return true;}
// Navigation intent lives outside saved state. Old saves start with fresh,
// bounded commitments rather than retaining a destination that became invalid.
function navigation(s,e){const runtime=runtimeFor(s);runtime.navigation??=new WeakMap();let nav=runtime.navigation.get(e);if(!nav){nav={};runtime.navigation.set(e,nav);}return nav;}
function feedingNeeded(s,e){const nav=navigation(s,e),max=statsFor(s,e).maxEnergy;if(!eatsPlants(e)&&!eatsMeat(e))return false;if(e.energy<max*.88)nav.feeding=true;else if(e.energy>=max*.97){nav.feeding=false;nav.food=null;}return !!nav.feeding;}
function waterNeeded(s,e){const nav=navigation(s,e);if((e.hydration??100)<55)nav.drinking=true;else if((e.hydration??100)>=92)nav.drinking=false;return !!nav.drinking;}
function aquaticHome(s,e){const nav=navigation(s,e);if(!nav.pond||!s.world.ponds.includes(nav.pond))nav.pond=nearest(e,s.world.ponds);return nav.pond;}
function waterBound(e){return e.type==='fish'||developmentPhase(e)==='tadpole';}
function wetPoint(pond,x,y,fraction=.82){const nx=(x-pond.x)/(pond.rx*fraction),ny=(y-pond.y)/(pond.ry*fraction),norm=Math.hypot(nx,ny);return norm>1?{x:pond.x+(x-pond.x)/norm,y:pond.y+(y-pond.y)/norm}:{x,y};}
function ambientStress(s,e,st){const temp=getTemperature(s);return Math.max(Math.max(0,9-temp-st.insulation)-15,Math.max(0,temp-29+st.heatPenalty)-11);}
function shelterMove(s,e,dt,speed,refuge=nearest(e,s.world.shelters)){if(!refuge)return false;e.action='sheltering';const traveling=distance(e,refuge)>Math.min(30,refuge.r*.5);move(s,e,traveling?refuge.x-e.x:0,traveling?refuge.y-e.y:0,speed*.75,dt);return true;}
function move(s,e,dx,dy,speed,dt){
 const stats=statsFor(s,e),nav=navigation(s,e),stamina=(.45+.55*clamp(e.energy/(stats.maxEnergy*.25),0,1))*(.55+.45*clamp((e.hydration??100)/30,0,1)),accel=6/Math.sqrt(Math.max(.5,stats.mass)),blend=1-Math.exp(-accel*dt),oldX=e.x,oldY=e.y;
 let len=Math.hypot(dx,dy),tx=len>1?dx/len*speed*stamina*Math.min(1,len/30):0,ty=len>1?dy/len*speed*stamina*Math.min(1,len/30):0,pond=null,pondNorm=Infinity;
 if(waterBound(e)){
  pond=aquaticHome(s,e);
  if(pond){const rx=pond.rx*.93,ry=pond.ry*.93,nx=(e.x-pond.x)/rx,ny=(e.y-pond.y)/ry;pondNorm=nx*nx+ny*ny;
   if(pondNorm>1){const d=Math.max(1,distance(e,pond));tx=(pond.x-e.x)/d*speed*stamina;ty=(pond.y-e.y)/d*speed*stamina;}
   else if(pondNorm>.72){const gx=nx/rx,gy=ny/ry,dot=tx*gx+ty*gy;if(dot>0){const normal=Math.hypot(gx,gy),ux=gx/normal,uy=gy/normal,out=tx*ux+ty*uy;tx-=ux*out;ty-=uy*out;if(Math.hypot(tx,ty)<speed*.2){const side=e.id%2?1:-1;tx=-uy*side*speed*stamina*.8;ty=ux*side*speed*stamina*.8;}tx-=ux*speed*.12;ty-=uy*speed*.12;}}
  }
 }
 e.vx+=(tx-e.vx)*blend;e.vy+=(ty-e.vy)*blend;
 e.x=clamp(oldX+e.vx*dt,28,s.world.w-28);e.y=clamp(oldY+e.vy*dt,28,s.world.h-28);
 if(pond&&pondNorm<=1){const rx=pond.rx*.93,ry=pond.ry*.93,nx=(e.x-pond.x)/rx,ny=(e.y-pond.y)/ry;if(nx*nx+ny*ny>1){const ax=(oldX-pond.x)/rx,ay=(oldY-pond.y)/ry,dx=e.x-oldX,dy=e.y-oldY,bx=dx/rx,by=dy/ry,A=bx*bx+by*by,B=2*(ax*bx+ay*by),C=ax*ax+ay*ay-1,t=A>1e-12?clamp((-B+Math.sqrt(Math.max(0,B*B-4*A*C)))/(2*A),0,1):0;e.x=oldX+dx*t;e.y=oldY+dy*t;}}
 // A blocked component is not movement. Rendering and subsequent steering use
 // the actual displacement, so an animal cannot keep running into a wall.
 e.vx=(e.x-oldX)/dt;e.vy=(e.y-oldY)/dt;
 if(e.vx*e.vx+e.vy*e.vy>9){const desired=Math.atan2(e.vy,e.vx),diff=Math.atan2(Math.sin(desired-e.angle),Math.cos(desired-e.angle));e.angle+=diff*Math.min(1,dt*(5+geneLevel(e,'tail')*2));}
}
// A commanded hunter can give chase even when well-fed. Its quarry
// responds to actual pursuit as well as the usual threat from hungry animals.
function mayAttack(s,hunter,prey){
 return hunter.energy<statsFor(s,hunter).maxEnergy*.9||
  hunter.order?.source==='quarry'&&hunter.order.key===prey.id;
}
function rememberDanger(s,e,danger,requireHunger=false){
 const nav=navigation(s,e);
 if(danger){nav.threatPoint??={};nav.threatPoint.x=danger.x;nav.threatPoint.y=danger.y;nav.threatPoint.id=danger.id;nav.threatEntity=danger;nav.threatUntil=s.time+1.8;e.wander=null;e.aiTimer=0;return danger;}
 const old=nav.threatEntity;
 if(old&&old.hp>0&&(old.fleeUntil||0)<=s.time&&canHunt(s,old,e)&&(!requireHunger||mayAttack(s,old,e))&&s.time<(nav.threatUntil||0)&&distance(e,nav.threatPoint)<330)return nav.threatPoint;
 nav.threatEntity=null;nav.threatUntil=0;return null;
}
function fleeMove(s,e,danger,speed,dt,wiggle=0){
 const nav=navigation(s,e),margin=26,a=Math.atan2(e.y-danger.y,e.x-danger.x)+wiggle;let dx=Math.cos(a)*100,dy=Math.sin(a)*100;
 const blockedX=e.x<=28+margin&&dx<0||e.x>=s.world.w-28-margin&&dx>0,blockedY=e.y<=28+margin&&dy<0||e.y>=s.world.h-28-margin&&dy>0;
 if(nav.escapeGoal&&(nav.escapeThreat!==danger.id||s.time>nav.escapeUntil||distance(e,nav.escapeGoal)<24))nav.escapeGoal=null;
 if(!nav.escapeGoal&&(blockedX||blockedY)){
  let x=blockedX?0:dx,y=blockedY?0:dy;
  if(Math.hypot(x,y)<15){if(blockedX&&!blockedY){x=0;y=e.y<s.world.h/2?100:-100;}else if(blockedY&&!blockedX){x=e.x<s.world.w/2?100:-100;y=0;}else if(e.id%2){x=e.x<s.world.w/2?100:-100;y=0;}else{x=0;y=e.y<s.world.h/2?100:-100;}}
  const norm=Math.hypot(x,y);nav.escapeGoal={x:clamp(e.x+x/norm*260,28,s.world.w-28),y:clamp(e.y+y/norm*260,28,s.world.h-28)};nav.escapeThreat=danger.id;nav.escapeUntil=s.time+Math.max(3,320/Math.max(10,speed));
 }
 if(nav.escapeGoal){dx=nav.escapeGoal.x-e.x;dy=nav.escapeGoal.y-e.y;}
 move(s,e,dx,dy,speed,dt);
}
function wander(s,e,dt,speed,radius=120){
 e.aiTimer=Math.max(0,e.aiTimer-dt);if(e.aiTimer<=0||!e.wander){const a=Math.random()*TAU,r=40+Math.random()*radius;e.wander={x:clamp(e.x+Math.cos(a)*r,50,s.world.w-50),y:clamp(e.y+Math.sin(a)*r,50,s.world.h-50)};e.aiTimer=4+Math.random()*7;}
 if(waterBound(e)){const pond=aquaticHome(s,e);if(pond)e.wander=wetPoint(pond,e.wander.x,e.wander.y);}
 const d=distance(e,e.wander);move(s,e,d<18?0:e.wander.x-e.x,d<18?0:e.wander.y-e.y,speed,dt);
}
function metabolism(s,e,dt,safe){
 const st=statsFor(s,e),temp=getTemperature(s),cold=Math.max(0,9-temp-st.insulation),heat=Math.max(0,temp-29+st.heatPenalty),d=difficulty(s),moving=e.vx*e.vx+e.vy*e.vy>196,effort=['chasing','hunting','lunging','fleeing','dashing','swooping'].includes(e.action)?.16:0;
 if(e.growthHpMax>0&&st.maxHp!==e.growthHpMax)e.hp=Math.min(st.maxHp,e.hp*st.maxHp/e.growthHpMax);e.growthHpMax=st.maxHp;
 const exposure=(cold*.027+heat*.035+(s.weather.type==='storm'?.18:0))*(safe?.2:1);
 e.energy=clamp(e.energy-dt*(st.foodNeed*(moving?1.38:1)+exposure+effort)*d.metabolism,0,st.maxEnergy);
 e.hydration=clamp((e.hydration??100)-dt*((st.waterNeed??.18)+(moving?.08:0)+Math.max(0,temp-24)*.018+geneLevel(e,'size')*.025)*d.metabolism,0,100);
 e.coldStress=Math.max(0,cold-15)*(safe?.12:1)*d.thermal;e.heatStress=Math.max(0,heat-11)*(safe?.18:1)*d.thermal;
 const coldDamage=e.coldStress*.045,heatDamage=e.heatStress*.055;
 if(e.energy<=0)e.hp-=dt*(e.type==='nimble'?1.1:1.7);
 if(e.hydration<=0)e.hp-=dt*1.5;
 e.hp-=dt*(coldDamage+heatDamage+((e.poisonTime||0)>0?(e.poisonDamage||0):0));
 if(e.energy>st.maxEnergy*.43&&e.hydration>30&&e.coldStress<=0&&e.heatStress<=0)e.hp=Math.min(st.maxHp,e.hp+dt*(safe?.65:.22));
 e.lifespan??=Math.max(baseLifespan(e.type),e.age+180,e.age/.7);
 if(e.age>=e.lifespan){s.stats.oldAge=(s.stats.oldAge||0)+1;die(s,e,'old age');return st;}
 if(e.hp<=0){let cause;if((e.poisonTime||0)>0&&e.energy>0&&(e.hydration??100)>0&&coldDamage===0&&heatDamage===0){s.stats.poison=(s.stats.poison||0)+1;cause='venom';}else if(e.hydration<=0){s.stats.dehydration=(s.stats.dehydration||0)+1;cause='dehydration';}else if(e.energy<=0){s.stats.starvation=(s.stats.starvation||0)+1;cause='starvation';}else if(coldDamage>=heatDamage){s.stats.cold=(s.stats.cold||0)+1;cause='cold';}else{s.stats.overheating=(s.stats.overheating||0)+1;cause='overheating';}die(s,e,cause);}return st;
}

function seekWater(s,e,dt,speed,ordered=null){
 if(!ordered&&!waterNeeded(s,e))return false;
 const nav=navigation(s,e);let pond=waterBound(e)?aquaticHome(s,e):ordered||nav.water;if(waterBound(e)){if(!pond||(pond.water??160)<.2)return false;}else if(!pond||!s.world.ponds.includes(pond)||(pond.water??160)<.2){pond=nearest(e,s.world.ponds,p=>(p.water??160)>=.2);}nav.water=pond;if(!pond)return false;
 const norm=((e.x-pond.x)/pond.rx)**2+((e.y-pond.y)/pond.ry)**2;
 if(norm<=1.22){const gain=Math.min(24*dt,100-e.hydration,(pond.water??160)/.12);pond.water=Math.max(0,(pond.water??160)-gain*.12);e.hydration+=gain;e.action='drinking';e.drinkTime=.5;move(s,e,0,0,0,dt);if((e.drinkCooldown||0)<=0){s.stats.drinks=(s.stats.drinks||0)+1;e.drinkCooldown=4;effect(s,e,'Water','#a7d8ff');}return true;}
 const angle=Math.atan2((e.y-pond.y)/pond.ry,(e.x-pond.x)/pond.rx),point={x:pond.x+Math.cos(angle)*pond.rx*1.03,y:pond.y+Math.sin(angle)*pond.ry*1.03};e.action='seeking water';move(s,e,point.x-e.x,point.y-e.y,speed*.85,dt);return true;
}
function floraNear(s,x,y,radius){const rt=runtimeFor(s);if(rt.floraSource!==s.world.bushes||rt.flora.items.length!==s.world.bushes.length){rt.flora.rebuild(s.world.bushes);rt.floraSource=s.world.bushes;}return rt.flora.query(x,y,radius,rt.nearPlants);}
function pollinateAt(s,e){
 if(developmentPhase(e)!=='adult-form')return;
 const near=floraNear(s,e.x,e.y,150);if(!near.some(p=>plantSpec(p).pollinated&&distance(e,p)<55))return;
 for(const p of near)if(plantSpec(p).pollinated)p.pollination=1;
 if((e.pollinateCooldown||0)<=0){e.pollinateCooldown=8;s.stats.pollinations=(s.stats.pollinations||0)+1;effect(s,e,'Pollination','#f3d884');}
 if(e.energy>=statsFor(s,e).maxEnergy*.88){e.action='pollinating';}
}
function updatePollinators(s,dt){
 s.pollinationTimer=(s.pollinationTimer||0)+dt;if(s.pollinationTimer<.25)return;s.pollinationTimer=0;
 for(const e of s.entities)if(e.hp>0&&pollinator(e))pollinateAt(s,e);
}

function plantAllowed(e,p){
 if(!eatsPlants(e))return false;const kind=p.kind||'berry';
 if(pollinator(e))return ['flower','apple','banana','succulent'].includes(kind);
 if(e.type==='parrot')return ['apple','banana','berry','blueberry','flower'].includes(kind);
 if(e.type==='deer'||e.type==='thornback')return ['grass','berry','blueberry','succulent','flower'].includes(kind);
 return true;
}
function plantSource(s,e){
 const nav=navigation(s,e),bite=e.type==='nimble'?1:.6;if(nav.food&&s.time-(nav.foodActiveAt??-Infinity)<5&&s.world.bushes.includes(nav.food)&&nav.food.food>=bite&&plantAllowed(e,nav.food)){nav.foodActiveAt=s.time;return nav.food;}
 let best=null,score=Infinity;for(const p of s.world.bushes){if(p.food<(e.type==='nimble'?1:.6)||!plantAllowed(e,p))continue;let d=(p.x-e.x)**2+(p.y-e.y)**2;const fruit=['apple','banana'].includes(p.kind);if(e.type==='monkey'&&fruit)d*=.25;if(e.type==='boar'&&p.kind==='mushroom')d*=.4;if(pollinator(e)&&p.kind==='flower')d*=.2;if(d<score){score=d;best=p;}}
 nav.food=best;nav.foodActiveAt=s.time;return best;
}
function eatPlants(s,e,dt,speed,waterFood=false,ordered=null){
 const st=statsFor(s,e);if(!eatsPlants(e)||!ordered&&!feedingNeeded(s,e)&&e.eatTime<=0)return false;
 const source=waterFood?(waterBound(e)?aquaticHome(s,e):nearest(e,s.world.ponds,p=>(p.aquaticFood??18)>=(e.type==='nimble'?1:.6))):ordered||plantSource(s,e);if(!source||waterFood&&(source.aquaticFood??18)<(e.type==='nimble'?1:.6))return false;
 const reached=waterFood?((e.x-source.x)/(source.rx*.9))**2+((e.y-source.y)/(source.ry*.9))**2<=1:distance(e,source)<30;
 e.action=reached?(pollinator(e)?'pollinating':'eating'):e.type==='monkey'&&distance(e,source)<80&&['apple','banana'].includes(source.kind)?'climbing':'foraging';
 if(reached){move(s,e,0,0,0,dt);if(e.feedCooldown<=0){const bite=e.type==='nimble'?1:.6;if(waterFood)source.aquaticFood=Math.max(0,source.aquaticFood-bite);else source.food=Math.max(0,source.food-bite);const spec=waterFood?{nutrition:20,waterGain:1}:plantSpec(source);const gain=spec.nutrition*bite*plantEfficiency(e);e.energy=Math.min(st.maxEnergy,e.energy+gain);e.hydration=Math.min(100,e.hydration+(spec.waterGain??1));e.feedCooldown=e.type==='nimble'?2.1:2.8;e.eatTime=1.2;e.foodKind=waterFood?'aquatic':source.kind||'berry';s.stats.meals=(s.stats.meals||0)+1;if(e.type==='nimble'){s.stats.forage++;effect(s,e,`+${Math.round(gain)} ${spec.name||'food'}`,'#edf3bb');}if(pollinator(e)){pollinateAt(s,e);}}return true;}
 move(s,e,source.x-e.x,source.y-e.y,speed*.65,dt);return true;
}

// Reassess a short list twice a second, using the same finite food for every family.
function carnivoreFood(s,e,speed){
 const nav=navigation(s,e);
 if(s.time<(nav.nextHuntScan||0)&&nav.quarry?.hp>0&&canPursue(s,e,nav.quarry))return nav;
 if(s.time<(nav.nextHuntScan||0)&&!nav.quarry&&(!nav.soilPatch||nav.soilPatch.soilPrey>=1))return nav;
 nav.nextHuntScan=s.time+.5;
 nav.quarry=null;
 const rt=runtimeFor(s),patch=rt.flora.nearest(e.x,e.y,1500,p=>p.soilPrey>=1);
 nav.soilPatch=patch;
 // Travel plus time spent probing. Larger prey offer more energy per successful catch.
 let best=patch?distance(e,patch)/Math.max(8,speed*.72)+4:Infinity;
 const possible=rt.entities.query(e.x,e.y,maximumDetectionRange(e,s,380,false),rt.near);
 for(const target of possible){
  if(!canPursue(s,e,target))continue;
  const d=distance(e,target);
  const preyStats=statsFor(s,target),closing=Math.max(2,speed-preyStats.speed*.85);
  const seconds=Math.max(0,d-28)/closing+Math.max(0,Math.ceil(target.hp/Math.max(1,statsFor(s,e).attack))-1)*.9;
  const yieldEnergy=(ANIMALS[target.type]?.energy||27)*physicalStrength(target);
  const score=seconds*16/Math.max(8,yieldEnergy);
  if(score<best){best=score;nav.quarry=target;}
 }
 return nav;
}
function takeSoilPrey(s,e,patch,dt,speed){
 if(!patch||patch.soilPrey<1)return false;
 if(distance(e,patch)>=30){
  e.action='hunting soil invertebrates';
  move(s,e,patch.x-e.x,patch.y-e.y,speed*.72,dt);
  return true;
 }
 move(s,e,0,0,0,dt);
 e.action='hunting soil invertebrates';
 if(e.feedCooldown<=0){
  patch.soilPrey-=1;
  e.energy=Math.min(statsFor(s,e).maxEnergy,e.energy+10);
  e.feedCooldown=3;e.eatTime=1.25;e.foodKind='soil';e.action='eating soil invertebrates';
  s.stats.meals=(s.stats.meals||0)+1;
  effect(s,e,'Soil prey','#edf3bb');
 }
 return true;
}
// Check eligibility only for candidates nearer than the best ready mate.
// The original list order still resolves equal-distance ties.
function nearestReadyMate(s,male,group,radius=Infinity,requested=null){
 let best=null,bestSquared=radius*radius;
 for(const female of group){
  if(female.sex!=='F'||female.courtPartner||busyWithOrder(female)||requested?.has(female.id))continue;
  const dx=male.x-female.x,dy=male.y-female.y,squared=dx*dx+dy*dy;
  if(squared>=bestSquared||!breedingReady(female,s))continue;
  best=female;
  bestSquared=squared;
 }
 return best;
}
// Commands belong to one Nimble. Keep only stable array indices or animal IDs
// in a save. Never keep a reference to a changing creature inside another one.
const commandSources = {
 eat: ['plant','soil','quarry'], hunt: ['quarry','soil','search'],
 drink: ['pond'], shelter: ['refuge']
};
const commandNames={eat:'Eat',drink:'Drink',shelter:'Shelter',hunt:'Hunt'};
function orderSource(s,source,key){
 switch(source){
  case 'plant':case 'soil':return s.world.bushes[key];
  case 'pond':return s.world.ponds[key];
  case 'refuge':return s.world.shelters[key];
  case 'quarry':return s.entities.find(a=>a.id===key&&a.hp>0&&a.type!=='nimble');
 }
 return null;
}
export function orderTarget(s,e){
 const order=e?.order;
 return order?orderSource(s,order.source,order.key)??null:null;
}
function commandLabel(kind,source,item){
 const label=source==='plant'?plantSpec(item).name:source==='soil'?'soil prey':
  source==='quarry'?ANIMALS[item.type]?.name:source==='search'?'searching':source;
 return commandNames[kind]+' · '+label;
}
function canPursue(s,e,p){
 if(!p||p.hp<=0||p.type==='nimble'||distance(e,p)>detectionRange(e,p,s,380))return false;
 return canHunt(s,e,p);
}
function findQuarry(s,e){
 return localNearest(s,e,maximumDetectionRange(e,s,380,false),p=>canPursue(s,e,p));
}
function planOrder(s,e,kind,target){
 if(kind==='hunt'&&target!==undefined){
  const status=huntOrderStatus(s,e,target);
  if(!status.ok)return {ok:false,reason:status.reason};
  const label=commandLabel(kind,'quarry',target);
  return {ok:true,reason:label+' #'+target.id+'.',order:{kind,source:'quarry',key:target.id,label,remaining:24,specific:true}};
 }
 const w=s.world;
 let item,source,key;
 if(kind==='drink'){
  item=nearest(e,w.ponds,p=>(p.water??160)>=.2);
  if(!item)return {ok:false,reason:'All ponds are dry. Rain can refill them.'};
  source='pond';key=w.ponds.indexOf(item);
 }else if(kind==='shelter'){
  item=nearest(e,w.shelters);
  if(!item)return {ok:false,reason:'There is no shelter here.'};
  source='refuge';key=w.shelters.indexOf(item);
 }else{
  if(kind==='hunt'&&!eatsMeat(e))return {ok:false,reason:'Herbivores eat plants. Choose Eat to find plant food.'};
  if(kind==='eat'&&eatsPlants(e)){
   item=nearest(e,w.bushes,p=>p.food>=1&&plantAllowed(e,p));
   if(item){source='plant';key=w.bushes.indexOf(item);}
  }
  if(!item&&eatsMeat(e)){
   const able=potentialHunter(e);
   // Carnivores can choose a quick meal at a patch instead of a chase.
   // An omnivore without hunting adaptations can still probe for soil prey.
   if(kind==='eat'||!able){
    item=nearest(e,w.bushes,p=>p.soilPrey>=1&&distance(e,p)<=1500);
    if(item){source='soil';key=w.bushes.indexOf(item);}
   }
   if(!item&&able){
    item=findQuarry(s,e);
    if(item){source='quarry';key=item.id;}
    else if(kind==='hunt'){source='search';key=0;}
   }
   if(!item&&!able&&kind==='hunt')return {ok:false,reason:'No soil prey nearby. Claws or venom let an omnivore chase larger prey.'};
  }
  if(!source)return {ok:false,reason:eatsMeat(e)?'No meal nearby. Scout for food or try Hunt.':'No ripe plants. Wait for regrowth or explore.'};
 }
 const remaining=source==='search'||source==='quarry'?24:
  clamp(12+distance(e,item)/Math.max(8,statsFor(s,e).speed*.5),20,95);
 const label=commandLabel(kind,source,item);
 const reason=source==='search'?'Searching for prey for up to 12 seconds.':
  source==='soil'&&kind==='hunt'?'Hunting soil prey. Claws or venom unlock larger prey.':
  source==='refuge'?'Heading to shelter for a short rest.':label+'.';
 return {ok:true,reason,order:{kind,source,key,label,remaining}};
}

export function issueOrder(s,e,kind,target){
 if(!e||e.type!=='nimble'||e.hp<=0||!s.entities.includes(e))return {ok:false,reason:'Select a living Nimble first.'};
 if(kind!=='auto'&&!Object.hasOwn(commandSources,kind))return {ok:false,reason:'Unknown command.'};
 const result=kind==='auto'?{ok:true,reason:'Automatic behavior resumed.'}:planOrder(s,e,kind,target);
 if(!result.ok)return result;
 if(e.courtPartner&&kind!=='auto'){
  const other=s.entities.find(p=>p.id===e.courtPartner);
  if(other?.courtPartner===e.id){other.courtPartner=null;other.courtTime=0;}
  e.courtPartner=null;e.courtTime=0;
 }
 const nav=navigation(s,e);
 nav.food=null;nav.water=null;nav.nextHuntScan=0;nav.orderScan=0;
 if(kind==='auto'&&(e.hideTime>0||e.order||e.target))e.action='deciding';
 e.auto=true;e.hideTime=0;e.target=null;e.wander=null;e.aiTimer=0;
 if(result.order)e.order=result.order;else delete e.order;
 return {ok:true,reason:result.reason};
}
function finishOrder(s,e,note){
 delete e.order;
 e.wander=null;e.aiTimer=0;
 if(note)event(s,`Nimble #${e.id} · ${note} Auto resumed.`);
 return false;
}
function advanceOrder(s,e,dt,st,speed,safe){
 const order=e.order,{kind,source}=order;
 let item=orderTarget(s,e);
 if(source==='search'){
  // The first half of a 24-second hunt allows searching. Losing and
  // reacquiring prey never starts the clock over.
  if(order.remaining<=12)return finishOrder(s,e,'No eligible prey nearby.');
  const nav=navigation(s,e);
  if(s.time>=(nav.orderScan||0)){
   nav.orderScan=s.time+.4;
   item=findQuarry(s,e);
   if(item){
    order.source='quarry';order.key=item.id;
    order.label=commandLabel(kind,'quarry',item);
    event(s,`Nimble #${e.id} spotted ${ANIMALS[item.type].name}.`);
   }
  }
  if(!item){
   e.action='tracking prey';
   if(e.wander&&distance(e,e.wander)<21)e.wander=null;
   wander(s,e,dt,speed*.6,220);return true;
  }
 }
 if(order.source==='quarry'){
  if(!canPursue(s,e,item)){
   if(order.specific)return finishOrder(s,e,'Chosen prey lost.');
   const next=planOrder(s,e,kind);
   if(!next.ok)return finishOrder(s,e,'Prey escaped.');
   next.order.remaining=Math.min(order.remaining,next.order.remaining);
   e.order=next.order;return true;
  }
  chase(s,e,item,dt,speed,st);
  if(e.hp<=0)return true;
  if(item.hp<=0)finishOrder(s,e,'Prey captured.');
  return true;
 }
 if(!item||source==='plant'&&(!plantAllowed(e,item)||item.food<1)||
    source==='soil'&&(!eatsMeat(e)||item.soilPrey<1)||source==='pond'&&(item.water??160)<.2){
  const next=planOrder(s,e,kind);
  if(!next.ok)return finishOrder(s,e,next.reason);
  next.order.remaining=Math.min(order.remaining,next.order.remaining);
  e.order=next.order;return true;
 }
 if(source==='refuge'){
  shelterMove(s,e,dt,speed,item);
  if(safe){
   order.rest=(order.rest??5)-dt;
   if(order.rest<=0)finishOrder(s,e,'Sheltered and rested.');
  }
 }else if(source==='pond'){
  seekWater(s,e,dt,speed,item);
  if(e.action==='drinking'&&e.hydration>=99.99)finishOrder(s,e,'Finished drinking.');
 }else{
  if(e.eatTime>0){move(s,e,0,0,0,dt);return true;}
  if(source==='soil')takeSoilPrey(s,e,item,dt,speed);
  else eatPlants(s,e,dt,speed,false,item);
  if(e.eatTime>0)finishOrder(s,e,'Meal eaten.');
 }
 return true;
}
// Manual and automatic hunters use identical movement, damage and nutrition.
// Reach is measured between centers, so the target contributes part of
// its radius. Only calculate cube roots once a hunter is near contact.
// Stop short of walking through a caught animal. Moving prey can still
// pull ahead between two strikes.
function pursue(s,e,target,dt,speed,st){
 const d=distance(e,target);
 if(d<64){
  const reach=clamp(5+24*Math.cbrt(st.mass)*st.reachFactor+15*Math.cbrt(statsFor(s,target).mass),13,64);
  if(d<reach){
   if(e.type!=='nimble'||e.huntCooldown<=0){
    if(e.type==='nimble')e.huntCooldown=.8;
    strike(s,e,target,st.attack);
   }
   if(e.hp<=0)return;
   if(e.eatTime>0||d<reach*.9){move(s,e,0,0,0,dt);return;}
  }
 }
 move(s,e,target.x-e.x,target.y-e.y,speed,dt);
}
function chase(s,e,hunt,dt,speed,st){
 e.action=e.leapTime>0?'leaping':'hunting';
 pursue(s,e,hunt,dt,speed,st);
}

function nimbleStep(s,e,dt,input,group,predators,preys){const safe=sheltered(s,e),st=metabolism(s,e,dt,safe);if(e.hp<=0)return;let speed=st.speed;if(insidePond(s,e,s.weather.type==='storm'?1.12:1)&&e.leapTime<=0)speed*=.45+geneLevel(e,'webbing')*.24;if(e.dashTime>0)speed*=2.05;if(e.leapTime>0)speed*=1.9;
 if(e.order){
  if(e.target||!e.auto)finishOrder(s,e);
  else if((e.order.remaining-=dt)<=0)finishOrder(s,e,e.order.source==='search'?'No eligible prey nearby.':e.order.source==='quarry'?'The prey escaped.':'The trip took too long.');
  else if(e.hydration<5&&e.order.kind!=='drink')finishOrder(s,e,'Urgent thirst.');
  else if(e.energy<st.maxEnergy*.05&&e.order.kind==='shelter')finishOrder(s,e,'Urgent hunger.');
 }
 if(e.burrowTime>0){e.action='burrowing';move(s,e,0,0,0,dt);return;}
 if(input.selectedId===e.id&&Math.hypot(input.dx||0,input.dy||0)>.01){if(e.order)finishOrder(s,e);e.target=null;e.action='exploring';move(s,e,(input.dx||0)*100,(input.dy||0)*100,speed,dt);return;}
 if(!e.auto){e.action='resting';move(s,e,0,0,0,dt);return;}
 // The food web permits only predator species to hunt a Nimble.
 delete e.escapeAngle;
 const approaching=predators.length?nearestHunter(s,e,maximumDetectionRange(e,s,205,false),p=>predator(p)&&p.hp>0&&(p.fleeUntil||0)<=s.time&&canHunt(s,p,e)&&distance(e,p)<detectionRange(e,p,s,205)):null;
 const danger=rememberDanger(s,e,approaching);
 // A close encounter still overrides concealment. A hidden individual is
 // never immune to attacks, and a new destination cancels its standstill.
 if(e.hideTime>0){
  if(e.order||e.target||e.flash>0||e.defendTime>0||e.dashTime>0||e.leapTime>0||danger&&distance(e,danger)<58)e.hideTime=0;
  else {e.action='hiding';e.vx=e.vy=0;return;}
 }
 if(approaching&&!safe&&!(e.chameleonCooldown>0)&&e.energy>18&&getMutationLevel(s,'chameleon')>0)useAbility(s,e,'chameleon');
 const nav=navigation(s,e);if(safe&&e.energy<st.maxEnergy*.55)nav.survivalFood=true;if(safe&&(e.hydration??100)<35)nav.survivalWater=true;if(e.energy>=st.maxEnergy*.94)nav.survivalFood=false;if((e.hydration??100)>=92)nav.survivalWater=false;nav.survivalTrip=!!(nav.survivalFood||nav.survivalWater);
 if(danger&&safe&&!nav.survivalTrip&&e.order?.kind!=='shelter'){shelterMove(s,e,dt,speed);return;}
 if(danger&&!safe&&(!nav.survivalTrip||distance(e,danger)<85)){const d=distance(e,danger);e.escapeAngle=Math.atan2(e.y-danger.y,e.x-danger.x);if(d<190&&!(e.chameleonTime>0)&&getMutationLevel(s,'alarm')>0&&e.alarmCooldown<=0)useAbility(s,e,'alarm');if(d<125&&getMutationLevel(s,'leap')>0&&e.leapCooldown<=0)useAbility(s,e,'leap');if(d<85&&getMutationLevel(s,'burrow')>0&&e.burrowCooldown<=0&&!insidePond(s,e)){useAbility(s,e,'burrow');if(e.burrowTime>0)return;}if(d<77&&e.defendCooldown<=0&&e.energy>5)defend(s,e);if(d<82&&e.dashCooldown<=0&&e.energy>28){e.angle=Math.atan2(e.y-danger.y,e.x-danger.x);dash(s,e,e.angle);}e.action='fleeing';const refuge=nearest(e,s.world.shelters);if(refuge&&distance(e,refuge)<200)move(s,e,refuge.x-e.x,refuge.y-e.y,speed*1.08,dt);else fleeMove(s,e,danger,speed*1.08,dt);return;}
 if(e.order&&advanceOrder(s,e,dt,st,speed,safe))return;
 if(seekWater(s,e,dt,speed))return;
 if(e.eatTime>0){if(e.action!=='eating soil invertebrates')e.action='eating';move(s,e,0,0,0,dt);return;}
 // Exploration orders persist, but immediate threats and thirst take priority.
 if(e.target&&e.energy>=st.maxEnergy*.25){e.target.x=clamp(e.target.x,28,s.world.w-28);e.target.y=clamp(e.target.y,28,s.world.h-28);const d=distance(e,e.target);e.action='exploring';if(d<22){e.target=null;move(s,e,0,0,0,dt);}else move(s,e,e.target.x-e.x,e.target.y-e.y,speed,dt);return;}
 if(e.courtPartner){
  const mate=group.find(n=>n.id===e.courtPartner&&n.hp>0&&n.courtPartner===e.id);
  if(mate){
   const d=distance(e,mate),dx=mate.x-e.x,dy=mate.y-e.y;
   e.action=d>COURT_RANGE?'meeting mate':e.sex==='M'?'courting':'considering';
   // Settle face to face for the bow. Both partners leave room for the
   // other's head, even if their bodies began the display overlapping.
   if(d>COURT_RANGE+35)move(s,e,dx,dy,speed*.6,dt);
   else{
    const side=Math.sign(dx)||(e.sex==='M'?1:-1);
    const gap=clamp(.94*(growthProfile(e).bodyLengthCm+growthProfile(mate).bodyLengthCm),40,COURT_RANGE-8);
    move(s,e,dx-side*gap,dy,speed*.5,dt);
   }
   return;
  }
  e.courtPartner=null;e.courtTime=0;
 }
 const hungry=feedingNeeded(s,e),claws=geneLevel(e,'claws');if(hungry){
  const meat=dietOf(e)==='carnivore'?carnivoreFood(s,e,speed):null;
  const bush=eatsPlants(e)?plantSource(s,e):null,hunt=meat?meat.quarry:eatsMeat(e)&&(claws>0||geneLevel(e,'venom')>0)?localNearest(s,e,maximumDetectionRange(e,s,380,false),p=>canPursue(s,e,p)):null;
  if(hunt&&(!bush||distance(e,hunt)<distance(e,bush)*2.3)){chase(s,e,hunt,dt,speed,st);return;}
  if(meat&&takeSoilPrey(s,e,meat.soilPatch,dt,speed))return;
  if(bush&&eatPlants(s,e,dt,speed))return;
 }
 if((severe(s.weather.type)||ambientStress(s,e,st)>4)&&e.energy>st.maxEnergy*.52&&shelterMove(s,e,dt,speed))return;
 if(s.beacon&&distance(e,s.beacon)>85){e.action='rallying';move(s,e,s.beacon.x-e.x,s.beacon.y-e.y,speed*.7,dt);return;}
 // Ready males approach receptive females instead of waiting for a random collision.
 if(s.autoBreed&&e.sex==='M'&&!busyWithOrder(e)&&s.mode==='sexual'&&breedingReady(e,s)&&!runtimeFor(s).requestedParents.has(e.id)){const mate=nearestReadyMate(s,e,group,Infinity,runtimeFor(s).requestedParents);if(mate&&distance(e,mate)>70){e.action='seeking mate';move(s,e,mate.x-e.x,mate.y-e.y,speed*.65,dt);return;}}
 e.action=e.pregnancy?'expecting':'roaming';wander(s,e,dt,speed*.28,95);
}
// Foxes, raptors and ambush snakes favor less mobile young on their normal menus.
const youngPreyPreference={fox:.32,hawk:.42,owl:.42,snake:.28};
function chooseHuntingTarget(s,hunter,spec){
 const range=spec.bird&&!fledged(hunter)?Math.min(spec.range,160):spec.range;
 const rt=runtimeFor(s),near=rt.entities.query(hunter.x,hunter.y,maximumDetectionRange(hunter,s,range),rt.near);
 let best=null,bestScore=Infinity;
 for(const candidate of near){
  if(candidate.hp<=0||candidate===hunter)continue;
  const nimble=candidate.type==='nimble';
  if(!nimble&&!spec.menu.includes(candidate.type))continue;
  if((nimble||hunter.type==='hawk'||hunter.type==='owl')&&sheltered(s,candidate))continue;
  if(hunter.type==='croc'&&!insidePond(s,candidate,1.6))continue;
  const dist=distance(hunter,candidate);
  if(dist>=detectionRange(hunter,candidate,s,range)||!canHunt(s,hunter,candidate))continue;
  const immaturity=Math.max(0,1-candidate.age/maturityAge(candidate.type));
  const preference=youngPreyPreference[hunter.type]||0;
  let score=dist*(nimble?.85:1)*(1-preference*immaturity);
  // A living parent at the youngster's side makes a fox less inclined to attack.
  if(hunter.type==='fox'&&immaturity>0&&candidate.parents?.length){
   for(const id of candidate.parents){const parent=rt.byId.get(id);if(parent?.hp>0&&distance(parent,candidate)<100){score*=1.3;break;}}
  }
  if(score<bestScore||(score===bestScore&&candidate.id<best.id)){best=candidate;bestScore=score;}
 }
 return best;
}
function animalStep(s,e,dt,group,predators,preys){const st=metabolism(s,e,dt,sheltered(s,e)),spec=ANIMALS[e.type];if(e.hp<=0)return;let speed=st.speed;
 if(developmentPhase(e)==='pupa'){e.action='pupating';move(s,e,0,0,0,dt);return;}
 const danger=rememberDanger(s,e,nearestHunter(s,e,maximumDetectionRange(e,s,165),p=>p.hp>0&&p.type!==e.type&&(p.fleeUntil||0)<=s.time&&mayAttack(s,p,e)&&canHunt(s,p,e)&&distance(e,p)<detectionRange(e,p,s,165)),true);
 if(prey(e)||danger){
  if(danger){if(e.type==='glowtoad'&&e.flashCooldown<=0&&distance(e,danger)<130){e.flashTime=1.1;e.flashCooldown=12;danger.fleeUntil=Math.max(danger.fleeUntil||0,s.time+1.2);effect(s,e,'Glow flash','#bceef0');}e.action=e.flashTime>0?'flashing':'fleeing';const wiggle=e.type==='rabbit'?Math.sin(s.time*7+e.id)*.55:0,a=Math.atan2(e.y-danger.y,e.x-danger.x)+wiggle;fleeMove(s,e,danger,speed,dt,wiggle);}
  else if(ambientStress(s,e,st)>4&&!feedingNeeded(s,e)&&!waterNeeded(s,e)&&shelterMove(s,e,dt,speed)){}
  else if(!seekWater(s,e,dt,speed)){
   if(e.eatTime>0){e.action=pollinator(e)?'pollinating':'eating';move(s,e,0,0,0,dt);}else{let meal=null;if(eatsMeat(e)&&e.energy<st.maxEnergy*.88&&(ANIMALS[e.type]?.menu||[]).length&&(dietOf(e)==='carnivore'||e.energy<55))meal=localNearest(s,e,maximumDetectionRange(e,s,210,false),p=>p.id!==e.id&&canHunt(s,e,p)&&p.hp>0&&distance(e,p)<detectionRange(e,p,s,210));if(meal){e.action='hunting';pursue(s,e,meal,dt,speed*.9,st);}else if(!eatPlants(s,e,dt,speed,aquatic(e))){e.action=fledged(e)?'flying':'roaming';wander(s,e,dt,speed*.26,90);}}
  }
  return;
 }
 if(ambientStress(s,e,st)>4&&!feedingNeeded(s,e)&&!waterNeeded(s,e)&&shelterMove(s,e,dt,speed))return;
 if(e.fleeUntil>s.time){const near=nearest(e,group);e.action='repelled';if(near)fleeMove(s,e,near,speed*1.12,dt);else move(s,e,Math.cos(e.angle)*100,Math.sin(e.angle)*100,speed*1.12,dt);return;}
 if(seekWater(s,e,dt,speed))return;
 if(e.eatTime>0){e.action='eating';move(s,e,0,0,0,dt);return;}
 // Satiated predators conserve energy instead of attacking without needing food.
 if(e.energy>st.maxEnergy*.9){e.action='resting';move(s,e,0,0,0,dt);return;}
 let target=chooseHuntingTarget(s,e,spec);
 if((e.type==='hawk'||e.type==='owl')&&fledged(e)){
  if(e.action==='warning'){e.phaseTime=Math.max(0,e.phaseTime-dt);move(s,e,(e.target?.x||e.x)+Math.cos(s.time*3)*50-e.x,(e.target?.y||e.y)+Math.sin(s.time*3)*50-e.y,speed*.65,dt);if(e.phaseTime<=0){e.action='swooping';e.phaseTime=1.8;}return;}
  if(e.action==='swooping'&&e.target){e.phaseTime=Math.max(0,e.phaseTime-dt);const d=distance(e,e.target);move(s,e,e.target.x-e.x,e.target.y-e.y,speed*2.3,dt);if(d<43){const victim=s.entities.find(n=>n.id===e.targetId&&n.hp>0&&!sheltered(s,n));if(victim&&canHunt(s,e,victim)&&distance(e,victim)<52*st.reachFactor)strike(s,e,victim,st.attack);if(e.eatTime<=0)e.action='circling';e.aiTimer=6;e.target=null;}if(e.phaseTime<=0){e.action='circling';e.aiTimer=5;e.target=null;}return;}
  e.aiTimer=Math.max(0,e.aiTimer-dt);if(target&&e.aiTimer<=0){e.action='warning';e.phaseTime=1.8;e.targetId=target.id;e.target={x:target.x,y:target.y};if(target.type==='nimble')effect(s,target,`${spec.name} overhead`,'#ffe3a5');return;}
  e.action='circling';const a=s.time*.13+e.id,center=target||{x:e.spawnX,y:e.spawnY};move(s,e,center.x+Math.cos(a)*150-e.x,center.y+Math.sin(a)*110-e.y,speed*.55,dt);return;
 }
 if((e.type==='wolf'||e.type==='gloamhound')&&!target){const pack=nearest(e,predators,p=>p.type===e.type&&p.id!==e.id&&p.targetId&&p.action==='chasing');if(pack&&distance(e,pack)<420){const shared=s.entities.find(n=>n.id===pack.targetId&&n.hp>0);if(shared&&canHunt(s,e,shared)&&!(shared.type==='nimble'&&sheltered(s,shared))&&distance(e,shared)<detectionRange(e,shared,s,spec.range*1.2))target=shared;}}
 if(e.type==='croc'){const pond=nearest(e,s.world.ponds);if(distance(e,pond)>Math.max(pond.rx,pond.ry)+95){e.action='returning to water';move(s,e,pond.x-e.x,pond.y-e.y,speed*.6,dt);return;}if(target&&!insidePond(s,target,1.6))target=null;speed*=insidePond(s,e)?1.2:.62;}
 if(e.type==='snake'){if(target&&distance(e,target)<110&&e.phaseTime<=0)e.phaseTime=1.3;if(e.phaseTime>0){e.phaseTime=Math.max(0,e.phaseTime-dt);speed*=1.9;}else{e.action='waiting';wander(s,e,dt,5,70);return;}}
 if(target){if(e.type==='tiger'&&distance(e,target)>125){e.action='stalking';speed*=.7;}else if(e.type==='tiger'){e.action='pouncing';speed*=1.45;e.leapTime=.25;}else if(e.type==='gloamhound'){e.action='gliding';speed*=1.17;e.leapTime=Math.sin(s.time*2+e.id)>.5?.25:0;}else e.action=e.type==='snake'?'lunging':'chasing';e.targetId=target.id;pursue(s,e,target,dt,speed,st);return;}
 e.action=e.type==='croc'?'lurking':'patrolling';e.targetId=null;wander(s,e,dt,speed*.32,180);
}

// Model physiological readiness separately from interest. The probabilities
// describe fictional Nimbles, not a rule for all sexually reproducing species.
function condition(e,state){
 const st=statsFor(state,e);
 return .5*clamp(e.energy/st.maxEnergy,0,1)+.3*clamp(e.hp/st.maxHp,0,1)+.2*clamp((e.hydration??100)/100,0,1);
}
export function courtshipAcceptance(female,male,state){
 const match=coatMatch(male,state);
 const signal=.035*(1-match)+.17*displaySignal(male,match);
 return clamp(.75+signal-.55*(1-condition(female,state))-.16*(1-condition(male,state)),.25,.96);
}
// Returns conditional probabilities given two eligible parents. Independent
// choices keep either partner free to end even a physiologically viable match.
export function courtshipOdds(s,female,male){
 const accept=courtshipAcceptance(female,male,s);
 const interested=clamp(.925-.66*(1-condition(male,s))-.23*(1-condition(female,s)),.25,.94);
 return {female:accept,male:interested,both:accept*interested};
}
function decideCourtship(s,female,male){
 const attempt=++s.stats.courtships,odds=courtshipOdds(s,female,male);
 // A repeatable encounter seed keeps the decision consistent across saves.
 // Two independent draws avoid making a bright ornament a guaranteed match.
 const random=rng(Math.imul(female.id,73856093)^Math.imul(male.id,19349663)^Math.imul(attempt,83492791)^Math.floor(s.time/5));
 const interested=random()<odds.male,accepts=random()<odds.female;
 const readiness=s.mode==='sexual'?s:{...s,mode:'sexual'};
 const femaleReady=breedingReady(female,readiness),maleReady=breedingReady(male,readiness);
 endCourtship(female,male);
 if(femaleReady&&maleReady&&interested&&accepts){
  const child=queueBreeding(s,'sexual',female,male);
  if(!child)return{ok:false,queued:false,reason:breedingStatus(s,'sexual',female,male).reason};
  const reason=`Nimbles ${female.id} and ${male.id} both accepted. Nimble ${female.id} is expecting a baby.`;
  event(s,reason);return{ok:true,queued:false,child,reason};
 }
 const declinedBy=!maleReady?'M':!femaleReady?'F':!interested?'M':'F';
 const byMale=declinedBy==='M',chooser=byMale?male:female;
 s.stats.rejections++;
 female.rejectionCooldown=male.rejectionCooldown=8;
 female.action=byMale?'courtship ended':'declined courtship';
 male.action=byMale?'not interested':'courtship ended';
 const reason=byMale?`Male ${male.id} was not interested in female ${female.id}. Try later.`:`Female ${female.id} declined male ${male.id}. Try later.`;
 effect(s,chooser,byMale?'Not interested':'Declined','#f4dfb6');
 event(s,reason);
 return{ok:true,queued:false,declinedBy,reason};
}
function needsUrgentCare(s,e){
 const st=statsFor(s,e);
 return e.energy<st.maxEnergy*.25||(e.hydration??100)<30||e.hp<st.maxHp*.35;
}
function courtships(s,dt){
 const group=livingNimbles(s);for(const female of group){
  if(female.pregnancy){female.pregnancy.remaining=Math.max(0,female.pregnancy.remaining-dt);female.gestation=female.pregnancy.remaining;if(female.pregnancy.remaining<=0){const p=female.pregnancy,father=s.entities.find(n=>n.id===p.fatherId);if(!addChild(s,p.child,female,p.mode==='sexual'?father:null,p.mode)){female.pregnancy=null;female.gestation=0;female.cooldown=15;}}}
 }
 updateBreedingQueue(s,dt);
 const requested=runtimeFor(s).requestedParents;
 requested.clear();
 for(const request of s.breedingQueue||[]){
  requested.add(request.parentAId);
  requested.add(request.parentBId);
 }
 const room=s.autoBreed&&birthRoom(s).ok;
 if(!room||s.mode!=='sexual'){
  // Switching off automatic reproduction cannot strand an animal in its dance.
  for(const e of group)if(e.courtPartner&&!requested.has(e.id)){e.courtPartner=null;e.courtTime=0;}
  if(room&&s.mode==='asexual'&&canReproduce(s,'asexual'))for(const a of group){
   if(busyWithOrder(a)||a.courtPartner||requested.has(a.id)||!breedingReady(a,s))continue;
   if(queueBreeding(s,'asexual',a))break;
  }
  return;
 }
 for(const male of group){
  if(male.sex!=='M'||requested.has(male.id))continue;
  if(male.courtPartner){
   const female=group.find(n=>n.id===male.courtPartner);
   if(!female||female.courtPartner!==male.id||female.pregnancy||busyWithOrder(male)||busyWithOrder(female)||male.rejectionCooldown>0||female.rejectionCooldown>0){
    if(female)endCourtship(female,male);
    else {male.courtPartner=null;male.courtTime=0;}
    continue;
   }
   // Critical needs interrupt the dance before either can become trapped.
   if(needsUrgentCare(s,male)||needsUrgentCare(s,female)){
    endCourtship(female,male);
    continue;
   }
   if(distance(male,female)>COURT_RANGE){
    if(!breedingReady(female,s)||!breedingReady(male,s))endCourtship(female,male);
    continue;
   }
   if(male.action==='fleeing'||female.action==='fleeing')continue;
   male.courtTime+=dt;female.courtTime=male.courtTime;
   if(male.courtTime>=2)decideCourtship(s,female,male);
   continue;
  }
  if(busyWithOrder(male)||!breedingReady(male,s))continue;
  const female=nearestReadyMate(s,male,group,80,requested);
  if(female)startCourtship(s,female,male);
 }
}
function wildlifePregnancies(s,dt){
 for(const mother of s.entities){if(mother.hp<=0||!mother.wildPregnancy)continue;const p=mother.wildPregnancy;p.remaining=Math.max(0,p.remaining-dt);if(p.remaining>0)continue;
  if(aliveCount(s)>=caps(s).entities)continue;
  const child=p.child;
  if(hatches(child))placeEgg(s,child);
  else positionNewborn(s,mother,child);
  trimCorpses(s);s.entities.push(child);mother.wildPregnancy=null;mother.action='nurturing';s.stats.wildBirths++;s.stats.wildGeneration=Math.max(s.stats.wildGeneration,child.generation);effect(s,child,hatches(child)?'Hatched':'Wild offspring','#bde0f5');
 }
}
function wildlifeReproduction(s){
 const living=s.entities.filter(e=>e.type!=='nimble'&&e.hp>0);let conceived=0;
 for(const a of living){if(a.sex!=='F'||a.age<maturityAge(a.type)||a.wildCooldown>0||a.wildPregnancy||a.energy<72||(a.hydration??100)<40)continue;const current=s.entities.filter(e=>e.type!=='nimble'&&e.hp>0),same=current.filter(e=>e.type===a.type),pendingSame=current.filter(e=>e.type===a.type&&e.wildPregnancy).length;
  if(!resourceRoom(s,a.type)||a.age>=elderAge(a)||same.length+pendingSame>=(predator(a)?5:10)||(prey(a)&&current.filter(prey).length+pendingWildCount(s)>=32)||(predator(a)&&current.filter(predator).length+pendingSame>=Math.min(10,2+Math.floor(s.habitatAge/110)))||!wildlifeRoom(s))continue;
  const b=nearest(a,same,e=>e.sex==='M'&&e.age>=maturityAge(e.type)&&e.energy>64&&(e.hydration??100)>=40&&e.wildCooldown<=0&&e.age<elderAge(e));if(!b||distance(a,b)>(prey(a)?650:950))continue;
  const child=makeEntity(s,a.type,a.x,a.y);Object.assign(child,offspringGenes(s,a,b,'sexual',false));child.diet=Math.random()<.5?dietOf(a):dietOf(b);child.age=0;child.origin='born';child.parents=[a.id,b.id];child.generation=Math.max(a.generation,b.generation)+1;child.hp=statsFor(s,child).maxHp;child.growthHpMax=child.hp;child.energy=statsFor(s,child).maxEnergy*.77;child.wildCooldown=45;
  // A short inherited lifetime variation can itself be selected over generations.
  child.lifespan=Math.round(clamp((a.lifespan+b.lifespan)/2*(.97+Math.random()*.06),baseLifespan(child.type)*.7,baseLifespan(child.type)*1.4));
  if(hatches(child))placeEgg(s,child,true);
  const history=lifeHistory(a.type);a.wildPregnancy={child,fatherId:b.id,remaining:history.gestation};a.energy-=18;b.energy-=12;a.wildCooldown=history.gestation+history.recovery;b.wildCooldown=history.gestation+history.recovery-10;a.action='expecting';conceived++;if(conceived>=2)break;
 }
 if(conceived&&s.time-(s.lastWildEvent||-99)>55){event(s,'Wild parents are developing offspring. Their inherited variation is tested by food, climate, predators, and age.');s.lastWildEvent=s.time;}
}

function resourceRoom(s,type){
 const live=s.entities.filter(e=>e.hp>0),water=s.world.ponds.reduce((a,p)=>a+(p.water??160),0);if(water<Math.max(1,live.length*.3))return false;
 const species={type},menu=ANIMALS[type]?.menu||[],meals=live.filter(e=>menu.includes(e.type)||(predator(species)&&e.type==='nimble')).length,hasMeat=meals>=2;
 if(dietOf(species)==='carnivore')return hasMeat;
 const waterDiet=aquatic(species),food=waterDiet?s.world.ponds.reduce((a,p)=>a+(p.aquaticFood??18),0):s.world.bushes.reduce((a,b)=>a+(plantAllowed(species,b)?b.food:0),0),consumers=live.filter(e=>waterDiet?aquatic(e)&&eatsPlants(e):eatsPlants(e)&&!aquatic(e)).length;
 return food>=Math.max(2,consumers*.45)||(dietOf(species)==='omnivore'&&hasMeat);
}
function populationSchedule(s){
 const group=livingNimbles(s),wild=s.entities.filter(e=>e.type!=='nimble'&&e.hp>0),preys=wild.filter(prey),predators=wild.filter(predator),room=wildlifeRoom(s);
 if(s.time>=s.wildlife.nextPreyAt){s.wildlife.nextPreyAt=s.time+25;const target=Math.min(24,4+Math.floor(s.habitatAge/35)+Math.floor(group.length/3));if(room&&preys.length<target){const type=s.habitat.prey[Math.floor(s.habitatAge/25)%s.habitat.prey.length];if(resourceRoom(s,type)){makeImmigrant(s,type);s.stats.immigrations++;}}}
 if(s.time>=s.wildlife.nextPredatorAt){s.wildlife.nextPredatorAt=s.time+difficulty(s).threatInterval;const target=Math.min(10,2+Math.floor(Math.max(0,s.habitatAge-difficulty(s).grace)/110),2+Math.floor(group.length/3));if(s.habitatAge>=difficulty(s).grace&&room&&predators.length<target){const unmatched=s.habitat.predators.find(type=>wild.filter(e=>e.type===type).length===1),index=s.stats.immigrations%s.habitat.predators.length,type=unmatched||s.habitat.predators[index];if(resourceRoom(s,type)){makeImmigrant(s,type);s.stats.immigrations++;event(s,`A ${ANIMALS[type].name.toLowerCase()} immigrant entered the habitat. This is immigration, not an evolved replacement.`);}}}
 for(const type of [...s.habitat.prey,...s.habitat.predators]){const count=wild.filter(e=>e.type===type).length;if(count>0){delete s.wildlife.immigrationAt[type];continue;}if(!s.wildlife.immigrationAt[type])s.wildlife.immigrationAt[type]=s.time+70;if(s.time>=s.wildlife.immigrationAt[type]&&room&&resourceRoom(s,type)&&((ANIMALS[type].role==='prey'&&preys.length<20)||(ANIMALS[type].role==='predator'&&s.habitatAge>=180&&predators.length<Math.min(3,1+Math.floor(group.length/6))))){makeImmigrant(s,type);s.stats.immigrations++;s.wildlife.immigrationAt[type]=s.time+90;event(s,`A ${ANIMALS[type].name.toLowerCase()} immigrant arrived from outside. Its alleles are not inherited from the lost animal.`);}}
}
const decayTimers=[
 'attack','flash','cooldown','defendCooldown','dashCooldown','hitCooldown',
 'dashTime','huntCooldown','feedCooldown','rejectionCooldown','wildCooldown',
 'eatTime','defendTime','drinkTime','drinkCooldown','leapTime','burrowTime',
 'alarmTime','poisonTime','leapCooldown','burrowCooldown','alarmCooldown',
 'flashTime','flashCooldown','pollinateCooldown','hideTime','chameleonTime','chameleonCooldown'
];
export function step(s,dt,input={}){
 if(!s||!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.1);s.time+=dt;s.habitatAge+=dt;s.stats.elapsed+=dt;
 const evo=s.evolution;if(!evo.choicesPending&&s.time+1e-7>=evo.nextAt){const award=evo.round===0?1:2;evo.points+=award;evo.totalPoints+=award;evo.choicesPending=true;evo.round++;evo.nextAt=s.time+45;event(s,'Mutation opportunity: choose an adaptation for future offspring, or bank the points.');}
 s.season.age+=dt;while(s.season.age+1e-7>=SEASON_LENGTH){s.season.age=Math.max(0,s.season.age-SEASON_LENGTH);s.season.index=(s.season.index+1)%4;s.season.name=SEASONS[s.season.index].name;if(s.season.index===0)s.season.cycle++;event(s,`${s.season.name} begins: temperature, berry growth, and fertile windows change.`);}
 s.weather.age+=dt;s.weather.remaining=Math.max(0,s.weather.remaining-dt);if(severe(s.weather.type))s.stats.weatherTime+=dt;if(s.weather.remaining<=0){const cycle=(s.weather.cycle||0)+1;let type=s.habitat.weather[cycle%s.habitat.weather.length];if(s.season.index===3&&cycle%2===0)type='snow';if(s.season.index===1&&s.habitat.temp>22&&cycle%2===0)type='heat';setWeather(s,type);s.weather.cycle=cycle;}
 updatePollinators(s,dt);const seasonGrowth=difficulty(s).regrowth*SEASONS[s.season.index].food*(s.weather.type==='rain'?1.5:s.weather.type==='heat'?.45:1);for(const b of s.world.bushes){const spec=plantSpec(b);b.pollination=Math.max(0,(b.pollination||0)-dt/50);const plantGrowth=dt*spec.regrowth*seasonGrowth*(1+(b.pollination||0)*.65);
  b.soilPrey??=initialSoilPrey(b);
  const newSoilPrey=Math.min(soilCapacity(b)-b.soilPrey,plantGrowth*.55*b.food/spec.capacity);
  b.soilPrey+=newSoilPrey;
  b.food=Math.min(spec.capacity,b.food+plantGrowth-newSoilPrey);
 }
 for(const pond of s.world.ponds){const refill=s.weather.type==='rain'?1.1:s.weather.type==='storm'?1.5:.1,evaporation=s.weather.type==='heat'?.2:Math.max(0,getTemperature(s)-28)*.009;pond.waterCapacity??=160;pond.foodCapacity??=18;pond.water=clamp((pond.water??pond.waterCapacity)+dt*(refill-evaporation),0,pond.waterCapacity);pond.aquaticFood=clamp((pond.aquaticFood??pond.foodCapacity)+dt*.025*SEASONS[s.season.index].food*(pond.water/pond.waterCapacity),0,pond.foodCapacity);}

 runtimeFor(s).effects.update(s.effects,dt);
 for(const e of s.entities){
  if(e.hp<=0)continue;
  e.age+=dt;
  for(const key of decayTimers){
   const remaining=e[key];
   if(remaining!==0)e[key]=Math.max(0,(remaining||0)-dt);
  }
 }
 const runtime=beginRuntimeStep(s);
 runtime.hunters??=new SpatialIndex(s.world.w,s.world.h);
 runtime.hunters.rebuild(s.entities,potentialHunter);
 activeState=s;const group=runtime.nimbles,predators=runtime.predators,preys=runtime.preys;
 for(const e of s.entities){if(e.hp<=0)continue;if(e.type==='nimble')group.push(e);else if(predator(e))predators.push(e);else if(prey(e))preys.push(e);}
 for(const e of s.entities){if(e.hp<=0)continue;if(e.type==='nimble')nimbleStep(s,e,dt,input,group,predators,preys);else animalStep(s,e,dt,group,predators,preys);runtime.entities.update(e);runtime.hunters.update(e);}
 updateExpedition(s,dt);
 if(s.missions?.route&&s.expedition.timer===0)updateMissions(s);
 courtships(s,dt);wildlifePregnancies(s,dt);
 let write=0;for(let read=0;read<s.entities.length;read++){const e=s.entities[read];if(e.hp>0||s.time-(e.deathAt??s.time)<5)s.entities[write++]=e;}s.entities.length=write;
 if(s.time>=(runtime.nextPopulationAt||0)){runtime.nextPopulationAt=s.time+.25;populationSchedule(s);}if(s.time>=s.wildlife.nextReproduceAt){s.wildlife.nextReproduceAt=s.time+8;wildlifeReproduction(s);}
 if(s.legacy){const n=livingNimbles(s).length;if(n<=MAX_NIMBLES&&s.entities.length<=MAX_ENTITIES)delete s.legacy;}activeState=null;
}

// Rebuild only supported data. Legacy saves retain their colony and gain v2 systems.
// The earlier game matured every species at 18 habitat seconds. Match both the
// named stage and (where applicable) metamorphosis when importing that clock.
const OLD_SHORT_LIFESPANS={beetle:240,grasshopper:210,butterfly:180,bee:205};
const OLD_STAGE_POINTS=[[0,0],[.15,.4],[.55,2/3],[1,1]];
const OLD_INSECT_POINTS=[[0,0],[.15,.4],[.49,.49],[.55,2/3],[.72,.72],[1,1]];
const OLD_AMPHIBIAN_POINTS=[[0,0],[.15,.4],[.55,2/3],[.62,.72],[1,1]];
function migrateLifeClock(e,raw,state){
 const maturity=maturityAge(e.type),oldBase=OLD_SHORT_LIFESPANS[e.type]||baseLifespan(e.type);
 const oldSpan=raw.lifespan??Math.max(oldBase,e.age+180,e.age/.7);
 const oldFraction=clamp(e.age/18,0,1),oldScale=.38+.62*oldFraction*oldFraction*(3-2*oldFraction);
 const oldBody=oldScale**1.2,size=geneLevel(e,'size'),armor=geneLevel(e,'armor');
 const oldMaxHp=Math.max(2,Math.round((ANIMALS[e.type]?.hp||100)*(1+size*.26+armor*.12)*(.3+.7*oldBody)));
 const oldMaxEnergy=(100+geneLevel(e,'fat')*23+size*12)*(.35+.65*oldBody);
 // Lifetimes of the shortest-lived species grew along with their childhood.
 e.lifespan=Math.max((maturity+1)/.88,oldSpan*baseLifespan(e.type)/oldBase);
 if(e.age<18){
  const amphibian=e.type==='frog'||e.type==='glowtoad';
  const points=amphibian?OLD_AMPHIBIAN_POINTS:OLD_SHORT_LIFESPANS[e.type]?OLD_INSECT_POINTS:OLD_STAGE_POINTS;
  for(let i=1;i<points.length;i++){
   const [start,newStart]=points[i-1],[end,newEnd]=points[i];
   if(oldFraction<end){e.age=maturity*(newStart+(newEnd-newStart)*(oldFraction-start)/(end-start));break;}
  }
 }else if(e.age>=oldSpan*.88){
  e.age=e.age/oldSpan*e.lifespan;
 }else if(raw.lifespan!==undefined||e.age<maturity){
  const progress=(e.age-18)/(oldSpan*.88-18);
  e.age=maturity+progress*(elderAge(e)-maturity);
 }
 const st=statsFor(state,e);
 const hpLimit=Number.isFinite(raw.growthHpMax)&&raw.growthHpMax>0?raw.growthHpMax:oldMaxHp;
 e.hp=clamp(e.hp/hpLimit,0,1)*st.maxHp;
 e.energy=clamp(e.energy/oldMaxEnergy,0,1)*st.maxEnergy;
}
export function validateState(obj){
 const fail=()=>{throw new Error('This is not a valid Nimbles Updated save file.');};if(!obj||typeof obj!=='object'||![1,2].includes(obj.version))fail();const legacy=obj.version===1;
 if(obj.lifeClockVersion!==undefined&&obj.lifeClockVersion!==LIFE_CLOCK_VERSION)fail();
 const num=(v,min,max,fallback)=>{if(v===undefined&&fallback!==undefined)return fallback;if(typeof v!=='number'||!Number.isFinite(v)||v<min||v>max)fail();return v;};const integer=(v,min,max,fallback)=>{const n=num(v,min,max,fallback);if(!Number.isInteger(n))fail();return n;};const text=(v,max,fallback='')=>typeof v==='string'?v.slice(0,max):fallback;
 const level=integer(obj.level,0,HABITATS.length-1),time=num(obj.time,0,1e9),w=obj.world;if(!w||!Array.isArray(obj.entities)||obj.entities.length>150)fail();
 const worldWidth=num(w.w,1600,8000),worldHeight=num(w.h,1200,6000);
 const point=(p)=>{if(!p||typeof p!=='object')fail();return{x:num(p.x,0,worldWidth),y:num(p.y,0,worldHeight)};};const array=(v,max,fn)=>{if(!Array.isArray(v)||v.length>max)fail();return v.map(fn);};
 const genes=(g,old=false)=>{if(!g||typeof g!=='object')fail();return Object.fromEntries(TRAITS.map(t=>{const p=g[t.key]===undefined&&(old&&t.key==='size'||t.key==='camo'||t.optional===true||t.introduced===true)?[0,0]:g[t.key];if(!Array.isArray(p)||p.length!==2||p.some(x=>x!==0&&x!==1))fail();return[t.key,[...p]];}));};
 const startSite=START_SITES.find(site=>site.id===w.startSite)?.id||'center';
 const world={w:worldWidth,h:worldHeight,startSite,seed:integer(w.seed,0,0xffffffff),ponds:array(w.ponds,16,p=>({...point(p),rx:num(p.rx,10,700),ry:num(p.ry,10,500),waterCapacity:num(p.waterCapacity,1,1000,160),water:num(p.water,0,p.waterCapacity??160,p.waterCapacity??160),foodCapacity:num(p.foodCapacity,1,100,18),aquaticFood:num(p.aquaticFood,0,p.foodCapacity??18,p.foodCapacity??18)})),shelters:array(w.shelters,30,p=>({...point(p),r:num(p.r,10,200)})),bushes:array(w.bushes,200,p=>{if(p.kind!==undefined&&!PLANTS[p.kind])fail();return{...point(p),kind:p.kind||'berry',food:num(p.food,0,12),soilPrey:num(p.soilPrey,0,soilCapacity(p),initialSoilPrey(p)),pollination:num(p.pollination,0,1,0)};}),trees:array(w.trees,300,p=>{if(p.kind!==undefined&&!TREE_TYPES[p.kind])fail();return{...point(p),kind:p.kind||'oak',r:num(p.r,5,120)};}),rocks:array(w.rocks,160,p=>({...point(p),r:num(p.r,5,120),...(p.kind==='crystal'?{kind:'crystal'}:{})}))};if(!world.ponds.length||!world.shelters.length||!world.bushes.length)fail();
 const ids=new Set(),unbornIds=new Set();let maxId=0;const readEntity=(e,nested=false)=>{if(!e||(!ANIMALS[e.type]&&e.type!=='nimble'))fail();const id=integer(e.id,1,1e9);if(nested){if(ids.has(id)||unbornIds.has(id))fail();unbornIds.add(id);}else{if(ids.has(id)||unbornIds.has(id))fail();ids.add(id);maxId=Math.max(maxId,id);}if(e.sex!=='F'&&e.sex!=='M')fail();if(e.diet!==undefined&&!['herbivore','carnivore','omnivore'].includes(e.diet))fail();const out={...point(e),id,type:e.type,diet:['herbivore','carnivore','omnivore'].includes(e.diet)?e.diet:ANIMALS[e.type]?.diet||'omnivore',sex:e.sex,poisonDamage:num(e.poisonDamage,0,5,0),genes:genes(e.genes,legacy),vx:num(e.vx,-1500,1500,0),vy:num(e.vy,-1500,1500,0),angle:num(e.angle,-1e8,1e8,0),hp:num(e.hp,0,400),energy:num(e.energy,0,200),hydration:num(e.hydration,0,100,100),lifespan:num(e.lifespan,20,2e9,Math.max(baseLifespan(e.type),e.age+180,e.age/.7)),heatStress:num(e.heatStress,0,500,0),coldStress:num(e.coldStress,0,500,0),causeOfDeath:text(e.causeOfDeath,80),age:num(e.age,0,1e9),generation:integer(e.generation,1,1e6,1),action:text(e.action,40,'roaming'),auto:e.auto!==false,spawnX:num(e.spawnX,0,worldWidth,e.x),spawnY:num(e.spawnY,0,worldHeight,e.y),target:e.target?point(e.target):null,wander:e.wander?point(e.wander):null,origin:['born','founder','immigrant','traveler','legacy'].includes(e.origin)?e.origin:legacy?'legacy':'founder',parents:array(e.parents||[],2,v=>integer(v,1,1e9)),birthMode:e.birthMode==='asexual'?'asexual':'sexual',conceived:e.conceived===true,bodyDNA:readBodyDNA(e.bodyDNA,fail),mutations:array(e.mutations||[],TRAITS.length*2+10,x=>text(x,55)),inheritedGenes:e.inheritedGenes?genes(e.inheritedGenes,legacy):genes(e.genes,legacy),pregnancy:null,wildPregnancy:null};
  if(e.type==='nimble'){
   out.hideTime=num(e.hideTime,0,8,0);
   out.chameleonTime=num(e.chameleonTime,0,8,0);
   out.chameleonCooldown=num(e.chameleonCooldown,0,40,0);
   if(out.chameleonTime>out.chameleonCooldown)fail();
   const pigments=e.pigments===undefined?[0,0]:e.pigments;
   if(!Array.isArray(pigments)||pigments.length!==2)fail();
   out.pigments=[integer(pigments[0],0,2),integer(pigments[1],0,2)];
  }
  for(const key of ['attack','flash','cooldown','defendCooldown','dashCooldown','hitCooldown','dashTime','huntCooldown','feedCooldown','aiTimer','phaseTime','wildCooldown','rejectionCooldown','courtTime','gestation','eatTime','defendTime','drinkTime','drinkCooldown','leapTime','burrowTime','alarmTime','poisonTime','leapCooldown','burrowCooldown','alarmCooldown','flashTime','flashCooldown','pollinateCooldown'])out[key]=num(e[key],0,1e5,0);out.fleeUntil=num(e.fleeUntil,0,1e9,0);out.targetId=e.targetId==null?null:integer(e.targetId,1,1e9);out.courtPartner=e.courtPartner==null?null:integer(e.courtPartner,1,1e9);out.deathAt=e.deathAt==null?(out.hp<=0?time:null):num(e.deathAt,0,time);
  if(e.pregnancy&&!nested){const p=e.pregnancy;if(!['sexual','asexual'].includes(p.mode))fail();const child=readEntity(p.child,true);if(child.type!=='nimble')fail();maxId=Math.max(maxId,child.id);out.pregnancy={child,fatherId:p.fatherId==null?null:integer(p.fatherId,1,1e9),remaining:num(p.remaining,0,20),mode:p.mode};out.gestation=out.pregnancy.remaining;}if(e.wildPregnancy&&!nested){const p=e.wildPregnancy,child=readEntity(p.child,true);if(child.type!==e.type||e.type==='nimble')fail();maxId=Math.max(maxId,child.id);out.wildPregnancy={child,fatherId:p.fatherId==null?null:integer(p.fatherId,1,1e9),remaining:num(p.remaining,0,60)};}return out;};
 const entities=obj.entities.map(e=>readEntity(e)),nimbleCount=entities.filter(e=>e.type==='nimble'&&e.hp>0).length;if(nimbleCount>48)fail();
 if(!obj.weather||!WEATHER.has(obj.weather.type)||!obj.stats)fail();const stats={};for(const k of ['births','kills','forage','defends','elapsed','weatherTime','deaths','courtships','rejections','wildBirths','immigrations','meals','drinks','starvation','dehydration','attacks','oldAge','cold','overheating','poison','pollinations'])stats[k]=num(obj.stats[k],0,1e9,0);stats.generation=integer(obj.stats.generation,1,1e6,1);stats.wildGeneration=integer(obj.stats.wildGeneration,1,1e6,1);
 let evolution;if(legacy)evolution={points:1,totalPoints:1,choicesPending:false,nextAt:time+20,round:0,levels:{},history:[]};else{const e=obj.evolution;if(!e||!e.levels)fail();const levels={};for(const m of MUTATIONS){const lv=integer(e.levels[m.id],0,m.maxLevel,0);if(lv)levels[m.id]=lv;}evolution={points:integer(e.points,0,10000),totalPoints:integer(e.totalPoints,0,100000),choicesPending:e.choicesPending===true,nextAt:num(e.nextAt,0,1e9),round:integer(e.round,0,100000),levels,history:array(e.history||[],36,h=>{if(!MUTATIONS.some(m=>m.id===h.id))fail();return{id:h.id,level:integer(h.level,1,2),cost:integer(h.cost,0,20),time:num(h.time,0,1e9)};})};}
 if(!legacy&&obj.evolution.bodyChanges!==undefined){
  evolution.bodyChanges=array(obj.evolution.bodyChanges,36,(entry,i)=>{
   if(!entry||!bodyChoiceValid(entry.key,entry.value)||typeof entry.pending!=='boolean'||(entry.pending&&i!==obj.evolution.bodyChanges.length-1))fail();
   return {key:entry.key,value:entry.value,time:num(entry.time,0,time),pending:entry.pending};
  });
 }
 if(evolution.levels.chameleon&&evolution.levels.camo!==2)fail();
 if(!evolution.levels.chameleon&&entities.some(e=>e.chameleonTime>0||e.chameleonCooldown>0))fail();
 if(!legacy){const e=obj.evolution;evolution.targets={};if(e.targets!==undefined){if(!e.targets||typeof e.targets!=='object'||Array.isArray(e.targets))fail();for(const t of TRAITS)if(e.targets[t.key]!==undefined)evolution.targets[t.key]=integer(e.targets[t.key],0,evolution.levels[t.key]||0);}evolution.retunes=array(e.retunes||[],36,r=>{if(!TRAITS.some(t=>t.key===r.id))fail();return{id:r.id,target:integer(r.target,0,2),cost:integer(r.cost,1,1),time:num(r.time,0,1e9)};});}
 let season;if(legacy)season={index:0,name:'Spring',age:0,cycle:0};else{const p=obj.season;if(!p)fail();const index=integer(p.index,0,3);season={index,name:SEASONS[index].name,age:num(p.age,0,SEASON_LENGTH),cycle:integer(p.cycle,0,1e8)};}
 const readTimes=(o,maxValue)=>{if(!o||typeof o!=='object'||Array.isArray(o))fail();const result={};for(const key of Object.keys(ANIMALS))if(o[key]!==undefined)result[key]=num(o[key],0,maxValue);return result;};
 const wildlife=legacy?{nextPreyAt:time+25,nextPredatorAt:time+90,nextReproduceAt:time+15,immigrationAt:{},arrivals:{}}:(()=>{const p=obj.wildlife;if(!p)fail();return{nextPreyAt:num(p.nextPreyAt,0,1e9),nextPredatorAt:num(p.nextPredatorAt,0,1e9),nextReproduceAt:num(p.nextReproduceAt,0,1e9),immigrationAt:readTimes(p.immigrationAt||{},1e9),arrivals:readTimes(p.arrivals||{},1e8)};})();
 const s={version:2,lifeClockVersion:LIFE_CLOCK_VERSION,breedingQueue:[],nextBreedingRequestId:integer(obj.nextBreedingRequestId,1,1e9,1),pollinationTimer:num(obj.pollinationTimer,0,.25,0),difficulty:['gentle','balanced','harsh'].includes(obj.difficulty)?obj.difficulty:'balanced',time,habitatAge:num(obj.habitatAge,0,1e9,legacy?0:time),level,unlocked:integer(obj.unlocked,level,HABITATS.length-1,level),habitat:HABITATS[level],world,entities,evolution,season,wildlife,stats,effects:array(obj.effects||[],80,e=>({x:num(e.x,0,worldWidth),y:num(e.y,-200,worldHeight),text:text(e.text,90),color:/^#[0-9a-f]{3,8}$/i.test(e.color)?e.color:'#fff2bd',life:num(e.life,0,10)})).slice(-40),events:array(obj.events||[],8,e=>({text:text(e.text,220),time:num(e.time,0,1e9)})),beacon:obj.beacon?point(obj.beacon):null,nextId:integer(obj.nextId,maxId+1,1e9),completed:obj.completed===true,autoBreed:legacy?true:obj.autoBreed!==false,mode:obj.mode==='asexual'?'asexual':'sexual',mutation:obj.mutation!==false,weather:{type:obj.weather.type,intensity:num(obj.weather.intensity,0,1),remaining:num(obj.weather.remaining,0,180),age:num(obj.weather.age,0,1e9),cycle:integer(obj.weather.cycle,0,1e8,0)}};
 if(legacy){if(obj.mode==='asexual')s.evolution.levels.asexual=1;s.legacy={nimbleCap:Math.max(MAX_NIMBLES,nimbleCount),entityCap:Math.max(MAX_ENTITIES,entities.length)};event(s,'Version 1 progress imported. The original colony is preserved; new mutation, season, and mating systems are active.');}
 else if(obj.legacy){s.legacy={nimbleCap:integer(obj.legacy.nimbleCap,24,48),entityCap:integer(obj.legacy.entityCap,64,150)};}else if(nimbleCount>MAX_NIMBLES||entities.filter(e=>e.hp>0).length>MAX_ENTITIES)fail();
 const usedParents=new Set(),usedRequests=new Set();s.breedingQueue=array(obj.breedingQueue||[],64,q=>{const id=integer(q.id,1,1e9),parentAId=integer(q.parentAId,1,1e9),parentBId=q.parentBId==null?null:integer(q.parentBId,1,1e9),mode=q.mode;if(!['sexual','asexual'].includes(mode)||usedRequests.has(id)||usedParents.has(parentAId)||(parentBId!==null&&usedParents.has(parentBId))||(mode==='sexual'&&(parentBId===null||parentAId===parentBId))||(mode==='asexual'&&parentBId!==null))fail();usedRequests.add(id);usedParents.add(parentAId);if(parentBId!==null)usedParents.add(parentBId);return{id,mode,parentAId,parentBId,createdAt:num(q.createdAt,0,time)};}).filter(q=>{const a=entities.find(e=>e.id===q.parentAId&&e.type==='nimble'&&e.hp>0),b=q.parentBId==null?null:entities.find(e=>e.id===q.parentBId&&e.type==='nimble'&&e.hp>0);return a&&(q.mode==='asexual'||b&&a.sex!==b.sex);});s.nextBreedingRequestId=Math.max(s.nextBreedingRequestId,...s.breedingQueue.map(q=>q.id+1));
 const restoreClock=(entity,raw)=>{
  if(obj.lifeClockVersion===undefined)migrateLifeClock(entity,raw,s);
  entity.growthHpMax=statsFor(s,entity).maxHp;
  if(entity.pregnancy)restoreClock(entity.pregnancy.child,raw.pregnancy.child);
  if(entity.wildPregnancy)restoreClock(entity.wildPregnancy.child,raw.wildPregnancy.child);
 };
 entities.forEach((entity,i)=>restoreClock(entity,obj.entities[i]));
 s.exploration=validateExploration(obj.exploration,world,{x:entities.find(e=>e.type==='nimble'&&e.hp>0)?.x??world.w/2,y:entities.find(e=>e.type==='nimble'&&e.hp>0)?.y??world.h/2});s.expedition=validateExpedition(obj.expedition,s);revealExploration(s,.25);
 // Restore only valid, bounded commands. Labels are regenerated from the
 // actual resource and species, never copied from an untrusted progress link.
 for(let i=0;i<entities.length;i++){
  const e=entities[i],o=obj.entities[i].order;
  if(o==null||e.hp<=0||e.type!=='nimble'||!e.auto||e.target)continue;
  if(typeof o.kind!=='string'||!Object.hasOwn(commandSources,o.kind)||!commandSources[o.kind].includes(o.source))fail();
  const key=integer(o.key,0,1e9),remaining=num(o.remaining,0,95);
  const item=orderSource(s,o.source,key);
  if(!remaining||!item&&o.source!=='search')continue;
  if(o.kind==='hunt'&&!eatsMeat(e)||o.source==='soil'&&!eatsMeat(e)||o.source==='plant'&&!plantAllowed(e,item))continue;
  e.order={kind:o.kind,source:o.source,key,label:commandLabel(o.kind,o.source,item),remaining};
  if(o.kind==='hunt'&&o.source==='quarry'&&o.specific===true)e.order.specific=true;
  if(o.source==='refuge'&&o.rest!==undefined)e.order.rest=num(o.rest,0,5);
 }
 s.missions=restoreMissions(obj.missions,s);
 for(const k of ['lastRepelEvent','lastWildEvent'])if(obj[k]!==undefined)s[k]=num(obj[k],-100,1e9);return s;
}
