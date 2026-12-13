import {ANIMALS,PLANTS,geneLevel,clamp} from './data.js?v=20261209plumage';

import {coatMatch,displaySignal} from './appearance-genetics.js?v=20261209plumage';

// One visibility rule is shared by the simulation and renderer. Transparency is
// a teaching cue for concealment, rather than literal or invulnerable invisibility.
export function camouflageStrength(entity,state,localMatch){
 if(entity?.hp>0&&(entity.burrowTime||0)>0)return .9;
 const level=geneLevel(entity||{},'camo');
 if(level<=0||entity?.hp<=0)return 0;
 if((entity.attack||0)>0||(entity.flash||0)>0||(entity.defendTime||0)>0||(entity.eatTime||0)>0||(entity.alarmTime||0)>0||(entity.flashTime||0)>0)return 0;
 let match;
 if(entity.type==='nimble')match=localMatch??coatMatch(entity,state);
 else{
  const snowy=state?.level===6||(state?.season?.index===3&&(state?.habitat?.temp??20)<30);
  const habitatCoat=snowy?2:[1,2,8,10,11].includes(state?.level)?1:0;
  match=Number(geneLevel(entity,'coat')===habitatCoat);
 }
 const moving=Math.hypot(entity.vx||0,entity.vy||0)>8;
 const occupied=['feeding','eating','grazing','foraging','drinking'].includes(entity.action);
 return clamp((level===1?.42:.65)*(1+match*.26)*(moving?.48:1)*(occupied?.35:1),0,.82);
}
export const camoStrength=camouflageStrength;

const exposedCoat=1.08,ornamentBonus=.16;
function observerRange(observer,state,base){
 const ears=observer?.genes?.ears;
 const hearing=1+(ears?ears[0]+ears[1]:0)*.11;
 return base*hearing*(state?.weather?.type==='fog'?.75:1);
}

// Spatial queries must cover every target the detailed visibility test could
// reveal. Searches limited to wildlife can omit the conspicuous Nimble signal.
export function maximumDetectionRange(observer,state,base,includesNimbles=true){
 const visibility=includesNimbles?exposedCoat+ornamentBonus:1;
 return Math.max(Math.min(base,45),observerRange(observer,state,base)*visibility);
}
export function detectionRange(observer,target,state,baseRange){
 const base=Number.isFinite(baseRange)?Math.max(0,baseRange):200;
 const match=target?.type==='nimble'?coatMatch(target,state):undefined;
 const visibility=match===undefined?1:exposedCoat-.29*match+ornamentBonus*displaySignal(target,match);
 return Math.max(Math.min(base,45),observerRange(observer,state,base)*visibility*(1-camouflageStrength(target,state,match)*.78));
}

// Display-only totals; stocks remain attached to individual bushes and ponds.
// Optional capacities allow imported saves and different habitats to share UI.
export function resourceSummary(state){
 let landFood=0,aquaticFood=0,foodCapacity=0,water=0,waterCapacity=0;
 for(const b of state?.world?.bushes||[]){const capacity=b.foodCapacity??PLANTS[b.kind||'berry']?.capacity??9;foodCapacity+=capacity;landFood+=clamp(b.food??0,0,capacity);}
 for(const p of state?.world?.ponds||[]){const foodMax=p.foodCapacity??18,waterMax=p.waterCapacity??160;foodCapacity+=foodMax;waterCapacity+=waterMax;aquaticFood+=clamp(p.aquaticFood??foodMax,0,foodMax);water+=clamp(p.water??waterMax,0,waterMax);}
 let hungry=0,thirsty=0,population=0,predators=0,prey=0;
 for(const e of state?.entities||[]){if(e.hp<=0)continue;population++;const capacity=100+geneLevel(e,'fat')*23+geneLevel(e,'size')*12;if(e.energy<capacity*.33)hungry++;if((e.hydration??100)<35)thirsty++;if(ANIMALS[e.type]?.role==='predator')predators++;else if(ANIMALS[e.type]?.role==='prey')prey++;}
 const totalFood=landFood+aquaticFood;
 return{landFood,aquaticFood,totalFood,foodCapacity,foodRatio:foodCapacity?totalFood/foodCapacity:0,water,waterCapacity,waterRatio:waterCapacity?water/waterCapacity:0,hungry,thirsty,population,predators,prey};
}
