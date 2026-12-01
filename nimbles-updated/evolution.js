import {TRAITS,ANIMALS,SEASONS,geneLevel,clamp} from './data.js?v=20261201ecology';

const DETAILS={
 coat:['Patterned coat','An inherited coat color strengthens an unlocked Camouflage trait in matching habitats.','The same color can stand out after travel or seasonal change. Camouflage unlocks separately.','◒'],
 camo:['Camouflage','An offspring blends into its habitat, shown by transparency. Hunters detect it at shorter distances, and concealed hunters can approach prey more closely.','Concealment needs energy. Moving weakens it; eating and fighting reveal the animal, and nearby enemies can still detect it.','◌'],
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
 {id:'asexual',key:'asexual',name:'Asexual budding',description:'Unlock one-parent budding. A clone copies its parent’s alleles and sex, except mutation.',tradeoff:'Budding costs one parent more energy and produces little new genetic variation.',icon:'◎',maxLevel:1,cost:3,kind:'ability'},
 {id:'fertility',key:'fertility',name:'Faster recovery',description:'Shorten the time between reproductive attempts for the lineage.',tradeoff:'Pregnancy and budding require more energy, so food becomes more important.',icon:'♥',maxLevel:2,cost:3,kind:'ability'},
 {id:'seasonalBreeding',key:'seasonalBreeding',name:'Extended breeding season',description:'Widen the female fertile window, especially during winter.',tradeoff:'Breeding in a scarce season adds an energy cost.',icon:'☼',maxLevel:1,cost:3,kind:'ability'}
];
const mutationById=new Map(MUTATIONS.map(m=>[m.id,m]));
export const getMutationLevel=(state,id)=>clamp(Math.floor(state?.evolution?.levels?.[id]||0),0,mutationById.get(id)?.maxLevel||0);
export const mutationCost=(state,id)=>{const m=mutationById.get(id);return m?m.cost+getMutationLevel(state,id):Infinity;};
function available(state,m){return getMutationLevel(state,m.id)<m.maxLevel&&(!m.requires||Object.entries(m.requires).every(([id,n])=>getMutationLevel(state,id)>=n));}
export function mutationChoices(state){
 if(!state?.evolution?.choicesPending)return[];
 const affinity=state.habitat?.temp<10?['fur','fat','size']:state.habitat?.temp>29?['ears','legs','coat']:[1,5].includes(state.level)?['webbing','claws','tail']:['horns','claws','legs'];
 const round=state.evolution.round||0,offset=(round*3+(state.world?.seed||0)%5)%MUTATIONS.length;
 const pool=MUTATIONS.filter(m=>available(state,m));
 pool.sort((a,b)=>{const score=m=>(affinity.includes(m.id)?3:0)+(mutationCost(state,m.id)<=state.evolution.points?2:0)+((MUTATIONS.indexOf(m)-offset+MUTATIONS.length)%MUTATIONS.length)/MUTATIONS.length;return score(b)-score(a);});
 return pool.slice(0,3);
}
export function chooseMutation(state,id){
 const e=state?.evolution,m=mutationById.get(id);if(!e||!m)return{ok:false,reason:'Unknown mutation.'};
 if(!e.choicesPending)return{ok:false,reason:'Wait for the next mutation opportunity.'};
 if(!available(state,m))return{ok:false,reason:'This mutation is already at its maximum level.'};
 const cost=mutationCost(state,id);if(e.points<cost)return{ok:false,reason:`Save ${cost} mutation points to choose this adaptation.`};
 const investment=Object.values(e.levels).reduce((a,b)=>a+b,0);if(investment>=18)return{ok:false,reason:'The lineage has reached its 18-level mutation budget.'};
 e.points-=cost;e.levels[id]=getMutationLevel(state,id)+1;e.choicesPending=false;e.history.push({id,level:e.levels[id],cost,time:state.time});e.history=e.history.slice(-36);
 const text=m.kind==='trait'?`${m.name} selected: directed mutation will appear in new offspring; adult DNA stays unchanged.`:`${m.name} unlocked for this fictional lineage.`;
 state.events.unshift({text,time:state.time});state.events=state.events.slice(0,8);return{ok:true,reason:text};
}
export function bankMutation(state){if(!state?.evolution?.choicesPending)return false;state.evolution.choicesPending=false;return true;}
export function traitStats(entity,state){
 const level=k=>geneLevel(entity,k),spec=ANIMALS[entity.type],isNimble=entity.type==='nimble',size=level('size'),armor=level('armor'),fat=level('fat'),legs=level('legs'),fur=level('fur'),ears=level('ears');
 const baseMass=isNimble?1:({croc:5,wolf:2.8,fox:1.4,hawk:.7,rabbit:.45,fish:.12,frog:.1,beetle:.035,grasshopper:.025}[entity.type]||1);
 const mass=baseMass*(1+size*.48+armor*.17+fat*.22);
 return{
  speed:Math.max(15,(isNimble?76:spec?.speed||50)+legs*13-size*7-armor*6-fat*3),
  maxHp:Math.round((isNimble?100:spec?.hp||50)*(1+size*.26+armor*.12)),
  maxEnergy:100+fat*23+size*12,
  foodNeed:(isNimble?.21:.15)+size*.15+legs*.045+armor*.045+fur*.028+level('horns')*.035+level('claws')*.045+level('webbing')*.018+level('tail')*.016+level('camo')*.045,
  mass,insulation:fur*8+fat*2+size*1.8-ears*1.3,
  heatPenalty:fur*4+fat*1.5+size*2-ears*5,
  attack:isNimble?3+level('claws')*10+level('horns')*8+size*5:(spec?.damage||3)*(1+level('claws')*.16+size*.12),
  defense:Math.min(.48,armor*.17+size*.035)
 };
}
export function canReproduce(state,mode='sexual'){return mode==='sexual'||(mode==='asexual'&&getMutationLevel(state,'asexual')>0);}
export function fertileWindow(entity,state){
 if(entity.sex!=='F')return true;
 const season=state?.season?.index||0,extended=getMutationLevel(state,'seasonalBreeding')>0;
 const cycle=[44,50,56,64][season],window=[34,29,24,14][season]+(extended?18:0);
 return ((state?.time||0)+(entity.id%3)*1.5)%cycle<window;
}
export function breedingReady(entity,state){
 if(!entity||entity.type!=='nimble'||entity.hp<=0||entity.age<18||entity.cooldown>0||entity.rejectionCooldown>0||entity.pregnancy||(entity.hydration??100)<35)return false;
 const st=traitStats(entity,state);return entity.hp>=st.maxHp*.55&&entity.energy>=st.maxEnergy*.66&&(state?.mode==='asexual'||fertileWindow(entity,state));
}
export function getTemperature(state){const season=SEASONS[state?.season?.index||0];return(state?.habitat?.temp||0)+season.temperature+(state?.weather?.type==='heat'?8:state?.weather?.type==='snow'?-6:0);}
