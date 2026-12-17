import {morphology,bodyChoiceValid,bodyChoiceName,changedDNA} from './morphology.js?v=20261217anatomy';
import {TRAITS,ANIMALS,SEASONS,geneLevel,clamp} from './data.js?v=20261213orders';

const DETAILS={
 spines:['Defensive spines','Future offspring grow visible quills that reduce damage and prick attackers at close range.','Quills add food upkeep and weight, reducing speed.','✹'],
 venom:['Venom bite','Successful bites can poison a target briefly, shown by green droplets and a fading toxin effect.','Venom glands use extra food; poison takes time and does not stop a chase immediately.','♧'],
 sail:['Cooling sail','A ridge of skin along the back helps a Nimble release heat.','The sail also loses heat in cold weather and increases water needs.','◭'],
 coat:['Coat shade','Changing the shade alleles alters coat color within the inherited pigment family. A matching coat shortens detection distance.','A coat that blends with grass can stand out in water or on snow. Camouflage markings can help it blend in.','◒'],
 display:['Courtship ornament','Both parents pass on ornament alleles. As males mature, brighter ornaments increase their chance of an accepted courtship.','A more visible ornament also makes it easier for hunters to spot the male.','✺'],
 camo:['Camouflage','Matching coat colors and markings help offspring avoid detection by predators and prey. Research level 2 to pursue Chameleon.','Camouflage uses food energy and works best when still. Eating or fighting exposes the animal.','◌'],
 fur:['Insulating fur','An offspring grows a thicker visible coat and loses less heat in cold weather.','Thick fur traps heat and costs energy to maintain.','❋'],
 legs:['Long legs','Longer limbs increase running speed.','Faster legs use more energy while moving.','↟'],
 horns:['Horns','Ivory horns improve defensive charges and knockback.','Horns add weight and increase daily food needs.','♈'],
 claws:['Claws','Visible claws unlock effective hunting and stronger defensive strikes.','Claws require more food; hunting exposes an animal to danger.','⋔'],
 armor:['Back armor','Protective plates reduce damage from attacks.','Armor is heavy: slower movement and greater food use.','⬡'],
 webbing:['Webbed feet','Broad feet reduce the swimming slowdown.','Broad feet add a small energy cost on land.','≋'],
 ears:['Large ears','Large ears detect predators earlier and help release body heat.','Large ears lose more heat in winter.','⋎'],
 tail:['Balancing tail','A longer tail improves turning and evasion.','A longer tail adds a small upkeep cost.','∿'],
 fat:['Energy reserves','Stored reserves increase the energy an offspring can carry.','Additional mass slows acceleration and retains heat.','◕'],
 size:['Larger body','An offspring grows a larger body with more health and energy.','A larger body eats more and accelerates more slowly.','◉']
};
export const MUTATIONS=[
 ...TRAITS.map(t=>{const d=DETAILS[t.key];return{id:t.key,key:t.key,name:d[0],description:d[1],tradeoff:d[2],icon:d[3],maxLevel:2,cost:2,kind:'trait'};}),
 {id:'leap',key:'leap',name:'Spring leap',description:'Leap away from danger with a visible arc and a short burst of speed, including over shallow water.',tradeoff:'Leaping spends food energy and water, then needs a recovery cooldown.',icon:'↗',maxLevel:2,cost:3,kind:'ability'},
 {id:'burrow',key:'burrow',name:'Emergency burrow',description:'Dig into dry ground to hide briefly and absorb less damage. A visible soil mound marks the hiding place.',tradeoff:'Digging costs food, prevents feeding while hidden, and cannot be used in water.',icon:'⌄',maxLevel:2,cost:3,kind:'ability'},
 {id:'alarm',key:'alarm',name:'Alarm call',description:'Send a visible sound pulse that briefly startles nearby hunters and helps the colony escape.',tradeoff:'Calling uses food energy and has a cooldown; it reveals a concealed caller.',icon:'◔',maxLevel:2,cost:3,kind:'ability'},
 {id:'chameleon',key:'chameleon',name:'Chameleon',description:'Once Camouflage reaches level 2, unlock a temporary color change. Choose Hide to match nearby colors for 8 seconds. Nimbles can also use it automatically when a predator threatens.',tradeoff:'Each use costs 6 energy. The ability needs 40 seconds to recharge, and nearby predators can still spot the Nimble.',icon:'◐',maxLevel:1,cost:4,kind:'ability',requires:{camo:2}},
 {id:'asexual',key:'asexual',name:'Asexual budding',description:'Unlock one-parent budding. A clone copies its parent’s alleles and sex, except mutation.',tradeoff:'Budding costs one parent more energy and produces little new genetic variation.',icon:'◎',maxLevel:1,cost:3,kind:'ability'},
 {id:'fertility',key:'fertility',name:'Faster recovery',description:'Shorten the time between reproductive attempts for the lineage.',tradeoff:'Pregnancy and budding require more energy, so food becomes more important.',icon:'♥',maxLevel:2,cost:3,kind:'ability'},
 {id:'longevity',key:'longevity',name:'Longer lifespan',description:'Future Nimbles have a longer natural lifespan, giving more time to reproduce and explore.',tradeoff:'Longer-lived bodies require more daily food; new offspring gain the lifespan benefit.',icon:'⌛',maxLevel:2,cost:4,kind:'ability'},
 {id:'coldTolerance',key:'coldTolerance',name:'Cold resilience',description:'Improve the lineage’s tolerance of freezing temperatures alongside inherited fur and body reserves.',tradeoff:'Cold resilience adds food upkeep and slightly increases heat retention.',icon:'❄',maxLevel:2,cost:3,kind:'ability'},
 {id:'heatTolerance',key:'heatTolerance',name:'Heat resilience',description:'Improve heat tolerance and reduce direct overheating damage alongside large ears and sparse fur.',tradeoff:'Cooling adaptations use more water and food; they do not replace drinking.',icon:'☀',maxLevel:2,cost:3,kind:'ability'},
 {id:'seasonalBreeding',key:'seasonalBreeding',name:'Extended breeding season',description:'Widen the female fertile window, especially during winter.',tradeoff:'Breeding in a scarce season adds an energy cost.',icon:'☼',maxLevel:1,cost:3,kind:'ability'}
];
const mutationById=new Map(MUTATIONS.map(m=>[m.id,m]));
export const getMutationLevel=(state,id)=>clamp(Math.floor(state?.evolution?.levels?.[id]||0),0,mutationById.get(id)?.maxLevel||0);
export const mutationCost=(state,id)=>{const m=mutationById.get(id);return m?m.cost+getMutationLevel(state,id):Infinity;};
// The unlock follows research progress, independent of any individual's
// inherited markings and of retuned targets for future offspring.
export function missingResearch(state,mutation){
 if(!mutation?.requires)return null;
 for(const [id,level] of Object.entries(mutation.requires)){
  if(getMutationLevel(state,id)<level)return {id,name:mutationById.get(id).name,level};
 }
 return null;
}
export function mutationChoices(state){
 if(!state?.evolution?.choicesPending)return[];
 const affinity=state.habitat?.temp<10?['fur','fat','size']:state.habitat?.temp>29?['ears','legs','coat']:[1,5].includes(state.level)?['webbing','claws','tail']:['horns','claws','legs'];
 const round=state.evolution.round||0,offset=(round*3+(state.world?.seed||0)%5)%MUTATIONS.length;
 const pool=MUTATIONS.filter(m=>getMutationLevel(state,m.id)<m.maxLevel&&!missingResearch(state,m)
   &&(!m.requires||mutationCost(state,m.id)<=state.evolution.points));
 pool.sort((a,b)=>{const score=m=>(m.requires?4:0)+(affinity.includes(m.id)?3:0)+(mutationCost(state,m.id)<=state.evolution.points?2:0)+((MUTATIONS.indexOf(m)-offset+MUTATIONS.length)%MUTATIONS.length)/MUTATIONS.length;return score(b)-score(a);});
 return pool.slice(0,3);
}
export function chooseMutation(state,id){
 const e=state?.evolution,m=mutationById.get(id);if(!e||!m)return{ok:false,reason:'Unknown mutation.'};
 if(!e.choicesPending)return{ok:false,reason:'Wait for the next mutation opportunity.'};
 if(getMutationLevel(state,m.id)>=m.maxLevel)return{ok:false,reason:'This mutation is already at its maximum level.'};
 const missing=missingResearch(state,m);
 if(missing)return{ok:false,reason:`Research ${missing.name} to level ${missing.level} first.`};
 const cost=mutationCost(state,id);if(e.points<cost)return{ok:false,reason:`Save ${cost} mutation points to choose this adaptation.`};
 e.points-=cost;e.levels[id]=getMutationLevel(state,id)+1;if(m.kind==='trait'&&e.targets?.[id]!==undefined)e.targets[id]=e.levels[id];e.choicesPending=false;e.history.push({id,level:e.levels[id],cost,time:state.time});e.history=e.history.slice(-36);
 const text=m.kind==='trait'?`${m.name} selected: directed mutation will appear in new offspring; adult DNA stays unchanged.`:`${m.name} unlocked for this fictional lineage.`;
 state.events.unshift({text,time:state.time});state.events=state.events.slice(0,8);return{ok:true,reason:text};
}
export function setTraitTarget(state,id,target){
 const e=state?.evolution,m=mutationById.get(id),level=getMutationLevel(state,id);
 if(!e||!m||m.kind!=='trait'||level<=0)return{ok:false,reason:'Research this trait before retuning it.'};
 if(!e.choicesPending)return{ok:false,reason:'Retune at the next mutation opportunity.'};
 if(!Number.isInteger(target)||target<0||target>level)return{ok:false,reason:'Choose a target between zero and the researched trait level.'};
 if(e.points<1)return{ok:false,reason:'Retuning costs one mutation point.'};
 const current=e.targets?.[id]??level;if(target===current)return{ok:false,reason:'This is already the target for future offspring.'};
 e.points--;e.targets??={};e.targets[id]=target;e.choicesPending=false;e.retunes??=[];e.retunes.push({id,target,cost:1,time:state.time});e.retunes=e.retunes.slice(-36);
 const text=`${m.name} retuned to level ${target} for future offspring. Existing animals keep their inherited DNA.`;
 state.events.unshift({text,time:state.time});state.events=state.events.slice(0,8);return{ok:true,reason:text};
}
export function pendingBodyChange(state){
 const change=state.evolution.bodyChanges?.at(-1);
 return change?.pending?change:null;
}
export function chooseBodyMutation(state,key,value){
 const ev=state.evolution;
 if(!ev.choicesPending)return {ok:false,reason:'Wait for the next mutation opportunity.'};
 if(!bodyChoiceValid(key,value))return {ok:false,reason:'Choose a body change.'};
 if(ev.points<1)return {ok:false,reason:'Save one mutation point for this change.'};
 if(pendingBodyChange(state))return {ok:false,reason:'One change is already waiting for a new offspring.'};
 const change={key,value,time:state.time,pending:true};
 ev.bodyChanges??=[];
 ev.bodyChanges.push(change);
 if(ev.bodyChanges.length>36)ev.bodyChanges.shift();
 ev.points--;ev.choicesPending=false;
 const text=bodyChoiceName(change)+' queued for the next Nimble conception.';
 state.events.unshift({text,time:state.time});state.events.length=Math.min(8,state.events.length);
 return {ok:true,reason:text};
}
export function applyPendingBody(state,child){
 const change=pendingBodyChange(state);
 if(!change)return;
 const dna=changedDNA(child.bodyDNA,change);
 if(morphology({bodyDNA:dna})[change.key]===morphology(child)[change.key]){
  state.evolution.points=Math.min(10000,state.evolution.points+1);
  state.evolution.bodyChanges.pop();
  state.events.unshift({text:'The offspring already inherited that trait. One mutation point returned.',time:state.time});
  state.events.length=Math.min(8,state.events.length);
  return;
 }
 change.pending=false;
 child.bodyDNA=dna;
 child.mutations.push('Directed: '+bodyChoiceName(change));
}
export function bankMutation(state){if(!state?.evolution?.choicesPending)return false;state.evolution.choicesPending=false;return true;}
// Durations use active, normal-speed habitat seconds. Wildlife uses its species
// timetable; the fictional Nimble's five-minute childhood includes two minutes as a baby.
const NIMBLE_MATURITY = 300;
const BABY_END = .4;
const JUVENILE_END = 2 / 3;
export const METAMORPHOSIS_FRACTION = .72;
const STAGE_NAMES = {newborn:'Baby', juvenile:'Juvenile', adolescent:'Adolescent', adult:'Adult', elder:'Elder'};
export const lifeStageLabel = stage => STAGE_NAMES[stage];
export const maturityAge = type => ANIMALS[type]?.maturity ?? NIMBLE_MATURITY;
export const elderAge = entity => entity?.lifespan > 0 ? entity.lifespan * .88 : Infinity;
const ageOf = entity => Math.max(0, Number(entity?.age) || 0);
const smoothGrowth = fraction => fraction * fraction * (3 - 2 * fraction);

function stageAt(age, maturity, elder) {
 if (age >= elder) return 'elder';
 if (age < maturity * BABY_END) return 'newborn';
 if (age < maturity * JUVENILE_END) return 'juvenile';
 if (age < maturity) return 'adolescent';
 return 'adult';
}
export const lifeStage = entity => stageAt(ageOf(entity), maturityAge(entity?.type), elderAge(entity));

function formAt(type, fraction) {
 if (type === 'bee' || type === 'butterfly' || type === 'beetle') return fraction < .49 ? 'larva' : fraction < METAMORPHOSIS_FRACTION ? 'pupa' : 'adult-form';
 if (type === 'grasshopper') return fraction < METAMORPHOSIS_FRACTION ? 'nymph' : 'adult-form';
 if (type === 'frog' || type === 'glowtoad') return fraction < METAMORPHOSIS_FRACTION ? 'tadpole' : 'adult-form';
 return fraction < 1 ? 'young' : 'adult-form';
}
export function developmentPhase(entity) {
 const type = entity?.type;
 return formAt(type, (entity?.age ?? maturityAge(type)) / maturityAge(type));
}
export const dietOf=entity=>['frog','glowtoad'].includes(entity?.type)&&developmentPhase(entity)==='tadpole'?'omnivore':['herbivore','carnivore','omnivore'].includes(entity?.diet)?entity.diet:ANIMALS[entity?.type]?.diet||'omnivore';

// A single continuous growth curve drives physical size and capabilities. It
// crosses each named stage without a jump. Adult diets and abilities still differ.
export function growthProfile(entity,out={}){
 const type=entity?.type, spec=ANIMALS[type], maturity=maturityAge(type), age=ageOf(entity);
 const fraction=clamp(age/maturity,0,1), scale=.38+.62*smoothGrowth(fraction), elder=elderAge(entity);
 const size=geneLevel(entity||{},'size'),armor=geneLevel(entity||{},'armor'),fat=geneLevel(entity||{},'fat'),spines=geneLevel(entity||{},'spines'),adultMass=(type==='nimble'?1:spec?.mass||1)*(1+size*.48+armor*.17+fat*.22+spines*.06);
 out.stage=stageAt(age,maturity,elder);
 switch(out.stage){
  case 'newborn': out.stageStartedAt=0;out.nextStage='juvenile';out.nextStageAge=maturity*BABY_END;break;
  case 'juvenile': out.stageStartedAt=maturity*BABY_END;out.nextStage='adolescent';out.nextStageAge=maturity*JUVENILE_END;break;
  case 'adolescent': out.stageStartedAt=maturity*JUVENILE_END;out.nextStage='adult';out.nextStageAge=maturity;break;
  case 'adult': out.stageStartedAt=maturity;out.nextStage='elder';out.nextStageAge=Number.isFinite(elder)?elder:null;break;
  default: out.stageStartedAt=elder;out.nextStage=null;out.nextStageAge=null;
 }
 out.maturity=maturity;out.scale=scale;out.massFraction=scale**3;out.ageFraction=fraction;
 const shape=morphology(entity),frame=35*Math.cbrt(adultMass)*shape.sizeFactor;
 out.development=formAt(type,fraction);
 out.frameLengthCm=frame*scale;
 out.adultBodyLengthCm=frame*shape.bodyLengthFactor;
 out.bodyLengthCm=out.adultBodyLengthCm*scale;
 out.neckLengthCm=type==='nimble'?out.frameLengthCm*.16*shape.neckFactor:0;
 return out;
}
export function traitStats(entity,state){
 const shape=morphology(entity),level=k=>geneLevel(entity,k),spec=ANIMALS[entity.type],isNimble=entity.type==='nimble',size=level('size'),armor=level('armor'),fat=level('fat'),legs=level('legs'),fur=level('fur'),ears=level('ears');
 const baseMass=isNimble?1:spec?.mass||({croc:5,wolf:2.8,fox:1.4,hawk:.7,rabbit:.45,fish:.12,frog:.1,beetle:.035,grasshopper:.025}[entity.type]||1);
 const maturity=maturityAge(entity.type),fraction=clamp((entity.age??maturity)/maturity,0,1),growth=smoothGrowth(fraction);
 const scale=.38+.62*growth,massFraction=scale**3,adultMass=baseMass*(1+size*.48+armor*.17+fat*.22+level('spines')*.06),mass=adultMass*massFraction*shape.massFactor,coldAdapt=isNimble?getMutationLevel(state,'coldTolerance'):0,heatAdapt=isNimble?getMutationLevel(state,'heatTolerance'):0,longevity=isNimble?getMutationLevel(state,'longevity'):0;
 return{
  reachFactor:shape.reachFactor,sightFactor:shape.sightFactor,
  speed:Math.max(10,shape.speedFactor*((isNimble?76:spec?.speed||50)+legs*13-size*7-armor*6-fat*3-level('spines')*3)*(.52+.48*growth)),
  maxHp:Math.max(2,Math.round(shape.healthFactor*(isNimble?100:spec?.hp||50)*(1+size*.26+armor*.12)*(.39+.61*growth))),
  maxEnergy:Math.min(200,(100+fat*23+size*12)*shape.energyFactor)*(.35+.65*massFraction**.4),
  foodNeed:shape.foodFactor*((isNimble?.21:.15*baseMass**.45)+size*.15+legs*.045+armor*.045+fur*.028+level('horns')*.035+level('claws')*.045+level('webbing')*.018+level('tail')*.016+level('camo')*.045+level('spines')*.035+level('venom')*.055+level('sail')*.025+(isNimble&&dietOf(entity)==='omnivore'?.015:0)+(coldAdapt+heatAdapt)*.025+longevity*.035)*(.22+.78*massFraction**.65)+.025*(1-fraction),
  mass,insulation:shape.heat+fur*8+fat*2+size*1.8-ears*1.3+coldAdapt*5-level('sail')*2,
  heatPenalty:shape.heat+fur*4+fat*1.5+size*2-ears*5+coldAdapt*.7-heatAdapt*4-level('sail')*4,waterNeed:shape.waterFactor*(.18+heatAdapt*.035+level('sail')*.025)*(.45+.55*scale),
  attack:shape.attackFactor*(isNimble?(dietOf(entity)==='carnivore'?9:3)+level('claws')*10+level('horns')*8+size*5:(spec?.damage??3)*(1+level('claws')*.16+size*.12))*(.30+.70*growth),
  defense:Math.min(.58,armor*.17+size*.035+level('spines')*.055+(spec?.spines||0)*.035)*(.5+.5*growth)
 };
}
export function canReproduce(state,mode='sexual'){return mode==='sexual'||(mode==='asexual'&&getMutationLevel(state,'asexual')>0);}
export function fertileWindow(entity,state){
 if(entity.sex!=='F')return true;
 const season=state?.season?.index||0,extended=getMutationLevel(state,'seasonalBreeding')>0;
 const cycle=[44,50,56,64][season],window=[34,29,24,14][season]+(extended?18:0);
 return ((state?.time||0)+(entity.id%3)*1.5)%cycle<window;
}
export function individualBreedingStatus(entity,state){
 if(!entity||entity.type!=='nimble'||entity.hp<=0)return{ok:false,reason:'Choose a living Nimble.'};
 const maturity=maturityAge(entity.type);
 if(entity.age<maturity){
  const label=lifeStageLabel(lifeStage(entity));
  const remaining=Math.ceil(maturity-entity.age),minutes=Math.floor(remaining/60),seconds=String(remaining%60).padStart(2,'0');
  return{ok:false,reason:`${label} · matures in ${minutes}:${seconds} of habitat time.`};
 }
 if(entity.pregnancy)return{ok:false,reason:`Offspring developing · ${Math.ceil(entity.pregnancy.remaining)} seconds until birth.`};
 if(entity.cooldown>0)return{ok:false,reason:`Recovering after breeding · ${Math.ceil(entity.cooldown)} seconds.`};
 if(entity.rejectionCooldown>0)return{ok:false,reason:`Resting after courtship · ${Math.ceil(entity.rejectionCooldown)} seconds.`};
 if(entity.age>=elderAge(entity))return{ok:false,reason:'Elder · breeding years have ended; younger generations carry the lineage.'};
 const st=traitStats(entity,state);
 if(entity.hp<st.maxHp*.55)return{ok:false,reason:'Needs health · recover above 55% before breeding.'};
 if(entity.energy<st.maxEnergy*.66)return{ok:false,reason:'Needs food · fill stored energy above 66%.'};
 if((entity.hydration??100)<35)return{ok:false,reason:'Needs water · hydration must reach 35%.'};
 if(state?.mode!=='asexual'&&!fertileWindow(entity,state)){
  const season=state?.season?.index||0,cycle=[44,50,56,64][season],phase=((state?.time||0)+(entity.id%3)*1.5)%cycle;
  return{ok:false,reason:`Outside fertile window · next window in ${Math.ceil(cycle-phase)} seconds.`};
 }
 return{ok:true,reason:'Physically ready to breed.'};
}
export function breedingReady(entity,state){return individualBreedingStatus(entity,state).ok;}

export function getTemperature(state){const season=SEASONS[state?.season?.index||0];return(state?.habitat?.temp||0)+season.temperature+(state?.weather?.type==='heat'?8:state?.weather?.type==='snow'?-6:0);}
