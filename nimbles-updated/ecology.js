import {morphology} from './morphology.js?v=20261217anatomy';
import {ANIMALS,PLANTS,geneLevel,clamp} from './data.js?v=20261213orders';

import {traitStats} from './evolution.js?v=20261217anatomy';
import {coatMatch,displaySignal} from './appearance-genetics.js?v=20261217anatomy';

// Predators and prey use the same sight rules. Matching pigments and
// disruptive markings reduce detection even when the sprite is opaque.
export function camouflageStrength(entity,state,localMatch){
 if(!entity||entity.hp<=0)return 0;
 if(entity.burrowTime>0)return .9;
 const level=geneLevel(entity,'camo'),adaptive=entity.chameleonTime>0&&entity.type==='nimble';
 const hiding=entity.hideTime>0;
 if(!level&&!adaptive&&!hiding)return 0;
 if(entity.attack>0||entity.flash>0||entity.defendTime>0||entity.eatTime>0||entity.alarmTime>0||entity.flashTime>0)return 0;
 const match=localMatch??coatMatch(entity,state);
 const moving=Math.hypot(entity.vx||0,entity.vy||0)>8;
 const occupied=['feeding','eating','grazing','foraging','drinking'].includes(entity.action);
 // A high-contrast pattern helps less than one that resembles the substrate.
 const pattern=level*(entity.type==='nimble'?.145+.20*match:.275+.09*match);
 const blend=adaptive?.83:pattern+(hiding?.06+.13*match:0);
 return clamp(blend*(moving?(adaptive?.67:.48):1)*(occupied?.35:1),0,.86);
}
export const camoStrength=camouflageStrength;

const exposedCoat=1.08,ornamentBonus=.16;
function observerRange(observer,state,base){
 const ears=observer?.genes?.ears;
 const hearing=1+(ears?ears[0]+ears[1]:0)*.11;
 return base*hearing*morphology(observer).sightFactor*(state?.weather?.type==='fog'?.75:1);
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
 for(const e of state?.entities||[]){if(e.hp<=0)continue;population++;const capacity=traitStats(e,state).maxEnergy;if(e.energy<capacity*.33)hungry++;if((e.hydration??100)<35)thirsty++;if(ANIMALS[e.type]?.role==='predator')predators++;else if(ANIMALS[e.type]?.role==='prey')prey++;}
 const totalFood=landFood+aquaticFood;
 return{landFood,aquaticFood,totalFood,foodCapacity,foodRatio:foodCapacity?totalFood/foodCapacity:0,water,waterCapacity,waterRatio:waterCapacity?water/waterCapacity:0,hungry,thirsty,population,predators,prey};
}
